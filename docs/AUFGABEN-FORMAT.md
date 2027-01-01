# Aufgaben-Format für den Prüfungsplaner

Mit diesem Format kann jede Person neue Aufgaben für den Prüfungsplaner erstellen, zum Beispiel mit dem eigenen KI-Agenten (Claude, ChatGPT, Gemini …) oder von Hand. Die fertige Datei lädst du in der App hoch: ohne Server unter **Profil → Material und Import → Aufgaben-Datei importieren**, dann bleiben sie bei dir. Mit Server kann das nur ein Admin (**Profil → Server-Einstellungen → Aufgaben-Datei hochladen**); alle bekommen die Aufgaben, sobald ein Admin die Datei unter Meldungen und Freigaben freigibt. Ohne Admin-Rechte gibst du die Datei einem Admin.

Kurz:

- Eine Datei ist **JSON** (UTF-8), Endung `.json`.
- Gut bewertete Aufgaben (Sterne 1 bis 5, die alle mit Konto vergeben können) kommen beim Lernen zuerst dran.
- Oben stehen **autor** (dein Name) und **agent** (womit die Aufgaben erstellt wurden). Beides erscheint bei jeder Aufgabe in der Quellenzeile, z. B. „Quelle: DGUV V 17 · Autor: Lea (ChatGPT)“.
- Jede Aufgabe hat einen **typ**, ein Lernfeld **lf**, ein **thema**, eine **frage**, eine **antwort**, eine **erklaerung** und eine **quelle**.
- Es gibt sieben Typen: **auswahl**, **karte**, **offen**, **rechnung**, **beschriften**, **verbinden** und **szenario**. Jede Aufgabe kann eine **grafik** haben.
- In der App wählt jede Person unter **Profil → Meine Einstellungen → Welche Aufgaben nutzen?** (ohne Server: Material und Import), wessen Aufgaben (Autor) und welche Agenten sie sehen will.

Ein vollständiges Beispiel steht in [beispiel-aufgaben.json](beispiel-aufgaben.json).

## Aufbau der Datei

```json
{
  "format": "pruefungsplaner-aufgaben",
  "version": 1,
  "autor": "Lea",
  "agent": "ChatGPT",
  "titel": "Rigging und Anschlagmittel",
  "aufgaben": [
    { "id": "rig-001", "typ": "karte", "lf": "lf4", "thema": "Anschlagmittel und Ablegereife", "frage": "…", "antwort": "…", "erklaerung": "…", "quelle": "…" }
  ]
}
```

| Feld | Pflicht | Inhalt |
|---|---|---|
| `format` | ja | immer `"pruefungsplaner-aufgaben"` |
| `version` | ja | immer `1` |
| `autor` | ja | Name der Person, die die Aufgaben erstellt hat (so wie im Prüfungsplaner-Konto) |
| `agent` | ja | womit erstellt: `Claude`, `ChatGPT`, `Gemini`, `Copilot`, `Mensch` (von Hand) oder ein anderer Name |
| `titel` | nein | kurzer Titel der Sammlung |
| `aufgaben` | ja | Liste der Aufgaben (darf fehlen, wenn `verbergen` oder `zeigen` da ist) |
| `verbergen` | nein | nur mit Server: Liste von ids, die nach der Freigabe für alle verschwinden, z. B. `["x.lea.rig-001"]`. Es zählt die id, die in der App bei der Aufgabe steht. Lernstände bleiben erhalten. |
| `zeigen` | nein | nur mit Server: Liste von ids verborgener Aufgaben, die wieder erscheinen sollen |

## Felder einer Aufgabe

| Feld | Pflicht | Inhalt |
|---|---|---|
| `id` | empfohlen | eigene, eindeutige Kennung in deiner Datei, z. B. `rig-001`. Lädst du die Datei später mit derselben `id` neu hoch, gilt die Aufgabe als **korrigiert**: alle sehen die neue Fassung, und der Lernstand dazu fängt bei 0 an. Ändert sich nur die `grafik`, ist das keine inhaltliche Korrektur: alle sehen die neue Grafik, der Lernstand bleibt. Ohne `id` bildet die App eine aus der Frage. Auf dem Server ist jede ID eindeutig. Sie steht beim Lernen unter der Aufgabe und im Aufgabenkatalog (Konto), damit man Fehler genau einer Aufgabe zuordnen kann. |
| `typ` | ja | `auswahl`, `karte`, `offen`, `rechnung`, `beschriften`, `verbinden` oder `szenario` (siehe unten). Statt `antwort` braucht `beschriften` die `felder` und `verbinden` die `paare` |
| `lf` | ja | Lernfeld: `lf1` bis `lf11` oder `wiso` (auch `"LF 4"` oder `4` geht). Für Mediengestalter/in Bild und Ton `but1` bis `but11` oder `butwiso`. Das Lernfeld legt fest, zu welchem Beruf die Aufgabe gehört |
| `thema` | ja | ein Thema aus der Tabelle unten. Ein anderes Thema geht auch, wird aber beim Import angemerkt. |
| `frage` | ja | die Aufgabe, so wie sie in der Prüfung stehen könnte. Mit allen Werten, die man zum Lösen braucht. |
| `antwort` | ja | richtige Antwort bzw. Musterlösung. Bei Rechnungen mit Rechenweg und Einheit. |
| `falsch` | bei `auswahl` | 2 bis 5 falsche, aber plausible Antworten |
| `erklaerung` | empfohlen | 1 bis 3 Sätze: warum die Antwort stimmt, mit Beispiel aus der Praxis oder Merkhilfe |
| `quelle` | empfohlen | woher das Wissen kommt: Norm/Gesetz mit Paragraf (z. B. „DGUV V 17 § 5“, „VStättVO § 7“), Lernzettel, Lehrbuch mit Seite. Mehrere Quellen mit `;` trennen. Links (`https://…`) werden in der App anklickbar. Der Quellen-Filter nutzt den Teil vor Klammer, `§` und `Kap.`, also „DGUV Regel 100-500 Kap. 2.8 (Hebezeuge)“ zählt als „DGUV Regel 100-500“. Stammt die Aufgabe aus Moodle, `Moodle: LS03 Beleuchtungstechnik` schreiben (oder einen Moodle-Link): sie zählt dann zur Quelle „Moodle“ und im Lexikon als Moodle-Inhalt. Schul-Links nicht in öffentliche Dateien schreiben |
| `lexikon` | optional | Liste von Lexikon-ids, auf die die Aufgabe verweist, z. B. `["ohm-leistung", "elektrische-leistung"]` (höchstens 6). Die Einträge stehen unter der Erklärung zuerst. Bei `szenario` gilt das Feld für alle Teilaufgaben ohne eigenes. ids siehe unten unter „Lexikon“ |
| `ergebnis` | empfohlen bei `rechnung` | Zahlenergebnis für das Eingabefeld: `{ "wert": 7.25, "einheit": "A", "toleranz": 0.02, "groesse": "I" }`. `wert` als Zahl mit Punkt, `einheit` wie in der Antwort (`A`, `kW`, `Ω`, `%`, `€` …), `toleranz` relativ (0.02 = 2 %, Standard), `groesse` optional (Formelzeichen, z. B. `I`). Fragt die Aufgabe mehrere Werte, gehört hier der zuletzt gefragte hin. Ohne `ergebnis` liest die App den letzten Wert aus der `antwort`. |
| `formel` | nein | Schlüssel einer Formel aus der Formelsammlung (Tabelle unten). Die App zeigt dann Formel und Seite in der Formelsammlung bei der Lösung. |
| `rechenweg` | nein | Nur bei `rechnung`: Schlüssel eines Rechenwegs (Tabelle „Rechenwege“ unten). Die Aufgabe kommt dann beim freien und gemischten Üben dieses Rechenwegs dran, und die Formel verblasst vor dem Rechnen mit der Übung. |
| `grafik` | nein | Schaubild zur Aufgabe (siehe unten) |
| `varianten` | nein | andere Formulierungen derselben Frage, damit sie nicht jedes Mal gleich klingt (siehe „Varianten“). Der Lernstand gilt für alle Varianten gemeinsam. |
| `zusatz` | nein | `true` = freiwillig: Die Aufgabe kommt nicht in Tagesrunde, Lernpfad und Prüfungsreife, sondern nur beim freien Üben unter „Symbole“ und im Lexikon. Gedacht für Zeichen außerhalb des Kerns. |
| `niveau` | nein | kognitive Stufe 1 bis 4: 1 Fakten/Definition, 2 Verstehen/Erklären, 3 Anwenden/Standardrechnung, 4 Analyse/Transfer/mehrstufig. Daraus schätzt die App die Schwierigkeit, bis echte Antworten da sind. Ohne `niveau` schätzt sie aus dem Typ. |
| `variablen`, `berechnet` | nein | macht die Aufgabe **dynamisch**: Werte ändern sich bei jedem Üben (siehe „Dynamische Aufgaben“) |
| `rechnen` | nein | `true`, wenn man für eine `karte` oder `offen` Stift und Papier braucht (bei `rechnung` automatisch) |
| `autor`, `agent` | nein | nur wenn eine einzelne Aufgabe von jemand anderem stammt als die Datei |

## Die Aufgabentypen

### auswahl (Multiple Choice)

Eine richtige Antwort, dazu 2 bis 5 falsche. Gut zum Einstieg in ein Thema. Die App mischt die Reihenfolge.

```json
{
  "id": "rig-001", "typ": "auswahl", "lf": "lf4", "thema": "Anschlagmittel und Ablegereife",
  "frage": "Wann ist eine Rundschlinge abzulegen?",
  "antwort": "Wenn der Kern sichtbar ist oder das Etikett fehlt",
  "falsch": ["Nach zwei Jahren Gebrauch", "Wenn sie nass geworden ist", "Wenn sie verschmutzt ist"],
  "erklaerung": "Ohne lesbares Etikett ist die Tragfähigkeit unbekannt; ein sichtbarer Kern zeigt Schäden an der Schutzhülle.",
  "quelle": "DGUV Regel 109-005"
}
```

**Bilder als Antworten**: Mit `bilder` zeigt die App statt der Antworttexte Bilder. Zu jeder Antwort (der richtigen und allen falschen) gehört ein Bild: die Kennung eines Zeichens aus dem Lexikon oder ein eigenes SVG. Fehlt eins, bleiben alle Antworten Text, denn ein einzelnes Bild würde die Lösung verraten.

```json
{
  "id": "sym-001", "typ": "auswahl", "lf": "lf2", "thema": "Schutzmaßnahmen",
  "frage": "Welches Symbol steht für Geräte der Schutzklasse II?",
  "antwort": "Quadrat in einem Quadrat",
  "falsch": ["Erdungszeichen im Kreis", "Raute mit drei Strichen", "Haus"],
  "bilder": { "Quadrat in einem Quadrat": "sk2", "Erdungszeichen im Kreis": "sk1", "Raute mit drei Strichen": "sk3", "Zwei Buchstaben C und E": "ce" }
}
```

Als Antworttext eine neutrale Beschreibung des Aussehens schreiben, nicht die Bedeutung: Der Text wird vorgelesen und erscheint in älteren App-Fassungen statt des Bildes. Nach dem Lösen steht der Name des Zeichens unter dem Bild. `bilder` geht auch in Varianten. Eine Variante mit Bildern als Antworten zeigt die `grafik` der Aufgabe nicht, weil sie meist die Lösung wäre.

### karte (Karteikarte)

Frage und kurze Antwort. Man schreibt die Antwort, und die App bewertet sie wie eine offene Frage. Für Wissen, das man unterwegs ohne Stift lernen kann.

### offen (offene Prüfungsfrage)

Wie eine offene Frage in der schriftlichen Prüfung. Die `antwort` ist die Musterlösung, möglichst mit Punkten, z. B. „4 Punkte: …; 3 Punkte: …“.

### rechnung (Rechenaufgabe)

Wie `karte`, aber die App zeigt sie nicht im Unterwegs-Modus, und es gibt ein Eingabefeld: Man tippt das Ergebnis ein (z. B. „7,25 A“ oder „7250 mA“), und die App prüft es. Alle nötigen Werte stehen in der `frage`, die `antwort` enthält Rechenweg und Ergebnis mit Einheit. Das geprüfte Ergebnis steht in `ergebnis`. Wenn eine Formel aus der Tabelle passt, `formel` angeben.

```json
{
  "id": "el-010", "typ": "rechnung", "lf": "lf1", "thema": "Elektrische Grundgrößen",
  "frage": "Ein Verstärker nimmt an 230 V eine Leistung von 1,8 kW auf. Wie groß ist der Strom?",
  "antwort": "I = P / U = 1800 W / 230 V ≈ 7,8 A",
  "erklaerung": "Leistung durch Spannung ergibt den Strom. Zwei solche Verstärker passen noch an einen 16-A-Kreis.",
  "quelle": "Formelsammlung Veranstaltungstechnik, Elektrische Leistung",
  "ergebnis": { "wert": 7.83, "einheit": "A", "groesse": "I" },
  "formel": "leistung",
  "grafik": { "typ": "kreis", "werte": { "U": "230 V", "P": "1,8 kW" } }
}
```

### szenario (Situationsaufgabe)

Eine Ausgangslage wie in der Prüfung, dazu mehrere Teilaufgaben. Jede Teilaufgabe hat einen eigenen `typ` (`auswahl`, `karte`, `offen`, `rechnung`, `beschriften` oder `verbinden`) mit `frage`, `antwort` usw. Die App zeigt die Ausgangslage über jeder Teilaufgabe. `lf` und `thema` gelten für alle Teilaufgaben; `quelle` und `grafik` auch, solange eine Teilaufgabe keine eigenen hat.

```json
{
  "id": "sz-halle", "typ": "szenario", "lf": "lf10", "thema": "Drehstrom und Lastverteilung",
  "ausgangslage": "Für eine Messe sollen 24 Scheinwerfer zu je 575 W an einem CEE 32 A Anschluss betrieben werden.",
  "quelle": "DIN VDE 0100-711",
  "teilaufgaben": [
    { "typ": "rechnung", "frage": "Wie viel Leistung ist das insgesamt?", "antwort": "24 · 575 W = 13,8 kW", "formel": "leistung" },
    { "typ": "offen", "frage": "Wie verteilen Sie die Scheinwerfer auf die Außenleiter? Begründen Sie.", "antwort": "Je 8 Scheinwerfer auf L1, L2, L3 (je 4,6 kW, ca. 20 A), damit die Last symmetrisch ist und der Neutralleiter entlastet wird." }
  ]
}
```

### beschriften (Grafik beschriften)

Die App zeigt die Grafik mit nummerierten Stellen. Die Begriffe darunter zieht man auf die passende Stelle (am Handy: Begriff antippen, dann Stelle antippen). `felder` sind die Stellen: `x` und `y` in Prozent von Breite und Höhe der Grafik (0 bis 100, von oben links), `antwort` der richtige Begriff. 2 bis 12 Felder. `falsch` sind optionale Ablenker. `grafik.svg` ist Pflicht und darf die Begriffe natürlich nicht selbst zeigen; die beschriftete Fassung gehört in `grafik.loesung`.

```json
{
  "id": "sw-aufbau", "typ": "beschriften", "lf": "lf5", "thema": "Optik und Scheinwerfertypen",
  "frage": "Beschriften Sie den Profilscheinwerfer.",
  "grafik": { "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 400 200\">…</svg>" },
  "felder": [
    { "x": 12, "y": 50, "antwort": "Reflektor" },
    { "x": 30, "y": 50, "antwort": "Lampe" },
    { "x": 55, "y": 30, "antwort": "Blendenschieber" },
    { "x": 85, "y": 50, "antwort": "Objektivlinse" }
  ],
  "falsch": ["Fresnellinse", "Barndoor"],
  "erklaerung": "Licht vom Reflektor über die Lampe durch die Bildebene mit Blendenschiebern ins Objektiv.",
  "quelle": "Lichttechnik-Grundlagen (Profilscheinwerfer)"
}
```

Tipp für die Lage: In der `viewBox` gerechnet ist `x` = Punkt-x / Breite · 100. Die Stelle markiert die Mitte der Nummer; lieber neben das Teil setzen als genau darauf, damit nichts verdeckt wird.

### verbinden (Seite A mit Seite B verbinden)

Links stehen Begriffe, rechts ihre Gegenstücke, beide Seiten gemischt. Man zieht einen Strich oder tippt beides nacheinander an. `paare`: 2 bis 8 Einträge mit `links` (höchstens 200 Zeichen, nichts doppelt) und `rechts` (höchstens 120 Zeichen). Dasselbe `rechts` darf bei mehreren Paaren stehen, zum Beispiel bei zwei Gruppen. `falsch` sind optionale Ablenker für die rechte Seite (zusammen höchstens 10 Gegenstücke). Am besten kurz schreiben, am Handy stehen beide Seiten nebeneinander. Braucht einen Planer-Server nach 0.21.0.

```json
{
  "id": "leitung-isolierung", "typ": "verbinden", "lf": "lf1", "thema": "Leitungen und Steckverbinder",
  "frage": "Verbinden Sie das Kurzzeichen mit dem Werkstoff.",
  "paare": [
    { "links": "V", "rechts": "PVC" },
    { "links": "R", "rechts": "Gummi" },
    { "links": "N", "rechts": "Chloropren-Kautschuk" }
  ],
  "falsch": ["Silikon"],
  "erklaerung": "H07RN-F hat also Adern aus Gummi und einen Mantel aus Chloropren.",
  "quelle": "Arbeitsblatt Leitungsbezeichnung"
}
```

## Grafik

Zwei Möglichkeiten:

**1. Eingebautes Schaubild** mit Werten aus der Aufgabe: `"grafik": { "typ": "kreis", "werte": { "U": "230 V", "I": "4,35 A" } }`. Wichtig: **nur Werte eintragen, die auch in der Frage stehen**. Das gesuchte Ergebnis darf nie in der Grafik stehen.

| typ | zeigt | mögliche werte |
|---|---|---|
| `kreis` | Stromkreis mit Quelle und Verbraucher | `U`, `I`, `P`, `R` |
| `reihe` | Reihenschaltung zweier Widerstände | `R1`, `R2` |
| `parallel` | Parallelschaltung zweier Widerstände | `R1`, `R2` |
| `leitung` | Leitung mit Länge und Querschnitt | `l`, `A`, `I` |
| `drehstrom` | CEE-Drehstromanschluss L1, L2, L3, N | `I` (Anschluss, z. B. „32 A“) |
| `schleife` | Fehlerschleife mit Leitungsschutzschalter | `I` (Schalter, z. B. „B16“) |
| `licht` | Scheinwerfer und Fläche im Abstand r | `I` (Lichtstärke), `r` |
| `dmx` | DMX-Kette mit Geräten | `s` (Startadresse), `ch` (Kanäle je Gerät) |
| `projektion` | Projektor und Leinwand | `w` (Bildbreite), `t` (Throw Ratio) |
| `traverse` | Traverse auf zwei Auflagern mit Last | `F`, `a` (Abstand Last–A), `l` (Länge) |
| `anschlag` | Zweistrang-Anschlag mit Winkel | `G` (Last), `b` (Winkel β) |
| `flaschenzug` | Flaschenzug | `G` (Last), `n` (tragende Stränge) |
| `delay` | Lautsprecher und Delay-Line im Abstand | `s` (Abstand) |
| `pegel` | Pegel über Entfernung | `L1` (Pegel in 1 m), `r2` (Entfernung) |
| `zeichen` | Symbol oder Piktogramm aus dem Lexikon | `id` (Kennung, z. B. `w012` oder `sk2`) |

**2. Eigenes SVG**: `"grafik": { "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 150\">…</svg>" }`. Nur reines SVG mit Formen und Text, ohne Skripte, Links oder eingebettete Bilder (sonst lehnt die App die Grafik ab). Höchstens 100 KB. Auch hier: keine Lösung in der Grafik.

**Animationen** gehen mit eigenem SVG, zum Beispiel ein Elektron, das durch den Stromkreis läuft, ein Scheinwerfer, der schwenkt, oder ein DMX-Paket auf der Leitung. Erlaubt sind SVG-Animationen (`<animate>`, `<animateTransform>`, `<animateMotion>`, `<set>`) und CSS-Animationen mit `@keyframes` in einem `<style>` im SVG. Skripte laufen nicht. Unter einer animierten Grafik zeigt die App „Nochmal abspielen“. Tipps:

- Kurz und ruhig: Schleifen von 2 bis 6 Sekunden oder einmal abspielen (`fill="freeze"`). Die Animation soll den Vorgang zeigen, nicht die Lösung verraten.
- Mit `@media (prefers-reduced-motion: reduce)` im `<style>` die Animation für Leute abschalten, die das eingestellt haben.
- Verweise nur innerhalb des SVG (`href="#id"`, `url(#verlauf)`), keine externen Dateien, Schriften oder Bilder.
- **Beschriftungen bewegen sich mit.** Ein Text, der zu einem bewegten Teil gehört, steckt mit ihm in derselben Gruppe `<g>`, und die Animation sitzt an der Gruppe (`<animateTransform>` oder `<animateMotion>` an `<g>`). Soll der Text ruhig an seinem Platz bleiben, verbindet ihn eine Linie mit dem Teil, und das Ende der Linie bewegt sich mit: gleiche `dur`, gleiche `values` bzw. gleiche Bahn wie das Teil (`<animate attributeName="x2" …>` und `y2`). Nie einen Text frei stehen lassen, der auf eine Stelle zeigt, an der das Teil nicht mehr ist.

```xml
<g><animateTransform attributeName="transform" type="rotate" values="-20 60 40;20 60 40;-20 60 40" dur="4s" repeatCount="indefinite"/>
  <rect x="50" y="30" width="40" height="20"/><text x="70" y="25" text-anchor="middle" font-size="10">Scheinwerfer</text></g>
<line x1="150" y1="100" x2="120" y2="60" stroke="#888"><animate attributeName="x2" values="110;130;110" dur="4s" repeatCount="indefinite"/></line>
<text x="152" y="104" font-size="10">Lichtkegel</text>
```

**Lösungsfassung**: Eine zweite Fassung der Grafik mit der Lösung (z. B. eingezeichnete Kräfte, beschriftete Teile, das Ergebnis) kommt in `grafik.loesung`. Die App zeigt erst `svg` und nach dem Aufdecken `loesung`. Gleiche `viewBox` wie `svg`, damit nichts springt. Gleiche Regeln (kein Skript, keine Links).

```json
"grafik": { "svg": "<svg …>Traverse mit Last</svg>", "loesung": "<svg …>Traverse mit Last und eingezeichneten Auflagerkräften</svg>" }
```

```json
"grafik": { "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240 120\"><rect x=\"20\" y=\"20\" width=\"200\" height=\"80\" rx=\"6\" fill=\"none\" stroke=\"#555\" stroke-width=\"3\"/><text x=\"120\" y=\"64\" text-anchor=\"middle\" font-size=\"14\">R = 23 Ω</text><circle r=\"5\" fill=\"#d9655b\"><animateMotion dur=\"4s\" repeatCount=\"indefinite\" path=\"M20,20 H220 V100 H20 Z\"/></circle></svg>" }
```

**Kennungen der Zeichen** stehen in der App unter Lernen, Lexikon beim einzelnen Zeichen und in `src/data/zeichen.js`. Sicherheitszeichen heißen wie in der Norm (`p003`, `w012`, `m003`, `e001`, `f001`), Schaltzeichen und andere Symbole haben sprechende Namen (`sk2`, `sicherung`). Beispiel: `"frage": "Was bedeutet dieses Zeichen?", "grafik": { "typ": "zeichen", "werte": { "id": "w012" } }`. Die Übungsaufgaben zu allen Zeichen baut `node scripts/zeichen-aufgaben.mjs ausgabe.json --autor Name`.

## Varianten

Dieselbe Frage, anders gestellt: So lernt man den Inhalt statt den Wortlaut. Die App wählt bei jedem Üben zufällig das Original oder eine Variante, möglichst nicht dieselbe wie beim letzten Mal.

```json
{
  "id": "bs-010", "typ": "auswahl", "lf": "lf3", "thema": "Brandschutz",
  "frage": "Welche Brandklasse gilt für brennende Flüssigkeiten wie Benzin?",
  "antwort": "B", "falsch": ["A", "C", "D"],
  "varianten": [
    { "frage": "Ein Feuerlöscher trägt das Symbol B. Für welche Brände ist er gedacht?", "antwort": "Brennende Flüssigkeiten oder flüssig werdende Stoffe", "falsch": ["Feste, glutbildende Stoffe", "Gase", "Metalle"] },
    { "frage": "Zu welcher Brandklasse gehört brennendes Wachs?" }
  ]
}
```

Jede Variante hat eine `frage`, optional `antwort`, `erklaerung` und bei `auswahl` eigene `falsch`. Was fehlt, kommt von der Aufgabe. Höchstens 6 Varianten. Bei dynamischen Aufgaben gelten die Platzhalter auch in den Varianten.

Auch ohne Varianten wechselt die App die Form: Eine `auswahl`, die seit Wochen sitzt, kommt manchmal ohne Antwortvorschläge, aber nur bei klar offenen Fragen (Was ist, Wie viele, Warum, Wer …). „Welche Aussage …“ oder „… nicht …“ bleibt immer eine Auswahl. Eine `karte` bleibt immer eine Karte. Wer Antworten zum Ankreuzen möchte, schreibt eine `auswahl` mit passenden falschen Antworten.

## Formeln schreiben

Formeln schreibst du als normalen Text, die App setzt sie selbst mit Bruchstrich, Index und Wurzel. Kein LaTeX.

| So schreiben | Wird zu |
|---|---|
| `I = P / (U · cos φ)` | Bruch, Zähler ist alles vor dem `/`, Nenner die Klammer |
| `1/R = 1/R₁ + 1/R₂` | Brüche ohne Leerzeichen gelten nur für die Zeichen direkt daneben |
| `R_ges`, `F_G`, `I_Δn`, `R₁` | tiefgestellter Index |
| `r²`, `2^(32 − n)`, `10^(L / 20)` | Hochzahl |
| `√3`, `√(S² − P²)` | Wurzel |

- Malpunkt `·`, mit Leerzeichen um `=`, `·`, `/`, `+` und `−`. Zwischen Zahl und Einheit ein Leerzeichen: `230 V`, `9,81 m/s²`.
- Rechenschritte als Kette schreiben: `I = P / U = 1800 W / 230 V ≈ 7,8 A`. In der Lösung steht dann jeder Schritt in eigener Zeile.
- Mehrere Formeln mit Punkt oder Semikolon trennen, nicht nur mit einem Leerzeichen.
- Lange Namen im Nenner in Klammern: `Kraft = Last / (Anzahl Stränge · cos β)`.

## Dynamische Aufgaben

Eine dynamische Aufgabe hat Werte, die sich bei jedem Üben ändern. So lernt man den Rechenweg statt eine Zahl. Text, Lösung, Ergebnis und Grafik nutzen dieselben **Platzhalter**, damit alles zusammenpasst: Steht in der Frage „100 N“, steht in der Grafik auch „100 N“. Kommt die Aufgabe mit 350 N wieder, zeigen Frage, Grafik und Lösung 350 N.

```json
{
  "id": "bt-020", "typ": "rechnung", "lf": "lf7", "thema": "Kräfte und Hebel",
  "variablen": {
    "F": { "min": 100, "max": 800, "schritt": 50 },
    "a": { "werte": [1.5, 2, 2.5, 3] }
  },
  "berechnet": {
    "M": { "formel": "F * a", "runden": 1 },
    "pfeil": { "formel": "20 + F / 10", "runden": 0 }
  },
  "frage": "An einer Traverse hängt {{a}} m vom Auflager entfernt eine Last mit {{F}} N. Wie groß ist das Moment am Auflager?",
  "antwort": "M = F · a = {{F}} N · {{a}} m = {{M}} Nm",
  "ergebnis": { "wert": "{{M}}", "einheit": "Nm" },
  "grafik": { "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 330 180\"><rect width=\"330\" height=\"180\" rx=\"8\" fill=\"#faf8f5\"/><line x1=\"30\" y1=\"50\" x2=\"300\" y2=\"50\" stroke=\"#333\" stroke-width=\"6\"/><line x1=\"220\" y1=\"50\" x2=\"220\" y2=\"{{pfeil:zahl}}\" stroke=\"#b3483f\" stroke-width=\"3\" transform=\"translate(0 10)\"/><text x=\"228\" y=\"100\" font-family=\"system-ui\" font-size=\"12\">{{F}} N</text><text x=\"120\" y=\"40\" font-family=\"system-ui\" font-size=\"11\">a = {{a}} m</text></svg>" }
}
```

**`variablen`**: bis zu 6 Werte, die die App bei jedem Üben neu zieht. Name: Buchstabe, dann Buchstaben, Ziffern oder `_` (höchstens 12 Zeichen, z. B. `F`, `U2`, `l_kabel`). Jede Variable hat entweder
- `werte`: Liste mit 2 bis 20 Zahlen, aus der zufällig gezogen wird, oder
- `min`, `max` und `schritt`: Bereich mit Schrittweite (höchstens 200 Stufen).

Optional: `standard` (Wert für Vorschau, Katalog und Prüfung beim Import; sonst der erste Wert bzw. `min`) und `runden` (Nachkommastellen in der Anzeige).

**`berechnet`**: bis zu 8 Werte, die aus den Variablen gerechnet werden, in der angegebenen Reihenfolge (ein berechneter Wert darf frühere nutzen). `formel` kann `+ - * / ^`, Klammern, Zahlen mit Punkt (`0.5`), die Namen und `sqrt() abs() min() max() round() log10() sin() cos() tan()` (Winkel in Grad) sowie `pi`. `runden`: Nachkommastellen für die Anzeige (Standard 2). Das Ergebnis prüft die App mit dem ungerundeten Wert und der normalen Toleranz.

**`bedingung`** (optional, auf Aufgabenebene): eine Formel, die wahr sein muss, z. B. `"M <= 2000"` oder `"a < l"`. Passt eine gezogene Kombination nicht, zieht die App neu.

**Platzhalter**: `{{name}}` setzt den Wert deutsch formatiert ein (`2,5`, `1.500`). In SVG-Attributen (Längen, Koordinaten) braucht es `{{name:zahl}}`: die reine Zahl mit Punkt (`2.5`). Platzhalter gehen in `frage`, `antwort`, `erklaerung`, `ausgangslage`, `falsch`, `ergebnis.wert`, `grafik.svg` und `grafik.werte`. Einheiten schreibst du selbst dazu (`{{F}} N`).

Regeln:
- Die Grafik zeigt nur Werte, die auch in der Frage stehen, nie einen berechneten Wert, nach dem gefragt ist. Hilfswerte nur für die Zeichnung (wie `pfeil` oben) sind erlaubt, wenn man daraus nicht die Lösung ablesen kann.
- Die Werte sollen realistisch bleiben (z. B. Lasten, die ein Kettenzug wirklich trägt). Grenzen dafür über `min`/`max` oder `bedingung`.
- Bei `auswahl` können die falschen Antworten typische Fehler sein, z. B. `"{{M_falsch}} Nm"` mit `"M_falsch": { "formel": "F / a" }`.
- Der Lernstand gilt für die Aufgabe, nicht für eine Zahl: Wer sie dreimal mit verschiedenen Werten richtig hat, beherrscht den Rechenweg.

## Fragen, die beim Lernen helfen

- `erklaerung` und `antwort` müssen zusammenpassen: gleiche Reihenfolge, gleiche Werte, gleiche Begriffe. Die Erklärung sagt, warum die Antwort stimmt, und beginnt nicht mit „Außerdem“.
- Die Antwort ist nicht nur eine Formel. Besser eine Lage schildern, in der man die Formel braucht, und nach dem Warum fragen. Die Formel steht dann in der Erklärung.
- Bei „Wie viele … höchstens/mindestens?“ ist das Ergebnis die gerundete ganze Zahl: abrunden mit `round(x-0.4999)`, aufrunden mit `round(x+0.4999)`, `toleranz` 0.

## Lexikon (Nachschlagewerk)

Unter der Erklärung zeigt die App bis zu drei passende Lexikon-Einträge:

1. Hat die Aufgabe ein Feld `lexikon`, nur diese Einträge.
2. Sonst Einträge zum Thema der Aufgabe, deren Titel oder Stichwort in Frage, Antwort, Erklärung oder Ausgangslage vorkommt (in der Frage zählt es am meisten). Einträge anderer Themen nur, wenn ein eindeutiges Stichwort in der Frage steht. Falsche Antworten zählen nie.
3. Passt nichts davon: ein Eintrag zum Thema.

Verweise nur auf Einträge, die beim Beantworten genau dieser Frage helfen. Ein guter Eintrag ist besser als drei ungefähre, nicht auffüllen.

Der erste Eintrag aus dem Feld `lexikon` ist auch die kurze Einführung vor der Aufgabe, wenn der Inhalt für den Nutzer neu ist und er Einführungen eingeschaltet hat. Deshalb gehört der wichtigste Eintrag nach vorne. Gezeigt werden der erste Absatz, bis zu vier Stichpunkte und das Bild (ohne Bild die Tabelle).

Jedes Standardthema hat mindestens einen festen Eintrag, viele mit Schaubild (z. B. Ohm-Dreieck, Leistungsdreieck, Drehstrom, RCD, DMX-Kette, OSI-Modell, Hebel, Bridle, Gantt, Konjunktur). Die ids stehen in `src/data/nachschlagewerk.js`, `src/data/lexikon-ergaenzung.js` und `src/data/lexikon-praxis.js`.

Verweise in eine Aufgaben-Datei eintragen lassen (vorhandene bleiben unverändert, mit `--neu` werden sie neu gesucht). Das Ergebnis danach durchlesen:

```
node scripts/lexikon-verlinken.mjs aufgaben.json            # nur Bericht
node scripts/lexikon-verlinken.mjs aufgaben.json neu.json   # mit Verweisen speichern
```

Eigene Einträge lädt ein Admin unter Profil → Server-Einstellungen → Lexikon hoch oder legt sie dort im Editor an. Felder: `id`, `titel`, `fach`, `themen` (Liste), `stichworte`, `text`, `tabelle`, `grafik` (sauberes SVG, ohne Skripte und Links), `bildtext`, `siehe` (ids), `quelle`. „Einträge ergänzen“ nimmt die Einträge der Datei zu den vorhandenen dazu, „Alle ersetzen“ löscht jede Server-Fassung, die nicht in der Datei steht. Gleiche id ersetzt einen eingebauten Eintrag, `"aus": true` blendet ihn aus.

## Lernfelder und Themen

### Fachkraft für Veranstaltungstechnik

| lf | Lernfeld | Themen (Wert für "thema") |
|---|---|---|
| `lf1` | LF 1 Geräte und Bauelemente bereitstellen | Elektrische Grundgrößen; Reihen- und Parallelschaltung; Leitungen und Steckverbinder; Audiosignale und Kabel; Optik und Scheinwerfertypen |
| `lf2` | LF 2 Geräte prüfen und warten | Gefahren des Stroms; Schutzmaßnahmen; Fehlerstromschutz (RCD); Prüfung ortsveränderlicher Geräte; Wartung und Dokumentation |
| `lf3` | LF 3 Veranstaltungsstätten beurteilen | Versammlungsstättenverordnung; Rettungswege; Brandschutz; Bühnen und Szenenflächen; Sicherheitsbeleuchtung |
| `lf4` | LF 4 Anlagen auf- und abbauen | Anschlagmittel und Ablegereife; Leitern und Arbeiten in der Höhe; Lagern und Verladen; Ablauf von Auf- und Abbau; Persönliche Schutzausrüstung |
| `lf5` | LF 5 Beleuchtungstechnik | Lichttechnische Größen; Leuchtmittel und Farbe; Dimmer; DMX und Steuerung; Lichtgestaltung |
| `lf6` | LF 6 Medientechnik | Digitalisierung; Projektion; Kamera und Video; Netzwerk; Signalübertragung |
| `lf7` | LF 7 Bühnentechnik | Obermaschinerie; Kettenzüge; Kräfte und Hebel; Bridle und Traversen; Untermaschinerie und Podeste |
| `lf8` | LF 8 Beschallungstechnik | Akustische Grundlagen; Pegel und Dezibel; Mikrofone und Funk; Dynamikbearbeitung; Lautsprechersysteme und Lärmschutz |
| `lf9` | LF 9 Veranstaltungen organisatorisch planen | Projektplanung und Gantt; Kalkulation und Angebot; Personalplanung; Transport und Logistik; Produktionsablauf |
| `lf10` | LF 10 Veranstaltungen technisch planen | Leistungsarten; Drehstrom und Lastverteilung; Leitungsdimensionierung; Spannungsfall; Errichtungsprüfung |
| `lf11` | LF 11 Veranstaltungen sicherheitstechnisch planen | Arbeitsschutzrecht; Gefährdungsbeurteilung; Verantwortung und Delegation; Unterweisung; Sicherheitskonzept |
| `wiso` | WiSo Wirtschafts- und Sozialkunde | Ausbildungsvertrag und BBiG; Arbeitszeit und Jugendschutz; Verträge und Geschäftsfähigkeit; Betriebsrat und Tarifrecht; Sozialversicherung |

### Mediengestalter/in Bild und Ton

Nach dem KMK-Rahmenlehrplan vom 13.12.2019. Neue Aufgaben kommen nur aus Arbeitsblättern, nicht frei geschrieben.

| lf | Lernfeld | Themen (Wert für "thema") |
|---|---|---|
| `but1` | LF 1 Beruf und Betrieb präsentieren | Medienlandschaft und Rundfunksystem; Rundfunkrecht; Arbeitszeit und Vertragsrecht |
| `but2` | LF 2 Bild- und Tonaufnahmegeräte einrichten | Kameraaufbau und Stative; Mikrofone und Mischpulte; Weißabgleich und Monitorabgleich; Video- und Audiopegel; Stromversorgung und Schutzklassen |
| `but3` | LF 3 Bild- und Tonaufnahmen durchführen | Einstellungsgrößen und Bildkomposition; Blende, Belichtung und Schärfentiefe; 3-Punkt-Ausleuchtung; Persönlichkeitsrechte und Drehgenehmigung; Disposition und Materiallisten |
| `but4` | LF 4 Bild- und Tonmaterial bearbeiten und bereitstellen | Codecs und Dateiformate; Synchronität und Kontinuität; Speichermedien und Dateiorganisation; Netzwerkkonfiguration; Urheber- und Nutzungsrecht |
| `but5` | LF 5 Tonproduktionen durchführen | Stereomikrofonierung; Abtastrate und Bittiefe; Dynamik, Filter und Effekte; Tonmontage und Mischung; Pressekodex |
| `but6` | LF 6 Aufnahmen mit Regieeinrichtungen durchführen | Blockschaltplan; Netzwerkkomponenten; Scheinwerfer und Leuchtmittel; Lichtrichtungen und Filter; Kamerakennlinie und Videopegel; Persönliche Schutzausrüstung |
| `but7` | LF 7 Grafische Animationen produzieren und einbinden | Titel und Bauchbinden; Ebenen und Keyframes; Masken und Keying; Hardwarekonfiguration; Arbeitsrecht und Ergonomie |
| `but8` | LF 8 Nicht-fiktionale Produktionen durchführen | Journalistische Formate; Recherche; Interviewtechniken; Recht am eigenen Bild; Kontribution und Distribution |
| `but9` | LF 9 Fiktionale Kurzformate realisieren | Dramaturgie und Figuren; Drehbuch und Storyboard; Kamerabewegung; Montageformen und Erzählzeit; Lichtkonzept und Farbpsychologie |
| `but10` | LF 10 Studioproduktionen durchführen | Ablaufplan, Floorplan und Lichtplan; Bildmischer und Key-Verfahren; Signalverteilung und Streaming; Kommandosprache; Drahtlostechnik; Lichtpult und Netzwerktypen |
| `but11` | LF 11 Medienprojekte konzipieren und realisieren | Medienprojekt |
| `butwiso` | WiSo Wirtschafts- und Sozialkunde | Ausbildungsvertrag und BBiG; Arbeitszeit und Jugendschutz; Verträge und Geschäftsfähigkeit; Betriebsrat und Tarifrecht; Sozialversicherung |

## Formeln (Wert für „formel“)

Die Seitenzahlen gelten für Grossigk/Krienelke, „Veranstaltungstechnik – Formeln und Tabellen“, 7. Auflage. Für eine andere Auflage trägt man in der App eigene ein.

| formel | Name | Formel |
|---|---|---|
| `leistung` | Elektrische Leistung | P = U · I |
| `ohm` | Ohmsches Gesetz | U = R · I |
| `parallel` | Parallelschaltung | 1/R = 1/R₁ + 1/R₂ |
| `reihe` | Reihenschaltung | R = R₁ + R₂ |
| `strom1` | Strom bei Wechselstrom | I = P / (U · cos φ) |
| `drehstrom` | Leistung bei Drehstrom | P = √3 · U · I · cos φ |
| `lastverteilung` | Lastverteilung auf drei Phasen | I je Außenleiter = P je Außenleiter / 230 V |
| `du1` | Spannungsfall Wechselstrom | ΔU = 2 · l · I · cos φ / (κ · A) |
| `du3` | Spannungsfall Drehstrom | ΔU = √3 · l · I · cos φ / (κ · A) |
| `zs` | Abschaltbedingung Schleifenimpedanz | Z_s · I_a ≤ U₀ |
| `e-dist` | Photometrisches Entfernungsgesetz | E = I / r² |
| `e-flux` | Beleuchtungsstärke aus Lichtstrom | E = Φ / A |
| `dmx` | DMX-Startadressen | nächste Adresse = Start + Kanalzahl |
| `throw` | Projektionsabstand | Abstand = Bildbreite · Projektionsverhältnis |
| `hosts` | Hosts im Subnetz | Hosts = 2^(32 − Präfix) − 2 |
| `datenrate` | Datenrate Audio | Datenrate = Abtastrate · Bittiefe · Kanäle |
| `auflager` | Auflagerkräfte | F_A = F · b / l, F_B = F · a / l |
| `flaschenzug` | Flaschenzug | F = G / n |
| `anschlag` | Kraft im Anschlagstrang | F_Strang = G / (n · cos β) |
| `rettungsweg` | Rettungswegbreite | Breite = Personen / 200 · 1,20 m (in 0,60-m-Schritten) |
| `wellenlaenge` | Wellenlänge | λ = c / f |
| `laufzeit` | Laufzeit / Delay | t = s / c |
| `pegel-abstand` | Pegelabfall über Entfernung | L₂ = L₁ − 20 · log(r₂ / r₁) |
| `kompressor` | Kompressor | Ausgang über Threshold = Eingang über Threshold / Ratio |
| `kalkulation` | Angebotskalkulation | Selbstkosten · (1 + Gewinn) · (1 + USt) |

## Prompt für deinen Agenten

Kopiere diesen Text in Claude, ChatGPT oder einen anderen Agenten, hänge dein Material an (Lernzettel, Arbeitsblatt, Foto) und ersetze die Angaben in eckigen Klammern. Den Text gibt es in der App auch mit einem Klick zum Kopieren (bei „Aufgaben-Datei importieren“ → Prompt kopieren). Die Liste der Lernfelder, Themen, Formeln und Grafiken oben gehört dazu: Gib dem Agenten am besten diese ganze Datei mit.

```text
Du erstellst Übungsaufgaben für die IHK-Abschlussprüfung „Fachkraft für Veranstaltungstechnik“.
Halte dich genau an das Format „pruefungsplaner-aufgaben“ Version 1 aus der angehängten Beschreibung (AUFGABEN-FORMAT.md).

Autor: [dein Name]
Agent: [Claude / ChatGPT / Gemini / …]
Thema/Material: [z. B. die angehängten Lernzettel zu LF 4 Rigging]
Anzahl: [z. B. 4 auswahl, 6 karte, 3 rechnung, 2 offen, 1 szenario]

Regeln:
- Nur fachlich sichere Inhalte. Normen, Grenzwerte und Formeln nur, wenn du sicher bist; sonst weglassen.
- Jede Aufgabe mit lf und thema aus den Tabellen, mit erklaerung (1 bis 3 Sätze mit Praxisbezug) und quelle (Norm mit Paragraf, Lernzettel oder Lehrbuch).
- Rechnungen: alle Werte in der Frage, Rechenweg mit Einheiten in der Antwort, ergebnis mit wert und einheit, formel aus der Tabelle, wenn eine passt.
- Grafiken nur mit Werten, die in der Frage stehen; nie das Ergebnis. Wo eine Bewegung beim Verstehen hilft (Stromfluss, Schwenk, Signalweg), darf das SVG animiert sein: SVG- oder CSS-Animation, ohne Skripte und externe Dateien.
- Rechnungen gern dynamisch: variablen, berechnet und Platzhalter {{name}} in frage, antwort, ergebnis und grafik, damit sich Werte bei jedem Üben ändern und die Grafik mitzieht.
- Zu wichtigen Fragen 1 bis 3 varianten: dieselbe Frage anders gestellt (andere Richtung, Praxisfall statt Definition).
- niveau 1 bis 4 angeben (1 Fakten, 2 Verstehen, 3 Anwenden, 4 Analyse/Transfer).
- Jede Aufgabe bekommt eine eindeutige id mit Kürzel und Nummer, z. B. rig-001.
- Gib nur das JSON aus, ohne Text davor oder danach.
```

## Prüfen vor dem Hochladen

Die App prüft die Datei beim Import und zeigt Fehler (Aufgabe wird nicht übernommen) und Hinweise (wird übernommen, sollte aber verbessert werden) mit der Nummer der Aufgabe. Typische Fehler:

- `auswahl` mit weniger als zwei falschen Antworten
- `lf` falsch geschrieben, z. B. `LF4a`
- Text vor oder nach dem JSON (Agenten schreiben gern „Hier ist die Datei:“ davor)
- dieselbe `id` doppelt


## Rechenwege (Wert für „rechenweg“)

| rechenweg | Name |
|---|---|
| gewicht | Gewichtskraft: F_G = m · g |
| hebel | Hebelgesetz: F₁ · l₁ = F₂ · l₂ |
| auflager | Auflagerkräfte: F_B · l = F · a   und   F_A + F_B = F |
| kippen | Standsicherheit (Kippen): ν = M_S / M_K   mit   M_S = F_G · b   und   M_K = F_H · h |
| zweistrang | Zwei Stränge mit Neigungswinkel: F_S = F_G / (2 · cos β) |
| bridle | Bridle aus Maßen: L = √((a/2)² + h²)   und   F_S = F/2 · L / h |
| rolle | Kraft an der Umlenkrolle: F_R = 2 · F · cos(φ / 2) |
| resultierende | Resultierende aus zwei Kräften: F_x = Σ F · cos α,  F_y = Σ F · sin α,  F_R = √(F_x² + F_y²) |
| flaschenzug | Flaschenzug: F = F_G / (n · η)   und   s = n · h |
| hubleistung | Hubleistung: P = F_G · v   und   P_zu = P / η |
| konterzug | Gegengewicht am Konterzug: direkt: m_Gegengewicht = m_Last   doubliert (1:2): m_Gegengewicht = 2 · m_Last, Weg = h / 2 |
| weg-zeit | Weg, Zeit, Geschwindigkeit: v = s / t |
| kreis | Drehbühne und Seiltrommel: v = π · d · n |
| flaechenlast | Podest: Flächenlast: F = q · A   und   F_Fuß = F / Anzahl Füße |
| anschlagart | Anschlagart und Tragfähigkeit: zulässige Last = WLL · Lastfaktor |
| ladung | Ladungssicherung: F_S = F_G · (c − μ)   mit c = 0,8 nach vorn, 0,5 zur Seite und nach hinten |
| ohm | Ohmsches Gesetz: U = R · I   I = U / R   R = U / I |
| leistung | Elektrische Leistung: P = U · I   P = I² · R   P = U² / R |
| ladung-energie | Ladung, Energie, Kosten: Q = I · t   W = P · t   Kosten = W · Preis |
| leiterwiderstand | Leitungswiderstand: R = l / (κ · A)   Hin und zurück: R = 2 · l / (κ · A) |
| reihe | Reihenschaltung: R = R₁ + R₂ + …   I überall gleich   U₁ = R₁ · I |
| parallel | Parallelschaltung: 1/R = 1/R₁ + 1/R₂   zwei: R = R₁ · R₂ / (R₁ + R₂)   n gleiche: R = R₁ / n |
| vorwiderstand | LED-Vorwiderstand: R_V = (U − U_F) / I |
| drehstrom | Drehstromleistung: P = √3 · U · I · cos φ   I = P / (√3 · U · cos φ) |
| lastverteilung | Lastverteilung auf L1 bis L3: P je Außenleiter = Summe der Lasten am Leiter   I = P / 230 V |
| leistungsarten | Schein-, Wirk- und Blindleistung: S = U · I   P = S · cos φ   Q = √(S² − P²) |
| wirkungsgrad | Wirkungsgrad: η = P_ab / P_zu   P_V = P_zu − P_ab |
| scheitelwert | Scheitel- und Effektivwert: û = U · √2   U = û / √2 |
| belastbarkeit | Strombelastbarkeit und Sicherung: I_z = I_r · f₁ · f₂   Bedingung: I_b ≤ I_n ≤ I_z |
| spannungsfall | Spannungsfall Wechselstrom: ΔU = 2 · l · I · cos φ / (κ · A)   Δu = ΔU / U · 100 % |
| spannungsfall-dreh | Spannungsfall Drehstrom: ΔU = √3 · l · I · cos φ / (κ · A)   Δu = ΔU / 400 V · 100 % |
| schleife | Abschaltstrom und Schleifenimpedanz: I_a = 5 · I_n (B)   I_a = 10 · I_n (C)   Z_S ≤ U₀ / I_a   I_k = U₀ / Z_S |
| koerperstrom | Körperstrom: I_K = U_B / R_K |
| erdung | Erdungswiderstand beim RCD: R_A ≤ U_L / I_Δn |
| beleuchtung | Beleuchtungsstärke aus Lichtstärke: E = I / r²   r = √(I / E)   schräg: E = I · cos ε / r² |
| abstand-licht | Abstandsgesetz (Licht): E₂ = E₁ · (r₁ / r₂)² |
| lichtstrom | Lichtstrom, Fläche, Lichtausbeute: E = Φ / A   Φ = E · A   η = Φ / P |
| lichtkegel | Lichtkegel und Abstrahlwinkel: d = 2 · a · tan(α / 2)   a = d / (2 · tan(α / 2)) |
| dmx | DMX-Adressen und Universen: Endadresse = Start + Kanäle − 1   nächste Start = Start + Kanäle   Universen = aufgerundet(Parameter / 512) |
| dimmerkanal | Dimmerkanal belegen: P_max = 230 V · I_Kanal   Scheinwerfer = P_max / P (abrunden) |
| mired | Mired und Farbtemperatur: Mired = 1.000.000 / T   Filterwert = Mired_Ziel − Mired_Quelle |
| datenrate-audio | Datenrate Audio: R = f_s · Bit · Kanäle |
| datenrate-video | Datenrate Video: R = Breite · Höhe · Bit je Pixel · Bilder je s |
| speicher | Speicherbedarf und Aufnahmezeit: Speicher = R · t / 8   t = Speicher · 8 / R |
| bit | Bit, Stufen, Dynamik, Abtastung: Stufen = 2ⁿ   Dynamik ≈ 6 dB · n   f_s ≥ 2 · f_max |
| hosts | Hosts im Subnetz, Binärzahlen: Hosts = 2^(32 − Präfix) − 2 |
| projektion | Projektionsabstand und Bildformat: Abstand = Throw Ratio · Bildbreite   Throw Ratio = Abstand / Breite   Höhe = Breite · 9 / 16 |
| wellenlaenge | Wellenlänge, Frequenz, Periode: λ = c / f   f = c / λ   T = 1 / f |
| laufzeit | Laufzeit und Delay: t = s / c   s = c · t |
| pegel-abstand | Schallpegel und Entfernung: Punktquelle: L₂ = L₁ − 20 · lg(r₂ / r₁)   Linienquelle: L₂ = L₁ − 10 · lg(r₂ / r₁) |
| kennschall | Pegel aus Kennschalldruck: L = L_K + 10 · lg(P / 1 W) − 20 · lg(r / 1 m) |
| db-faktor | Dezibel und Faktor: Leistung: Faktor = 10^(dB / 10)   Spannung: Faktor = 10^(dB / 20)   n gleiche Quellen: + 10 · lg(n)   U = 0,775 V · 10^(dBu / 20) |
| kompressor | Kompressor: L_aus = T + (L_ein − T) / Ratio   Gain Reduction = (L_ein − T) − (L_ein − T) / Ratio |
| laerm | Lärmdosis und Expositionszeit: erlaubte Zeit = 8 h / 2^((L − 85) / 3) |
| im3 | Intermodulation (IM3): IM3 = 2 · f₁ − f₂   und   2 · f₂ − f₁ |
| daempfungsfaktor | Dämpfungsfaktor: D = Z / (R_i + R_L) |
| rettungsweg | Rettungswegbreite: b = aufgerundet(P / 200) · 1,20 m   im Freien: aufgerundet(P / 600) · 1,20 m |
| personen-flaeche | Besucherzahl aus der Fläche: Personen = Fläche · Personen je m²   (Stehplätze 2, Reihen 2, Tische 1) |
| anzahl-je | Anzahl je Personen (aufrunden): Anzahl = aufgerundet(Personen / je)   bzw. aufgerundet(Personen · Prozent / 100) |
| risiko | Risikozahl: R = W · S   Senkung in % = (R_alt − R_neu) / R_alt · 100 |
| personenstunden | Personenstunden: PS = Personen · Stunden   Dauer = PS / Personen   Personen = aufgerundet(PS / Stunden) |
| zeitplan | Zeitplan rückwärts rechnen: Beginn = fester Termin − Summe aller Dauern davor |
| arbzg | Pausen und Ruhezeit (ArbZG): über 6 h: 30 min Pause, über 9 h: 45 min   Ruhezeit 11 h (unter 18: 12 h) |
| nutzlast | Nutzlast und Auslastung: Nutzlast = zul. Gesamtgewicht − Leergewicht   Auslastung = Ladung / Nutzlast · 100 % |
| volumen | Volumen und Ladefläche: V = l · b · h   Stück je Lage = abgerundet(L / a) · abgerundet(B / b) |
| fahrzeit | Fahrzeit, Lenkzeit, Verbrauch: t = s / v   nach 4,5 h Lenkzeit 45 min Pause   Verbrauch = s · l/100 km / 100 |
| leiter | Anlegeleiter und Fallraum: Abstand = L · cos 70°   Höhe = L · sin 70° |
| ust | Umsatzsteuer: brutto = netto · 1,19   netto = brutto / 1,19   USt = brutto − netto |
| prozent | Prozentrechnung (Rabatt, Skonto, Quote): W = G · p / 100   p = W / G · 100   neu = G · (1 ± p / 100) |
| kalkulation | Kalkulation mit Zuschlägen: Personalkosten = Personen · Stunden · Stundensatz   Angebotspreis = Selbstkosten · (1 + Gewinn % / 100) |
| sozialversicherung | Sozialversicherungsbeiträge: Arbeitnehmeranteil = Brutto · Beitragssatz / 2   (KV: (14,6 % + Zusatzbeitrag) / 2) |
| inflation | Inflation, Reallohn, Wachstum: Preis neu = Preis · (1 + i / 100)ⁿ   real ≈ nominal − Inflation   Wachstum = (neu − alt) / alt · 100 |