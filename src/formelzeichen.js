// Echte Formelzeichen in der Anzeige: · statt *, ÷ statt „ / “, ² statt ^2, √ statt sqrt, ≤ ≥ ≠ ±.
// Nur für die Anzeige. Gespeicherte Aufgaben, Antwortvergleich und Links bleiben unverändert.
// Ein einzeln stehendes l (Länge, l1, l2) wird zu ℓ, damit man es vom großen I (Strom) unterscheiden kann.
// „5 l“ (Liter nach einer Zahl) bleibt.
// Einheiten wie m/s, km/h oder 1/R (ohne Leerzeichen) bleiben, wie sie sind.
const HOCH = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻' };

function teil(t, geteilt) {
  return t
    .replace(/([\w)\]²³.,%])\s*\*\s*(?=[\w(√π])/g, '$1 · ')
    .replace(/(\S) \/ (?=\S)/g, geteilt ? '$1 ÷ ' : '$1 / ')
    .replace(/(\d) x (?=\d)/g, '$1 × ')
    .replace(/\^(?:\(([-−]?\d{1,2})\)|([-−]?\d{1,2})(?![\d(.,]))/g, (_, a, b) => [...(a || b)].map((c) => HOCH[c] || c).join(''))
    .replace(/\bsqrt\s*\(/gi, '√(')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/!=/g, '≠')
    .replace(/\+\/?-(?=\s?\d)/g, '±');
}

const KLEIN_L = /(?<![\p{L}\p{N}_.,'’\-]|\d\s)l(?=[\d₀-₉]?(?![\p{L}\p{N}_'’\-]))/gu;

function laenge(t) {
  return t.includes('l') ? t.replace(KLEIN_L, 'ℓ') : t;
}

export function fz(text, geteilt = true) {
  if (text === null || text === undefined) return text;
  const s = String(text);
  if (!/[*/^<>!+]|sqrt| x /i.test(s)) return /https?:/.test(s) ? s : laenge(s);
  // Links nicht anfassen
  return s
    .split(/(https?:\/\/[^\s<>"]+)/g)
    .map((t, i) => (i % 2 ? t : laenge(teil(t, geteilt))))
    .join('');
}

// Für Text neben gesetzten Formeln (views/Formel.jsx): Brüche sind dort schon echte Brüche,
// ein übriges „ / “ heißt „oder“ („Spot / Flood“) und bleibt.
export const fzText = (text) => fz(text, false);
