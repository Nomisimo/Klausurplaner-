# Prüfungsplaner

Lern-App für die Abschlussprüfung **Fachkraft für Veranstaltungstechnik** (IHK, schriftlich ab 11. Mai 2027).
Aufbau wie Netzwerkplaner und Stromplaner: React 18, esbuild, alles in einer HTML-Datei.

## Phase 1: Lernen

- **Heute:** Tage bis zur Prüfung, Tagesrunde, Prüfungsreife je Prüfungsbereich, letzte 14 Tage.
- **Lernfelder:** LF 1 bis 11 plus WiSo mit Lektionen, Fortschritt und Themen laut Rahmenlehrplan. Fehlt zu einem Thema Stoff, steht dort „Lücke“, und Claude kann eine Lektion aus amtlichen Regeln schreiben.
- **Üben:** frei nach Lernfeld, Aufgabentyp oder „nur meine Schwächen“.
- **Klausur:** Prüfungsaufbau und Bestehensregeln. Testklausuren kommen in Phase 3.
- **Material:** Lernzettel als Foto, PDF, Word oder Text importieren. Claude ordnet sie einem Lernfeld zu, schreibt Lektion und Aufgaben, prüft die Aufgaben ein zweites Mal, und du bestätigst vor dem Speichern.

Wiederholungen laufen über [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) (MIT). Der längste Abstand endet immer vor dem Prüfungstag. Die Tagesrunde mischt Lernfelder und gibt der Energieversorgung doppeltes Gewicht, weil sie allein bestanden werden muss. Offene Fragen bewertet Claude mit 0 bis 10 Punkten und nennt die Fehlerursache. Mit „Stimmt nicht“ korrigierst du eine Aufgabe oder blendest sie aus.

## Daten und Privatsphäre

Eigene Lernzettel und Klausuren kommen **nie** ins Repo (siehe `.gitignore`). Sie werden in der App importiert und liegen nur im privaten Speicher der Claude-Seite (`data/users/<id>/…`), den nur du lesen kannst. Derselbe Speicher sorgt dafür, dass Handy und PC denselben Stand haben.

Im Repo steht nur ein **Grundbestand** (`src/data/basis.js`): rund 100 Karteikarten und Musteraufgaben, aus allgemein zugänglichem Fachwissen geschrieben. Werte mit dem Hinweis „mit Tabellenbuch abgleichen“ sollten gegen das eigene Tabellenbuch geprüft werden.

Außerhalb von Claude (z. B. die Datei lokal geöffnet) speichert die App im Browser per localStorage; Claude-Funktionen sind dann aus.

## Entwickeln

```bash
npm install
npm run build   # → dist/pruefungsplaner.html
npm run watch   # baut bei jeder Änderung neu
npm test        # FSRS-Planung und Grundbestand prüfen
```

Die Claude-Seite braucht diese Fähigkeiten: `db`, `user`, `sample` (mit Bildern), `assets`, `ui`.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `src/data/curriculum.js` | Prüfungsbereiche, Gewichte, Lernfelder und Themen |
| `src/data/basis.js` | Grundbestand an Lektionen, Karten, offenen Fragen; bekannte Fehler aus Lernzetteln |
| `src/srs.js` | FSRS, Tagesrunde, Prüfungsreife |
| `src/store.js` | Speicher (Claude-Datenbank oder localStorage) |
| `src/ai.js` | Claude: Bewerten, Material auswerten, zweite Prüfung, Lücken füllen |
| `src/extract.js` | Text aus PDF (pdf.js) und Word (mammoth), beide bei Bedarf von jsDelivr geladen |
| `src/views/` | Oberfläche |

## Nächste Phasen

2 Rechnen und Grafiken · 3 Testklausuren, Tagesplan nach Schwächen, Druck · 4 Fachgespräch üben · 5 eigene App (Windows, macOS, Android, offline)
