// Von Admins gepflegte Inhalte auf dem Server (Moodle-Links, Nachschlagewerk).
// Die Schul-Links stehen absichtlich nicht im Repo, sondern nur auf dem Server.
import { useEffect, useState } from 'react';
import { api } from './server-api.js';
import { safeSvg } from './importformat.js';

const cache = new Map(); // name → { inhalt, geaendert } oder Promise
const hoerer = new Set();

export function ladeInhalt(name, neu = false) {
  if (!neu && cache.has(name)) return Promise.resolve(cache.get(name));
  const p = api('GET', '/api/lernen/inhalte/' + name).then(
    (r) => {
      cache.set(name, r || { inhalt: null });
      hoerer.forEach((f) => f());
      return cache.get(name);
    },
    () => ({ inhalt: null }),
  );
  return p;
}

// Gespeicherte Fassung frisch vom Server. Anders als ladeInhalt mit Fehler, wenn er nicht antwortet.
export async function holeInhalt(name) {
  const r = await api('GET', '/api/lernen/inhalte/' + name);
  return (r && r.inhalt) || null;
}

export async function speichereInhalt(name, inhalt) {
  // Landet im Meldungen-Pool und gilt erst nach der Freigabe
  return api('PUT', '/api/lernen/inhalte/' + name, { inhalt });
}

// Der Server meldet neue Fassungen (stand): alles schon Geladene neu holen
export const inhalteNeuLaden = () => Promise.all([...cache.keys()].map((n) => ladeInhalt(n, true)));

// Inhalt als React-Hook. Ohne Server (lokaler Modus) bleibt er leer.
export function useInhalt(store, name) {
  const [, setN] = useState(0);
  useEffect(() => {
    const f = () => setN((n) => n + 1);
    hoerer.add(f);
    if (store.mode === 'server' && !cache.has(name)) ladeInhalt(name);
    return () => hoerer.delete(f);
  }, [name, store.mode]);
  const c = cache.get(name);
  return c && c.inhalt ? c.inhalt : null;
}

export const sichereUrl = (u) => (typeof u === 'string' && /^https?:\/\//i.test(u.trim()) ? u.trim() : null);

// Moodle-Links prüfen: { faecher: { id: [{ titel, url }] }, themen: { Thema: [{ titel, url }] },
//   lexikon?: { <eintrag-id>: [{ titel, url, kurs?, bereich? }] } } (Infoblätter zu Lexikon-Einträgen)
// Dazu das Verzeichnis für die Suche (scripts/moodle-index.mjs), wenn es in der Datei steht:
// { kurse: { LS01: { titel, url } }, dokumente: [{ url, titel, kurs, bereich, art?, seite?, stichworte? }] }
export function pruefeMoodle(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) throw new Error('Erwartet ein Objekt mit faecher und/oder themen.');
  const out = { faecher: {}, themen: {} };
  let n = 0;
  for (const teil of ['faecher', 'themen']) {
    const src = x[teil] || {};
    if (typeof src !== 'object' || Array.isArray(src)) throw new Error(`${teil} muss ein Objekt sein.`);
    for (const [k, liste] of Object.entries(src)) {
      if (!Array.isArray(liste)) throw new Error(`${teil}.${k} muss eine Liste sein.`);
      out[teil][k] = liste
        .filter((l) => l && sichereUrl(l.url))
        .map((l) => ({ titel: String(l.titel || l.url).slice(0, 200), url: sichereUrl(l.url) }));
      n += out[teil][k].length;
    }
  }
  if (x.kurse && typeof x.kurse === 'object') {
    out.kurse = Object.fromEntries(Object.entries(x.kurse).filter(([, k]) => k && sichereUrl(k.url)).map(([id, k]) => [id.slice(0, 80), { titel: String(k.titel || id).slice(0, 200), url: sichereUrl(k.url) }]));
  }
  if (Array.isArray(x.dokumente)) {
    const s = (v, max) => String(v || '').slice(0, max);
    out.dokumente = x.dokumente
      .filter((d) => d && sichereUrl(d.url))
      .map((d) => ({ url: sichereUrl(d.url), titel: s(d.titel || d.url, 200), kurs: s(d.kurs, 80), bereich: s(d.bereich, 200), ...(['video', 'link'].includes(d.art) ? { art: d.art } : {}), ...(sichereUrl(d.seite) ? { seite: sichereUrl(d.seite) } : {}), ...(d.stichworte ? { stichworte: s(d.stichworte, 4000) } : {}) }));
    n += out.dokumente.length;
  }
  if (x.lexikon) {
    if (typeof x.lexikon !== 'object' || Array.isArray(x.lexikon)) throw new Error('lexikon muss ein Objekt sein.');
    out.lexikon = {};
    for (const [id, liste] of Object.entries(x.lexikon)) {
      if (!Array.isArray(liste)) throw new Error(`lexikon.${id} muss eine Liste sein.`);
      const l = liste
        .filter((d) => d && sichereUrl(d.url))
        .map((d) => ({ titel: String(d.titel || d.url).slice(0, 200), url: sichereUrl(d.url), ...(d.kurs ? { kurs: String(d.kurs).slice(0, 80) } : {}), ...(d.bereich ? { bereich: String(d.bereich).slice(0, 120) } : {}) }));
      if (l.length) out.lexikon[id] = l;
      n += l.length;
    }
  }
  if (!n) throw new Error('Keine gültigen Links gefunden (url muss mit http:// oder https:// beginnen).');
  return out;
}

// Nachschlagewerk vom Server prüfen: { eintraege: [{ id, titel, fach?, themen?, stichworte?, text?, tabelle?, grafik?, bildtext?, siehe?, quelle? }] }
export function pruefeNachschlag(x) {
  const liste = x && Array.isArray(x.eintraege) ? x.eintraege : Array.isArray(x) ? x : null;
  if (!liste) throw new Error('Erwartet { "eintraege": [ … ] }.');
  const s = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  const eintraege = liste.map((e, i) => {
    const id = s(e && e.id, 60);
    const titel = s(e && e.titel, 120);
    if (!id || !titel) throw new Error(`Eintrag ${i + 1}: id und titel sind Pflicht.`);
    const out = { id, titel, fach: s(e.fach, 20), stichworte: (Array.isArray(e.stichworte) ? e.stichworte : []).map((w) => s(w, 60)).filter(Boolean).slice(0, 20), text: s(e.text, 8000), quelle: s(e.quelle, 2000) };
    if (e.tabelle && Array.isArray(e.tabelle.kopf) && Array.isArray(e.tabelle.zeilen)) {
      out.tabelle = { kopf: e.tabelle.kopf.map((k) => s(String(k), 80)), zeilen: e.tabelle.zeilen.slice(0, 50).map((z) => (Array.isArray(z) ? z : []).map((k) => s(String(k), 300))) };
    }
    const liste = (v, n) => (Array.isArray(v) ? v : []).map((w) => s(w, n)).filter(Boolean).slice(0, 12);
    if (liste(e.themen, 120).length) out.themen = liste(e.themen, 120);
    if (liste(e.siehe, 60).length) out.siehe = liste(e.siehe, 60);
    if (e.grafik) {
      const svg = safeSvg(e.grafik);
      if (!svg) throw new Error(`Eintrag ${i + 1}: grafik ist kein sauberes SVG.`);
      out.grafik = svg;
      if (e.bildtext) out.bildtext = s(e.bildtext, 300);
    }
    if (e.aus) out.aus = true; // eingebauten Eintrag ausblenden
    return out;
  });
  return { eintraege };
}

// Datei zu den Server-Fassungen dazunehmen: gleiche id ersetzt nur diesen Eintrag, alle anderen bleiben
export function ergaenzeNachschlag(alt, neu) {
  const m = new Map(((alt && alt.eintraege) || []).map((e) => [e.id, e]));
  for (const e of neu.eintraege) m.set(e.id, e);
  return { eintraege: [...m.values()] };
}
