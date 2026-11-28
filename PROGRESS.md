# Entwicklungsstand

## Fertig

- Deutsches Hauptmenü und responsive Spielansichten mit den originalen Neobrutalism-Komponenten Button, Input und Badge.
- Online-Räume mit Code, Einladungslink, QR-Code, anonymer Anmeldung, Präsenz je Tab, Wiederaufnahme beim Neuladen und transaktionaler Host-Übergabe.
- Zwei bis sechs Teams, Teamverwaltung, Bereitschaft, Auslosen und Ausgleichen.
- Tabu, Zeichnen und gemischte Partien mit Rollenansichten, gemeinsamem Timer, transaktionalen Punkten, optionalem Punktelimit, Rundenstatistik und Revanche.
- Realtime-Canvas mit normalisierten Punkten, Touch- und Maus-Eingabe, Radiergummi, Farben, Strichstärke, Rückgängig, Wiederholen und Leeren.
- 520 deutsche Begriffe und eigene Wortlisten mit JSON-Import und -Export.
- Lokale persönliche Einstellungen, Sound und optionale Vibration.
- Firebase-Regeln, Emulator-Konfiguration, Produktionsbuild und GitHub-Pages-Workflow.

## Geprüft

- Vier automatisierte Logiktests bestanden.
- Firebase-Emulator-Prüfungen für Raumzugriff, Eingabegrenzen, Rollen, geheime Karten, gesperrte Punktänderungen und konkurrierende Host-Übernahmen bestanden.
- Zwei Playwright-Szenarien bestanden. Die vollständige Partie mit fünf unabhängigen Browserprofilen deckte Code, Einladungslink und QR-Code, Teams, Tabu, gleichzeitige Antworten, synchronen Timer, Neuladen, Live-Zeichnung mit Maus und emuliertem Touch, Team- und Rundenwechsel, Punktelimit, Ergebnis und Rückkehr zur Lobby ab. Das zweite Szenario prüfte Host-Übergabe bei Netzverlust und Wiederverbindung.
- Hauptmenü bei 320, 390, 844 und 1360 Pixel Breite geprüft. Der Production Build lief im simulierten GitHub-Pages-Unterpfad mit Einladungslink.
- npm-Audit der Produktionsabhängigkeiten meldete nach Aktualisierung der transitiven Abhängigkeit keine bekannten Schwachstellen.

## Offen für den Betrieb

- Firebase-Projekt im Spark-Tarif konfigurieren, anonyme Anmeldung aktivieren und die Regeln veröffentlichen.
- GitHub-Pages-Repository und Workflow-Variablen anlegen. Danach einen Test mit der veröffentlichten URL durchführen.
- Die mobile Prüfung lief mit Browseremulation. Reale Mobilgeräte, Stifte und die Auslastung mehrerer Schulklassen wurden nicht getestet.
- Der Host ist die autoritative Instanz und kann mit einem manipulierten Client die Partie einsehen oder verändern. Details und Spark-Grenzen stehen in der README.
