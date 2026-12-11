"""Offline acceptance on a nested repository URL and on a standalone dist deployment."""
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import runpy
import shutil
import tempfile
import threading
import unittest
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        try:
            if self.server.offline or path == self.server.blocked:
                self.send_error(503)
            else:
                super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            # A browser can cancel the remaining requests when one file fails integrity.
            pass


class OfflineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.site = self.root / "www" / "urlaub" / "mauritius"
        shutil.copytree(ROOT / "dist", self.site / "dist")
        for name in ["index.html", "inselkompass-entry-sw.js"]:
            shutil.copy2(ROOT / name, self.site / name)
        self.rebuild(self.site / "dist")
        self.server = ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(Handler, directory=str(self.root / "www"))
        )
        self.server.offline = False
        self.server.blocked = ""
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        self.url = f"http://127.0.0.1:{self.server.server_port}/urlaub/mauritius/"
        self.context = None
        self.addCleanup(self.close_context)

    def close_context(self):
        if self.context:
            self.context.close()
            self.context = None

    def open(self, url, offline=False):
        self.close_context()
        self.context = self.pw.chromium.launch_persistent_context(
            str(self.root / "profile"),
            executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or None,
            viewport={"width": 390, "height": 844}
        )
        self.context.set_offline(offline)
        self.page = self.context.new_page()
        self.page.goto(url)
        expect(self.page.locator("#nav-journey")).to_be_visible()
        return self.page

    def panel(self):
        self.page.locator("#open-offline").click()
        expect(self.page.locator("#offline-download")).to_be_enabled()

    def download(self):
        self.page.locator("#offline-download").click()
        expect(self.page.locator("#offline-status")).to_contain_text("Offline bereit", timeout=30_000)

    def rebuild(self, directory):
        build = runpy.run_path(str(ROOT / "build-offline.py"))["build"]
        (directory / "offline-pack.json").write_text(build(directory), encoding="utf-8")

    def test_android_entry_leaves_offline_download_optional(self):
        # Serve dist directly, as on the private Site.
        standalone = self.root / "www" / "insel"
        (self.site / "dist").rename(standalone)
        url = self.url.split("/urlaub/")[0] + "/insel/"
        page = self.open(url + "android.html")
        expect(page).to_have_url(url + "?maps=android")
        self.assertEqual(page.evaluate("caches.keys()"), [])
        self.panel()
        expect(page.locator("#offline-download")).to_have_text("Reise herunterladen")

    def test_android_entry_updates_an_existing_pack_before_launch(self):
        directory = self.site / "dist"
        # Older installations stored their index and scripts but had no Android entry.
        for file in ["android.html", "android-start.js"]:
            (directory / file).unlink()
        index = directory / "index.html"
        current = index.read_text()
        index.write_text(current.replace("<title>", "<title>Vorheriges Reisepaket · "))
        self.rebuild(directory)
        page = self.open(self.url)
        self.assertIn("Vorheriges Reisepaket", page.title())
        page.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("blue")
        page.locator("#mark").click()
        expect(page.locator("#mark")).to_have_attribute("aria-pressed", "true")
        self.panel()
        self.download()

        for file in ["android.html", "android-start.js"]:
            shutil.copy2(ROOT / "dist" / file, directory / file)
        index.write_text(current)
        self.rebuild(directory)
        page = self.open(self.url + "dist/android.html")
        expect(page).to_have_url(self.url + "dist/?maps=android")
        self.assertNotIn("Vorheriges Reisepaket", page.title())
        self.server.offline = True
        page = self.open(page.url, offline=True)
        page.locator("#nav-saved").click()
        page.locator('#cards [data-id="blue"]').click()
        expect(page.locator("#maps-open")).to_have_text("Maps-App öffnen")
        self.assertTrue(page.locator("#maps-open").get_attribute("href").startswith("intent:"))
        self.assertNotIn("Vorheriges Reisepaket", page.title())

    def test_cold_start_at_repository_entry(self):
        page = self.open(self.url)
        expect(page.locator("#offline-panel")).to_have_count(1)
        self.assertEqual(page.evaluate("caches.keys()"), [])
        page.locator('#journey [data-action="day"][data-date="2027-05-02"]').click()
        page.locator('#journey [data-action="pick"][data-role="main"]').click()
        dialog = page.locator("dialog[open]")
        dialog.locator('[name="plan"]').select_option("blue")
        dialog.get_by_role("button", name="Speichern").click()
        page.locator("#nav-discover").click()
        page.locator("#plan-menu").select_option("blue")
        page.locator("#mark").click()
        expect(page.locator("#mark")).to_have_attribute("aria-pressed", "true")
        self.panel()
        self.download()
        self.server.offline = True
        page = self.open(self.url + "index.html?quelle=lesezeichen", offline=True)
        self.assertIn("/urlaub/mauritius/dist/", page.url)
        self.panel()
        expect(page.locator("#offline-status")).to_contain_text("Offline bereit")
        page.locator("#close-offline").click()
        page.locator("#nav-journey").click()
        page.locator('#journey [data-action="day"][data-date="2027-05-02"]').click()
        expect(page.locator('#journey [data-slot="main"] [data-action="open"]')).to_have_attribute("data-id", "blue")
        page.locator("#nav-saved").click()
        page.locator('#cards [data-id="blue"]').click()
        expect(page.locator("#route-play")).to_be_visible()
        for image in page.locator(".detail-photo img").all():
            image.evaluate("img => img.decode()")
        # Every shipped offline resource is readable, regardless of its original version query.
        pack = json.loads((self.site / "dist/offline-pack.json").read_text())
        resources = [item["path"] for item in pack["files"]]
        missing = page.evaluate("""async paths => {
            const results = await Promise.all(paths.map(async path => {
              try { return (await fetch(path + '?v=offline-test')).ok ? null : path; }
              catch { return path; }
            }));
            return results.filter(Boolean);
        }""", resources)
        self.assertEqual(missing, [])

    def test_failed_and_retried_update_with_standalone_dist(self):
        # Deploy the identical dist tree directly at /insel/ without a repository entry worker.
        standalone = self.root / "www" / "insel"
        (self.site / "dist").rename(standalone)
        url = self.url.split("/urlaub/")[0] + "/insel/"
        page = self.open(url)
        self.panel()
        self.download()
        style = standalone / "style.css"
        original = style.read_text()
        style.write_text(original + "\n/* verified new edition */\n")
        self.rebuild(standalone)
        self.server.blocked = "/insel/routes.json"
        page.locator("#offline-download").click()
        expect(page.locator("#offline-status")).to_contain_text("vorheriges Paket", timeout=30_000)
        self.server.offline = True
        page = self.open(url + "index.html", offline=True)
        self.assertEqual(page.evaluate("(async () => (await fetch('style.css?v=12')).text())"), original)
        self.server.offline = False
        self.server.blocked = ""
        self.context.set_offline(False)
        self.panel()
        self.download()
        self.server.offline = True
        page = self.open(url, offline=True)
        self.assertIn("verified new edition", page.evaluate("async () => (await fetch('style.css')).text()"))

    def test_download_state_is_current_in_a_second_tab(self):
        first = self.open(self.url)
        second = self.context.new_page()
        second.goto(self.url)
        expect(second.locator("#open-offline")).to_have_attribute("data-ready", "false")
        self.panel()
        self.download()
        expect(first.locator("#open-offline")).to_have_attribute("data-ready", "true")
        second.locator("#open-offline").click()
        expect(second.locator("#offline-status")).to_contain_text("Offline bereit")
        expect(second.locator("#open-offline")).to_have_attribute("data-ready", "true")

    def test_missing_linked_asset_is_rejected_at_build_time(self):
        styles = self.site / "dist/app-shell.css"
        styles.unlink()
        with self.assertRaisesRegex(ValueError, "app-shell.css"):
            self.rebuild(self.site / "dist")

    def test_corrupt_first_download_never_reports_ready(self):
        # HTTP 200 with the wrong content is a common partial-deployment failure.
        (self.site / "dist/highlights/gorges.webp").write_bytes(b"wrong asset")
        page = self.open(self.url)
        self.panel()
        page.locator("#offline-download").click()
        expect(page.locator("#offline-status")).to_contain_text("Download fehlgeschlagen", timeout=30_000)
        expect(page.locator("#offline-download")).to_have_text("Reise herunterladen")
        shutil.copy2(ROOT / "dist/highlights/gorges.webp", self.site / "dist/highlights/gorges.webp")
        self.download()


if __name__ == "__main__":
    unittest.main(verbosity=2)
