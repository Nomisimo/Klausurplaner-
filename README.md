# Prüfungsplaner

Lern-App für die Abschlussprüfung **Fachkraft für Veranstaltungstechnik** (IHK, schriftlich ab 11. Mai 2027). **Mediengestalter/in Bild und Ton** (schriftlich am 12. Mai 2027) ist vorbereitet und bleibt verborgen, bis ein Admin den Beruf auf dem Server öffnet.
Aufbau wie Netzwerkplaner und Stromplaner: React 18, esbuild, alles in einer HTML-Datei.

## Phase 1: Lernen

- **Heute:** Tage bis zur Prüfung, Tagesrunde, Prüfungsreife je Prüfungsbereich, letzte 14 Tage.
- **Lernfelder:** LF 1 bis 11 plus WiSo mit Lektionen, Fortschritt und Themen laut Rahmenlehrplan. Fehlt zu einem Thema Stoff, steht dort „Lücke“, und Claude kann eine Lektion aus amtlichen Regeln schreiben.
- **Üben:** frei nach Lernfeld, Aufgabentyp (auch nur Symbole und Piktogramme) oder „nur meine Schwächen“.
- **Klausur:** Prüfungsaufbau und Bestehensregeln. Testklausuren kommen in Phase 3.
- **Profil:** Serie, XP und Level, dazu Statistik und vier kurze Bereiche mit Unterseiten: Meine Einstellungen (gelten fürs eigene Konto: Lernplan, Antje und Töne, Lernmodell, Antworten lokal prüfen), Konto, Server-Einstellungen (nur Admins, gelten für alle: Inhaltsverwaltung mit Meldungen und Freigaben, Aufgaben, Grafiken, Lexikon, Import, Verlauf und Moodle-Katalog, dazu Benutzer, Web-App, Daten übertragen) und, nur ohne Server, **Material und Import**: Lernzettel als Foto, PDF, Word oder Text importieren. Claude ordnet sie einem Lernfeld zu, schreibt Lektion und Aufgaben, prüft die Aufgaben ein zweites Mal, und du bestätigst vor dem Speichern.

Was drankommt, entscheidet ein Lernmodell nach Elo (Kompetenz je Lernfeld und Thema, Schwierigkeit je Aufgabe, Antwortqualität aus Ergebnis, Zeit und Selbstbewertung); beim ersten Start gibt es eine Selbsteinschätzung und einen Kurztest. Wiederholungen laufen über [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) (MIT). Der längste Abstand endet immer vor dem Prüfungstag. Die Tagesrunde mischt Lernfelder und gibt der Energieversorgung doppeltes Gewicht, weil sie allein bestanden werden muss. Offene Fragen bewertet Claude mit 0 bis 10 Punkten und nennt die Fehlerursache. Mit „Stimmt nicht“ korrigierst du eine Aufgabe oder blendest sie aus.

## Drei Wege, die App zu nutzen

| Weg | Daten | Claude-Funktionen |
| --- | --- | --- |
| **Web-App** vom [Planer-Server](https://github.com/Nomisimo/Planer-Server) unter `https://<server>/lernen` (Handy, Browser, als Symbol auf dem Startbildschirm) | Konto auf dem Server: Aufgaben und Lernstand zentral, alle Geräte gleich | aus |
| **PC-App** (Electron, `npm run desktop`, Installer mit `npm run dist:win` / `dist:mac`) | wie Web-App, Server-Adresse beim ersten Anmelden | aus |
| **Android-App** (Capacitor, APK am Release, `npm run dist:android`) | wie PC-App | aus |
| **Claude-Seite** | privater Speicher der Claude-Seite | an (Bewerten, Material auswerten, Einfach lernen mit neuen Aufgaben) |

Mit Server gilt:

- **Konten** legt nur ein Admin an (Profil → Server-Einstellungen → Benutzer verwalten). Den ersten Admin legt der Server aus `LERN_ADMIN_NAME`/`LERN_ADMIN_PASSWORT` an.
- **Aufgaben** liegen zentral. Der Admin spielt einmal den Grundbestand ein (Profil → Server-Einstellungen → Grundbestand). Neue Aufgaben entstehen im Editor oder mit einem eigenen Agenten im [Aufgaben-Format](docs/AUFGABEN-FORMAT.md). Hochladen und bearbeiten können nur Admins (Profil → Server-Einstellungen → Inhaltsverwaltung). Autor und Agent stehen in der Quellenzeile jeder Aufgabe.
- **Welche Aufgaben nutzen?** Unter Profil → Meine Einstellungen → „Welche Aufgaben nutzen?“ wählt jede Person Autoren und Agenten ab, deren Aufgaben sie nicht lernen will.
- **Sterne:** Nach dem Aufdecken kann man die Frage mit 1 bis 5 Sternen bewerten. Gut bewertete neue Aufgaben kommen zuerst dran.
- **Meldungen-Pool:** Jede Änderung an Aufgaben, Lexikon und Moodle-Links, auch von Admins, landet unter Server-Einstellungen → Meldungen und Freigaben und gilt erst nach der Freigabe. Der Verlauf zeigt, wer was wann geändert und freigegeben hat; ein alter Stand lässt sich im Editor zurückholen.
- **Moodle:** Unter Lernen → Moodle finden Admins und freigeschaltete Konten (Haken unter Benutzer verwalten) Arbeitsblätter nach Fach, Kurs, Thema oder Aufgabe. Der Katalog entsteht aus dem Verzeichnis in der `moodle-links.json` (gebaut mit `scripts/moodle-index.mjs`, hochgeladen von einem Admin) und den Links in den Quellen der Aufgaben. „Im Kurs zeigen“ springt an die Stelle im Kurs (genauer ab Planer-Server 0.15.0 mit verbundenem Moodle-Konto). Am Handy öffnet ein Schalter Kurse in der Moodle-App.
- **Korrekturen:** Bei einer inhaltlichen Korrektur steigt die Version, der Lernstand zu dieser Aufgabe fängt bei allen bei 0 an, und auf der Startseite erscheint ein kurzer Hinweis. Alle anderen schicken mit „Stimmt nicht“ eine Meldung.
- **Super-Admins** (ab Planer-Server 0.17.0) sind Admins, die unter Server-Einstellungen zusätzlich „Nutzung der App“ (alle zusammen, ohne Namen, erst ab drei Personen) und „Alle Nutzer“ (Statistik und Geräte je Konto) sehen, Daten übertragen und eigene App-Fassungen hochladen. Der Server prüft das bei jeder Abfrage.
- **Offline:** Ab Planer-Server 0.6 speichert ein Service Worker die Web-App selbst, sie startet also auch ohne Netz. Die App merkt sich den letzten Stand und schickt Änderungen nach, sobald der Server erreichbar ist. Andere Geräte gleichen sich alle 10 Sekunden und beim Zurückkehren in die App ab, Spiele und Einladungen auf ihrer Seite alle 5 Sekunden.
- **Web-App aktualisieren:** Ab Planer-Server 0.13.0 sehen Admins in der Web-App einen Hinweis, sobald es ein neues Release gibt. Der Knopf dort oder unter Profil → Server-Einstellungen → Web-App auf dem Server lässt den Server die neue Version von GitHub holen. Eigene Fassungen: `npm run build`, dann `dist/pruefungsplaner.html` an derselben Stelle hochladen.

## PC-App: Release und Updates

Wie bei Netzwerkplaner und Stromplaner: Version in `package.json` und `CHANGELOG.md` erhöhen, dann einen Tag `v<version>` pushen (oder Actions → Release → „Run workflow“). Der Workflow baut die Installer für Windows und macOS, hängt die Web-App `pruefungsplaner.html` an und veröffentlicht das Release. Die PC-App prüft beim Start die Releases: Unter Windows lädt sie das Update im Hintergrund und installiert es nach Bestätigung, am Mac lädt sie das DMG und öffnet es. Tags mit Bindestrich (`v0.2.0-beta.1`) sind Betas und gehen nur an Beta-Versionen.

## Android-App

Die Android-App (Ordner `android/`, [Capacitor](https://capacitorjs.com)) enthält dieselbe `pruefungsplaner.html` wie die Web-App und läuft wie die PC-App: Server-Adresse beim ersten Anmelden, startet auch ohne Netz. `scripts/android-web.mjs` setzt vor die App die Brücke aus `scripts/android-bruecke.js` (`window.ppDesktop` mit `android: true`); die App-Version kommt aus `package.json`.

- **Aussehen und Bedienung:** `src/android.css` (Material Design 3) kommt nur in die Android-App. Antipp-Welle und Wegziehen stehen in `src/android.js`. Für die Zurück-Geste meldet sich alles, was zugehen kann, mit `useZurueck` aus `src/zurueck.js` an, neue Fenster und Unterseiten also bitte auch.

- **Anmeldung über Zitadel:** Bietet der Server sie an (Planer-Server mit Zitadel, `GET /lernen/app-info`), zeigt die Anmeldeseite einen Knopf. Er öffnet die Zitadel-Anmeldung im Browser-Fenster, danach springt der Server mit einem Einmal-Code zurück (`dev.pruefungsplaner://anmeldung`), und die App tauscht ihn zusammen mit ihrem Geheimnis gegen das Token (`scripts/android-bruecke.js`). Name und Passwort gehen weiter.
- **Bauen:** Node 24, JDK 21 und Android-SDK, dann `npm run dist:android` → `android/app/build/outputs/apk/release/app-release.apk`. `npm run android` bringt nur `android/` auf den Stand der Web-App (z. B. für Android Studio).
- **Release:** Der Release-Workflow baut die APK mit, `Pruefungsplaner-<version>-android.apk`. Bei jedem Pull Request baut die CI eine Test-APK (Artefakt `pruefungsplaner-android-test`, Wegwerf-Schlüssel).
- **Updates:** Die App sieht beim Start auf GitHub nach und bietet die neueste Version mit APK an. Nimmt die GitHub-API gerade keine Anfragen an (60 je Stunde und IP-Adresse, im Mobilfunk geteilt), geht es über die Release-Seite. „Laden“ holt die neue APK im Browser, antippen installiert sie über die alte (Daten bleiben).
- **Signatur:** Android nimmt ein Update nur an, wenn es mit demselben Schlüssel signiert ist. Den Schlüssel einmal erzeugen und gut aufheben (geht er verloren, müssen alle die App neu installieren):

  ```bash
  bash scripts/android-schluessel.sh   # legt ~/Pruefungsplaner-Schluessel an, je Secret eine Datei
  ```

  Unter Settings → Secrets and variables → Actions anlegen: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`pruefungsplaner`), bei abweichendem Schlüssel-Passwort `ANDROID_KEY_PASSWORD`. Ohne diese Secrets veröffentlicht der Release-Workflow keine APK. Wer vorher eine Test-APK aus der CI installiert hat, muss sie einmal deinstallieren.
- Icons und Startbild in `android/app/src/main/res` sind aus `src/icons/icon-512.png` erzeugt.

### Google Play

Ein Release ändert im Play Store nichts. Eine Version kommt erst dorthin, wenn jemand sie schickt: Actions → **Google Play** → „Run workflow“, Version (leer = neuestes Release) und Ziel wählen:

- `internal`: interner Test (Voreinstellung)
- `alpha`: geschlossener Test
- `beta`: offener Test
- `production`: alle

Aus einem Test lässt sich eine Version auch in der Play Console weiterreichen. Jede Version nimmt Google nur einmal an. Die Play-Fassung (`npm run android:play`, AAB statt APK) sucht nicht selbst nach Updates, weil Google das verbietet, und verbindet sich nur über https (`gradlew bundleRelease -Pplay`).

Einmal einrichten:

1. App in der [Play Console](https://play.google.com/console) anlegen, Standardsprache Deutsch (`de-DE`).
2. Workflow „Google Play“ starten. Ohne das Secret aus Schritt 6 baut er nur. Am Lauf hängt das Artefakt `google-play`, darin liegt die `.aab`.
3. **Signatur, vor dem ersten Hochladen:** In der Play Console den vorhandenen Schlüssel (`pruefungsplaner.keystore`) für die App-Signatur hinterlegen statt einen von Google erzeugen zu lassen. Nur dann passen APK von GitHub und App aus dem Play Store zusammen. Sonst muss man beim Wechsel die App deinstallieren. Danach die `.aab` von Hand in den internen Test hochladen.
4. In der [Google Cloud Console](https://console.cloud.google.com) die „Google Play Android Developer API“ einschalten, ein Dienstkonto ohne Rollen anlegen und dafür einen Schlüssel (JSON) erzeugen.
5. In der Play Console unter „Nutzer und Berechtigungen“ die E-Mail-Adresse des Dienstkontos einladen, nur für diese App, mit dem Recht, Releases in Test-Tracks zu veröffentlichen (für `production` auch das Recht für die Produktion).
6. Den Inhalt der JSON-Datei als Secret `PLAY_SERVICE_ACCOUNT_JSON` anlegen und die Datei danach löschen.

Solange die App im Store noch nicht veröffentlicht ist, nimmt Google nur Entwürfe an: beim Starten „Nur als Entwurf“ ankreuzen und das Release in der Play Console freigeben.

## App-Symbol je Beruf

Bild und Ton hat ein eigenes Symbol. `scripts/app-icons.mjs` zeichnet es in allen Größen aus dem Antje-Motiv 212, auch für den Planer-Server. `src/symbol.js` setzt es passend zum gewählten Beruf: im Browser über `src/symbol-kopf.js` (Favicon, Apple-Symbol, Manifest), in der PC-App über `electron/main.cjs`, unter Android über `AppSymbol.java` und zwei `activity-alias`. Der Alias `.MainActivity` darf nicht umbenannt werden, sonst verschwindet die App beim Update vom Startbildschirm. iOS liest das Symbol nur beim Hinzufügen zum Home-Bildschirm.

## Startbild

Beim Öffnen zeigt die App Antje mit Ladepunkten in der Denkblase (zufällig nachdenklich oder beim Teeeinschenken). `src/antje/startbild.js` baut das Bild aus den Antje-Motiven, `build.mjs` schreibt es fest in die Seite, damit es vor dem Skript zu sehen ist; `src/start.js` blendet es aus. Die PC-App zeigt dafür ein eigenes durchsichtiges Fenster (`dist/start.html`, `electron/main.cjs`). Das kurze Standbild davor (App-Symbol) kommt vom Handy-System.

## Daten und Privatsphäre

Eigene Lernzettel und Klausuren kommen **nie** ins Repo (siehe `.gitignore`). Auf der Claude-Seite liegen sie im privaten Speicher (`data/users/<id>/…`), mit Server im eigenen Lernstand auf dem Server. Super-Admins sehen daraus nur Zahlen (Statistik), in einer Sicherung steckt aber der ganze Lernstand.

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
| `src/data/curriculum.js` | Berufe mit Prüfungsbereichen, Gewichten, Lernfeldern und Themen. Ein weiterer Beruf kommt hier, in `faecher.js` und in `src/berufe.js` im Planer-Server dazu |
| `src/beruf.js` | Berufswahl: wer welchen Beruf wählen kann, was beim Wechsel mitgeht |
| `src/data/basis.js` | Grundbestand an Lektionen, Karten, offenen Fragen; bekannte Fehler aus Lernzetteln |
| `src/srs.js` | FSRS, Tagesrunde, Prüfungsreife |
| `src/lernmodell.js` | Lernmodell: Kompetenz je Lernfeld/Thema (Elo), Schwierigkeit, Antwortqualität |
| `src/einstufung.js`, `src/data/einstufung.js` | Einstufungstest: Schätzung je Lernfeld, Fragenauswahl; ausgewählte Fragen mit Stufe 1 bis 4 |
| `src/breite.js`, `src/components/Seitenleiste.jsx` | PC-Ansicht ab 900 px: Seitenleiste, zwei Spalten (`ctx.breit`); CSS unter „PC-Ansicht“ in `src/styles.css` |
| `src/rundfuehrung.js`, `src/views/Rundfuehrung.jsx` | Rundführung für neue Nutzer: Schritte für Handy und PC, Anzeige über der App |
| `src/auswahl.js` | adaptive Auswahl: Tagesrunde, „Einfach lernen“, Abdeckungsplan, Empfehlungen |
| `src/varianten.js` | Varianten und Formwechsel (Auswahl → frei) |
| `src/store.js` | Speicher: Planer-Server, Claude-Datenbank oder localStorage |
| `src/quellen.js`, `src/moodle.js` | Quellen mit Links lesen, Moodle-Katalog und seine Suche |
| `scripts/moodle-index.mjs` | Verzeichnis aller Moodle-Dokumente für die `moodle-links.json` bauen |
| `src/video.js`, `src/views/Video.jsx` | Videos in der App abspielen (YouTube, Vimeo): im Lexikon und auf der Einführungskarte im WLAN gleich als Player, mit mobilen Daten und im Moodle-Tab erst beim Antippen |
| `src/data/lexikon-material.js` | Öffentliche Videos und Erklärseiten je Lexikon-Eintrag. Infoblätter aus Moodle liegen auf dem Server (Inhalt `moodle`, Abschnitt `lexikon`) |
| `src/editor-form.js`, `src/unterschied.js` | Aufgaben-Editor: Formular und Aufgabe, Vergleich alt/neu |
| `src/waben.js`, `src/wischen.js`, `src/views/Wortwabe.jsx` | Spiel Wortwabe. `src/data/waben.js` baut `scripts/waben-bauen.mjs` aus dem Lexikon und einer freien Wortliste (CC0) |
| `src/server-api.js` | Anmeldung und Anfragen an den Planer-Server |
| `src/formel.js`, `src/views/Formel.jsx` | Formeln im Aufgabentext erkennen und mit [KaTeX](https://katex.org) (MIT, in die HTML-Datei eingebettet) setzen |
| `src/importformat.js` | Aufgaben-Format einlesen und prüfen ([Beschreibung](docs/AUFGABEN-FORMAT.md), [Beispiel](docs/beispiel-aufgaben.json)) |
| `electron/` | PC-App |
| `src/ai.js` | Claude: Bewerten, Material auswerten, zweite Prüfung, Lücken füllen |
| `src/extract.js` | Text aus PDF (pdf.js) und Word (mammoth), beide bei Bedarf von jsDelivr geladen |
| `src/views/` | Oberfläche |

## Nächste Phasen

2 Rechnen und Grafiken · 3 Testklausuren, Tagesplan nach Schwächen, Druck · 4 Fachgespräch üben · 5 eigene App (Windows, macOS, Android, offline)
