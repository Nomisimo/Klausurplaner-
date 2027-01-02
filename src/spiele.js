// Spiele gegen Freunde: alles ohne Oberfläche. Fragen und Wertung kommen vom Planer-Server (src/freunde dort).
// Hier liegen Wortliste, Tabu-Karten, Punkte für Serie und Scoreboard und die Fehler für die nächste Tagesrunde.
// In den Einstellungen: spielfehler = [ids]. Lernstand (FSRS) und Lernmodell bleiben unberührt,
// denn unter Zeitdruck Geratenes sagt wenig darüber, was jemand kann.
import { NACHSCHLAGEWERK } from './data/nachschlagewerk.js';
import { KARTEN } from './data/tabu.js';
import { TIPPS } from './data/fachwort-tipps.js';
import { fachById, imLexikon, gemeinsam } from './data/faecher.js';
import { spielstand, serieAktualisieren } from './gamification.js';
import { oeffnen, geoeffnet } from './truhen.js';
import { localDay } from './srs.js';

export const SERVER_ALT_SPIELE = 'Dafür braucht dein Planer-Server Version 0.15.0. Aktualisiere ihn und lade die App dann neu.';

// max: so viele Freunde kann man einladen
// gemischt: was passiert, wenn verschiedene Berufe zusammen spielen (Regeln im Planer-Server, src/freunde)
const GLEICHE = 'Verschiedene Berufe: Alle bekommen dieselben Fragen, nur aus Technik, die beide lernen.';
const EIGENE = 'Verschiedene Berufe: Du bekommst Fragen aus deinem Beruf, die anderen aus ihrem. Sie sind gleich schwer.';
export const SPIELE = [
  { id: 'blitzduell', name: 'Blitzduell', farbe: '#e0662b', info: 'Abwechselnd Themen wählen, 3 Runden', personen: '2', max: 1, gemischt: GLEICHE, regel: '3 Fragen je Runde, 20 Sekunden pro Frage.' },
  { id: 'ko', name: 'K.-o.-Runde', farbe: '#a8760f', info: 'Turnier im Blitzduell', personen: '2 bis 8', max: 7, gemischt: 'Verschiedene Berufe: In jedem Duell bekommen beide dieselben Fragen, nur aus Technik, die beide lernen.', regel: '9 Fragen, 20 Sekunden pro Frage. Wer mehr richtig hat, kommt weiter. Bei Gleichstand zählt die Zeit.' },
  { id: 'rennen', name: 'Letzter im Rennen', farbe: '#2f8f4e', info: 'Der erste Fehler beendet es', personen: '2+', max: 19, gemischt: EIGENE, regel: '20 Sekunden pro Frage. Beim ersten Fehler ist Schluss.' },
  { id: 'stimmt', name: 'Stimmt das?', farbe: '#7c5ce0', info: '60 Sekunden, richtig oder falsch', personen: '2+', max: 19, gemischt: EIGENE, regel: 'So viele wie möglich in 60 Sekunden. Falsche ziehen einen Punkt ab.' },
  { id: 'leiter', name: 'Karriereleiter', farbe: '#2b7fd0', info: 'Vom Praktikum zur Leitung', personen: '2+', max: 19, gemischt: EIGENE, regel: '12 Fragen, sie werden schwerer. Bei einem Fehler fällst du auf Sprosse 4 oder 8 zurück. Aufhören geht jederzeit.' },
  { id: 'fachwort', name: 'Fachwort raten', farbe: '#16877f', info: 'Ein Wort, sechs Versuche', personen: '2+', max: 19, gemischt: 'Verschiedene Berufe: Das Wort kommt aus einem Fach, das beide lernen.', regel: 'Grün: richtige Stelle. Gelb: kommt vor, aber woanders. Alle raten dasselbe Wort.' },
  { id: 'waben', name: 'Wortwabe', farbe: '#b86e00', info: 'Viele Wörter aus wenigen Buchstaben', personen: '1+', max: 19, gemischt: 'Verschiedene Berufe: Die Buchstaben kommen aus einem Fach, das beide lernen.', regel: 'Tippe oder wische Wörter ab 4 Buchstaben. Der Buchstabe in der Mitte muss immer dabei sein, jeder darf mehrmals vorkommen. Gegen Freunde habt ihr 3 Minuten.' },
  { id: 'live', name: 'Live-Quiz', farbe: '#d13f86', info: 'Alle gleichzeitig, mit Code', personen: '2 bis 40', gemischt: GLEICHE },
  { id: 'brett', name: 'Der Weg zur Show', farbe: '#8a5a3c', info: 'Brettspiel vom Lager bis zur Bühne', personen: '2 bis 6', max: 5, gemischt: 'Verschiedene Berufe: Jede Person bekommt Fragen aus ihrem Beruf.', regel: 'Jeder spielt am eigenen Handy, wann er Zeit hat. Würfeln, Frage beantworten, weiter. Wer zuerst auf der Bühne steht, gewinnt.' },
  { id: 'tabu', name: 'Tabu', farbe: '#cf4036', info: 'Erklären an einem Handy', personen: '2, ab 4 in Teams' },
];
// Gemeinsame Technik im Live-Quiz und Blitzduell, Namen wie GEMEINSAM im Planer-Server (src/freunde/aufgaben.js)
export const BEREICHE = ['Ton', 'Licht', 'Kamera und Video', 'Netzwerk', 'Elektrotechnik'];
// Live-Quiz: wählbare Anzahl, so weit der Bestand reicht. Reicht er nicht bis max, steht am Ende „alle“.
// anzahl { min, max } und da (passende Fragen) kommen vom Server.
export const LIVE_SEK = 30; // längstens je Frage: 3 bereit, 20 antworten, 7 Lösung (LIVE im Planer-Server)
export function liveAnzahlen({ min, max }, da) {
  const l = [5, 10, 15, 20, 30, 40, 50].filter((n) => n >= min && n <= max && n <= da);
  return da < max && da >= min && !l.includes(da) ? [...l, da] : l;
}
// Platz je Person aus einer nach Punkten sortierten Liste. Gleich viele Punkte: gleicher Platz (1, 1, 3).
export const mitPlatz = (liste) => liste.map((p) => ({ ...p, platz: liste.findIndex((x) => x.punkte === p.punkte) + 1 }));
// Farbe der Kulisse, auch für die Tages-Challenge. Weiße Schrift bleibt darauf lesbar.
export const farbeVon = (art) => (spielVon(art) || { farbe: '#a8760f' }).farbe;
export const spielVon = (id) => SPIELE.find((s) => s.id === id);

// Sprossen der Karriereleiter
export const SPROSSEN = ['Praktikum', 'Aushilfe', '1. Lehrjahr', '2. Lehrjahr', '3. Lehrjahr', 'Fachkraft', 'Systemtechnik', 'Operating', 'Crew Chief', 'Meister', 'Technische Leitung', 'Produktionsleitung'];
export const SICHER = [4, 8];
// Wohin man bei einem Fehler fällt, wenn so viele Sprossen geschafft sind
export const rueckfall = (stufe) => SICHER.filter((n) => n <= stufe).pop() || 0;

// ---------- Zufall mit Startzahl: gleiche Startzahl, gleiche Werte auf jedem Gerät ----------
export function zufallAus(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};
export function mische(liste, rnd = Math.random) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// ---------- Fachwort raten ----------
const DOPPELT = new Set(['SAFETYS', 'SAFETIES', 'PRESETS']); // Mehrzahl, das Wort selbst ist schon dabei
// Der Satz aus dem Lexikon, in dem das Wort steht, sonst der erste
export function satzZu(text, wort) {
  const l = text.split(/\n+|(?<=[a-zäöüß)]{2}[.!?])\s+(?=[A-ZÄÖÜ])/).filter((s) => !/^\s*#/.test(s)).map((s) => s.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
  return l.find((s) => s.toLowerCase().includes(wort.toLowerCase())) || l[0];
}
// Alle einfachen Begriffe aus dem Lexikon mit 5 bis 9 Buchstaben
export const WOERTER = (() => {
  const m = new Map();
  for (const e of NACHSCHLAGEWERK) {
    for (const w of [e.titel, ...(e.stichworte || [])]) {
      if (!/^[A-ZÄÖÜ][a-zäöü]{4,8}$/.test(w)) continue;
      const wort = w.toUpperCase();
      if (!m.has(wort) && !DOPPELT.has(wort)) m.set(wort, { wort, name: w, eintrag: e.id, titel: e.titel, satz: satzZu(e.text, w), tipp: (TIPPS[wort] || [])[0], tipp2: (TIPPS[wort] || [])[1], fach: (fachById[e.fach] || {}).name || '', fachId: e.fach });
    }
  }
  return [...m.values()];
})();
// Gleicher Schlüssel (Tag oder Spiel), gleiches Wort für alle. Kommen Wörter dazu, ändert sich ein laufendes Spiel fast nie.
// gemischt: nur Wörter aus Fächern, die alle Berufe lernen, sonst hätte jeder Beruf ein anderes
export function wortFuer(schluessel, gemischt = false) {
  let beste = null;
  let hoch = -1;
  for (const w of WOERTER) {
    if (!(gemischt ? gemeinsam : imLexikon)({ fach: w.fachId })) continue;
    const h = hash(`${schluessel}|${w.wort}`);
    if (h > hoch) [hoch, beste] = [h, w];
  }
  return beste;
}
// Je Buchstabe: 'da' richtige Stelle, 'wo' kommt woanders vor, 'nein'
export function bewerteWort(versuch, wort) {
  const v = [...versuch];
  const w = [...wort];
  const out = v.map((c, i) => (c === w[i] ? 'da' : 'nein'));
  const rest = w.filter((c, i) => out[i] !== 'da');
  v.forEach((c, i) => {
    if (out[i] === 'da') return;
    const j = rest.indexOf(c);
    if (j < 0) return;
    out[i] = 'wo';
    rest.splice(j, 1);
  });
  return out;
}

// ---------- Tabu ----------
// Auswahl und Erklärart je Begriff stehen in data/tabu.js, das Fach kommt vom Lexikon-Eintrag
export const TABU_ART = {
  pantomime: { name: 'Pantomime', regel: 'Nur zeigen, nicht sprechen und keine Geräusche.' },
  synonym: { name: 'Synonym', regel: 'Mit anderen Worten erklären, ohne diese:' },
};
const eintragFach = new Map(NACHSCHLAGEWERK.map((e) => [e.id, e.fach]));
export const TABU = KARTEN.map((k) => ({ ...k, id: `${k.eintrag}:${k.begriff}`, fach: eintragFach.get(k.eintrag) }));

// ---------- Punkte ----------
export const XP = { challenge: 10, frage: 5, wort: 20, wabe: 2, max: 50 };
export function spielXp(art, { richtig = 0, geschafft = false } = {}) {
  if (art === 'fachwort') return geschafft ? XP.wort : 0;
  if (art === 'waben') return Math.min(XP.max, richtig * XP.wabe);
  return art === 'challenge' ? richtig * XP.challenge : Math.min(XP.max, richtig * XP.frage);
}
// XP gutschreiben: zählt für Serie und Wochenpunkte, wie beim Lernen. Ohne Joker und doppelte Punkte.
export function gutschreiben(settings, days, xp, heute = new Date()) {
  if (!(xp > 0)) return {};
  const g = spielstand(settings, days, heute);
  const k = localDay(heute);
  const neu = { ...g, xp: g.xp + xp, xpTage: { ...g.xpTage, [k]: (g.xpTage[k] || 0) + xp } };
  return { gamification: serieAktualisieren(neu, { heute }).g };
}

// ---------- Fehler für die nächste Tagesrunde ----------
export function fehlerMerken(settings, ids) {
  const alt = settings.spielfehler || [];
  const neu = [...new Set([...alt, ...ids.filter((x) => typeof x === 'string')])].slice(-30);
  return neu.length === alt.length ? {} : { spielfehler: neu };
}

// ---------- Gewonnene K.-o.-Runden: Truhe (mit Antje) und Abzeichen, je Turnier einmal ----------
export function turnierPreis(settings, days, turnierId, opt = {}) {
  const id = `k:${turnierId}`;
  if (geoeffnet(settings, id)) return null;
  if (settings.antje) return { id, ...oeffnen({ id, groesse: 'mittel' }, settings, days, opt) };
  const eintrag = { am: localDay(opt.heute || new Date()), groesse: 'mittel', inhalt: [{ art: 'xp', menge: 30 }] };
  const g = spielstand(settings, days, opt.heute);
  return { id, eintrag, patch: { gamification: { ...g, xp: g.xp + 30 }, truhen: { ...(settings.truhen || {}), [id]: eintrag } } };
}
export const koSiege = (settings = {}) => Object.keys(settings.truhen || {}).filter((id) => id.startsWith('k:')).length;

// Restzeit bis zum Ablauf, kurz
export function restzeit(bis, jetzt = Date.now()) {
  const min = Math.max(0, Math.round((new Date(bis).getTime() - jetzt) / 60000));
  if (min < 60) return `noch ${Math.max(1, min)} Min.`;
  const std = Math.round(min / 60);
  return std < 48 ? `noch ${std} Std.` : `noch ${Math.round(std / 24)} Tage`;
}
