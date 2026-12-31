// Spielstand für den Antje-Modus: XP, Lerntage am Stück (Serie), Combo, Meilensteine.
// Zählt immer mit, auch wenn der Antje-Modus aus ist. Gespeichert in settings.gamification,
// damit er mit dem Lernstand synchronisiert wird. Die Lernplanung (FSRS) bleibt davon unberührt.

import { punkteUrteil } from './punkte.js';

export const GRUND_XP = 10;
export const TAGES_XP = 50; // ab so vielen XP an einem Tag zählt der Tag für die Serie

const tagKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tagDavor = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return tagKey(new Date(y, m - 1, d - 1));
};

export function leer() {
  return { xp: 0, streak: 0, lastStreakDate: null, combo: 0, bestCombo: 0, unlockedMilestones: {}, pathProgress: {}, xpTage: {} };
}

// Spielstand aus den Einstellungen; ohne gespeicherten Stand aus den bisherigen Lerntagen starten.
export function spielstand(settings = {}, days = {}, heute = new Date()) {
  const g = settings.gamification;
  if (g && typeof g === 'object') return { ...leer(), ...g };
  const s = leer();
  // heute zählt erst nach der neuen Regel (Tagesrunde oder genug XP), deshalb ab gestern
  let k = tagDavor(tagKey(heute));
  const letzter = (days[k] || {}).n > 0 ? k : null;
  while ((days[k] || {}).n > 0) {
    s.streak++;
    k = tagDavor(k);
  }
  s.lastStreakDate = letzter;
  for (const [tag, d] of Object.entries(days)) {
    const xp = (d.ok || 0) * GRUND_XP + Math.max(0, (d.n || 0) - (d.ok || 0)) * 3;
    s.xp += xp;
    s.xpTage[tag] = xp;
  }
  return s;
}

// Einordnung einer Antwort. punkte (0 bis 10) gehen vor, sonst die Bewertung (1 bis 4).
export function wertung(rating, punkte) {
  if (typeof punkte === 'number') return punkteUrteil(punkte);
  return rating >= 3 ? 'richtig' : rating === 2 ? 'teilweise' : 'falsch';
}

export const multiplikator = (combo) => (combo >= 10 ? 3 : combo >= 5 ? 2 : combo >= 3 ? 1.5 : 1);

// Serie heute weiterzählen, sobald die Tagesrunde fertig ist oder genug XP da sind.
export function serieAktualisieren(g, { rundeFertig = false, heute = new Date() } = {}) {
  const k = tagKey(heute);
  if (g.lastStreakDate === k) return { g, neu: false };
  if (!rundeFertig && (g.xpTage[k] || 0) < TAGES_XP) return { g, neu: false };
  const streak = g.lastStreakDate === tagDavor(k) ? g.streak + 1 : 1;
  return { g: { ...g, streak, lastStreakDate: k }, neu: true };
}

// Aktuelle Serie zum Anzeigen: verfällt, wenn gestern nichts gezählt hat.
export function aktuelleSerie(g, heute = new Date()) {
  const k = tagKey(heute);
  return g.lastStreakDate === k || g.lastStreakDate === tagDavor(k) ? g.streak : 0;
}

// Eine Antwort verbuchen. Gibt den neuen Stand und was passiert ist zurück.
export function antwort(g, { rating, punkte, heute = new Date() }) {
  const w = wertung(rating, punkte);
  const k = tagKey(heute);
  let combo = g.combo;
  let xp = 0;
  if (w === 'richtig') {
    combo += 1;
    xp = Math.round(GRUND_XP * multiplikator(combo));
  } else if (w === 'teilweise') xp = Math.round(GRUND_XP / 2);
  else combo = 0;
  const xpTage = { ...g.xpTage, [k]: (g.xpTage[k] || 0) + xp };
  // nur die letzten 120 Tage behalten
  const tage = Object.keys(xpTage).sort();
  for (const t of tage.slice(0, Math.max(0, tage.length - 120))) delete xpTage[t];
  const neu = { ...g, xp: g.xp + xp, combo, bestCombo: Math.max(g.bestCombo, combo), xpTage };
  const s = serieAktualisieren(neu, { heute });
  return { g: s.g, wertung: w, xp, combo, mult: multiplikator(combo), serieNeu: s.neu, comboVerloren: w === 'falsch' && g.combo >= 3 ? g.combo : 0 };
}

// Meilensteine: Prüfungsreife je Lernfeld, Serie, Combo, XP.
export const MEILENSTEINE = [
  ...[3, 7, 14, 30, 60, 100].map((n) => ({ id: 'serie-' + n, titel: `${n} Tage am Stück`, art: 'serie', wert: n })),
  ...[10, 25, 50].map((n) => ({ id: 'combo-' + n, titel: `Combo ${n}`, art: 'combo', wert: n })),
  ...[1000, 5000, 10000, 25000].map((n) => ({ id: 'xp-' + n, titel: `${n.toLocaleString('de-DE')} XP`, art: 'xp', wert: n })),
];

export function reifeMeilenstein(lf, stufe, label) {
  return { id: `reife-${lf}-${stufe}`, titel: `${label || lf.toUpperCase()}: ${stufe} % prüfungsreif`, art: 'reife', wert: stufe, lf };
}

// Neue Meilensteine finden. reife: { lf1: 0.53, … } (Anteil 0 bis 1), labels: { lf1: 'LF 1' }
export function neueMeilensteine(g, { reife = {}, labels = {}, heute = new Date() } = {}) {
  const offen = [];
  const hat = (id) => g.unlockedMilestones && g.unlockedMilestones[id];
  for (const m of MEILENSTEINE) {
    if (hat(m.id)) continue;
    const wert = m.art === 'serie' ? aktuelleSerie(g, heute) : m.art === 'combo' ? g.bestCombo : g.xp;
    if (wert >= m.wert) offen.push(m);
  }
  for (const [lf, r] of Object.entries(reife)) {
    for (const stufe of [50, 80]) {
      const m = reifeMeilenstein(lf, stufe, labels[lf]);
      if (!hat(m.id) && r * 100 >= stufe) offen.push(m);
    }
  }
  if (!offen.length) return { g, neu: [] };
  const unlockedMilestones = { ...(g.unlockedMilestones || {}) };
  for (const m of offen) unlockedMilestones[m.id] = { titel: m.titel, am: tagKey(heute) };
  return { g: { ...g, unlockedMilestones, xp: g.xp + offen.length * 25 }, neu: offen };
}

// Stufen: Level 1 bis 50, jede Stufe braucht etwas mehr XP.
export const xpFuerLevel = (l) => 50 * (l - 1) * l; // Level 2: 100, Level 3: 300, Level 4: 600 …
export function level(xp) {
  let l = 1;
  while (l < 50 && xp >= xpFuerLevel(l + 1)) l++;
  const von = xpFuerLevel(l);
  const bis = l < 50 ? xpFuerLevel(l + 1) : von;
  return { level: l, anteil: bis > von ? (xp - von) / (bis - von) : 1, rest: Math.max(0, bis - xp) };
}

export const heuteXp = (g, heute = new Date()) => g.xpTage[tagKey(heute)] || 0;
// Tagesziel: genug XP oder der Tag zählt schon zur Serie (Tagesrunde fertig). Rechnet wie der Planer-Server (fakten.js).
// Jede Anzeige fragt hier nach. Dass keine Tagesaufgaben übrig sind, reicht allein nicht.
export const zielGeschafft = (g, heute = new Date()) => heuteXp(g, heute) >= TAGES_XP || g.lastStreakDate === tagKey(heute);
// Für Ring und Zahl „XP heute“: Ist das Ziel geschafft, ist der Ring voll und „/50“ fällt weg.
export function xpHeute(g, heute = new Date()) {
  const xp = heuteXp(g, heute);
  const ziel = zielGeschafft(g, heute);
  return { xp, ziel, anteil: ziel ? 1 : xp / TAGES_XP, farbe: ziel ? '#59cd90' : '#f2b632', einheit: ziel ? 'XP' : `/${TAGES_XP} XP`, label: ziel ? `Tagesziel geschafft, ${xp} XP heute` : `${xp} von ${TAGES_XP} XP heute` };
}
export const combo0 = (g) => ({ ...g, combo: 0 });
