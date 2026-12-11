import contextlib
import io
import json
import multiprocessing
import os
from pathlib import Path
import runpy
import sys
import tempfile
import unittest
from unittest.mock import patch


SCRIPT = Path(__file__).resolve().parents[1] / "make-routes.py"
HOTEL = [57.7, -20.4]
PIER = [57.5, -20.3]
OLD = {"line": [HOTEL, PIER, HOTEL], "km": 99, "minutes": 90, "via": []}


def good_response():
    data = {"code": "Ok", "waypoints": [{"distance": 0}] * 3, "routes": [{
        "legs": [{"steps": [{"ref": "A1; A2"}]}],
        "geometry": {"coordinates": [HOTEL, PIER, HOTEL]},
        "distance": 19000, "duration": 2700,
    }]}
    return io.BytesIO(json.dumps(data).encode())


def concurrent_refresh(plan_id, ready):
    def synchronized_reply(*args, **kwargs):
        ready.wait(timeout=10)
        return good_response()

    with patch("urllib.request.urlopen", side_effect=synchronized_reply), \
            patch.object(sys, "argv", [str(SCRIPT), plan_id]), contextlib.redirect_stdout(io.StringIO()):
        runpy.run_path(str(SCRIPT), run_name="__main__")


class RouteGeneratorTest(unittest.TestCase):
    def setUp(self):
        old_dir = Path.cwd()
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        os.chdir(work.name)
        self.addCleanup(os.chdir, old_dir)
        Path("dist").mkdir()
        self.file = Path("dist/routes.json")
        self.file.write_text(json.dumps({"hotel": None, "boat": OLD, "road": OLD}))
        stop = ["Pier", *PIER]
        data = {"base": ["Hotel", *HOTEL], "plans": [
            {"id": "hotel", "stops": []},
            {"id": "boat", "boat": True, "stops": [stop, ["Island", 57.3, -20.3]]},
            {"id": "road", "stops": [["Town", 57.51, -20.31]]},
        ]}
        Path("dist/app.js").write_text("module.exports=" + json.dumps(data))
        self.urls = []

    def reply(self, request, **kwargs):
        self.urls.append(request.full_url)
        return good_response()

    def generate(self, *args, response=None):
        with patch("urllib.request.urlopen", side_effect=response or self.reply), \
                patch.object(sys, "argv", [str(SCRIPT), *args]), \
                contextlib.redirect_stderr(io.StringIO()), contextlib.redirect_stdout(io.StringIO()):
            try:
                runpy.run_path(str(SCRIPT), run_name="__main__")
            except SystemExit as exc:
                return exc.code
        return 0

    def test_cached_routes_need_no_requests(self):
        before = self.file.read_bytes()
        self.assertEqual(self.generate(), 0)
        self.assertEqual(self.urls, [])
        self.assertEqual(self.file.read_bytes(), before)

    def test_null_retried_and_absent_hotel_kept_off_road(self):
        self.file.write_text(json.dumps({"boat": None, "road": OLD}))
        self.assertEqual(self.generate(), 0)
        routes = json.loads(self.file.read_text())
        self.assertEqual(routes["boat"]["km"], 19)
        self.assertIsNone(routes["hotel"])
        self.assertEqual(routes["road"], OLD)
        self.assertEqual(len(self.urls), 1)
        self.assertIn("57.7,-20.4;57.5,-20.3;57.7,-20.4?", self.urls[0])

    def test_explicit_refresh_only_touches_requested_route(self):
        self.assertEqual(self.generate("road"), 0)
        routes = json.loads(self.file.read_text())
        self.assertEqual(routes["boat"], OLD)
        self.assertEqual(routes["road"]["via"], ["A1", "A2"])
        self.assertEqual(len(self.urls), 1)

    def test_partial_failure_preserves_original_bytes(self):
        self.file.write_text(json.dumps({"hotel": None, "boat": OLD, "road": OLD}, indent=2))
        before = self.file.read_bytes()
        def fail_road(request, **kwargs):
            if "57.51" in request.full_url:
                raise OSError("offline")
            return self.reply(request, **kwargs)
        self.assertNotEqual(self.generate("boat", "road", response=fail_road), 0)
        self.assertTrue(self.urls)
        self.assertEqual(self.file.read_bytes(), before)

    def test_secondary_provider_recovers_from_no_route(self):
        def no_route_then_ok(request, **kwargs):
            if "routing.openstreetmap.de" in request.full_url:
                return io.BytesIO(b'{"code":"NoRoute"}')
            return self.reply(request, **kwargs)
        self.assertEqual(self.generate("boat", response=no_route_then_ok), 0)
        self.assertEqual(json.loads(self.file.read_text())["boat"]["minutes"], 45)
        self.assertIn("router.project-osrm.org", self.urls[0])

    def test_missing_file_can_be_rebuilt(self):
        self.file.unlink()
        self.assertEqual(self.generate(), 0)
        routes = json.loads(self.file.read_text())
        self.assertIsNone(routes["hotel"])
        self.assertEqual(routes["road"]["km"], 19)
        self.assertEqual(routes["boat"]["km"], 19)
        self.assertEqual(len(self.urls), 2)

    def test_invalid_geometry_keeps_last_good_route(self):
        def invalid_route(request, **kwargs):
            data = json.load(self.reply(request, **kwargs))
            data["routes"][0]["geometry"]["coordinates"] = [HOTEL, PIER]
            return io.BytesIO(json.dumps(data).encode())

        before = self.file.read_bytes()
        self.assertNotEqual(self.generate("boat", response=invalid_route), 0)
        self.assertEqual(len(self.urls), 2)
        self.assertEqual(self.file.read_bytes(), before)

    def test_concurrent_refreshes_preserve_both_updates(self):
        # Both processes read the same cache before either receives its route.
        context = multiprocessing.get_context("spawn")
        ready = context.Barrier(2)
        processes = [context.Process(target=concurrent_refresh, args=(plan, ready))
                     for plan in ("road", "boat")]
        for process in processes:
            process.start()
        try:
            for process in processes:
                process.join(timeout=15)
                self.assertEqual(process.exitcode, 0)
        finally:
            for process in processes:
                if process.is_alive():
                    process.kill()
                    process.join()
        routes = json.loads(self.file.read_text())
        self.assertEqual([routes[k]["km"] for k in ("road", "boat")], [19, 19])

    def test_unknown_id_preserves_catalogue(self):
        before = self.file.read_bytes()
        self.assertNotEqual(self.generate("unknown"), 0)
        self.assertEqual(self.file.read_bytes(), before)
        self.assertEqual(self.urls, [])


if __name__ == "__main__":
    unittest.main()
