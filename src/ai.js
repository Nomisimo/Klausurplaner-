// Claude-Anbindung über die Claude-Seite (capability "sample").
// Austauschbar gehalten: später kann hier ein eigener API-Schlüssel stehen.
import { FIELDS, fieldLabel } from './data/curriculum.js';
import { KNOWN_ERRORS } from './data/basis.js';

let samplePromise;
export function getSample() {
  if (!samplePromise) {
    const c = typeof window !== 'undefined' ? window.claude : null;
    samplePromise = c && c.use ? c.use('sample').catch(() => null) : Promise.resolve(null);
  }
  return samplePromise;
}

export function aiError(e) {
  if (!e) return 'Unbekannter Fehler.';
  if (e.code === 'not_granted') return 'Claude ist für diese Seite nicht freigegeben.';
  if (e.code === 'rate_limited') return 'Claude-Nutzungslimit erreicht. Versuch es später noch einmal.';
  return e.message || String(e);
}

const FIELD_LIST = FIELDS.map((f) => `${f.id} = ${fieldLabel(f)} ${f.title} (Themen: ${f.topics.join('; ')})`).join('\n');
const ERRORS = KNOWN_ERRORS.map(([w, r]) => `- falsch: "${w}" → richtig: ${r}`).join('\n');

const ROLE = `Du bist Prüfer und Lerncoach für die IHK-Abschlussprüfung "Fachkraft für Veranstaltungstechnik" (Deutschland). Antworte auf Deutsch, sachlich und knapp. Normen, Grenzwerte und Formeln nur nennen, wenn du sicher bist; sonst als "prüfen" kennzeichnen.`;

async function askJson(prompt, opts = {}) {
  const sample = await getSample();
  if (!sample) throw { code: 'not_granted', message: 'Claude ist hier nicht verfügbar.' };
  try {
    return await sample.json(prompt, { modelTier: 'default', ...opts });
  } catch (e) {
    if (e && e.text) {
      const m = e.text.match(/\{[\s\S]*\}/);
      if (m) return JSON.parse(m[0]);
    }
    throw e;
  }
}

export async function gradeOpen({ q, a, answer }) {
  const prompt = `${ROLE}

Bewerte die Antwort eines Prüflings auf eine offene Prüfungsaufgabe mit 0 bis 10 Punkten, wie ein IHK-Prüfer. Halte dich an die Musterlösung und deren Punkteverteilung; gleichwertige richtige Antworten zählen auch.

Aufgabe: ${q}
Musterlösung: ${a}
Antwort des Prüflings: ${answer || '(keine Antwort)'}

Gib nur JSON zurück:
{"punkte": Zahl 0-10, "begruendung": "2-3 Sätze", "fehlt": ["was fehlte oder falsch war"], "ursache": "wissen" | "formel" | "einheit" | "gelesen" | null}
ursache: wissen = Wissen fehlt, formel = Formel verwechselt, einheit = Einheit falsch, gelesen = Aufgabe falsch gelesen, null bei 9-10 Punkten.`;
  const r = await askJson(prompt);
  return {
    punkte: Math.max(0, Math.min(10, Math.round(Number(r.punkte) || 0))),
    begruendung: String(r.begruendung || ''),
    fehlt: Array.isArray(r.fehlt) ? r.fehlt.map(String) : [],
    ursache: ['wissen', 'formel', 'einheit', 'gelesen'].includes(r.ursache) ? r.ursache : null,
  };
}

const ITEM_RULES = `Regeln für Aufgaben:
- Karteikarten (karten): eine klare Frage, kurze eindeutige Antwort. Rechenfragen mit Rechenweg in der Antwort.
- Offene Fragen (offene): Prüfungsstil "Nenne/Beschreibe/Plane", Musterlösung mit Punkteverteilung, zusammen 10 Punkte, z. B. "… (2 P)".
- Übernimm nichts blind. Bekannte Fehler in Lernzetteln:
${ERRORS}
- Widerspricht das Material dem Stand der Technik, schreib die richtige Fassung und nenne die Stelle unter "zweifel".`;

export async function analyzeMaterial({ text, images, name }) {
  const prompt = `${ROLE}

Hier ist ${images && images.length ? 'ein Foto/Scan' : 'ein Ausschnitt'} aus den Lernzetteln eines Azubis (Datei: ${name || 'ohne Namen'}).
Ordne es einem Lernfeld zu und mach daraus eine kurze Lektion und Übungsaufgaben.

Lernfelder (id = Name):
${FIELD_LIST}

${ITEM_RULES}

${text ? `Material:\n"""\n${text}\n"""` : 'Das Material steht im Bild. Lies den Text vollständig ab.'}

Gib nur JSON zurück:
{"titel": "kurzer Titel", "lf": "lf1".."lf11" oder "wiso", "thema": "eines der Themen des Lernfelds oder ein kurzes eigenes", "text": ${images && images.length ? '"der abgelesene Text, sinngemäß vollständig"' : '""'}, "punkte": ["Kernaussage", ...höchstens 10], "karten": [{"q": "...", "a": "..."}], "offene": [{"q": "...", "a": "Musterlösung mit Punkten"}], "zweifel": [{"stelle": "...", "korrektur": "..."}]}
Höchstens 12 Karten und 3 offene Fragen.`;
  const r = await askJson(prompt, { modelTier: 'complex', images: images && images.length ? images : undefined });
  const lf = FIELDS.some((f) => f.id === r.lf) ? r.lf : 'lf1';
  const arr = (x) => (Array.isArray(x) ? x : []);
  return {
    titel: String(r.titel || name || 'Material'),
    lf,
    thema: String(r.thema || ''),
    text: String(r.text || ''),
    punkte: arr(r.punkte).map(String),
    karten: arr(r.karten).filter((k) => k && k.q && k.a).map((k) => ({ q: String(k.q), a: String(k.a) })),
    offene: arr(r.offene).filter((k) => k && k.q && k.a).map((k) => ({ q: String(k.q), a: String(k.a) })),
    zweifel: arr(r.zweifel).filter((z) => z && z.stelle).map((z) => ({ stelle: String(z.stelle), korrektur: String(z.korrektur || '') })),
  };
}

// Zweite Prüfung jeder KI-Aufgabe, bevor sie gespeichert wird.
export async function checkItems(items) {
  if (!items.length) return [];
  const list = items.map((it, i) => `${i}. [${it.type === 'open' ? 'offen' : 'Karte'}] F: ${it.q}\n   A: ${it.a}`).join('\n');
  const prompt = `${ROLE}

Prüfe diese Übungsaufgaben auf fachliche Fehler (Formeln, Einheiten, Normen, Grenzwerte, Rechenergebnisse). Rechne Rechenaufgaben nach.

${list}

Gib nur JSON zurück: {"ergebnis": [{"i": Nummer, "ok": true|false, "q": "korrigierte Frage oder leer", "a": "korrigierte Antwort oder leer", "grund": "kurz"}]}
Liste nur Aufgaben mit ok=false auf.`;
  const r = await askJson(prompt, { modelTier: 'complex' });
  return Array.isArray(r.ergebnis) ? r.ergebnis : [];
}

// Lücke im Lehrplan mit einer kurzen Lektion füllen (klar als KI-Inhalt markiert).
export async function lessonForGap(field, topic) {
  const prompt = `${ROLE}

Schreibe eine kurze Lektion zum Thema "${topic}" im ${fieldLabel(field)} "${field.title}" für die schriftliche Abschlussprüfung. Stütze dich auf amtliche Regeln (Gesetze, DGUV, DIN VDE, MVStättV), nenne sie beim Namen.

${ITEM_RULES}

Gib nur JSON zurück:
{"titel": "...", "punkte": ["Kernaussage", ... 5-8], "karten": [{"q": "...", "a": "..."}], "offene": [{"q": "...", "a": "Musterlösung mit Punkten"}], "quellen": ["Name der Regel", ...]}
6 bis 8 Karten und 1 offene Frage.`;
  const r = await askJson(prompt, { modelTier: 'complex' });
  const arr = (x) => (Array.isArray(x) ? x : []);
  return {
    titel: String(r.titel || topic),
    punkte: arr(r.punkte).map(String),
    karten: arr(r.karten).filter((k) => k && k.q && k.a).map((k) => ({ q: String(k.q), a: String(k.a) })),
    offene: arr(r.offene).filter((k) => k && k.q && k.a).map((k) => ({ q: String(k.q), a: String(k.a) })),
    quellen: arr(r.quellen).map(String),
  };
}

export async function applyCheck(items) {
  const res = await checkItems(items);
  const out = items.map((it) => ({ ...it }));
  for (const r of res) {
    const it = out[Number(r.i)];
    if (!it || r.ok) continue;
    if (r.q) it.q = String(r.q);
    if (r.a) it.a = String(r.a);
    it.checkNote = String(r.grund || 'Von der Prüfung korrigiert');
  }
  return out;
}
