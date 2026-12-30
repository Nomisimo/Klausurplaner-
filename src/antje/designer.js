// Antje zum Selbstgestalten, zusammengesetzt aus den Original-Motiven (motive.js): Kopf mit Gesicht, Kopfbedeckung und
// Körper kommen je aus einem Motiv, werden dort ausgeschnitten und an Halsknick und Mützenrand passend übereinandergelegt.
// Gespeichert in den Einstellungen als avatar = { fell, gesicht, … }, nur Kennungen aus TEILE, keine Farben und kein SVG.
// Der Planer-Server lässt dieselben Felder durch (src/profil.js), Freunde sehen das Bild also ohne weitere Daten.

// Maße in Einheiten des Motivs (viewBox 0 0 240 240):
// x Kopfränder links/rechts, hals Knick links (x, y) und rechts (x, y), weg um den Kopf herum vom linken zum rechten Knick,
// muetze untere Mützenenden links und rechts, gespiegelt: nach links blickende Köpfe drehen, damit alle in eine Richtung sehen,
// kinn: so tief reichen im Motiv Zähne oder Schatten unter den Halsknick,
// kante: Strich, wo im Motiv eine Hand den Kopfrand verdeckt,
// ab: Fläche, aus der der Körper genommen wird (ohne Regentropfen, Fisch und Ähnliches)
const MASSE = {
  antje_001_moin_begruessung: { x: [62, 152], hals: [73, 109, 141, 109], weg: '48 100 48 40 70 0 135 0 160 40 157 92' },
  antje_003_sonnenbrille_daumen_hoch: { x: [40, 163], hals: [61, 146, 146, 146], weg: '28 130 24 60 50 0 150 0 176 60 174 120', muetze: [41, 86, 148, 62] },
  antje_005_anker_kaffeebecher: { x: [43, 166], hals: [57, 143, 149, 140], weg: '30 130 24 60 45 0 150 0 178 60 178 108 164 128', muetze: [43, 88, 152, 64] },
  antje_061_verschraenkte_arme_nicken: { x: [72, 166], hals: [85, 112, 157, 108], weg: '62 100 58 40 80 0 150 0 178 40 176 98', muetze: [72, 70, 153, 50] },
  antje_123_ui_willkommen_umarmung: { x: [60, 179], hals: [76, 145, 162, 145], weg: '63 136 54 118 45 90 40 60 80 0 160 0 200 60 193 90 185 118 176 136', muetze: [67, 76, 173, 76] },
  antje_007_sanftes_laecheln_trost: { x: [58, 181], hals: [74, 144, 165, 144], weg: '50 128 40 60 80 0 160 0 200 60 190 128', muetze: [65, 76, 174, 76] },
  antje_086_vt_multimeter_cee_stecker: { x: [77, 171], hals: [91, 117, 160, 117], weg: '72 108 60 40 90 0 170 0 184 40 182 108', muetze: [84, 54, 172, 67], gespiegelt: true },
  antje_006_skeptisch_geraten: { x: [58, 182], hals: [82, 138, 168, 142], weg: '62 120 52 112 28 105 30 50 90 0 170 0 200 60 194 120', kante: 'M62 104C62 116 69 128 85 138', muetze: [70, 67, 181, 85], gespiegelt: true },
  antje_012_lesebrille_lehrbuch: { x: [69, 187], hals: [89, 145, 179, 132], weg: '78 140 45 128 45 40 90 0 180 0 205 60 200 122', muetze: [76, 70, 184, 79], gespiegelt: true },
  antje_020_doktorhut_abschluss: { x: [56, 163], muetze: [69, 83, 163, 101], gespiegelt: true },
  antje_043_friesennerz_regen_trost: { x: [58, 182], hals: [63, 155, 177, 155], weg: '40 135 25 60 80 0 160 0 215 60 200 135', muetze: [66, 76, 174, 76], ab: 'M45 174L62 146H178L197 174L208 240H32Z' },
  antje_081_vt_schutzhelm_klemmbrett: { x: [77, 163], muetze: [78, 80, 153, 62] },
  antje_097_vt_klettergurt_psa: { x: [75, 165], hals: [87, 118, 158, 116], weg: '60 105 55 40 80 0 160 0 175 60 172 105', muetze: [78, 79, 153, 61] },
  antje_129_erfolg_krone_umhang: { x: [83, 167], hals: [95, 122, 157, 120], weg: '76 100 70 50 70 0 165 0 178 60 176 95 166 110', kinn: 10, muetze: [82, 83, 157, 67] },
  antje_150_absperrgitter_warnweste_fisch: { x: [53, 137], hals: [62, 102, 127, 103], weg: '44 92 40 40 60 0 130 0 150 50 148 92', ab: 'M0 0H176V240H0Z' },
  antje_102_vt_isolierhandschuhe_vde: { x: [54, 145], hals: [66, 114, 136, 115], weg: '44 104 40 40 60 0 135 0 156 50 155 100' },
  antje_085_vt_mikrofon_soundcheck: { x: [75, 168], hals: [88, 112, 157, 108], weg: '62 100 58 40 80 0 150 0 180 40 177 92 166 98', ab: 'M0 88H240V240H0Z' },
};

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
  lachen: { titel: 'Lachen', motiv: 'antje_123_ui_willkommen_umarmung' },
  laecheln: { titel: 'Lächeln', motiv: 'antje_061_verschraenkte_arme_nicken' },
  froh: { titel: 'Froh', motiv: 'antje_005_anker_kaffeebecher' },
  skeptisch: { titel: 'Skeptisch', motiv: 'antje_006_skeptisch_geraten' },
  entschlossen: { titel: 'Entschlossen', motiv: 'antje_086_vt_multimeter_cee_stecker' },
  traurig: { titel: 'Traurig', motiv: 'antje_007_sanftes_laecheln_trost' },
  lesebrille: { titel: 'Lesebrille', motiv: 'antje_012_lesebrille_lehrbuch' },
  sonnenbrille: { titel: 'Sonnenbrille', motiv: 'antje_003_sonnenbrille_daumen_hoch', truhe: 'sonnenbrille' },
};
// umriss: die Kopfbedeckung im Motiv. ganz: Von der Mütze darunter soll nichts zu sehen sein
const KOPF = {
  muetze: { titel: 'Wollmütze', farbe: ['kopfFarbe'] },
  helm: { titel: 'Schutzhelm', truhe: 'helm', motiv: 'antje_081_vt_schutzhelm_klemmbrett', farbe: ['helmFarbe'], ganz: true, umriss: 'M60 76L60 30 100 5 150 20 172 48 170 61 160 62 150 60 140 58.5 118 59 104 62 92 68 86 74 76 80 66 80Z' },
  kletterhelm: { titel: 'Kletterhelm', truhe: 'klettergurt', motiv: 'antje_097_vt_klettergurt_psa', farbe: ['helmFarbe'], ganz: true, umriss: 'M58 76L60 30 100 5 150 20 166 60 158 63 150 60 130 57 110 58 96 62 84 66 76 74 72 78Z' },
  kapuze: { titel: 'Kapuze', truhe: 'friesennerz', motiv: 'antje_043_friesennerz_regen_trost', farbe: ['jackeFarbe', 'kopfFarbe'], ganz: true, umriss: 'M43 118C42 80 70 14 120 14C168 14 200 80 197 118C195 135 182 150 172 158L120 176L66 158C56 150 44 135 43 118Z M120 64C92 64 72 74 66 92C58 106 58 128 72 142C84 154 104 160 120 170C136 160 156 154 168 142C182 128 182 106 174 92C168 74 148 64 120 64Z' },
  doktorhut: { titel: 'Doktorhut', truhe: 'doktorhut', motiv: 'antje_020_doktorhut_abschluss', farbe: ['kopfFarbe'], umriss: 'M36 0L210 0 210 122 172 122 166 104 162 101 150 88 130 79 110 74 90 74 76 77 68 84 64 82 66 60 40 50Z' },
  krone: { titel: 'Krone', truhe: 'krone', motiv: 'antje_129_erfolg_krone_umhang', farbe: ['kopfFarbe'], umriss: 'M70 0L168 0 160 66 158 70 150 68 140 66 120 65 100 72 88 80 83 86 78 84Z' },
};
const KOERPER = {
  winken: { titel: 'Winken', motiv: 'antje_001_moin_begruessung' },
  daumen: { titel: 'Daumen hoch', motiv: 'antje_003_sonnenbrille_daumen_hoch' },
  arme: { titel: 'Arme verschränkt', motiv: 'antje_061_verschraenkte_arme_nicken' },
  kaffee: { titel: 'Kaffeebecher', motiv: 'antje_005_anker_kaffeebecher' },
  mikrofon: { titel: 'Mikrofon', motiv: 'antje_085_vt_mikrofon_soundcheck' },
  friesennerz: { titel: 'Friesennerz', truhe: 'friesennerz', motiv: 'antje_043_friesennerz_regen_trost', farbe: ['jackeFarbe'] },
  warnweste: { titel: 'Warnweste', truhe: 'warnweste', motiv: 'antje_150_absperrgitter_warnweste_fisch' },
  klettergurt: { titel: 'Klettergurt', truhe: 'klettergurt', motiv: 'antje_097_vt_klettergurt_psa' },
  handschuhe: { titel: 'VDE-Handschuhe', truhe: 'handschuhe', motiv: 'antje_102_vt_isolierhandschuhe_vde' },
  umhang: { titel: 'Königsumhang', truhe: 'krone', motiv: 'antje_129_erfolg_krone_umhang' },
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
const BREITE = 100; // so breit ist der Kopf im Bild
const HALS = 146; // Höhe des Halsknicks im Bild

const massstab = (id) => BREITE / (MASSE[id].x[1] - MASSE[id].x[0]);
const spiegel = (id) => (MASSE[id].gespiegelt ? -1 : 1);
const mitte = (id) => (MASSE[id].x[0] + MASSE[id].x[1]) / 2;
const halsX = (id) => (MASSE[id].hals[0] + MASSE[id].hals[2]) / 2;
const halsY = (id) => (MASSE[id].hals[1] + MASSE[id].hals[3]) / 2;
const r = (n) => Math.round(n * 1000) / 1000;

// Umriss des Kopfes, unten vom Kinn begrenzt. kinn: wie weit die Kurve unter den Halsknick reicht
function kopfUmriss(id, kinn) {
  const { hals: [a, b, c, d], weg } = MASSE[id];
  return `M${a} ${b}L${weg} ${c} ${d}Q${(a + c) / 2} ${(b + d) / 2 + kinn} ${a} ${b}Z`;
}

// Lage der Kopfbedeckung: ihre unteren Enden auf die Mützenenden des Kopfes legen (verschieben, drehen, skalieren)
function hutLage(gesicht, hut) {
  const [ax, ay, bx, by] = MASSE[gesicht].muetze;
  const bild = (x, y) => [120 + (x - mitte(gesicht)) * massstab(gesicht) * spiegel(gesicht), HALS + (y - halsY(gesicht)) * massstab(gesicht)];
  const [z1, z2] = [bild(ax, ay), bild(bx, by)].sort((u, v) => u[0] - v[0]);
  const s = spiegel(hut);
  const [cx, cy, dx, dy] = MASSE[hut].muetze;
  const [q1, q2] = [[cx * s, cy], [dx * s, dy]].sort((u, v) => u[0] - v[0]);
  const z = [z2[0] - z1[0], z2[1] - z1[1]];
  const q = [q2[0] - q1[0], q2[1] - q1[1]];
  const k = (Math.hypot(...z) / Math.hypot(...q)) * 1.03;
  const winkel = ((Math.atan2(z[1], z[0]) - Math.atan2(q[1], q[0])) * 180) / Math.PI;
  return `translate(${r((z1[0] + z2[0]) / 2)} ${r((z1[1] + z2[1]) / 2 + 1)}) rotate(${r(winkel)}) scale(${r(k)}) translate(${r(-(q1[0] + q2[0]) / 2)} ${r(-(q1[1] + q2[1]) / 2)})${s < 0 ? ' scale(-1 1)' : ''}`;
}

// Weißer Rand und Figur eines Motivs, ohne Schatten am Boden
function zerlegen(svg) {
  const rand = /<g class="halo">[\s\S]*?<\/g>/.exec(svg);
  const ab = svg.indexOf('<g class="figur');
  return { rand: rand ? rand[0] : '', figur: ab < 0 ? '' : svg.slice(ab, svg.lastIndexOf('</svg>')) };
}

// Beim Nachzeichnen sind an der Mütze einzelne Rottöne ohne Klasse geblieben. Oberhalb des Mützenrands gehören sie zur
// Mütze und bekommen deren Farbe, darunter (Mund) bleiben sie.
function muetzeEinfaerben(figur, id) {
  const [ax, ay, bx, by] = MASSE[id].muetze;
  return figur.replace(/<path (?:fill="#([0-9a-f]{6})"|class="c-(?:zunge|mund)") d="M(-?[\d.]+)[ ,]?(-?[\d.]+)/g, (alles, hex, x, y) => {
    if (+y > ay + ((by - ay) * (x - ax)) / (bx - ax) + 4) return alles;
    if (hex) {
      const [rot, gruen, blau] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
      if (rot < 110 || rot - gruen < 45 || rot - blau < 45 || gruen - blau > 40) return alles;
    }
    return alles.replace(/^<path (fill|class)="[^"]*"/, '<path class="c-muetze-s"');
  });
}

const stoffCss = (ebene, klasse, c, tief) => `${ebene} .${klasse}{fill:${c.f}}${ebene} .${klasse}-${tief}{fill:${c.s}}${ebene} .${klasse}-h{fill:${c.h}}`;

// Diese Motive braucht ein Bild
export function avatarMotive(avatar) {
  const a = avatarNormal(avatar);
  return [...new Set([KOERPER[a.koerper].motiv, GESICHT[a.gesicht].motiv, KOPF[a.kopf].motiv].filter(Boolean))];
}

// Bild als eigenständiges SVG. texte: { Motiv-ID: SVG } für alle avatarMotive()
export function avatarSvg(avatar, texte) {
  const a = avatarNormal(avatar);
  const fell = FELL[a.fell];
  const kopf = KOPF[a.kopf];
  const g = GESICHT[a.gesicht].motiv;
  const k = KOERPER[a.koerper].motiv;
  const teil = (id) => zerlegen(texte[id] || '');
  const G = teil(g);
  G.figur = muetzeEinfaerben(G.figur, g);
  const K = teil(k);
  const lageG = `translate(120 ${HALS}) scale(${r(massstab(g) * spiegel(g))} ${r(massstab(g))}) translate(${-mitte(g)} ${-halsY(g)})`;
  const lageK = `translate(${r(120 + (halsX(g) - mitte(g)) * massstab(g) * spiegel(g))} ${HALS}) scale(${r(massstab(k))}) translate(${-halsX(k)} ${-halsY(k)})`;
  const hut = kopf.motiv ? { ...teil(kopf.motiv), lage: hutLage(g, kopf.motiv) } : null;
  if (hut && kopf.farbe.includes('kopfFarbe')) hut.figur = muetzeEinfaerben(hut.figur, kopf.motiv);
  const ebene = (name, lage, schnitt, inhalt) => `<g class="${name}" transform="${lage}"><g clip-path="url(#${schnitt})">${inhalt}</g></g>`;
  const muetze = STOFF[a.kopfFarbe];
  const css =
    `.c-fell{fill:${fell.f}}.c-fell-s{fill:${fell.s}}.c-fell-t{fill:${fell.t}}.c-bauch{fill:${fell.b}}.c-bauch-s{fill:${fell.bs}}` +
    '.c-muetze{fill:#f46e49}.c-muetze-s{fill:#cf5140}.c-muetze-h{fill:#f2906e}.c-zaehne{fill:#f3f8f7}.c-zaehne-s{fill:#cdd9e5}' +
    '.c-mund{fill:#7b454c}.c-mund-t{fill:#421b20}.c-zunge{fill:#e0837a}.c-linie{fill:#102b4d}' +
    '.c-fisch{fill:#f8ca57}.c-fisch-f{fill:#e09e47}.c-fisch-b{fill:#f5e6bc}.c-fisch-h{fill:#f1d27d}' +
    '.lid,.ueberlagerung{display:none}.halo path{fill:#fff;stroke:#fff;stroke-width:5;stroke-linejoin:round}' +
    (kopf.ganz ? stoffCss('.g', 'c-muetze', { f: fell.f, s: fell.s, h: fell.f }, 's') : stoffCss('.g', 'c-muetze', muetze, 's')) +
    stoffCss('.h', 'c-muetze', muetze, 's') +
    // Glanz auf Helm und Doktorhut bleibt blau, bei der Kapuze schaut dagegen Fell heraus
    (a.kopf === 'kapuze' ? '' : '.h .c-fell{fill:#61ace3}.h .c-fell-s{fill:#4d8dc6}.h .c-fell-t{fill:#44709a}') +
    ((kopf.farbe || []).includes('helmFarbe') ? stoffCss('.h', 'c-fisch', STOFF[a.helmFarbe], 'f') : '') +
    (a.kopf === 'kapuze' ? stoffCss('.h', 'c-fisch', STOFF[a.jackeFarbe], 'f') : '') +
    (a.koerper === 'friesennerz' ? stoffCss('.k', 'c-fisch', STOFF[a.jackeFarbe], 'f') : '');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240"><style>${css}</style><defs>` +
    `<clipPath id="k"><path d="${MASSE[k].ab || 'M0 0H240V240H0Z'}"/></clipPath>` +
    // Vom Körper alles außer dem Kopf. Die Kinnkurve liegt höher als beim Kopf, damit sich beide überlappen
    `<clipPath id="kk" clip-path="url(#k)"><path clip-rule="evenodd" d="M-60-60H300V300H-60Z${kopfUmriss(k, MASSE[k].kinn ?? -6)}"/></clipPath>` +
    `<clipPath id="g"><path d="${kopfUmriss(g, 16)}"/></clipPath>` +
    (hut ? `<clipPath id="h"><path clip-rule="evenodd" d="${kopf.umriss}"/></clipPath>` : '') +
    `</defs><path d="M0 0H240V240H0Z" fill="${GRUND[a.grund].f}"/><g transform="translate(-14.4 6) scale(1.12)">` +
    // Erst alle weißen Ränder von Körper und Kopf, damit am Hals keine Naht entsteht
    ebene('k', lageK, 'kk', K.rand) +
    ebene('g', lageG, 'g', G.rand) +
    ebene('k', lageK, 'kk', K.figur) +
    (hut ? ebene('h', hut.lage, 'h', hut.rand) : '') +
    ebene('g', lageG, 'g', G.figur + (MASSE[g].kante ? `<path d="${MASSE[g].kante}" fill="none" stroke="#102b4d" stroke-width="3.2" stroke-linecap="round"/>` : '')) +
    (hut ? ebene('h', hut.lage, 'h', hut.figur) : '') +
    '</g></svg>'
  );
}
