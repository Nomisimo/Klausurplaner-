// Umformulieren ohne Claude: dieselbe Frage mit anderen Worten, damit man den Inhalt lernt
// und nicht den Wortlaut. Feste Regeln für typische Prüfungsformulierungen, dazu die
// Umkehrung von Begriffskarten (Definition gegeben, Begriff gesucht).
// Gibt eine Liste möglicher Umformulierungen zurück: [{ q, a?, erkl?, art }].

const Z = '(zwei|drei|vier|fünf|sechs|sieben|acht)';
const akk = (s) => s.replace(/^der /, 'den ').replace(/^ein /, 'einen ');

const REGELN = [
  [new RegExp(`^Nennen Sie ${Z} (.+?)\\.?$`), (m) => [`Zählen Sie ${m[1]} ${m[2]} auf.`, `Welche ${m[1]} ${m[2]} kennen Sie?`]],
  [new RegExp(`^Nenne ${Z} (.+?)\\.?$`), (m) => [`Zähle ${m[1]} ${m[2]} auf.`, `Welche ${m[1]} ${m[2]} kennst du?`]],
  [/^Nennen Sie (die|den|das) (.+?)\.?$/, (m) => [`Geben Sie ${m[1]} ${m[2]} an.`, `Zählen Sie ${m[1]} ${m[2]} auf.`]],
  [/^Was ist (der|die|das|ein|eine) (.+?)\?$/, (m) => [`Erklären Sie kurz, was ${m[1]} ${m[2]} ist.`]],
  [/^Was bedeutet (der|die|das) (.+?)\?$/, (m) => [`Erklären Sie, was ${m[1]} ${m[2]} bedeutet.`, `Wofür steht ${m[1]} ${m[2]}?`]],
  [/^Wie groß ist (.+?)\?$/, (m) => [`Berechnen Sie ${akk(m[1])}.`, `Welchen Wert hat ${m[1]}?`, `Ermitteln Sie ${akk(m[1])}.`]],
  [/^Berechnen Sie (.+?)\.?$/, (m) => [`Ermitteln Sie ${m[1]}.`, `Bestimmen Sie rechnerisch ${m[1]}.`]],
  [/^Berechne (.+?)\.?$/, (m) => [`Ermittle ${m[1]}.`, `Bestimme rechnerisch ${m[1]}.`]],
  [/^Welcher Strom fließt(.*)\?$/, (m) => [`Wie groß ist der Strom${m[1]}?`, `Berechnen Sie den Strom${m[1]}.`]],
  [/^Erklären Sie (.+)$/, (m) => [`Beschreiben Sie ${m[1]}`]],
  [/^Beschreiben Sie (.+)$/, (m) => [`Erklären Sie ${m[1]}`]],
  [/^Erkläre (.+)$/, (m) => [`Beschreibe ${m[1]}`]],
  [/^Worauf achten Sie (.+?)\?$/, (m) => [`Was ist ${m[1]} zu beachten?`]],
  [/^Worauf musst du (.+?) achten\?$/, (m) => [`Was ist ${m[1]} zu beachten?`]],
];

// Die Frage steht oft hinter einem Satz Kontext („Eine Leuchte hat 650 W. Welcher Strom fließt?“):
// nur den letzten Satz umformulieren.
function letzterSatz(q) {
  const m = String(q).match(/^([\s\S]*[.!?:]\s+)([^.!?:]+[.!?]?)$/);
  return m ? [m[1], m[2]] : ['', String(q)];
}

const BEGRIFF = /^Was (?:ist|versteht man unter) (?:(?:ein|eine|einen|der|die|das) )?([^?,]{2,40})\?$/;

export function umformulierungen(it) {
  const out = [];
  const [vor, satz] = letzterSatz(it.q);
  for (const [re, f] of REGELN) {
    const m = satz.trim().match(re);
    // Nebensätze und Doppelfragen lassen sich nicht sicher umstellen
    if (m && !m.slice(1).some((g) => g && /,|\bund was\b/.test(g))) for (const q of f(m)) out.push({ q: vor + q, art: 'wortlaut' });
  }
  // Begriffskarte umdrehen: „Was ist ein Bridle?“ → „Welcher Begriff ist gemeint? …“
  const b = String(it.q).trim().match(BEGRIFF);
  if (b && it.type === 'card' && !it.calc && !it.kontext) {
    const begriff = b[1].trim();
    const a = String(it.a || '');
    if (begriff.split(/\s+/).length <= 4 && a.length >= 20 && a.length <= 220 && !a.toLowerCase().includes(begriff.toLowerCase())) {
      out.push({ q: `Welcher Begriff ist gemeint? „${a}“`, a: begriff, erkl: [a, it.erkl].filter(Boolean).join(' '), art: 'umgekehrt' });
    }
  }
  return out;
}

// Beim Wiedersehen (nicht beim ersten Mal) oft eine andere Fassung zeigen.
export function vielleichtUmformulieren(it, st, rnd = Math.random) {
  if (it.variante > 0) return it; // Autor-Variante hat Vorrang
  const reps = st && st.fsrs ? st.fsrs.reps || 0 : 0;
  if (reps < 1) return it;
  const opts = umformulierungen(it);
  if (!opts.length || rnd() > 0.6) return it;
  const x = opts[Math.floor(rnd() * opts.length)];
  return { ...it, q: x.q, ...(x.a ? { a: x.a } : {}), ...(x.erkl ? { erkl: x.erkl } : {}), umformuliert: x.art };
}
