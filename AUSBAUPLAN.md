# Ausbauplan für den Mauritius-Tagesplaner

Der Planer bietet 30 Ausflugsideen ab Shandrani. Suche und Merkliste helfen bei der Auswahl, die Karten zeigen 29 vorberechnete Rundfahrten. Für die Reise fehlen eine Zuordnung zu konkreten Tagen, ein verlässlich offline verfügbarer Plan und ein direkter Vergleich ähnlicher Ausflüge.

## 1. Meine Reisetage

**Ziel.** Aus der Merkliste wird ein Tagesprogramm, das sich bei Wetterwechsel rasch anpassen lässt.

**Umsetzung.** Im Ausflugsdetail führt «Für einen Tag einplanen» zur Tagesauswahl. Jeder Reisetag kann einen Hauptausflug, eine Regenalternative und eine kurze Notiz enthalten. Ein Tag darf frei bleiben. Reisezeitraum, Guide-Termin und erster Mietwagentag sind editierbar. Beim Verschieben auf einen belegten Tag die Belegung anzeigen und den Tausch bestätigen lassen. Das Programm unter einem eigenen, versionierten Schlüssel lokal speichern. Bereits gemerkte Ausflüge bleiben verfügbar.

**Abnahme.** Einen Bootsausflug und einen Museumsbesuch für denselben Tag einplanen, zur Regenalternative wechseln und den Bootsausflug verschieben. Nach dem Neuladen stimmen Datum und Auswahl. Ein belegter Tag behält seine Auswahl, wenn der Tausch abgebrochen wird.

## 2. Reise offline mitnehmen

**Ziel.** Am Morgen im Hotel laden und später unterwegs auf Tagesablauf, Treffpunkte und Karten zugreifen.

**Umsetzung.** Über die App einen vollständigen Download der kleinen statischen Website anbieten, inklusive Katalog, Texten, Fotos, Inselkontur und Routendaten. Ein Service Worker unter dem tatsächlichen Bereitstellungspfad verwaltet den Cache. «Offline bereit» erst anzeigen, wenn die gesamte Version gespeichert wurde. Bei einem abgebrochenen Update die letzte vollständige Version weiterverwenden. Externe Anbieterlinks und Google Maps als Online-Dienste kennzeichnen.

**Abnahme.** Das Paket über HTTPS laden, Browser schliessen, Flugmodus aktivieren und den Planer über die gespeicherte Startadresse erneut öffnen. Ein gemerkter Ausflug, seine Fotos und die Routenvorschau sind verfügbar. Ein unterbrochenes Update lässt die vorherige Version nutzbar. Getrennt auf Android/Chrome und iPad/Safari prüfen.

## 3. Ausflüge vergleichen

**Ziel.** Zum Beispiel vor der Wahl zwischen Glasbodenboot, Nordkatamaran und Bénitiers sehen, wie viel Zeit für die Anfahrt bleibt und welche Ausgaben anfallen.

**Umsetzung.** Zwei oder drei gemerkte Ausflüge nebeneinanderstellen. Auf dem Handy die Werte je Merkmal untereinander vergleichen. Dauer des Ausflugs, geschätzte Autofahrt, Strassenkilometer ab/bis Hotel, bekannte Kosten für zwei und enthaltene Leistungen aus den vorhandenen Daten übernehmen. «Preis offen», «Keine Tickets eingeplant» und «Kein Auto» als eigene Angaben behandeln. Bei Bootstouren gilt die Kilometerangabe für den Strassentransfer.

**Abnahme.** Einen Ausflug mit veröffentlichtem Eintritt, eine Tour mit offenem Preis und den Hoteltag vergleichen. Kein unbekannter Preis erscheint als CHF 0. Ein Transfer mit Zusatzkosten bleibt erkennbar. Eine Änderung am Ausflugsdatensatz ist im Vergleich ohne zweite Datenpflege sichtbar.

## Reihenfolge

Zuerst die Tagesplanung umsetzen und mit einer bestehenden Merkliste testen. Danach den Offline-Neustart mit den gespeicherten Reisetagen prüfen. Der Vergleich kann unabhängig davon auf den geprüften Katalog- und Preisangaben aufbauen.

## Was vor dem Ausbau geprüft wurde

| Bereich | Befund und Korrektur | Nachprüfung |
|---|---|---|
| Merkliste und Navigation | Ein zweiter Tab konnte eine vorhandene Auswahl überschreiben. Ein Suchvorschlag konnte die Merkliste verlassen. Die Speicherzugriffe, Filter und Browser-Historie berücksichtigen jetzt den aktuellen Zustand. | In zwei Tabs verschiedene Ausflüge merken, im ersten filtern, mit Zurück und Vorwärts wechseln und neu laden. |
| Karte und Datenabruf | Ein verzögerter Download der Inselkontur blockierte die bereits verfügbare Strassenroute. Ein fehlender Text- und Bildnachweis-Datensatz konnte den ganzen Katalog am Start hindern. | Einzelne Dateien blockieren oder beschädigt ausliefern. Katalog, verfügbare Kartenbestandteile und Ausflugsdetails bleiben bedienbar. |
| Treffpunkte und Preise | Falsche Zielpunkte wurden korrigiert, betroffene Strassenrouten neu berechnet und drei bisher offene Eintrittspreise ergänzt. Der Eurokurs verweist jetzt auf den historischen EZB-Beleg. | Für die Bénitiers-Tour gilt die Marina, für die dargestellte Drei-Inseln-Variante von Ebrahim Tours das Büro in Grand Baie. Die Tarifangaben beziehen sich auf den Quellenstand im Planer. |
| Routengenerator | Fehlende Strecken wurden teils als dauerhaft erledigt behandelt. Bei einem Fehler oder zwei gleichzeitigen Aufrufen konnten gespeicherte Ergebnisse verloren gehen. | Simulierte Anbieterausfälle, unvollständige Antworten und parallele Aktualisierungen in temporären Datenbeständen testen. |

Belege für die beiden Bootstreffpunkte und die Kursbasis. [Bénitiers-Tour](https://taxiservicemauritius.com/tour-packages/catamaran-cruise-ilot-benitiers/) · [Tourvarianten von Ebrahim Tours](https://ebrahimtours.mu/northern-islands-gabriel-plate-coin-de-mire/) · [EZB vom 4. Dezember 2026](https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261204.pdf)

Die Browserprüfungen liefen lokal in Chromium. Die private Bereitstellung und echte Mobilgeräte bilden eigene Prüfumgebungen. Zufahrten, Preise und der genaue Steg am Reisetag können sich ändern.
