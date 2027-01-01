// Lokaler Antwort-Abgleich, läuft komplett im Gerät.
// Stufe 0: Schlüsselwörter (sofort, ohne Download).
// Stufe 1: Bedeutungs-Abgleich mit einem kleinen Satz-Modell (paraphrase-multilingual-MiniLM-L12-v2,
//          über Transformers.js, einmal ca. 120 MB, danach im Browser-Cache). Web und Desktop.
// Stufe 2: Mini-LLM (Qwen2.5-1.5B-Instruct über WebLLM, ca. 1 GB, braucht WebGPU) nur für Feedback-Text, nur am PC.
// Die Bibliotheken kommen erst beim Einschalten vom CDN, die App-Datei bleibt klein.
import { BERUF } from './data/curriculum.js';
import { schluesselwoerter } from './arbeitsblatt.js';

export const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/dist/transformers.min.js';
export const EMBED_MODELL = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
export const WEBLLM_URL = 'https://esm.run/@mlc-ai/web-llm@0.2';
export const LLM_MODELL = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';

// import() einer URL, ohne dass der Bundler sie einpacken will
const ladeModul = (url) => new Function('u', 'return import(u)')(url);

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');

export function cosinus(a, b) {
  let s = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    s += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? s / Math.sqrt(na * nb) : 0;
}

// Schlüsselwort-Abdeckung 0 bis 1 und was fehlt
export function stichwortCheck(antwort, loesung, stichworte) {
  const ws = stichworte && stichworte.length ? stichworte : schluesselwoerter(loesung, 8);
  if (!ws.length) return { anteil: 0, fehlend: [], gesamt: 0 };
  const t = norm(antwort);
  const da = ws.filter((w) => {
    const n = norm(w);
    return t.includes(n.slice(0, Math.max(4, n.length - 2)));
  });
  return { anteil: da.length / ws.length, fehlend: ws.filter((w) => !da.includes(w)), gesamt: ws.length };
}

// Punkte 0 bis 10 nur aus Schlüsselwörtern (ohne Sprachmodell).
// Fehlt mehr als ein Drittel der Stichwörter, gibt es höchstens 6 Punkte.
export function punkteAus({ anteil }) {
  let p = anteil * 10;
  if (anteil < 0.67) p = Math.min(p, 6);
  return Math.max(0, Math.min(10, Math.round(p)));
}

const woerterVon = (s) => norm(s).match(/[a-z0-9]{3,}/g) || [];

// Kommt das Wort schon in der Frage vor (auch gebeugt)? Solche Wörter abzuschreiben ist keine Leistung.
const inFrage = (wort, frage) => {
  const n = norm(wort);
  const stamm = n.slice(0, Math.max(4, n.length - 2));
  return woerterVon(frage).some((w) => w.startsWith(stamm));
};

// Vorspann wie „5 Punkte, z. B.:“ oder „Zum Beispiel:“ ist keine Aussage
const VORSPANN = /^\s*(?:\d+\s+Punkte\b,?\s*)?(?:z\.\s?B\.|zum Beispiel|Beispiele?)?\s*:\s*/i;
// Nebensätze gehören zur Aussage davor
const NEBENSATZ =
  '(?!(?:wenn|weil|dass|damit|falls|sodass|sobald|solange|bevor|nachdem|obwohl|während|indem|sondern|um)\\s' +
  '|(?:der|die|das|den|dem|denen|dessen|deren)\\s(?:der|die|das|den|dem|ein|eine|einen|einem|einer|sich|im|in|am|an|auf|aus|bei|mit|von|zum|zur|nicht|man|es)\\s)';
// In Klammern wird nicht getrennt
const KLAMMER = '(?![^(]*\\))';
const TRENNER = new RegExp(`(?:,\\s+${NEBENSATZ}|;\\s+|(?<!-)\\s+(?:und|sowie|oder|außerdem)\\s+)${KLAMMER}`, 'i');

// Text in Aussagen zerlegen: Sätze, Aufzählungen und mit „und“, „sowie“, Komma verbundene Teile.
// Abkürzungen wie „bzw.“ oder „z. B.“ beenden keinen Satz. Zu kurze Stücke hängen am vorigen.
// Überschriften wie „Sampling:“ sind keine eigene Aussage: Steht das Wort schon in der Frage, fällt
// es weg, sonst gehört es zur Aussage dahinter. Bei „Nennen Sie fünf …“ zählt auch ein einzelnes Wort.
export function teile(text, max = 10, frage = '') {
  const saetze = String(text || '')
    .replace(VORSPANN, '')
    .split(/\n+|\s*[•·]\s*|(?<=(?<!\b(?:bzw|ca|usw|evtl|ggf|inkl|vgl|etc|Nr|max|min|[A-Za-zÄÖÜäöü]))[.!?;:])\s+/)
    .map((x) => x.trim())
    .filter(Boolean);
  const out = [];
  const liste = verlangt(frage) > 0;
  let titel = '';
  for (const satz of saetze) {
    if (/^[^,;]+:$/.test(satz) && satz.split(/\s+/).length <= 3) {
      const ws = woerterVon(satz);
      if (!ws.length || !ws.every((w) => inFrage(w, frage))) titel += satz.slice(0, -1) + ' ';
      continue;
    }
    for (const stueck of satz.split(TRENNER)) {
      const rest = stueck.replace(/[.!?;:,\s]+$/, '').trim();
      if (!rest) continue;
      const t = titel + rest;
      titel = '';
      // Ein Beispiel am Ende ist keine verlangte Aussage
      if (out.length && /^(?:zum )?Beispiel\b/i.test(t)) continue;
      const woerter = t.split(/\s+/).filter((w) => /[A-Za-zÄÖÜäöüß0-9]{2}/.test(w)).length;
      if (out.length && !liste && (woerter < 2 || t.length < 8)) out[out.length - 1] += ' ' + t;
      else out.push(t);
    }
  }
  if (titel) out.push(titel.trim());
  return out.slice(0, max);
}

// „Nennen Sie fünf …“: So viele Punkte reichen, auch wenn die Musterlösung mehr aufzählt.
// Verlangt die Frage danach noch etwas anderes („… und erklären Sie …“), zählt alles (0).
const ZAHLEN = ['zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
export function verlangt(frage) {
  const m = String(frage || '').match(new RegExp(`\\bnennen?(?: sie)?(?: mindestens)? (${ZAHLEN.join('|')}|\\d+)\\s(.*)`, 'is'));
  if (!m || /\b(?:und|sowie)\b.*\b(?:erkl|beschreib|begründ|erläuter|nenn|gib|geben|ordne|wie|was|warum|wozu)/is.test(m[2])) return 0;
  const i = ZAHLEN.indexOf(m[1].toLowerCase());
  return i >= 0 ? i + 2 : Number(m[1]);
}

// Ab welcher Ähnlichkeit (Kosinus, Satz-Modell) eine Aussage als getroffen zählt: darunter 0, darüber voll.
// Sätze zum selben Thema liegen schon ohne gemeinsamen Inhalt bei etwa 0,3 bis 0,45.
export const TEIL_VON = 0.45;
export const TEIL_BIS = 0.65;
// Die Gesamtähnlichkeit misst vor allem das Thema. Sie zählt nur, wenn die Antwort fast der Lösung entspricht.
export const GANZ_VON = 0.8;
export const GANZ_BIS = 0.95;
const skala = (x, von, bis) => Math.max(0, Math.min(1, (x - von) / (bis - von)));

// Punkte mit Sprachmodell: Jede Aussage der Musterlösung zählt so viel, wie die Antwort sie trifft (Modell),
// oder so viel, wie ihre Fachbegriffe vorkommen, je nachdem was höher ist. Fehlende Aussagen kosten Punkte,
// fehlende Stichwörter nicht. teilAehnlich: je Aussage die beste Ähnlichkeit zur Antwort.
// noetig: so viele Aussagen reichen für volle Punkte (0 = alle).
export function modellPunkte({ ganz, teilAehnlich = [], teilStichworte = [], noetig = 0 }) {
  const werte = teilAehnlich.map((x, i) => Math.max(skala(x, TEIL_VON, TEIL_BIS), teilStichworte[i] || 0));
  const beste = noetig ? [...werte].sort((a, b) => b - a).slice(0, noetig) : werte;
  const abdeckung = beste.length ? beste.reduce((s, x) => s + x, 0) / beste.length : 0;
  const gesamt = Math.max(abdeckung, skala(ganz, GANZ_VON, GANZ_BIS));
  return { punkte: Math.round(gesamt * 10), werte, abdeckung };
}

// ---- Stufe 1: Satz-Modell ----
let embedder = null;
let embedderLaden = null;

export const lokalStatus = { modell: 'aus', fortschritt: 0, fehler: '' }; // aus | laedt | bereit | fehler
const hoerer = new Set();
export const aufStatus = (f) => (hoerer.add(f), () => hoerer.delete(f));
const melde = (patch) => {
  Object.assign(lokalStatus, patch);
  hoerer.forEach((f) => f({ ...lokalStatus }));
};

export function ladeSatzModell() {
  if (embedder) return Promise.resolve(embedder);
  if (embedderLaden) return embedderLaden;
  melde({ modell: 'laedt', fortschritt: 0, fehler: '' });
  embedderLaden = (async () => {
    const tf = await ladeModul(TRANSFORMERS_URL);
    const dateien = {};
    const p = await tf.pipeline('feature-extraction', EMBED_MODELL, {
      dtype: 'q8',
      progress_callback: (x) => {
        if (x && x.file && x.total) {
          dateien[x.file] = [x.loaded || 0, x.total];
          const [l, t] = Object.values(dateien).reduce((s, [a, b]) => [s[0] + a, s[1] + b], [0, 0]);
          melde({ fortschritt: t ? l / t : 0 });
        }
      },
    });
    embedder = p;
    melde({ modell: 'bereit', fortschritt: 1 });
    return p;
  })().catch((e) => {
    embedderLaden = null;
    melde({ modell: 'fehler', fehler: 'Modell konnte nicht geladen werden' + (e && e.message ? ` (${e.message})` : '') + '. Der Schlüsselwort-Abgleich geht trotzdem.' });
    throw e;
  });
  return embedderLaden;
}

// Wie lange die Bewertung auf ein Modell wartet, das gerade (meist aus dem Cache) geladen wird.
// Am Handy braucht das Starten nach jedem App-Start einige Sekunden.
export const MODELL_WARTEN_MS = 60000;

const mitFrist = (p, ms) =>
  new Promise((ok, nein) => {
    const t = setTimeout(() => nein(new Error('Zeitüberschreitung')), ms);
    p.then(
      (r) => (clearTimeout(t), ok(r)),
      (e) => (clearTimeout(t), nein(e)),
    );
  });

// Antwort bewerten. modell: Satz-Modell nutzen (wenn eingeschaltet). Ergebnis im Format von gradeOpen.
// Ist das Modell noch nicht im Speicher (z. B. nach einem Neustart der Homescreen-App), wird es geladen
// und darauf gewartet. Nur wenn das nicht klappt, bleibt es beim Schlüsselwort-Abgleich, mit Grund.
export async function bewerteLokal(antwort, it, { modell = false, wartenMs = MODELL_WARTEN_MS, laden = ladeSatzModell } = {}) {
  const kw = stichwortCheck(antwort, it.a, it.stichworte);
  let grund = '';
  if (modell) {
    try {
      const p = await mitFrist(Promise.resolve().then(() => laden()), wartenMs);
      return await mitModell(p, String(antwort), it, kw);
    } catch (e) {
      const m = (e && e.message) || String(e);
      grund = m === 'Zeitüberschreitung' ? 'Sprachmodell lädt noch, darum nur Schlüsselwörter. ' : `Sprachmodell ging nicht (${m}), darum nur Schlüsselwörter. `;
      if (typeof console !== 'undefined') console.warn('Lokales Sprachmodell:', e);
    }
  }
  const punkte = punkteAus({ anteil: kw.anteil });
  const begruendung =
    grund + `${kw.gesamt - kw.fehlend.length} von ${kw.gesamt} Schlüsselbegriffen gefunden. Lokaler Abgleich: bitte mit der Musterlösung vergleichen und selbst entscheiden.`;
  return { punkte, begruendung, fehlt: kw.fehlend.slice(0, 5).map((w) => `Begriff „${w}“ fehlt`), ursache: null, lokal: 'stichworte' };
}

// Bewertung mit Satz-Modell: Antwort und Musterlösung werden in Aussagen zerlegt, und jede Aussage der
// Lösung bekommt die beste Ähnlichkeit zur Antwort (ganz oder zu einem ihrer Teile).
async function mitModell(p, antwort, it, kw) {
  const loesung = String(it.a);
  const lt = teile(loesung, 10, it.q);
  const at = teile(antwort, 10, it.q).filter((x) => x !== antwort);
  const texte = [antwort, loesung, ...at, ...lt];
  const out = await p(texte, { pooling: 'mean', normalize: true });
  const v = out.tolist();
  const ant = [v[0], ...v.slice(2, 2 + at.length)];
  const lv = v.slice(2 + at.length);
  const ganz = cosinus(v[0], v[1]);
  const teilAehnlich = lv.map((x) => Math.max(...ant.map((y) => cosinus(x, y))));
  // Fachbegriffe je Aussage, die in der Antwort vorkommen, zählen als Treffer (z. B. bei sehr knappen Antworten).
  // Wörter aus der Frage zählen nicht.
  const teilStichworte = lt.map((t) => {
    const ws = schluesselwoerter(t, 4).filter((w) => !inFrage(w, it.q));
    return ws.length ? stichwortCheck(antwort, t, ws).anteil : 0;
  });
  const noetig = Math.min(verlangt(it.q) || lt.length, lt.length);
  const { punkte, werte, abdeckung } = modellPunkte({ ganz, teilAehnlich, teilStichworte, noetig });
  const getroffen = werte.filter((x) => x >= 0.5).length;
  const begruendung =
    (lt.length > 1 ? `${Math.min(getroffen, noetig)} von ${noetig} ${noetig < lt.length ? 'verlangten Punkten' : 'Aussagen der Musterlösung'} getroffen` : `Bedeutung ${Math.round(abdeckung * 100)} % getroffen`) +
    ` (Sprachmodell, Gesamtähnlichkeit ${Math.round(Math.max(0, ganz) * 100)} %). Lokaler Abgleich: bitte mit der Musterlösung vergleichen und selbst entscheiden.`;
  const kurz = (t) => (t.length > 90 ? t.slice(0, 87).trimEnd() + ' …' : t);
  const fehlt = lt.length > 1 && getroffen < noetig ? lt.filter((_, i) => werte[i] < 0.5).slice(0, 4).map((t) => `Fehlt noch: „${kurz(t)}“`) : [];
  // Fehlende Fachbegriffe nur als Empfehlung, sie kosten keine Punkte
  const tipp = kw.fehlend.length ? `Tipp: In der Prüfung lohnt es sich, Fachbegriffe wie ${kw.fehlend.slice(0, 4).map((w) => `„${w}“`).join(', ')} zu nennen.` : '';
  return { punkte, begruendung, fehlt, tipp, ursache: null, lokal: 'modell' };
}

// ---- Stufe 2: Mini-LLM (nur PC mit WebGPU) ----
export const webgpuDa = () => typeof navigator !== 'undefined' && !!navigator.gpu;
export const istHandy = () => typeof navigator !== 'undefined' && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');
let llm = null;
let llmLaden = null;
export const llmStatus = { modell: 'aus', fortschritt: 0, text: '', fehler: '' };

export function ladeLlm(onProgress) {
  if (llm) return Promise.resolve(llm);
  if (llmLaden) return llmLaden;
  if (!webgpuDa() || istHandy()) return Promise.reject(new Error('Braucht einen PC mit WebGPU (aktuelles Chrome, Edge oder die Desktop-App).'));
  llmLaden = (async () => {
    const webllm = await ladeModul(WEBLLM_URL);
    llm = await webllm.CreateMLCEngine(LLM_MODELL, {
      initProgressCallback: (r) => {
        Object.assign(llmStatus, { modell: 'laedt', fortschritt: r.progress || 0, text: r.text || '' });
        onProgress && onProgress({ ...llmStatus });
      },
    });
    Object.assign(llmStatus, { modell: 'bereit', fortschritt: 1 });
    onProgress && onProgress({ ...llmStatus });
    return llm;
  })().catch((e) => {
    llmLaden = null;
    Object.assign(llmStatus, { modell: 'fehler', fehler: e.message || String(e) });
    onProgress && onProgress({ ...llmStatus });
    throw e;
  });
  return llmLaden;
}

// Kurzes Feedback auf Deutsch. Die Punkte kommen weiter aus bewerteLokal.
export async function feedbackLokal(antwort, it, punkte) {
  const e = await ladeLlm();
  const r = await e.chat.completions.create({
    temperature: 0.3,
    max_tokens: 160,
    messages: [
      { role: 'system', content: `Du bist eine freundliche Ausbilderin (Beruf: ${BERUF.name}). Antworte auf Deutsch in höchstens drei kurzen Sätzen: was gut war, was fehlt, ein Tipp. Erfinde keine Fakten, halte dich an die Musterlösung.` },
      { role: 'user', content: `Frage: ${it.q}\nMusterlösung: ${it.a}\nAntwort der Person: ${antwort}\nBewertung: ${punkte}/10` },
    ],
  });
  return String((r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || '').trim();
}
