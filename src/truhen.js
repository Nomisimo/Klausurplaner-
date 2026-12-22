// Truhen: wann es eine gibt, was drin ist, öffnen und einlösen.
// Gespeichert in den Einstellungen, alles in eigenen Schlüsseln, damit beim Umzug zwischen Servern
// Eintrag für Eintrag zusammengeführt wird (einstellungen-mischen.js und Planer-Server):
//   truhen[<id>] = { am, groesse, inhalt }   t:<lf> Lernfeld, d:<Tag> Tagesziel, s:<Beginn>:<Tage> Serie
//   sammlung[<art>:<id>] = Tag               Sammelheft (karte, outfit, sticker)
//   vorrat = { joker, doppel, schutz }       zum Einlösen
// Belohnungen ändern nur den Spielstand. Lernstand (FSRS), Lernmodell und Tagesziel bleiben unberührt.
import { spielstand, aktuelleSerie, TAGES_XP } from './gamification.js';
import { localDay } from './srs.js';
import { KARTEN, OUTFITS, karteVon, outfitVon } from './data/sammelkarten.js';
import { STICKER } from './data/sticker.js';

// ---- Hier drehen: Häufigkeit und Inhalt ----
export const REGELN = {
  serieAlle: 7, // so viele Tage Serie für eine mittlere Truhe
  tageOffen: 7, // so lange bleibt eine nicht geöffnete Tagestruhe liegen
  sicherNach: 3, // nach so vielen Tagestruhen nur mit XP ist in der nächsten sicher etwas drin
  maxVorrat: { joker: 5, doppel: 3, schutz: 2 },
};
// xp: immer drin. fest: immer dazu. los: eine Ziehung, Zahlen sind Gewichte (nichts = keine Sache dazu).
// klein: XP und in der Hälfte der Fälle eine Sache, mittel: XP und zwei, gross: XP und drei, dabei eine Holo-Karte.
export const TRUHEN = {
  klein: { name: 'Tagestruhe', rang: 'Gewöhnlich', xp: 10, fest: [], los: { nichts: 50, sticker: 17, karte: 17, joker: 10, doppel: 6 }, holo: false, drin: '10 XP und etwa jedes zweite Mal eine Karte, ein Joker oder doppelte Punkte' },
  mittel: { name: 'Serientruhe', rang: 'Selten', xp: 30, fest: ['schutz'], los: { karte: 55, outfit: 30, sticker: 15 }, holo: false, drin: '30 XP, ein Serienschutz und eine Karte oder ein Outfit' },
  gross: { name: 'Meilenstein-Truhe', rang: 'Legendär', xp: 50, fest: ['karte', 'outfit'], los: { sticker: 40, joker: 35, doppel: 25 }, holo: true, drin: '50 XP, eine Holo-Karte, ein Outfit und eine Überraschung' },
};

export const VORRAT = {
  joker: { symbol: '🃏', titel: 'Joker', text: 'Streicht falsche Antworten. Die Aufgabe zählt dann nicht als gekonnt.' },
  doppel: { symbol: '✨', titel: 'Doppelte Punkte', text: 'Für eine Runde deiner Wahl.' },
  schutz: { symbol: '🧊', titel: 'Serienschutz', text: 'Ein verpasster Tag unterbricht deine Serie nicht.' },
};

export function belohnungText(b) {
  if (b.art === 'xp') return { symbol: '⭐', titel: `+${b.menge} XP`, text: 'Bonus für dein Level' };
  if (VORRAT[b.art]) return VORRAT[b.art];
  if (b.art === 'karte' && karteVon(b.id)) return { motiv: karteVon(b.id).motiv, titel: karteVon(b.id).titel, text: karteVon(b.id).selten ? 'Seltene Holo-Karte' : 'Sammelkarte' };
  if (b.art === 'outfit' && outfitVon(b.id)) return { motiv: outfitVon(b.id).motiv, titel: outfitVon(b.id).titel, text: 'Outfit für Antje' };
  const s = b.art === 'sticker' && STICKER.find((x) => x.id === b.id);
  if (s) return { bild: s.bild, titel: s.name, text: 'Sticker' };
  return { symbol: '🎁', titel: b.titel || 'Belohnung', text: b.text || '' }; // von einer neueren App-Version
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

// Tagesziel an diesem Tag geschafft: genug XP oder Tagesrunde fertig (dann gehört der Tag zur Serie)
export function tagGeschafft(g, tag) {
  const xp = g.xpTage[tag] || 0;
  if (xp >= TAGES_XP) return true;
  if (!xp || !g.lastStreakDate || (g.geschuetzt || {})[tag]) return false;
  const diff = zahl(g.lastStreakDate) - zahl(tag);
  return diff >= 0 && diff < g.streak;
}

// Truhen aus Tagesziel und Serie, die gerade zum Öffnen bereitliegen (älteste zuerst)
export function bereiteTruhen(settings = {}, days = {}, heute = new Date()) {
  const g = spielstand(settings, days, heute);
  const k = localDay(heute);
  const zu = (id) => !(settings.truhen || {})[id];
  const out = [];
  for (let i = REGELN.tageOffen - 1; i >= 0; i--) {
    const tag = plus(k, -i);
    if (tagGeschafft(g, tag) && zu(`d:${tag}`)) out.push({ id: `d:${tag}`, groesse: 'klein' });
  }
  const serie = aktuelleSerie(g, heute);
  const stufe = Math.floor(serie / REGELN.serieAlle) * REGELN.serieAlle;
  if (stufe) {
    const id = `s:${plus(g.lastStreakDate, 1 - serie)}:${stufe}`;
    if (zu(id)) out.push({ id, groesse: 'mittel', tage: stufe });
  }
  return out;
}

// Wie viele Tage bis zur nächsten Serientruhe
export const bisSerientruhe = (serie) => REGELN.serieAlle - (serie % REGELN.serieAlle);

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

// Alle Truhen des Pfads für die Sammlung: je Lernfeld Zustand, Fortschritt und Inhalt
export function alleTruhen(abschnitte, settings) {
  return abschnitte.map((a) => {
    const i = a.knoten.findIndex((k) => k.art === 'truhe');
    const k = a.knoten[i];
    const davor = a.knoten.slice(0, i);
    return { k, lf: a.lf, label: a.label, titel: a.titel, eintrag: geoeffnet(settings, k.id), geschafft: davor.filter((x) => x.fertig).length, gesamt: davor.length };
  });
}
