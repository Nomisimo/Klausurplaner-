// Lückentext aus einer Musterlösung: leichtere Form einer offenen Frage. Die Wörter stehen in der
// Lösung, die der Autor geschrieben hat, es wird nichts dazu erfunden.
//   Stufe 0: Lücken mit Wörtern zum Antippen (erkennen)
//   Stufe 1: Lücken selbst ausfüllen
//   Stufe 2: frei antworten, wie in der Prüfung
import { schluesselwoerter } from './arbeitsblatt.js';

export const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '');

const MAX_LUECKEN = 3;
const MAX_ZEICHEN = 420; // längere Lösungen: nur der Anfang, am Satzende gekürzt
const ABSTAND = 3; // Wörter zwischen zwei Lücken, damit sich zwei Begriffe nicht vertauschen lassen
export const FREI = 2;

// Groß geschrieben am Satzanfang, aber kein Fachwort
const KEIN_FACHWORT = new Set('meist meistens durch erste erster zweite zusätzlich ausserdem punkte beispiel beispiele besonderer immer jeder jeden sonst danach deshalb dadurch dabei zuerst mindestens höchstens'.split(' ').map((w) => norm(w)));
const VORSPANN = /^\s*(?:\d+\s+Punkte\b,?\s*)?(?:z\.\s?B\.|zum Beispiel|Beispiele?)?\s*:\s*/i;

const stamm = (w) => norm(w).slice(0, Math.max(4, norm(w).length - 2));
export const kommtVor = (wort, text) => (String(text || '').match(/[\p{L}\d-]+/gu) || []).some((w) => norm(w).startsWith(stamm(wort)));

function kuerze(text) {
  const t = String(text || '').replace(VORSPANN, '').trim();
  if (t.length <= MAX_ZEICHEN) return t;
  const ende = t.slice(0, MAX_ZEICHEN).search(/[.;](?=[^.;]*$)/);
  return ende > 80 ? t.slice(0, ende + 1) : '';
}

// Einzelner Punkt einer Aufzählung? Solche Lücken im selben Satz sind untereinander austauschbar.
const inListe = (text, i, w) => /(?:^|[,;:]|\bund|\boder|\bsowie)\s*$/.test(text.slice(0, i)) && /^\s*(?:[,;.]|$|und\b|oder\b|sowie\b)/.test(text.slice(i + w.length));

// { teile: ['Text ', ' weiter ', …], woerter: ['Lösung 1', …], gruppen: [0, null, 0] } oder null.
// teile hat eins mehr als woerter. Gleiche Gruppe: Die Reihenfolge ist egal.
export function lueckentext(a, q = '') {
  const text = kuerze(a);
  const n = (text.match(/\S+/g) || []).length;
  if (n < 5) return null;
  const funde = [];
  for (const w of schluesselwoerter(text, 12)) {
    if (w.endsWith('-') || KEIN_FACHWORT.has(norm(w)) || kommtVor(w, q)) continue; // steht schon in der Frage
    const m = new RegExp(`(?<![\\p{L}\\d-])${w}(?![\\p{L}\\d-])`, 'u').exec(text);
    if (!m) continue;
    // Käme der Begriff sonst noch vor, stünde die Lösung daneben
    if (kommtVor(w, text.slice(0, m.index) + ' ' + text.slice(m.index + w.length))) continue;
    const pos = (text.slice(0, m.index).match(/\S+/g) || []).length;
    if (funde.every((f) => Math.abs(f.pos - pos) > ABSTAND)) funde.push({ w, i: m.index, pos });
    if (funde.length >= Math.min(MAX_LUECKEN, Math.max(1, Math.floor(n / 5)))) break;
  }
  if (!funde.length) return null;
  funde.sort((x, y) => x.i - y.i);
  const teile = [];
  let ab = 0;
  for (const f of funde) {
    teile.push(text.slice(ab, f.i));
    ab = f.i + f.w.length;
  }
  teile.push(text.slice(ab));
  const satz = (i) => (text.slice(0, i).match(/[.!?:]\s/g) || []).length;
  return { teile, woerter: funde.map((f) => f.w), gruppen: funde.map((f) => (inListe(text, f.i, f.w) ? satz(f.i) : null)) };
}

// Zwei weitere Fachwörter aus demselben Thema, wenn sonst zu wenig Auswahl da ist
export function ablenker(it, items, luecke, rnd = Math.random) {
  if (luecke.woerter.length >= 3) return [];
  const out = [];
  const liste = items.filter((x) => x.topic === it.topic && x.lf === it.lf && x.type === 'open' && x.id !== it.id);
  const start = Math.floor(rnd() * Math.max(1, liste.length));
  for (let i = 0; i < liste.length && out.length < 2; i++) {
    const x = liste[(start + i) % liste.length];
    const w = schluesselwoerter(x.a, 4).find((k) => k.length >= 5 && !k.endsWith('-') && new RegExp(`[a-zäöüß,] ${k}`).test(x.a) && /^[A-ZÄÖÜ]/.test(k) && !KEIN_FACHWORT.has(norm(k)) && !kommtVor(k, `${it.a} ${it.q} ${out.join(' ')}`));
    if (w) out.push(w);
  }
  return out;
}

// Tippfehler zählen nicht als falsch: ein Buchstabe ab fünf, zwei ab neun
function abstand(a, b) {
  let vor = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const z = [i];
    for (let j = 1; j <= b.length; j++) z[j] = Math.min(z[j - 1] + 1, vor[j] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    vor = z;
  }
  return vor[b.length];
}
export function lueckeRichtig(eingabe, loesung) {
  const e = norm(eingabe);
  const l = norm(loesung);
  if (!e) return false;
  return abstand(e, l) <= (l.length >= 9 ? 2 : l.length >= 5 ? 1 : 0);
}

// Welche Lücken stimmen? In einer Aufzählung zählt jedes richtige Wort einmal, egal an welcher Stelle.
export function pruefeLuecken(luecke, eingaben) {
  const { woerter, gruppen } = luecke;
  const ok = woerter.map((w, i) => lueckeRichtig(eingaben[i], w));
  const frei = new Set(woerter.map((_, i) => i).filter((i) => !ok[i]));
  woerter.forEach((_, i) => {
    if (ok[i] || gruppen[i] === null) return;
    const j = [...frei].find((k) => gruppen[k] === gruppen[i] && lueckeRichtig(eingaben[i], woerter[k]));
    if (j === undefined) return;
    ok[i] = true;
    frei.delete(j);
  });
  return { ok, richtig: ok.filter(Boolean).length, gesamt: woerter.length };
}

// Stufe einer offenen Frage aus dem Lernstand. Ältere Lernstände haben noch keine Stufe:
// Was zuletzt gewusst wurde, bleibt frei, der Rest beginnt bei „selbst ausfüllen“.
export function stufeAus(st) {
  if (!st || !st.fsrs) return 0;
  if (Number.isFinite(st.stufe)) return st.stufe;
  return st.lastRating >= 3 ? FREI : 1;
}
export const naechsteStufe = (stufe, r) => (r >= 3 ? Math.min(FREI, stufe + 1) : r === 1 ? Math.max(0, stufe - 1) : stufe);

// Nur kurze Wissensfragen. Szenarien bleiben immer frei, sie üben die Prüfung.
export const mitStufen = (it) => it.type === 'open' && !it.calc && !it.kontext && !it.ergebnis && !it.variablen;
