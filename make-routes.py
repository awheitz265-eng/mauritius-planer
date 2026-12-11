"""Gespeicherte OSRM-Rundfahrten ab Shandrani aktualisieren."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import math
import os
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
import urllib.request


PROVIDERS = (
    "https://routing.openstreetmap.de/routed-car/route/v1/driving/",
    "https://router.project-osrm.org/route/v1/driving/",
)
ROUTE_FILE = Path("dist/routes.json")


def fetch_route(url, waypoint_count):
    request = urllib.request.Request(url, headers={"User-Agent": "MauritiusMapPlanner/1.1 (static route rendering)"})
    with urllib.request.urlopen(request, timeout=14) as response:
        data = json.load(response)
    if data["code"] != "Ok":
        raise ValueError(data["code"])
    waypoints = data["waypoints"]
    if len(waypoints) != waypoint_count or not all(0 <= waypoint["distance"] < 650 for waypoint in waypoints):
        raise ValueError("Wegpunkte fehlen oder liegen zu weit von der Strasse entfernt")

    route = data["routes"][0]
    line = route["geometry"]["coordinates"]
    if (len(line) < 2 or line[0] != line[-1] or
            not all(len(xy) == 2 and all(math.isfinite(x) for x in xy) for xy in line)):
        raise ValueError("Keine vollständige Rundfahrt")
    if not all(math.isfinite(route[k]) and route[k] > 0 for k in ("distance", "duration")):
        raise ValueError("Ungültige Routendistanz oder -dauer")
    names = []
    for leg in route["legs"]:
        for step in leg["steps"]:
            for ref in (step.get("ref") or "").split(";"):
                name = ref.strip()
                if name and name not in names:
                    names.append(name)
    return {"line": [[round(x, 5) for x in xy] for xy in line],
            "km": round(route["distance"] / 1000), "minutes": round(route["duration"] / 60), "via": names[:7]}


def make_route(plan, hotel):
    stops = plan["stops"]
    if plan.get("boat") or plan.get("onlyFirst") or plan["id"] in {"islands", "sugar", "penny"}:
        stops = stops[:1]  # Boat transfers and stops within walking distance.
    points = [hotel, *(stop[1:3] for stop in stops), hotel]
    coords = ";".join(",".join(map(str, point)) for point in points)
    query = coords + "?overview=simplified&geometries=geojson&steps=true&alternatives=false"
    for provider in PROVIDERS:
        try:
            return fetch_route(provider + query, len(points))
        except (OSError, ValueError, KeyError, IndexError, TypeError) as exc:
            print(f"{plan['id']} ({provider}): {exc}", file=sys.stderr)
    raise ValueError(f"Route für {plan['id']} konnte nicht berechnet werden.")


def read_routes():
    return json.loads(ROUTE_FILE.read_text(encoding="utf-8")) if ROUTE_FILE.exists() else {}


def merge_updates(updates):
    # Lock a stable file outside dist: routes.json itself is replaced on every write.
    cache_key = os.fsencode(os.path.normcase(ROUTE_FILE.resolve()))
    lock_name = "mauritius-routes-" + hashlib.sha256(cache_key).hexdigest() + ".lock"
    with (Path(tempfile.gettempdir()) / lock_name).open("a+b") as lock:
        if os.name == "nt":
            import msvcrt
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(lock, fcntl.LOCK_EX)
        current = read_routes()
        merged = {**current, **updates}
        if merged != current:
            write_routes(merged)
        # Closing the handle releases the OS lock, including on process termination.


def write_routes(routes):
    tmp = tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=ROUTE_FILE.parent, delete=False)
    temp_path = Path(tmp.name)
    try:
        with tmp:
            json.dump(routes, tmp, ensure_ascii=False, separators=(",", ":"))
            tmp.write("\n")
        mode = stat.S_IMODE(ROUTE_FILE.stat().st_mode) if ROUTE_FILE.exists() else 0o644
        temp_path.chmod(mode)
        temp_path.replace(ROUTE_FILE)
    finally:
        temp_path.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Nur die genannten Pläne neu berechnen (Standard: fehlende Routen).")
    ids = set(parser.parse_args().ids)
    node = 'const {plans,base}=require("./dist/app.js");console.log(JSON.stringify({plans,base}));'
    catalog = json.loads(subprocess.check_output(["node", "-e", node]))
    plans = catalog["plans"]
    unknown = ids - {p["id"] for p in plans}
    if unknown:
        parser.error("Unbekannte Ausflüge: " + ", ".join(sorted(unknown)))

    existing = read_routes()
    updates = {}
    if not ids or "hotel" in ids:
        updates["hotel"] = None
    needed = ids or {p["id"] for p in plans if not existing.get(p["id"])}
    pending = [p for p in plans if p["id"] != "hotel" and p["id"] in needed]
    try:
        with ThreadPoolExecutor(max_workers=3) as pool:
            futures = [(p["id"], pool.submit(make_route, p, catalog["base"][1:3])) for p in pending]
            for plan_id, future in futures:
                updates[plan_id] = future.result()
    except ValueError as exc:
        print(exc, file=sys.stderr)
        return 1

    merge_updates(updates)
    print(f"{len(pending)} Strassenrouten geprüft.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
