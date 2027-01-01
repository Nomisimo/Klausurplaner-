// Ein Thema, eine Frage, unterschiedlich gestellt.
//   1. Varianten vom Autor (Feld varianten): andere Formulierung derselben Frage, gleicher Lernstand.
//   2. Formwechsel: Eine Auswahlfrage, die lange sitzt, kommt ohne Antwortvorschläge (frei erinnern).
//      Karten werden nie zur Auswahl: Falsche Antworten schreibt immer der Autor der Aufgabe, denn
//      Antworten anderer Karten passen nicht zur Frage und verraten die richtige.
//   3. Dynamische Aufgaben ziehen jedes Mal neue Werte (dynamisch.js).
import { istDynamisch } from './dynamisch.js';
import { lueckentext, ablenker, mitStufen, FREI } from './luecken.js';
import { freiPruefbar } from './kurzantwort.js';
import { modellAus, formStufe, formSchwierigkeit } from './lernmodell.js';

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
  if (it.type === 'mc' && st && st.fsrs && (st.fsrs.stability || 0) >= 7 && rnd() < 0.6 && freiStellbar(it.q) && freiPruefbar(it)) {
    return { ...it, type: 'card', options: undefined, form: 'frei', schwierigkeit: undefined };
  }
  return it;
}

// Offene Frage als Lückentext. Ohne Fachwort zum Verdecken bleibt die Frage, wie sie ist.
function alsLuecke(it, stufe, items, rnd) {
  const luecke = lueckentext(it.a, it.q);
  if (!luecke) return null;
  const auswahl = stufe === 0 ? [...luecke.woerter, ...ablenker(it, items, luecke, rnd)] : null;
  if (auswahl && auswahl.length < 2) return null;
  return {
    ...it,
    type: 'luecke',
    form: stufe === 0 ? 'luecke0' : 'luecke1',
    luecke,
    auswahl: auswahl && auswahl.sort(() => rnd() - 0.5),
    schwierigkeit: formSchwierigkeit(it, stufe),
    zielzeit: undefined,
  };
}

// Die Aufgabe so, wie sie jetzt gestellt wird.
//   Offene Fragen: Lücken mit Auswahl → Lücken ausfüllen → frei, je nach Lernstand (stufe im Ergebnis).
//   Wiederholung in derselben Runde (it.wdh): leichter als beim ersten Mal.
//   pruefung: Boss-Level, immer wie in der Prüfung.
export function stelle(it, st, { settings, items = [], pruefung = false, rnd = Math.random } = {}) {
  if (pruefung) return it;
  if (it.wdh) {
    if (it.type === 'mc') {
      const falsch = it.options.filter((o) => o !== it.a);
      const weniger = falsch.length > 1 ? falsch.sort(() => rnd() - 0.5).slice(0, falsch.length - 1) : falsch;
      return { ...it, options: [it.a, ...weniger] };
    }
    if ((it.type === 'open' || it.type === 'card') && !it.calc && !it.ergebnis && !it.kontext) return alsLuecke(it, 0, items, rnd) || it;
    return it;
  }
  if (mitStufen(it)) {
    const stufe = formStufe(modellAus(settings), it, st);
    const l = stufe < FREI ? alsLuecke(it, stufe, items, rnd) : null;
    return { ...(l || it), stufe: l ? stufe : FREI };
  }
  return waehleForm(it, st, rnd);
}

export const FORM_TEXT = { frei: 'frei erinnern, ohne Vorschläge', luecke0: 'Lücken füllen', luecke1: 'Lücken ausfüllen, ohne Auswahl' };
