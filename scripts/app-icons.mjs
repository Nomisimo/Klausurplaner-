// Zeichnet das App-Symbol für Bild und Ton (Antje mit Kopfhörern) in allen Größen.
// Aufruf: node scripts/app-icons.mjs [Ordner src/lernen-dateien des Planer-Servers]
// Braucht playwright (npm i --no-save playwright). Das Symbol der Veranstaltungstechnik bleibt unberührt.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { ANTJE_CSS, MOTIVE } from '../src/antje/motive.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = process.argv[2];
const RES = 'android/app/src/main/res/';
const roh = inflateSync(Buffer.from(MOTIVE.antje_212_bt_on_air_kopfhoerer, 'base64')).toString('utf8');
const inhalt = roh.slice(roh.indexOf('>') + 1, roh.lastIndexOf('</svg>'));

// Ausschnitt in den Koordinaten des Motivs: normal randvoll, für Android größer (das System schneidet den Rand ab)
const NORMAL = [20, 4, 200];
const ANDROID = [-35, -51, 310];
const svg = ([x, y, n]) => `<svg class="antje" xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${n} ${n}">
<defs><linearGradient id="grund" gradientUnits="userSpaceOnUse" x1="${x + n * 0.33}" y1="${y}" x2="${x + n * 0.67}" y2="${y + n}"><stop stop-color="#e3d0ff"/><stop offset="1" stop-color="#9a6cf0"/></linearGradient>
<clipPath id="saum"><rect x="0" y="203" width="260" height="5"/></clipPath></defs>
<rect x="${x}" y="${y}" width="${n}" height="${n}" fill="url(#grund)"/>
<g id="unten" transform="translate(0 203) scale(1 20) translate(0 -203)" clip-path="url(#saum)"></g><g id="oben">${inhalt}</g></svg>`;
const STIL = `${ANTJE_CSS}body{margin:0}*{animation:none!important}.halo,.schatten,.requisite,.ueberlagerung{display:none!important}#bild{position:absolute;overflow:hidden}#bild svg{display:block;width:100%;height:100%}`;

// [Datei, Kantenlänge, Ausschnitt, Rand je Seite (Anteil), Eckenradius (Anteil am Bild), Schatten]
const BILDER = [
  ['src/icons/but/favicon.png', 64, NORMAL, 0, 0.22],
  ['src/icons/but/apple-touch-icon.png', 180, NORMAL, 0, 0],
  ['electron/icons/but.png', 512, NORMAL, 100 / 1024, 0.22, true],
  ...Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }).flatMap(([d, k]) => [
    [`${RES}mipmap-${d}/ic_launcher_but.png`, 48 * k, NORMAL, 0, 0.22],
    [`${RES}mipmap-${d}/ic_launcher_but_round.png`, 48 * k, NORMAL, 0, 0.5],
    [`${RES}mipmap-${d}/ic_launcher_but_foreground.png`, 108 * k, ANDROID, 0, 0],
  ]),
  ...(server ? [[`${server}/icon-192-but.png`, 192, NORMAL, 0, 0], [`${server}/icon-512-but.png`, 512, NORMAL, 0, 0]] : []),
];

const browser = await chromium.launch();
const seite = await browser.newPage();
for (const [datei, n, ausschnitt, rand, radius, schatten] of BILDER) {
  mkdirSync(datei.slice(0, datei.lastIndexOf('/')), { recursive: true });
  const r = n * rand;
  await seite.setViewportSize({ width: n, height: n });
  await seite.setContent(`<style>${STIL}#bild{inset:${r}px;border-radius:${(n - 2 * r) * radius}px;${schatten ? `box-shadow:0 ${n * 0.01}px ${n * 0.025}px rgba(0,0,0,.35)` : ''}}</style><div id="bild">${svg(ausschnitt)}</div>`);
  await seite.evaluate(() => {
    // Zwei weiße Flächen zwischen Mütze und Kopfhörerbügel gehören zum Hintergrund
    for (const p of document.querySelectorAll('.antje-figur .c-zaehne')) if (p.getBBox().y < 60) p.style.fill = 'url(#grund)';
    // Körper nach unten verlängern, das Motiv endet dort mit einem Bogen
    document.getElementById('unten').append(document.querySelector('.antje-figur').cloneNode(true));
  });
  await seite.screenshot({ path: datei, omitBackground: true });
}
await browser.close();
console.log(`${BILDER.length} Bilder`);
