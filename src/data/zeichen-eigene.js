// Selbst gezeichnete Zeichen: Symbole auf Geräten, Schaltzeichen, Installationsplan, Versand, Handzeichen,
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
const tropfen = (x, y, k = 1) => p(`M${x} ${rd(y - 14 * k)}C${rd(x + 4 * k)} ${rd(y - 5 * k)} ${rd(x + 9 * k)} ${y} ${rd(x + 9 * k)} ${rd(y + 5 * k)}A${rd(9 * k)} ${rd(9 * k)} 0 0 1 ${rd(x - 9 * k)} ${rd(y + 5 * k)}C${rd(x - 9 * k)} ${y} ${rd(x - 4 * k)} ${rd(y - 5 * k)} ${x} ${rd(y - 14 * k)}Z`, FLAECHE);
const gitter = p('M32 20V80M50 20V80M68 20V80M20 32H80M20 50H80M20 68H80');
const sinus = (x, y, w, h, n = 1) => {
  const s = w / (2 * n);
  let d = `M${x} ${y}`;
  for (let i = 0; i < 2 * n; i++) d += `q${rd(s / 2)} ${i % 2 ? h : -h} ${rd(s)} 0`;
  return d;
};
const dreieckU = (s) => p('M14 22H86L50 86Z') + t(50, 55, s, 34);

const GERAETE = {
  sk1: c(50, 50, 40) + erde(48),
  sk2: r(14, 14, 72, 72) + r(31, 31, 38, 38),
  sk3: p('M50 8L92 50L50 92L8 50Z') + p('M36 34V66M50 34V66M64 34V66', 'stroke-width="5"'),
  gleichspannung: p('M20 42H80', 'stroke-width="6"') + p('M20 60H34M43 60H57M66 60H80', 'stroke-width="6" stroke-linecap="butt"'),
  wechselspannung: p(sinus(16, 50, 68, 44), 'stroke-width="6"'),
  allstrom: p(sinus(20, 34, 60, 36), 'stroke-width="5"') + p('M20 62H80', 'stroke-width="5"') + p('M20 76H34M43 76H57M66 76H80', 'stroke-width="5" stroke-linecap="butt"'),
  drehstrom: t(28, 62, '3', 40) + p(sinus(46, 50, 42, 34), 'stroke-width="6"'),
  hochspannung: p('M58 8L34 52H52L42 86', 'stroke-width="6" stroke-linejoin="miter"') + p('M32 74L40 94L54 80Z', FLAECHE),
  ein: p('M50 22V78', 'stroke-width="8"'),
  aus: c(50, 50, 28, 'stroke-width="8"'),
  standby: p('M36 27A28 28 0 1 0 64 27M50 14V48', 'stroke-width="7"'),
  einaus: c(50, 50, 32, 'stroke-width="7"') + p('M50 32V68', 'stroke-width="7"'),
  ce: p('M44 31A20 20 0 1 0 44 69M86 31A20 20 0 1 0 86 69M66 50H82', 'stroke-width="7" stroke-linecap="butt"'),
  weee: p('M32 32L37 78H63L68 32M27 30H73M40 30V24H60V30') + c(62, 80, 5, VOLL) + p('M37 78H57') + p('M18 14L82 82M82 14L18 82') + r(28, 90, 44, 6, FLAECHE),
  ex: p('M50 8L86 29V71L50 92L14 71V29Z') + t(49, 62, 'Ex', 34),
  hammer: p('M50 38V88', 'stroke-width="9" stroke-linecap="butt"') + p('M22 18H70L78 28L70 38H22Z', VOLL),
  'leuchte-f': dreieckU('F'),
  'leuchte-d': dreieckU('D'),
  'leuchte-abstand': p('M8 34H20L32 24V66L20 56H8Z') + p('M36 34L74 20M36 45H74M36 56L74 70', DUENN + ' ' + STRICH) + p('M82 14V76', 'stroke-width="5"') + pf2(33, 84, 80, 84) + t(56, 98, '0,8 m', 13),
  schutzscheibe: r(16, 16, 68, 68) + p('M32 16L46 40L36 54L58 66L52 84M46 40L66 32M58 66L74 58'),
  innenraum: p('M10 50L50 14L90 50M20 44V86H80V44', 'stroke-width="5"'),
  'ip-x1': tropfen(50, 52, 2),
  'ip-x3': r(16, 16, 68, 68) + tropfen(50, 52, 1.5),
  'ip-x4': p('M50 10L92 84H8Z') + tropfen(50, 62, 1.2),
  'ip-x5': p('M26 28L48 70H4ZM74 28L96 70H52Z') + tropfen(26, 58, 0.7) + tropfen(74, 58, 0.7),
  'ip-x7': tropfen(30, 52, 1.6) + tropfen(70, 52, 1.6),
  'ip-x8': tropfen(30, 42, 1.4) + tropfen(70, 42, 1.4) + t(50, 86, '… m', 22),
  'ip-5x': gitter,
  'ip-6x': gitter + r(20, 20, 60, 60),
  'rcd-ac': r(22, 26, 56, 48) + p(sinus(30, 50, 40, 30)),
  'rcd-a': r(22, 16, 56, 68) + p(sinus(30, 36, 40, 24)) + p('M30 70h4q6-26 12 0h8q6-26 12 0h4'),
  'rcd-f': r(6, 18, 40, 64) + p(sinus(12, 36, 28, 22)) + p('M12 68h2q5-24 10 0h5q5-24 10 0h1') + r(54, 18, 40, 64) + p(sinus(59, 50, 30, 34, 4), DUENN),
  'rcd-s': r(22, 22, 56, 56) + p('M62 40C60 32 40 31 40 41C40 52 62 47 62 59C62 70 40 69 38 60'),
  'rcd-b': r(3, 22, 29, 56) + p(sinus(7, 38, 21, 18), DUENN) + p('M7 66h1q4-20 8 0h4q4-20 7 0h1', DUENN) + r(36, 22, 28, 56) + p(sinus(39, 50, 22, 28, 4), 'stroke-width="1.8"') + r(68, 22, 29, 56) + p('M73 46H92') + p('M73 56h4M80.500 56h4M88 56h4', 'stroke-linecap="butt"'),
};

// ── Schaltzeichen (DIN EN 60617) ────────────────────────────────
const kreisMit = (s) => c(50, 50, 24) + p('M8 50H26M74 50H92') + t(50, 61, s, 30);
const diode = p('M8 50H36M64 50H92M36 32V68L64 50ZM64 32V68');
const kontakt = p('M50 6V30M50 94V68L34 34');
const SCHALT = {
  widerstand: p('M6 50H24M76 50H94') + r(24, 38, 52, 24),
  potentiometer: p('M6 50H24M76 50H94') + r(24, 38, 52, 24) + pf(28, 82, 72, 18, 10),
  kondensator: p('M6 50H42M58 50H94') + p('M42 26V74M58 26V74', 'stroke-width="5"'),
  elko: p('M6 50H40M60 50H94') + r(40, 26, 7, 48) + r(53, 26, 7, 48, VOLL) + p('M22 28V40M16 34H28'),
  spule: p('M6 56H18a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0H94'),
  trafo: p('M12 14H36v8a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16v16H12M88 14H64v8a8 8 0 0 0 0 16a8 8 0 0 0 0 16a8 8 0 0 0 0 16v16H88') + p('M50 18V82', 'stroke-width="4"'),
  diode,
  led: diode + pf(52, 28, 64, 10, 7) + pf(66, 32, 78, 14, 7),
  thyristor: diode + p('M64 50L80 72V88'),
  triac: p('M50 6V30M50 70V94M22 30H78M22 70H78M22 30L36 70L50 30ZM50 70L64 30L78 70Z') + p('M64 70L88 88'),
  transistor: c(52, 50, 32) + p('M6 50H40') + p('M40 30V70', 'stroke-width="5"') + p('M40 42L66 26V6') + pf(40, 58, 66, 74, 10) + p('M66 74V94'),
  batterie: p('M6 50H42M54 50H94') + p('M42 24V76') + p('M54 36V64', 'stroke-width="7" stroke-linecap="butt"') + p('M22 26V38M16 32H28'),
  spannungsquelle: c(50, 50, 24) + p('M6 50H94'),
  wechselquelle: c(50, 50, 24) + p('M6 50H26M74 50H94') + p(sinus(36, 50, 28, 22)),
  lampe: c(50, 50, 24) + p('M6 50H26M74 50H94M33 33L67 67M67 33L33 67'),
  motor: kreisMit('M'),
  generator: kreisMit('G'),
  voltmeter: kreisMit('V'),
  amperemeter: kreisMit('A'),
  schliesser: kontakt,
  oeffner: p('M50 6V32H68M50 94V68L62 26'),
  wechsler: p('M34 6V30H42M66 6V30H58M50 94V68L38 28'),
  taster: kontakt + p('M42 51H16M22 40H14V62H22') ,
  sicherung: p('M6 50H94') + r(26, 38, 48, 24),
  'ls-schalter':
    kontakt + p('M44 24L56 36M56 24L44 36') + p('M42 51H32', STRICH) + r(6, 34, 26, 17) + r(6, 51, 26, 17) + p('M9 46H15V39H23V46H29', DUENN) + t(19, 65, 'I>', 14),
  rcd: p('M50 6V22M50 94V56L36 26') + p('M44 16L56 28M56 16L44 28') + '<ellipse cx="50" cy="74" rx="17" ry="7"/>' + p('M33 74H18V46', STRICH) + r(6, 28, 24, 18, 'fill="#fff"') + t(18, 42, 'IΔ', 13) + p('M30 37H40', STRICH),
  masse: p('M50 14V52') + p('M22 52H78', 'stroke-width="5"') + p('M30 52L20 72M50 52L40 72M70 52L60 72'),
  erdung: erde(52, 1.3),
  verbindung: p('M50 8V92M8 50H92') + c(50, 50, 7, VOLL),
  kreuzung: p('M50 8V92M8 50H92'),
  verstaerker: p('M6 50H26M78 50H94M26 18V82L78 50Z'),
  lautsprecher: r(28, 34, 18, 32) + p('M46 34L72 14V86L46 66M8 42H28M8 58H28'),
  mikrofon: c(56, 50, 24) + p('M32 22V78', 'stroke-width="5"') + p('M80 50H94'),
  stern: p('M50 52V88M50 52L18 24M50 52L82 24', 'stroke-width="5"'),
  dreieck: p('M50 16L88 80H12Z', 'stroke-width="5"'),
  'leiter-n': p('M6 56H94M40 76L58 40') + c(60, 35, 6, VOLL),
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
  leuchte: p('M22 22L78 78M78 22L22 78', 'stroke-width="5"'),
  ausschalter: schalterKreis + p('M58 51L82 22L92 31'),
  serienschalter: schalterKreis + p('M58 51L82 22L92 31M42 51L18 22L8 31'),
  wechselschalter: schalterKreis + p('M58 51L82 22L92 31M42 69L18 96L8 88'),
  kreuzschalter: c(50, 50, 12) + p('M58 41L80 16L90 25M42 41L20 16L10 25M42 59L20 84L10 75M58 59L80 84L90 75'),
  tasterplan: c(50, 50, 26) + c(50, 50, 12),
  abzweigdose: p('M10 50H90M50 50V90') + c(50, 50, 9, VOLL),
  verteiler: r(12, 32, 76, 36) + p('M12 68L88 32V68Z', FLAECHE),
};

// ── Versand (ISO 780) ───────────────────────────────────────────
const kiste = (x, y, w, h) => r(x, y, w, h, 'stroke-width="4"');
const VERSAND = {
  oben: p('M32 80V28M68 80V28', 'stroke-width="9" stroke-linecap="butt"') + p('M16 38L32 12L48 38ZM52 38L68 12L84 38Z', FLAECHE) + p('M14 88H86', 'stroke-width="6"'),
  zerbrechlich: p('M28 10H72C72 36 66 52 53 56V80H70V88H30V80H47V56C34 52 28 36 28 10Z', FLAECHE) + p('M58 10L48 24L58 34L50 46', 'stroke="#fff"'),
  naesse: p('M10 58A40 40 0 0 1 90 58Q80 50 70 58Q60 50 50 58Q40 50 30 58Q20 50 10 58Z', FLAECHE) + p('M50 56V84A7 7 0 0 0 64 84', 'stroke-width="4"') + p('M26 4L22 14M48 2L44 12M70 4L66 14'),
  sonne: c(50, 22, 9, VOLL) + p('M50 2V8M30 22H36M64 22H70M36 8L40 12M64 8L60 12') + p('M12 58L50 38L88 58', 'stroke-width="6"') + r(32, 62, 36, 28, VOLL),
  schwerpunkt: c(50, 50, 24) + p('M50 50V26A24 24 0 0 1 74 50ZM50 50V74A24 24 0 0 1 26 50Z', FLAECHE) + p('M50 6V94M6 50H94'),
  anschlagen: [18, 34, 50, 66, 82].map((y) => `<ellipse cx="50" cy="${y}" rx="${y % 32 === 18 ? 9 : 5}" ry="11" stroke-width="4"/>`).join('') ,
  handhaken: p('M56 12V50A15 15 0 1 1 27 54', 'stroke-width="6"') + p('M42 12H70', 'stroke-width="7"') + p('M14 14L86 88M86 14L14 88', 'stroke-width="4"'),
  stapeln: kiste(30, 54, 40, 34) + kiste(30, 14, 40, 34) + p('M22 8L78 54M78 8L22 54', 'stroke-width="4"') + p('M14 90H86', 'stroke-width="5"'),
  stapelgrenze: kiste(34, 68, 32, 20) + kiste(34, 30, 32, 20) + t(50, 47, 'n', 20) + p('M50 54V64', STRICH) + p('M14 92H86', 'stroke-width="5"') + p('M26 24H74', 'stroke-width="5"') + pf(50, 4, 50, 20, 8),
  stechkarre: p('M34 12V84H66', 'stroke-width="5"') + c(30, 86, 7, VOLL) + r(40, 34, 32, 44) + p('M34 12L26 8') + p('M12 10L90 92M90 10L12 92', 'stroke-width="4"'),
  temperatur: p('M44 60V20A6 6 0 0 1 56 20V60A13 13 0 1 1 44 60Z') + c(50, 71, 7, VOLL) + p('M50 66V40', 'stroke-width="5"') + p('M62 24H84M62 48H84') + t(78, 20, 'max', 12) + t(78, 62, 'min', 12),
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
  'brand-d': c(32, 62, 17, 'stroke-width="9" stroke-dasharray="7 4" stroke-linecap="butt"') + c(32, 62, 11) + p('M54 82l8-10 8 6 8-9 10 13Z', VOLL) + flamme(72, 68, 1.2),
  'brand-f': p('M12 62H70V70Q70 82 58 82H24Q12 82 12 70Z', VOLL) + p('M70 66H94', 'stroke-width="7"') + flamme(40, 58, 1.2),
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
  'd-p006':
    p('M12 62V54Q8 30 24 30Q36 30 36 42L40 49L35 51V58H26V66Z', FLAECHE) + c(30, 42, 1.8, 'fill="#fff" stroke="none"') +
    p('M46 78V56L40 48Q42 43 47 47L52 52V28Q55 24 58 28V44V22Q61 18 64 22V44V25Q67 21 70 25V46V32Q73 28 76 32V62Q74 72 70 78Z', FLAECHE) +
    p('M22 22L78 78', 'stroke="#b71c2c" stroke-width="9" stroke-linecap="butt"') + c(50, 50, 43, 'stroke="#b71c2c" stroke-width="9"'),
};

const alle = { ...GERAETE, ...SCHALT, ...INSTALLATION, ...VERSAND, ...HAND, ...GERUEST, ...BRAND, ...RICHT, ...EIGENE_NORM };
export const EIGENE = Object.fromEntries(Object.entries(alle).map(([k, v]) => [k, svg(v)]));
