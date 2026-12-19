// Prüfungsstruktur nach VfAusbV und PAL-Übersicht W26 (kann sich für S27 noch ändern).
// Lernfelder nach dem KMK-Rahmenlehrplan, Titel gekürzt.

export const EXAM_DEFAULT = '2027-05-11';

// Schriftliche Prüfungsbereiche. weight = Anteil an der Gesamtnote,
// boost = Aufschlag im Tagesplan (Energieversorgung muss allein bestanden werden).
export const AREAS = [
  { id: 'tech', name: 'Planen der Veranstaltungstechnik', short: 'Technik', weight: 15, boost: 1, time: '90 min', tasks: '10 offene, je 10 Punkte' },
  { id: 'durch', name: 'Planen der Veranstaltungsdurchführung', short: 'Durchführung', weight: 15, boost: 1, time: '90 min', tasks: '10 offene, je 10 Punkte' },
  { id: 'energie', name: 'Sicherstellen der Energieversorgung', short: 'Energie', weight: 10, boost: 2, time: '60 min', tasks: '6 offene, je 10 Punkte' },
  { id: 'wiso', name: 'Wirtschafts- und Sozialkunde', short: 'WiSo', weight: 10, boost: 1, time: '60 min', tasks: '18 Ankreuz (3 abwählbar), 6 offene (1 abwählbar)' },
];

// topics: Inhalte laut Rahmenlehrplan (verkürzt). Daran wird gemessen, wo Material fehlt.
export const FIELDS = [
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

export const fieldById = Object.fromEntries(FIELDS.map((f) => [f.id, f]));
export const areaById = Object.fromEntries(AREAS.map((a) => [a.id, a]));

export function fieldLabel(f) {
  return f.nr ? `LF ${f.nr}` : 'WiSo';
}

// Gewicht eines Lernfelds im Tagesplan: Prüfungsgewicht des stärksten Bereichs mal Aufschlag.
export function fieldWeight(lfId) {
  const f = fieldById[lfId];
  if (!f) return 1;
  return Math.max(...f.areas.map((a) => areaById[a].weight * areaById[a].boost)) / 15;
}
