// Übernimmt das Antje-SVG-Paket (Ordner antje-svg-v3 aus der ZIP) in die App.
// Aufruf: node scripts/antje-import.mjs <pfad/zu/antje-svg-v3> [--alle]
// Ohne --alle kommen nur die Motive in die App, die posen.json nennt. Jedes Motiv ist mit deflate gepackt (base64).
// Eigene Motive aus src/antje/eigene/*.svg (gleicher Aufbau) kommen immer mit.
// Schreibt src/antje/motive.js (SVGs ohne Stil, gemeinsames CSS einmal) und src/antje/posen.js.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const quelle = process.argv[2];
const alle = process.argv.includes('--alle');
if (!quelle) {
  console.error('Aufruf: node scripts/antje-import.mjs <ordner antje-svg-v3>');
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(path.join(quelle, 'manifest.json'), 'utf8'));
const posen = JSON.parse(fs.readFileSync(path.join(quelle, 'posen.json'), 'utf8'));

// CSS in Blöcke der obersten Ebene zerlegen (Regeln, @media, @keyframes)
function bloecke(css) {
  const out = [];
  let tiefe = 0;
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') tiefe++;
    else if (css[i] === '}' && --tiefe === 0) {
      out.push(css.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  return out;
}

const VERBOTEN = [/<script/i, /<foreignObject/i, /<image/i, /\son[a-z]+\s*=/i, /href\s*=\s*["'](?!#)/i, /url\(\s*['"]?(?!#)/i, /@import/i, /javascript:/i];
const EIGENE = 'src/antje/eigene';
const eigene = fs.readdirSync(EIGENE).filter((f) => f.endsWith('.svg')).sort().map((f) => ({
  id: f.slice(0, -4),
  datei: path.resolve(EIGENE, f),
  nummer: f.split('_')[1],
  titel: (fs.readFileSync(path.join(EIGENE, f), 'utf8').match(/<title>([\s\S]*?)<\/title>/) || [])[1] || f,
  stimmung: 'froh',
}));
const regeln = new Map();
const motive = {};
const info = {};
for (const m of [...manifest.motive, ...eigene]) {
  let svg = fs.readFileSync(path.resolve(quelle, m.datei), 'utf8').trim();
  for (const v of VERBOTEN) if (v.test(svg)) throw new Error(`${m.id}: unerlaubter Inhalt ${v}`);
  const stil = svg.match(/<style>([\s\S]*?)<\/style>/);
  if (stil) {
    for (let b of bloecke(stil[1])) {
      b = b.replace(/\.antje(?=[\s\[.:,{>)])/g, '.antje-svg');
      const sel = b.slice(0, b.indexOf('{'));
      if (!b.startsWith('@media') && regeln.has(sel) && regeln.get(sel) !== b) throw new Error(`${m.id}: Regel ${sel} widerspricht einem anderen Motiv`);
      if (!regeln.has(b.startsWith('@media') ? b : sel)) regeln.set(b.startsWith('@media') ? b : sel, b);
    }
    svg = svg.replace(stil[0], '');
  }
  // Wurzelklasse umbenennen, damit das CSS nicht mit der App-Klasse .antje kollidiert
  if (!/^<svg[^>]*\sclass="antje[\s"]/.test(svg)) throw new Error(`${m.id}: Wurzelklasse antje fehlt`);
  svg = svg.replace(/^(<svg[^>]*\sclass=")antje([\s"])/, '$1antje-svg$2');
  {
  }
  svg = svg.replace(/\s+role="img"/, ' aria-hidden="true" focusable="false"').replace(/<title>[\s\S]*?<\/title>/, '');
  motive[m.id] = svg;
  info[m.id] = { titel: m.titel, nummer: m.nummer, stimmung: m.stimmung || '', figuren: m.figuren || ['antje'] };
}

// Posen prüfen: jede genannte ID muss es geben
const fehlt = [];
const pruefe = (v) => (Array.isArray(v) ? v.forEach((id) => motive[id] || fehlt.push(id)) : v && typeof v === 'object' && Object.values(v).forEach(pruefe));
pruefe(posen);
if (fehlt.length) throw new Error('posen.json nennt unbekannte Motive: ' + fehlt.join(', '));

const genutzt = new Set();
const sammle = (v) => (Array.isArray(v) ? v.forEach((id) => genutzt.add(id)) : v && typeof v === 'object' && Object.values(v).forEach(sammle));
sammle(posen);
const auswahl = Object.keys(motive).filter((id) => alle || genutzt.has(id) || eigene.some((m) => m.id === id));
const css = [...regeln.values()].join('');
const kopf = `// Erzeugt von scripts/antje-import.mjs aus dem Paket ${manifest.paket} ${manifest.version}. Nicht von Hand ändern.\n`;
fs.writeFileSync(
  'src/antje/motive.js',
  kopf + `export const ANTJE_CSS = ${JSON.stringify(css)};\nexport const INFO = ${JSON.stringify(Object.fromEntries(auswahl.map((id) => [id, info[id]])))};\n// Motive als deflate + base64, entpackt von src/antje/figur.js\nexport const MOTIVE = {\n` + auswahl.map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(zlib.deflateSync(Buffer.from(motive[id]), { level: 9 }).toString('base64'))},`).join('\n') + '\n};\n',
);
fs.writeFileSync('src/antje/posen.js', kopf + 'export default ' + JSON.stringify(posen, null, 2) + ';\n');
console.log(`${auswahl.length} von ${Object.keys(motive).length} Motiven, CSS ${css.length} Zeichen, motive.js ${fs.statSync('src/antje/motive.js').size} Bytes`);
