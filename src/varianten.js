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
  if (it.type === 'mc' && x.optionBilder) {
    // Bilder als Antworten („Welches Zeichen steht für …?“): Die Grafik der Aufgabe wäre die Lösung
    out.optionBilder = x.optionBilder;
    for (const k of ['diagram', 'dd', 'bild', 'bildLoesung']) delete out[k];
  } else if (out.options !== it.options) delete out.optionBilder;
  return out;
}

// Lässt sich die Frage auch ohne Vorschläge beantworten? „Welche Aussage ist richtig?“ oder „Was
// gehört nicht dazu?“ ergeben allein keinen Sinn, und bei „Welcher Stecker …?“ passen oft mehrere
// Antworten. Deshalb nur, was klar offen gefragt ist; im Zweifel bleibt es bei der Auswahl.
const OFFEN = /^(was (ist|sind|bedeutet|macht|bewirkt|zeigt|gibt|regelt)|wozu|wofür|warum|wodurch|womit|woran|wie|wann|wo|wer|ab w\S+|bis w\S+|bis zu w\S+|(in|nach) welche\S*|um wie) /i;
const NUR_MIT_AUSWAHL = /\bnicht\b|auf keinen fall|aussage|richtig|stimmt|folgende/i;
export const freiStellbar = (q) => OFFEN.test(q) && (/^warum /i.test(q) || !NUR_MIT_AUSWAHL.test(q));

// Form passend zum Lernstand: Eine Auswahlfrage, die lange sitzt, kommt oft ohne Vorschläge,
// wenn die Frage das hergibt (Kopie mit form = 'frei'). Sonst bleibt die Aufgabe unverändert.
export function waehleForm(it, st, rnd = Math.random) {
  if (it.calc || it.kontext || istDynamisch(it) || it.ergebnis || it.optionBilder) return it;
  if (it.type === 'mc' && st && st.fsrs && (st.fsrs.stability || 0) >= 7 && rnd() < 0.6 && freiStellbar(it.q)) {
    return { ...it, type: 'card', options: undefined, form: 'frei', schwierigkeit: undefined };
  }
  return it;
}

export const FORM_TEXT = { frei: 'frei erinnern, ohne Vorschläge' };
