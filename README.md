# Wortwechsel

Ein deutschsprachiges Online-Teamspiel für Tabu und Zeichnen. Alle spielen im Browser. Für mündliche Hinweise und Antworten verwendet ihr denselben Raum oder einen externen Sprachchat.

## Lokal mit den Firebase-Emulatoren

Benötigt werden Node.js 24 mit npm und Java 21. Installiere mit `npm ci` die Abhängigkeiten. Starte in einem Terminal `npm run emulators` und in einem zweiten `npm run dev:emulator`. Öffne die von Vite ausgegebene Adresse. Die Emulator-Ansicht ist im Spiel gekennzeichnet. Über die lokale Netzwerkadresse von Vite können auch andere Geräte im selben Netz auf Entwicklungsserver und Emulatoren zugreifen, soweit die Firewall es erlaubt. Verwende die Emulatoren in einem vertrauenswürdigen Netz.

## Firebase und GitHub Pages einrichten

1. Führe im Projektordner `npm ci` aus.
2. Lege in der [Firebase Console](https://console.firebase.google.com/) ein Projekt im Spark-Tarif an. Registriere unter **Projekteinstellungen → Allgemein → Deine Apps** eine Web-App.
3. Öffne **Authentication → Anmeldemethode** und aktiviere **Anonym**.
4. Erstelle unter **Realtime Database** eine Datenbank im gesperrten Modus. Kopiere ihre vollständige URL, einschließlich der Region, falls sie in der URL steht.
5. Kopiere `.env.example` nach `.env.local`. Trage `apiKey`, `authDomain`, `projectId` und `appId` aus der Firebase-Webkonfiguration sowie die kopierte Datenbank-URL als `VITE_FIREBASE_DATABASE_URL` ein. Diese Webkonfiguration ist im Browser sichtbar. Die Zugriffsrechte regeln die Security Rules.
6. Öffne in der Realtime Database den Tab **Regeln**, füge den Inhalt von `database.rules.json` ein und veröffentliche ihn. Alternativ nutze nach dem CLI-Login `npx firebase deploy --only database --project DEINE_PROJEKT_ID`.
7. Starte `npm run dev`. Verwende für eine Vorschau des Production Builds `npm run build` und danach `npm run preview`.
8. Lade den Quellcode einschließlich des Workflow-Ordners in ein öffentliches GitHub-Repository auf den Branch `main` hoch. Lege unter **Settings → Secrets and variables → Actions → Variables** die fünf `VITE_FIREBASE_…`-Variablen mit den gleichen Werten wie in `.env.local` an.
9. Wähle unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions**. Starte den Workflow **GitHub Pages** im Actions-Tab oder pushe nach `main`. Relative Vite-Pfade funktionieren auch unter `/<repository>/`. Einladungen hängen `#raum=<CODE>` an diese Adresse, sodass Pages keine serverseitigen Umleitungen braucht. [GitHub Pages mit eigenem Workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
10. Öffne die veröffentlichte Seite mit vier unabhängigen Browsersitzungen oder Geräten. Erstelle einen Raum und tritt per Code, Link oder QR bei. Verteilt euch auf zwei Teams und setzt alle auf bereit. Standardmäßig startet eine gemischte Partie mit Tabu und wechselt danach zum Zeichnen. Prüfe die Wiederaufnahme nach einem Neuladen und das Runden- oder Spielergebnis.

## Spielbetrieb

Der Host kann zwei bis sechs Teams einstellen, verteilen, umbenennen und einfärben. Jedes Team braucht mindestens zwei verbundene Spieler zum Start. Ein Zug dauert 10 bis 180 Sekunden. Bei manueller Folge schaltet der Host die nächste Phase per **Weiter** frei. Ein Punktelimit kann die Partie vorzeitig beenden. Je nach Einstellung können Teammitglieder ihre Tipps schreiben oder Antworten mündlich geben. Die aktive Rolle kann gesprochene Antworten bestätigen.

Die Bank enthält 520 eigens zusammengestellte deutsche Begriffe in 13 Kategorien und drei Schwierigkeitsstufen. Unter **Eigene Wörter** wird je Zeile ein Begriff eingegeben. Bis zu fünf verbotene Wörter folgen getrennt durch `|`. Der JSON-Import akzeptiert bis zu 200 Einträge. Für Ersetzungen und Synonyme können `aliases` und `synonyms` im Import gesetzt werden. Die Auswahl **Wortlisten** bestimmt, ob die eigenen Begriffe allein oder gemeinsam mit den Standardbegriffen verwendet werden.

```json
{
  "version": 1,
  "words": [
    {
      "term": "Regenschirm",
      "forbidden": ["Regen", "nass", "Griff"],
      "aliases": [],
      "synonyms": ["Schirm"],
      "draw": true,
      "tabu": true
    }
  ]
}
```

## Architektur und Grenzen

- `control` verwaltet Host und Beitritt. Jeder verbundene Tab hat einen eigenen Präsenzschlüssel mit `onDisconnect`. Der Host erneuert seine Berechtigung regelmäßig. Bleibt die Erneuerung aus, kann ein verbundener Teilnehmer sie nach maximal rund 22 Sekunden seit der letzten Erneuerung transaktional übernehmen. Bei ausgesetztem Browser können Spielphasen vorübergehend stehen bleiben. Die Endzeit eines laufenden Zugs bleibt bestehen.
- `players`, `teams`, `assignments`, `settings` und `game` werden getrennt abonniert. Die Geräte berechnen den Timer aus Firebase-Serverzeitversatz und gemeinsamem Endzeitpunkt. Treffer werden an Karten-ID, Zug-ID und Spielrevision gebunden. Der Host verarbeitet sie transaktional und veröffentlicht genau einen Nachfolger für die Karte.
- `prompts` liefert die aktuelle Karte an die aktive Rolle. Der Host hat für Wortvergabe, schriftliche Prüfung und Übergabe Zugriff auf `deck`, `prompts` und `actions`. Ein manipulierter Host kann damit geheime Wörter lesen oder die Partie kompromittieren. Anonyme Identitäten und Raumcodes bieten keinen Schutz gegen einen Teilnehmer, der mit einem neuen Browserprofil und bekanntem Code erneut beitritt. Es gibt keine serverseitige Ratenbegrenzung pro Teilnehmer.
- `drawings` speichert normalisierte Punkte in gebündelten Teilupdates. Zeichen- und Kartenpfade vorheriger Begriffe werden nach dem Kartenwechsel entfernt. Bei einer regulär abgeschlossenen Partie werden temporäre Zeichnungen, Anfragen und das Deck entfernt. Bei vollständig verlassenen Räumen kann kein Client mehr aufräumen. Der Betreiber kann verwaiste Räume im Firebase-Administratorbereich löschen.
- Spark unterstützt höchstens 100 gleichzeitige Realtime-Database-Verbindungen pro Projekt, 1 GB Daten und 10 GB Downloads im Monat. Pro Browser-Tab zählt eine Verbindung. Mehrere Schulklassen teilen sich diese Grenzen. [Firebase-Preise und Limits](https://firebase.google.com/pricing)
- Button, Input und Badge stammen aus dem Original-Registry von Neobrutalism Components. Das projektspezifische Layout verwendet deren Tailwind-Designvariablen und eigene Spielflächen. Die MIT-Lizenz liegt neben den Komponenten. DM Sans liegt lokal mit OFL-Lizenz bei. Die Signale werden mit Web Audio erzeugt. [Neobrutalism Components](https://www.neobrutalism.dev/docs/installation)

## Tests und Build

- `npm test` prüft Spiellogik und Wörter.
- `npm run test:rules` startet die Emulatoren temporär für Regeln, Rollen, Transaktionen und Host-Übergabe. Port 9000 und Port 9099 müssen frei sein.
- Für Browserprüfungen zuerst `npm run emulators` starten. Dann einmal `npx playwright install chromium --only-shell` und anschließend `npm run test:e2e` ausführen. Playwright startet Vite selbst.
- `npm run build` prüft TypeScript und erstellt `dist/`. Für GitHub Pages kopiert der Workflow das Build-Artefakt und veröffentlicht es.
