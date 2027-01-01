// Lexikon aus allen Inhalten: eingebaute Einträge, Server-Einträge und Begriffe aus den Aufgaben.
// Läuft im Gerät, deine importierten Aufgaben bleiben also bei dir.
import { fachVon } from './data/faecher.js';
import { istBildfrage } from './zeichenbild.js';

const MUSTER = [
  /^was (?:ist|sind|bezeichnet man als|versteht man unter|bedeutet|bedeuten|meint man mit|heißt|beschreibt)\s+(?:ein(?:e|en|er)?\s+|der\s+|die\s+|das\s+|den\s+|unter\s+)?(.{2,60}?)\s*\??$/i,
  /^(?:erkläre|erläutere|definiere|beschreibe)\s+(?:kurz\s+)?(?:den begriff|die begriffe|den|die|das)?\s*[„"]?(.{2,60}?)[“"]?\s*\.?$/i,
  /^wofür steht (?:die abkürzung\s+|der begriff\s+)?[„"]?(.{1,40}?)[“"]?\s*\??$/i,
  /^was versteht man unter\s+(?:einer?m?\s+|dem\s+|der\s+)?[„"]?(.{2,60}?)[“"]?\s*\??$/i,
];

// Text eines Eintrags in Blöcke zerlegen: { art: 'titel' | 'absatz', text } oder { art: 'liste' | 'schritte', punkte }
export function textBloecke(text) {
  const out = [];
  for (const b of String(text || '').split(/\n\s*\n/)) {
    const zeilen = b.split('\n').filter((z) => z.trim());
    while (zeilen.length && /^\s*##\s+\S/.test(zeilen[0])) out.push({ art: 'titel', text: zeilen.shift().replace(/^\s*##\s+/, '').trim() });
    if (!zeilen.length) continue;
    if (!zeilen.every((z) => /^\s*- /.test(z))) {
      out.push({ art: 'absatz', text: zeilen.join('\n') });
      continue;
    }
    const punkte = zeilen.map((z) => z.replace(/^\s*- /, ''));
    const schritte = punkte.length > 1 && punkte.every((p, i) => p.startsWith(`${i + 1}. `));
    out.push(schritte ? { art: 'schritte', punkte: punkte.map((p) => p.replace(/^\d+\. /, '')) } : { art: 'liste', punkte });
  }
  return out;
}

// „Limiter: Ratio sehr hoch“ → ['Limiter:', ' Ratio sehr hoch']. Lange Satzanfänge und Formeln bleiben normal.
export function mitBegriff(punkt) {
  const m = String(punkt).match(/^([^:=.!?]{1,40}:)(\s.+)$/s);
  return m ? [m[1], m[2]] : ['', String(punkt)];
}

export const ersterAbsatz = (text) => (textBloecke(text).find((b) => b.art === 'absatz') || {}).text || '';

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
    if (it.type === 'beschriften' || it.type === 'verbinden' || it.src === 'gen' || istBildfrage(it)) continue;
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

// Rechnungen und Fragen mit Ausgangslage sagen allein nichts
const alleinVerstaendlich = (it) => !it.calc && !it.kontext && !/\{\{|\bberechne|wie (?:groß|hoch|viele?)\b/i.test(it.q) && !/\{\{|=.*\d.*=/.test(it.a);

// Je Thema ein Merkzettel aus wenigen kurzen Fragen und Antworten. fragen: dasselbe als Paare für die Anzeige.
export function themenEintraege(items, max = 6) {
  const m = new Map();
  for (const it of items) {
    if (!it.topic || it.src === 'gen' || it.type === 'beschriften' || it.type === 'verbinden' || it.type === 'open' || istBildfrage(it)) continue;
    const a = String(it.a || '').trim();
    if (!a || a.length > 160 || String(it.q).length > 140 || !alleinVerstaendlich(it)) continue;
    const k = it.lf + '|' + it.topic;
    const e = m.get(k) || { id: 'thema:' + schluessel(k), titel: it.topic, fach: fachVon(it.lf, it.topic), stichworte: [it.topic], fragen: [], aufgaben: [], herkunft: 'aufgaben', art: 'thema', moodle: false };
    if (e.fragen.length < max) e.fragen.push([String(it.q).trim(), a.replace(/\n+/g, ' ')]);
    e.aufgaben.push(it.id);
    if (istMoodle(it)) e.moodle = true;
    m.set(k, e);
  }
  return [...m.values()]
    .filter((e) => e.fragen.length >= 2)
    .map(({ moodle, ...e }) => ({ ...e, ...(moodle ? { herkunft: 'moodle' } : {}), text: e.fragen.map(([f, a]) => `- ${f} → ${a}`).join('\n') }));
}

const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Aufgaben, in denen ein Eintrag vorkommt
export function aufgabenZu(e, items, max = 50) {
  const verlinkt = items.filter((it) => it.lexikon && it.lexikon.includes(e.id));
  if (e.aufgaben && e.aufgaben.length) {
    const ids = new Set(e.aufgaben);
    const direkt = items.filter((it) => ids.has(it.id));
    if (direkt.length) return direkt.slice(0, max);
  }
  const woerter = [e.titel, ...(e.stichworte || [])].filter((w) => w && w.length >= 3);
  if (!woerter.length) return verlinkt.slice(0, max);
  const re = new RegExp(`(^|[^\\p{L}])(${woerter.map(esc).join('|')})($|[^\\p{L}])`, 'iu');
  const dazu = items.filter((it) => !verlinkt.includes(it) && re.test(it.q + ' ' + (it.a || '')));
  return [...verlinkt, ...dazu].slice(0, max);
}

// Alle Einträge zusammen: eingebaute und Server-Einträge gehen vor gleichnamigen aus Aufgaben
export function lexikonGesamt(kuratiert, items) {
  const titel = new Set(kuratiert.map((e) => schluessel(e.titel)));
  const auto = lexikonAusAufgaben(items).filter((e) => !titel.has(schluessel(e.titel)));
  return [...kuratiert, ...auto].sort((a, b) => a.titel.localeCompare(b.titel, 'de'));
}

// Stichwort als ganzes Wort (Groß-/Kleinschreibung egal). Die Ausdrücke werden zwischengespeichert,
// weil bei jeder Aufgabe alle Einträge geprüft werden.
const reCache = new Map();
function wortRe(w) {
  let re = reCache.get(w);
  if (!re) {
    re = new RegExp(`(^|[^\\p{L}0-9])${esc(w)}($|[^\\p{L}0-9])`, 'iu');
    reCache.set(w, re);
  }
  return re;
}
const woerterVon = (e) => [e.titel, ...(e.stichworte || [])].filter((w) => w && String(w).trim().length >= 2);

// Einträge, deren Titel oder Stichworte im Text vorkommen
export function passendeEintraege(eintraege, text) {
  const t = String(text || '');
  if (!t) return [];
  return eintraege.filter((e) => woerterVon(e).some((w) => wortRe(w).test(t)));
}

// Wörter, die in vielen Themen nebenbei vorkommen. Sie zählen nur, wenn der Eintrag zum Thema der Aufgabe gehört.
const ALLERWELT = new Set(
  ['Leistung', 'Spannung', 'Widerstand', 'Stromstärke', 'Watt', 'Traverse', 'Kettenzug', 'Kettenzüge', 'symmetrisch', 'unsymmetrisch', 'Phasen', 'CEE', 'Schutzleiter', 'Neutralleiter', 'Außenleiter', 'Wartung', 'Verbesserung', 'Ratio', 'Release', 'Gain', 'Kugel', 'Niere', 'Acht', 'Delay', 'Pegel', 'dB', 'Unterweisung', 'Einweisung', 'Puffer', 'Vorgang', 'Premiere', 'Soundcheck', 'Get-in', 'Betreiber', 'Besitz', 'Eigentum', 'Urlaub', 'Rampe', 'Dunst', 'Node', 'Kontrast', 'Güte', 'LE', 'Insert', 'Schuko', 'Lautsprecher', 'Lautsprechern', 'Mischpult', 'Mbit/s', 'Gbit/s', 'Duplex', 'Zufriedenheit', 'Leuchtmittel', 'Kurzschluss', 'Überlast', 'Appell', 'S3', 'C1', 'IHK', 'Leitern', 'Fettbrand', 'Beleuchtungsstärke', 'Klinke', 'XLR', 'Multicore', 'Traversen', 'DIN VDE 0100', 'Kündigung', 'Betriebsstrom', 'Dispo'].map((w) => w.toLowerCase()),
);

// Lexikon-Einträge zu einer Aufgabe, bester zuerst:
// 1. Hat die Aufgabe eigene Verweise (Feld „lexikon“, Liste von ids), gelten nur diese.
// 2. Sonst Einträge zum Thema der Aufgabe, deren Stichwort in Frage, Antwort oder Erklärung steht, und Einträge
//    anderer Themen nur bei einem eindeutigen Stichwort in der Frage. Falsche Antworten zählen nie.
// 3. Passt nichts davon, ein einzelner Eintrag zum Thema.
export function eintraegeFuerAufgabe(eintraege, it, max = 3) {
  if (!it) return [];
  const byId = new Map(eintraege.map((e) => [e.id, e]));
  const verlinkt = [...new Set((it.lexikon || []).map((id) => byId.get(id)).filter(Boolean))];
  if (verlinkt.length) return verlinkt.slice(0, max);
  const felder = [
    [it.q, 3],
    [it.a, 2],
    [it.erkl, 1],
    [it.kontext, 1],
  ].filter(([t]) => t);
  const zumThema = (e) => !!(e.themen && e.themen.includes(it.topic));
  const treffer = [];
  for (const e of eintraege) {
    const thema = zumThema(e);
    let best = 0;
    for (const w of woerterVon(e)) {
      if (!thema && ALLERWELT.has(String(w).toLowerCase())) continue;
      const re = wortRe(w);
      for (const [t, g] of thema ? felder : felder.filter(([, g]) => g === 3)) {
        const punkte = g + Math.min(String(w).length, 30) / 60;
        if (punkte > best && re.test(t)) best = punkte;
      }
    }
    if (best) treffer.push([e, best + (thema ? 0.5 : 0)]);
  }
  if (treffer.length) return treffer.sort((a, b) => b[1] - a[1]).slice(0, max).map(([e]) => e);
  const ersatz = eintraege.find((e) => zumThema(e) && !e.zeichen);
  return ersatz ? [ersatz] : [];
}

// Einträge eines Themas (für Übersichten)
export const eintraegeZumThema = (eintraege, thema) => eintraege.filter((e) => e.themen && e.themen.includes(thema));
