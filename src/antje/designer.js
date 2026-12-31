// Antje zum Selbstgestalten, zusammengesetzt aus den Teilen in baukasten.js: Köpfe, Mützen, Kopfbedeckungen und Körper.
// Die Teile stammen aus den Original-Motiven und sind dort sauber getrennt und nachgezogen (scripts/antje-baukasten.md).
// Gespeichert in den Einstellungen als avatar = { fell, gesicht, … }, nur Kennungen aus TEILE, keine Farben und kein SVG.
// Der Planer-Server lässt dieselben Felder durch (src/profil.js), Freunde sehen das Bild also ohne weitere Daten.
import { outfitsZeigen } from '../data/sammelkarten.js';

// f Fläche, s Schatten, t tief, b Bauch, bs Bauchschatten
const FELL = {
  blau: { titel: 'Blau', f: '#61ace3', s: '#4d8dc6', t: '#44709a', b: '#a5d5f1', bs: '#7fbbe6' },
  grau: { titel: 'Grau', f: '#9aa9b8', s: '#7c8b9b', t: '#5f6d7b', b: '#d3dce4', bs: '#b4c0cb' },
  braun: { titel: 'Braun', f: '#b98a66', s: '#966c4c', t: '#74523a', b: '#e6cbb1', bs: '#d0ab8a' },
  mint: { titel: 'Mint', f: '#6fcbb0', s: '#4fa88f', t: '#3c8270', b: '#bdeadb', bs: '#94dbc6' },
  lila: { titel: 'Lila', f: '#a78bdc', s: '#866bbd', t: '#68529a', b: '#d8c9f3', bs: '#bfa9e8' },
  rosa: { titel: 'Rosa', f: '#ee9ab5', s: '#cf7894', t: '#a85c76', b: '#fbd3df', bs: '#f5b6ca' },
  nacht: { titel: 'Nachtblau', f: '#5673a8', s: '#435c8a', t: '#34486e', b: '#9fb5da', bs: '#7b95c3' },
};
// f Fläche, s Schatten, h Licht
const STOFF = {
  rot: { titel: 'Rot', f: '#f46e49', s: '#cf5140', h: '#f2906e' },
  gelb: { titel: 'Gelb', f: '#f8ca57', s: '#e09e47', h: '#f1d27d' },
  gruen: { titel: 'Grün', f: '#59b87c', s: '#3f9462', h: '#8ad3a5' },
  petrol: { titel: 'Petrol', f: '#2f8f9d', s: '#22707c', h: '#62b4bf' },
  lila: { titel: 'Lila', f: '#8f6fd1', s: '#7053ae', h: '#b39be4' },
  pink: { titel: 'Pink', f: '#e86a9a', s: '#c44d7c', h: '#f29cbd' },
  schwarz: { titel: 'Schwarz', f: '#3a4256', s: '#272d3d', h: '#5d667d' },
  weiss: { titel: 'Weiß', f: '#f3f6fa', s: '#cdd6e2', h: '#ffffff' },
};
const GRUND = {
  himmel: { titel: 'Himmel', f: '#dcefff' },
  sand: { titel: 'Sand', f: '#fbe9c6' },
  minze: { titel: 'Minze', f: '#cdf0dd' },
  flieder: { titel: 'Flieder', f: '#e4daf8' },
  koralle: { titel: 'Koralle', f: '#ffd3c4' },
  meer: { titel: 'Meer', f: '#8fd0e8' },
  nacht: { titel: 'Nacht', f: '#24344f' },
  buehne: { titel: 'Bühne', f: '#4a3575' },
};

const GESICHT = {
  lachen: { titel: 'Lachen' },
  laecheln: { titel: 'Lächeln' },
  froh: { titel: 'Froh' },
  skeptisch: { titel: 'Skeptisch' },
  entschlossen: { titel: 'Entschlossen' },
  traurig: { titel: 'Traurig' },
  lesebrille: { titel: 'Lesebrille' },
  sonnenbrille: { titel: 'Sonnenbrille', truhe: 'sonnenbrille' },
};
const KOPF = {
  muetze: { titel: 'Wollmütze', farbe: ['kopfFarbe'] },
  helm: { titel: 'Schutzhelm', truhe: 'helm', farbe: ['helmFarbe'] },
  kletterhelm: { titel: 'Kletterhelm', truhe: 'klettergurt', farbe: ['helmFarbe'] },
  kapuze: { titel: 'Kapuze', truhe: 'friesennerz', farbe: ['jackeFarbe', 'kopfFarbe'] },
  doktorhut: { titel: 'Doktorhut', truhe: 'doktorhut', farbe: ['kopfFarbe'] },
  krone: { titel: 'Krone', truhe: 'krone', farbe: ['kopfFarbe'] },
  kopfhoerer: { titel: 'Kopfhörer', truhe: 'kopfhoerer', farbe: ['kopfFarbe'] },
  regiekappe: { titel: 'Regie-Kappe', truhe: 'regiekappe', farbe: ['kopfFarbe'] },
};
const KOERPER = {
  winken: { titel: 'Winken' },
  daumen: { titel: 'Daumen hoch' },
  arme: { titel: 'Arme verschränkt' },
  kaffee: { titel: 'Kaffeebecher' },
  mikrofon: { titel: 'Mikrofon' },
  friesennerz: { titel: 'Friesennerz', truhe: 'friesennerz', farbe: ['jackeFarbe'] },
  warnweste: { titel: 'Warnweste', truhe: 'warnweste' },
  klettergurt: { titel: 'Klettergurt', truhe: 'klettergurt' },
  handschuhe: { titel: 'VDE-Handschuhe', truhe: 'handschuhe' },
  umhang: { titel: 'Königsumhang', truhe: 'krone' },
  kamera: { titel: 'Kamera', truhe: 'kamera' },
  tonangel: { titel: 'Tonangel', truhe: 'tonangel' },
  filmklappe: { titel: 'Filmklappe', truhe: 'filmklappe' },
};

const farbTeile = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { titel: v.titel, farbfeld: v.f }]));

// Was man einstellen kann. truhe: gibt es erst, wenn dieses Outfit in einer Truhe war. farbe: diese Farbfelder gehören dazu.
export const TEILE = {
  fell: { titel: 'Fell', teile: farbTeile(FELL) },
  gesicht: { titel: 'Gesicht', teile: GESICHT },
  kopf: { titel: 'Kopfbedeckung', teile: KOPF },
  kopfFarbe: { titel: 'Farbe der Mütze', teile: farbTeile(STOFF) },
  helmFarbe: { titel: 'Farbe des Helms', teile: farbTeile(STOFF), start: 'gelb' },
  koerper: { titel: 'Kleidung und Haltung', teile: KOERPER },
  jackeFarbe: { titel: 'Farbe des Friesennerzes', teile: farbTeile(STOFF), start: 'gelb' },
  grund: { titel: 'Hintergrund', teile: farbTeile(GRUND) },
};
const eigen = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

export const STANDARD = Object.fromEntries(Object.entries(TEILE).map(([k, t]) => [k, t.start || Object.keys(t.teile)[0]]));

// Unbekanntes (neuere App, fremde Daten) fällt auf den Standard zurück
export function avatarNormal(avatar) {
  const a = avatar && typeof avatar === 'object' ? avatar : {};
  return Object.fromEntries(Object.entries(TEILE).map(([k, t]) => [k, eigen(t.teile, a[k]) ? a[k] : STANDARD[k]]));
}

export const teilFrei = (feld, id, sammlung = {}) => {
  const t = TEILE[feld].teile[id];
  return !!t && (!t.truhe || !!(sammlung || {})[`outfit:${t.truhe}`]);
};

// Gesperrte Teile aus einem anderen Beruf nicht anbieten, die gibt es in den eigenen Truhen nicht. Gesammelte bleiben.
export const teilSichtbar = (feld, id, sammlung) => {
  const { truhe } = TEILE[feld].teile[id];
  return !truhe || outfitsZeigen(sammlung).some((o) => o.id === truhe);
};

// Farbfelder nur anbieten, wenn das passende Teil an ist
export const feldSichtbar = (feld, a) => !/Farbe$/.test(feld) || [KOPF[a.kopf], KOERPER[a.koerper]].some((t) => (t.farbe || []).includes(feld));

// Zufällige Antje, nur aus freigeschalteten Teilen
export function zufallsAvatar(sammlung, zufall = Math.random) {
  return Object.fromEntries(
    Object.entries(TEILE).map(([feld, t]) => {
      const l = Object.keys(t.teile).filter((id) => teilFrei(feld, id, sammlung));
      return [feld, l[Math.floor(zufall() * l.length)]];
    }),
  );
}

// ---- Zusammensetzen ----
const r = (n) => Math.round(n * 1000) / 1000;

// Farben der Klassen im Baukasten. L Linie, F S T B BS Fell und Bauch, M Mütze, J Helm/Jacke/Gold, W Weiß, Z Mund, G Grau, R Rot, H Holz, N Tasse
const FEST = { L: '#102b4d', W: '#f3f8f7', WS: '#cdd9e5', MU: '#6b3a40', MT: '#421b20', Z: '#e0837a', G1: '#5f6f82', G2: '#8e9dac', G3: '#b4c2cf', R: '#d9573f', RS: '#86333c', H: '#cbac80', HS: '#b38a43', N: '#2f6096', D: '#44709a' };
const farben = (fell, muetze, stoff) => ({
  ...FEST,
  ...{ F: fell.f, S: fell.s, T: fell.t, B: fell.b, BS: fell.bs },
  ...{ M: muetze.f, MS: muetze.s, MH: muetze.h },
  ...{ J: stoff.f, JS: stoff.s, JH: stoff.h, JB: stoff.h },
});

// Ein Teil: Umriss in Linienfarbe, darauf die Farbflächen. Die Pfade zählen in Zehnteln.
const teilSvg = (teil, f) =>
  Object.entries(teil)
    .filter(([k]) => k !== 'rand')
    .map(([k, d]) => `<path fill="${f[k]}" d="${d}"/>`)
    .join('');
const setzen = (lage, inhalt) => `<g transform="${lage}"><g transform="scale(.1)">${inhalt}</g></g>`;

// Bild als eigenständiges SVG. teile: Inhalt von baukasten.js
export function avatarSvg(avatar, teile) {
  const a = avatarNormal(avatar);
  const gelb = STOFF.gelb;
  const { kopf, muetze, enden, hals } = teile.kopf[a.gesicht];
  const koerper = teile.koerper[a.koerper].koerper;
  const f = (stoff) => farben(FELL[a.fell], STOFF[a.kopfFarbe], stoff);
  // Körper: Halsmitte (120, 120), Hals 75 breit. Er passt sich der Halsbreite des Kopfes an
  const lageK = `translate(${r((hals[0] + hals[2]) / 2)} ${r((hals[1] + hals[3]) / 2)}) scale(${r((hals[2] - hals[0]) / 75)}) translate(-120 -120)`;
  // Kopfbedeckung: untere Enden bei (80, 150) und (160, 150), kommen auf die Mützenenden des Kopfes
  const [ax, ay, bx, by] = enden;
  const lageH = `translate(${r((ax + bx) / 2)} ${r((ay + by) / 2 + 1)}) rotate(${r((Math.atan2(by - ay, bx - ax) * 180) / Math.PI)}) scale(${r((Math.hypot(bx - ax, by - ay) / 80) * 1.03)}) translate(-120 -150)`;
  const hut = a.kopf === 'muetze' ? muetze : teile.hut[a.kopf].hut;
  const hutStoff = /helm$/.test(a.kopf) ? STOFF[a.helmFarbe] : a.kopf === 'kapuze' ? STOFF[a.jackeFarbe] : gelb;
  const innen = a.kopf === 'kapuze' && teile.hut.kapuze.innen;
  const ebenen = [
    [lageK, koerper, f(a.koerper === 'friesennerz' ? STOFF[a.jackeFarbe] : gelb)],
    ['', kopf, f(gelb)],
    ...(a.kopf === 'kopfhoerer' ? [['', muetze, f(gelb)]] : []), // sitzt über der Mütze
    [a.kopf === 'muetze' ? '' : lageH, hut, f(hutStoff)],
  ];
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240">' +
    `<path d="M0 0H240V240H0Z" fill="${GRUND[a.grund].f}"/><g transform="translate(-14.4 6) scale(1.12)">` +
    // Erst ein gleichmäßiger weißer Rand um alles, dann Körper, Kopf und Kopfbedeckung
    `<g fill="#fff" stroke="#fff" stroke-width="50" stroke-linejoin="round">${ebenen.map(([lage, t]) => setzen(lage, `<path d="${t.rand}"/>`)).join('')}</g>` +
    // Kapuze: die Innenseite liegt hinter dem Kopf
    ebenen.map(([lage, t, farbe], i) => (i === 1 && innen ? setzen(lageH, `<path fill="${hutStoff.s}" d="${innen}"/>`) : '') + setzen(lage, teilSvg(t, farbe))).join('') +
    '</g></svg>'
  );
}
