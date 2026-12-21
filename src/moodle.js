// Moodle-Katalog: Dokumente (Arbeitsblätter, Infos …), auf die Aufgaben in ihren Quellen verlinken.
// Er entsteht von selbst aus den Quellen, niemand muss ihn pflegen.
import { leseQuellen } from './quellen.js';
import { fachVon } from './data/faecher.js';

const IST_MOODLE = /^https?:\/\/lms\.lernen\.hamburg\//i;
// Bis App 0.8.7 schnitt der Import Quellen nach 300 Zeichen ab, der letzte Link ist dann kaputt.
const ABGESCHNITTEN = 300;

const dateiname = (url) => {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop()).replace(/\.\w{2,5}$/, '');
  } catch (e) {
    return '';
  }
};

// „Moodle VT4a LS02, Elektrotechnik: AB 4“ → { kurs: 'LS02', bereich: 'Elektrotechnik', titel: 'AB 4' }
// „Moodle VT4a Wirtschaft und Gesellschaft, LS 7 Kaufvertrag: 02a“ → Kurs „Wirtschaft und Gesellschaft“
export function zerlegeTitel(t, url = '') {
  const m = String(t || '').match(/^(?:[^:]{1,20}:\s*)?Moodle(?:\s+VT\w*)?(?:\s+([^:]+))?\s*:\s*(.*)$/s);
  const titel = (m ? m[2] : t || '').trim() || dateiname(url) || 'Dokument';
  const [kurs = '', ...bereich] = ((m && m[1]) || '').split(',').map((x) => x.trim());
  return { kurs, bereich: bereich.join(', '), titel };
}

// [{ url, titel, kurs, bereich, fach, themen: [...], aufgaben: [...] }], nach Kurs und Titel sortiert
export function moodleBlaetter(items) {
  const m = new Map();
  for (const it of items) {
    const quellen = leseQuellen(it.quelle);
    if (String(it.quelle || '').length === ABGESCHNITTEN) quellen.pop();
    for (const q of quellen) {
      if (!IST_MOODLE.test(q.url)) continue;
      const b = m.get(q.url) || { url: q.url, ...zerlegeTitel(q.titel, q.url), faecher: new Map(), themen: new Set(), aufgaben: [] };
      if (!b.aufgaben.includes(it)) {
        b.aufgaben.push(it);
        const f = fachVon(it.lf, it.topic);
        b.faecher.set(f, (b.faecher.get(f) || 0) + 1);
        if (it.topic) b.themen.add(it.topic);
      }
      m.set(q.url, b);
    }
  }
  return [...m.values()]
    .map(({ faecher, themen, ...b }) => ({ ...b, fach: [...faecher].sort((x, y) => y[1] - x[1])[0][0], themen: [...themen] }))
    .sort((a, b) => a.kurs.localeCompare(b.kurs, 'de', { numeric: true }) || a.titel.localeCompare(b.titel, 'de', { numeric: true }));
}

// Suche über Titel, Bereich, Themen und die Aufgaben dahinter (auch deren ID)
export function sucheBlaetter(blaetter, { such = '', fach = '', kurs = '' } = {}) {
  const worte = such.toLowerCase().split(/\s+/).filter(Boolean);
  return blaetter.filter((b) => {
    if ((fach && b.fach !== fach) || (kurs && b.kurs !== kurs)) return false;
    if (!worte.length) return true;
    const kopf = [b.titel, b.kurs, b.bereich, ...b.themen].join(' ').toLowerCase();
    return worte.every((w) => kopf.includes(w)) || b.aufgaben.some((it) => {
      const t = [it.id, it.q, it.a].join(' ').toLowerCase();
      return worte.every((w) => t.includes(w));
    });
  });
}
