// Welcher Eintrag der Formelsammlung gehört zu einer Rechenaufgabe? Für Seitenzahl und Knopf „Formel zeigen“.
import { FORMELSAMMLUNG, seiteZu } from './data/formelsammlung.js';
import { rechenwegVon, seitenKey } from './data/rechenwege.js';

const vonKey = new Map(FORMELSAMMLUNG.flatMap((e) => e.seitenKeys.map((k) => [k, e])));
const vonEintrag = new Map(FORMELSAMMLUNG.map((e) => [e.key, e]));

// Rechenaufgaben ohne Rechenweg und ohne Feld „formel“, von Hand zugeordnet: Eintrag → Aufgaben.
// Was hier steht, gilt als Rechenaufgabe, auch wenn es als offene Frage gespeichert ist.
export const FORMEL_ZU = {
  'kraefte-zerlegen': ['ls07-mt-003'],
  'ls-schalter': ['mx-ls04-009-2', 'mx-ls04-010-2'],
  winkel: ['b5-licht-013', 'vt-licht-sz-2', 'ab-ls06-009', 'mb-st-001-1'],
  pythagoras: ['vt-licht-sz-1'],
  vorsaetze: ['ab-et-003'],
  prozent: ['ab-ls04-001'],
  hebel: ['ab-ls04-007'],
  kippen: ['ab-ls06-007', 'ab-ls06-008', 'mb-st-001-2', 'mb-st-001-3', 'mb-st-002-1', 'mb-st-002-2'],
  'auflager-mehrere': ['mb-tv-002-1', 'mb-tv-002-2', 'mb-tq-001-1', 'mb-tq-001-2'],
  arbeit: ['mb-hb-002-1'],
  flaschenzug: ['mb-hb-002-2', 'mb-hb-003'],
  spannungsteiler: ['ab-ls02-006'],
  ohm: ['mb-rp-007-2', 'mb-rp-008-2', 'mb-rp-008-3', 'mb-rp-008-4'],
  parallel: ['mb-rp-007-1', 'mb-rp-010-1'],
  leistung: ['ab-et-008', 'mb-ds-003', 'mb-rp-010-2', 'mb-ld-003-1'],
  lastverteilung: ['mb-ld-002-2', 'mb-dz-003-2', 'mb-dz-003-3'],
  erdung: ['ab-et-013', 'ab-et-014'],
  du1: ['mb-sf-001-3', 'mb-sf-001-4', 'mb-sf-001-5', 'mb-sf-001-6', 'mb-ld-001-2', 'mb-ld-001-3'],
  du3: ['mb-sf-001-2', 'mb-ld-001-1', 'mb-ms-001-5', 'mb-ms-001-6'],
  'abstand-licht': ['mb-sl-001-1', 'mb-sl-001-2', 'mb-sl-002'],
  lichtkegel: ['ab-ls05-002-2'],
  'e-flux': ['mb-kn-001-1', 'mb-kn-001-2'],
  throw: ['mb-pj-001-1', 'mb-pj-001-2', 'mb-pj-001-3'],
  linse: ['b5-kam-011', 'bt-bw-001-1', 'bt-bw-001-2', 'bt-bw-002', 'bt-bw-003', 'bt-bw-004', 'bt-bw-005-1', 'bt-bw-005-2', 'bt-bw-005-3', 'bt-bw-005-4', 'bt-bw-006-1', 'bt-bw-006-2', 'bt-bw-006-3', 'bt-bw-006-4', 'bt-bw-007'],
  schallpegel: ['bt-vp-013', 'bt-vp-014', 'bt-vp-016', 'bt-vp-017', 'bt-vp-018', 'bt-vp-019', 'bt-vp-020-3'],
  'weg-db-faktor': ['bt-vp-011', 'bt-vp-012', 'bt-vp-015', 'bt-vp-020-1', 'bt-vp-020-2', 'bt-vp-021', 'bt-vp-022'],
  kirchhoff: ['bt-st-006-3', 'bt-st-008-2'],
  stromarbeit: ['bt-st-009-1', 'bt-st-009-2', 'bt-st-009-3'],
  'weg-datenrate-video': ['bt-co-002', 'bt-co-006-1', 'bt-co-006-2', 'bt-co-006-3', 'bt-co-012-2', 'bt-co-012-3', 'bt-co-012-4'],
  'weg-speicher': ['bt-co-003', 'bt-co-004-2', 'bt-sg-002', 'bt-sg-003', 'bt-sg-004', 'bt-ko-006'],
  'weg-bit': ['bt-co-004-4', 'bt-ab-012'],
  'weg-sozialversicherung': ['bt-so-005', 'bt-so-006', 'bt-so-007'],
  'weg-personen-flaeche': ['ab-ls03-005-3'],
};
const vonAufgabe = new Map(Object.entries(FORMEL_ZU).flatMap(([k, ids]) => ids.map((id) => [id, k])));
// Vom Server und aus dem Import kommen Ids wie „x.momo.ab-et-013“
const zugeordnet = (id) => vonAufgabe.get(String(id || '').split('.').pop());

// Eintrag zu einem Schlüssel aus formulas.js oder zu einem Rechenweg
export const eintragZuFormel = (key) => vonKey.get(key) || null;
export const eintragZuWeg = (r) => (r ? vonKey.get(seitenKey(r)) || null : null);

// Zahlen umwandeln erkennt der Text, oft steht der Auftrag nur in der Ausgangslage („Wandeln Sie … um“, Frage „25“)
const wandeltZahlen = (it) => {
  const t = `${it.kontext || ''} ${it.q || ''}`;
  return /\b(wandeln?|wandle|umwandeln|umrechnen|rechnen?|lautet)\b/i.test(t) && /\b(binär|dual|hexadezimal)/i.test(t);
};

export const istRechnung = (it) => !!it && !!(it.calc || it.ergebnis || it.variablen);

// Nur für Rechenaufgaben: Bei Wissensfragen könnte der Eintrag die Antwort verraten.
export function formelEintrag(it) {
  if (!it) return null;
  if (wandeltZahlen(it)) return vonEintrag.get('zahlensysteme');
  const vonHand = vonEintrag.get(zugeordnet(it.id) || zugeordnet(it.stateId)) || null;
  if (!istRechnung(it)) return vonHand;
  return eintragZuWeg(rechenwegVon(it)) || eintragZuFormel(it.formula) || vonHand;
}

export const seiteVonEintrag = (settings, e) => (e ? seiteZu(settings, e.seitenKeys) : '');
