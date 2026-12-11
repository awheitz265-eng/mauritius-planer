"""End-to-end checks against the static site, including its repository entry point."""
import os
import re
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


class PlannerBrowserTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        root = Path(__file__).resolve().parents[1]
        cls.server = ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(QuietHandler, directory=str(root))
        )
        cls.addClassCleanup(cls.server.server_close)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/"

        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)
        cls.browser = cls.pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or None
        )
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 360, "height": 740})
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda exc: self.errors.append(str(exc)))

    def tearDown(self):
        self.assertEqual(self.errors, [], "Uncaught browser errors")

    def test_catalogue_and_every_itinerary(self):
        page = self.page
        missing = []
        page.on("response", lambda r: missing.append(r.url) if r.status >= 400 else None)
        page.goto(self.url)
        expect(page.locator("#nav-journey")).to_have_attribute("aria-current", "page")
        page.locator("#nav-discover").click()
        cards = page.locator("#cards button")
        expect(cards).to_have_count(9)
        page.locator("#show-more").click()
        expect(cards).to_have_count(30)
        menu = page.locator("#plan-menu")
        choices = menu.locator("optgroup option").evaluate_all(
            "(options) => options.map(o => [o.value, o.textContent])"
        )
        self.assertEqual(len(choices), 30)
        for index, (plan_id, title) in enumerate(choices):
            with self.subTest(plan=plan_id):
                page.locator("#plan-menu" if index == 0 else "#route-trip").select_option(plan_id)
                expect(page.locator("#dtitle")).to_have_text(title)
                expect(page.locator("#mapdraw svg")).to_be_visible()
                expect(page.locator(".budget .amount")).to_have_text(
                    re.compile(r"CHF|Preis offen|Keine Tickets")
                )
                coordinates = page.evaluate(
                    "id => plans.find(p => p.id === id).stops.map(s => [s[2], s[1]])", plan_id
                )
                stops = page.locator(".stop-detail").all()
                self.assertEqual(len(stops), len(coordinates))
                for stop, lat_lon in zip(stops, coordinates):
                    stop.locator("summary").click()
                    link = stop.get_by_role("link", name=re.compile("Google Maps öffnen"))
                    expect(link).to_be_visible()
                    query = parse_qs(urlsplit(link.get_attribute("href")).query)["query"][0]
                    self.assertEqual([float(n) for n in query.split(",")], lat_lon)
                    for picture in stop.locator("img").all():
                        picture.evaluate("img => img.decode()")
                if plan_id == "hotel":
                    expect(page.locator("#route-position")).to_have_count(0)
                else:
                    expect(page.locator("#route-position")).to_be_visible()
                page.locator("#mapzoom").click()
                self.assertTrue(page.evaluate(
                    "document.documentElement.scrollWidth <= document.documentElement.clientWidth"
                ), f"Horizontal overflow in {plan_id}")
        self.assertEqual(missing, [])

    def test_catalogue_without_editorial_asset(self):
        self.page.route("**/trip-notes.js*", lambda route: route.abort())
        self.page.goto(self.url)
        self.page.locator("#nav-discover").click()
        expect(self.page.locator("#cards button")).to_have_count(9)
        self.page.locator("#plan-menu").select_option("blue")
        expect(self.page.locator("#dtitle")).to_have_text("Blue Bay im Glasbodenboot")
        expect(self.page.locator("#route-position")).to_be_visible()
        self.page.locator("#mark").click()
        self.page.locator("#nav-saved").click()
        expect(self.page.locator("#cards button")).to_have_count(1)

    def test_saved_list_survives_tab_changes(self):
        page = self.page
        page.goto(self.url)
        page.locator("#nav-discover").click()
        expect(page.locator("#cards button")).to_have_count(9)
        page.evaluate('localStorage.setItem("mu-favs-v1", JSON.stringify(["hotel", "obsolete", null]))')
        page.reload()
        page.locator("#nav-saved").click()
        expect(page.locator("#nav-saved-num")).to_have_text("1")
        expect(page.locator("#cards [data-id]")).to_have_count(1)
        other = self.context.new_page()
        other.goto(self.url)
        other.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("blue")
        page.locator(".stop-detail summary").first.click()
        page.locator("#mark").click()
        expect(page.locator(".stop-detail[open]")).to_have_count(1)
        other.locator("#plan-menu").select_option("west")
        other.locator("#mark").click()
        expect(page.locator("#nav-saved-num")).to_have_text("3")
        page.locator("#nav-saved").click()
        page.locator('[data-search="Bootsausflüge"]').click()
        expect(page.locator("#cards [data-id]")).to_have_count(1)
        expect(page.locator("#cards [data-id]")).to_have_attribute("data-id", "blue")
        expect(page.locator("#nav-saved")).to_have_attribute("aria-current", "page")
        other.reload()
        other.locator("#nav-saved").click()
        expect(other.locator("#cards [data-id]")).to_have_count(3)

    def test_back_and_forward_keep_filtered_list(self):
        page = self.page
        page.goto(self.url)
        page.locator("#nav-discover").click()
        page.locator('[data-search="Museen"]').click()
        previous_count = page.locator("#count").text_content()
        card = page.locator("[data-id=dodo]")
        card.click()
        expect(page.locator("#route-trip")).to_have_value("dodo")
        page.go_back()
        expect(page.locator("#chooser")).to_be_visible()
        expect(page.locator("#find-plan")).to_have_value("Museen")
        expect(page.locator("#count")).to_have_text(previous_count)
        page.go_forward()
        expect(page.locator("#detail")).to_be_visible()
        expect(page.locator("#route-trip")).to_have_value("dodo")

    def test_back_dismisses_one_sheet_and_keeps_current_screen(self):
        page = self.page
        page.goto(self.url)
        page.locator("#nav-discover").click()
        page.locator("#nav-journey").click()
        for trigger, sheet in [
            ("#journey [data-action=settings]", ".journey-dialog"),
            ("#open-offline", "#offline-dialog"),
        ]:
            with self.subTest(dialog=sheet):
                page.locator(trigger).click()
                expect(page.locator(sheet)).to_be_visible()
                page.go_back()
                expect(page.locator(sheet)).to_be_hidden()
                expect(page.locator("#journey")).to_be_visible()
                page.go_forward()
                expect(page.locator(sheet)).to_be_visible()
                page.locator(sheet).get_by_role("button", name=re.compile("Abbrechen|Schliessen")).click()
                page.wait_for_function("!history.state?.sheet")
                expect(page.locator("#journey")).to_be_visible()
        page.go_back()
        expect(page.locator("#chooser")).to_be_visible()

    def test_map_files_can_fail_independently(self):
        for file, message in [("island", "Inselkontur"), ("routes", "Strassenvorschau")]:
            with self.subTest(file=file):
                pattern = f"**/{file}.json*"
                self.page.route(pattern, lambda route: route.fulfill(
                    content_type="application/json", body='{"invalid":true}'
                ))
                self.page.goto(self.url)
                self.page.locator("#nav-route").click()
                notice = self.page.locator("#mapdraw [role=status]")
                expect(notice).to_contain_text(message)
                expect(notice).to_contain_text("nicht verfügbar")
                if file == "island":
                    expect(self.page.locator("#route-play")).to_be_visible()
                else:
                    expect(self.page.locator("#route-play")).to_have_count(0)
                self.page.unroute(pattern)

    def test_desktop_route_controls(self):
        page = self.page
        page.set_viewport_size({"width": 1280, "height": 850})
        page.goto(self.url)
        page.locator("#nav-route").click()
        slider = page.locator("#route-position")
        expect(slider).to_have_value("0")
        slider.focus()
        slider.press("End")
        expect(slider).to_have_value("100")
        expect(page.locator("#route-percent")).to_have_text("100 %")
        page.locator("#route-reset").click()
        expect(slider).to_have_value("0")
        page.locator("#route-play").click()
        expect(page.locator("#route-percent")).not_to_have_text("0 %")
        page.locator("#route-play").click()
        expect(page.locator("#route-play")).to_have_text("Fortsetzen")
        page.emulate_media(reduced_motion="reduce")
        page.locator("#route-play").click()
        expect(slider).to_have_value("100")


if __name__ == "__main__":
    unittest.main(verbosity=2)
