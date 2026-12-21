// Ein Thema, eine Frage, unterschiedlich gestellt.
//   1. Varianten vom Autor (Feld varianten): andere Formulierung derselben Frage, gleicher Lernstand.
//   2. Formwechsel: Eine Karte kommt beim ersten Mal als Auswahl (wiedererkennen), danach frei.
//      Eine Auswahlfrage, die lange sitzt, kommt ohne Antwortvorschläge (frei erinnern),
//      außer die Frage bezieht sich auf die Vorschläge (brauchtVorschlaege).
//   3. Dynamische Aufgaben ziehen jedes Mal neue Werte (dynamisch.js).
import { istDynamisch } from './dynamisch.js';

const sidOf = (it) => it.stateId || it.id;

// Autor-Variante wählen, möglichst nicht dieselbe wie beim letzten Mal.
// Gibt die Aufgabe mit ersetztem Text zurück; variante = Index (0 = Original).
export function waehleVariante(it, st, rnd = Math.random) {
  const v = Array.isArray(it.varianten) ? it.varianten.filter((x) => x && x.q) : [];
  if (!v.length) return it;
  const alle = [null, ...v];
  let idx = Math.floor(rnd() * alle.length);
  if (st && st.variante === idx && alle.length > 1) idx = (idx + 1 + Math.floor(rnd() * (alle.length - 1))) % alle.length;
  if (idx === 0) return { ...it, variante: 0 };
  const x = alle[idx];
  const out = { ...it, q: x.q, variante: idx };
  if (x.a) out.a = x.a;
  if (x.erkl) out.erkl = x.erkl;
  if (it.type === 'mc' && Array.isArray(x.options) && x.options.length >= 2) out.options = [out.a, ...x.options.filter((o) => o !== out.a)];
  else if (it.type === 'mc' && x.a) out.options = [x.a, ...it.options.filter((o) => o !== it.a)];
  return out;
}

const kurz = (s) => String(s || '').length <= 90;

// Fragen, die sich auf die Vorschläge beziehen („Welche Aussage …?“, „Was stimmt?“, „Was gehört nicht …?“),
// lassen sich ohne Vorschläge nicht beantworten. Sie bleiben immer Auswahl.
const BRAUCHT_VORSCHLAEGE = /\b(welche[rs]?|was f(ü|ue)r eine)\s+(aussage|angabe|antwort|aussagen|angaben)\b|\bstimmt\s*\?|\btrifft\b|\bzutreffend|\bgeh(ö|oe)rt\s+nicht\b|\bfolgende|\bdavon\b|\bwelche[rs]?\s+reihenfolge\b[^?]*\brichtig\b/i;
export const brauchtVorschlaege = (it) => BRAUCHT_VORSCHLAEGE.test(String((it && it.q) || ''));

// Falsche Antworten aus anderen Aufgaben desselben Themas (Antworten ähnlicher Länge).
export function ablenker(it, items, n = 3, rnd = Math.random) {
  const len = String(it.a).length;
  const passt = (x) =>
    x !== it &&
    sidOf(x) !== sidOf(it) &&
    !x.calc &&
    (x.type === 'card' || x.type === 'mc') &&
    !istDynamisch(x) &&
    kurz(x.a) &&
    x.a !== it.a &&
    String(x.a).length >= len * 0.4 &&
    String(x.a).length <= Math.max(len * 2.5, 20);
  let pool = items.filter((x) => x.lf === it.lf && x.topic === it.topic && passt(x));
  if (pool.length < n) pool = items.filter((x) => x.lf === it.lf && passt(x));
  const seen = new Set([it.a.trim().toLowerCase()]);
  const out = [];
  for (const x of pool.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((y) => y[1])) {
    const k = x.a.trim().toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x.a);
    if (out.length >= n) break;
  }
  return out.length >= n ? out : null;
}

// Form passend zum Lernstand wählen. Gibt eine Kopie mit form = 'auswahl' | 'frei' zurück
// oder die Aufgabe unverändert.
export function waehleForm(it, st, items, rnd = Math.random) {
  if (it.calc || it.kontext || istDynamisch(it) || it.ergebnis) return it;
  const reps = st && st.fsrs ? st.fsrs.reps || 0 : 0;
  if (it.type === 'card' && reps === 0 && kurz(it.a)) {
    const falsch = ablenker(it, items, 3, rnd);
    if (falsch) return { ...it, type: 'mc', options: [it.a, ...falsch], form: 'auswahl', schwierigkeit: undefined };
  }
  if (it.type === 'mc' && !brauchtVorschlaege(it) && st && st.fsrs && (st.fsrs.stability || 0) >= 7 && rnd() < 0.6) {
    return { ...it, type: 'card', options: undefined, form: 'frei', schwierigkeit: undefined };
  }
  return it;
}

export const FORM_TEXT = { auswahl: 'zum Einstieg als Auswahl', frei: 'frei erinnern, ohne Vorschläge' };
