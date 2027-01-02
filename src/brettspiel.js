// Brettspiel „Der Weg zur Show“: alles ohne Oberfläche. Ein Spielstand ist ein einfaches Objekt und lässt sich speichern.
// Die Fragen kommen aus dem Aufgabenbestand, hier wird nur ausgewählt. Die Punkte auf dem Brettbild stehen in brett/punkte.js.
import { fachVon } from './data/faecher.js';
import { istDynamisch } from './dynamisch.js';
import { mische } from './spiele.js';

export const ZIEL = 27;
export const FRAGE_PLUS = 2; // so viele Felder gibt eine richtige Antwort
export const MIN_SPIELER = 2;
export const MAX_SPIELER = 6;
// Abkürzungen und Rückfälle, wie auf dem Brett gezeichnet
export const LEITERN = { 2: 10, 9: 20 };
export const KABEL = { 18: 11, 26: 19 };
const ARTEN = { frage: [1, 4, 6, 8, 12, 14, 16, 19, 21, 24], panne: [7, 15, 23], pause: [13, 22], leiter: Object.keys(LEITERN).map(Number), kabel: Object.keys(KABEL).map(Number) };
export const artVon = (feld) => (feld >= ZIEL ? 'ziel' : Object.keys(ARTEN).find((a) => ARTEN[a].includes(feld)) || 'frei');

// Bereiche des Bretts und die Fächer, die dazu passen (beide Berufe)
export const BEREICHE = [
  { name: 'Lager', bis: 6, farbe: '#b0713a', faecher: ['planorg', 'wirtschaft', 'bt-projekt', 'bt-wirtschaft'] },
  { name: 'Aufbau', bis: 15, farbe: '#3f7fa6', faecher: ['montage', 'elektro', 'bt-bild'] },
  { name: 'Soundcheck', bis: 23, farbe: '#7a5cc0', faecher: ['ton', 'bt-ton'] },
  { name: 'Show', bis: ZIEL, farbe: '#a8760f', faecher: ['licht', 'medien', 'netzwerk', 'bt-post', 'bt-studio'] },
];
export const bereichVon = (feld) => BEREICHE.find((b) => feld <= b.bis) || BEREICHE[BEREICHE.length - 1];

// um: so viele Felder geht es weiter oder zurück
export const PANNEN = [
  { titel: 'Case klemmt', text: 'Der Deckel geht nicht zu.', um: -1 },
  { titel: 'Schlüssel vergessen', text: 'Der Schlüssel für den Transporter liegt noch im Büro.', um: -3 },
  { titel: 'Falsche Halle', text: 'Ihr steht am falschen Tor.', um: -2 },
  { titel: 'Akku leer', text: 'Das Funkgerät ist stumm, du läufst zurück.', um: -2 },
  { titel: 'Regen beim Ausladen', text: 'Erst mal alles unterstellen.', um: -1 },
  { titel: 'Glück gehabt', text: 'Das Ersatzteil liegt schon bereit.', um: 1 },
];

// ---------- Fragen ----------
// Nur Auswahlfragen mit mindestens drei Antworten, die ohne Ausgangslage und gezogene Zahlen verständlich sind
export const passt = (it) => it.type === 'mc' && !it.kontext && !istDynamisch(it) && !it.verborgen && (it.options || []).length >= 3;

// Frage für ein Feld: erst passend zum Bereich, dann irgendeine. Schon gestellte kommen erst wieder, wenn alle durch sind.
export function frageFuer(items, feld, benutzt = [], rnd = Math.random) {
  const alle = items.filter(passt);
  if (!alle.length) return null;
  const weg = new Set(benutzt);
  const neu = alle.filter((it) => !weg.has(it.id));
  const topf = neu.length ? neu : alle;
  const { faecher } = bereichVon(feld);
  const nah = topf.filter((it) => faecher.includes(fachVon(it.lf, it.topic)));
  const wahl = nah.length ? nah : topf;
  return wahl[Math.floor(rnd() * wahl.length)];
}

// ---------- Spielstand ----------
// ereignis: was auf dem Feld passiert, bis weiter() es abschließt. null: die Person an der Reihe darf würfeln.
// benutzt: Fragen aus früheren Spielen auf diesem Gerät, sie kommen erst wieder, wenn alle anderen durch sind
export const MERKEN = 80; // mehr nicht, sonst gehen kleinen Bereichen die passenden Fragen aus
export function neuesSpiel(personen, benutzt = []) {
  return {
    v: 1,
    spieler: personen.map((p) => ({ name: p.name, figur: p.figur, beruf: p.beruf, feld: 0, aussetzen: false, richtig: 0, fragen: 0, fehler: [] })),
    dran: 0,
    ereignis: null,
    benutzt: benutzt.slice(-MERKEN),
    ausgesetzt: [],
    sieger: null,
  };
}
export const wuerfeln = (rnd = Math.random) => 1 + Math.floor(rnd() * 6);

const setze = (s, feld, mehr = {}) => {
  const f = Math.max(0, Math.min(ZIEL, feld));
  return { ...s, spieler: s.spieler.map((p, i) => (i === s.dran ? { ...p, ...mehr, feld: f } : p)), sieger: f === ZIEL ? s.dran : s.sieger };
};

// Nach dem Würfeln: Figur ziehen und festhalten, was dort wartet. Ins Ziel muss man nicht genau treffen.
export function ziehen(s, augen, items, rnd = Math.random) {
  if (s.ereignis || s.sieger !== null) return s;
  const n = setze(s, s.spieler[s.dran].feld + augen);
  const { feld } = n.spieler[s.dran];
  const art = artVon(feld);
  const basis = { ...n, ausgesetzt: [] };
  if (art === 'ziel') return basis;
  if (art === 'leiter') return { ...basis, ereignis: { art, nach: LEITERN[feld] } };
  if (art === 'kabel') return { ...basis, ereignis: { art, nach: KABEL[feld] } };
  if (art === 'panne') return { ...basis, ereignis: { art, karte: Math.floor(rnd() * PANNEN.length) } };
  if (art === 'frage') {
    const it = frageFuer(items, feld, s.benutzt, rnd);
    if (it) {
      const neu = s.benutzt.includes(it.id) ? [it.id] : [...s.benutzt, it.id];
      return { ...basis, benutzt: neu, ereignis: { art, id: it.id, optionen: mische(it.options, rnd) } };
    }
    return { ...basis, ereignis: { art: 'frei' } };
  }
  return { ...basis, ereignis: { art } };
}

// Antwort festhalten. Gezogen wird erst mit weiter(), damit man die Lösung lesen kann.
export function antworten(s, wahl, loesung) {
  const e = s.ereignis;
  if (!e || e.art !== 'frage' || e.wahl !== undefined) return s;
  const ok = wahl === loesung;
  return {
    ...s,
    ereignis: { ...e, wahl, ok },
    spieler: s.spieler.map((p, i) => (i === s.dran ? { ...p, fragen: p.fragen + 1, richtig: p.richtig + (ok ? 1 : 0), fehler: ok ? p.fehler : [...p.fehler, e.id] } : p)),
  };
}

// Ereignis ausführen und an die Nächsten abgeben. Wer so auf ein neues Feld kommt, löst dort nichts mehr aus.
export function weiter(s) {
  const e = s.ereignis;
  if (!e || s.sieger !== null || (e.art === 'frage' && e.wahl === undefined)) return s;
  const { feld } = s.spieler[s.dran];
  let n = s;
  if (e.art === 'leiter' || e.art === 'kabel') n = setze(s, e.nach);
  else if (e.art === 'panne') n = setze(s, feld + PANNEN[e.karte].um);
  else if (e.art === 'frage' && e.ok) n = setze(s, feld + FRAGE_PLUS);
  else if (e.art === 'pause') n = setze(s, feld, { aussetzen: true });
  n = { ...n, ereignis: null };
  return n.sieger === null ? naechste(n) : n;
}

// Die nächste Person. Wer Kaffeepause macht, wird einmal übersprungen und steht in ausgesetzt.
function naechste(s) {
  const spieler = s.spieler.map((p) => ({ ...p }));
  const ausgesetzt = [];
  let dran = (s.dran + 1) % spieler.length;
  while (spieler[dran].aussetzen) {
    spieler[dran].aussetzen = false;
    ausgesetzt.push(dran);
    dran = (dran + 1) % spieler.length;
  }
  return { ...s, spieler, dran, ausgesetzt };
}

// Felder, über die die Figur beim normalen Ziehen läuft
export const schritte = (von, bis) => Array.from({ length: Math.abs(bis - von) }, (_, i) => von + (i + 1) * Math.sign(bis - von));

// Platzierung: vorn ist, wer weiter ist. Gleiches Feld, gleicher Platz.
export function platzierung(s) {
  const l = s.spieler.map((p, i) => ({ ...p, nr: i })).sort((a, b) => b.feld - a.feld);
  return l.map((p) => ({ ...p, platz: l.findIndex((x) => x.feld === p.feld) + 1 }));
}

// ---------- Gegen Freunde ----------
// Würfeln, Fragen und Felder kommen vom Planer-Server (src/freunde/brett.js dort, gleiche Felder und Pannen wie hier).
// Die App zeigt die Züge nacheinander. gezeigt: { nr, teil }, teil: vom nächsten Zug ist der Weg bis zur Frage schon zu sehen.
// Zug vom Server: { nr, wer, art, augen, von, auf, nach, karte, ok, ausgesetzt }, ohne nach ist die Frage noch offen.
// Womit geht es beim Öffnen los? bis: letzter Zug, den dieses Gerät schon gezeigt hat, sonst der eigene letzte.
export function anfang(brett, ich, bis) {
  const { zuege, spieler } = brett;
  const eigene = zuege.filter((z) => z.wer === ich && z.nach !== undefined);
  const nr = Number.isInteger(bis) ? bis : eigene.length ? eigene[eigene.length - 1].nr : 0;
  const offen = zuege.find((z) => z.nach === undefined && z.wer === ich);
  const felder = spieler.map((p, i) => {
    const z = zuege.find((x) => x.wer === i && x.nr > nr);
    return z && z !== offen ? z.von : p.feld;
  });
  // Die eigene offene Frage steht gleich da, auch wenn die App zwischendurch zu war
  return offen ? { gezeigt: { nr: offen.nr - 1, teil: true }, felder: spieler.map((p) => p.feld) } : { gezeigt: { nr, teil: false }, felder };
}
// Nächster Zug, der noch zu zeigen ist, oder null
export function naechsterZug(brett, gezeigt) {
  const z = brett.zuege.find((x) => x.nr > gezeigt.nr);
  return z && !(gezeigt.teil && z.nach === undefined) ? z : null;
}

// Gespeicherter Stand: nur nehmen, wenn er vollständig ist und noch läuft
export function brauchbar(s) {
  return !!s && s.v === 1 && Array.isArray(s.spieler) && s.spieler.length >= MIN_SPIELER && s.spieler.length <= MAX_SPIELER && s.sieger === null && !!s.spieler[s.dran] && s.spieler.every((p) => p.feld >= 0 && p.feld < ZIEL && p.name);
}
