// Baut das Verzeichnis aller Moodle-Dokumente für die Suche unter Lernen → Moodle.
// Quelle ist die Übersicht des Moodle-Archivs (HTML). Ergebnis ist die moodle-links.json, die Admins in der App hochladen.
// Ersetzt werden nur kurse und dokumente, alles andere in der Datei bleibt stehen.
// Aufruf: node scripts/moodle-index.mjs uebersicht.html moodle-links.json [--stichworte stichworte.json]
//   stichworte.json: { "<Link der Datei>": "Wörter aus dem Inhalt" }
// Die Schul-Links gehören nicht ins Repo: Ein- und Ausgabe liegen außerhalb.
import { readFileSync, writeFileSync } from 'node:fs';
import { kursName, urlKern } from '../src/moodle.js';

const [uebersicht, ziel, ...rest] = process.argv.slice(2);
if (!uebersicht || !ziel) {
  console.error('Aufruf: node scripts/moodle-index.mjs uebersicht.html moodle-links.json [--stichworte stichworte.json]');
  process.exit(1);
}
const stichDatei = rest[rest.indexOf('--stichworte') + 1];
const stich = rest.includes('--stichworte') ? JSON.parse(readFileSync(stichDatei, 'utf8')) : {};
const stichworte = new Map(Object.entries(stich).map(([u, w]) => [urlKern(u), w]));

const NAMEN = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'", nbsp: ' ' };
const klar = (s) => {
  let t = s;
  for (let i = 0; i < 2; i++) t = t.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, n) => NAMEN[n]); // Ordnernamen sind doppelt maskiert
  return t.normalize('NFC').replace(/\s+/g, ' ').trim();
};
const links = (s) => [...s.matchAll(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map((m) => ({ url: klar(m[1]).replace(/ /g, '%20'), text: klar(m[2]) }));
// Foren, Videochats, Umfragen und Abgaben anderer helfen beim Lernen nicht
const ONLINE = /\/mod\/(assign|quiz|book|page|onlyofficeeditor)\//;

const html = readFileSync(uebersicht, 'utf8');
const kurse = {};
const dokumente = [];
const da = new Set();
const dazu = (d) => {
  const k = urlKern(d.url);
  if (!/^https?:\/\//.test(d.url) || da.has(k)) return;
  da.add(k);
  const w = stichworte.get(k);
  dokumente.push(w ? { ...d, stichworte: w } : d);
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
        dazu({ url: l[0].url, titel: l[0].text, kurs, bereich: aus && klar(aus[1]) !== 'Textfeld' ? `${bereich}, ${klar(aus[1])}` : bereich, art: /class="v"/.test(li) ? 'video' : 'link' });
      } else {
        const pfad = l[0].text.split('/');
        const datei = pfad.pop();
        dazu({ url: l[1].url, titel: datei.replace(/\s*\.\w{2,5}$/, ''), kurs, bereich: [bereich, ...pfad].join(', ') });
      }
    }
  }
}
const alt = JSON.parse(readFileSync(ziel, 'utf8'));
writeFileSync(ziel, JSON.stringify({ ...alt, kurse, dokumente }, null, 1) + '\n');
console.log(`${Object.keys(kurse).length} Kurse, ${dokumente.length} Dokumente, davon ${dokumente.filter((d) => d.stichworte).length} mit Stichworten aus dem Inhalt`);
