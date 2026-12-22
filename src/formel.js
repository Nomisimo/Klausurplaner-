// Liest Formeln aus normalem Aufgabentext („I = P / (U · cos φ)“, „1/R = 1/R1 + 1/R2“) und macht
// daraus LaTeX für KaTeX: echte Brüche, tiefgestellte Indizes, Wurzeln, Potenzen.
// Der gespeicherte Text bleibt, wie er ist. Was keine sichere Formel ist, bleibt Text (mit fz()).
//
//   zerlege(text)      → [{ art: 'text', text } | { art: 'formel', teile: [tex, …], roh }]
//                        teile: an jedem =, ≈, ≤ … getrennt, damit die Zeile davor umbrechen kann
//   formelZeilen(text) → [{ label, segmente }]   eine Formel je Zeile, für die Formelkarte
//   zeichenListe(text) → [{ tex, text }]         Legende: Zeichen und Bedeutung
import { fz } from './formelzeichen.js';

const EINHEIT_LISTE =
  'm ?/ ?\\( ?Ω ?· ?mm² ?\\)|Ω ?· ?mm² ?/ ?m|mΩ|kΩ|MΩ|Ω|mV|kV|V²|V|mAh|Ah|As|mA|kA|A|mW|kW|MW|W|kWh|MWh|Wh|kVA|VA|kvar|var|GHz|MHz|kHz|Hz|dB\\(A\\)|dB\\(C\\)|dBu|dBV|dBm|dBFS|dBi|dB|µF|nF|pF|mF|' +
  'mm²|cm²|dm²|km²|m²|mm³|cm³|dm³|m³|µm|nm|mm|cm|dm|km|m|kNm|Nm|daN|kN|MN|N|kg|mg|g|t|ms|µs|min|s²|s|h|lx|fc|LE|(?:Mrd\\.|Mio\\.)(?: ?€)?|Bilder|lm|cd|K|J|kJ|bar|mbar|Pa|kPa|MPa|' +
  '[kMGT]?bit|[kMGT]?Bit|[kMGT]iB|[kMGT]?B|Byte|Bytes|Pixel|px|€|%|°C|°|l|L|Mired|Tage?|Jahre?|Wochen|Monate?|Std\\.?|Personen|Stück';
const E1 = `(?:${EINHEIT_LISTE})`;
const EINHEIT = new RegExp(`(?:${E1})(?:(?:·|/)(?:\\((?:${E1})(?:·(?:${E1}))*\\)|${E1}|1000|100 km))*(?:⁻¹)?(?![\\p{L}\\p{N}_])`, 'uy');
const PRO_EINHEIT = /1\/(?:min|s|h)(?![\p{L}\p{Nd}_])/uy;

const ZAHL = /(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)|\d{1,3}(?:\.\d{3})+(?!\d)|\d+)(?:,\d+|\.\d+(?![.\d]))?/y;
const LITERAL = /(?:230\/400|400\/230|\d+(?:,\d+)?:\d+(?:,\d+)?)(?![\d:])/y; // 16:9, 1,5:1, 230/400 V
const FUNKTION = /(?:arccos|arcsin|arctan|cos|sin|tan|cot|log|lg|ln)(?:⁻¹)?(?![\p{L}_])/uy;
const TIEF = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₙ': 'n', 'ₘ': 'm', 'ₓ': 'x', 'ₐ': 'a', 'ₑ': 'e', 'ᵢ': 'i', 'ₖ': 'k', 'ₛ': 's', 'ₜ': 't', 'ₗ': 'l', 'ₚ': 'p' };
const HOCH = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', 'ⁿ': 'n', 'ˣ': 'x' };
const HOCH_RE = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿˣ]+/y;
const T = Object.keys(TIEF).join('');
// Formelzeichen: ein Buchstabe (auch Δ davor), dazu Index: F_G, R₁, R1, I_Δn, ΔU
const ZEICHEN = new RegExp(`(Δ?[A-Za-zα-ωϕµΔΣΦΩΘΛΨÛÎûî]|Mired|IM)(?:_\\{([^{}]{1,20})\\}|_([\\p{L}\\p{Nd}]+(?:,[\\p{L}\\p{Nd}]+)?)|([${T}]+)|(\\d)(?![\\d,.]\\d|\\d))?(?![\\p{L}\\p{Nd}_${T}'’]|-\\p{L})`, 'uy');
// Index ohne Unterstrich geschrieben, wie in vielen Lernzetteln: IN, IZ, RG, FG, UB, Ir. Nur die üblichen Paare.
const PAAR = new RegExp(
  '(?:(I)(Δn|[GNZBKASnzbkar])|(R)([GKVALBESiv]|St)|(U)([GBLFKNVRabqv0])|(F)([GSRABHZKNxyzg]|res)|(P)([VWNvw])|(M)([SLRb])|(Z)([SLIsi])|(f)([suog])|(L)([Kp])|(E)([mv])|' +
    '([IURPFMZLEQSfslmnv])(ges|max|min|eff|ab|zu|auf|mech|el|Zug|Last|Seil|Strang|Netz|Lampe))((?:,max|,min)|\\d)?(?![\\p{L}\\p{N}_\'’]|-\\p{L})',
  'uy',
);
const WORT = /\p{L}[\p{L}\p{Nd}]*(?:-[\p{L}\p{Nd}]+)*/uy;
const REL = { '=': '=', '≈': '\\approx', '≤': '\\le', '≥': '\\ge', '<': '<', '>': '>', '≠': '\\ne', '≙': '\\mathrel{\\hat=}' };

const GRIECHISCH = {
  α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', ε: '\\varepsilon', ζ: '\\zeta', η: '\\eta', θ: '\\vartheta', ϑ: '\\vartheta', κ: '\\kappa', λ: '\\lambda', µ: '\\mu', μ: '\\mu', ν: '\\nu', π: '\\pi',
  ρ: '\\varrho', σ: '\\sigma', τ: '\\tau', φ: '\\varphi', ϕ: '\\varphi', χ: '\\chi', ψ: '\\psi', ω: '\\omega', Δ: '\\Delta ', Σ: '\\Sigma', Φ: '\\Phi', Ω: '\\Omega', Θ: '\\Theta', Λ: '\\Lambda', Ψ: '\\Psi',
  û: '\\hat u', Û: '\\hat U', î: '\\hat\\imath', Î: '\\hat I', l: '\\ell',
};

// Umbruch vor dem Rechenzeichen, nicht danach
const umbruch = (z) => `\\allowbreak ${z}\\nobreak `;
const textTex = (s) => `\\text{${String(s).replace(/[\\{}$&#^~]/g, '').replace(/([_%])/g, '\\$1')}}`;
const zahlTex = (s) => s.replace(/,/g, '{,}').replace(/[ \u00a0\u202f]/g, '\\,').replace(/:/g, '{:}').replace(/\//g, '/');
const hochTex = (s) => [...s].map((c) => HOCH[c]).join('');

function einheitTex(s) {
  if (s === '°') return '^{\\circ}';
  const t = s
    .replace(/ ?([/·]) ?/g, '$1')
    .replace(/%/g, '\\%')
    .replace(/°/g, '{}^{\\circ}')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/⁻¹/g, '^{-1}')
    .replace(/Ω/g, '\\Omega ')
    .replace(/µ/g, '\\text{µ}')
    .replace(/€/g, '\\text{€}')
    .replace(/ /g, '\\,')
    .replace(/·/g, '{\\cdot}');
  return `\\,\\mathrm{${t.replace(/ü/g, '\\text{ü}')}}`;
}

function zeichenTex(basis, index) {
  const d = basis.length > 1 && basis[0] === 'Δ' ? '\\Delta ' : '';
  const b = d ? basis.slice(1) : basis;
  const kern = d + (b.length > 1 ? `\\mathrm{${b}}` : GRIECHISCH[b] || b);
  if (!index) return kern;
  const griech = [...index].some((c) => GRIECHISCH[c] && c !== 'l');
  const i = /^[xyik]$/.test(index) ? index : griech ? [...index].map((c) => (c !== 'l' && GRIECHISCH[c]) || `\\mathrm{${c}}`).join('') : /^[A-Za-z0-9,]+$/.test(index) ? `\\mathrm{${index.replace(/,/g, '{,}')}}` : textTex(index);
  return `${kern}_{${i}}`;
}

// Rekursiver Abstieg über den Text. Jede Funktion gibt einen Knoten zurück oder null und setzt dann p zurück.
// Knoten: { tex, bruch, klammer (Inhalt ohne Klammern), wort, zahl }
class Leser {
  constructor(s, ganz) {
    this.s = s;
    this.p = 0;
    this.start = 0;
    this.ganz = ganz; // ganze Zeile ist eine Formel: auch mehrere Wörter als eine Größe („Bit je Pixel“)
    this.reset();
  }
  reset() {
    this.m = { rel: 0, mal: 0, plus: 0, bruch: 0, symbol: 0, index: 0, hoch: 0, fkt: 0, wort: 0, eng: 0, einheit: 0, zahl: 0 };
  }
  re(r) {
    r.lastIndex = this.p;
    const m = r.exec(this.s);
    if (m) this.p = r.lastIndex;
    return m;
  }
  ws() {
    const a = this.p;
    while (this.s[this.p] === ' ' || this.s[this.p] === '\u00a0') this.p++;
    return this.p - a;
  }
  versuch(f) {
    const p = this.p;
    const m = { ...this.m };
    const r = f();
    if (!r) {
      this.p = p;
      this.m = m;
    }
    return r;
  }

  hochzahl(tief) {
    const h = this.re(HOCH_RE);
    if (h) return hochTex(h[0]);
    if (this.s[this.p] !== '^') return null;
    return this.versuch(() => {
      this.p++;
      if (this.s[this.p] === '(') {
        const k = this.klammer(tief + 1);
        return k && k.klammer;
      }
      const v = this.re(/[-−]?(?:\d+(?:,\d+)?|\p{L}+)/uy);
      return v && (/\p{L}{2}/u.test(v[0]) ? textTex(v[0]) : zahlTex(v[0].replace('−', '-')));
    });
  }

  klammer(tief) {
    return this.versuch(() => {
      if (this.s[this.p] !== '(') return null;
      this.p++;
      this.ws();
      const e = this.summe(tief);
      if (!e) return null;
      this.ws();
      if (this.s[this.p] !== ')') return null;
      this.p++;
      const [l, r] = e.bruch ? ['\\left(', '\\right)'] : ['(', ')'];
      return { tex: `${l}${e.tex}${r}`, bruch: e.bruch, klammer: e.tex };
    });
  }

  einheit() {
    return this.versuch(() => {
      const n = this.ws();
      if (n > 1) return null;
      const u = this.re(EINHEIT) || this.re(PRO_EINHEIT);
      if (!u) return null;
      this.m.einheit++;
      return u[0].startsWith('1/') ? `\\,\\tfrac{1}{\\mathrm{${u[0].slice(2)}}}` : einheitTex(u[0]);
    });
  }

  mitPotenz(k, tief) {
    const h = this.hochzahl(tief);
    if (!h) return k;
    this.m.hoch++;
    return { ...k, tex: `${/_\{|\\hat|^\\(?:Delta)/.test(k.tex) || k.klammer ? k.tex : `{${k.tex}}`}^{${h}}`, klammer: null, zahl: false };
  }

  faktor(tief) {
    const s = this.s;
    const c = s[this.p];
    if (c === undefined) return null;
    if (c === '(') {
      const k = this.klammer(tief);
      if (!k) return null;
      const h = this.mitPotenz(k, tief);
      const u = this.versuch(() => this.einheit());
      return u ? { ...h, tex: h.tex + u, klammer: null } : h;
    }
    if (c === '√' || /^sqrt\s*\(/i.test(s.slice(this.p, this.p + 6))) {
      return this.versuch(() => {
        this.re(/√|sqrt/iy);
        this.ws();
        this.m.fkt++;
        const k = this.klammer(tief + 1);
        const e = !k && this.re(ZAHL);
        const z = !k && !e && this.zeichen(tief + 1);
        if (!k && !e && !z) return null;
        return { tex: `\\sqrt{${k ? k.klammer : e ? zahlTex(e[0]) : z.tex}}${this.einheit() || ''}`, bruch: k && k.bruch };
      });
    }
    if (c === '…') {
      this.p++;
      return { tex: '\\dots' };
    }
    if (/\d/.test(c)) {
      const lit = this.re(LITERAL);
      const z = lit || this.re(ZAHL);
      if (!z || (/[\p{L}_]/u.test(s[this.p] || '') && !/[πφ√ⁿˣ]/.test(s[this.p]) && !this.versuchEinheit()) || /^\.\d/.test(s.slice(this.p))) return null;
      this.m.zahl++;
      const k = this.mitPotenz({ tex: zahlTex(z[0]), zahl: true }, tief);
      const u = this.einheit();
      if (u) return { ...k, tex: k.tex + u, einheit: true };
      // „4 Außenleiter · 10 A“: Zahl mit Hauptwort, wenn danach weitergerechnet wird
      const w = this.versuch(() => this.re(/ \p{Lu}\p{Ll}{2,}(?= [·/=≈+−] )/uy));
      if (w) return { ...k, tex: k.tex + `\\ ${textTex(w[0].trim())}`, einheit: true };
      // 2π, 2√3, 2(a + b): Malpunkt gespart
      if (/[πφ√(]/.test(s[this.p] || '')) {
        const f = this.faktor(tief);
        if (f) return { tex: k.tex + f.tex, bruch: f.bruch };
      }
      return k;
    }
    const f = this.re(FUNKTION);
    if (f) {
      this.p -= f[0].length;
      return this.versuch(() => {
        this.p += f[0].length;
        const name = '\\' + f[0].replace('⁻¹', '') + (f[0].endsWith('⁻¹') ? '^{-1}' : '');
        const h = this.hochzahl(tief);
        this.ws();
        const arg = this.klammer(tief) || this.faktor(tief);
        if (!arg || arg.wort) return null;
        this.m.fkt++;
        return { tex: `${name}${h ? `^{${h}}` : ''}${arg.klammer ? arg.tex : ' ' + arg.tex}`, bruch: arg.bruch };
      }) || this.versuch(() => {
        // „sin = Gegenkathete / Hypotenuse“
        this.p += f[0].length;
        return /^\s*=/.test(s.slice(this.p)) && { tex: '\\' + f[0] };
      });
    }
    if (this.ganz) {
      const w = this.wortgruppe(tief);
      if (w) return w;
    } else if (this.p > this.start) {
      // „… = Last / (Anzahl Stränge · cos β)“, „= Throw Ratio · Breite“
      const w = this.re(/\p{Lu}\p{L}{2,} \p{Lu}\p{L}{2,}(?=\s?[·/÷+−)=])/uy);
      if (w) {
        this.m.wort++;
        return { tex: textTex(w[0]), wort: true };
      }
    }
    return this.zeichen(tief) || this.wort(tief);
  }

  versuchEinheit() {
    const p = this.p;
    const m = { ...this.m };
    const u = this.einheit();
    this.p = p;
    this.m = m;
    return !!u;
  }

  zeichen(tief) {
    const z = this.re(ZEICHEN) || this.paar();
    if (!z) return null;
    const index = z[2] || z[3] || (z[4] && [...z[4]].map((c) => TIEF[c]).join('')) || z[5];
    this.m.symbol++;
    if (index && !z[5]) this.m.index++;
    const k = this.mitPotenz({ tex: zeichenTex(z[1], index), symbol: true }, tief);
    // Σ F: Summenzeichen gehört zur nächsten Größe
    if (z[1] === 'Σ' && !index) {
      this.ws();
      const f = this.faktor(tief);
      return f && { tex: `\\Sigma\\,${f.tex}`, bruch: f.bruch };
    }
    return k;
  }

  paar() {
    const m = this.re(PAAR);
    if (!m) return null;
    const [basis, index] = m.slice(1, -1).filter(Boolean);
    return [m[0], basis, null, null, null, index + (m[m.length - 1] || '')];
  }

  wort(tief) {
    const w = this.re(WORT);
    if (!w) return null;
    if (/^(?:und|oder|mit|bei|also|sowie|bzw|bis|je|pro|in|an|auf|ist|sind|für|von|aus|der|die|das|dann|wenn)$/i.test(w[0])) {
      this.p -= w[0].length;
      return null;
    }
    this.m.wort++;
    // aufgerundet(P / 200)
    if (this.s[this.p] === '(') {
      const k = this.klammer(tief);
      if (k) return { tex: `${textTex(w[0])}${k.tex}`, bruch: k.bruch };
    }
    return { tex: textTex(w[0]), wort: true };
  }

  // Mehrere Wörter hintereinander sind eine Größe: „P je Außenleiter“, „zul. Gesamtgewicht“
  wortgruppe() {
    return this.versuch(() => {
      const m = this.re(/(?:[\p{L}][\p{L}\p{Nd}\-]*\.?|\d+(?=\s\p{L}{3}))(?:\s(?:[\p{L}][\p{L}\p{Nd}\-]*[²³.]?|%))+/uy);
      if (!m || !/\p{L}{2}/u.test(m[0]) || new RegExp(`^(?:cos|sin|tan|lg|log|ln)\\b`).test(m[0]) || /[_(]/.test(this.s[this.p] || '')) return null;
      this.m.wort++;
      return { tex: textTex(m[0]), wort: true };
    });
  }

  vorzeichen(tief) {
    const v = this.re(/[-−+±](?=\s?[\d\p{L}(√])/uy);
    if (!v) return this.faktor(tief);
    this.ws();
    const f = this.faktor(tief);
    return f && { ...f, tex: ({ '+': '+', '±': '\\pm ' }[v[0]] || '-') + f.tex, klammer: null };
  }

  produkt(tief) {
    const von = this.p;
    const erst = this.vorzeichen(tief);
    if (!erst) return null;
    // Zähler läuft über das ganze Produkt: 2 · l · I / (κ · A). Ab dem zweiten Bruch zählt nur der letzte Faktor.
    let f = [erst];
    let trenner = [];
    const klein = (t) => t.replace(/\\dfrac/g, '\\frac');
    const nenner = (k) => klein(k.klammer || k.tex);
    // Lange Produkte dürfen vor dem Malpunkt umbrechen, kurze („20 · lg(…)“) bleiben zusammen
    const ganzesTex = () => {
      const lang = !tief && this.p - von > 30;
      return f.map((k, i) => (i ? (lang ? umbruch(trenner[i - 1]) : ` ${trenner[i - 1]}\\nobreak `) : '') + k.tex).join('');
    };
    for (;;) {
      const ok = this.versuch(() => {
        const vor = this.ws();
        const c = this.s[this.p];
        const mal = c === '·' || c === '×' || c === '⋅' || (c === '*' && this.s[this.p + 1] !== '*') || (c === 'x' && vor && this.s[this.p + 1] === ' ' && f[f.length - 1].zahl);
        const durch = c === '/' || c === '÷' || (c === ':' && vor && this.s[this.p + 1] === ' ' && f[f.length - 1].einheit && /\d/.test(this.s[this.p + 2] || ''));
        if (!mal && !durch) return false;
        this.p++;
        const nach = this.ws();
        if (durch && c === '/' && !!vor !== !!nach) return false;
        const eng = durch && !vor;
        if (eng) this.m.eng++;
        const letzter = f[f.length - 1];
        if (eng && (letzter.wort || letzter.einheit)) return false;
        const n = this.vorzeichen(tief + (durch ? 1 : 0));
        if (!n || (eng && n.wort)) return false;
        if (mal) {
          this.m.mal++;
          trenner.push(c === '×' || c === 'x' ? '\\times' : '\\cdot');
          f.push(n);
          return true;
        }
        this.m.bruch++;
        const cmd = tief ? '\\frac' : '\\dfrac';
        if (eng || f.some((k) => k.istBruch)) {
          f[f.length - 1] = { tex: `${cmd}{${nenner(letzter)}}{${nenner(n)}}`, bruch: true, istBruch: true };
        } else {
          f = [{ tex: `${cmd}{${f.length === 1 ? nenner(f[0]) : klein(ganzesTex())}}{${nenner(n)}}`, bruch: true, istBruch: true }];
          trenner = [];
        }
        return true;
      });
      if (!ok) break;
    }
    return f.length === 1 ? f[0] : { tex: ganzesTex(), bruch: f.some((k) => k.bruch) };
  }

  summe(tief) {
    const erst = this.produkt(tief);
    if (!erst) return null;
    let tex = erst.tex;
    let bruch = erst.bruch;
    let n = 1;
    for (;;) {
      const ok = this.versuch(() => {
        const vor = this.ws();
        const c = this.s[this.p];
        if (!'+-−±'.includes(c || ' ')) return false;
        this.p++;
        const nach = this.ws();
        if (c === '-' && !(vor && nach)) return false;
        if (vor && !nach && c !== '−') return false;
        const k = this.produkt(tief);
        if (!k) return false;
        this.m.plus++;
        tex += umbruch({ '+': '+', '±': '\\pm' }[c] || '-') + k.tex;
        bruch = bruch || k.bruch;
        n++;
        return true;
      });
      if (!ok) break;
    }
    return n === 1 ? erst : { tex, bruch };
  }

  // Kette aus =, ≈, ≤ …: ['F_2', '= …', '≈ …']
  kette(nurErste) {
    this.start = this.p;
    const erst = this.summe(0);
    if (!erst) return null;
    const teile = [erst.tex];
    const seiten = [erst];
    while (!nurErste) {
      const ok = this.versuch(() => {
        this.ws();
        const r = this.re(/<=|>=|!=|[=≈≤≥<>≠≙]/y);
        if (!r) return false;
        const rel = { '<=': '\\le', '>=': '\\ge', '!=': '\\ne' }[r[0]] || REL[r[0]];
        this.ws();
        const k = this.s[this.p] === '?' ? (this.p++, { tex: '\\text{?}' }) : this.summe(0);
        if (!k) return false;
        teile.push(`${rel}\\nobreak ${k.tex}`);
        seiten.push(k);
        this.m.rel++;
        return true;
      });
      if (!ok) break;
    }
    return { teile, seiten };
  }
}

const NUR_EINHEIT = new RegExp(`^(?:${E1}|m[²³]?)(?: ?[·/=] ?(?:${E1}|m[²³]?))*$`, 'u');

// Ist das Gelesene wirklich eine Formel oder nur Text mit einem Zeichen darin („PE = grün-gelb“, „Licht / Ton“)?
function istFormel(m, k, roh) {
  const rechnet = m.mal + m.bruch + m.plus + m.hoch > 0;
  if (m.rel) {
    if (k.seiten.some((s) => s.wort) && !rechnet) return false;
    return m.symbol > 0 || m.fkt > 0 || rechnet;
  }
  if (NUR_EINHEIT.test(roh)) return false;
  if (m.fkt || m.index) return true;
  if (m.hoch) return m.symbol > 0 || roh.includes('^');
  if (m.wort) return m.mal > 0 && m.symbol > 0;
  if (m.bruch) return m.symbol > 0 && m.bruch === 1 && !m.eng;
  return m.mal > 0 && m.symbol > 0;
}

const GRENZE = /[\p{L}\p{N}_.,/·§°'’-]/u;
const GROESSENWORT = /(?:strom|spannung|widerstand|kraft|last|sicherung|leitung|impedanz|moment|belastbarkeit|leistung|frequenz) $/i;
const SATZZEICHEN = /[.,;:?!)“"]+(?=\s|$)/y;

export function zerlege(text) {
  const s = String(text ?? '');
  const aus = [];
  let start = 0; // Anfang des noch nicht ausgegebenen Texts
  const textBis = (p) => p > start && aus.push({ art: 'text', text: s.slice(start, p) });
  let p = 0;
  while (p < s.length) {
    if (/\s/.test(s[p])) {
      p++;
      continue;
    }
    if (s.startsWith('http', p)) {
      p += /^\S+/.exec(s.slice(p))[0].length;
      continue;
    }
    // „5 m · 3“: nicht mitten in einer Größe anfangen
    const nachZahl = /\p{L}/u.test(s[p]) && /\d\s$/.test(s.slice(Math.max(start, p - 2), p));
    // „L1 / L2 / L3“: Rest einer Aufzählung
    const nachStrich = /\S \/ $/.test(s.slice(Math.max(start, p - 4), p));
    if (!nachZahl && !nachStrich && (p === 0 || !GRENZE.test(s[p - 1])) && (/[\p{L}\d(√]/u.test(s[p]) || /^(?:[−+±-]\d|[−+±] \d)/.test(s.slice(p, p + 3)))) {
      const l = new Leser(s, false);
      const lies = (nurErste) => {
        l.p = p;
        l.reset();
        const k = l.kette(nurErste);
        // „Abstand zum Auflager / Länge“: der Zähler beginnt vor dem Gelesenen, dann lieber kein Bruch
        if (k && k.seiten[0].bruch && /^\p{L}{2}/u.test(s.slice(p)) && /[\p{L})] $/u.test(s.slice(start, p))) return null;
        if (!k || l.p <= p || /[\p{L}\p{N}_]/u.test(s[l.p] || '')) return null;
        const roh = s.slice(p, l.p);
        // „Betriebsstrom IB“, „Leitung IZ“: ohne Unterstrich nur nach einem passenden Wort als Zeichen lesen
        const benannt = l.m.symbol === 1 && /^\p{L}{2,3}$/u.test(roh) && GROESSENWORT.test(s.slice(Math.max(0, p - 30), p));
        return benannt || istFormel(l.m, k, roh) ? k : null;
      };
      // „F_A = Summe aller Lasten“: dann wenigstens F_A
      const k = lies(false) || lies(true);
      if (k) {
        const auf = s[p - 1] === '(' && p > start; // „(“ gehört wie das Satzzeichen zur Formel
        textBis(auf ? p - 1 : p);
        const ende = l.p;
        const z = l.re(SATZZEICHEN);
        // Satzzeichen mit in den letzten Teil, sonst rutscht der Punkt allein in die nächste Zeile
        const teile = [...k.teile];
        if (z) teile[teile.length - 1] += textTex(z[0]);
        if (auf) teile[0] = textTex('(') + teile[0];
        aus.push({ art: 'formel', teile, inKlammer: auf || !!(z && z[0].includes(')')), ohneSatz: k.teile, roh: s.slice(p, ende) });
        p = l.p;
        start = p;
        continue;
      }
    }
    // zum nächsten Wort
    const w = /^(?:[\p{L}\p{Nd}_]+|.)/su.exec(s.slice(p));
    p += w[0].length;
  }
  textBis(s.length);
  return aus;
}

// Eine Zeile, die ganz aus einer Formel besteht (mehrere Wörter als Größe erlaubt)
export function ganzeFormel(text) {
  const s = String(text).trim();
  const l = new Leser(s, true);
  const k = l.kette();
  if (k && l.p === s.length && (l.m.rel || l.m.mal || l.m.bruch || l.m.symbol)) return [{ art: 'formel', teile: k.teile, ohneSatz: k.teile, roh: s }];
  return zerlege(s);
}

// Formeltext eines Rechenwegs: eine Formel je Zeile, davor wahlweise „Bezeichnung: “
export function formelZeilen(text) {
  return String(text || '')
    .split(/\n|\s{2,}/)
    .map((z) => z.trim())
    .filter(Boolean)
    .map((z) => {
      const m = /^([^:=]*[\p{L}\p{N})]):\s+(.+)$/u.exec(z);
      return m ? { label: m[1], segmente: ganzeFormel(m[2]) } : { label: '', segmente: ganzeFormel(z) };
    });
}

export const ersteFormel = (text) => String(text || '').split(/\n|\s{2,}/)[0].replace(/^[^:=]*[\p{L}\p{N})]:\s+/u, '');

// Legende „F Kraft in N, l Hebelarm in m“ → [{ tex: 'F', text: 'Kraft in N' }, …]. Ohne Zeichen: { text }.
export function zeichenListe(text) {
  const s = String(text || '');
  const teile = [];
  let tiefe = 0;
  let von = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') tiefe++;
    if (s[i] === ')') tiefe--;
    if (!tiefe && /[,;.]/.test(s[i]) && /^\s+\S/.test(s.slice(i + 1)) && (s[i] === '.' ? /^\s+\p{Lu}\p{L}{2}/u : /^\s+(?:cos φ|(?:Δ?[A-Za-zα-ωûÛΦΣ]|Mired|WLL)(?:_[\p{L}\p{Nd}]+|[₀-₉]|\d)?)(?=[\s,;]|$)/u).test(s.slice(i + 1))) {
      teile.push(s.slice(von, i).trim());
      von = i + 1;
    }
  }
  teile.push(s.slice(von).trim());
  const kopf = (t) => {
    const l = new Leser(t, false);
    const tex = [];
    for (;;) {
      const z = l.versuch(() => (l.re(/cos φ/y) ? { tex: '\\cos \\varphi' } : l.zeichen(0)));
      if (!z) return { tex: [], rest: t };
      tex.push(z.tex);
      if (!l.re(/,\s+|\s+und\s+/y)) break;
    }
    return /^(?:\s|$)/.test(t.slice(l.p)) ? { tex, rest: t.slice(l.p).trim() } : { tex: [], rest: t };
  };
  const aus = [];
  let offen = [];
  for (const t of teile.filter(Boolean)) {
    const { tex, rest } = kopf(t);
    // Beginnt die Legende nicht mit einem Zeichen, ist sie ein normaler Satz
    if (!tex.length && !aus.length && !offen.length) return [{ text: s }];
    if (tex.length && !rest) {
      offen.push(...tex); // „F_A, F_B Auflagerkräfte“
      continue;
    }
    if (/^[=≈]/.test(rest)) {
      // „U₀ = 230 V“, „M = F · l Drehmoment in Nm“
      const l = new Leser(t, false);
      const k = l.kette();
      if (k && l.m.rel) {
        aus.push({ tex: k.teile.join(' '), text: t.slice(l.p).trim() });
        continue;
      }
    }
    aus.push(tex.length ? { tex: [...offen, ...tex].join(',\\ '), text: rest } : { text: t });
    offen = [];
  }
  if (offen.length) aus.push({ tex: offen.join(',\\ '), text: '' });
  return aus;
}

// Tiefgestellte Indizes für Schaubilder: „F_G = 5 kN“ → [{ text: 'F' }, { text: 'G', tief: true }, { text: ' = 5 kN' }]
export function mitIndex(text) {
  const aus = [];
  let rest = fz(String(text ?? ''));
  const re = /(?<![\p{L}\p{Nd}])(Δ?\p{L})_(Δ?[\p{L}\p{Nd}]+)/u;
  for (let m = re.exec(rest); m; m = re.exec(rest)) {
    aus.push({ text: rest.slice(0, m.index) + m[1] }, { text: m[2], tief: true });
    rest = rest.slice(m.index + m[0].length);
  }
  if (rest) aus.push({ text: rest });
  return aus;
}

// Dasselbe für fertige SVGs aus Aufgaben und Lexikon: „I_Z“ in Beschriftungen wird I mit tiefem Z
export const svgMitIndex = (svg) =>
  String(svg || '').replace(/(<(?:text|tspan)\b[^>]*>)([^<]*_[^<]*)(?=<)/g, (_, auf, text) =>
    auf + text.replace(/(?<![\p{L}\p{Nd}])(Δ?\p{L})_(Δ?[\p{L}\p{Nd}]+(?:,[\p{L}\p{Nd}]+)?)/gu, '$1<tspan dy="0.3em" font-size="75%">$2</tspan><tspan dy="-0.225em">\u200b</tspan>'),
  );
