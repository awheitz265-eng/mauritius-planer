# Mauritius-Tagesplaner

Statischer, mobiler Planer mit 30 Ausflugsideen, Suche, Merkliste, CHF-Richtpreisen und 29 Strassenrouten. Die interaktive Routenvorschau baut die vorhandene Geometrie ab der Basis bis zur Rückfahrt auf. Bootsetappen bleiben schematisch. Keine Echtzeit-Navigation.

## Lokal starten und prüfen

1. `node check.cjs` prüft Pläne, Kategorien, Routendaten, Budgetwerte und Suche.
2. `python3 -m http.server 8000 --directory dist` starten und `http://localhost:8000/` aufrufen.
3. «Chamarel und Le Morne» wählen, die Route abspielen, pausieren oder zum gewünschten Punkt schieben. Die Animation startet nie automatisch. Die Karte und Preise funktionieren auch ohne Abspielen.

## Daten und Bereitstellung

Die Kartenbeschriftung verweist auf OpenStreetMap-Mitwirkende, die vorab berechneten Strassenlinien stammen aus OSRM. Externe Besuchsinformationen sind bei den einzelnen Plänen verlinkt. `make-routes.py` ergänzt fehlende Routen über OSRM; beim normalen App-Start werden nur die bereits mitgelieferten Daten gelesen. Keine Zugangsdaten oder private Hosting-Konfiguration in diesem Repository. Das GitHub-Repo veröffentlicht die App nicht und ist nicht automatisch mit der bestehenden privaten Bereitstellung gekoppelt.
