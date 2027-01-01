// Web-App auf dem Planer-Server aktualisieren (nur Admins, ab Planer-Server 0.13.0): Der Server holt
// pruefungsplaner.html selbst aus dem neuesten GitHub-Release. Ein gemeinsamer Zustand für Hinweisleiste und Karte.
import { api, sameOrigin } from './server-api.js';

export const SERVER_BEFEHL = 'git pull && git submodule update --init && docker compose up -d --build';

const LEER = { stand: null, alt: false, laeuft: '', meldung: '', fehler: '', fertig: '', bereit: false };
let state = LEER;
const subs = new Set();
const set = (x) => {
  state = { ...state, ...x };
  for (const f of subs) f();
};
export const abonniere = (f) => (subs.add(f), () => subs.delete(f));
export const zustand = () => state;

// Nachricht vom Service Worker: neue Fassung liegt auf dem Gerät. Gleich beim Laden des Moduls anmelden, sie kann früh kommen.
if (typeof navigator !== 'undefined' && navigator.serviceWorker && sameOrigin()) {
  navigator.serviceWorker.addEventListener('message', (e) => e.data && e.data.art === 'app-neu' && set({ bereit: true }));
}

// still: beim Start der App. Kein Netz oder ein älterer Server sollen dann nicht stören.
export async function suchen({ still = false, frisch = false } = {}) {
  if (state.laeuft) return;
  set({ laeuft: 'suchen', fehler: '', meldung: '' });
  try {
    const stand = await api('GET', '/api/lernen/app/update' + (frisch ? '?frisch=1' : ''), undefined, { timeoutMs: 20000 });
    set({ stand, alt: false, laeuft: '', meldung: frisch && !stand.app.neu ? 'Die Web-App ist aktuell.' : '' });
  } catch (e) {
    const alt = e.status === 404;
    set({ alt, laeuft: '', fehler: still || alt ? '' : e.message });
  }
}

export async function aktualisieren() {
  if (state.laeuft) return;
  set({ laeuft: 'laden', fehler: '', meldung: '' });
  try {
    const r = await api('POST', '/api/lernen/app/update', undefined, { timeoutMs: 150000 });
    const stand = state.stand && { ...state.stand, app: { ...state.stand.app, installiert: r.version, neu: false } };
    set({ stand, laeuft: '', fertig: r.version, meldung: `Version ${r.version} ist auf dem Server. ${sameOrigin() ? 'Einmal neu laden, dann läuft sie auch hier.' : 'Sie gilt für alle unter /lernen.'}` });
  } catch (e) {
    set({ laeuft: '', fehler: e.message });
  }
}
