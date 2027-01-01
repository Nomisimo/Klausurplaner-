// Eigenes Moodle-Konto auf dem Planer-Server verbinden und Dateien aus Moodle holen.
// Das Moodle-Passwort geht nur einmal zum Anmelden durch den Server und wird nirgends gespeichert.
import { api, apiDatei, serverUrl } from './server-api.js';

const WEG = '/api/lernen/moodle';

export const moodleKonto = () => api('GET', WEG + '/konto');
export const moodleVerbinden = (name, passwort) => api('POST', WEG + '/konto', { name, passwort }, { timeoutMs: 45000 }).then((k) => (ladeStellen(true), k));
export const moodleTrennen = () => api('DELETE', WEG + '/konto');
export const moodleDatei = (url, onAnteil) => apiDatei(WEG + '/datei', { url }, onAnteil);

// Wo Material im Kurs liegt. Einmal je Sitzung, nach dem Verbinden neu. Ältere Server kennen das nicht: null.
let stellen = null;
let laedt = null;
const hoerer = new Set();
export const stellenDa = () => stellen;
export function ladeStellen(neu = false) {
  if (!neu && laedt) return laedt;
  laedt = api('GET', WEG + '/stellen', undefined, { timeoutMs: 60000 }).then(
    (r) => {
      stellen = r && r.module ? r : null;
      hoerer.forEach((f) => f());
    },
    () => {},
  );
  return laedt;
}
export function beiStellen(f) {
  hoerer.add(f);
  return () => hoerer.delete(f);
}

// Kurse am Handy in der Moodle-App öffnen: Einstellung nur für dieses Gerät, denn eine Webseite erfährt nicht,
// ob die App da ist. Ohne sie zeigt das iPhone eine Fehlermeldung.
const APP_KEY = 'pruefungsplaner:moodle-app';
export const inMoodleApp = () => {
  try {
    return localStorage.getItem(APP_KEY) === '1';
  } catch (e) {
    return false;
  }
};
export function setzeMoodleApp(an) {
  try {
    if (an) localStorage.setItem(APP_KEY, '1');
    else localStorage.removeItem(APP_KEY);
  } catch (e) {
    /* ohne localStorage bleibt es beim Browser */
  }
  hoerer.forEach((f) => f());
}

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
  if (/^video\/(mp4|quicktime|x-m4v|webm)$/.test(typ) || VIDEO.test(name)) return 'video';
  return 'andere';
}
const VIDEO = /\.(mp4|m4v|mov|webm)$/i;
// Videodatei in Moodle. MPEG, AVI und Ähnliches spielt kein Browser ab, das bleibt ein Dokument.
export const istVideoDatei = (url) => istDatei(url) && VIDEO.test(dateiName(url));
// Browser spielen ein Video nur mit passendem Typ. MOV vom iPhone ist meist dasselbe wie MP4.
export const videoTyp = (name, typ = '') => (/webm/i.test(typ) || /\.webm$/i.test(name) ? 'video/webm' : 'video/mp4');

// Ohne https ginge das Schul-Passwort im Klartext durchs Netz.
export function unverschluesselt(url = serverUrl()) {
  return /^http:\/\/(?!localhost(?=[:/]|$)|127\.0\.0\.1(?=[:/]|$))/i.test(url);
}
