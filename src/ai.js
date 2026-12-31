// Claude-Anbindung über die Claude-Seite (capability "sample").
// Austauschbar gehalten: später kann hier ein eigener API-Schlüssel stehen.
import { BERUF, FIELDS, fieldLabel } from './data/curriculum.js';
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

// Einheitliche Aufgabenliste aus Claudes Antwort.
export function toItems(r) {
  const arr = (x) => (Array.isArray(x) ? x : []);
  const base = (k, type) => ({ type, q: String(k.q), a: String(k.a), erkl: String(k.erkl || ''), calc: !!k.rechnen, quelle: String(k.quelle || '').slice(0, 160) });
  return [
    ...arr(r.mc)
      .filter((k) => k && k.q && k.a && arr(k.falsch).length >= 2)
      .map((k) => ({ ...base(k, 'mc'), calc: false, options: [String(k.a), ...arr(k.falsch).slice(0, 3).map(String)] })),
    ...arr(r.karten).filter((k) => k && k.q && k.a).map((k) => base(k, 'card')),
    ...arr(r.offene).filter((k) => k && k.q && k.a).map((k) => base(k, 'open')),
  ];
}

const fieldList = () => FIELDS.map((f) => `${f.id} = ${fieldLabel(f)} ${f.title} (Themen: ${f.topics.join('; ')})`).join('\n');
const ERRORS = KNOWN_ERRORS.map(([w, r]) => `- falsch: "${w}" → richtig: ${r}`).join('\n');

const rolle = () => `Du bist Prüfer und Lerncoach für die IHK-Abschlussprüfung "${BERUF.name}" (Deutschland). Antworte auf Deutsch, sachlich und knapp. Normen, Grenzwerte und Formeln nur nennen, wenn du sicher bist; sonst als "prüfen" kennzeichnen.`;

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
  const prompt = `${rolle()}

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
- Jede Frage muss für sich verständlich sein: nenne den Zusammenhang (Gerät, Situation, Norm) in der Frage selbst, nie nur "dies" oder "das oben".
- Zu jeder Aufgabe gehört "erkl": 1-3 Sätze, warum das so ist, mit einem Praxisbeispiel oder einer Merkhilfe. Nicht nur die Formel wiederholen.
- Zu jeder Aufgabe gehört "quelle": bei Aufgaben aus Material die Überschrift oder Stelle im Material (z. B. "Abschnitt RCD"), sonst das Gesetz, die Norm oder Regel (z. B. "DIN VDE 0100-520").
- "rechnen": true, wenn man zum Lösen Stift, Papier oder Taschenrechner braucht, sonst false.
- Multiple Choice (mc): leichte Einstiegsfragen, eine richtige Antwort "a" und drei plausible falsche in "falsch".
- Karteikarten (karten): eine klare Frage, kurze eindeutige Antwort. Rechenfragen mit Rechenweg in der Antwort.
- Offene Fragen (offene): Prüfungsstil "Nenne/Beschreibe/Plane", Musterlösung mit Punkteverteilung, zusammen 10 Punkte, z. B. "… (2 P)".
- Übernimm nichts blind. Bekannte Fehler in Lernzetteln:
${ERRORS}
- Widerspricht das Material dem Stand der Technik, schreib die richtige Fassung und nenne die Stelle unter "zweifel".`;

export async function analyzeMaterial({ text, images, name }) {
  const prompt = `${rolle()}

Hier ist ${images && images.length ? 'ein Foto/Scan' : 'ein Ausschnitt'} aus den Lernzetteln eines Azubis (Datei: ${name || 'ohne Namen'}).
Ordne es einem Lernfeld zu und mach daraus eine kurze Lektion und Übungsaufgaben.

Lernfelder (id = Name):
${fieldList()}

${ITEM_RULES}

${text ? `Material:\n"""\n${text}\n"""` : 'Das Material steht im Bild. Lies den Text vollständig ab.'}

Gib nur JSON zurück:
{"titel": "kurzer Titel", "lf": eine der ids oben, "thema": "eines der Themen des Lernfelds oder ein kurzes eigenes", "text": ${images && images.length ? '"der abgelesene Text, sinngemäß vollständig"' : '""'}, "punkte": ["Kernaussage", ...höchstens 10], "mc": [{"q": "...", "a": "...", "falsch": ["...", "...", "..."], "erkl": "...", "quelle": "..."}], "karten": [{"q": "...", "a": "...", "erkl": "...", "rechnen": false, "quelle": "..."}], "offene": [{"q": "...", "a": "Musterlösung mit Punkten", "erkl": "...", "rechnen": false, "quelle": "..."}], "zweifel": [{"stelle": "...", "korrektur": "..."}]}
Höchstens 4 Multiple-Choice-Fragen, 12 Karten und 3 offene Fragen.`;
  const r = await askJson(prompt, { modelTier: 'complex', images: images && images.length ? images : undefined });
  const lf = FIELDS.some((f) => f.id === r.lf) ? r.lf : FIELDS[0].id;
  const arr = (x) => (Array.isArray(x) ? x : []);
  return {
    titel: String(r.titel || name || 'Material'),
    lf,
    thema: String(r.thema || ''),
    text: String(r.text || ''),
    punkte: arr(r.punkte).map(String),
    items: toItems(r),
    zweifel: arr(r.zweifel).filter((z) => z && z.stelle).map((z) => ({ stelle: String(z.stelle), korrektur: String(z.korrektur || '') })),
  };
}

// Zweite Prüfung jeder KI-Aufgabe, bevor sie gespeichert wird.
export async function checkItems(items) {
  if (!items.length) return [];
  const label = { open: 'offen', card: 'Karte', mc: 'Auswahl' };
  const list = items
    .map((it, i) => `${i}. [${label[it.type]}] F: ${it.q}\n   A: ${it.a}${it.options ? `\n   Falsche Optionen: ${it.options.slice(1).join(' | ')}` : ''}\n   Erklärung: ${it.erkl || '-'}`)
    .join('\n');
  const prompt = `${rolle()}

Prüfe diese Übungsaufgaben auf fachliche Fehler (Formeln, Einheiten, Normen, Grenzwerte, Rechenergebnisse). Rechne Rechenaufgaben nach. Bei Auswahlfragen darf keine falsche Option ebenfalls richtig sein. Ist eine Frage ohne Zusammenhang unverständlich, formuliere sie so um, dass sie für sich steht.

${list}

Gib nur JSON zurück: {"ergebnis": [{"i": Nummer, "ok": true|false, "q": "korrigierte Frage oder leer", "a": "korrigierte Antwort oder leer", "grund": "kurz"}]}
Liste nur Aufgaben mit ok=false auf.`;
  const r = await askJson(prompt, { modelTier: 'complex' });
  return Array.isArray(r.ergebnis) ? r.ergebnis : [];
}

// Lücke im Lehrplan mit einer kurzen Lektion füllen (klar als KI-Inhalt markiert).
export async function lessonForGap(field, topic) {
  const prompt = `${rolle()}

Schreibe eine kurze Lektion zum Thema "${topic}" im ${fieldLabel(field)} "${field.title}" für die schriftliche Abschlussprüfung. Stütze dich auf amtliche Regeln (Gesetze, DGUV, DIN VDE, MVStättV), nenne sie beim Namen.

${ITEM_RULES}

Gib nur JSON zurück:
{"titel": "...", "punkte": ["Kernaussage", ... 5-8], "mc": [{"q": "...", "a": "...", "falsch": ["...", "...", "..."], "erkl": "...", "quelle": "..."}], "karten": [{"q": "...", "a": "...", "erkl": "...", "rechnen": false, "quelle": "..."}], "offene": [{"q": "...", "a": "Musterlösung mit Punkten", "erkl": "...", "rechnen": false, "quelle": "..."}], "quellen": ["Name der Regel", ...]}
2 bis 3 Multiple-Choice-Fragen, 6 bis 8 Karten und 1 offene Frage.`;
  const r = await askJson(prompt, { modelTier: 'complex' });
  const arr = (x) => (Array.isArray(x) ? x : []);
  return {
    titel: String(r.titel || topic),
    punkte: arr(r.punkte).map(String),
    items: toItems(r),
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
    if (r.a) {
      if (it.options) it.options = [String(r.a), ...it.options.slice(1).filter((o) => o !== String(r.a))];
      it.a = String(r.a);
    }
    it.checkNote = String(r.grund || 'Von der Prüfung korrigiert');
  }
  return out;
}

// Ausführliche Erklärung mit Beispiel zu einer Aufgabe.
export async function explainMore(it) {
  const sample = await getSample();
  if (!sample) throw { code: 'not_granted', message: 'Claude ist hier nicht verfügbar.' };
  const prompt = `${rolle()}

Ein Azubi lernt für die Abschlussprüfung und versteht diese Aufgabe noch nicht richtig.
Thema: ${it.topic}
Frage: ${it.q}
Lösung: ${it.a}
${it.erkl ? 'Kurze Erklärung: ' + it.erkl : ''}

Erkläre in höchstens 120 Wörtern, warum die Lösung stimmt. Gib ein konkretes Beispiel aus ${BERUF.gebiet}${it.calc ? ' und rechne es Schritt für Schritt mit Einheiten vor' : ''}, und zum Schluss eine kurze Merkhilfe. Nur Fließtext und einfache Zeilenumbrüche, kein Markdown.`;
  const r = await sample(prompt, { modelTier: 'default' });
  return r.text.trim();
}

// Frische Fragen für „Einfach lernen“, ohne die vorhandenen zu wiederholen.
export async function freshQuestions(field, knownQuestions, { noCalc } = {}) {
  const prompt = `${rolle()}

Schreibe neue Übungsaufgaben für ${fieldLabel(field)} "${field.title}" (Themen: ${field.topics.join('; ')}).
Wiederhole keine dieser vorhandenen Fragen:
${knownQuestions.slice(0, 60).map((q) => '- ' + q).join('\n')}

${ITEM_RULES}
${noCalc ? '- Keine Rechenaufgaben: der Azubi ist unterwegs ohne Stift und Papier.' : ''}

Gib nur JSON zurück:
{"mc": [{"q": "...", "a": "...", "falsch": ["...", "...", "..."], "erkl": "...", "thema": "...", "quelle": "..."}], "karten": [{"q": "...", "a": "...", "erkl": "...", "rechnen": false, "thema": "...", "quelle": "..."}]}
2 Multiple-Choice-Fragen und 4 Karten. "thema" ist eines der Themen des Lernfelds.`;
  const r = await askJson(prompt, { modelTier: 'default' });
  const topics = new Map([...arr2(r.mc), ...arr2(r.karten)].map((k) => [k.q, k.thema]));
  return toItems(r).map((it) => ({ ...it, topic: field.topics.includes(topics.get(it.q)) ? topics.get(it.q) : field.topics[0] }));
}

function arr2(x) {
  return Array.isArray(x) ? x.filter((k) => k && k.q) : [];
}

// Inhaltsverzeichnis der Formelsammlung per Foto lesen und Formeln Seiten zuordnen.
export async function readTocPages(images, formulas) {
  const list = formulas.map((f) => `${f.key}: ${f.name} (${f.f})`).join('\n');
  const prompt = `Auf den Fotos ist das Inhaltsverzeichnis (oder Stichwortverzeichnis) einer Formelsammlung für Veranstaltungstechnik.
Ordne jeder dieser Formeln die Seite zu, auf der sie laut Verzeichnis steht. Nur Seiten, die du im Bild wirklich lesen kannst; sonst weglassen.

${list}

Gib nur JSON zurück: {"seiten": {"key": "Seitenzahl", ...}}`;
  const r = await askJson(prompt, { modelTier: 'complex', images });
  const out = {};
  for (const [k, v] of Object.entries((r && r.seiten) || {})) if (formulas.some((f) => f.key === k) && String(v).trim()) out[k] = String(v).trim().slice(0, 12);
  return out;
}
