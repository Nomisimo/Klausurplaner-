// Fächer wie die Kurse in Moodle (Berufsschule). Jedes Thema der Lernfelder gehört zu genau einem Fach.
// Themen, die hier nicht stehen (z. B. aus Import-Dateien), landen beim Fach ihres Lernfelds.
// Jeder Beruf hat eigene Fächer: faecher() gehört zum gewählten, fachById und fachVon kennen alle.
import { BERUF, BERUFE, berufVonLf } from './curriculum.js';

const VT_FAECHER = [
  { id: 'elektro', name: 'Elektrotechnik', themen: { lf1: ['Elektrische Grundgrößen', 'Reihen- und Parallelschaltung', 'Leitungen und Steckverbinder'], lf2: '*', lf10: '*' } },
  { id: 'licht', name: 'Beleuchtungstechnik', themen: { lf1: ['Optik und Scheinwerfertypen'], lf5: '*' } },
  { id: 'medien', name: 'Medientechnik', themen: { lf6: ['Digitalisierung', 'Projektion', 'Kamera und Video', 'Signalübertragung'] } },
  { id: 'netzwerk', name: 'Netzwerktechnik', themen: { lf6: ['Netzwerk'] } },
  { id: 'ton', name: 'Beschallungstechnik', themen: { lf1: ['Audiosignale und Kabel'], lf8: '*' } },
  { id: 'montage', name: 'Montagetechnik', themen: { lf4: ['Anschlagmittel und Ablegereife', 'Leitern und Arbeiten in der Höhe', 'Lagern und Verladen', 'Ablauf von Auf- und Abbau'], lf7: '*' } },
  { id: 'planorg', name: 'Planung & Organisation', themen: { lf3: '*', lf4: ['Persönliche Schutzausrüstung'], lf9: '*', lf11: '*' } },
  { id: 'wirtschaft', name: 'Wirtschaft (WuG)', themen: { wiso: '*' } },
];

// Mediengestalter/in Bild und Ton: vorläufig nach Lernfeldern gebündelt, bis die Kurse in Moodle bekannt sind
const BUT_FAECHER = [
  { id: 'bt-bild', name: 'Bild und Licht', themen: { but2: '*', but3: '*' } },
  { id: 'bt-ton', name: 'Tonproduktion', themen: { but5: '*' } },
  { id: 'bt-post', name: 'Postproduktion', themen: { but4: '*', but7: '*' } },
  { id: 'bt-studio', name: 'Regie und Studio', themen: { but6: '*', but10: '*' } },
  { id: 'bt-projekt', name: 'Konzeption und Produktion', themen: { but8: '*', but9: '*', but11: '*' } },
  { id: 'bt-wirtschaft', name: 'Beruf und Wirtschaft', themen: { but1: '*', butwiso: '*' } },
];
const JE_BERUF = { vt: VT_FAECHER, but: BUT_FAECHER };
const ALLE = Object.values(JE_BERUF).flat();

export const faecher = () => JE_BERUF[BERUF.id];
// Fächer im Lexikon: die eigenen und die der Veranstaltungstechnik, die zum Beruf passen
export const lexikonFaecher = () => [...faecher(), ...VT_FAECHER.filter((f) => (BERUF.lexikon || []).includes(f.id))];
// Eintrag zeigen? Ohne Fach oder mit unbekanntem Fach immer, sonst wäre er nirgends zu finden
export const imLexikon = (e) => !fachById[e.fach] || lexikonFaecher().some((f) => f.id === e.fach);

// Technikfächer, die alle Berufe lernen: für Spiele zwischen Berufen
const GEMEINSAM = new Set(VT_FAECHER.map((f) => f.id).filter((id) => id !== 'wirtschaft' && BERUFE.slice(1).every((b) => (b.lexikon || []).includes(id))));
export const gemeinsam = (e) => GEMEINSAM.has(e.fach);

const STANDARD = { lf1: 'elektro', lf2: 'elektro', lf3: 'planorg', lf4: 'montage', lf5: 'licht', lf6: 'medien', lf7: 'montage', lf8: 'ton', lf9: 'planorg', lf10: 'elektro', lf11: 'planorg', wiso: 'wirtschaft' };

export const fachById = Object.fromEntries(ALLE.map((f) => [f.id, f]));

// Fach zu Lernfeld und Thema
export function fachVon(lf, topic) {
  const liste = JE_BERUF[berufVonLf(lf)];
  for (const f of liste) {
    const t = f.themen[lf];
    if (t && t !== '*' && t.includes(topic)) return f.id;
  }
  for (const f of liste) if (f.themen[lf] === '*') return f.id;
  return STANDARD[lf] || 'planorg';
}

// Themen eines Fachs mit ihren Aufgaben: [{ lf, topic, items }]
export function themenImFach(fachId, items) {
  const m = new Map();
  for (const it of items) {
    if (fachVon(it.lf, it.topic) !== fachId) continue;
    const k = it.lf + '|' + it.topic;
    if (!m.has(k)) m.set(k, { lf: it.lf, topic: it.topic, items: [] });
    m.get(k).items.push(it);
  }
  return [...m.values()].sort((a, b) => a.lf.localeCompare(b.lf, 'de', { numeric: true }) || a.topic.localeCompare(b.topic, 'de'));
}
