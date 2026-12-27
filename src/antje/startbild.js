// Startbild mit Antje, beim Bauen in die Seite geschrieben (build.mjs), damit es vor dem Skript zu sehen ist.
export const START_MOTIVE = { denken: 'antje_008_nachdenklich_gluehbirne', tee: 'antje_037_ostfriesentee_einschenken' };

// Entfernt die erste Gruppe mit dieser Klasse samt Inhalt
export function ohneGruppe(svg, klasse) {
  const start = svg.search(new RegExp(`<g class="${klasse}"`));
  if (start < 0) throw new Error(`Startbild: Gruppe ${klasse} fehlt`);
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = start;
  let tiefe = 0;
  for (let m = re.exec(svg); m; m = re.exec(svg)) {
    tiefe += m[0] === '</g>' ? -1 : 1;
    if (!tiefe) return svg.slice(0, start) + svg.slice(re.lastIndex);
  }
  throw new Error(`Startbild: Gruppe ${klasse} ist nicht geschlossen`);
}

// Nachdenkliche Antje ohne Glühbirne: an deren Stelle kommt die Denkblase
function ohneBirne(svg) {
  let s = svg;
  for (const k of ['requisit requisit-nachdenklich-gluehbirne', 'effekt effekt-glanz', 'effekt effekt-licht']) s = ohneGruppe(s, k);
  // Weißer Rand: der erste Pfad gehört zur Figur, die übrigen zur Glühbirne
  return s.replace(/(<g class="halo">\s*<path[^>]*\/>)(?:\s*<path[^>]*\/>)+/, '$1');
}

const WOLKE = 'M30 64C14 66 4 56 7 44C1 33 9 21 21 22C25 9 42 5 52 13C63 4 80 8 83 21C95 22 101 35 94 45C97 57 86 66 74 63C64 71 41 72 30 64Z';
const formen = `<path d="${WOLKE}"/><circle cx="80" cy="77" r="6"/><circle cx="93" cy="87" r="3.6"/>`;
const BLASE = `<div class="start-blase"><svg viewBox="0 0 100 84"><g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round" opacity=".9">${formen}</g><g fill="#fff" stroke="#102b4d" stroke-width="3">${formen}</g></svg><div class="start-punkte"><i></i><i></i><i></i></div></div>`;

// entpacke: Motiv-ID → SVG-Text
export function startMarkup(entpacke) {
  const eins = (name, svg) => `<div class="start-antje start-${name}" aria-hidden="true"><div class="start-figur">${svg}</div>${BLASE}</div>`;
  return eins('denken', ohneBirne(entpacke(START_MOTIVE.denken))) + eins('tee', entpacke(START_MOTIVE.tee));
}

// Bei jedem Start zufällig eins der beiden Bilder, läuft direkt hinter dem Markup
export const START_WAHL = "document.getElementById('start').dataset.motiv=Math.random()<.5?'tee':'denken'";
