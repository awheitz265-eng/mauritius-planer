"""Exercise trip scheduling through the app navigation and browser storage."""
import os
import threading
import unittest
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


class JourneyTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        site = Path(__file__).resolve().parents[1] / "dist"
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=site))
        cls.addClassCleanup(cls.server.server_close)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.addClassCleanup(cls.server.shutdown)
        cls.url = f"http://127.0.0.1:{cls.server.server_port}/"
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)
        cls.browser = cls.pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.context = self.browser.new_context(viewport={"width": 360, "height": 740},
                                                timezone_id="Pacific/Honolulu")
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(self.url)
        self.journey = self.page.locator("#journey")
        self.dialog = self.journey.locator("dialog[open]")
        expect(self.journey).to_be_visible()

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def day(self, date):
        self.journey.locator(f'[data-action=day][data-date="{date}"]').click()

    def pick(self, role, plan):
        self.journey.locator(f'[data-action=pick][data-role="{role}"]').click()
        self.dialog.locator('[name=plan]').select_option(plan)
        self.dialog.get_by_role("button", name="Speichern", exact=True).click()
        expect(self.dialog).to_have_count(0)

    def move(self, source, date, dest):
        self.journey.locator(f'[data-action=move][data-role="{source}"]').click()
        self.dialog.locator('[name=date]').fill(date)
        self.dialog.locator('[name=role]').select_option(dest)
        self.dialog.get_by_role("button", name="Weiter", exact=True).click()

    def slot(self, role, id):
        expect(self.journey.locator(f'[data-slot="{role}"] [data-action=open]')).to_have_attribute("data-id", id)

    def test_detail_to_calendar_switch_rain_and_swap(self):
        self.page.locator("#nav-discover").click()
        self.page.locator("#plan-menu").select_option("blue")
        self.page.locator("#mark").click()
        self.page.locator("#add-to-day").click()
        self.dialog.locator('[name=date]').fill("2027-05-02")
        self.dialog.get_by_role("button", name="Einplanen", exact=True).click()
        self.slot("main", "blue")
        expect(self.journey.locator(".journey-flags")).to_have_text("Mit Guide")
        self.pick("rain", "penny")
        self.journey.locator("[data-action=note]").click()
        self.dialog.locator('[name=note]').fill("Kamera & <Maske> mitnehmen")
        self.dialog.get_by_role("button", name="Speichern", exact=True).click()
        self.journey.locator("[data-action=activate]").click()
        self.slot("main", "penny")
        self.slot("rain", "blue")
        self.day("2027-05-03")
        expect(self.journey.locator(".journey-flags")).to_have_text("Mietwagen abholen")
        self.pick("main", "west")
        self.day("2027-05-02")
        self.move("rain", "2027-05-03", "main")
        expect(self.dialog).to_contain_text("Chamarel und Le Morne")
        self.dialog.get_by_role("button", name="Abbrechen").click()
        self.slot("rain", "blue")
        self.day("2027-05-03")
        self.slot("main", "west")
        self.day("2027-05-02")
        self.move("rain", "2027-05-03", "main")
        self.dialog.get_by_role("button", name="Tauschen", exact=True).click()
        expect(self.dialog).to_have_count(0)
        self.slot("main", "blue")
        self.page.reload()
        self.slot("main", "blue")
        self.day("2027-05-02")
        self.slot("main", "penny")
        self.slot("rain", "west")
        expect(self.journey.locator(".journey-note p")).to_have_text("Kamera & <Maske> mitnehmen")
        self.journey.locator('[data-slot=main] [data-action=open]').click()
        expect(self.page.locator("#route-trip")).to_have_value("penny")
        self.page.locator("#nav-saved").click()
        expect(self.page.locator("#cards [data-id]")).to_have_attribute("data-id", "blue")

    def test_range_change_preserves_archived_plans_and_edits_guide_car(self):
        self.day("2027-05-11")
        self.pick("main", "hotel")
        self.journey.locator('[data-action=settings]').click()
        self.dialog.locator('[name=end]').fill("2027-05-05")
        self.dialog.locator('[name=guide]').fill("2027-05-04")
        self.dialog.locator('[name=car]').fill("2027-05-05")
        self.dialog.get_by_role("button", name="Speichern", exact=True).click()
        expect(self.dialog).to_contain_text("11. Mai")
        self.dialog.get_by_role("button", name="Zeitraum ändern", exact=True).click()
        expect(self.journey.locator('.journey-date')).to_have_count(5)
        self.day("2027-05-04")
        expect(self.journey.locator(".journey-flags")).to_have_text("Mit Guide")
        self.day("2027-05-05")
        expect(self.journey.locator(".journey-flags")).to_have_text("Mietwagen abholen")
        self.journey.locator('[data-action=settings]').click()
        expect(self.dialog).to_contain_text("11. Mai")
        self.dialog.locator('[name=end]').fill("2027-06-03")
        self.dialog.get_by_role("button", name="Speichern", exact=True).click()
        self.day("2027-05-11")
        self.slot("main", "hotel")
        self.journey.get_by_role("button", name="Nächster Monat").click()
        expect(self.journey.locator('.journey-date')).to_have_count(3)
        expect(self.journey.locator('.journey-date[aria-pressed=true]')).to_have_attribute("data-date", "2027-06-01")

    def test_stale_dialog_respects_newer_plan_in_second_tab(self):
        self.journey.locator('[data-action=pick][data-role=main]').click()
        self.dialog.locator('[name=plan]').select_option("blue")
        second = self.context.new_page()
        second.goto(self.url)
        second.locator('#journey [data-action=pick][data-role=main]').click()
        second.locator('dialog[open] [name=plan]').select_option("penny")
        second.locator('dialog[open] button[type=submit]').click()
        expect(second.locator('#journey [data-slot=main] [data-action=open]')).to_have_attribute("data-id", "penny")
        self.dialog.get_by_role("button", name="Speichern", exact=True).click()
        expect(self.dialog.locator('[role=alert]')).to_contain_text("inzwischen geändert")
        self.dialog.get_by_role("button", name="Abbrechen").click()
        self.slot("main", "penny")

    def test_dialog_restores_keyboard_focus_on_cancel_and_save(self):
        button = self.journey.locator('[data-action=pick][data-role=main]')
        button.focus()
        button.press("Enter")
        self.dialog.press("Escape")
        expect(button).to_be_focused()
        button.press("Enter")
        self.dialog.locator('[name=plan]').select_option("blue")
        self.dialog.get_by_role("button", name="Speichern", exact=True).click()
        expect(button).to_be_focused()

    def test_storage_unavailable_keeps_current_session(self):
        self.page.add_init_script("""const set=Storage.prototype.setItem;
          Storage.prototype.setItem=function(k,v) {
            if(k==='mu-reisetage-v1') throw new DOMException('Full','QuotaExceededError');
            return set.call(this,k,v);
          };""")
        self.page.reload()
        self.pick("main", "blue")
        self.slot("main", "blue")
        expect(self.journey.locator(".journey-storage")).to_be_visible()
        self.day("2027-05-02")
        self.pick("main", "hotel")
        self.day("2027-05-01")
        self.slot("main", "blue")


if __name__ == "__main__":
    unittest.main(verbosity=2)
