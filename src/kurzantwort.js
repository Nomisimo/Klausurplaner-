// Kurze Lösungen („6 dB“, „Parallelschaltung“, „Besichtigen, Erproben, Messen“) genau prüfen, ohne Sprachmodell.
// Ein Satz-Modell misst nur Ähnlichkeit: „Reihenschaltung“ und „Parallelschaltung“ oder „6 dB“ und „60 dB“ sind
// sich für das Modell sehr nah. Deshalb zählen hier die Zahlen und Fachwörter selbst.
import { lueckeRichtig, norm, kommtVor } from './luecken.js';
import { pruefe } from './ergebnis.js';

const MAX_WOERTER = 4;
const MAX_ZEICHEN = 70;
const FUELL = new Set('der die das den dem des ein eine einen einem einer eines er sie es sich und oder sowie mit von vom bei beim bis ab um auf aus an am in im ins je pro zu zum zur ist sind wird werden wurde muss darf kann soll mindestens hoechstens maximal minimal immer etwa circa ca ungefaehr rund ueber unter nach vor durch fuer als auch nur pro jeweils'.split(' '));
const ZAHLWORT = { null: 0, eins: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12 };
const EINHEIT = { h: 'h', std: 'h', stunde: 'h', stunden: 'h', min: 'min', minute: 'min', minuten: 'min', s: 's', sek: 's', sekunde: 's', sekunden: 's', lx: 'lx', lux: 'lx', '%': '%', prozent: '%', jahr: 'a', jahre: 'a', jahren: 'a', meter: 'm', ampere: 'A', volt: 'V', watt: 'W', ohm: 'Ω', tag: 'd', tage: 'd', tagen: 'd' };
// „4 Punkte: …“ oder „(2 P)“ ist die Verteilung der Punkte, keine Zahl der Lösung
const PUNKTE = /\(?\b\d+(?:[.,]\d+)?\s*(?:P|Pkt|Punkte?)\b\.?\)?/g;

const einheitVon = (e) => EINHEIT[e] || EINHEIT[e.toLowerCase()] || e;

const tief = (text) => String(text || '').replace(/[₀-₉]/g, (x) => String(x.charCodeAt(0) - 0x2080)); // R₃ → R3
const KUERZEL = /^(?:[kmµMG]?(?:A|V|W|Ω|Hz|N|m|g|s|B|Pa)|cm|VA|kVA|dB|lx|lm|cd|K|a|d|mm²|cm²|m²|h|min|%|°|°C)$/;
const istWert = (w) => {
  const m = /^\d+(?:[.,]\d+)*(\p{L}+)$/u.exec(w);
  return !!m && (KUERZEL.test(m[1]) || !!EINHEIT[m[1].toLowerCase()]);
};
// Zahl mit Einheit oder dem Wort dahinter. Kein Teil einer Kennung wie „IP65“ oder „7FF“, siehe unten.
const WERT = /(?<![\p{L}\d])(\d+(?:[.,]\d+)*)(?:\s*([%°²³Ω]|°C|\p{L}+[²³]?(?:\([A-Z]\))?))?(?![\p{L}\d])/gu;

// Alle Zahlen eines Texts mit der Einheit dahinter: „ab 1,20 m“ → [{ wert: 1.2, einheit: 'm' }]
export function zahlen(text) {
  const out = [];
  const t = tief(text)
    .replace(PUNKTE, ' ')
    .replace(/\p{L}+/gu, (w) => (Object.hasOwn(ZAHLWORT, norm(w)) ? String(ZAHLWORT[norm(w)]) : w))
    .replace(/[\p{L}\d]+/gu, (w) => (/\d/.test(w) && /\p{L}/u.test(w) && !istWert(w) ? ' ' : w));
  for (const m of t.matchAll(WERT)) {
    const z = /^\d{1,3}(?:\.\d{3})+$/.test(m[1]) ? m[1].replace(/\./g, '') : m[1].replace(',', '.');
    if (Number.isFinite(Number(z))) out.push({ wert: Number(z), einheit: einheitVon(m[2] || '') });
  }
  return out;
}

const gleich = (soll, ist) => {
  // „48 v“ klein geschrieben meint 48 V
  if (ist.einheit && ist.einheit === ist.einheit.toLowerCase() && soll.einheit.toLowerCase() === ist.einheit) return soll.wert === ist.wert;
  if (soll.wert === ist.wert && (soll.einheit === ist.einheit || !ist.einheit || !soll.einheit)) return true;
  // Nur bei bekannten Einheiten ist eine andere Einheit ein Fehler („6 mA“ statt „6 A“), sonst ist es ein Wort dahinter
  if (!KUERZEL.test(soll.einheit) || !KUERZEL.test(ist.einheit)) return soll.wert === ist.wert;
  return pruefe(`${String(ist.wert).replace('.', ',')} ${ist.einheit}`, { wert: soll.wert, einheit: soll.einheit, toleranz: 0 }).ok;
};

// Zahlen der Lösung, die nicht schon in der Frage stehen, und welche davon in der Antwort fehlen
export function zahlenCheck(antwort, loesung, frage = '') {
  const inFrage = zahlen(frage);
  const soll = zahlen(loesung).filter((z) => !inFrage.some((f) => f.wert === z.wert));
  const ist = zahlen(antwort);
  return { soll, fehlend: soll.filter((z) => !ist.some((x) => gleich(z, x))) };
}

// Bezeichnungen aus Buchstaben und Ziffern („IP65“, „L1“, „7FF“) und einzelne Großbuchstaben („Typ A“, „Schutzklasse I“).
// Die müssen genau stimmen.
const kennungen = (text) =>
  (tief(text).replace(PUNKTE, ' ').match(/[\p{L}\d]+/gu) || []).filter((w) => /^\p{Lu}$/u.test(w) || (/\d/.test(w) && /\p{L}/u.test(w) && !istWert(w)));

// Wörter, auf die es ankommt: ohne Füllwörter, Werte, Kennungen und das, was schon in der Frage steht
const kernwoerter = (text, frage) =>
  [...new Set(tief(text).replace(PUNKTE, ' ').replace(WERT, ' ').match(/[\p{L}][\p{L}\d-]*/gu) || [])].filter((w) => norm(w).length >= 2 && !/\d/.test(w) && !FUELL.has(norm(w)) && !Object.hasOwn(ZAHLWORT, norm(w)) && !kommtVor(w, frage));

// Gleiches Wort: Tippfehler, Beugung und der Anfang eines zusammengesetzten Worts („parallel“) zählen
function wortDa(wort, antwort) {
  const w = norm(wort);
  return (String(antwort || '').match(/[\p{L}][\p{L}\d-]*/gu) || []).some((x) => {
    const e = norm(x);
    if (e === w || lueckeRichtig(x, wort)) return true;
    return Math.min(e.length, w.length) >= 4 && (e.startsWith(w) || w.startsWith(e));
  });
}

// Lösung in ihre Punkte zerlegt: „Besichtigen, Erproben, Messen“ sind drei. null, wenn sie nicht kurz und eindeutig ist
// (Formel, mehrere Werte, ganzer Satz). Was in Klammern steht, ist Zusatz und wird nicht verlangt.
function punkteDer(it) {
  const a = String(it.a || '').trim();
  if (!a || a.length > MAX_ZEICHEN || /[=≤≥→·{}:;]|[.!?]\s|,\s(?:der|die|das|er|sie|es|den|dem|mit|und)\s/.test(a)) return null;
  // Kommas in Klammern trennen nicht
  const teile = a
    .replace(/\([^)]*\)/g, (k) => k.replace(/,/g, ' ').replace(/\s(?:und|sowie)\s/g, ' '))
    .split(/,\s+|\s+(?:und|sowie)\s+/)
    .map((x) => [x.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' '), (x.match(/\(([^)]*)\)/) || [])[1] || ''])
    .map(([t, zusatz]) => ({ text: t.trim().replace(/\s?\.$/, ''), zusatz: kernwoerter(zusatz, it.q), zahlen: zahlenCheck('', t, it.q).soll, kennungen: kennungen(t).filter((k) => !kennungen(it.q).includes(k)), woerter: kernwoerter(t, it.q) }))
    .filter((t) => t.zahlen.length || t.kennungen.length || t.woerter.length);
  const summe = (k) => teile.reduce((n, t) => n + t[k].length, 0);
  if (!teile.length || summe('zahlen') > 1 || summe('woerter') > MAX_WOERTER) return null;
  // Ein Teil ohne Wert mit mehr als zwei Wörtern ist schon eine Aussage, da kommt es auf die Reihenfolge an
  if (teile.some((t) => !t.zahlen.length && t.woerter.length > 2)) return null;
  return teile;
}

const VERNEINT = /\b(?:nicht|kein|keine|keinen|keiner|keinem|ohne)\b/i;

// Kurze Lösung → { punkte, sicher, fehlend } oder null, wenn die Lösung nicht kurz ist.
// sicher: Das Urteil steht fest. Sonst kann ein Sprachmodell noch ein Synonym erkennen.
export function kurzUrteil(antwort, it) {
  const text = String(antwort || '');
  if (norm(text) && norm(text) === norm(it.a) && !/\d/.test(String(it.a))) return { punkte: 10, sicher: true, fehlend: [] };
  const teile = punkteDer(it);
  if (!teile) return null;
  const fehlend = [];
  let wertFalsch = false;
  const da = (tief(text).match(/[\p{L}\d]+/gu) || []).map((k) => k.toUpperCase());
  for (const t of teile) {
    const wert = !zahlenCheck(text, t.text, it.q).fehlend.length;
    const kennung = t.kennungen.every((k) => da.includes(k.toUpperCase()));
    // „Unternehmer (Arbeitgeber)“: Das eine Wort in der Klammer geht auch.
    // Bei einem Wert zählt der Wert, „Absturzhöhe“ dahinter muss niemand abschreiben
    if (!wert || !kennung || (!t.zahlen.length && !t.woerter.every((w) => wortDa(w, text)) && !(t.zusatz.length === 1 && wortDa(t.zusatz[0], text)))) fehlend.push(t.text);
    if (!wert || !kennung) wertFalsch = true;
  }
  const anteil = (teile.length - fehlend.length) / teile.length;
  // Verneint oder zwei Antworten zur Wahl gestellt („… oder …“): nicht einfach als richtig zählen
  const unklar = (VERNEINT.test(text) && !VERNEINT.test(it.a)) || (/\boder\b/i.test(text) && !/\boder\b/i.test(it.a));
  if (unklar) return { punkte: Math.min(4, Math.round(anteil * 10)), sicher: true, fehlend: fehlend.length ? fehlend : ['eine eindeutige Antwort'] };
  return { punkte: wertFalsch ? Math.min(4, Math.round(anteil * 10)) : Math.round(anteil * 10), sicher: anteil === 1 || wertFalsch, fehlend };
}

// Lässt sich eine Auswahlfrage mit dieser Lösung frei beantworten und gerecht bewerten? „Er halbiert sich“ kann man
// auf viele Arten sagen, dort bleibt es bei der Auswahl. Werte, Namen und Fachwörter gehen.
export function freiPruefbar(it) {
  const a = String(it.a || '').trim();
  if (a.length > MAX_ZEICHEN) return true; // ganze Aussagen wie bei offenen Fragen
  const teile = punkteDer(it);
  return !!teile && !/\(/.test(a) && teile.every((t) => t.zahlen.length || t.kennungen.length || t.woerter.every((w) => /^\p{Lu}/u.test(w)));
}
