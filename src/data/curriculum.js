// Berufe mit Lernfeldern und Prüfung. FIELDS, AREAS und BERUF gehören immer zum gewählten Beruf (setzeBeruf),
// fieldById und areaById kennen alle. Eine Aufgabe gehört über ihr Lernfeld zu einem Beruf: „but3“ oder „butwiso“
// → Mediengestalter/in Bild und Ton, alles andere → Veranstaltungstechnik (gleich in src/berufe.js im Planer-Server).

// ---------- Fachkraft für Veranstaltungstechnik ----------
// Prüfungsstruktur nach VfAusbV und PAL-Übersicht W26 (kann sich für S27 noch ändern).
// Lernfelder nach dem KMK-Rahmenlehrplan, Titel gekürzt.

// Schriftliche Prüfungsbereiche. weight = Anteil an der Gesamtnote,
// boost = Aufschlag im Tagesplan (Energieversorgung muss allein bestanden werden).
const VT_AREAS = [
  { id: 'tech', name: 'Planen der Veranstaltungstechnik', short: 'Technik', weight: 15, boost: 1, time: '90 min', tasks: '10 offene, je 10 Punkte' },
  { id: 'durch', name: 'Planen der Veranstaltungsdurchführung', short: 'Durchführung', weight: 15, boost: 1, time: '90 min', tasks: '10 offene, je 10 Punkte' },
  { id: 'energie', name: 'Sicherstellen der Energieversorgung', short: 'Energie', weight: 10, boost: 2, time: '60 min', tasks: '6 offene, je 10 Punkte' },
  { id: 'wiso', name: 'Wirtschafts- und Sozialkunde', short: 'WiSo', weight: 10, boost: 1, time: '60 min', tasks: '18 Ankreuz (3 abwählbar), 6 offene (1 abwählbar)' },
];

// topics: Inhalte laut Rahmenlehrplan (verkürzt). Daran wird gemessen, wo Material fehlt.
const VT_FIELDS = [
  { id: 'lf1', nr: 1, title: 'Geräte und Bauelemente bereitstellen', hours: 60, areas: ['tech'],
    topics: ['Elektrische Grundgrößen', 'Reihen- und Parallelschaltung', 'Leitungen und Steckverbinder', 'Audiosignale und Kabel', 'Optik und Scheinwerfertypen'] },
  { id: 'lf2', nr: 2, title: 'Geräte prüfen und warten', hours: 80, areas: ['energie'],
    topics: ['Gefahren des Stroms', 'Schutzmaßnahmen', 'Fehlerstromschutz (RCD)', 'Prüfung ortsveränderlicher Geräte', 'Wartung und Dokumentation'] },
  { id: 'lf3', nr: 3, title: 'Veranstaltungsstätten beurteilen', hours: 60, areas: ['durch'],
    topics: ['Versammlungsstättenverordnung', 'Rettungswege', 'Brandschutz', 'Bühnen und Szenenflächen', 'Sicherheitsbeleuchtung'] },
  { id: 'lf4', nr: 4, title: 'Anlagen auf- und abbauen', hours: 80, areas: ['durch'],
    topics: ['Anschlagmittel und Ablegereife', 'Leitern und Arbeiten in der Höhe', 'Lagern und Verladen', 'Ablauf von Auf- und Abbau', 'Persönliche Schutzausrüstung'] },
  { id: 'lf5', nr: 5, title: 'Beleuchtungstechnik', hours: 100, areas: ['tech'],
    topics: ['Lichttechnische Größen', 'Leuchtmittel und Farbe', 'Dimmer', 'DMX und Steuerung', 'Lichtgestaltung'] },
  { id: 'lf6', nr: 6, title: 'Medientechnik', hours: 60, areas: ['tech'],
    topics: ['Digitalisierung', 'Projektion', 'Kamera und Video', 'Netzwerk', 'Signalübertragung'] },
  { id: 'lf7', nr: 7, title: 'Bühnentechnik', hours: 60, areas: ['tech'],
    topics: ['Obermaschinerie', 'Kettenzüge', 'Kräfte und Hebel', 'Bridle und Traversen', 'Untermaschinerie und Podeste'] },
  { id: 'lf8', nr: 8, title: 'Beschallungstechnik', hours: 60, areas: ['tech'],
    topics: ['Akustische Grundlagen', 'Pegel und Dezibel', 'Mikrofone und Funk', 'Dynamikbearbeitung', 'Lautsprechersysteme und Lärmschutz'] },
  { id: 'lf9', nr: 9, title: 'Veranstaltungen organisatorisch planen', hours: 80, areas: ['durch'],
    topics: ['Projektplanung und Gantt', 'Kalkulation und Angebot', 'Personalplanung', 'Transport und Logistik', 'Produktionsablauf'] },
  { id: 'lf10', nr: 10, title: 'Veranstaltungen technisch planen', hours: 120, areas: ['tech', 'energie'],
    topics: ['Leistungsarten', 'Drehstrom und Lastverteilung', 'Leitungsdimensionierung', 'Spannungsfall', 'Errichtungsprüfung'] },
  { id: 'lf11', nr: 11, title: 'Veranstaltungen sicherheitstechnisch planen', hours: 80, areas: ['durch'],
    topics: ['Arbeitsschutzrecht', 'Gefährdungsbeurteilung', 'Verantwortung und Delegation', 'Unterweisung', 'Sicherheitskonzept'] },
  { id: 'wiso', nr: 0, title: 'Wirtschafts- und Sozialkunde', hours: 0, areas: ['wiso'],
    topics: ['Ausbildungsvertrag und BBiG', 'Arbeitszeit und Jugendschutz', 'Verträge und Geschäftsfähigkeit', 'Betriebsrat und Tarifrecht', 'Sozialversicherung'] },
];

// ---------- Mediengestalter/in Bild und Ton ----------
// Prüfung nach BuTMedAusbV 2020 (§§ 13 bis 18) und der IHK-Übersicht zur Abschlussprüfung Winter 2026/27.
// Lernfelder nach dem KMK-Rahmenlehrplan vom 13.12.2019, Titel und Themen gekürzt. WiSo wie in allen Berufen.
const BUT_AREAS = [
  { id: 'but-prod', name: 'Bild- und Tonproduktion', short: 'Produktion', weight: 30, boost: 1, time: '210 min', tasks: '40 offene, je 10 Punkte' },
  { id: 'but-wiso', name: 'Wirtschafts- und Sozialkunde', short: 'WiSo', weight: 10, boost: 1, time: '60 min', tasks: '18 Ankreuz (3 abwählbar), 6 offene (1 abwählbar)' },
];
const BUT_FIELDS = [
  { id: 'but1', nr: 1, title: 'Beruf und Betrieb präsentieren', hours: 40, areas: ['but-prod', 'but-wiso'],
    topics: ['Medienlandschaft und Rundfunksystem', 'Rundfunkrecht', 'Arbeitszeit und Vertragsrecht'] },
  { id: 'but2', nr: 2, title: 'Bild- und Tonaufnahmegeräte einrichten', hours: 80, areas: ['but-prod'],
    topics: ['Kameraaufbau und Stative', 'Mikrofone und Mischpulte', 'Weißabgleich und Monitorabgleich', 'Video- und Audiopegel', 'Stromversorgung und Schutzklassen'] },
  { id: 'but3', nr: 3, title: 'Bild- und Tonaufnahmen durchführen', hours: 80, areas: ['but-prod'],
    topics: ['Einstellungsgrößen und Bildkomposition', 'Blende, Belichtung und Schärfentiefe', '3-Punkt-Ausleuchtung', 'Persönlichkeitsrechte und Drehgenehmigung', 'Disposition und Materiallisten'] },
  { id: 'but4', nr: 4, title: 'Bild- und Tonmaterial bearbeiten und bereitstellen', hours: 80, areas: ['but-prod'],
    topics: ['Codecs und Dateiformate', 'Synchronität und Kontinuität', 'Speichermedien und Dateiorganisation', 'Netzwerkkonfiguration', 'Urheber- und Nutzungsrecht'] },
  { id: 'but5', nr: 5, title: 'Tonproduktionen durchführen', hours: 80, areas: ['but-prod'],
    topics: ['Stereomikrofonierung', 'Abtastrate und Bittiefe', 'Dynamik, Filter und Effekte', 'Tonmontage und Mischung', 'Pressekodex'] },
  { id: 'but6', nr: 6, title: 'Aufnahmen mit Regieeinrichtungen durchführen', hours: 60, areas: ['but-prod'],
    topics: ['Blockschaltplan', 'Netzwerkkomponenten', 'Scheinwerfer und Leuchtmittel', 'Lichtrichtungen und Filter', 'Kamerakennlinie und Videopegel', 'Persönliche Schutzausrüstung'] },
  { id: 'but7', nr: 7, title: 'Grafische Animationen produzieren und einbinden', hours: 60, areas: ['but-prod'],
    topics: ['Titel und Bauchbinden', 'Ebenen und Keyframes', 'Masken und Keying', 'Hardwarekonfiguration', 'Arbeitsrecht und Ergonomie'] },
  { id: 'but8', nr: 8, title: 'Nicht-fiktionale Produktionen durchführen', hours: 80, areas: ['but-prod'],
    topics: ['Journalistische Formate', 'Recherche', 'Interviewtechniken', 'Recht am eigenen Bild', 'Kontribution und Distribution'] },
  { id: 'but9', nr: 9, title: 'Fiktionale Kurzformate realisieren', hours: 80, areas: ['but-prod'],
    topics: ['Dramaturgie und Figuren', 'Drehbuch und Storyboard', 'Kamerabewegung', 'Montageformen und Erzählzeit', 'Lichtkonzept und Farbpsychologie'] },
  { id: 'but10', nr: 10, title: 'Studioproduktionen durchführen', hours: 80, areas: ['but-prod'],
    topics: ['Ablaufplan, Floorplan und Lichtplan', 'Bildmischer und Key-Verfahren', 'Signalverteilung und Streaming', 'Kommandosprache', 'Drahtlostechnik', 'Lichtpult und Netzwerktypen'] },
  { id: 'but11', nr: 11, title: 'Medienprojekte konzipieren und realisieren', hours: 120, areas: ['but-prod'], topics: ['Medienprojekt'] },
  { id: 'butwiso', nr: 0, title: 'Wirtschafts- und Sozialkunde', hours: 0, areas: ['but-wiso'], topics: VT_FIELDS[VT_FIELDS.length - 1].topics },
];

// pruefung.praktisch: Bereiche neben der schriftlichen Prüfung. rechnen: gibt es Rechenwege und Formelsammlung?
// lexikon: Fächer der Veranstaltungstechnik, deren eingebaute Lexikon-Einträge auch hier passen.
export const BERUFE = [
  {
    id: 'vt', name: 'Fachkraft für Veranstaltungstechnik', kurz: 'Veranstaltungstechnik', gebiet: 'der Veranstaltungstechnik', examDay: '2027-05-11', rechnen: true, areas: VT_AREAS, fields: VT_FIELDS,
    pruefung: {
      praktisch: [{ name: 'Projekt realisieren + Fachgespräch', weight: 50, time: '35 h + max. 30 min', tasks: 'Betrieblicher Auftrag mit Dokumentation' }],
      stand: 'Nach PAL-Übersicht Winter 2026/27, kann sich für Sommer 2027 noch ändern.',
      bestanden: ['Gesamtergebnis mindestens „ausreichend“', 'Projekt und Energieversorgung jeweils mindestens „ausreichend“', 'mindestens zwei weitere Bereiche „ausreichend“', 'kein Bereich „ungenügend“'],
      hilfsmittel: 'Hilfsmittel laut PAL: Formelsammlung, Tabellenbuch, gedruckte MVStättV, Wörterbuch, Zeichenwerkzeug, nicht programmierbarer Taschenrechner. In WiSo keine.',
    },
  },
  {
    id: 'but', name: 'Mediengestalter/in Bild und Ton', kurz: 'Bild und Ton', gebiet: 'der Bild- und Tonproduktion', examDay: '2027-05-12', rechnen: false, areas: BUT_AREAS, fields: BUT_FIELDS,
    lexikon: ['medien', 'ton', 'licht', 'netzwerk', 'wirtschaft'],
    pruefung: {
      praktisch: [
        { name: 'Bild- und Tonprodukt realisieren', weight: 30, time: '24 h', tasks: 'Prüfungsstück von 2 bis 5 Minuten mit Konzept und Dokumentation' },
        { name: 'Produktion in den Wahlqualifikationen', weight: 30, time: '50 min', tasks: 'Arbeitsprobe mit Fachgespräch, davon höchstens 10 min Gespräch' },
      ],
      stand: 'Nach BuTMedAusbV 2020 und der IHK-Übersicht Winter 2026/27, kann sich für Sommer 2027 noch ändern.',
      bestanden: ['Gesamtergebnis mindestens „ausreichend“', 'mindestens drei Bereiche „ausreichend“', 'kein Bereich „ungenügend“'],
      hilfsmittel: 'Hilfsmittel sind in beiden schriftlichen Bereichen nicht erlaubt.',
    },
  },
];
for (const b of BERUFE) for (const f of b.fields) f.beruf = b.id;

export const berufById = Object.fromEntries(BERUFE.map((b) => [b.id, b]));
export const berufVonLf = (lf) => (BERUFE.slice(1).find((b) => String(lf || '').startsWith(b.id)) || BERUFE[0]).id;
export const ALLE_FIELDS = BERUFE.flatMap((b) => b.fields);
export const fieldById = Object.fromEntries(ALLE_FIELDS.map((f) => [f.id, f]));
export const areaById = Object.fromEntries(BERUFE.flatMap((b) => b.areas).map((a) => [a.id, a]));

// Gewählter Beruf. Als „let“ exportiert: Wer sie importiert, sieht immer den aktuellen Stand.
export let BERUF = BERUFE[0];
export let FIELDS = BERUF.fields;
export let AREAS = BERUF.areas;
export function setzeBeruf(id) {
  BERUF = berufById[id] || BERUFE[0];
  FIELDS = BERUF.fields;
  AREAS = BERUF.areas;
}

export function fieldLabel(f) {
  const n = f.nr ? `LF ${f.nr}` : 'WiSo';
  return f.beruf && f.beruf !== BERUF.id ? `${n} (${berufById[f.beruf].kurz})` : n;
}

// Gewicht eines Lernfelds im Tagesplan: Prüfungsgewicht des stärksten Bereichs mal Aufschlag.
export function fieldWeight(lfId) {
  const f = fieldById[lfId];
  if (!f) return 1;
  return Math.max(...f.areas.map((a) => areaById[a].weight * areaById[a].boost)) / 15;
}
