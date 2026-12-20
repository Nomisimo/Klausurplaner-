// Baut die App als eine einzige HTML-Datei: dist/pruefungsplaner.html
import * as esbuild from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const watch = process.argv.includes('--watch');

async function assemble(result) {
  const js = result.outputFiles.find((f) => f.path.endsWith('.js')).text;
  const css = await readFile('src/styles.css', 'utf8');
  const tpl = await readFile('src/index.html', 'utf8');
  // Spaltenbeschriftung für mobile Tabellen (.stack) automatisch setzen.
  const labels = "new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});";
  const safeJs = (labels + js).replace(/<\/script/gi, '<\\/script');
  // Antje als Favicon und App-Symbol (Startbildschirm), direkt in die Datei eingebettet
  const bild = async (f) => 'data:image/png;base64,' + (await readFile('src/icons/' + f)).toString('base64');
  const html = tpl
    .replace('/*FAVICON*/', await bild('favicon.png'))
    .replace('/*TOUCHICON*/', await bild('apple-touch-icon.png'))
    .replace('/*STYLES*/', () => css)
    .replace('/*SCRIPT*/', () => safeJs);
  await mkdir('dist', { recursive: true });
  await writeFile('dist/pruefungsplaner.html', html);
  console.log(`dist/pruefungsplaner.html ${(html.length / 1024).toFixed(0)} KB`);
}

const options = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: !watch && !process.env.NOMIN,
  format: 'iife',
  target: ['es2020'],
  jsx: 'automatic',
  loader: { '.md': 'text' },
  write: false,
  outdir: 'dist',
  define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
  plugins: [{ name: 'assemble', setup(b) { b.onEnd((r) => r.errors.length || assemble(r)); } }],
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('Beobachte Änderungen …');
} else {
  await esbuild.build(options);
}
