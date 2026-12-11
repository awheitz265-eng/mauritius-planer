# Mauritius-Tagesplaner

Statischer, mobiler Planer mit 30 Ausflugsideen, Suche, Merkliste, CHF-Richtpreisen und 29 Strassenrouten. Die interaktive Routenvorschau baut die vorhandene Geometrie ab der Basis bis zur Rückfahrt auf. Bootsetappen bleiben schematisch. Keine Echtzeit-Navigation.

Der [Ausbauplan](AUSBAUPLAN.md) beschreibt Reisetage mit Regenalternative, Offline-Nutzung und Ausflugsvergleich.

## Lokal starten und prüfen

1. `node check.cjs` prüft Pläne, Kategorien, Routendaten, Budgetwerte und Suche.
2. `python3 -m http.server 8000 --directory dist` starten und `http://localhost:8000/` aufrufen.
3. «Chamarel und Le Morne» wählen, die Route abspielen, pausieren oder zum gewünschten Punkt schieben. Die Animation startet nie automatisch. Die Karte und Preise funktionieren auch ohne Abspielen.

## Regressionstests

- `python3 tests/test_routes.py` testet den Routengenerator mit simulierten Anbieterantworten und temporären Daten.
- Für die Browserprüfungen in einer Python-Umgebung `python3 -m pip install playwright` und `python3 -m playwright install chromium` ausführen. `python3 tests/test_browser.py` startet selbst einen lokalen Webserver und öffnet den Planer in Chromium. Ein vorhandenes Chromium kann mit `CHROMIUM_EXECUTABLE` angegeben werden.

## Daten und Bereitstellung

Die Kartenbeschriftung verweist auf OpenStreetMap-Mitwirkende, die vorab berechneten Strassenlinien stammen aus OSRM. Besuchsinformationen sind bei den einzelnen Plänen verlinkt. Die [Quellen der korrigierten Kartenpunkte](KARTENQUELLEN.md) unterscheiden Anbieter-Treffpunkte, Besucherziele und Orientierungspunkte. `make-routes.py` ergänzt fehlende Routen über OSRM. Mit `python3 make-routes.py benitiers gabriel` lassen sich einzelne Ziele nach einer Änderung der Treffpunkte neu berechnen. Beim Abruf eines vollständigen Routenpakets bleibt die vorherige Datei bei einem Fehler erhalten. Beim normalen App-Start werden nur die bereits mitgelieferten Daten gelesen. Keine Zugangsdaten oder private Hosting-Konfiguration in diesem Repository. Das GitHub-Repo veröffentlicht die App nicht und ist nicht automatisch mit der bestehenden privaten Bereitstellung gekoppelt.
