// Truhen: wann es eine gibt, was drin ist, öffnen und einlösen.
// Gespeichert in den Einstellungen, alles in eigenen Schlüsseln, damit beim Umzug zwischen Servern
// Eintrag für Eintrag zusammengeführt wird (einstellungen-mischen.js und Planer-Server):
//   truhen[<id>] = { am, groesse, inhalt }   t:<lf> Lernfeld, d:<Tag> Tagesziel, s:<Beginn>:<Tage> Serie, l:<Level> neues Level
//   levelTruhenAb = Level                    ab hier zählen neue Level, ältere geben nachträglich keine Truhe
//   sammlung[<art>:<id>] = Tag               Sammelheft (karte, outfit, sticker)
//   vorrat = { joker, doppel, schutz }       zum Einlösen
// Belohnungen ändern nur den Spielstand. Lernstand (FSRS), Lernmodell und Tagesziel bleiben unberührt.
import { spielstand, aktuelleSerie, level, TAGES_XP } from './gamification.js';
import { localDay } from './srs.js';
import { KARTEN, OUTFITS, karteVon, outfitVon } from './data/sammelkarten.js';
import { STICKER } from './data/sticker.js';

// ---- Hier drehen: Häufigkeit und Inhalt ----
export const REGELN = {
  serieAlle: 7, // alle so viele Tage Serie kommt die mittlere Truhe statt der kleinen
  grossesLevel: 10, // alle so viele Level gibt es die große Truhe
  levelJeRunde: 3, // mehr Level-Truhen auf einmal nicht, der Rest kommt nach der nächsten Runde
  sicherNach: 3, // nach so vielen Tagestruhen nur mit XP ist in der nächsten sicher etwas drin
  maxVorrat: { joker: 5, doppel: 3, schutz: 2 },
};
// xp: immer drin. fest: immer dazu. los: eine Ziehung, Zahlen sind Gewichte (nichts = keine Sache dazu).
// klein: XP und in der Hälfte der Fälle eine Sache, level: XP und immer eine Sache, mittel: XP und zwei, gross: XP und drei, dabei eine Holo-Karte.
export const TRUHEN = {
  klein: { name: 'Tagestruhe', rang: 'Gewöhnlich', xp: 10, fest: [], los: { nichts: 50, sticker: 17, karte: 17, joker: 10, doppel: 6 }, holo: false },
  level: { name: 'Level-Truhe', rang: 'Level-up', xp: 20, fest: [], los: { karte: 30, joker: 30, doppel: 20, sticker: 10, outfit: 10 }, holo: false },
  mittel: { name: 'Serientruhe', rang: 'Selten', xp: 30, fest: ['schutz'], los: { karte: 55, outfit: 30, sticker: 15 }, holo: false },
  gross: { name: 'Meilenstein-Truhe', rang: 'Legendär', xp: 50, fest: ['karte', 'outfit'], los: { sticker: 40, joker: 35, doppel: 25 }, holo: true },
};

export const VORRAT = {
  joker: { symbol: '🃏', titel: 'Joker' },
  doppel: { symbol: '✨', titel: 'Doppelte Punkte' },
  schutz: { symbol: '🧊', titel: 'Serienschutz' },
};

export function belohnungText(b) {
  if (b.art === 'xp') return { symbol: '⭐', titel: `+${b.menge} XP` };
  if (VORRAT[b.art]) return VORRAT[b.art];
  if (b.art === 'karte' && karteVon(b.id)) return { motiv: karteVon(b.id).motiv, titel: karteVon(b.id).titel };
  if (b.art === 'outfit' && outfitVon(b.id)) return { motiv: outfitVon(b.id).motiv, titel: outfitVon(b.id).titel };
  const s = b.art === 'sticker' && STICKER.find((x) => x.id === b.id);
  if (s) return { bild: s.bild, titel: s.name };
  return { symbol: '🎁', titel: b.titel || 'Belohnung' }; // von einer neueren App-Version
}

// Was in einer geöffneten Truhe war, sonst null. Früher geöffnete Truhen haben keinen Eintrag, darin waren 50 XP.
export function geoeffnet(settings = {}, id) {
  const eintrag = (settings.truhen || {})[id];
  if (eintrag) return eintrag;
  const am = ((settings.gamification || {}).pathProgress || {})[id];
  return am ? { am: typeof am === 'string' ? am : '', inhalt: [{ art: 'xp', menge: 50 }] } : null;
}

const sammelbar = (art) => ({ karte: KARTEN, outfit: OUTFITS, sticker: STICKER })[art];

// Wie viele Tagestruhen zuletzt hintereinander nur XP hatten
export function pechstraehne(settings = {}) {
  const t = settings.truhen || {};
  const tage = Object.keys(t).filter((id) => id.startsWith('d:')).sort().reverse();
  const i = tage.findIndex((id) => (t[id].inhalt || []).some((b) => b.art !== 'xp'));
  return i < 0 ? tage.length : i;
}

// Inhalt auslosen. Karten, Outfits und Sticker kommen nie doppelt. Ist alles gesammelt oder der Vorrat voll,
// gibt es stattdessen etwas anderes, zuletzt Bonus-XP.
export function auslosen(groesse, settings = {}, { lf, zufall = Math.random } = {}) {
  const t = TRUHEN[groesse];
  const hat = { ...(settings.sammlung || {}) };
  const vorrat = { ...(settings.vorrat || {}) };
  const inhalt = [{ art: 'xp', menge: t.xp }];
  const frei = (art) => {
    if (VORRAT[art]) return (vorrat[art] || 0) < REGELN.maxVorrat[art];
    return (sammelbar(art) || []).filter((x) => !hat[`${art}:${x.id}`] && (t.holo || !x.selten));
  };
  const moeglich = (art) => (VORRAT[art] ? frei(art) : frei(art).length > 0);
  const nimm = (art) => {
    if (VORRAT[art]) {
      vorrat[art] = (vorrat[art] || 0) + 1;
      return inhalt.push({ art });
    }
    let l = frei(art);
    if (l.some((x) => x.selten)) l = l.filter((x) => x.selten); // große Truhen zuerst mit Holo-Karten
    const passend = lf ? l.filter((x) => (x.lf || []).includes(lf)) : [];
    if (passend.length) l = passend;
    const x = l[Math.floor(zufall() * l.length)];
    hat[`${art}:${x.id}`] = 1;
    return inhalt.push({ art, id: x.id });
  };
  const ersatz = () => {
    const art = ['karte', 'joker', 'doppel'].find(moeglich);
    if (art) nimm(art);
    else inhalt[0].menge += 25;
  };
  for (const art of t.fest) moeglich(art) ? nimm(art) : ersatz();
  const sicher = groesse === 'klein' && pechstraehne(settings) >= REGELN.sicherNach;
  const lose = Object.entries(t.los).filter(([art]) => (art === 'nichts' ? !sicher : moeglich(art)));
  if (!lose.length) ersatz();
  else {
    let z = zufall() * lose.reduce((s, [, n]) => s + n, 0);
    const [art] = lose.find(([, n]) => (z -= n) < 0) || lose[lose.length - 1];
    if (art !== 'nichts') nimm(art);
  }
  return inhalt;
}

const zahl = (tag) => {
  const [y, m, d] = tag.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};
const plus = (tag, n) => new Date((zahl(tag) + n) * 86400000).toISOString().slice(0, 10);

// Die Truhe für heute, sobald das Tagesziel geschafft ist: höchstens eine am Tag.
// Alle 7 Tage Serie ist es die mittlere statt der kleinen. Am 7. Tag verpasst? Dann kommt sie am nächsten Lerntag.
export function tagesTruhe(settings = {}, days = {}, heute = new Date()) {
  const g = spielstand(settings, days, heute);
  const k = localDay(heute);
  const truhen = settings.truhen || {};
  const heuteSchon = truhen[`d:${k}`] || Object.entries(truhen).some(([id, t]) => id.startsWith('s:') && t.am === k);
  // Geschafft heißt: genug XP oder Tagesrunde fertig, dann zählt der Tag zur Serie (auch ganz ohne richtige Antwort)
  const geschafft = (g.xpTage[k] || 0) >= TAGES_XP || g.lastStreakDate === k;
  if (heuteSchon || !geschafft) return null;
  const serie = aktuelleSerie(g, heute);
  const stufe = Math.floor(serie / REGELN.serieAlle) * REGELN.serieAlle;
  const id = `s:${plus(g.lastStreakDate || k, 1 - serie)}:${stufe}`;
  if (stufe && !truhen[id]) return { id, groesse: 'mittel', titel: `Truhe für ${stufe} Tage Serie` };
  return { id: `d:${k}`, groesse: 'klein', titel: 'Tagestruhe' };
}

// Die Truhe für das nächste neue Level, für jedes Level genau eine
export function levelTruhe(settings = {}, days = {}, heute = new Date()) {
  const ab = settings.levelTruhenAb;
  if (!(ab >= 1)) return null;
  const jetzt = level(spielstand(settings, days, heute).xp).level;
  for (let l = ab + 1; l <= jetzt; l++) {
    const id = `l:${l}`;
    if (!geoeffnet(settings, id)) return { id, groesse: l % REGELN.grossesLevel ? 'level' : 'gross', titel: `Level ${l} erreicht!` };
  }
  return null;
}

// Alle Truhen am Rundenende öffnen: erst Tages- oder Serientruhe, dann eine je neuem Level.
// xpVorher: XP vor der Runde. Beim ersten Mal legt es fest, ab welchem Level gezählt wird.
export function rundenTruhen(settings = {}, days = {}, { xpVorher = 0, heute = new Date(), zufall } = {}) {
  const patch = settings.levelTruhenAb >= 1 ? {} : { levelTruhenAb: level(Math.max(0, xpVorher)).level };
  const truhen = [];
  const auf = (t) => {
    const r = t && oeffnen(t, { ...settings, ...patch }, days, { heute, zufall });
    if (!r) return false;
    Object.assign(patch, r.patch);
    truhen.push({ id: t.id, groesse: t.groesse, titel: t.titel, eintrag: r.eintrag });
    return true;
  };
  auf(tagesTruhe(settings, days, heute));
  // Die XP aus einer Truhe können gleich das nächste Level bringen, deshalb jedes Mal neu nachsehen
  for (let i = 0; i < REGELN.levelJeRunde && auf(levelTruhe({ ...settings, ...patch }, days, heute)); i++);
  return { patch, truhen };
}

// Truhe öffnen: truhe = { id, groesse, lf }. Gibt die Änderung an den Einstellungen und den Eintrag zurück,
// oder null, wenn sie schon geöffnet wurde (keine doppelte Belohnung).
export function oeffnen(truhe, settings = {}, days = {}, { heute = new Date(), zufall } = {}) {
  if (geoeffnet(settings, truhe.id)) return null;
  const am = localDay(heute);
  const eintrag = { am, groesse: truhe.groesse, inhalt: auslosen(truhe.groesse, settings, { lf: truhe.lf, zufall }) };
  const g = spielstand(settings, days, heute);
  const gamification = { ...g };
  const vorrat = { ...(settings.vorrat || {}) };
  const sammlung = { ...(settings.sammlung || {}) };
  for (const b of eintrag.inhalt) {
    if (b.art === 'xp') gamification.xp += b.menge;
    else if (VORRAT[b.art]) vorrat[b.art] = (vorrat[b.art] || 0) + 1;
    else sammlung[`${b.art}:${b.id}`] = am;
  }
  if (truhe.id.startsWith('t:')) gamification.pathProgress = { ...g.pathProgress, [truhe.id]: am };
  return { eintrag, patch: { gamification, vorrat, sammlung, truhen: { ...(settings.truhen || {}), [truhe.id]: eintrag } } };
}

// Meilenstein-Truhe aus dem Lernpfad, nur wenn alles davor geschafft ist
export function truheOeffnen(k, settings, days, opt) {
  if (k.art !== 'truhe' || k.zustand !== 'offen') return null;
  return oeffnen({ id: k.id, groesse: 'gross', lf: k.lf }, settings, days, opt);
}

// ---- Einlösen ----
export const vorratVon = (settings = {}, art) => (settings.vorrat || {})[art] || 0;
export function einloesen(settings, art) {
  const n = vorratVon(settings, art);
  return n > 0 ? { vorrat: { ...settings.vorrat, [art]: n - 1 } } : null;
}

// Serienschutz: verpasste Tage seit dem letzten Lerntag überbrücken, wenn der Vorrat für alle reicht.
// Die geschützten Tage zählen zur Serie, damit sie lückenlos bleibt.
export function schutzAnwenden(settings = {}, heute = new Date()) {
  const g = settings.gamification;
  if (!g || !g.lastStreakDate || !g.streak) return null;
  const verpasst = zahl(localDay(heute)) - zahl(g.lastStreakDate) - 1;
  const n = vorratVon(settings, 'schutz');
  if (verpasst < 1 || verpasst > n) return null;
  const tage = Array.from({ length: verpasst }, (_, i) => plus(g.lastStreakDate, i + 1));
  return {
    gamification: { ...g, streak: g.streak + verpasst, lastStreakDate: tage[tage.length - 1], geschuetzt: { ...(g.geschuetzt || {}), ...Object.fromEntries(tage.map((t) => [t, true])) } },
    vorrat: { ...settings.vorrat, schutz: n - verpasst },
  };
}

// Joker: höchstens zwei falsche Antworten streichen, eine falsche bleibt immer stehen
export function jokerStreichen(options, richtig, zufall = Math.random) {
  const falsch = options.filter((o) => o !== richtig);
  const weg = Math.min(2, falsch.length - 1);
  return [...falsch].map((o) => [zufall(), o]).sort((a, b) => a[0] - b[0]).slice(0, Math.max(0, weg)).map((x) => x[1]);
}

// Motiv des angezogenen Outfits, sonst undefined (dann entscheidet die Pose)
export function outfitMotiv(settings = {}) {
  const o = settings.outfit && (settings.sammlung || {})[`outfit:${settings.outfit}`] && outfitVon(settings.outfit);
  return o ? o.motiv : undefined;
}

// Doppelte Punkte für die nächste Runde an- oder wieder ausschalten
export function doppelSchalten(settings = {}) {
  if (settings.doppelAktiv) return { doppelAktiv: false, vorrat: { ...settings.vorrat, doppel: vorratVon(settings, 'doppel') + 1 } };
  const e = einloesen(settings, 'doppel');
  return e && { ...e, doppelAktiv: true };
}
