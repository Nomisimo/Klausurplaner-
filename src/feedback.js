// Feedback zu Aufgaben: Filter nach Sterne-Bewertung im Katalog und Export als Datei,
// damit man (oder ein Agent) die Aufgaben anhand von Sternen und Meldungen überarbeiten kann.

export const STERNE_FILTER = [
  ['', 'alle Bewertungen'],
  ['bewertet', 'nur bewertete'],
  ['schlecht', 'bis 2,5 Sterne (überarbeiten)'],
  ['mittel', '2,5 bis 4 Sterne'],
  ['gut', 'ab 4 Sternen'],
  ['gemeldet', 'mit Meldung'],
  ['unbewertet', 'noch nicht bewertet'],
];

// meldungenJe: Map Aufgaben-ID → Anzahl offener Meldungen
export function passtSterne(t, wahl, meldungenJe = new Map()) {
  const n = t.bewertungen || 0;
  const s = Number(t.sterne) || 0;
  switch (wahl) {
    case 'bewertet':
      return n > 0;
    case 'schlecht':
      return n > 0 && s <= 2.5;
    case 'mittel':
      return n > 0 && s > 2.5 && s < 4;
    case 'gut':
      return n > 0 && s >= 4;
    case 'gemeldet':
      return (meldungenJe.get(t.id) || 0) > 0;
    case 'unbewertet':
      return !n;
    default:
      return true;
  }
}

// Schlechteste zuerst, bei gleicher Note die mit mehr Stimmen
export const nachSternen = (a, b) => (Number(a.sterne) || 99) - (Number(b.sterne) || 99) || (b.bewertungen || 0) - (a.bewertungen || 0);

const FELDER = ['id', 'version', 'lf', 'topic', 'type', 'q', 'a', 'options', 'paare', 'optionBilder', 'diagram', 'dd', 'erkl', 'kontext', 'quelle', 'autor', 'agent', 'calc', 'formula', 'ergebnis', 'variablen'];

export const UEBERARBEITEN_HINWEIS =
  'Überarbeite diese Aufgaben anhand von Sternen (1 = schlecht, 5 = sehr gut) und Meldungen. Behalte die id jeder Aufgabe bei, damit sie im Katalog ersetzt werden kann. ' +
  'Korrigiere fachliche Fehler, mach unklare Fragen eindeutig und Antworten prüfungsnah, ergänze eine kurze Erklärung (erkl) und eine Quelle. ' +
  'Gib das Ergebnis im Aufgaben-Format der App zurück (docs/AUFGABEN-FORMAT.md) und schreib je Aufgabe in "aenderung" in einem Satz, was du geändert hast.';

export function feedbackExport(aufgaben, meldungen = [], { filter = '', suche = '', jetzt = new Date() } = {}) {
  const je = new Map();
  for (const m of meldungen) {
    if (!je.has(m.aufgabe)) je.set(m.aufgabe, []);
    je.get(m.aufgabe).push({ text: m.text || '', vorschlag: m.vorschlag || undefined, von: m.von || '', zeit: m.zeit || '', erledigt: !!m.erledigt });
  }
  const liste = [...aufgaben].sort(nachSternen).map((t) => {
    const x = {};
    for (const f of FELDER) if (t[f] !== undefined && t[f] !== null && t[f] !== '') x[f] = t[f];
    x.sterne = t.bewertungen ? Number(t.sterne) : null;
    x.bewertungen = t.bewertungen || 0;
    x.meldungen = je.get(t.id) || [];
    return x;
  });
  return {
    format: 'pruefungsplaner-feedback',
    version: 1,
    exportiert: jetzt.toISOString(),
    filter: [filter, suche].filter(Boolean).join(', ') || 'alle',
    hinweis: UEBERARBEITEN_HINWEIS,
    anzahl: liste.length,
    zusammenfassung: {
      bewertet: liste.filter((t) => t.bewertungen).length,
      schlecht: liste.filter((t) => t.bewertungen && t.sterne <= 2.5).length,
      mitMeldung: liste.filter((t) => t.meldungen.some((m) => !m.erledigt)).length,
    },
    aufgaben: liste,
  };
}
