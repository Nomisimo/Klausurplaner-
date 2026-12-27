// Kurze Einführung, bevor ein neuer Inhalt zum ersten Mal drankommt (Einstellung „einfuehrungen“).
// Der Text kommt aus dem Lexikon: Ein Inhalt ist der Eintrag, auf den die Aufgabe zuerst verweist.
// Jeder Inhalt wird einmal eingeführt. settings.eingefuehrt merkt sich { Eintrag-id: Tag }.
import { passendeEintraege } from './lexikon.js';
import { localDay, Rating } from './srs.js';

const MAX_PUNKTE = 4; // Aufzählung in der Kurzfassung
const MAX_ZEICHEN = 6; // Bilder aus einer Zeichentafel

const lernstand = (it, state) => state[it.stateId || it.id];

// Lexikon-Eintrag, der in den Inhalt einer Aufgabe einführt: der erste verlinkte, sonst einer zum Thema,
// am liebsten einer, der in der Frage vorkommt. Tafeln mit Zeichen nur, wenn sie verlinkt sind.
export function eintragZu(eintraege, it) {
  if (!it || it.src === 'gen') return null;
  for (const id of it.lexikon || []) {
    const e = eintraege.find((x) => x.id === id);
    if (e) return e;
  }
  const zumThema = eintraege.filter((e) => !e.zeichen && (e.themen || []).includes(it.topic));
  return passendeEintraege(zumThema, it.q)[0] || zumThema[0] || null;
}

// Eintrag, der vor dieser Aufgabe gezeigt wird, oder null. Eingeführt wird nur vor neuen Aufgaben und
// nur, wenn noch keine Aufgabe zu diesem Inhalt gewusst wurde (z. B. im Einstufungstest).
export function einfuehrungVor(it, eintraege, items, data) {
  if (!data.settings.einfuehrungen || !it) return null;
  const st = lernstand(it, data.state);
  if (st && st.fsrs) return null;
  const e = eintragZu(eintraege, it);
  if (!e || (data.settings.eingefuehrt || {})[e.id]) return null;
  const gekonnt = items.some((x) => {
    const s = lernstand(x, data.state);
    return s && s.lastRating >= Rating.Good && (eintragZu(eintraege, x) || {}).id === e.id;
  });
  return gekonnt ? null : e;
}

export const alsEingefuehrt = (settings, id, tag = localDay()) => ({ eingefuehrt: { ...(settings.eingefuehrt || {}), [id]: tag } });

// Kurzfassung eines Eintrags: erster Absatz, wenige Stichpunkte, ein Bild (sonst Tabelle oder Zeichen).
// mehr: Im Lexikon steht noch etwas, das hier fehlt.
export function kurzfassung(e) {
  const bloecke = String(e.text || '')
    .split(/\n\s*\n/)
    .filter((b) => b.trim());
  const istListe = (b) => b.split('\n').every((z) => /^\s*- /.test(z));
  const absatz = bloecke.find((b) => !istListe(b));
  const liste = bloecke.find(istListe);
  const punkte = liste ? liste.split('\n') : [];
  const zeichen = e.zeichen || [];
  const tabelle = e.grafik ? null : e.tabelle || null;
  return {
    text: [absatz, punkte.slice(0, MAX_PUNKTE).join('\n')].filter(Boolean).join('\n\n'),
    grafik: e.grafik || null,
    tabelle,
    zeichen: zeichen.slice(0, MAX_ZEICHEN),
    mehr: bloecke.length > (absatz ? 1 : 0) + (liste ? 1 : 0) || punkte.length > MAX_PUNKTE || zeichen.length > MAX_ZEICHEN || !!(e.tabelle && !tabelle),
  };
}
