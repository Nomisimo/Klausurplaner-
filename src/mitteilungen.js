// Mitteilungen (Web Push) für die Web-App vom Planer-Server. Der Server entscheidet, wann was kommt,
// die App meldet nur dieses Gerät an oder ab und speichert, welche Mitteilungen die Person will
// (settings.mitteilungen = { aus: [ids], an: [ids], zeiten: { lernzeit: "18:30" } }).
// an gilt nur für Mitteilungen, die ohne Zutun aus sind (vorgabeAus vom Server).
//
// Wichtig fürs iPhone: Die Erlaubnis darf nur direkt aus einem Tippen angefragt werden. Darum lädt
// vorbereiten() Schlüssel und Service Worker vorher, und einschalten() fragt als Erstes nach der Erlaubnis.
import { api, sameOrigin, ApiError } from './server-api.js';

const GERAET_KEY = 'pruefungsplaner:mitteilungen-geraet';
export const SERVER_ALT_PUSH = 'Dafür braucht dein Planer-Server Version 0.12.0. Aktualisiere ihn und lade die App dann neu.';

const ls = {
  get: () => {
    try {
      return localStorage.getItem(GERAET_KEY) || '';
    } catch (e) {
      return '';
    }
  },
  set: (v) => {
    try {
      if (v) localStorage.setItem(GERAET_KEY, v);
      else localStorage.removeItem(GERAET_KEY);
    } catch (e) {
      /* egal */
    }
  },
};
export const geraetId = () => ls.get();

// Läuft die App auf iPhone oder iPad, und dort vom Home-Bildschirm?
export function geraetArt(nav = typeof navigator !== 'undefined' ? navigator : {}, mm = typeof matchMedia !== 'undefined' ? matchMedia : null) {
  const ua = nav.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const homescreen = !!nav.standalone || !!(mm && mm('(display-mode: standalone)').matches);
  return { ios, homescreen };
}

// Kurzer Name des Geräts für die Liste in den Einstellungen
export function geraetName(ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '') {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Gerät';
  const br = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  return br && !['iPhone', 'iPad'].includes(os) ? `${os}, ${br}` : os;
}

// Was dieses Gerät kann, ohne den Server zu fragen.
// 'desktop' PC- oder Android-App | 'ios-home' iPhone im Browser | 'kein-push' Browser kann es nicht | 'ok'
export function moeglich(w = typeof window !== 'undefined' ? window : {}) {
  if (w.ppDesktop) return 'desktop';
  const nav = w.navigator || {};
  const { ios, homescreen } = geraetArt(nav, w.matchMedia ? (q) => w.matchMedia(q) : null);
  if (ios && !homescreen) return 'ios-home';
  if (!sameOrigin() || !nav.serviceWorker || !('PushManager' in w) || !('Notification' in w)) return 'kein-push';
  return 'ok';
}

const b64 = (s) => {
  const p = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};
export const gleicherSchluessel = (buf, schluessel) => {
  if (!buf || !schluessel) return false;
  const a = new Uint8Array(buf);
  const b = b64(schluessel);
  return a.length === b.length && a.every((x, i) => x === b[i]);
};

const zeitzone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Berlin';
  } catch (e) {
    return 'Europe/Berlin';
  }
};

let vorrat = null; // { info, reg }
const registrierung = async () => (await navigator.serviceWorker.getRegistration('/lernen')) || navigator.serviceWorker.register('/lernen/sw.js', { scope: '/lernen' });

// Stand für die Einstellungen:
// { zustand, text?, info?, an (dieses Gerät bekommt Mitteilungen), erlaubnis }
// zustand: 'ok' | 'desktop' | 'ios-home' | 'kein-push' | 'server-alt' | 'server-aus' | 'offline'
export async function status() {
  const m = moeglich();
  let info = null;
  try {
    info = await api('GET', '/api/lernen/mitteilungen');
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return { zustand: 'server-alt', text: SERVER_ALT_PUSH };
    return { zustand: 'offline', text: 'Server nicht erreichbar. Versuch es gleich noch mal.' };
  }
  if (!info.an) return { zustand: 'server-aus', text: info.grund || 'Mitteilungen sind auf dem Server aus.', info };
  if (m !== 'ok') return { zustand: m, info };
  const erlaubnis = Notification.permission;
  let an = false;
  try {
    const reg = await registrierung();
    vorrat = { info, reg };
    const sub = await reg.pushManager.getSubscription();
    an = !!(sub && erlaubnis === 'granted' && geraetId() && info.geraete.some((g) => g.id === geraetId()));
  } catch (e) {
    /* bleibt aus */
  }
  return { zustand: 'ok', info, an, erlaubnis };
}

// Schlüssel und Service Worker vorab laden, damit einschalten() nach dem Tippen sofort fragen kann
export async function vorbereiten() {
  if (vorrat || moeglich() !== 'ok') return;
  try {
    const info = await api('GET', '/api/lernen/mitteilungen');
    if (info.an) vorrat = { info, reg: await registrierung() };
  } catch (e) {
    /* später nochmal */
  }
}

const anmelden = async (sub) =>
  api('POST', '/api/lernen/mitteilungen/geraete', { kanal: 'webpush', ziel: sub.toJSON(), name: geraetName(), zeitzone: zeitzone(), adresse: location.origin });

const abonnieren = async (reg, schluessel) => {
  let sub = await reg.pushManager.getSubscription();
  // Neuer Schlüssel auf dem Server (z. B. nach einem Umzug): altes Abo beenden, neues holen
  if (sub && !gleicherSchluessel(sub.options && sub.options.applicationServerKey, schluessel)) {
    await sub.unsubscribe().catch(() => {});
    sub = null;
  }
  return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(schluessel) });
};

// Direkt aus dem Tippen auf den Schalter aufrufen. Ergebnis: { ok } oder { ok: false, text }
export async function einschalten() {
  if (!vorrat) await vorbereiten();
  if (!vorrat) return { ok: false, text: 'Mitteilungen gehen gerade nicht. Versuch es gleich noch mal.' };
  const erlaubnis = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (erlaubnis !== 'granted') return { ok: false, verweigert: true, text: verweigertText() };
  try {
    const sub = await abonnieren(vorrat.reg, vorrat.info.schluessel);
    const g = await anmelden(sub);
    ls.set(g.id);
    return { ok: true };
  } catch (e) {
    return { ok: false, text: e && e.message ? `Das hat nicht geklappt: ${e.message}` : 'Das hat nicht geklappt.' };
  }
}

export function verweigertText() {
  const { ios } = geraetArt();
  return ios
    ? 'Mitteilungen sind für den Prüfungsplaner gesperrt. Erlaube sie in den Einstellungen des iPhones unter Mitteilungen → Prüfungsplaner.'
    : 'Mitteilungen sind für diese Seite gesperrt. Erlaube sie in den Einstellungen des Browsers für diese Seite.';
}

// Dieses Gerät abmelden: auf dem Server und im Browser. Im Browser auch ohne Netz.
export async function ausschalten() {
  const id = geraetId();
  if (id) await api('DELETE', `/api/lernen/mitteilungen/geraete/${encodeURIComponent(id)}`).catch(() => {});
  try {
    const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration('/lernen'));
    const sub = reg && (await reg.pushManager.getSubscription());
    if (sub) await sub.unsubscribe();
  } catch (e) {
    /* egal */
  }
  ls.set('');
  return id;
}

// Bei jedem Start: angemeldetes Gerät neu melden (Zeitzone, neues Abo, neuer Schlüssel). Fragt nie nach Erlaubnis.
export async function auffrischen() {
  if (!geraetId() || moeglich() !== 'ok' || Notification.permission !== 'granted') return;
  try {
    const info = await api('GET', '/api/lernen/mitteilungen');
    if (!info.an) return;
    const reg = await registrierung();
    vorrat = { info, reg };
    const g = await anmelden(await abonnieren(reg, info.schluessel));
    ls.set(g.id);
  } catch (e) {
    /* nächster Start */
  }
}

export const testSenden = () => api('POST', '/api/lernen/mitteilungen/test', { geraet: geraetId() });
export const geraetEntfernen = (id) => api('DELETE', `/api/lernen/mitteilungen/geraete/${encodeURIComponent(id)}`);

// Uhrzeit für eigene Zeiten: 07:00 bis 21:59 (Ruhezeit 22 bis 7 Uhr)
export const zeitOk = (z) => typeof z === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(z) && z >= '07:00' && z < '22:00';

// Einstellungen der Person ändern: Schalter und eigene Uhrzeit
export function einstellungen(settings) {
  const m = (settings && settings.mitteilungen) || {};
  return { aus: Array.isArray(m.aus) ? m.aus : [], an: Array.isArray(m.an) ? m.an : [], zeiten: m.zeiten && typeof m.zeiten === 'object' ? m.zeiten : {} };
}
export const istAn = (settings, inhalt) => {
  const e = einstellungen(settings);
  return inhalt.vorgabeAus ? e.an.includes(inhalt.id) : !e.aus.includes(inhalt.id);
};
export function schalten(settings, id, an, vorgabeAus = false) {
  const e = einstellungen(settings);
  const liste = vorgabeAus ? 'an' : 'aus'; // Liste der Abweichungen von der Vorgabe
  const drin = vorgabeAus ? an : !an;
  return { mitteilungen: { ...e, [liste]: drin ? [...new Set([...e[liste], id])] : e[liste].filter((x) => x !== id) } };
}
export function zeitSetzen(settings, id, zeit) {
  const e = einstellungen(settings);
  const zeiten = { ...e.zeiten };
  if (zeit && zeitOk(zeit)) zeiten[id] = zeit;
  else delete zeiten[id];
  return { mitteilungen: { ...e, zeiten } };
}

// Antippen einer Mitteilung, während die App offen ist: Service Worker schickt { art: 'mitteilung', ziel }.
// Nur diese Seiten (gleiche Liste wie ZIELE in src/mitteilungen/pruefen.js im Planer-Server).
export const ZIELE = ['heute', 'lernen', 'ueben', 'klausur', 'profil', 'themen', 'lernfelder', 'lexikon', 'rechenwege', 'statistik', 'sammelheft', 'freunde', 'spiele', 'scoreboard', 'einstellungen/lernplan', 'einstellungen/antje', 'einstellungen/mitteilungen'];
export const ZIEL = /^[a-z]+(\/[a-z-]+)?$/;
export function zielAusNachricht(data, seiten = ZIELE) {
  if (!data || data.art !== 'mitteilung' || typeof data.ziel !== 'string' || !ZIEL.test(data.ziel)) return null;
  return seiten.includes(data.ziel) ? data.ziel : null;
}
