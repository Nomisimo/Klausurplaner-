// Lexikon aus allen Inhalten: eingebaute Einträge, Server-Einträge und Begriffe aus den Aufgaben.
// Läuft im Gerät, deine importierten Aufgaben bleiben also bei dir.
import { fachVon } from './data/faecher.js';

const MUSTER = [
  /^was (?:ist|sind|bezeichnet man als|versteht man unter|bedeutet|bedeuten|meint man mit|heißt|beschreibt)\s+(?:ein(?:e|en|er)?\s+|der\s+|die\s+|das\s+|den\s+|unter\s+)?(.{2,60}?)\s*\??$/i,
  /^(?:erkläre|erläutere|definiere|beschreibe)\s+(?:kurz\s+)?(?:den begriff|die begriffe|den|die|das)?\s*[„"]?(.{2,60}?)[“"]?\s*\.?$/i,
  /^wofür steht (?:die abkürzung\s+|der begriff\s+)?[„"]?(.{1,40}?)[“"]?\s*\??$/i,
  /^was versteht man unter\s+(?:einer?m?\s+|dem\s+|der\s+)?[„"]?(.{2,60}?)[“"]?\s*\??$/i,
];

export function begriffAus(q) {
  const t = String(q || '').trim().replace(/\s+/g, ' ');
  if (t.length > 110) return null;
  for (const m of MUSTER) {
    const r = t.match(m);
    if (r) {
      const b = r[1]
        .split(/,\s*(?:und|was|wozu|wann|wie|warum)\b/i)[0]
        .replace(/^[„"]|[“"]$/g, '')
        .replace(/\s*\(.*\)$/, '')
        .replace(/^(?:die\s+)?(?:angabe|bezeichnung|abkürzung)\s+[„"]?/i, '')
        .replace(/[„“"]/g, '')
        .trim();
      if (b.split(' ').length <= 6 && /^[\p{Lu}0-9]/u.test(b) && !/^(Grund|In |Ein |Eine )/.test(b) && !/\b(hier|diese[mrs]?|folgende)\b/i.test(b)) return b;
    }
  }
  return null;
}

export const istMoodle = (it) => /moodle|lms\.lernen\.hamburg/i.test(String((it && it.quelle) || ''));

const schluessel = (s) => String(s).toLowerCase().replace(/[^a-zäöüß0-9]+/g, '');

export function lexikonAusAufgaben(items) {
  const m = new Map();
  for (const it of items) {
    if (it.type === 'beschriften' || it.src === 'gen') continue;
    const b = begriffAus(it.q);
    if (!b || !it.a) continue;
    const k = schluessel(b);
    if (!k) continue;
    const e = m.get(k) || { id: 'aufgabe:' + k, titel: b, fach: fachVon(it.lf, it.topic), stichworte: [b], texte: [], quellen: new Set(), aufgaben: [], herkunft: 'aufgaben' };
    const text = String(it.a).trim() + (it.erkl ? '\n\n' + String(it.erkl).trim() : '');
    if (e.texte.length < 2 && !e.texte.includes(text)) e.texte.push(text);
    if (it.quelle) e.quellen.add(it.quelle);
    if (istMoodle(it)) e.herkunft = 'moodle';
    e.aufgaben.push(it.id);
    m.set(k, e);
  }
  const begriffe = [...m.values()].map(({ texte, quellen, ...e }) => ({ ...e, text: texte.join('\n\n'), quelle: [...quellen].slice(0, 3).join('; ') }));
  return [...begriffe, ...themenEintraege(items)];
}

// Je Thema ein Merkzettel aus den kurzen Fragen und Antworten
export function themenEintraege(items, max = 10) {
  const m = new Map();
  for (const it of items) {
    if (!it.topic || it.src === 'gen' || it.type === 'beschriften' || it.type === 'open') continue;
    const a = String(it.a || '').trim();
    if (!a || a.length > 220 || String(it.q).length > 160) continue;
    const k = it.lf + '|' + it.topic;
    const e = m.get(k) || { id: 'thema:' + schluessel(k), titel: it.topic, fach: fachVon(it.lf, it.topic), stichworte: [it.topic], zeilen: [], aufgaben: [], herkunft: 'aufgaben', art: 'thema', moodle: false };
    if (e.zeilen.length < max) e.zeilen.push(`- ${String(it.q).trim()} → ${a.replace(/\n+/g, ' ')}`);
    e.aufgaben.push(it.id);
    if (istMoodle(it)) e.moodle = true;
    m.set(k, e);
  }
  return [...m.values()]
    .filter((e) => e.zeilen.length >= 2)
    .map(({ zeilen, moodle, ...e }) => ({ ...e, ...(moodle ? { herkunft: 'moodle' } : {}), text: 'Das Wichtigste aus den Aufgaben zu diesem Thema:\n\n' + zeilen.join('\n') }));
}

const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Aufgaben, in denen ein Eintrag vorkommt
export function aufgabenZu(e, items, max = 50) {
  if (e.aufgaben && e.aufgaben.length) {
    const ids = new Set(e.aufgaben);
    const direkt = items.filter((it) => ids.has(it.id));
    if (direkt.length) return direkt.slice(0, max);
  }
  const woerter = [e.titel, ...(e.stichworte || [])].filter((w) => w && w.length >= 3);
  if (!woerter.length) return [];
  const re = new RegExp(`(^|[^\\p{L}])(${woerter.map(esc).join('|')})($|[^\\p{L}])`, 'iu');
  return items.filter((it) => re.test(it.q + ' ' + (it.a || ''))).slice(0, max);
}

// Alle Einträge zusammen: eingebaute und Server-Einträge gehen vor gleichnamigen aus Aufgaben
export function lexikonGesamt(kuratiert, items) {
  const titel = new Set(kuratiert.map((e) => schluessel(e.titel)));
  const auto = lexikonAusAufgaben(items).filter((e) => !titel.has(schluessel(e.titel)));
  return [...kuratiert, ...auto].sort((a, b) => a.titel.localeCompare(b.titel, 'de'));
}
