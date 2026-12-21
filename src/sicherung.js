// Umzug aller Prüfungsplaner-Daten von einem Server auf einen anderen (nur Admins).
// Der Server liefert unter GET /api/lernen/sicherung alles als eine Datei: Konten mit Passwort-Hashes,
// Aufgaben, Lernstände, Sterne, Meldungen, Kalibrierung, Moodle-Links und Lexikon.
// POST /api/lernen/sicherung auf dem Ziel ersetzt dort alle Daten (der alte Stand bleibt als Kopie auf dem Ziel).
import { anfrage, normUrl } from './server-api.js';

export const FORMAT = 'pruefungsplaner-sicherung';
// Große Sicherungen brauchen beim Hoch- und Herunterladen länger als normale Anfragen
export const SICHERUNG_TIMEOUT = 10 * 60 * 1000;

export function zusammenfassung(s) {
  if (!s || typeof s !== 'object' || s.format !== FORMAT) throw new Error('Das ist keine Sicherung vom Prüfungsplaner.');
  const konten = Array.isArray(s.konten) ? s.konten : [];
  return {
    konten: konten.length,
    admins: konten.filter((k) => k && k.rolle === 'admin').length,
    aufgaben: Object.keys((s.aufgaben && s.aufgaben.aufgaben) || {}).length,
    lernstaende: Object.keys(s.fortschritt || {}).length,
    meldungen: Array.isArray(s.meldungen) ? s.meldungen.length : 0,
    erstellt: s.erstellt || '',
    von: s.von || '',
  };
}

export function zusammenfassungText(z) {
  const datum = z.erstellt ? new Date(z.erstellt).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  return `${z.konten} Konten (${z.admins} Admin${z.admins === 1 ? '' : 's'}), ${z.aufgaben} Aufgaben, ${z.lernstaende} Lernstände, ${z.meldungen} Meldungen${datum ? `, Stand ${datum}` : ''}${z.von ? ` von ${z.von}` : ''}`;
}

export function dateiname(datum = new Date()) {
  return `pruefungsplaner-sicherung-${datum.toLocaleDateString('sv-SE')}.json`;
}

// Ziel des Zusammenführens: dieser Server (base, tok) oder ein anderer, an dem man sich als Admin anmeldet.
// Das eigene Token bleibt dabei unberührt.
export async function zielAnmelden({ url, name, passwort, eigeneUrl = '' }, req = anfrage) {
  const base = normUrl(url);
  if (!base) throw new Error('Adresse des Zielservers fehlt.');
  if (eigeneUrl && base === normUrl(eigeneUrl)) throw new Error('Das ist dieser Server. Gib die Adresse des anderen Servers an.');
  const login = await req(base, '', 'POST', '/api/lernen/anmelden', { name, passwort });
  const ziel = { base, tok: login.token, fremd: true, abmelden: () => req(base, login.token, 'POST', '/api/lernen/abmelden').catch(() => {}) };
  if (!login.konto || login.konto.rolle !== 'admin') {
    await ziel.abmelden();
    throw new Error('Auf dem Zielserver braucht es ein Admin-Konto.');
  }
  return ziel;
}

// Vorab-Check auf dem Ziel: Konten der Sicherung mit Vorschlag, Konten dort und was passieren würde.
export function pruefen(ziel, sicherung, req = anfrage) {
  zusammenfassung(sicherung);
  return req(ziel.base, ziel.tok, 'POST', '/api/lernen/sicherung/pruefen', { sicherung }, { timeoutMs: SICHERUNG_TIMEOUT });
}

export function einspielen(ziel, sicherung, zuordnung, inhalte, req = anfrage) {
  return req(ziel.base, ziel.tok, 'POST', '/api/lernen/sicherung', { sicherung, zuordnung, inhalte: !!inhalte }, { timeoutMs: SICHERUNG_TIMEOUT });
}

// Startwerte der Zuordnung aus den Vorschlägen des Servers (gleicher Name → dieses Konto, sonst neu).
export const startZuordnung = (konten) => Object.fromEntries(konten.map((k) => [k.id, k.vorschlag]));

// Zuordnung vor dem Absenden prüfen: Zähler und Namen, die schon vergeben sind.
export function zuordnungCheck(konten, hier, zuordnung) {
  const out = { neu: 0, zusammen: 0, aus: 0, fehler: [], doppelt: [] };
  const vergeben = new Set(hier.map((k) => k.name.toLowerCase()));
  const ziele = {};
  for (const k of konten) {
    const z = zuordnung[k.id] || 'neu';
    if (z === 'aus') out.aus++;
    else if (z === 'neu') {
      out.neu++;
      if (vergeben.has(k.name.toLowerCase())) out.fehler.push(`„${k.name}“ gibt es hier schon. Ordne es dem Konto zu oder lass es aus.`);
      vergeben.add(k.name.toLowerCase());
    } else {
      out.zusammen++;
      (ziele[z] = ziele[z] || []).push(k.name);
    }
  }
  for (const [id, namen] of Object.entries(ziele)) {
    if (namen.length > 1) out.doppelt.push(`${namen.join(' und ')} landen beide bei ${(hier.find((h) => h.id === id) || {}).name || '?'}.`);
  }
  return out;
}
