// Rendert Brett und Figuren des Brettspiels aus szene.js (three.js) als WebP nach src/brett/ und schreibt dort punkte.js.
// Nur nötig, wenn sich das Brett ändert. Die App selbst braucht three.js nicht:
//   npm i --no-save three && node scripts/brett/export.mjs
// Braucht Playwright mit Chromium. Felder und Abkürzungen in szene.js müssen zu src/brettspiel.js passen.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { inflateSync } from 'node:zlib';
import { MOTIVE } from '../../src/antje/motive.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const HIER = fileURLToPath(new URL('.', import.meta.url));
const WURZEL = fileURLToPath(new URL('../../', import.meta.url));
const ZIEL = WURZEL + 'src/brett';
const CAM = { cam: [0, 57, 48], auf: [0, 0, -1.2], fov: 17.9 };
const FIG = { antje: ['antje_109_vt_crew_shirt_backstage', '#e5533d'], fisch: ['fisch_161_helm_daumen_hoch', '#ffc800'], helm: ['antje_081_vt_schutzhelm_klemmbrett', '#1cb0f6'], funk: ['fisch_169_headset_funkgeraet', '#58cc02'], angel: ['antje_205_bt_tonangel_aussenaufnahme', '#a97fe8'], mikro: ['fisch_165_mikrofon_singen', '#ff8a3c'] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.route('http://brett.test/**', (r) => {
    const w = new URL(r.request().url()).pathname;
    if (w.startsWith('/fig/')) return r.fulfill({ contentType: 'image/svg+xml', body: inflateSync(Buffer.from(MOTIVE[w.slice(5, -4)], 'base64')) });
    return r.fulfill({ contentType: w.endsWith('.js') ? 'text/javascript' : 'text/html', body: fs.readFileSync((w.startsWith('/node_modules/') ? WURZEL : HIER) + w.slice(1)) });
  });
  await p.goto('http://brett.test/szene.html');
  await p.waitForFunction('window.bereit', null, { timeout: 90000 });
  // zuschneiden und als WebP sichern; gibt den Ausschnitt in Bildpunkten zurück
  const webp = (c, q, max) => p.evaluate(async ([c, q, max]) => {
    const i = new Image(); i.src = await window.shoot(c); await i.decode();
    const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, k.width, k.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
    for (let y = 0; y < k.height; y++) for (let x = 0; x < k.width; x++) if (d[(y * k.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, f = Math.min(1, max / h); const o = document.createElement('canvas'); o.width = Math.round(w * f); o.height = Math.round(h * f); const u = o.getContext('2d'); u.imageSmoothingQuality = 'high'; u.drawImage(k, x0, y0, w, h, 0, 0, o.width, o.height);
    return { url: o.toDataURL('image/webp', q), x0, y0, w, h };
  }, [c, q, max]);
  const c = { ...CAM, w: 1000, h: 1500, q: 2, figuren: [] };
  const r = await webp(c, 0.84, 1900);
  const raw = await p.evaluate(() => ({ f: [...Array(28).keys()].map((i) => window.feldpx(i)), w: window.wege(), b: window.proj([0, 0.9, -9]) }));
  const pr = ([x, y]) => [+((x * 2 - r.x0) / r.w * 100).toFixed(2), +((y * 2 - r.y0) / r.h * 100).toFixed(2)];
  const save = (n, u) => { const d = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(`${ZIEL}/${n}.webp`, d); console.log(n, (d.length / 1024).toFixed(0) + ' KB'); };
  save('brett', r.url);
  const figuren = {};
  for (const [id, [bild, farbe]] of Object.entries(FIG)) {
    const fc = { ...CAM, w: 1000, h: 1500, q: 8, allein: true, figuren: [{ bild: bild + '.svg', farbe, pos: [0, 0.1, 0] }] };
    // kleiner Ausschnitt um die Figur, dafür groß gerechnet
    const s = await p.evaluate(async (c) => { await window.shoot({ ...c, q: 1, w: 1000, h: 1500 }); return window.proj([0, 0.1, 0]); }, fc);
    const W = 260, H = 260; fc.w = 1000; fc.h = 1500; fc.schnitt = [s[0] - W / 2, s[1] - H * 0.8, W, H];
    const a = await webp(fc, 0.86, 420);
    figuren[id] = { farbe, breite: +(a.w / 8 * 2 / r.w * 100).toFixed(2), seiten: +(a.w / a.h).toFixed(4), x: +(((W / 2) * 8 - a.x0) / a.w * 100).toFixed(1), y: +(((H * 0.8) * 8 - a.y0) / a.h * 100).toFixed(1) };
    save('figur-' + id, a.url);
  }
  const out = `// Erzeugt von scripts/brett/export.mjs. Nicht von Hand ändern. Punkte in Prozent des Brettbilds.
export const SEITEN = ${(r.w / r.h).toFixed(4)}; // Breite zu Höhe
export const PUNKTE = ${JSON.stringify(raw.f.map(pr))};
export const BUEHNE = ${JSON.stringify(pr(raw.b))};
export const KABELWEG = ${JSON.stringify(Object.fromEntries(Object.entries(raw.w).map(([k, l]) => [k, l.map(pr)])))};
// breite: Prozent der Brettbreite, x und y: Standpunkt im Bild der Figur
export const FIGUREN = ${JSON.stringify(figuren, null, 2)};
`;
  fs.writeFileSync(`${ZIEL}/punkte.js`, out);
  await b.close();
})();
