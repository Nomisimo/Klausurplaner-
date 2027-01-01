// Karten, deren Antwort nur ein Wert oder Kürzel ist („6 dB“, „Lux“, „7FF“). Die Bewertung in local-ai.js sucht
// Fachwörter ab fünf Buchstaben und findet dort keine. Darum wird der Wert hier direkt verglichen.
import { schluesselwoerter } from './arbeitsblatt.js';
import { pruefe } from './ergebnis.js';
import { kommtVor } from './luecken.js';

const WORT = { null: '0', eins: '1', zwei: '2', drei: '3', vier: '4', fünf: '5', sechs: '6', sieben: '7', acht: '8', neun: '9', zehn: '10', elf: '11', zwölf: '12' };
const EINHEIT = { lux: 'lx', prozent: '%', volt: 'V', ampere: 'A', watt: 'W', ohm: 'Ω', hertz: 'Hz', dezibel: 'dB', meter: 'm', stunde: 'h', stunden: 'h', std: 'h', minute: 'min', minuten: 'min', sekunde: 's', sekunden: 's', tag: 'Tage', tagen: 'Tage', woche: 'Wochen', monat: 'Monate', monaten: 'Monate', jahr: 'Jahre', jahren: 'Jahre' };
const EINHEITEN = /^(?:[kmµMG]?(?:A|V|W|Ω|Hz|N|m|g|s|B|Pa|VA)|cm|dB|lx|lm|cd|K|h|min|%|°|°C|mm²|cm²|m²|m\/s|km\/h|Tage|Wochen|Monate|Jahre)$/;
// „50v“ klein und ohne Leerzeichen
const EINHEIT_KLEIN = { v: 1, w: 1, a: 1, db: 1, hz: 1, khz: 1, ma: 1, kw: 1 };
const UMRECHNEN = { h: [60, 'min'], cm: [0.01, 'm'] }; // kann pruefe() nicht
const ZUSATZ = /^(?:mindestens|höchstens|maximal|minimal|etwa|ungefähr|mehr|weniger|immer|jeweils)$/i;
// Eine Zahl, die nicht Teil eines Kürzels wie „7FF“ ist, mit dem, was dahinter steht
const ZAHL = /(?<![\p{L}\d])(\d+(?:[.,]\d+)*)(?:(\s*)(°C|[%°Ω]|\p{L}+[²³]?(?:\/[sh](?!\p{L}))?))?(?![\p{L}\d])/gu;

const glatt = (text) => String(text || '').replace(/[₀-₉]/g, (x) => String(x.charCodeAt(0) - 0x2080)).replace(/\p{L}+/gu, (w) => WORT[w.toLowerCase()] || EINHEIT[w.toLowerCase()] || w);
const alsZahl = (z) => Number(/^\d{1,3}(?:\.\d{3})+$/.test(z) ? z.replace(/\./g, '') : z.replace(',', '.'));
function werte(text) {
  const out = [];
  for (const [, z, abstand, e = ''] of glatt(text).matchAll(ZAHL)) {
    if (e && !abstand && !EINHEITEN.test(e) && !Object.hasOwn(EINHEIT_KLEIN, e)) continue; // Kürzel wie „7FF“
    const [faktor, einheit] = UMRECHNEN[e] || [1, e];
    out.push({ zahl: alsZahl(z) * faktor, einheit });
  }
  return out;
}
const kompakt = (text) => glatt(text).toLowerCase().replace(/²/g, '2').replace(/<=/g, '≤').replace(/\*/g, '·').replace(/[\s_]|\.$/g, '');

const ohneKlammer = (text) => text.replace(/\([^)]*\)/g, ' '); // Zusätze

// Besteht die Antwort der Karte nur aus Werten oder Kürzeln? Wörter aus der Frage zählen nicht.
export function istWertKarte(it) {
  const a = String(it.a || '').trim();
  if (it.type !== 'card' || !a || a.length > 70 || (it.stichworte && it.stichworte.length)) return false;
  if (!schluesselwoerter(a).length) return true;
  const kern = ohneKlammer(a);
  if (werte(kern).length !== 1) return false; // mehrere Werte oder Aussagen: übliche Bewertung
  return schluesselwoerter(glatt(kern).replace(ZAHL, (m, z, _, e) => (e && !EINHEITEN.test(e) ? ` ${e} ` : ' '))).every((w) => ZUSATZ.test(w) || kommtVor(w, it.q));
}

const gleich = (soll, ist) => {
  let e = ist.einheit;
  if (e.toLowerCase() === soll.einheit.toLowerCase() && e === e.toLowerCase()) e = soll.einheit; // „50 v“
  const einheit = EINHEITEN.test(soll.einheit) ? soll.einheit : '';
  if (!EINHEITEN.test(e) || !einheit) return soll.zahl === ist.zahl;
  return pruefe(`${String(ist.zahl).replace('.', ',')} ${e}`, { wert: soll.zahl, einheit, toleranz: 0 }).ok;
};

// true: Wert stimmt, false: falscher Wert, null: nicht entscheidbar, dann gilt die übliche Bewertung
export function wertVergleich(antwort, it) {
  if (kompakt(antwort) === kompakt(it.a)) return true;
  if (/[=≤≥·]/.test(it.a)) return null; // Formeln lassen sich umstellen
  const frage = werte(it.q);
  const soll = werte(ohneKlammer(it.a)).filter((s) => !frage.some((f) => gleich(s, f)));
  const ist = werte(antwort);
  const erlaubt = [...werte(it.a), ...frage];
  // Jeder Wert muss da sein, in dieser Reihenfolge, und kein anderer daneben („6 oder 60 dB“)
  let ab = 0;
  const findet = (s) => {
    const i = ist.findIndex((x, k) => k >= ab && gleich(s, x));
    ab = i + 1;
    return i >= 0;
  };
  if (soll.length) return soll.every(findet) && ist.every((x) => erlaubt.some((s) => gleich(s, x)));
  const da = (glatt(antwort).match(/[\p{L}\d]+/gu) || []).map((w) => w.toLowerCase());
  if (da.includes(kompakt(it.a))) return true;
  return /\d/.test(it.a) ? false : null;
}

// Bewertung im Format von bewerteLokal, oder null, wenn die übliche Bewertung dran ist
export function wertNote(antwort, it) {
  const ok = istWertKarte(it) ? wertVergleich(antwort, it) : null;
  return ok === null ? null : { punkte: ok ? 10 : 0, begruendung: ok ? 'Der Wert stimmt.' : 'Der Wert stimmt nicht.', fehlt: [], ursache: null };
}
