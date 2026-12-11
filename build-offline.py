"""Generate or verify the integrity manifest for the downloadable travel app."""
import argparse
import base64
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class AppReferences(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag in {"script", "img"} and attrs.get("src"):
            self.paths.append(attrs["src"])
        elif tag == "link" and set(attrs.get("rel", "").split()) & {"stylesheet", "icon", "apple-touch-icon", "manifest"}:
            self.paths.append(attrs["href"])


def check_dependencies(directory):
    references = AppReferences()
    references.feed((directory / "index.html").read_text(encoding="utf-8"))
    manifest = json.loads((directory / "manifest.webmanifest").read_text(encoding="utf-8"))
    paths = references.paths + [icon["src"] for icon in manifest["icons"]]
    for reference in [*paths, "sw.js", "routes.json", "island.json"]:
        url = urlsplit(reference)
        if url.scheme == "data":
            continue
        asset = (directory / unquote(url.path)).resolve()
        if url.scheme or url.netloc or not asset.is_relative_to(directory.resolve()) or not asset.is_file():
            raise ValueError(f"Lokale Abhängigkeit für das Offline-Paket fehlt: {reference}")


def build(directory):
    check_dependencies(directory)
    entries = []
    for path in sorted(directory.rglob("*")):
        name = path.relative_to(directory).as_posix()
        if not path.is_file() or name in {"offline-pack.json", "sw.js"}:
            continue
        data = path.read_bytes()
        digest = base64.b64encode(hashlib.sha256(data).digest()).decode("ascii")
        entries.append({"path": name, "bytes": len(data), "integrity": "sha256-" + digest})
    fingerprint = json.dumps(entries, ensure_ascii=False, separators=(",", ":")).encode()
    version = hashlib.sha256(fingerprint).hexdigest()
    return json.dumps({"version": version, "files": entries}, indent=2, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail when the manifest is missing or stale")
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent / "dist"
    target = directory / "offline-pack.json"
    try:
        content = build(directory)
    except (OSError, ValueError) as exc:
        parser.exit(1, str(exc) + "\n")
    if args.check:
        if not target.is_file() or target.read_text(encoding="utf-8") != content:
            parser.exit(1, "Offline-Paket veraltet. Bitte python3 build-offline.py ausführen.\n")
    else:
        target.write_text(content, encoding="utf-8")
    print(f"Offline-Paket geprüft ({len(json.loads(content)['files'])} Dateien).")
