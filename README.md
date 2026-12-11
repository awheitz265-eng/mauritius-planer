# Inselkompass · Mauritius

Mobile Reise-App mit elf vorbelegten Reisetagen vom 1. bis 11. Mai 2027, 30 Ausflugsideen ab Shandrani und 29 vorberechneten Strassenrouten. Die Reisedaten sind anpassbar.

## Benutzung

- **Reisetage.** Ein Datum antippen und Hauptausflug, Regenalternative oder Tagesnotiz ergänzen. Über «Für einen Tag einplanen» funktioniert die Zuordnung auch direkt im Ausflug. Ein belegter Zielplatz lässt sich nach Bestätigung tauschen. Guide-Termin, Mietwagenbeginn und Reisedauer werden unter «Reisedaten» eingestellt.
- **Entdecken und Merkliste.** Nach Orten oder Aktivitäten suchen und interessante Ausflüge merken. Beim Planen stehen gemerkte Ausflüge zuerst zur Auswahl.
- **Offline.** In der App oben «Offline» öffnen und «Reise herunterladen» wählen. Erst wenn «Offline bereit» erscheint, ist das vollständige Paket auf diesem Gerät verfügbar. Es umfasst Ausflüge, Fotos, Texte und die Routenvorschau. Die externen Google-Maps- und Anbieterlinks benötigen Internet. Das Systemmenü des Browsers ermöglicht auch das Hinzufügen zum Startbildschirm.
- **Speicherung.** Die Planung und die Merkliste liegen im jeweiligen Browser bzw. der installierten Web-App auf dem Gerät. Ein Löschen der Websitedaten entfernt auch die Reiseplanung. Nach einer Installation das Paket innerhalb der installierten App prüfen.

## Gestaltung

Das Layout richtet sich nach dem verfügbaren Platz. Auf schmalen Displays bleiben die vier Hauptbereiche unten erreichbar, auf breiten Bildschirmen stehen sie am linken Rand. Die Navigation kombiniert kurze Bezeichnungen mit Symbolen. Quelle: [Android Adaptive Navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation) und [Apple Human Interface Guidelines für Tabs](https://developer.apple.com/design/human-interface-guidelines/tab-bars).

## Lokal starten und prüfen

1. `node check.cjs` prüft den Ausflugskatalog. Nach Änderungen unter `dist/` erzeugt `python3 build-offline.py` das Paketmanifest neu. `python3 build-offline.py --check` vergleicht es mit den exakten Dateiinhalten.
2. `python3 -m http.server 8000 --directory dist` starten und `http://localhost:8000/` aufrufen.
3. «Chamarel und Le Morne» wählen, die Route abspielen, pausieren oder zum gewünschten Punkt schieben. Die Animation startet nie automatisch. Die Karte und Preise funktionieren auch ohne Abspielen.

## Regressionstests

- `python3 tests/test_routes.py` testet den Routengenerator mit simulierten Anbieterantworten und temporären Daten.
- Für die Browserprüfungen in einer Python-Umgebung `python3 -m pip install playwright` und `python3 -m playwright install chromium` ausführen. `python3 tests/test_browser.py` startet selbst einen lokalen Webserver und öffnet den Planer in Chromium. Ein vorhandenes Chromium kann mit `CHROMIUM_EXECUTABLE` angegeben werden. Alle Python-Tests lassen sich gemeinsam über `python3 -m unittest discover -s tests` starten.

## Daten und Bereitstellung

Die Kartenbeschriftung verweist auf OpenStreetMap-Mitwirkende, die vorab berechneten Strassenlinien stammen aus OSRM. Besuchsinformationen sind bei den einzelnen Plänen verlinkt. Die [Quellen der korrigierten Kartenpunkte](KARTENQUELLEN.md) unterscheiden Anbieter-Treffpunkte, Besucherziele und Orientierungspunkte. `make-routes.py` ergänzt fehlende Routen über OSRM. Mit `python3 make-routes.py benitiers gabriel` lassen sich einzelne Ziele nach einer Änderung der Treffpunkte neu berechnen. Beim Abruf eines vollständigen Routenpakets bleibt die vorherige Datei bei einem Fehler erhalten. Beim normalen App-Start werden nur die bereits mitgelieferten Daten gelesen. Keine Zugangsdaten oder private Hosting-Konfiguration in diesem Repository. Der öffentliche GitHub-Pages-Planer und die private App haben getrennte Veröffentlichungen. Ein offener Pull Request aktualisiert GitHub Pages nicht automatisch.
