// Von Admins gepflegte Inhalte auf dem Server (Moodle-Links, Nachschlagewerk).
// Die Schul-Links stehen absichtlich nicht im Repo, sondern nur auf dem Server.
import { useEffect, useState } from 'react';
import { api } from './server-api.js';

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

export async function speichereInhalt(name, inhalt) {
  const r = await api('PUT', '/api/lernen/inhalte/' + name, { inhalt });
  await ladeInhalt(name, true);
  return r;
}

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

// Moodle-Links prüfen: { faecher: { id: [{ titel, url }] }, themen: { Thema: [{ titel, url }] } }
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
  if (!n) throw new Error('Keine gültigen Links gefunden (url muss mit http:// oder https:// beginnen).');
  return out;
}
