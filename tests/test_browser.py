"""End-to-end checks against the static site, including its repository entry point."""
import os
import re
import threading
import time
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlsplit

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/embedded":
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        self.wfile.write((
            '<iframe style="width:100%;height:90vh" '
            'sandbox="allow-scripts allow-same-origin allow-top-navigation-by-user-activation" '
            f'src="http://127.0.0.1:{self.server.server_port}/dist/"></iframe>'
        ).encode())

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
                    expect(link).to_have_attribute("target", "_top")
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

    def test_maps_opens_selected_stop_in_current_tab(self):
        page = self.page
        self.context.route("https://www.google.com/maps/**", lambda route: route.fulfill(
            content_type="text/plain", body="Maps destination"
        ))
        page.goto(self.url)
        page.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("blue")
        maps_link = page.locator("#maps-open")
        expect(maps_link).to_be_visible()
        first_stop = parse_qs(urlsplit(maps_link.get_attribute("href")).query)["query"]
        self.assertEqual(first_stop, ["-20.44304,57.71635"])

        page.locator("#maps-stop").select_option(index=1)
        page.locator("#mapzoom").click()
        maps_link.click()
        expect(page).to_have_url(re.compile(r"^https://www\.google\.com/maps/search/\?"))
        self.assertEqual(parse_qs(urlsplit(page.url).query), {
            "api": ["1"], "query": ["-20.405,57.71"]
        })
        self.assertEqual(self.context.pages, [page])

    def test_stop_opens_maps_from_embedded_planner_with_popups_disabled(self):
        page = self.page
        host = self.url.replace("127.0.0.1", "localhost") + "embedded"
        self.context.route("https://www.google.com/maps/**", lambda route: route.fulfill(
            content_type="text/plain", body="Maps destination"
        ))
        page.goto(host)
        planner = page.frame_locator("iframe")
        planner.locator("#nav-discover").click()
        planner.locator("#plan-menu").select_option("blue")
        stop = planner.locator(".stop-detail").first
        stop.locator("summary").click()
        stop.get_by_role("link", name=re.compile("Google Maps öffnen")).click()
        expect(page).to_have_url(re.compile(r"^https://www\.google\.com/maps/search/\?"))
        self.assertEqual(parse_qs(urlsplit(page.url).query), {
            "api": ["1"], "query": ["-20.44304,57.71635"]
        })
        self.assertEqual(self.context.pages, [page])

    def tap_and_wait_for_navigation(self, page, link, requests):
        requests.clear()
        link.tap()
        # CDP's notification can arrive after Playwright completes the touch action.
        deadline = time.monotonic() + 3
        while not requests and time.monotonic() < deadline:
            page.wait_for_timeout(20)
        self.assertTrue(requests, f"No browser navigation after tapping {link}")
        return requests[0]

    def test_android_taps_request_maps_app_and_offer_current_web_destination(self):
        android_ua = ("Mozilla/5.0 (Linux; Android 17; SM-F966B) AppleWebKit/537.36 "
                      "(KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36")
        for width in [360, 880]:
            with self.subTest(width=width), self.browser.new_context(
                user_agent=android_ua, viewport={"width": width, "height": 850},
                is_mobile=True, has_touch=True,
            ) as android:
                page = android.new_page()
                page.on("pageerror", lambda exc: self.errors.append(str(exc)))
                android.route("https://www.google.com/maps/**", lambda route: route.fulfill(
                    content_type="text/plain", body="Maps destination"
                ))
                page.goto(self.url)
                page.locator("#nav-discover").tap()
                page.locator("#plan-menu").select_option("north")
                field = page.locator("#maps-coordinates")
                expect(field).to_be_visible()
                self.assertEqual(field.input_value().replace(" ", ""), "-20.104,57.579")
                page.locator("#maps-stop").select_option(index=1)
                self.assertEqual(field.input_value().replace(" ", ""), "-19.98653,57.62228")
                web = page.locator("#maps-web")
                expect(web).to_be_visible()
                expect(web).to_have_attribute("target", "_top")
                web_url = "https://www.google.com/maps/search/?api=1&query=-19.98653%2C57.62228"
                expect(web).to_have_attribute("href", web_url)

                # Observe Chromium's navigation requests before native protocol dispatch.
                cdp = android.new_cdp_session(page)
                cdp.send("Page.enable")
                requests = []
                cdp.on("Page.frameRequestedNavigation", lambda event: requests.append(event))
                stop = page.locator(".stop-detail").nth(1)
                stop.locator("summary").tap()
                pin = page.locator("#mapdraw svg").get_by_role("link", name=re.compile("Notre-Dame"))
                for link in [page.locator("#maps-open"), stop.locator('a[href^="intent:"]'), pin]:
                    expect(link).to_have_attribute("target", "_self")
                    navigation = self.tap_and_wait_for_navigation(page, link, requests)
                    self.assertEqual(navigation["reason"], "anchorClick")
                    self.assertEqual(navigation["disposition"], "currentTab")
                    url, fragment = navigation["url"].split("#", 1)
                    self.assertEqual(url, web_url.replace("https:", "intent:"))
                    fields = fragment.split(";")
                    self.assertEqual(fields[0], "Intent")
                    self.assertEqual(fields[-1], "end")
                    self.assertIn("scheme=https", fields)
                    self.assertIn("package=com.google.android.apps.maps", fields)
                    self.assertIn("S.browser_fallback_url=" + quote(web_url, safe=""), fields)

                web.tap()
                expect(page).to_have_url(web_url)
                self.assertEqual(android.pages, [page])

    def desktop_touch_page(self):
        context = self.browser.new_context(
            user_agent=("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                        "(KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"),
            viewport={"width": 880, "height": 850}, has_touch=True,
        )
        self.addCleanup(context.close)
        context.add_init_script("""Object.defineProperty(navigator, 'userAgentData', {
            value: {platform: 'Linux', mobile: false}
        });""")
        page = context.new_page()
        page.on("pageerror", lambda exc: self.errors.append(str(exc)))
        return page

    def test_desktop_touch_offers_android_and_manual_link_copy(self):
        page = self.desktop_touch_page()
        page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {value: {
            writeText: async () => { throw new DOMException('Clipboard blocked', 'NotAllowedError'); }
        }})""")
        page.goto(self.url + "dist/")
        page.locator("#nav-route").tap()
        page.locator("#route-trip").select_option("blue")
        page.locator("#maps-stop").select_option(index=1)
        web_url = "https://www.google.com/maps/search/?api=1&query=-20.405%2C57.71"
        launch = page.locator("#maps-open")
        expect(launch).to_have_attribute("href", web_url)
        native = page.locator("#maps-android")
        summary = page.locator("#maps-options summary")
        summary.tap()
        expect(native).to_be_visible()
        summary.tap()
        expect(native).to_be_hidden()
        launch.evaluate("a => a.addEventListener('click', e => e.preventDefault(), {once: true})")
        launch.tap()
        expect(native).to_be_visible()
        intent = (
            web_url.replace("https:", "intent:") + "#Intent;scheme=https;"
            "package=com.google.android.apps.maps;S.browser_fallback_url="
            + quote(web_url, safe="") + ";end"
        )
        cdp = page.context.new_cdp_session(page)
        cdp.send("Page.enable")
        requests = []
        cdp.on("Page.frameRequestedNavigation", lambda event: requests.append(event))
        navigation = self.tap_and_wait_for_navigation(page, native, requests)
        self.assertEqual(navigation["url"], intent)
        page.locator("#maps-copy-link").tap()
        field = page.locator("#maps-link-field")
        expect(field).to_be_visible()
        expect(field).to_have_value(web_url)
        self.assertTrue(field.evaluate("element => element.readOnly"))

    def test_android_entry_works_with_desktop_user_agent(self):
        page = self.desktop_touch_page()
        page.goto(self.url + "dist/?maps=android")
        expect(page.locator("#nav-route")).to_have_attribute("aria-current", "page")
        page.locator("#route-trip").select_option("blue")
        web_url = "https://www.google.com/maps/search/?api=1&query=-20.44304%2C57.71635"
        launch = page.locator("#maps-open")
        expect(launch).to_have_accessible_name("Maps-App öffnen")
        self.assertEqual(launch.get_attribute("href"), (
            web_url.replace("https:", "intent:") + "#Intent;scheme=https;"
            "package=com.google.android.apps.maps;S.browser_fallback_url="
            + quote(web_url, safe="") + ";end"
        ))
        web_link = page.locator("#maps-web")
        expect(web_link).to_be_visible()
        expect(web_link).to_have_attribute("href", web_url)

    def test_coordinates_remain_available_when_clipboard_is_blocked(self):
        page = self.page
        page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {value: {
            writeText: async () => { throw new DOMException('Clipboard blocked', 'NotAllowedError'); }
        }})""")
        page.goto(self.url)
        page.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("blue")
        page.locator("#maps-stop").select_option(index=1)
        page.locator("#maps-copy").click()
        coordinates = page.locator("#maps-coordinates")
        expect(coordinates).to_be_visible()
        self.assertEqual([float(n) for n in coordinates.input_value().split(",")], [-20.405, 57.71])

    def test_numbered_map_pin_opens_its_destination(self):
        page = self.page
        self.context.route("https://www.google.com/maps/**", lambda route: route.fulfill(
            content_type="text/plain", body="Maps destination"
        ))
        page.goto(self.url)
        page.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("north")
        map_view = page.locator("#mapdraw svg")
        hotel = map_view.get_by_role("link", name="Shandrani Beachcomber in Google Maps öffnen")
        self.assertEqual(parse_qs(urlsplit(hotel.get_attribute("href")).query)["query"],
                         ["-20.44577,57.70454"])
        map_view.get_by_role("link", name=re.compile("Jardin botanique")).click()
        expect(page).to_have_url(re.compile(r"^https://www\.google\.com/maps/search/\?"))
        self.assertEqual(parse_qs(urlsplit(page.url).query)["query"], ["-20.104,57.579"])
        self.assertEqual(self.context.pages, [page])

    def test_clustered_map_pin_offers_named_destinations(self):
        page = self.page
        self.context.route("https://www.google.com/maps/**", lambda route: route.fulfill(
            content_type="text/plain", body="Maps destination"
        ))
        page.goto(self.url)
        page.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("hotel")
        pin = page.locator("#mapdraw svg").get_by_role("button", name=re.compile("Markierung H·1·2"))
        pin.click()
        menus = page.locator(".map-group-choices:visible")
        expect(menus.get_by_role("link")).to_have_count(3)
        first = menus.get_by_role("link", name="H · Shandrani Beachcomber")
        expect(first).to_be_focused()
        first.press("Escape")
        expect(pin).to_be_focused()
        expect(menus).to_have_count(0)
        pin.press("Space")
        expect(first).to_be_focused()
        first.press("Tab")
        page.keyboard.press("Tab")
        shore = menus.get_by_role("link", name="2 · Shandrani · Hotelstrand")
        expect(shore).to_be_focused()
        shore.press("Enter")
        expect(page).to_have_url(re.compile(r"^https://www\.google\.com/maps/search/\?"))
        self.assertEqual(parse_qs(urlsplit(page.url).query)["query"], ["-20.44785,57.70732"])
        self.assertEqual(self.context.pages, [page])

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
