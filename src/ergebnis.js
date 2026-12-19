// Ergebnis von Rechenaufgaben: aus der Lösung lesen und eine Eingabe prüfen.
// Eine Aufgabe kann es auch ausdrücklich angeben: ergebnis: { wert, einheit, toleranz, groesse }.

const PREFIX = { G: 1e9, M: 1e6, k: 1e3, h: 1e2, c: 1e-2, m: 1e-3, µ: 1e-6, u: 1e-6, n: 1e-9 };
// Einheiten, die mit einem Präfix-Buchstaben beginnen, aber keinen haben
const PLAIN = new Set(['m', 'mm²', 'm²', 'min', 'cd', 'kg', 'h', 'cm']);
const ALIAS = { Ohm: 'Ω', ohm: 'Ω', Euro: '€', EUR: '€', Grad: '°', 'bit/s': 'bit/s', bps: 'bit/s' };

// "1.000", "2 304 000", "4,35", "8,575", "1,5e3", "-9" → Zahl (deutsche Schreibweise zuerst).
// alt: die andere Lesart bei „1.234“ (Punkt als Dezimalzeichen), sonst NaN.
export function parseZahl(s, alt = false) {
  let t = String(s || '').trim().replace(/[\u00a0\u202f ]/g, '').replace('−', '-');
  if (!t) return NaN;
  const dots = (t.match(/\./g) || []).length;
  const commas = (t.match(/,/g) || []).length;
  if (dots && commas) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (commas > 1) t = t.replace(/,/g, '');
  else if (commas === 1) t = t.replace(',', '.');
  else if (dots > 1) t = t.replace(/\./g, '');
  else if (dots === 1 && /^[-+]?\d{1,3}\.\d{3}$/.test(t)) t = alt ? t : t.replace('.', '');
  else if (alt) return NaN;
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? Number(t) : NaN;
}

const ZAHL = String.raw`[-+−]?\d[\d.\u00a0\u202f ]*(?:,\d+)?(?:\.\d+)?`;
const EINHEIT = String.raw`(?:[a-zA-ZΩ°%€µ²³/·]+(?:\/[a-zA-Z]+)?)`;

function splitEinheit(s) {
  const m = String(s || '').trim().match(new RegExp(`^(${ZAHL})\\s*(${EINHEIT})?`));
  if (!m) return null;
  const roh = m[1].replace(/[\s\u00a0\u202f]+$/, '');
  const wert = parseZahl(roh);
  if (Number.isNaN(wert)) return null;
  const alt = parseZahl(roh, true);
  return { wert, alt: Number.isNaN(alt) ? wert : alt, einheit: (m[2] || '').replace(/[.·]+$/, '') };
}

// Einheit in Grundeinheit und Faktor zerlegen: "kW" → ["W", 1000], "ms" → ["s", 0.001]
export function basis(einheit) {
  const e = ALIAS[einheit] || einheit || '';
  if (!e || PLAIN.has(e) || e.length === 1) return [e, 1];
  const p = PREFIX[e[0]];
  return p ? [e.slice(1), p] : [e, 1];
}

// Lösungstext → { wert, einheit, groesse } oder null.
// Nimmt den letzten Satz mit „=“, „≈“, „→“ oder „:“, dort den letzten Wert nach so einem Zeichen.
export function ergebnisAus(it) {
  if (!it) return null;
  if (it.ergebnis && Number.isFinite(Number(it.ergebnis.wert))) {
    return { wert: Number(it.ergebnis.wert), einheit: it.ergebnis.einheit || '', toleranz: it.ergebnis.toleranz, groesse: it.ergebnis.groesse || '' };
  }
  if (!it.calc || it.type === 'open' || it.type === 'mc') return null;
  const text = String(it.a || '').replace(/\([^)]*\)/g, '');
  const saetze = text.split(/\.\s+(?=[A-ZÄÖÜ])|\.$/).filter((s) => /[=≈→:]/.test(s));
  for (const satz of saetze.reverse()) {
    const teile = satz.split(/[=≈→:]/);
    for (let i = teile.length - 1; i >= 1; i--) {
      const r = splitEinheit(teile[i]);
      if (r) {
        const g = satz.match(/^\s*([A-Za-zΔλ][A-Za-z_₀-₉]{0,4})\s*[=≤]/);
        return { ...r, groesse: g ? g[1] : '' };
      }
    }
  }
  const r = splitEinheit(text);
  return r ? { ...r, groesse: '' } : null;
}

// Eingabe prüfen. Ohne Einheit gilt die erwartete. Toleranz relativ, Standard 2 %
// (Rundung in der Lösung), mindestens eine halbe Einheit der letzten angegebenen Stelle.
export function pruefe(eingabe, erg) {
  const e = splitEinheit(String(eingabe || '').replace(/^\s*[A-Za-zΔλ_₀-₉]{1,5}\s*[=≈]\s*/, ''));
  if (!e) return { ok: false, leer: !String(eingabe || '').trim(), hinweis: 'Keine Zahl erkannt.' };
  const [bErw, fErw] = basis(erg.einheit);
  let f = 1;
  if (e.einheit) {
    const [bEin, fEin] = basis(e.einheit);
    if (bEin !== bErw && (ALIAS[e.einheit] || e.einheit) !== (ALIAS[erg.einheit] || erg.einheit)) {
      return { ok: false, hinweis: `Einheit passt nicht: erwartet ${erg.einheit || 'ohne Einheit'}.` };
    }
    f = fEin / fErw;
  }
  const wert = e.wert * f;
  const tol = Math.max(Math.abs(erg.wert) * (erg.toleranz ?? 0.02), 1e-9);
  // Gerundet eingegeben (mindestens zwei geltende Ziffern): erwarteten Wert genauso runden
  const gerundet = (v) => {
    const sig = v.toPrecision(15).replace(/^-?0\.0*|\.|e.*$/g, '').replace(/0+$/, '').length;
    if (sig < 2) return false;
    const stellen = Math.max(0, -Math.floor(Math.log10(Math.abs(v))) + sig - 1);
    const k = 10 ** stellen;
    return Math.abs(Math.round(erg.wert * k) / k - v) < 1e-9 * Math.max(1, Math.abs(v));
  };
  const passt = (v) => Math.abs(v - erg.wert) <= tol || gerundet(v);
  const ok = passt(wert) || passt(e.alt * f);
  return { ok, hinweis: ok ? '' : Math.abs(wert * 1000 - erg.wert) <= tol || Math.abs(wert / 1000 - erg.wert) <= tol ? 'Faktor 1000 daneben: Einheit oder Komma prüfen.' : '' };
}

export function zeigeErgebnis(erg) {
  return `${String(Math.round(erg.wert * 1000) / 1000).replace('.', ',')}${erg.einheit ? ' ' + erg.einheit : ''}`;
}
