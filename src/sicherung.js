// Umzug aller Prüfungsplaner-Daten von einem Server auf einen anderen (nur Admins).
// Der Server liefert unter GET /api/lernen/sicherung alles als eine Datei: Konten mit Passwort-Hashes,
// Aufgaben, Lernstände, Sterne, Meldungen, Kalibrierung, Moodle-Links und Lexikon.
// POST /api/lernen/sicherung auf dem Ziel ersetzt dort alle Daten (der alte Stand bleibt als Kopie auf dem Ziel).
import { anfrage, normUrl } from './server-api.js';
import { einstellungenMischen } from './einstellungen-mischen.js';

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

// ---- Ältere Server (vor Planer-Server 0.8.0) ----
// Dort gibt es /api/lernen/sicherung noch nicht. Ein Admin kann aber über die alten Schnittstellen lesen:
// Konten (ohne Passwörter), alle Aufgaben mit Version und Autor, Korrektur-Log, Meldungen, Moodle-Links,
// Lexikon und den eigenen Lernstand mit eigenen Sternen. Lernstände und Sterne der anderen nimmt jede Person
// selbst mit (lernstandMitnehmen).
export async function teilSicherung(get) {
  const optional = (p) => get(p).catch(() => null);
  const [ich, konten, auf, meldungen, moodle, nachschlagewerk, fort] = await Promise.all([
    get('/api/lernen/ich'),
    get('/api/lernen/konten'),
    get('/api/lernen/aufgaben'),
    optional('/api/lernen/meldungen'),
    optional('/api/lernen/inhalte/moodle'),
    optional('/api/lernen/inhalte/nachschlagewerk'),
    optional('/api/lernen/fortschritt'),
  ]);
  const mich = ich.konto;
  const sterne = (auf && auf.meineSterne) || {};
  const inhalte = {};
  if (moodle && moodle.inhalt) inhalte.moodle = moodle;
  if (nachschlagewerk && nachschlagewerk.inhalt) inhalte.nachschlagewerk = nachschlagewerk;
  return {
    format: FORMAT,
    version: 1,
    teilweise: true,
    erstellt: new Date().toISOString(),
    von: mich.name,
    konten: (konten || []).map((k) => ({ id: k.id, name: k.name, rolle: k.rolle, erstellt: k.erstellt })),
    aufgaben: { stand: auf.stand || 0, aufgaben: Object.fromEntries((auf.aufgaben || []).map((a) => [a.id, a])), korrekturen: auf.korrekturen || [] },
    bewertungen: Object.fromEntries(Object.entries(sterne).map(([id, n]) => [id, { [mich.id]: n }])),
    meldungen: Array.isArray(meldungen) ? meldungen : [],
    kalibrierung: {},
    inhalte,
    fortschritt: fort ? { [mich.id]: fort } : {},
  };
}

// Sicherung holen: vollständig, wenn der Server das kann, sonst die Teil-Sicherung über die alten Schnittstellen.
export async function sicherungHolen(get) {
  try {
    return await get('/api/lernen/sicherung', { timeoutMs: SICHERUNG_TIMEOUT });
  } catch (e) {
    if (e && e.status === 404) return teilSicherung((p) => get(p));
    throw e;
  }
}

export const ohnePasswort = (sicherung, id) => {
  const k = ((sicherung && sicherung.konten) || []).find((x) => x.id === id);
  return !!k && !k.hash;
};

// Zuordnung für den Server: Konten ohne Passwort, die neu angelegt werden, schicken ihr Start-Passwort mit.
export function zuordnungSenden(sicherung, zuordnung, startPw = {}) {
  return Object.fromEntries(Object.entries(zuordnung).map(([id, z]) => [id, z === 'neu' && (ohnePasswort(sicherung, id) || startPw[id]) ? { passwort: startPw[id] || '' } : z]));
}

const spaeter = (x, y) => String((x && x.last) || (x && x.created) || '') > String((y && y.last) || (y && y.created) || '');

// Eigenen Lernstand auf ein anderes Konto übertragen, ohne dort Neueres zu überschreiben:
// je Aufgabe die zuletzt geübte Fassung, Tageszähler das Maximum, fehlende Karten, Lektionen und Material kommen dazu.
export function lernstandAenderungen(ziel, quelle) {
  const out = [];
  const zl = (ziel && ziel.lists) || {};
  for (const [liste, eintraege] of Object.entries((quelle && quelle.lists) || {})) {
    for (const [id, w] of Object.entries(eintraege || {})) {
      if (!w || typeof w !== 'object') continue;
      const z = zl[liste] && zl[liste][id];
      let wert = null;
      if (!z) wert = w;
      else if (liste === 'days') {
        const m = { ...z };
        let anders = false;
        for (const [f, v] of Object.entries(w)) {
          if (typeof v === 'number' && !(typeof z[f] === 'number' && z[f] >= v)) {
            m[f] = v;
            anders = true;
          }
        }
        if (anders) wert = m;
      } else if (liste === 'state' && spaeter(w, z)) wert = w;
      if (wert) {
        const { id: _weg, ...rest } = wert;
        out.push({ liste, id, wert: rest });
      }
    }
  }
  return out;
}

// Jede Person: eigenen Lernstand und eigene Sterne vom aktuellen Server zu ihrem Konto auf einem anderen Server.
export async function lernstandMitnehmen(get, { url, name, passwort, eigeneUrl = '' }, req = anfrage) {
  const [quelle, auf] = await Promise.all([get('/api/lernen/fortschritt'), get('/api/lernen/aufgaben')]);
  const base = normUrl(url);
  if (!base) throw new Error('Adresse des neuen Servers fehlt.');
  if (eigeneUrl && base === normUrl(eigeneUrl)) throw new Error('Das ist dieser Server. Gib die Adresse des neuen Servers an.');
  const login = await req(base, '', 'POST', '/api/lernen/anmelden', { name, passwort });
  const r = (m, p, b) => req(base, login.token, m, p, b, { timeoutMs: SICHERUNG_TIMEOUT });
  try {
    const ziel = await r('GET', '/api/lernen/fortschritt');
    const aenderungen = lernstandAenderungen(ziel, quelle);
    // Einstellungen zusammenführen: XP und Flamme werden zusammengerechnet, Gesetztes auf dem Ziel bleibt
    const gemischt = einstellungenMischen(ziel && ziel.settings, quelle.settings);
    const settings = JSON.stringify(gemischt) === JSON.stringify((ziel && ziel.settings) || {}) ? undefined : gemischt;
    for (let i = 0; i < aenderungen.length || (i === 0 && settings); i += 500) {
      await r('POST', '/api/lernen/fortschritt', { aenderungen: aenderungen.slice(i, i + 500), ...(i === 0 && settings ? { settings } : {}) });
    }
    const dort = await r('GET', '/api/lernen/aufgaben');
    const vorhanden = new Set((dort.aufgaben || []).map((a) => a.id));
    let sterne = 0;
    for (const [id, n] of Object.entries((auf && auf.meineSterne) || {})) {
      if (!vorhanden.has(id) || (dort.meineSterne || {})[id]) continue;
      await r('POST', `/api/lernen/aufgaben/${encodeURIComponent(id)}/bewertung`, { sterne: n });
      sterne++;
    }
    return { ziel: base, eintraege: aenderungen.length, sterne };
  } finally {
    await r('POST', '/api/lernen/abmelden').catch(() => {});
  }
}
