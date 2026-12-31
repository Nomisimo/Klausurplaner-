// Berufswahl: welche Berufe eine Person wählen kann und was beim Wechsel mitgeht.
// settings.beruf = 'vt' | 'but' (ohne Angabe 'vt'). XP, Serie, Lernstand und Freunde gelten über Berufe hinweg.
// Prüfungstag, Einstufung und Tagesrunde gehören zum Beruf: Beim Wechsel liegen die des alten unter settings.jeBeruf.
import { BERUF, BERUFE, berufVonLf } from './data/curriculum.js';

// Weitere Berufe gibt es nur mit einem Server, der sie kennt (ab 0.18.0). Admins sehen sie schon vor der Freigabe.
export function waehlbareBerufe(store) {
  if (store.mode !== 'server' || !store.berufe) return BERUFE.slice(0, 1);
  const admin = store.konto && store.konto.rolle === 'admin';
  return BERUFE.filter((b, i) => !i || admin || store.berufe.includes(b.id));
}
export function aktiverBeruf(store) {
  const b = waehlbareBerufe(store).find((x) => x.id === (store.data.settings || {}).beruf);
  return b ? b.id : BERUFE[0].id;
}

const JE_BERUF = ['examDay', 'tagesplan'];
const vonBeruf = (s) => s.beruf || BERUFE[0].id;

export function berufWechsel(settings, neu) {
  const alt = vonBeruf(settings);
  if (alt === neu) return {};
  const { modell } = settings;
  const jeBeruf = { ...settings.jeBeruf, [alt]: { ...Object.fromEntries(JE_BERUF.map((k) => [k, settings[k]])), einstieg: modell && modell.einstieg } };
  const da = jeBeruf[neu] || {};
  delete jeBeruf[neu]; // steht ab jetzt wieder direkt in den Einstellungen
  return { beruf: neu, jeBeruf, ...Object.fromEntries(JE_BERUF.map((k) => [k, da[k]])), ...(modell ? { modell: { ...modell, einstieg: da.einstieg } } : {}) };
}

// Prüfungstag zum gewählten Beruf. Ist der gemerkte Beruf gerade nicht offen, zählt der Tag des angezeigten.
export function pruefungstag(settings) {
  const s = vonBeruf(settings) === BERUF.id ? settings : (settings.jeBeruf || {})[BERUF.id] || {};
  return s.examDay || BERUF.examDay;
}

// Wie viele Aufgaben zu welchem Beruf gehören, auch die mit 0: [{ id, kurz, n }]
export const jeBerufGezaehlt = (items) => BERUFE.map((b) => ({ id: b.id, kurz: b.kurz, n: items.filter((it) => berufVonLf(it.lf) === b.id).length }));

export const fuerBeruf = (items) => items.filter((it) => berufVonLf(it.lf) === BERUF.id);
