// Gezeichnete Deko neben dem Lernpfad, alles auf 64 × 64 und ohne Verläufe. Farben wie bei den eigenen Icons (Icon.jsx).
// Als Text statt JSX: Der Lernpfad setzt daraus je Abschnitt ein Bild zusammen (PfadDeko.jsx).
const D = '#33434d'; // dunkel
const S = '#566b77'; // Gehäuse
const H = '#93a8b4'; // Metall
const W = '#dfe9ee'; // hell
const R = '#e23d36';
const G = '#ffc42b';
const O = '#f0960f';
const B = '#35a8e8';
const T = '#2279ad';
const N = '#3fb25f';
const L = '#8d62dc';
const K = '#8a4b25';
const p = (f, d) => `<path fill="${f}" d="${d}"/>`;
const l = (f, b, d) => `<path fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const c = (f, x, y, r) => `<circle fill="${f}" cx="${x}" cy="${y}" r="${r}"/>`;
const q = (f, x, y, b, h, r = 0) => `<rect fill="${f}" x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}"/>`;
const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

export const DEKO = {
  scheinwerfer:
    '<path fill="#ffe16b" opacity=".3" d="M26 34L2 62h46l-8-24z"/>' + l(H, 3, 'M34 4v9') + q(H, 27, 2, 14, 4, 2) + l(H, 3, 'M20 27c0-20 28-20 28 0') +
    `<g transform="rotate(25 34 27)">${q(S, 22, 14, 24, 21, 5) + q(D, 22, 27, 24, 8, 2) + p(D, 'M20 35h28l4 7H16z') + q(G, 20, 40, 28, 4, 2) + l(H, 2, 'M28 18v5M34 18v5M40 18v5')}</g>`,
  movinghead:
    '<path fill="#5cc8ff" opacity=".32" d="M26 20L8 0h40L38 20z"/>' + q(D, 12, 50, 40, 11, 4) + q(B, 18, 54, 10, 3, 1.5) + c(N, 44, 55.5, 2) + p(S, 'M14 50V30a4 4 0 0 1 8 0v14h20V30a4 4 0 0 1 8 0v20z') +
    q(H, 23, 20, 18, 25, 7) + q(D, 23, 20, 18, 7, 3) + c(B, 32, 22, 5) + c(W, 30.500, 20.500, 1.500),
  disco:
    l(H, 2.500, 'M32 0v12') + q(S, 27, 9, 10, 6, 2) + c(H, 32, 36, 22) + p(W, 'M20 24l8-3 1 8-9 2zM31 20l8 1 1 8-9 0zM19 34l10-1v8l-9 1z') + p(B, 'M43 23l6 6 1 6-8-1zM31 33h9v8h-9z') + p(L, 'M42 36l9 0-2 8-8 0zM21 45l9-1 1 9-6-2z') + p(G, 'M33 44l8 0-2 9-6 1zM43 47l4 0-5 5z'),
  farbfilter:
    `<g transform="rotate(-24 32 58)">${q(R, 22, 10, 20, 46, 3)}</g>` + q(G, 22, 8, 20, 46, 3) + `<g transform="rotate(24 32 58)">${q(B, 22, 10, 20, 46, 3)}</g><g transform="rotate(46 32 58)">${q(L, 22, 12, 20, 44, 3)}</g>` + c(D, 32, 54, 5) + c(H, 32, 54, 2),
  case:
    q(D, 5, 12, 54, 42, 4) + q(S, 9, 16, 46, 34, 1) + q(H, 5, 27, 54, 4) + p(H, 'M5 12h11v4H9v7H5zM59 12H48v4h7v7h4zM5 54h11v-4H9v-7H5zM59 54H48v-4h7v-7h4z') + q(W, 16, 25, 7, 9, 1.500) + q(W, 41, 25, 7, 9, 1.500) + q(D, 26, 35, 12, 7, 2) + l(W, 2, 'M28 38.500h8') + c(H, 14, 58, 4) + c(H, 50, 58, 4),
  traverse:
    q(H, 2, 16, 60, 6, 3) + q(H, 2, 42, 60, 6, 3) + l(S, 3.500, 'M6 42L18 22l12 20 12-20 12 20') + q(W, 2, 16, 5, 6, 2) + q(W, 57, 16, 5, 6, 2) + q(W, 2, 42, 5, 6, 2) + q(W, 57, 42, 5, 6, 2),
  turm:
    q(D, 10, 56, 44, 6, 2) + q(H, 17, 2, 5, 55, 2) + q(H, 42, 2, 5, 55, 2) + l(S, 3, 'M22 6l20 12-20 12 20 12-20 12') + q(S, 14, 1, 36, 5, 2),
  kette:
    l(H, 3, 'M32 0v10') + q(G, 17, 10, 30, 24, 5) + q(O, 17, 26, 30, 8, 3) + q(D, 22, 15, 12, 7, 1.500) + c(D, 41, 18.500, 2.500) + l(H, 3, 'M32 34v11') + l(W, 2, 'M32 36v2M32 41v2') + l(H, 4.500, 'M32 46c0 4 7 4 7 9s-14 6-14-1') + p(S, 'M20 34h8v12c0 4-8 4-8 0z'),
  leiter: `<g transform="rotate(12 32 32)">${reihe(5, (i) => q(H, 20, 9 + i * 11, 24, 4)) + q(O, 17, 2, 6, 60, 3) + q(O, 41, 2, 6, 60, 3) + q(D, 17, 57, 6, 5, 2) + q(D, 41, 57, 6, 5, 2)}</g>`,
  helm: p(G, 'M10 42a22 23 0 0 1 44 0z') + p(O, 'M38 20a23 23 0 0 1 16 22H42c0-9-1-16-4-22z') + q('#ffdb70', 27, 15, 10, 25, 5) + q(G, 4, 40, 56, 8, 4) + q(O, 4, 44, 56, 4, 2) + l(D, 2.500, 'M14 48c3 10 33 10 36 0'),
  pylone: q(D, 6, 54, 52, 7, 3) + p(R, 'M27 6h10l13 48H14z') + p(W, 'M23.700 18h16.600l3 11H20.700zM18.400 38h27.200l2.700 10H15.700z'),
  warnung: `<path fill="${G}" stroke="${D}" stroke-width="5" stroke-linejoin="round" d="M32 8l27 46H5z"/>` + l(D, 5.500, 'M32 25v12') + c(D, 32, 46, 3.200),
  loescher: q(R, 19, 20, 24, 42, 8) + q('#b52a25', 36, 22, 7, 38, 4) + q(W, 22, 33, 14, 14, 2) + q(D, 26, 12, 10, 9, 2) + l(D, 4, 'M24 9l16-4M26 14h-8') + l(D, 3.500, 'M36 15c16-2 16 10 14 28') + p(D, 'M46 42h8l2 10H44z'),
  multimeter: q(G, 12, 4, 30, 54, 6) + q(D, 16, 8, 22, 46, 3) + q('#bfe3c2', 18, 11, 18, 12, 2) + l(D, 2.400, 'M22 14.500v5M26 14.500h4v5h-4zM26 17h4') + c(S, 27, 34, 8) + l(W, 2.500, 'M27 34l4-5') + c(R, 22, 48, 2.500) + c(W, 32, 48, 2.500) + l(R, 3, 'M42 50c14 4 8-20 14-26') + l(R, 5, 'M56 22l2-9'),
  stecker: `<g transform="rotate(-38 32 32)">${l(D, 7, 'M32 48v22') + q(R, 20, 20, 24, 24, 5) + q('#b52a25', 20, 36, 24, 8, 3) + q(R, 17, 14, 30, 8, 3) + reihe(3, (i) => q(H, 21 + i * 8.500, 3, 5, 12, 2)) + q(S, 26, 44, 12, 9, 2)}</g>`,
  kabel: c(D, 32, 32, 27) + `<g fill="none" stroke="${O}" stroke-width="5">${[20.500, 14].map((r) => `<circle cx="32" cy="32" r="${r}"/>`).join('')}</g>` + c(S, 32, 32, 9) + c(W, 32, 32, 3.500) + l(O, 5, 'M50 44c4 6 2 12 10 14') + q(H, 55, 54, 9, 8, 2),
  verteiler: q(D, 8, 6, 48, 52, 5) + q(S, 12, 10, 40, 16, 2) + reihe(5, (i) => q(W, 15 + i * 7.200, 13, 5, 10, 1) + q(i === 3 ? R : N, 16 + i * 7.200, i === 3 ? 18 : 14, 3, 4, 1)) + c(R, 21, 41, 9) + c(D, 21, 41, 5) + c(B, 43, 41, 9) + c(D, 43, 41, 5) + reihe(3, (i) => c(W, 18 + i * 3, 41 - (i % 2) * 2, 1) + c(W, 40 + i * 3, 41 - (i % 2) * 2, 1)),
  werkzeug: p(S, 'M20 20c0-14 24-14 24 0h-5c0-7-14-7-14 0z') + q(R, 5, 20, 54, 36, 5) + q('#b52a25', 5, 38, 54, 18, 5) + q(D, 5, 33, 54, 6) + q(G, 27, 30, 10, 12, 2) + l(W, 3, 'M12 27h9'),
  pruefung: q(W, 12, 8, 40, 52, 5) + q(S, 22, 3, 20, 11, 4) + l(H, 3, 'M30 25h15M30 37h15M30 49h9') + l(N, 3.500, 'M18 25l3 3 5-6M18 37l3 3 5-6') + c(H, 21.500, 49, 2.500),
  buehne: q(D, 4, 50, 56, 10, 2) + q(S, 4, 50, 56, 4, 2) + p(T, 'M12 12h40v38H12z') + p(R, 'M6 10h16c0 16-4 28-16 38zM58 10H42c0 16 4 28 16 38z') + l('#b52a25', 2.500, 'M12 12c0 12-1 20-4 28M52 12c0 12 1 20 4 28') + p('#b52a25', 'M4 4h56v8c-4 6-10 6-14 0-4 6-10 6-14 0-4 6-10 6-14 0-4 6-10 6-14 0z'),
  podest: q(S, 4, 22, 56, 8, 2) + q(H, 4, 20, 56, 4, 2) + l(H, 4, 'M9 30v28M55 30v28M32 30v28') + l(S, 3, 'M11 54l19-22M34 54l19-22'),
  stuhl: p(R, 'M16 6h22c3 0 4 2 4 4v20H14V10c0-2 0-4 2-4z') + q('#b52a25', 12, 30, 36, 9, 4) + l(H, 4, 'M16 39v20M44 39v20M16 50h28'),
  kamera: q(D, 6, 20, 38, 26, 5) + q(S, 6, 20, 38, 9, 4) + p(H, 'M44 28l14-6v22l-14-6z') + q(D, 55, 20, 5, 26, 2) + q(D, 14, 8, 22, 8, 4) + l(D, 4, 'M19 14v7M31 14v7') + c(R, 13, 36, 3) + q(B, 21, 32, 16, 10, 2) + l(H, 4, 'M25 46l-7 15M25 46l8 15'),
  monitor: q(D, 3, 8, 58, 38, 4) + q(T, 7, 12, 50, 30, 1) + p(N, 'M7 42v-8l13-11 11 10 8-6 18 12v3z') + c(G, 45, 20, 4.500) + p(S, 'M27 46h10l3 10H24z') + q(H, 18, 55, 28, 5, 2.500),
  leinwand: q(H, 4, 6, 56, 6, 3) + p(W, 'M8 12h48v32H8z') + p(B, 'M12 16h40v24H12z') + c(G, 24, 25, 5) + p(T, 'M12 40l14-10 8 6 7-8 11 9v3z') + q(D, 7, 43, 50, 3, 1.500) + l(H, 3.500, 'M32 46v8M32 54l-10 7M32 54l10 7'),
  beamer: '<path fill="#bfe8ff" opacity=".35" d="M20 36L0 4h58L30 36z"/>' + q(W, 5, 32, 54, 23, 6) + q(H, 5, 46, 54, 9, 4) + c(D, 24, 43, 9) + c(B, 24, 43, 5.500) + c(W, 22, 41, 1.700) + l(H, 2.500, 'M42 38h11M42 42h11') + q(D, 12, 55, 7, 4, 1.500) + q(D, 45, 55, 7, 4, 1.500),
  netzwerk: l(H, 3.500, 'M32 18v14M12 46V33h40v13') + q(B, 21, 4, 22, 15, 3) + l(W, 2.500, 'M26 9h12M26 14h7') + q(N, 3, 45, 18, 14, 3) + q(G, 23, 45, 18, 14, 3) + q(L, 43, 45, 18, 14, 3) + l(H, 3.500, 'M32 33v12'),
  lautsprecher: q(D, 13, 2, 38, 60, 5) + q(S, 16, 5, 32, 54, 3) + c(D, 32, 41, 14) + c(H, 32, 41, 10) + c(D, 32, 41, 5) + c(D, 32, 16, 8) + c(H, 32, 16, 4),
  linearray: l(H, 3, 'M30 0v5') + q(H, 12, 4, 38, 4, 2) + reihe(4, (i) => `<g transform="rotate(${-i * 4} 12 ${14 + i * 13}) translate(${i * -0.8} ${i * 12.800})">${q(D, 10, 9, 42, 12, 2) + q(S, 13, 11, 36, 8, 1) + l(H, 2, 'M17 15h28')}</g>`),
  mikro: `<g transform="rotate(38 32 32)">${q(D, 25, 24, 14, 36, 6) + q(S, 25, 24, 6, 34, 3) + q(B, 24, 23, 16, 5, 2) + c(H, 32, 13, 12) + l(S, 2, 'M22 9l18 10M21 15l14 9M29 2l14 9M42 8L24 20M35 2L20 12')}</g>`,
  kopfhoerer: l(S, 6, 'M11 40V32a21 21 0 0 1 42 0v8') + l(H, 2, 'M15 24a19 19 0 0 1 34 0') + q(D, 4, 34, 15, 24, 7) + q(D, 45, 34, 15, 24, 7) + q(R, 14, 36, 7, 20, 3.500) + q(R, 43, 36, 7, 20, 3.500),
  mischpult: p(D, 'M8 10h48l6 44a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z') + p(S, 'M12 14h40l4 38H8z') + reihe(5, (i) => c([R, G, N, B, L][i], 16 + i * 8, 20, 2.700) + l(D, 2.500, `M${15 + i * 8.500} 29v19`) + q(W, 11.500 + i * 8.500, 31 + ((i * 7) % 13), 7, 5, 1.500)),
  noten: l(L, 5, 'M22 48V14l28-6v34') + p(L, 'M20 12l32-7v9l-32 7z') + `<ellipse fill="${L}" cx="15" cy="49" rx="10" ry="7.500" transform="rotate(-18 15 49)"/><ellipse fill="${L}" cx="43" cy="43" rx="10" ry="7.500" transform="rotate(-18 43 43)"/>`,
  lkw: q(W, 2, 16, 38, 30, 3) + q(R, 2, 28, 38, 7) + p(B, 'M42 24h10l9 12v10H42z') + p(D, 'M46 28h5l5 8H46z') + q(D, 2, 45, 59, 5, 2) + c(D, 14, 51, 7) + c(H, 14, 51, 3) + c(D, 49, 51, 7) + c(H, 49, 51, 3),
  plan: p(T, 'M8 10h48v42H8z') + l('#8fd3f6', 2, 'M14 44V18h22v26zM36 26h14v18H36M20 24h10M25 18v-4M43 26v18') + c('#8fd3f6', 25, 34, 4) + q(W, 4, 6, 6, 50, 3) + q(W, 54, 6, 6, 50, 3),
  kalender: q(W, 6, 9, 52, 50, 6) + p(R, 'M6 24V15a6 6 0 0 1 6-6h40a6 6 0 0 1 6 6v9z') + l(D, 4, 'M19 4v10M45 4v10') + reihe(8, (i) => q(i === 5 ? B : H, 13 + (i % 4) * 10, 31 + Math.floor(i / 4) * 12, 7, 7, 1.500)),
  buecher: q(N, 8, 46, 48, 13, 3) + q(W, 13, 49, 43, 7) + q(R, 4, 32, 46, 14, 3) + q(W, 9, 35, 41, 8) + `<g transform="rotate(-8 32 25)">${q(B, 12, 18, 44, 13, 3) + q(W, 17, 21, 39, 7)}</g>`,
  muenzen: reihe(3, (i) => q(O, 6, 44 - i * 9 + 6, 28, 9, 4) + q(G, 6, 44 - i * 9 + 4, 28, 7, 3.500)) + c(O, 44, 42, 17) + c(G, 43, 41, 15) + l(O, 3.500, 'M49 35a8 8 0 1 0 0 12M33 39h10M33 43h10'),
  waage: q(H, 30, 8, 4, 46, 2) + q(S, 18, 53, 28, 7, 3) + l(H, 4, 'M10 16h44') + c(G, 32, 10, 5) + l(H, 2, 'M12 16L4 36M12 16l8 20M52 16l-8 20M52 16l8 20') + p(G, 'M2 36h20a10 9 0 0 1-20 0zM42 36h20a10 9 0 0 1-20 0z'),
  klappe: q(D, 5, 24, 54, 34, 4) + l(W, 2.500, 'M12 38h40M12 48h24M40 48h12') + `<g transform="rotate(-13 6 22)">${q(W, 5, 11, 54, 11, 2) + p(D, 'M12 11h9l-6 11H6zM30 11h9l-6 11h-9zM48 11h9l-6 11h-9z')}</g>` + c(H, 9, 23, 3),
  filmrolle: l(S, 8, 'M34 55h26') + c(D, 30, 32, 27) + c(H, 30, 32, 23) + c(D, 30, 32, 4) + reihe(5, (i) => c(D, +(30 + 13 * Math.sin(i * 1.2566)).toFixed(1), +(32 - 13 * Math.cos(i * 1.2566)).toFixed(1), 5.500)),
  softbox: '<path fill="#fff3c4" opacity=".25" d="M8 6L0 2v44l10-6z"/>' + l(H, 4, 'M40 30v18M40 46l-12 15M40 46l12 15M40 46v15') + p(D, 'M12 4l28 14v12L16 42z') + p(W, 'M8 5l6-2 6 38-6 3z') + q(S, 38, 16, 14, 15, 4),
  tonangel: l(S, 4, 'M62 60L26 20') + `<g transform="rotate(-42 20 18)">${q(H, 2, 9, 36, 17, 8.500) + l(W, 2, 'M9 13v9M15 12v11M21 12v11M27 12v11')}</g>` + l(D, 3, 'M58 60c-8-2-4-10-12-12s-4-8-10-12'),
  stativ: q(D, 20, 6, 24, 10, 3) + q(H, 28, 16, 8, 14, 2) + l(D, 4, 'M44 11l14 6') + l(S, 5, 'M30 28L14 60M34 28l16 32M32 28v32') + l(H, 3, 'M22 44h20'),
  palette: p(W, 'M32 6C14 6 3 19 3 33s12 25 26 25c7 0 7-5 5-9-3-6 2-10 8-10h8c7 0 11-4 11-10C61 15 48 6 32 6z') + c(R, 18, 24, 5) + c(G, 32, 16, 5) + c(N, 46, 23, 5) + c(B, 15, 39, 5),
};

// Welche Motive vor allem neben welchem Lernfeld stehen. Das erste steht auch im Kopf des Abschnitts.
const JE_FELD = {
  lf1: 'stecker scheinwerfer kabel multimeter mikro case',
  lf2: 'multimeter pruefung werkzeug stecker warnung kabel',
  lf3: 'buehne stuhl loescher podest warnung helm',
  lf4: 'case leiter helm traverse lkw pylone',
  lf5: 'movinghead scheinwerfer disco farbfilter traverse mischpult',
  lf6: 'kamera beamer leinwand monitor netzwerk kabel',
  lf7: 'kette traverse podest turm helm buehne',
  lf8: 'lautsprecher mikro linearray mischpult kopfhoerer noten',
  lf9: 'kalender lkw plan case pruefung muenzen',
  lf10: 'verteiler plan stecker kabel turm multimeter',
  lf11: 'helm pylone loescher warnung pruefung leiter',
  wiso: 'waage buecher muenzen kalender pruefung plan',
  but1: 'klappe monitor buecher filmrolle kalender mikro',
  but2: 'kamera stativ mikro mischpult kabel monitor',
  but3: 'softbox kamera tonangel stativ klappe scheinwerfer',
  but4: 'filmrolle monitor netzwerk kopfhoerer palette klappe',
  but5: 'kopfhoerer mikro mischpult noten lautsprecher tonangel',
  but6: 'monitor kamera mischpult movinghead kopfhoerer kabel',
  but7: 'palette monitor farbfilter noten filmrolle beamer',
  but8: 'tonangel kamera mikro lkw stativ kalender',
  but9: 'klappe softbox filmrolle stuhl kamera buehne',
  but10: 'scheinwerfer kamera traverse monitor softbox mischpult',
  but11: 'plan klappe kalender pruefung muenzen case',
  butwiso: 'waage buecher muenzen kalender pruefung plan',
};
export const motiveFuer = (lf) => (JE_FELD[lf] || 'case scheinwerfer kabel traverse mikro helm').split(' ');
// Dazu kommt zur Abwechslung, was sonst im Beruf herumsteht (Waage, Bücher und Münzen nur bei WiSo)
export const motiveImBeruf = (lf) => [...new Set(Object.keys(JE_FELD).filter((k) => !k.endsWith('wiso') && k.startsWith('but') === lf.startsWith('but')).flatMap(motiveFuer))];
