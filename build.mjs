// Baut die App als eine einzige HTML-Datei: dist/pruefungsplaner.html
import * as esbuild from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { ANTJE_CSS, MOTIVE } from './src/antje/motive.js';
import { startMarkup, START_WAHL } from './src/antje/startbild.js';

const watch = process.argv.includes('--watch');
// Versionsnummer aus package.json: steht in der HTML-Datei (Kommentar und meta) und in der App.
const version = JSON.parse(await readFile('package.json', 'utf8')).version;

// KaTeX setzt die Formeln. Nur die Schriften, die Formel.jsx braucht, kommen als data-URL in die Datei.
const KATEX_SCHRIFTEN = ['Main-Regular', 'Math-Italic', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular'];
async function katexCss() {
  const ordner = 'node_modules/katex/dist/';
  let css = (await readFile(ordner + 'katex.min.css', 'utf8')).replace(/@font-face\{[^}]*\}/g, (f) => (KATEX_SCHRIFTEN.some((n) => f.includes(`KaTeX_${n}.woff2`)) ? f : ''));
  for (const n of KATEX_SCHRIFTEN) {
    const daten = (await readFile(`${ordner}fonts/KaTeX_${n}.woff2`)).toString('base64');
    css = css.replace(new RegExp(`src:[^;}]*KaTeX_${n}\\.woff2[^;}]*`), () => `src:url(data:font/woff2;base64,${daten}) format("woff2")`);
  }
  if (/url\((?!data:)/.test(css)) throw new Error('KaTeX-CSS verweist noch auf eine Datei');
  return '/* KaTeX, MIT-Lizenz, (c) 2013-2020 Khan Academy and other contributors, https://katex.org */\n' + css;
}

// Kleines, durchsichtiges Startfenster der PC-App (electron/main.cjs): nur Antje, freigestellt
const startFenster = (markup, css) => `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Prüfungsplaner</title>
<style>${ANTJE_CSS}</style>
<style>html, body { margin: 0; background: transparent; overflow: hidden; }
${css}
.start-antje { --s: 270px; }</style>
</head>
<body>
<div id="start" class="fenster" role="status" aria-label="Prüfungsplaner wird geladen">${markup}</div>
<script>${START_WAHL}</script>
</body>
</html>
`;

async function assemble(result) {
  const js = result.outputFiles.find((f) => f.path.endsWith('.js')).text;
  const startCss = await readFile('src/start.css', 'utf8');
  const start = startMarkup((id) => inflateSync(Buffer.from(MOTIVE[id], 'base64')).toString('utf8'));
  const css = (await katexCss()) + '\n' + (await readFile('src/styles.css', 'utf8')) + '\n' + (await readFile('src/oberflaeche.css', 'utf8')) + '\n' + (await readFile('src/pc.css', 'utf8')) + '\n' + startCss;
  const tpl = await readFile('src/index.html', 'utf8');
  // Spaltenbeschriftung für mobile Tabellen (.stack) automatisch setzen.
  const labels = "new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});";
  // Erst das Startbild zeichnen lassen, dann die App starten (im Hintergrund kommt kein Bild, darum die Frist).
  const nachStartbild = `(()=>{let an=0;const los=()=>{if(an)return;an=1;\n${labels + js}\n};requestAnimationFrame(()=>setTimeout(los));setTimeout(los,250)})();`;
  const safeJs = nachStartbild.replace(/<\/script/gi, '<\\/script');
  // Antje als Favicon und App-Symbol (Startbildschirm), direkt in die Datei eingebettet
  const bild = async (f) => 'data:image/png;base64,' + (await readFile('src/icons/' + f)).toString('base64');
  // Symbole der weiteren Berufe (src/icons/<beruf>), das der Veranstaltungstechnik steht direkt in der Seite
  const symbole = { but: { icon: await bild('but/favicon.png'), 'apple-touch-icon': await bild('but/apple-touch-icon.png') } };
  const symbolKopf = (await readFile('src/symbol-kopf.js', 'utf8')).replace("'/*SYMBOLE*/'", () => JSON.stringify(symbole));
  const html = tpl
    .replace('/*FAVICON*/', await bild('favicon.png'))
    .replace('/*TOUCHICON*/', await bild('apple-touch-icon.png'))
    .replace('/*SYMBOLKOPF*/', () => symbolKopf)
    .replace('/*STYLES*/', () => css)
    .replace('/*ANTJECSS*/', () => ANTJE_CSS)
    .replace('<!--START-->', () => start)
    .replace('/*STARTWAHL*/', () => START_WAHL)
    .replace('/*SCRIPT*/', () => safeJs)
    .replace('<!DOCTYPE html>', `<!DOCTYPE html>\n<!-- Prüfungsplaner ${version} -->`)
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="version" content="${version}">`);
  await mkdir('dist', { recursive: true });
  await writeFile('dist/pruefungsplaner.html', html);
  await writeFile('dist/start.html', startFenster(start, startCss));
  console.log(`dist/pruefungsplaner.html (${version}) ${(html.length / 1024).toFixed(0)} KB`);
}

const options = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: !watch && !process.env.NOMIN,
  format: 'iife',
  target: ['es2020'],
  jsx: 'automatic',
  loader: { '.md': 'text', '.webp': 'dataurl' },
  write: false,
  outdir: 'dist',
  define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"', __APP_VERSION__: JSON.stringify(version) },
  plugins: [{ name: 'assemble', setup(b) { b.onEnd((r) => r.errors.length || assemble(r)); } }],
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('Beobachte Änderungen …');
} else {
  await esbuild.build(options);
}
