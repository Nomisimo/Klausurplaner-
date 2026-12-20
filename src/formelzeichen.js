// Echte Formelzeichen in der Anzeige: · statt *, ÷ statt „ / “, ² statt ^2, √ statt sqrt, ≤ ≥ ≠ ±.
// Nur für die Anzeige. Gespeicherte Aufgaben, Antwortvergleich und Links bleiben unverändert.
// Einheiten wie m/s, km/h oder 1/R (ohne Leerzeichen) bleiben, wie sie sind.
const HOCH = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻' };

function teil(t) {
  return t
    .replace(/([\w)\]²³.,%])\s*\*\s*(?=[\w(√π])/g, '$1 · ')
    .replace(/(\S) \/ (?=\S)/g, '$1 ÷ ')
    .replace(/(\d) x (?=\d)/g, '$1 × ')
    .replace(/\^(?:\(([-−]?\d{1,2})\)|([-−]?\d{1,2})(?![\d(.,]))/g, (_, a, b) => [...(a || b)].map((c) => HOCH[c] || c).join(''))
    .replace(/\bsqrt\s*\(/gi, '√(')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/!=/g, '≠')
    .replace(/\+\/?-(?=\s?\d)/g, '±');
}

export function fz(text) {
  if (text === null || text === undefined) return text;
  const s = String(text);
  if (!/[*/^<>!+]|sqrt| x /i.test(s)) return s;
  // Links nicht anfassen
  return s
    .split(/(https?:\/\/[^\s<>"]+)/g)
    .map((t, i) => (i % 2 ? t : teil(t)))
    .join('');
}
