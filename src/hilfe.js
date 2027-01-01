// Hilfe vor der Lösung: zuerst ein Tipp aus dem Lexikon, dann der Anfang der Lösung.
// Wörter und Zahlen der Lösung sind im Tipp verdeckt, damit er nichts verrät.
import { eintragZu } from './einfuehrung.js';
import { optionBilder } from './zeichenbild.js';
import { norm, kommtVor } from './luecken.js';

const LUECKE = '▁▁▁';
const FUELL = new Set('aber alle als also auch auf aus bei bis das dass dem den der des die dies diese dieser durch ein eine einem einen einer eines fuer hat haben ist kann man mit muss nach nicht nur oder ohne sein sich sie sind ueber und unter vom von vor weil wenn werden wie wird zum zur zwischen jede jeden jeder jedes gegen noch gibt viel viele etwa sehr immer beim dann damit daran dort dessen deren sowie hier'.split(' '));

const saetze = (text) =>
  String(text || '')
    .replace(/^\s*##.*$/gm, '') // Zwischenüberschriften im Lexikon
    .split(/\n+|(?<=[a-zäöüß)]{2}[.!?])\s+(?=[A-ZÄÖÜ])/)
    .map((s) => s.replace(/^\s*-\s*/, '').trim())
    .filter((s) => s.length > 12);

const woerter = (s) => (String(s || '').match(/[\p{L}][\p{L}\d-]{2,}/gu) || []).filter((w) => !FUELL.has(norm(w)));

// Verdeckt alles, was die Lösung ist. Was schon in der Frage steht, bleibt.
export function verdecke(text, it) {
  if (it.calc) return { text, verdeckt: 0 }; // Formeln und Konstanten verraten das Ergebnis nicht
  const loesung = woerter(it.a).filter((w) => !kommtVor(w, it.q));
  const zahlen = new Set(String(it.a || '').match(/\d+(?:[.,]\d+)*/g) || []);
  const inFrage = new Set(String(it.q || '').match(/\d+(?:[.,]\d+)*/g) || []);
  // Kurze Einheiten und Abkürzungen wie dB, PE oder L1
  const kurz = (x) => String(x || '').match(/(?<![\p{L}\d])[\p{L}\d]{2}(?![\p{L}\d])/gu) || [];
  const kuerzel = new Set(kurz(it.a).filter((w) => /[\p{L}]/u.test(w) && /[\p{Lu}\d]/u.test(w) && !FUELL.has(norm(w)) && !kurz(it.q).includes(w)));
  let n = 0;
  const t = text.replace(/[\p{L}][\p{L}\d-]*|\d+(?:[.,]\d+)*/gu, (w) => {
    const zu = /^\d/.test(w)
      ? zahlen.has(w) && !inFrage.has(w)
      : kuerzel.has(w) || (w.length >= 3 && loesung.some((l) => (l.length < 5 ? norm(l) === norm(w) : kommtVor(l, w) || (norm(w).length >= 5 && norm(l).includes(norm(w))))));
    if (zu) n++;
    return zu ? LUECKE : w;
  });
  return { text: t.replace(/▁▁▁(?:[\s-]*▁▁▁)+/g, LUECKE), verdeckt: n };
}

function lexikonTipp(it, eintraege) {
  if (optionBilder(it) || it.type === 'beschriften' || it.type === 'verbinden') return null;
  const e = eintragZu(eintraege, it);
  if (!e || !e.text) return null;
  const frage = woerter(it.q);
  const antwort = woerter(it.a);
  const beste = saetze(e.text)
    .map((s, i) => {
      const { text, verdeckt } = verdecke(s, it);
      const offen = woerter(text).length;
      const punkte = frage.filter((w) => kommtVor(w, s)).length * 2 + Math.min(2, antwort.filter((w) => kommtVor(w, s)).length) - (offen < 4 || verdeckt > Math.min(3, offen / 2) ? 10 : 0) - i * 0.05;
      return { text, punkte };
    })
    .sort((a, b) => b.punkte - a.punkte)[0];
  if (!beste || beste.punkte < 2) return null; // passt nicht zur Frage: lieber gleich die nächste Stufe
  return { art: 'lexikon', titel: verdecke(e.titel, it).verdeckt ? 'Aus dem Lexikon' : e.titel, text: beste.text };
}

function anfang(it) {
  const a = String(it.a || '').trim();
  if (it.type === 'mc') {
    const falsch = it.options.filter((o) => o !== it.a);
    return falsch.length > 1 ? { art: 'streichen', option: falsch[Math.floor(Math.random() * falsch.length)] } : null;
  }
  if (it.type === 'beschriften' || it.type === 'verbinden') return null;
  if (it.type === 'luecke') return it.auswahl ? null : { art: 'anfang', titel: 'So fangen die Wörter an', text: it.luecke.woerter.map((w) => w.slice(0, 2) + ' …').join(', ') };
  if (it.calc) {
    // „I = Q / t = 6 As / 2 s = 3 A“ → „I = Q / t“: der Ansatz ohne Zahlen
    const t = a.split('=').map((x) => x.trim());
    return t.length > 2 && /[\p{L}]/u.test(t[1]) && !/\d{2,}|\d[.,]\d/.test(t[1]) ? { art: 'anfang', titel: 'Der Ansatz', text: `${t[0]} = ${t[1]}` } : null;
  }
  // Nur der erste Satz ohne Klammern zählt, sonst stünde bei kurzen Antworten schon alles da
  const satz = (saetze(a)[0] || a).replace(/\s*\([^)]*\)/g, '').replace(/^\d+ Punkte, z\. ?B\.:\s*/, '');
  const w = satz.split(/\s+/);
  if (w.length < 5) return { art: 'anfang', titel: 'So fängt die Antwort an', text: a.slice(0, a.length > 8 ? 3 : 1) + ' …' };
  return { art: 'anfang', titel: 'So fängt die Antwort an', text: w.slice(0, Math.min(12, Math.ceil(w.length / 3))).join(' ') + ' …' };
}

// Tipps in der Reihenfolge, in der sie aufgehen
export const tipps = (it, eintraege) => [lexikonTipp(it, eintraege), anfang(it)].filter(Boolean);
