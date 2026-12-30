// Super-Admin: Texte und kleine Rechnungen für die Ansichten „Nutzung“ und „Nutzer“ (views/Nutzung.jsx).
// Die Zahlen kommen fertig vom Server (GET /api/lernen/nutzung und /nutzer, src/nutzung.js im Planer-Server).

export const ZEITRAEUME = [
  { id: 'heute', label: 'Heute', davor: 'gestern' },
  { id: 'woche', label: 'Woche', davor: 'in den 7 Tagen davor' },
  { id: 'monat', label: 'Monat', davor: 'in den 30 Tagen davor' },
];

// Lernzeit einer Aufgabe: vom Zeigen bis zum Weitergehen. Wer das Gerät liegen lässt, lernt nicht, deshalb gedeckelt.
export const MAX_SEK = 600;
export const lernSekunden = (von, bis = Date.now()) => Math.max(0, Math.min(MAX_SEK, Math.round((bis - von) / 1000)));

export const zahl = (n) => (n || 0).toLocaleString('de-DE');
export function zeitText(sek) {
  if (!sek) return '0 Min.';
  const min = Math.round(sek / 60);
  if (min < 1) return 'unter 1 Min.';
  if (min < 60) return `${min} Min.`;
  const h = Math.floor(min / 60);
  return h >= 10 || !(min % 60) ? `${zahl(Math.round(min / 60))} Std.` : `${h} Std. ${min % 60} Min.`;
}

// Anteile richtig, nicht richtig und „Weiß ich nicht“ an allen Aufgaben. Die Prozente ergeben zusammen 100.
export function anteile({ n = 0, ok = 0, passe = 0 } = {}) {
  const alle = n + passe;
  if (!alle) return null;
  const werte = [ok, n - ok, passe];
  const p = werte.map((w) => Math.floor((w / alle) * 100));
  const rest = werte.map((w, i) => [(w / alle) * 100 - p[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0, fehlt = 100 - p[0] - p[1] - p[2]; i < fehlt; i++) p[rest[i][1]]++;
  return { alle, richtig: { n: werte[0], p: p[0] }, falsch: { n: werte[1], p: p[1] }, passe: { n: werte[2], p: p[2] } };
}
export const quote = (w) => (anteile(w) ? `${anteile(w).richtig.p} %` : '–');

const tagKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function wannText(key, heute = new Date()) {
  if (!key) return 'noch nie';
  const d = key.length > 10 ? new Date(key) : new Date(key + 'T12:00');
  const k = tagKey(d);
  if (k === tagKey(heute)) return 'heute';
  if (k === tagKey(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - 1))) return 'gestern';
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short', ...(d.getFullYear() === heute.getFullYear() ? {} : { year: 'numeric' }) });
}

const ART = { web: 'Web-App', pc: 'PC-App', android: 'Android-App' };
export const geraetInfo = (g) => [ART[g.art], g.app && `Version ${g.app}`].filter(Boolean).join(' ');

export const rolleText = (k) => (k.rolle !== 'admin' ? 'Lernkonto' : k.super ? 'Super-Admin' : 'Admin');

export const SORTIERUNG = {
  aktiv: { label: 'Zuletzt gelernt', nach: (a, b) => (b.zuletztGelernt || '').localeCompare(a.zuletztGelernt || '') },
  aufgaben: { label: 'Meiste Aufgaben, 30 Tage', nach: (a, b) => b.monat.n - a.monat.n },
  name: { label: 'Name', nach: () => 0 },
};
export const nutzerListe = (liste, { suche = '', sortierung = 'aktiv' } = {}) =>
  liste
    .filter((k) => k.name.toLowerCase().includes(suche.trim().toLowerCase()))
    .sort((a, b) => SORTIERUNG[sortierung].nach(a, b) || a.name.localeCompare(b.name, 'de'));
