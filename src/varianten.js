// Ein Thema, eine Frage, unterschiedlich gestellt.
//   1. Varianten vom Autor (Feld varianten): andere Formulierung derselben Frage, gleicher Lernstand.
//   2. Formwechsel: Eine Auswahlfrage, die lange sitzt, kommt ohne Antwortvorschläge (frei erinnern).
//      Karten werden nie zur Auswahl: Falsche Antworten schreibt immer der Autor der Aufgabe, denn
//      Antworten anderer Karten passen nicht zur Frage und verraten die richtige.
//   3. Dynamische Aufgaben ziehen jedes Mal neue Werte (dynamisch.js).
import { istDynamisch } from './dynamisch.js';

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

// Form passend zum Lernstand: Eine Auswahlfrage, die lange sitzt, kommt oft ohne Vorschläge
// (Kopie mit form = 'frei'), sonst bleibt die Aufgabe unverändert.
export function waehleForm(it, st, rnd = Math.random) {
  if (it.calc || it.kontext || istDynamisch(it) || it.ergebnis) return it;
  if (it.type === 'mc' && st && st.fsrs && (st.fsrs.stability || 0) >= 7 && rnd() < 0.6) {
    return { ...it, type: 'card', options: undefined, form: 'frei', schwierigkeit: undefined };
  }
  return it;
}

export const FORM_TEXT = { frei: 'frei erinnern, ohne Vorschläge' };
