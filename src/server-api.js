// Verbindung zum Planer-Server (/api/lernen). Adresse und Anmeldung liegen im localStorage.
// Die Web-App unter <server>/lernen nutzt automatisch ihren eigenen Server,
// die PC-App (Electron) fragt beim ersten Start nach der Adresse.

const URL_KEY = 'pruefungsplaner:server';
const TOKEN_KEY = 'pruefungsplaner:token';
const LOCAL_KEY = 'pruefungsplaner:ohne-server';

const ls = {
  get: (k) => {
    try {
      return localStorage.getItem(k) || '';
    } catch (e) {
      return '';
    }
  },
  set: (k, v) => {
    try {
      if (v) localStorage.setItem(k, v);
      else localStorage.removeItem(k);
    } catch (e) {
      /* ohne localStorage nur für diese Sitzung */
    }
  },
};

export const desktop = typeof window !== 'undefined' && window.ppDesktop ? window.ppDesktop : null;

// Wird die App vom Server selbst ausgeliefert (…/lernen)?
export function sameOrigin() {
  if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return '';
  return /^\/lernen\/?$/.test(location.pathname) ? location.origin : '';
}

export function normUrl(u) {
  let s = String(u || '').trim().replace(/\/+$/, '').replace(/\/lernen$/, '');
  if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s;
  return s;
}

export const serverUrl = () => sameOrigin() || ls.get(URL_KEY);
export const token = () => ls.get(TOKEN_KEY);
export const wantsLocal = () => !sameOrigin() && ls.get(LOCAL_KEY) === '1';
export const setLocal = (on) => ls.set(LOCAL_KEY, on ? '1' : '');

// Die Fassung aus Google Play verbindet sich nur verschlüsselt (android/app/src/play)
export const nurHttps = (base, app = desktop) => !!(app && app.play) && !/^https:\/\//i.test(base);
const pruefeHttps = (base) => {
  if (nurHttps(base)) throw new ApiError(0, 'Diese App verbindet sich nur verschlüsselt, die Adresse muss mit https:// beginnen');
};

export class ApiError extends Error {
  constructor(status, message, grund) {
    super(message);
    this.status = status;
    this.grund = grund;
  }
}

export async function api(method, path, body, opts = {}) {
  const base = serverUrl();
  if (!base) throw new ApiError(0, 'Keine Server-Adresse eingetragen.');
  return anfrage(base, token(), method, path, body, opts);
}

// Anfrage an einen beliebigen Server (auch einen anderen als den eigenen, z. B. beim Umzug der Daten).
export async function anfrage(base, tok, method, path, body, { timeoutMs } = {}) {
  pruefeHttps(base);
  const init = {
    method,
    headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  };
  let status, text;
  try {
    if (desktop && desktop.fetch) {
      const r = await desktop.fetch(base + path, init);
      if (r.fehler) throw new Error(r.fehler);
      ({ status, text } = r);
    } else {
      // Offline sofort abbrechen, bei schlechtem Netz nach 12 s, damit die App mit dem gespeicherten Stand startet
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('offline');
      const ab = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const t = ab ? setTimeout(() => ab.abort(), timeoutMs || (method === 'GET' ? 12000 : 30000)) : null;
      try {
        const r = await fetch(base + path, ab ? { ...init, signal: ab.signal } : init);
        status = r.status;
        text = await r.text();
      } finally {
        if (t) clearTimeout(t);
      }
    }
  } catch (e) {
    throw new ApiError(0, 'Server nicht erreichbar' + (e && e.message ? ` (${e.message})` : ''));
  }
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    /* kein JSON */
  }
  if (status === 413) throw new ApiError(413, (data && data.error) || 'Zu groß für den Server (bei einem Reverse-Proxy davor das Upload-Limit erhöhen, nginx: client_max_body_size)');
  if (status >= 400 || status === 0) throw new ApiError(status, (data && data.error) || `Fehler ${status}`, data && data.grund);
  return data;
}

async function alleBytes(r, onAnteil) {
  const ganz = Number(r.headers.get('content-length')) || 0;
  if (!onAnteil || !ganz || !r.body) return r.arrayBuffer();
  const teile = [];
  let da = 0;
  const leser = r.body.getReader();
  for (let t = await leser.read(); !t.done; t = await leser.read()) {
    teile.push(t.value);
    da += t.value.length;
    onAnteil(Math.min(1, da / ganz));
  }
  return new Blob(teile).arrayBuffer();
}

// Datei vom Planer-Server holen: { bytes: ArrayBuffer, typ }. Große Dateien dürfen dauern, daher ohne Frist.
// onAnteil bekommt dabei den Anteil von 0 bis 1, wenn die Länge bekannt ist (nicht in der PC-App).
export async function apiDatei(path, body, onAnteil) {
  const base = serverUrl();
  if (!base) throw new ApiError(0, 'Keine Server-Adresse eingetragen.');
  pruefeHttps(base);
  const init = { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() }, body: JSON.stringify(body) };
  let status, typ, bytes;
  try {
    if (desktop && desktop.fetch) {
      const r = await desktop.fetch(base + path, { ...init, binaer: true });
      if (r.fehler) throw new Error(r.fehler);
      ({ status, typ, bytes } = r);
    } else {
      const r = await fetch(base + path, init);
      status = r.status;
      typ = r.headers.get('content-type') || '';
      bytes = await alleBytes(r, status < 400 && onAnteil);
    }
  } catch (e) {
    throw new ApiError(0, 'Server nicht erreichbar' + (e && e.message ? ` (${e.message})` : ''));
  }
  if (status >= 400) {
    let data = null;
    try {
      data = JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      /* kein JSON */
    }
    throw new ApiError(status, (data && data.error) || `Fehler ${status}`, data && data.grund);
  }
  return { bytes, typ: typ.split(';')[0].trim() };
}

export async function login(url, name, passwort) {
  if (!sameOrigin()) ls.set(URL_KEY, normUrl(url));
  ls.set(TOKEN_KEY, '');
  const r = await api('POST', '/api/lernen/anmelden', { name, passwort });
  ls.set(TOKEN_KEY, r.token);
  setLocal(false);
  return r;
}

export async function logout(body) {
  try {
    await api('POST', '/api/lernen/abmelden', body);
  } catch (e) {
    /* auch offline abmelden */
  }
  ls.set(TOKEN_KEY, '');
}

export const forgetToken = () => ls.set(TOKEN_KEY, '');
