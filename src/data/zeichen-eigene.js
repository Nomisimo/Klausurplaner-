// Selbst gezeichnete Zeichen: Symbole auf Geräten, Schaltzeichen, Installationsplan, Handzeichen,
// Fahrgerüst, Brandklassen, Richtcharakteristik. Jedes Zeichen 100 × 100, schwarz auf weiß, ohne Beschriftung,
// die die Bedeutung verrät. Die genormten Sicherheitszeichen stehen in zeichen-norm.js.

const S = '#111';
const rd = (n) => Math.round(n * 10) / 10;
const svg = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#fff" d="M0 0h100v100H0z"/><g fill="none" stroke="${S}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;
const p = (d, o = '') => `<path d="${d}"${o ? ' ' + o : ''}/>`;
const c = (x, y, r, o = '') => `<circle cx="${rd(x)}" cy="${rd(y)}" r="${r}"${o ? ' ' + o : ''}/>`;
const r = (x, y, w, h, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${o ? ' ' + o : ''}/>`;
const t = (x, y, s, size = 30, o = 'font-weight="bold"') =>
  `<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" text-anchor="middle" fill="${S}" stroke="none" ${o}>${s}</text>`;
const VOLL = `fill="${S}"`;
const FLAECHE = `fill="${S}" stroke="none"`;
const DUENN = 'stroke-width="2"';
const STRICH = 'stroke-dasharray="5 5"';
const ROT = 'stroke="#c1121f" stroke-width="6"';
// Pfeil von (x1,y1) nach (x2,y2)
const pf = (x1, y1, x2, y2, h = 8, o = '') => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const q = (d) => `${rd(x2 - h * Math.cos(a + d))} ${rd(y2 - h * Math.sin(a + d))}`;
  return p(`M${x1} ${y1}L${x2} ${y2}M${q(0.5)}L${x2} ${y2}L${q(-0.5)}`, o);
};
const pf2 = (x1, y1, x2, y2, h = 7, o = '') => pf(x1, y1, x2, y2, h, o) + pf(x2, y2, x1, y1, h, o);
const kreuz = p('M12 12L88 88M88 12L12 88', ROT);

// ── Symbole auf Geräten ─────────────────────────────────────────
const erde = (y = 50, k = 1) => p(`M50 ${y - 26 * k}V${y}M${50 - 22 * k} ${y}H${50 + 22 * k}M${50 - 14 * k} ${y + 9 * k}H${50 + 14 * k}M${50 - 6 * k} ${y + 18 * k}H${50 + 6 * k}`, 'stroke-width="4"');
const sinus = (x, y, w, h, n = 1) => {
  const s = w / (2 * n);
  let d = `M${x} ${y}`;
  for (let i = 0; i < 2 * n; i++) d += `q${rd(s / 2)} ${i % 2 ? h : -h} ${rd(s)} 0`;
  return d;
};

const GERAETE = {
  sk1: c(50, 50, 40) + erde(48),
  sk2: r(14, 14, 72, 72) + r(31, 31, 38, 38),
  sk3: p('M50 8L92 50L50 92L8 50Z') + p('M36 34V66M50 34V66M64 34V66', 'stroke-width="5"'),
  ce: p('M44 31A20 20 0 1 0 44 69M86 31A20 20 0 1 0 86 69M66 50H82', 'stroke-width="7" stroke-linecap="butt"'),
  weee: p('M32 32L37 78H63L68 32M27 30H73M40 30V24H60V30') + c(62, 80, 5, VOLL) + p('M37 78H57') + p('M18 14L82 82M82 14L18 82') + r(28, 90, 44, 6, FLAECHE),
  'leuchte-abstand': p('M8 34H20L32 24V66L20 56H8Z') + p('M36 34L74 20M36 45H74M36 56L74 70', DUENN + ' ' + STRICH) + p('M82 14V76', 'stroke-width="5"') + pf2(33, 84, 80, 84) + t(56, 98, '0,8 m', 13),
  schutzscheibe: r(16, 16, 68, 68) + p('M32 16L46 40L36 54L58 66L52 84M46 40L66 32M58 66L74 58'),
  'rcd-ac': r(22, 26, 56, 48) + p(sinus(30, 50, 40, 30)),
  'rcd-a': r(22, 16, 56, 68) + p(sinus(30, 36, 40, 24)) + p('M30 70h4q6-26 12 0h8q6-26 12 0h4'),
  'rcd-f': r(6, 18, 40, 64) + p(sinus(12, 36, 28, 22)) + p('M12 68h2q5-24 10 0h5q5-24 10 0h1') + r(54, 18, 40, 64) + p(sinus(59, 50, 30, 34, 4), DUENN),
  'rcd-b': r(3, 22, 29, 56) + p(sinus(7, 38, 21, 18), DUENN) + p('M7 66h1q4-20 8 0h4q4-20 7 0h1', DUENN) + r(36, 22, 28, 56) + p(sinus(39, 50, 22, 28, 4), 'stroke-width="1.8"') + r(68, 22, 29, 56) + p('M73 46H92') + p('M73 56h4M80.500 56h4M88 56h4', 'stroke-linecap="butt"'),
};

// ── Schaltzeichen (DIN EN 60617) ────────────────────────────────
const kreisMit = (s) => c(50, 50, 24) + p('M8 50H26M74 50H92') + t(50, 61, s, 30);
const kontakt = p('M50 6V30M50 94V68L34 34');
const SCHALT = {
  widerstand: p('M6 50H24M76 50H94') + r(24, 38, 52, 24),
  einstellwiderstand: p('M6 50H24M76 50H94') + r(24, 38, 52, 24) + p('M30 82L70 18M61 12L79 24'),
  kondensator: p('M6 50H42M58 50H94') + p('M42 26V74M58 26V74', 'stroke-width="5"'),
  diode: p('M8 50H36M64 50H92M36 32V68L64 50ZM64 32V68'),
  triac: p('M50 6V30M50 70V94M22 30H78M22 70H78M22 30L36 70L50 30ZM50 70L64 30L78 70Z') + p('M64 70L88 88'),
  transistor: c(52, 50, 32) + p('M6 50H40') + p('M40 30V70', 'stroke-width="5"') + p('M40 42L66 26V6') + pf(40, 58, 66, 74, 10) + p('M66 74V94'),
  batterie: p('M6 50H42M54 50H94') + p('M42 24V76') + p('M54 36V64', 'stroke-width="7" stroke-linecap="butt"') + p('M22 26V38M16 32H28'),
  lampe: c(50, 50, 24) + p('M6 50H26M74 50H94M33 33L67 67M67 33L33 67'),
  motor: kreisMit('M'),
  generator: kreisMit('G'),
  voltmeter: kreisMit('V'),
  sicherung: p('M6 50H94') + r(26, 38, 48, 24),
  'ls-schalter':
    kontakt + p('M44 24L56 36M56 24L44 36') + p('M42 51H32', STRICH) + r(6, 34, 26, 17) + r(6, 51, 26, 17) + p('M9 46H15V39H23V46H29', DUENN) + t(19, 65, 'I>', 14),
  rcd: p('M50 6V22M50 94V56L36 26') + p('M44 16L56 28M56 16L44 28') + '<ellipse cx="50" cy="74" rx="17" ry="7"/>' + p('M33 74H18V46', STRICH) + r(6, 28, 24, 18, 'fill="#fff"') + t(18, 42, 'IΔ', 13) + p('M30 37H40', STRICH),
  masse: p('M50 14V52') + p('M22 52H78', 'stroke-width="5"') + p('M30 52L20 72M50 52L40 72M70 52L60 72'),
  erdung: erde(52, 1.3),
  verbindung: p('M8 62H92M50 62V14') + c(50, 62, 7, VOLL),
  lautsprecher: r(28, 34, 18, 32) + p('M46 34L72 14V86L46 66M8 42H28M8 58H28'),
  mikrofon: c(56, 50, 24) + p('M32 22V78', 'stroke-width="5"') + p('M80 50H94'),
  stern: p('M50 52V88M50 52L18 24M50 52L82 24', 'stroke-width="5"'),
  dreieck: p('M50 16L88 80H12Z', 'stroke-width="5"'),
  'leiter-n': p('M6 56H94M40 76L58 40') + c(60, 35, 6, VOLL),
  'leiter-pen': p('M6 60H94M36 82L62 30M50 24L74 36') + c(55, 44, 6, VOLL),
  steckverbindung: p('M6 50H34M44 34A16 16 0 0 0 44 66M62 50H94') + r(44, 45, 22, 10, VOLL),
  'leiter-pe': p('M6 56H94M40 76L60 36M50 31L70 41'),
  'leiter-l': p('M6 56H94M40 76L60 36'),
};

// ── Installationsplan ───────────────────────────────────────────
const dose = p('M22 66A28 28 0 0 1 78 66M50 38V10');
const schalterKreis = c(50, 60, 12);
const INSTALLATION = {
  steckdose: dose,
  schuko: dose + p('M26 36H74', 'stroke-width="4"'),
  'schuko-3fach': dose + p('M26 36H74', 'stroke-width="4"') + t(68, 24, '3', 24),
  leuchte: p('M6 50H34M46.200 33.200L79.800 66.800M79.800 33.200L46.200 66.800') + c(63, 50, 24),
  leuchtenauslass: p('M6 50H64M46 32L82 68M82 32L46 68'),
  leuchtstoff: p('M12 50H88M12 34V66M88 34V66'),
  leuchttaster: c(50, 50, 30) + c(50, 50, 18) + p('M37.300 37.300L62.700 62.700M62.700 37.300L37.300 62.700'),
  anschlussdose: c(50, 50, 26) + c(50, 50, 5, VOLL),
  stromstoss: r(18, 32, 64, 36) + p('M50 10V32M50 68V90M32 58H50V42H68'),
  'steckdose-2fach': p('M50 14V52M50 52A20 20 0 0 0 10 72M50 52A20 20 0 0 1 90 72'),
  'steckdose-schaltbar': dose + p('M66 48L82 20L93 28'),
  'steckdose-drehstrom': `<g transform="translate(-14 14)">${dose + p('M26 36H74', 'stroke-width="4"')}</g>` + t(74, 30, '3, N, PE', 13),
  ausschalter: schalterKreis + p('M58 51L82 22L92 31'),
  serienschalter: schalterKreis + p('M58 51L82 22L92 31M42 51L18 22L8 31'),
  wechselschalter: schalterKreis + p('M58 51L82 22L92 31M42 69L18 96L8 88'),
  kreuzschalter: c(50, 50, 12) + p('M58 41L80 16L90 25M42 41L20 16L10 25M42 59L20 84L10 75M58 59L80 84L90 75'),
  tasterplan: c(50, 50, 26) + c(50, 50, 12),
  abzweigdose: p('M8 42H39M61 42H92M50 53V90') + c(50, 42, 11),
  verteiler: r(10, 46, 80, 24) + p('M18 46V30M34 46V30M50 46V30M66 46V30M82 46V30'),
};

// ── Handzeichen (ASR A1.3 Anhang 2), Blick auf die einweisende Person: ihr rechter Arm ist links im Bild ──
const kopf = c(50, 22, 8, VOLL) + p('M50 30V62M50 62L40 94M50 62L60 94', 'stroke-width="5"');
const arm = (d) => p(d, 'stroke-width="5"');
const linksRuhe = arm('M50 38L62 48L60 64');
const bogenPfeil = (d, spitze) => p(d, DUENN + ' stroke="#1f5fa8"') + p(spitze, 'fill="#1f5fa8" stroke="none"');
const BL = 'stroke="#1f5fa8" stroke-width="2.500"';
const HAND = {
  achtung: kopf + linksRuhe + arm('M50 38L34 30L32 6'),
  halt: kopf + arm('M50 38H8M50 38H92'),
  'halt-gefahr': kopf + arm('M50 38H10M50 38H90') + pf2(8, 52, 34, 52, 7, BL) + pf2(66, 52, 92, 52, 7, BL),
  heben: kopf + linksRuhe + arm('M50 38L34 32L30 14') + bogenPfeil('M44 10A15 6 0 1 1 30 4', 'M27 0L37 4L28 9Z'),
  senken: kopf + linksRuhe + arm('M50 38L34 50L24 68') + bogenPfeil('M38 72A15 6 0 1 1 24 66', 'M21 62L31 66L22 71Z'),
  langsam: kopf + linksRuhe + arm('M50 38H12') + pf2(12, 16, 12, 62, 8, BL),
  abfahren: kopf + linksRuhe + arm('M50 38L34 32L30 14') + pf2(8, 6, 40, 6, 7, BL),
  herkommen: kopf + arm('M50 38L32 48L20 34M50 38L68 48L80 34') + bogenPfeil('M12 26Q18 8 34 18', 'M38 22L28 20L36 11Z') + bogenPfeil('M88 26Q82 8 66 18', 'M62 22L72 20L64 11Z'),
  entfernen: kopf + arm('M50 38L32 48L20 34M50 38L68 48L80 34') + bogenPfeil('M34 16Q20 8 12 24', 'M10 30L7 19L17 22Z') + bogenPfeil('M66 16Q80 8 88 24', 'M90 30L93 19L83 22Z'),
  rechts: kopf + linksRuhe + arm('M50 38L32 44L14 38') + pf2(4, 22, 34, 22, 7, BL),
  links: kopf + arm('M50 38L38 48L40 64') + arm('M50 38L68 44L86 38') + pf2(66, 22, 96, 22, 7, BL),
  abstand: kopf + arm('M50 38L28 50V22M50 38L72 50V22') + pf(6, 34, 22, 34, 7, BL) + pf(94, 34, 78, 34, 7, BL),
};

// ── Fahrgerüst: eigene Zeichnungen nach den Bedeutungen im Arbeitsblatt „Piktogramme Fahrgerüst“ ──
const geruest = (x = 30, w = 40, o = 30, u = 84) =>
  p(`M${x} ${o}V${u}M${x + w} ${o}V${u}M${x} ${o + 14}H${x + w}M${x} ${u - 8}L${x + w} ${o + 14}`, '') + p(`M${x - 3} ${o + 14}H${x + w + 3}`, 'stroke-width="5"') + c(x, u + 5, 5) + c(x + w, u + 5, 5);
const mensch = (x, y, k = 1) => c(x, y, rd(4.5 * k), VOLL) + p(`M${x} ${rd(y + 5 * k)}V${rd(y + 17 * k)}l${rd(-5 * k)} ${rd(12 * k)}M${x} ${rd(y + 17 * k)}l${rd(5 * k)} ${rd(12 * k)}M${rd(x - 7 * k)} ${rd(y + 14 * k)}L${x} ${rd(y + 8 * k)}L${rd(x + 7 * k)} ${rd(y + 14 * k)}`, '');
const GERUEST = {
  'geruest-anleitung': p('M50 26Q32 14 12 20V78Q32 72 50 84Q68 72 88 78V20Q68 14 50 26V84') + p('M20 34Q32 32 42 38M20 48Q32 46 42 52M80 34Q68 32 58 38M80 48Q68 46 58 52', DUENN),
  'geruest-zwei': geruest(34, 32, 24, 82) + mensch(16, 48, 1.2) + mensch(84, 48, 1.2),
  'geruest-wind': geruest(56, 34, 26, 84) + p('M4 26H34a7 7 0 1 0-7-7M4 40H44M4 54H32a7 7 0 1 1-7 7') + t(24, 90, '12 m/s', 13),
  'geruest-gefaelle-fahren': geruest(32, 34, 16, 70) + p('M4 90L96 78', 'stroke-width="4"') + pf(76, 40, 95, 40, 8) + t(15, 52, '3 %', 17),
  'geruest-gefaelle-arbeiten': geruest(40, 34, 26, 74) + p('M4 88L96 82', 'stroke-width="4"') + mensch(57, 11, 1) + t(18, 60, '1 %', 17),
  'geruest-aussen': kreuz + geruest(42, 42, 20, 84) + mensch(30, 36, 1.3),
  'geruest-springen': kreuz + geruest(12, 36, 40, 84) + mensch(70, 22, 1.2) + p('M42 24Q56 4 66 14', DUENN + ' ' + STRICH),
  'geruest-ueberbruecken': kreuz + geruest(8, 24, 34, 84) + geruest(68, 24, 34, 84) + p('M30 46H70', 'stroke-width="6"'),
  'geruest-verfahren': kreuz + geruest(30, 36, 36, 82) + mensch(48, 20, 1) + pf(74, 60, 96, 60, 9, 'stroke-width="4"'),
  'geruest-leiter': kreuz + geruest(28, 44, 48, 84) + p('M42 60L48 8M54 60L60 8M44 48H55M46 36H57M47 24H58'),
  'geruest-seitenlast': kreuz + geruest(16, 34, 24, 84) + p('M50 38H82V56') + r(73, 56, 18, 16, VOLL),
  'geruest-kran': kreuz + geruest(30, 40, 46, 86) + p('M50 4V16A6 6 0 1 1 44 22M50 30L30 46M50 30L70 46'),
};

// ── Brandklassen (DIN EN 2), Piktogramm ohne Buchstaben ─────────
const flamme = (x, y, k = 1) => p(`M${x} ${y}c${-14 * k} 0 ${-16 * k} ${-16 * k} ${-8 * k} ${-26 * k}c${1 * k} ${6 * k} ${5 * k} ${7 * k} ${6 * k} ${3 * k}c${1 * k} ${-6 * k} ${-1 * k} ${-12 * k} ${5 * k} ${-19 * k}c${-1 * k} ${10 * k} ${12 * k} ${14 * k} ${12 * k} ${28 * k}c0 ${8 * k} ${-6 * k} ${14 * k} ${-15 * k} ${14 * k}Z`, 'fill="#c1121f" stroke="none"');
const BRAND = {
  'brand-a': flamme(38, 66, 1.1) + flamme(66, 66, 0.9) + p('M14 86L84 70M16 70L86 86', 'stroke-width="9"') + c(14, 86, 2, 'stroke="#fff"') + c(86, 86, 2, 'stroke="#fff"'),
  'brand-b': p('M14 40H34L40 32H46V84H14ZM20 32H30V40', VOLL) + p('M46 40L58 52', 'stroke-width="5"') + p('M50 84Q70 74 94 84Z', FLAECHE) + flamme(72, 78, 1.2),
  'brand-c': r(12, 44, 24, 44, 'rx="8" ' + VOLL) + p('M24 44V34M18 34H30M24 38H52V60', 'stroke-width="4"') + r(46, 60, 40, 8, VOLL) + p('M52 78H80') + flamme(56, 58, 0.7) + flamme(76, 58, 0.7),
};

// ── Richtcharakteristik von Mikrofonen: r = |a + b · cos θ|, oben ist vorn ──
const polar = (a, b) => {
  let d = '';
  for (let i = 0; i <= 120; i++) {
    const w = (i / 120) * 2 * Math.PI;
    const q = Math.abs(a + b * Math.cos(w)) * 38;
    d += `${i ? 'L' : 'M'}${rd(50 + q * Math.sin(w))} ${rd(50 - q * Math.cos(w))}`;
  }
  return c(50, 50, 38, 'stroke="#aaa" stroke-width="1"') + c(50, 50, 19, 'stroke="#aaa" stroke-width="1"') + p('M50 6V94M6 50H94', 'stroke="#aaa" stroke-width="1"') + p(d + 'Z', 'stroke="#1f5fa8" stroke-width="4"');
};
const RICHT = {
  kugel: polar(1, 0),
  niere: polar(0.5, 0.5),
  superniere: polar(0.37, 0.63),
  hyperniere: polar(0.25, 0.75),
  acht: polar(0, 1),
};

// Sicherheitszeichen aus DIN 4844-2, die es in ISO 7010 nicht gibt
const EIGENE_NORM = {
  'd-w021': '<path d="M50 9L96 89H4Z" fill="#f9a800" stroke="#111" stroke-width="6"/>' + t(50, 78, 'EX', 34),
  // D-P006 und D-E019 nach DIN 4844-2, nachgezeichnet nach der ASR A1.3 (Anhang 1)
  'd-p006':
    '<g transform="translate(50 50) scale(.1056) translate(-450 -510)" stroke-linecap="round" stroke-linejoin="round"><circle cx="450" cy="510" r="401" fill="#fff" stroke="#b71f2e" stroke-width="88"/>' +
    '<path d="M185 249L712 772" fill="none" stroke="#b71f2e" stroke-width="74" stroke-linecap="butt"/>' +
    '<path d="M165 607H115M165 607L160 568C140 560 138 545 140 530C142 512 156 512 155 500C150 440 185 413 230 413C278 413 303 445 306 490L314 500H190M297 505V570C297 620 270 652 220 652M297 600H370M228 775L320 697C335 688 350 690 420 700" fill="none" stroke="#111" stroke-width="8"/><ellipse cx="244" cy="593" rx="22" ry="29" fill="none" stroke="#111" stroke-width="8"/>' +
    '<path fill="#111" stroke="none" d="M320 525C312 500 350 490 372 505L437 575C444 575 445 565 445 550L459 300C461 264 514 264 514 300L510 445C510 456 524 456 525 445L538 268C540 230 593 230 593 268L581 460C581 472 595 472 597 460L614 308C618 270 672 275 668 312L643 490C643 503 654 503 659 492L695 402C710 370 745 390 736 416L690 540C672 590 665 620 655 670C640 725 590 750 530 750C470 750 435 720 415 685C390 625 350 565 320 525Z"/></g>',
  'd-e019':
    '<path d="M0 0h100v100H0z" fill="#237f52" stroke="none"/><g stroke="none" stroke-linejoin="miter" transform="translate(-118.3 -5.66) scale(.1111 .1133)"><path d="M1250 156H1780V672H1250Z" fill="none" stroke="#fff" stroke-width="52"/>' +
    '<g stroke-linejoin="round" stroke-linecap="round"><path fill="#237f52" stroke="#237f52" stroke-width="20" d="M1245 537H1352L1500 390H1630Q1648 390 1648 410V522L1735 633H1662L1622 592L1513 700V828A27 27 0 0 1 1459 828V690L1548 592L1454 502L1370 582H1245A22 22 0 0 1 1245 537Z"/></g>' +
    '<circle cx="1419" cy="391" r="46" fill="#fff"/><path fill="#fff" d="M1245 537H1352L1500 390H1630Q1648 390 1648 410V522L1735 633H1662L1622 592L1513 700V828A27 27 0 0 1 1459 828V690L1548 592L1454 502L1370 582H1245A22 22 0 0 1 1245 537Z"/><path fill="#237f52" d="M1537 435H1600V483L1648 523V533Z"/></g>',
};

const alle = { ...GERAETE, ...SCHALT, ...INSTALLATION, ...HAND, ...GERUEST, ...BRAND, ...RICHT, ...EIGENE_NORM };
export const EIGENE = Object.fromEntries(Object.entries(alle).map(([k, v]) => [k, svg(v)]));
