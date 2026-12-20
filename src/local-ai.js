// Lokaler Antwort-Abgleich, läuft komplett im Gerät.
// Stufe 0: Schlüsselwörter (sofort, ohne Download).
// Stufe 1: Bedeutungs-Abgleich mit einem kleinen Satz-Modell (paraphrase-multilingual-MiniLM-L12-v2,
//          über Transformers.js, einmal ca. 120 MB, danach im Browser-Cache). Web und Desktop.
// Stufe 2: Mini-LLM (Qwen2.5-1.5B-Instruct über WebLLM, ca. 1 GB, braucht WebGPU) nur für Feedback-Text, nur am PC.
// Die Bibliotheken kommen erst beim Einschalten vom CDN, die App-Datei bleibt klein.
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

// Punkte 0 bis 10 aus Ähnlichkeit (0 bis 1, optional) und Stichwort-Anteil.
// Fehlt mehr als ein Drittel der Stichwörter, gibt es höchstens 6 Punkte.
export function punkteAus({ aehnlich, anteil }) {
  const sim = aehnlich === undefined || aehnlich === null ? null : Math.max(0, Math.min(1, (aehnlich - 0.3) / (0.85 - 0.3)));
  let p = sim === null ? anteil * 10 : (0.6 * sim + 0.4 * anteil) * 10;
  if (anteil < 0.67) p = Math.min(p, 6);
  return Math.max(0, Math.min(10, Math.round(p)));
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

async function aehnlichkeit(a, b) {
  const p = await ladeSatzModell();
  const out = await p([a, b], { pooling: 'mean', normalize: true });
  const [x, y] = out.tolist();
  return cosinus(x, y);
}

// Antwort bewerten. modell: Satz-Modell nutzen (wenn eingeschaltet). Ergebnis im Format von gradeOpen.
export async function bewerteLokal(antwort, it, { modell = false } = {}) {
  const kw = stichwortCheck(antwort, it.a, it.stichworte);
  let aehnlich = null;
  let quelle = 'stichworte';
  // Modell nur nutzen, wenn es schon geladen ist; sonst im Hintergrund laden und jetzt mit Stichwörtern prüfen
  if (modell && lokalStatus.modell !== 'bereit') {
    ladeSatzModell().catch(() => {});
    modell = false;
  }
  if (modell) {
    try {
      aehnlich = await aehnlichkeit(String(antwort), String(it.a));
      quelle = 'modell';
    } catch (e) {
      /* zurück auf Stichwörter */
    }
  }
  const punkte = punkteAus({ aehnlich, anteil: kw.anteil });
  const begruendung =
    (quelle === 'modell' ? `Bedeutung ${Math.round(Math.max(0, aehnlich) * 100)} % ähnlich zur Musterlösung, ` : '') +
    `${kw.gesamt - kw.fehlend.length} von ${kw.gesamt} Schlüsselbegriffen gefunden. Lokaler Abgleich: bitte mit der Musterlösung vergleichen und selbst entscheiden.`;
  return { punkte, begruendung, fehlt: kw.fehlend.slice(0, 5).map((w) => `Begriff „${w}“ fehlt`), ursache: null, lokal: quelle };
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
      { role: 'system', content: 'Du bist eine freundliche Ausbilderin für Fachkräfte für Veranstaltungstechnik. Antworte auf Deutsch in höchstens drei kurzen Sätzen: was gut war, was fehlt, ein Tipp. Erfinde keine Fakten, halte dich an die Musterlösung.' },
      { role: 'user', content: `Frage: ${it.q}\nMusterlösung: ${it.a}\nAntwort der Person: ${antwort}\nBewertung: ${punkte}/10` },
    ],
  });
  return String((r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || '').trim();
}
