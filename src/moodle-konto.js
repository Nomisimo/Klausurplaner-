// Eigenes Moodle-Konto auf dem Planer-Server verbinden und Dateien aus Moodle holen.
// Das Moodle-Passwort geht nur einmal zum Anmelden durch den Server und wird nirgends gespeichert.
import { api, apiDatei, serverUrl } from './server-api.js';

const WEG = '/api/lernen/moodle';

export const moodleKonto = () => api('GET', WEG + '/konto');
export const moodleVerbinden = (name, passwort) => api('POST', WEG + '/konto', { name, passwort }, { timeoutMs: 45000 });
export const moodleTrennen = () => api('DELETE', WEG + '/konto');
export const moodleDatei = (url) => apiDatei(WEG + '/datei', { url });

// Nur Dateien lassen sich in der App öffnen, Kurse, Tests und Abgaben gibt es nur in Moodle selbst.
export const istDatei = (url) => /\/pluginfile\.php\/\d+\/.+/.test(String(url || ''));

export function dateiName(url) {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop()).replace(/[\\/:*?"<>|]/g, '-') || 'Moodle-Datei';
  } catch (e) {
    return 'Moodle-Datei';
  }
}

// Was die App selbst zeigen kann. Nach Endung und Typ, weil Moodle manches nur als „octet-stream“ schickt.
export function dateiArt(name, typ = '') {
  if (typ === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (/^image\/(png|jpeg|gif|webp)$/.test(typ) || /\.(png|jpe?g|gif|webp)$/i.test(name)) return 'bild';
  return 'andere';
}

// Ohne https ginge das Schul-Passwort im Klartext durchs Netz.
export function unverschluesselt(url = serverUrl()) {
  return /^http:\/\/(?!localhost(?=[:/]|$)|127\.0\.0\.1(?=[:/]|$))/i.test(url);
}
