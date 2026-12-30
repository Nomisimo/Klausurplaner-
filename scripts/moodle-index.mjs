// Baut das Verzeichnis aller Moodle-Dokumente für die Suche unter Lernen → Moodle.
// Quelle ist die Übersicht des Moodle-Archivs (HTML). Ergebnis ist die moodle-links.json, die Admins in der App hochladen.
// Ersetzt werden nur kurse und dokumente, alles andere in der Datei bleibt stehen.
// Aufruf: node scripts/moodle-index.mjs uebersicht.html moodle-links.json [--texte volltexte.json]
//   volltexte.json: { dateien: [{ pfad, text, moodle_seite? }] }, pfad wie in der Übersicht. Aus dem Text kommen je Dokument
//   nur die kennzeichnenden Stichworte in die Datei, sie wird auch am Handy geladen.
// Die Schul-Links gehören nicht ins Repo: Ein- und Ausgabe liegen außerhalb.
import { readFileSync, writeFileSync } from 'node:fs';
import { kursName, urlKern } from '../src/moodle.js';

const [uebersicht, ziel, ...rest] = process.argv.slice(2);
if (!uebersicht || !ziel) {
  console.error('Aufruf: node scripts/moodle-index.mjs uebersicht.html moodle-links.json [--texte volltexte.json]');
  process.exit(1);
}
const dateien = rest[0] === '--texte' ? JSON.parse(readFileSync(rest[1], 'utf8')).dateien : [];

const NAMEN = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", nbsp: ' ' };
const klar = (s) => {
  let t = s;
  for (let i = 0; i < 2; i++) t = t.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, n) => NAMEN[n]); // Ordnernamen sind doppelt maskiert
  return t.normalize('NFC').replace(/\s+/g, ' ').trim();
};

// Stichworte eines Dokuments: Wörter, die hier oft und sonst selten vorkommen
const MAX_ZEICHEN = 900;
const woerter = (text) => {
  const n = new Map();
  // Am Zeilenende getrennte Wörter wieder zusammensetzen
  for (const w of text.normalize('NFC').replace(/([a-zäöüß])-\s*\n\s*([a-zäöüß])/g, '$1$2').match(/[\p{L}][\p{L}\d]*(?:-[\p{L}\d]+)*/gu) || []) {
    const kuerzel = /^[A-ZÄÖÜ]{3,6}$/.test(w);
    if (!kuerzel && (w.length < 5 || w.length > 40 || !/[aeiouyäöü]/i.test(w))) continue;
    const k = w.toLowerCase();
    n.set(k, (n.get(k) || 0) + 1);
  }
  return n;
};
const zahlen = dateien.map((d) => woerter(d.text || ''));
const inWievielen = new Map();
for (const z of zahlen) for (const w of z.keys()) inWievielen.set(w, (inWievielen.get(w) || 0) + 1);
const stichworte = (z) => {
  const beste = [...z].filter(([w]) => inWievielen.get(w) < dateien.length / 5).sort((a, b) => b[1] * Math.log(dateien.length / inWievielen.get(b[0])) - a[1] * Math.log(dateien.length / inWievielen.get(a[0])));
  let out = '';
  for (const [w] of beste) {
    if (out.length + w.length > MAX_ZEICHEN) break;
    out += (out ? ' ' : '') + w;
  }
  return out;
};
const nachPfad = new Map(dateien.map((d, i) => [klar(d.pfad), { seite: d.moodle_seite, stichworte: stichworte(zahlen[i]) }]));

const links = (s) => [...s.matchAll(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map((m) => ({ url: klar(m[1]).replace(/ /g, '%20'), text: klar(m[2]) }));
// Foren, Videochats, Umfragen und Abgaben anderer helfen beim Lernen nicht
const IST_SEITE = /^https?:\/\/\S+\/mod\/\w+\/view\.php\?id=\d+$/;
const ONLINE = /\/mod\/(assign|quiz|book|page|onlyofficeeditor)\//;

const html = readFileSync(uebersicht, 'utf8');
const kurse = {};
const dokumente = [];
const da = new Set();
const dazu = (d, pfad) => {
  const k = urlKern(d.url);
  if (!/^https?:\/\//.test(d.url) || da.has(k)) return;
  da.add(k);
  const t = nachPfad.get(pfad) || {};
  // Unter „Allgemeines“ liegen Stundenpläne und Listen mit Namen: nur der Titel
  dokumente.push({ ...d, ...(IST_SEITE.test(t.seite) ? { seite: t.seite } : {}), ...(t.stichworte && d.bereich !== 'Allgemeines' ? { stichworte: t.stichworte } : {}) });
};
for (const teil of html.split(/(?=<h2 )/).slice(1)) {
  const name = klar(teil.match(/<h2[^>]*>([^<]*)/)[1]);
  const kurs = kursName(name.replace(/^VT\w*\s+/, ''));
  kurse[kurs] = { titel: name, url: links(teil)[0].url };
  for (const abschnitt of teil.split(/(?=<h3>)/).slice(1)) {
    const bereich = klar(abschnitt.match(/<h3>(.*?)<\/h3>/s)[1]);
    if (bereich === 'Evaluation') continue;
    for (const [li] of abschnitt.matchAll(/<li.*?<\/li>/gs)) {
      const l = links(li);
      if (/^<li class="m">/.test(li)) {
        for (const x of l) if (ONLINE.test(x.url)) dazu({ url: x.url, titel: x.text, kurs, bereich, art: 'link' });
      } else if (/<span class="[vx]">/.test(li)) {
        const aus = li.match(/aus „(.*?)“/s);
        dazu({ url: l[0].url, titel: l[0].text, kurs, bereich: aus && klar(aus[1]) !== 'Textfeld' ? `${bereich}, ${klar(aus[1])}` : bereich, art: /class="v"/.test(li) ? 'video' : 'link', ...(l[1] ? { seite: l[1].url } : {}) });
      } else {
        const pfad = l[0].text.split('/');
        const datei = pfad.pop();
        dazu({ url: l[1].url, titel: datei.replace(/\s*\.\w{2,5}$/, ''), kurs, bereich: [bereich, ...pfad].join(', ') }, klar(decodeURIComponent(l[0].url)));
      }
    }
  }
}
// Dateien mit derselben Kontext-Nummer (pluginfile.php/<nummer>/) liegen im selben Material
const kontext = (d) => (d.url.match(/\/pluginfile\.php\/(\d+)\//) || [])[1];
const seiten = new Map();
for (const d of dokumente) if (d.seite && kontext(d)) seiten.set(kontext(d), new Set([...(seiten.get(kontext(d)) || []), d.seite]));
for (const d of dokumente) {
  const s = seiten.get(kontext(d));
  if (!d.seite && s && s.size === 1) [d.seite] = s;
}
const alt = JSON.parse(readFileSync(ziel, 'utf8'));
writeFileSync(ziel, JSON.stringify({ ...alt, kurse, dokumente }, null, 1) + '\n');
console.log(`${Object.keys(kurse).length} Kurse, ${dokumente.length} Dokumente, davon ${dokumente.filter((d) => d.stichworte).length} mit Stichworten aus dem Inhalt`);
