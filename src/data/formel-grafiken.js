// Schaubilder für die Formelsammlung (und das Lexikon), selbst gezeichnet, als SVG-Text.
// Beschriftung mit „F_G“ setzt die Anzeige tiefgestellt (svgMitIndex). Zeichenhelfer: svg-helfer.js.
import { INK, MU, ROT, BLAU, GRUEN, OCKER, GRAU, HELL, svg, t, l, pf, pf2, strich, r, rr, k, p, poly, kurve } from './svg-helfer.js';

const BRAUN = '#7a4a2a';
const S = { s: 11, c: MU };
const B = { b: true, s: 13 };
const rot = { c: ROT, b: true };
const blau = { c: BLAU, b: true };
const gruen = { c: GRUEN, b: true };
const li = { a: 'start' };

// Bauteile
const wv = (x, y, s, o = {}) => r(x - 8, y - 20, 16, 40, '#fff') + t(x + (o.links ? -14 : 14), y + 4, s, { a: o.links ? 'end' : 'start', b: true }); // Widerstand senkrecht
const wh = (x, y, s) => r(x - 20, y - 8, 40, 16, '#fff') + t(x, y - 14, s, { b: true }); // Widerstand waagerecht
const kreisText = (x, y, s, rad = 15) => k(x, y, rad, '#fff') + t(x, y + 5, s, { b: true });
const batt = (x, y) => r(x - 14, y - 4, 28, 8, '#faf8f5', '#faf8f5') + l(x - 13, y - 4, x + 13, y - 4, INK, 1.8) + l(x - 7, y + 4, x + 7, y + 4, INK, 4); // Batterie senkrecht, Plus oben
const kv = (x, y) => r(x - 12, y - 4, 24, 8, '#faf8f5', '#faf8f5') + l(x - 13, y - 4, x + 13, y - 4, INK, 2.4) + l(x - 13, y + 4, x + 13, y + 4, INK, 2.4); // Kondensator senkrecht
const punkt = (x, y) => k(x, y, 3, INK);
const klemme = (x, y) => k(x, y, 3.5, '#faf8f5');
const spule = (x, y0, n = 4, seite = 1, h = 14) => p(`M${x} ${y0}` + Array.from({ length: n }, () => ` a${h / 2} ${h / 2} 0 0 ${seite > 0 ? 1 : 0} 0 ${h}`).join(''), INK, 2);
const erde = (x, y) => l(x, y, x, y + 8) + l(x - 11, y + 8, x + 11, y + 8) + l(x - 7, y + 12, x + 7, y + 12) + l(x - 3, y + 16, x + 3, y + 16);
// Boden oder Decke mit Schraffur
const schraffur = (x1, x2, y, oben = false) => {
  let s = l(x1, y, x2, y, INK, 2.2);
  for (let x = x1 + 6; x <= x2; x += 11) s += oben ? l(x - 6, y, x, y - 7, GRAU, 1) : l(x, y, x - 6, y + 7, GRAU, 1);
  return s;
};
const lager = (x, y, los) => poly([[x, y], [x - 11, y + 18], [x + 11, y + 18]], '#fff') + (los ? l(x - 13, y + 23, x + 13, y + 23) : schraffur(x - 15, x + 17, y + 18));
const mass = (x1, x2, y, s) => l(x1, y - 5, x1, y + 5, MU, 1) + l(x2, y - 5, x2, y + 5, MU, 1) + pf2(x1, y, x2, y, MU, 1) + t((x1 + x2) / 2, y - 5, s, { b: true });
const massv = (x, y1, y2, s, links) => l(x - 5, y1, x + 5, y1, MU, 1) + l(x - 5, y2, x + 5, y2, MU, 1) + pf2(x, y1, x, y2, MU, 1) + t(x + (links ? -8 : 8), (y1 + y2) / 2 + 4, s, { b: true, a: links ? 'end' : 'start' });
const bogen = (x, y, rad, a0, a1, c = ROT) => {
  const q = (a) => `${(x + rad * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(y - rad * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return p(`M${q(a0)} A${rad} ${rad} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${q(a1)}`, c, 1.6);
};
const rechterWinkel = (x, y, sx = -1, sy = -1) => p(`M${x + 13 * sx} ${y} V${y + 13 * sy} H${x}`, MU, 1.2);
const kasten = (x, y, w, h, s, f = OCKER, c = '#fff') => r(x, y, w, h, f) + t(x + w / 2, y + h / 2 + 5, s, { b: true, c });
const strecke = (x1, x2, y, h = 14) => {
  let s = r(x1, y - h, x2 - x1, h, '#f3e3c2', OCKER);
  for (let x = x1 + 8; x < x2; x += (x2 - x1 - 16) / 10 - 0.001) s += pf(x, y - h + 1, x, y - 1, OCKER, 1);
  return s;
};
const achsen = (x, y, w, h, sx, sy) => pf(x, y, x + w, y, INK, 1.4) + pf(x, y, x, y - h, INK, 1.4) + t(x + w, y + 15, sx, { a: 'end', b: true }) + t(x - 7, y - h + 8, sy, { a: 'end', b: true });
const mensch = (x, y, c = INK) => k(x, y, 7, '#fff', c, 1.8) + l(x, y + 7, x, y + 34, c) + l(x, y + 34, x - 9, y + 56, c) + l(x, y + 34, x + 9, y + 56, c);

export const FORMEL_GRAFIKEN = {
  // ── Mathe ─────────────────────────────────────────────
  winkel: svg(440, 200,
    poly([[90, 160], [330, 160], [330, 40]], '#fff', INK, 2) + rechterWinkel(330, 160) + bogen(90, 160, 46, 0, 26.6) +
      t(150, 154, 'α', rot) + l(90, 160, 330, 160, BLAU, 3) + l(330, 160, 330, 40, ROT, 3) + l(90, 160, 330, 40, GRUEN, 3) +
      t(210, 180, 'Ankathete b (liegt an α)', blau) + t(338, 104, 'Gegenkathete a', { ...rot, ...li, s: 12 }) + t(190, 82, 'Hypotenuse c', { ...gruen, a: 'end' })),
  pythagoras: svg(440, 270,
    (() => {
      const e = 22, x = 180, y = 172; // rechter Winkel unten links, Katheten 3 und 4 Einheiten
      const A = [x, y - 3 * e], C = [x + 4 * e, y];
      return poly([[x, y], [x, A[1]], [x - 3 * e, A[1]], [x - 3 * e, y]], '#f6dcd9', ROT) + poly([[x, y], C, [C[0], y + 4 * e], [x, y + 4 * e]], '#dbe7f4', BLAU) +
        poly([A, C, [C[0] + 3 * e, C[1] - 4 * e], [A[0] + 3 * e, A[1] - 4 * e]], '#dcefe3', GRUEN) + poly([[x, y], A, C], '#fff', INK, 2) + rechterWinkel(x, y, 1, -1) +
        t(x - 33, y - 27, 'a²', { ...rot, s: 18 }) + t(x + 44, y + 50, 'b²', { ...blau, s: 18 }) + t(x + 77, y - 71, 'c²', { ...gruen, s: 18 }) +
        t(x + 7, y - 27, 'a', li) + t(x + 38, y - 5, 'b') + t(20, 210, 'c liegt gegenüber', { ...S, ...li }) + t(20, 225, 'dem rechten Winkel', { ...S, ...li });
    })()),
  flaechen: svg(440, 150,
    r(20, 35, 90, 60, '#dbe7f4') + t(65, 112, 'l') + t(118, 70, 'b', li) + poly([[150, 95], [240, 95], [205, 35]], '#dcefe3') + strich(205, 35, 205, 95) + t(195, 112, 'g') + t(209, 80, 'h', li) +
      poly([[265, 95], [365, 95], [345, 35], [290, 35]], '#f3e3c2') + strich(290, 35, 290, 95) + t(315, 112, 'a') + t(317, 28, 'c') + t(294, 75, 'h', li) +
      k(402, 65, 28, '#f6dcd9') + l(402, 65, 430, 65, ROT) + t(416, 59, 'r', rot) +
      t(65, 135, 'Rechteck', B) + t(195, 135, 'Dreieck', B) + t(315, 135, 'Trapez', B) + t(402, 135, 'Kreis', B)),
  kreis: svg(440, 190,
    k(90, 85, 60, '#dbe7f4') + pf2(30, 85, 150, 85, BLAU, 1.4) + t(60, 78, 'd', blau) + l(90, 85, 132, 43, ROT) + t(104, 60, 'r', rot) + punkt(90, 85) + t(90, 172, 'Kreis', B) +
      k(225, 85, 60, 'none', GRAU, 1.2) + p('M225 85 L285 85 A60 60 0 0 0 255 33 Z', INK, 1.6, '#f3e3c2') + bogen(225, 85, 22, 0, 60) + t(252, 74, 'α', rot) + t(290, 50, 'b', { ...li, b: true }) + t(225, 172, 'Ausschnitt', B) +
      k(365, 85, 60, '#dcefe3') + k(365, 85, 32, '#faf8f5') + pf2(333, 85, 397, 85, ROT, 1.4) + t(365, 79, 'd', rot) + pf2(305, 152, 425, 152, BLAU, 1.2) + t(414, 148, 'D', blau) + t(365, 172, 'Ring', B)),
  koerper: svg(440, 180,
    poly([[20, 65], [80, 65], [80, 125], [20, 125]], '#dbe7f4') + poly([[20, 65], [42, 45], [102, 45], [80, 65]], '#eef4fa') + poly([[80, 65], [102, 45], [102, 105], [80, 125]], '#c5d8ec') + t(50, 140, 'l') + t(96, 128, 'b') + t(12, 99, 'h') +
      p('M135 55 V120 A35 10 0 0 0 205 120 V55', INK, 1.5, '#dcefe3') + '<ellipse cx="170" cy="55" rx="35" ry="10" fill="#eef7f1" stroke="#1b1b1b" stroke-width="1.5"/>' + l(170, 55, 205, 55, ROT) + t(186, 50, 'r', rot) + t(212, 92, 'h', li) +
      p('M250 122 L285 42 L320 122', INK, 1.5, '#f3e3c2') + p('M250 122 A35 10 0 0 0 320 122', INK, 1.5, '#f3e3c2') + strich(285, 42, 285, 122) + strich(285, 122, 320, 122, ROT) + t(303, 117, 'r', rot) + t(281, 97, 'h', { a: 'end' }) +
      k(388, 88, 38, '#f6dcd9') + '<ellipse cx="388" cy="88" rx="38" ry="10" fill="none" stroke="#6b6660" stroke-dasharray="4 3"/>' + l(388, 88, 426, 88, ROT) + t(407, 83, 'r', rot) +
      t(58, 165, 'Quader', B) + t(170, 165, 'Zylinder', B) + t(285, 165, 'Kegel', B) + t(388, 165, 'Kugel', B)),
  steigung: svg(440, 150,
    poly([[60, 115], [360, 115], [360, 45]], '#f3e3c2') + rechterWinkel(360, 115) + bogen(60, 115, 60, 0, 13.1) + t(136, 109, 'α', rot) + mass(60, 360, 138, 'waagerechte Strecke l') + massv(378, 45, 115, 'h')),
  massstab: svg(440, 140,
    r(30, 55, 40, 22, '#dbe7f4', BLAU) + t(50, 105, 'auf dem Plan', S) + t(50, 45, '4 cm', blau) + pf(95, 66, 165, 66, MU, 1.6) + t(130, 56, '· M', { b: true }) + r(195, 25, 160, 88, '#dcefe3', GRUEN) + t(275, 74, 'in echt', B) + t(275, 130, '4 cm · 50 = 200 cm = 2 m (Maßstab 1 : 50)', S)),

  // ── Kräfte ─────────────────────────────────────────────
  gewicht: svg(440, 170,
    schraffur(110, 210, 25, true) + l(160, 25, 160, 70) + kasten(130, 70, 60, 45, 'm') + pf(160, 115, 160, 158, ROT, 2.6) + t(170, 148, 'F_G', { ...rot, ...li, s: 15 }) + t(250, 70, '1 kg zieht mit rund 10 N', { ...B, ...li }) + t(250, 90, 'genau: 9,81 N', { ...S, ...li })),
  drehmoment: svg(440, 150,
    k(90, 85, 14, HELL) + punkt(90, 85) + r(90, 79, 230, 12, '#fff') + punkt(90, 85) + pf(320, 25, 320, 77, ROT, 2.6) + t(330, 45, 'F', { ...rot, ...li, s: 15 }) + mass(90, 320, 125, 'Hebelarm l') + rechterWinkel(320, 79, -1, -1) + p('M62 62 A36 36 0 0 1 104 52', BLAU, 2) + pf(98, 50, 110, 54, BLAU, 2) + t(72, 40, 'M', { ...blau, s: 15 })),
  'kraefte-zerlegen': svg(440, 200,
    pf(70, 165, 400, 165, MU, 1) + pf(70, 165, 70, 20, MU, 1) + t(400, 182, 'x', S) + t(58, 28, 'y', S) + strich(290, 45, 290, 165) + strich(70, 45, 290, 45) +
      pf(70, 165, 290, 165, BLAU, 3) + pf(70, 165, 70, 45, GRUEN, 3) + pf(70, 165, 290, 45, ROT, 3) + bogen(70, 165, 50, 0, 28.6) + t(135, 157, 'α', rot) + t(170, 95, 'F', { ...rot, s: 16 }) + t(180, 185, 'F_x = F · cos α', blau) + t(80, 34, 'F_y = F · sin α', { ...gruen, ...li })),
  resultierende: svg(440, 200,
    strich(270, 155, 360, 60) + strich(160, 60, 360, 60) + pf(70, 155, 270, 155, BLAU, 2.8) + pf(70, 155, 160, 60, GRUEN, 2.8) + pf(70, 155, 360, 60, ROT, 3.2) + punkt(70, 155) + t(170, 175, 'F₁', { ...blau, s: 15 }) + t(98, 100, 'F₂', { ...gruen, s: 15, a: 'end' }) + t(262, 82, 'F_R', { ...rot, s: 15, a: 'end' }) + t(380, 185, 'Parallelogramm der Kräfte', { ...S, a: 'end' })),
  lager: svg(440, 180,
    [[75, 'Loslager', 'nur senkrecht'], [220, 'Festlager', 'senkrecht und waagerecht'], [365, 'Einspannung', 'dazu ein Moment']].map(([x, a, b]) => t(x, 148, a, B) + t(x, 165, b, S)).join('') +
      l(35, 60, 115, 60, INK, 4) + lager(75, 60, true) + pf(75, 128, 75, 92, ROT, 2.4) + t(85, 118, 'F_y', { ...rot, ...li }) + l(180, 60, 260, 60, INK, 4) + lager(220, 60) + pf(220, 128, 220, 92, ROT, 2.4) + t(230, 118, 'F_y', { ...rot, ...li }) + pf(165, 72, 200, 72, BLAU, 2.4) + t(172, 90, 'F_x', blau) +
      l(330, 25, 330, 105, INK, 2.4) + [30, 42, 54, 66, 78, 90, 102].map((y) => l(330, y - 6, 322, y, GRAU, 1)).join('') + l(330, 60, 410, 60, INK, 5) + pf(345, 105, 345, 66, ROT, 2.4) + t(353, 95, 'F_y', { ...rot, ...li }) + pf(288, 60, 318, 60, BLAU, 2.4) + t(300, 50, 'F_x', blau) + p('M382 42 A18 18 0 1 1 382 78', GRUEN, 2) + t(412, 45, 'M', gruen)),
  gleichgewicht: svg(440, 150,
    p('M25 50 Q75 125 125 50', INK, 2) + k(75, 72, 14, OCKER) + pf(48, 52, 62, 64, ROT) + pf(102, 52, 88, 64, ROT) + p('M170 95 Q220 25 270 95', INK, 2) + k(220, 45, 14, OCKER) + pf(203, 55, 186, 70, ROT) + pf(237, 55, 254, 70, ROT) + l(315, 87, 415, 87, INK, 2) + k(365, 72, 14, OCKER) + pf(347, 72, 325, 72, ROT) + pf(383, 72, 405, 72, ROT) +
      [[75, 'stabil', 'rollt zurück'], [220, 'labil', 'rollt weg'], [365, 'indifferent', 'bleibt überall liegen']].map(([x, a, b]) => t(x, 122, a, B) + t(x, 138, b, S)).join('')),
  auflager: svg(440, 180,
    l(60, 80, 380, 80, INK, 5) + lager(60, 82) + lager(380, 82, true) + pf(160, 22, 160, 76, ROT, 2.8) + t(170, 38, 'F', { ...rot, ...li, s: 15 }) + pf(35, 128, 35, 88, BLAU, 2.4) + t(35, 145, 'F_A', blau) + pf(405, 128, 405, 88, BLAU, 2.4) + t(405, 145, 'F_B', blau) + mass(60, 160, 132, 'a') + mass(160, 380, 132, 'b') + mass(60, 380, 165, 'l') + t(65, 66, 'A', B) + t(375, 66, 'B', B)),
  'auflager-mehrere': svg(440, 200,
    l(60, 85, 380, 85, INK, 5) + lager(60, 87) + lager(380, 87, true) + strecke(60, 380, 82, 12) + pf(140, 20, 140, 68, ROT, 2.6) + t(150, 36, 'F₁', { ...rot, ...li }) + pf(290, 20, 290, 68, ROT, 2.6) + t(300, 36, 'F₂', { ...rot, ...li }) + t(215, 60, 'Eigengewicht q', { c: OCKER, b: true }) + pf(35, 130, 35, 92, BLAU, 2.4) + t(35, 147, 'F_A', blau) + pf(405, 130, 405, 92, BLAU, 2.4) + t(405, 147, 'F_B', blau) + mass(60, 140, 135, 'a₁') + mass(60, 290, 160, 'a₂') + mass(60, 380, 185, 'l')),
  streckenlast: svg(440, 170,
    l(50, 75, 390, 75, INK, 5) + lager(50, 77) + lager(390, 77, true) + strecke(50, 390, 72, 20) + t(100, 42, 'q in N/m', { c: OCKER, b: true }) + pf(220, 8, 220, 50, ROT, 2.8) + t(230, 25, 'F = q · l, rechnet in der Mitte', { ...rot, ...li }) + mass(50, 220, 130, 'l / 2') + mass(50, 390, 157, 'l')),
  schwerpunkt: svg(440, 180,
    r(40, 40, 130, 80, '#dbe7f4') + strich(40, 40, 170, 120) + strich(40, 120, 170, 40) + punkt(105, 80) + t(112, 72, 'S', { ...rot, ...li }) + massv(185, 80, 120, 'h / 2') + poly([[260, 120], [390, 120], [310, 30]], '#dcefe3') + strich(310, 30, 325, 120) + strich(260, 120, 350, 75) + strich(390, 120, 285, 75) + punkt(320, 90) + t(326, 84, 'S', { ...rot, ...li }) + massv(402, 90, 120, 'h / 3') + t(105, 150, 'Rechteck', B) + t(325, 150, 'Dreieck', B) + t(220, 170, 'Aufgehängt pendelt der Schwerpunkt genau unter den Anschlagpunkt.', S)),
  kippen: svg(440, 220,
    schraffur(90, 370, 180) + r(170, 40, 24, 140, '#fff') + r(140, 172, 84, 8, INK) + r(150, 28, 64, 26, OCKER) + pf(100, 41, 148, 41, BLAU, 2.8) + t(98, 32, 'F_H (Wind)', { ...blau, a: 'middle' }) + pf(182, 95, 182, 150, ROT, 2.8) + t(200, 135, 'F_G', { ...rot, ...li, s: 15 }) + k(224, 180, 5, ROT, ROT) + t(232, 172, 'Kippkante', { ...rot, ...li, s: 11 }) + mass(182, 224, 210, 'b') + strich(214, 41, 330, 41) + massv(330, 41, 180, 'h')),

  // ── Festigkeit, Anschlagen ─────────────────────────────
  zugspannung: svg(440, 140,
    r(110, 50, 200, 36, '#dbe7f4') + '<ellipse cx="310" cy="68" rx="9" ry="18" fill="#f6dcd9" stroke="#1b1b1b" stroke-width="1.5"/><path d="M110 50 a9 18 0 0 0 0 36" fill="#dbe7f4" stroke="#1b1b1b" stroke-width="1.5"/>' + pf(98, 68, 40, 68, ROT, 2.8) + pf(322, 68, 395, 68, ROT, 2.8) + t(60, 58, 'F', { ...rot, s: 15 }) + t(375, 58, 'F', { ...rot, s: 15 }) + l(310, 72, 335, 108, MU, 1) + t(340, 118, 'Querschnitt A', { ...li, b: true })),
  biegetraeger: svg(440, 300,
    [[55, 'F mittig', 'F · l / 4'], [150, 'q verteilt', 'F · l / 8'], [245, 'F außermittig', 'F · a · b / l']].map(([y, a, m], i) => {
      const x0 = 40, x1 = 270, xm = 155, xa = 105;
      const kopf = i === 1 ? strecke(x0, x1, y - 3, 13) : pf(i ? xa : xm, y - 38, i ? xa : xm, y - 4, ROT, 2.6);
      const form = i === 0 ? poly([[x0, y + 24], [xm, y + 24 + 26], [x1, y + 24]], '#dbe7f4', BLAU) : i === 1 ? p(`M${x0} ${y + 24} Q${xm} ${y + 24 + 26} ${x1} ${y + 24} Z`, BLAU, 1.5, '#dbe7f4') : poly([[x0, y + 24], [xa, y + 24 + 20], [x1, y + 24]], '#dbe7f4', BLAU);
      return l(x0, y, x1, y, INK, 5) + lager(x0, y + 2) + lager(x1, y + 2, true) + form + kopf + (i === 2 ? t((x0 + xa) / 2, y - 8, 'a', B) + t((xa + x1) / 2, y - 8, 'b', B) : '') + t(310, y + 2, a, { ...B, ...li }) + t(310, y + 22, 'M_max = ' + m, { ...blau, ...li });
    }).join('')),
  durchlauftraeger: svg(440, 170,
    l(40, 70, 400, 70, INK, 5) + strecke(40, 400, 67, 16) + lager(40, 72) + lager(220, 72, true) + lager(400, 72, true) + pf(40, 135, 40, 100, BLAU, 2) + pf(220, 145, 220, 100, ROT, 3.4) + pf(400, 135, 400, 100, BLAU, 2) + t(60, 150, 'A = 0,375 · q · l', { ...blau, a: 'middle', s: 11 }) + t(220, 160, 'B = 1,25 · q · l', rot) + t(380, 150, 'C = 0,375 · q · l', { ...blau, s: 11 }) + t(130, 40, 'Feld l', { b: true }) + t(310, 40, 'Feld l', { b: true })),
  knickfaelle: svg(440, 230,
    [['l_K = 2 · l', 'unten fest, oben frei', (x) => p(`M${x} 160 Q${x} 95 ${x + 26} 45`, BLAU, 3)], ['l_K = l', 'beide gelenkig', (x) => p(`M${x} 160 Q${x + 34} 102 ${x} 45`, BLAU, 3) + k(x, 160, 4, '#fff') + k(x, 45, 4, '#fff')], ['l_K = 0,7 · l', 'fest und gelenkig', (x) => p(`M${x} 160 C${x} 130 ${x + 30} 100 ${x} 45`, BLAU, 3) + k(x, 45, 4, '#fff')], ['l_K = 0,5 · l', 'beide fest', (x) => p(`M${x} 160 C${x} 125 ${x + 24} 130 ${x + 18} 102 C${x + 24} 75 ${x} 80 ${x} 45`, BLAU, 3)]].map(([a, b, f], i) => {
      const x = 55 + i * 110;
      return strich(x, 45, x, 160) + schraffur(x - 24, x + 24, 160) + (i === 3 ? schraffur(x - 24, x + 24, 45, true) : i ? l(x - 14, 41, x + 14, 41, GRAU, 1.4) : '') + pf(x + (i ? 0 : 26), 10, x + (i ? 0 : 26), 34, ROT, 2.4) + f(x) + t(x, 192, a, B) + t(x, 210, b, { s: 10, c: MU });
    }).join('')),
  anschlagarten: svg(440, 220,
    [['direkt', '1,0'], ['geschnürt', '0,8'], ['umgelegt', '2,0'], ['umgelegt, β ≤ 45°', '1,4'], ['umgelegt, β ≤ 60°', '1,0']].map(([a, f], i) => {
      const x = 44 + i * 88;
      const w = i === 3 ? 26 : i === 4 ? 32 : 15;
      const y = i === 4 ? 78 : i === 3 ? 70 : 100;
      const oben = i === 3 ? 44 : i === 4 ? 60 : 25;
      const seil = i === 0 ? l(x, 25, x, 98, BLAU, 3) + k(x, 102, 5, '#fff') : i === 1 ? l(x, 25, x, 92, BLAU, 3) + k(x, 118, 19, 'none', BLAU, 3) + k(x, 97, 4, '#fff', BLAU, 2) : i === 2 ? p(`M${x - 5} 25 L${x - 17} 118 A17 17 0 0 0 ${x + 17} 118 L${x + 5} 25`, BLAU, 3) : p(`M${x} ${oben} L${x - w - 2} ${y + 26} V${y + 62} H${x + w + 2} V${y + 26} L${x} ${oben}`, BLAU, 3);
      const last = i === 0 ? r(x - 18, 108, 36, 28, OCKER) : i < 3 ? k(x, 118, 15, OCKER) : r(x - w, y + 28, 2 * w, 32, OCKER);
      return k(x, oben - 5, 5, '#fff', INK, 2) + last + seil + (i > 2 ? strich(x, oben, x, y + 24) + t(x + 6, y + 18, 'β', { ...rot, ...li, s: 11 }) : '') + t(x, 172, f, { ...blau, s: 18 }) + t(x, 190, i > 2 ? 'umgelegt' : a, { b: true, s: 11 }) + (i > 2 ? t(x, 204, i === 3 ? 'β bis 45°' : 'β bis 60°', S) : '');
    }).join('')),
  umlenkrolle: svg(440, 210,
    schraffur(150, 290, 22, true) + l(220, 22, 220, 62) + k(220, 80, 22, '#fff', INK, 2) + punkt(220, 80) + pf(199, 88, 140, 175, BLAU, 2.6) + pf(241, 88, 300, 175, BLAU, 2.6) + t(130, 165, 'F', { ...blau, s: 15 }) + t(312, 165, 'F', { ...blau, s: 15 }) + bogen(220, 58, 78, 236, 304, MU) + t(220, 130, 'φ', B) + pf(220, 142, 220, 198, ROT, 3) + t(230, 190, 'F_R', { ...rot, ...li, s: 15 }) + t(300, 60, 'Stränge parallel (φ = 0°):', { ...S, ...li, s: 10 }) + t(300, 76, 'F_R = 2 · F', { ...rot, ...li })),

  // ── Bewegung, Arbeit ───────────────────────────────────
  bewegung: svg(440, 170,
    achsen(45, 125, 150, 95, 't', 'v') + r(45, 70, 120, 55, '#dbe7f4', '#dbe7f4') + l(45, 70, 165, 70, BLAU, 3) + t(105, 102, 'Fläche = s', blau) + t(110, 155, 'gleichförmig', B) + achsen(265, 125, 150, 95, 't', 'v') + poly([[265, 125], [385, 125], [385, 50]], '#f6dcd9', '#f6dcd9') + l(265, 125, 385, 50, ROT, 3) + t(350, 112, 'Fläche = s', rot) + t(330, 155, 'gleichmäßig beschleunigt', B)),
  bremsen: svg(440, 150,
    achsen(45, 110, 370, 85, 'Weg s', 'v') + p('M45 45 H170 Q340 48 370 110', BLAU, 3) + strich(170, 30, 170, 110) + mass(45, 170, 138, 'Reaktionsweg') + mass(170, 370, 138, 'Bremsweg') + t(108, 80, 'v bleibt gleich', S) + t(235, 88, 'v sinkt auf 0', S)),
  'freier-fall': svg(440, 180,
    schraffur(110, 290, 155) + kasten(180, 25, 34, 26, 'm') + strich(197, 51, 197, 120) + r(180, 126, 34, 26, 'none', OCKER, ' stroke-dasharray="4 3"') + pf(197, 95, 197, 122, ROT, 2.8) + t(207, 112, 'v', { ...rot, ...li, s: 15 }) + massv(150, 51, 153, 'h', true) + t(270, 60, 'Die Masse spielt', { ...S, ...li }) + t(270, 76, 'ohne Luftwiderstand', { ...S, ...li }) + t(270, 92, 'keine Rolle.', { ...S, ...li })),
  reibung: svg(440, 180,
    schraffur(60, 380, 120) + kasten(160, 66, 100, 54, '') + pf(260, 85, 350, 85, BLAU, 2.8) + t(345, 75, 'Zugkraft F', blau) + pf(210, 95, 210, 162, ROT, 2.8) + t(220, 155, 'F_G', { ...rot, ...li }) + pf(196, 116, 196, 42, GRUEN, 2.8) + t(188, 50, 'F_N', { ...gruen, a: 'end' }) + pf(160, 114, 75, 114, OCKER, 2.8) + t(85, 104, 'F_R (Reibung)', { b: true, c: '#8a5f10' })),
  'schiefe-ebene': svg(440, 210,
    (() => {
      const a = Math.atan2(110, 280), c = Math.cos(a), s = Math.sin(a);
      const x = 230, y = 108; // Schwerpunkt der Last
      const G = 80;
      const h = [x - G * s * c, y + G * s * s], n = [x + G * c * s, y + G * c * c];
      return poly([[60, 185], [340, 185], [340, 75]], '#fff') + `<g transform="rotate(${((-a * 180) / Math.PI).toFixed(1)} ${x} ${y})">${r(x - 30, y - 11, 60, 22, OCKER)}</g>` + bogen(60, 185, 60, 0, 21.4) + t(132, 178, 'α', rot) + strich(h[0], h[1], x, y + G) + strich(n[0], n[1], x, y + G) + pf(x, y, x, y + G, ROT, 2.8) + pf(x, y, h[0], h[1], BLAU, 2.8) + pf(x, y, n[0], n[1], GRUEN, 2.8) + t(x - 8, y + G + 12, 'F_G', { ...rot, a: 'end' }) + t(180, 108, 'F_H (Hangabtrieb)', { ...blau, a: 'end' }) + t(n[0] + 8, n[1] - 4, 'F_N', { ...gruen, ...li }) + massv(358, 75, 185, 'h');
    })()),
  trommel: svg(440, 170,
    k(150, 85, 55, HELL, INK, 2) + punkt(150, 85) + pf2(95, 85, 205, 85, BLAU, 1.4) + t(125, 79, 'd', blau) + pf(205, 85, 205, 158, ROT, 2.8) + t(215, 145, 'v (Umfang)', { ...rot, ...li }) + p('M118 22 A72 72 0 0 1 182 22', GRUEN, 2) + pf(178, 20, 188, 25, GRUEN, 2) + t(150, 12, 'n Umdrehungen', gruen) + t(290, 70, '1 Umdrehung = ein Umfang', { b: true, ...li, s: 11 }) + t(290, 88, 'Weg = π · d', { ...S, ...li })),
  energie: svg(440, 170,
    schraffur(30, 190, 130) + kasten(90, 35, 40, 30, 'm') + strich(110, 65, 110, 130) + massv(150, 65, 130, 'h') + t(110, 160, 'Lageenergie', B) + schraffur(250, 410, 130) + r(280, 95, 70, 24, OCKER) + k(297, 122, 7, '#fff') + k(333, 122, 7, '#fff') + t(315, 112, 'm', { b: true, c: '#fff' }) + pf(352, 105, 400, 105, ROT, 2.8) + t(378, 95, 'v', { ...rot, s: 15 }) + t(330, 160, 'Bewegungsenergie', B)),
  hubleistung: svg(440, 180,
    schraffur(120, 240, 22, true) + rr(150, 22, 60, 38, BLAU, BLAU) + t(180, 46, 'Motor', { b: true, c: '#fff' }) + l(180, 60, 180, 110) + kasten(150, 110, 60, 40, 'Last') + pf(130, 145, 130, 95, GRUEN, 2.8) + t(120, 120, 'v', { ...gruen, a: 'end', s: 15 }) + pf(180, 150, 180, 176, ROT, 2.6) + t(190, 172, 'F_G', { ...rot, ...li }) + pf(290, 41, 215, 41, OCKER, 2.4) + t(298, 38, 'P_zu', { ...li, b: true }) + t(298, 54, 'elektrisch aufgenommen', { ...S, ...li, s: 10 })),
  wirkungsgrad: svg(440, 170,
    p('M40 40 H290 V28 L350 70 L290 112 V100 H240 Q225 100 225 118 V130 H237 L207 158 L177 130 H189 V118 Q189 100 175 100 H40 Z', INK, 1.5, '#f3e3c2') + t(110, 76, 'P_zu (aufgenommen)', B) + t(385, 75, 'P_ab', { ...gruen, s: 15 }) + t(245, 145, 'P_V (Verlust, meist Wärme)', { ...rot, ...li })),
  rollen: svg(440, 250,
    schraffur(20, 420, 20, true) +
      k(75, 60, 20, '#fff', INK, 2) + l(75, 20, 75, 60) + l(55, 60, 55, 150) + pf(95, 60, 95, 130, ROT, 2.4) + t(102, 125, 'F', { ...rot, ...li }) + kasten(38, 150, 34, 28, 'F_G') +
      l(200, 20, 200, 125) + k(220, 125, 20, '#fff', INK, 2) + pf(240, 125, 240, 55, ROT, 2.4) + t(248, 65, 'F', { ...rot, ...li }) + l(220, 125, 220, 160) + kasten(203, 160, 34, 28, 'F_G') +
      l(350, 20, 350, 55) + k(338, 60, 13, '#fff', INK, 2) + k(368, 60, 13, '#fff', INK, 2) + l(330, 45, 376, 45, INK, 3) + k(338, 135, 13, '#fff', INK, 2) + k(368, 135, 13, '#fff', INK, 2) + l(330, 150, 376, 150, INK, 3) + [325, 351, 355, 381].map((x) => l(x, 60, x, 135, BLAU, 2)).join('') + p('M381 60 Q392 38 403 60', BLAU, 2) + pf(403, 60, 403, 125, ROT, 2.4) + t(410, 118, 'F', { ...rot, ...li }) + l(353, 150, 353, 160) + kasten(336, 160, 34, 28, 'F_G') +
      t(75, 212, 'feste Rolle', B) + t(75, 230, 'F = F_G', S) + t(220, 212, 'lose Rolle', B) + t(220, 230, 'F = F_G / 2', S) + t(358, 212, 'Flaschenzug', B) + t(358, 230, 'n tragende Stränge, hier 4', S)),
  uebersetzung: svg(440, 170,
    l(110, 55, 300, 25, OCKER, 2.4) + l(110, 105, 300, 135, OCKER, 2.4) + k(110, 80, 25, HELL, INK, 2) + k(300, 80, 55, HELL, INK, 2) + punkt(110, 80) + punkt(300, 80) + t(110, 72, 'd₁', blau) + t(300, 70, 'd₂', blau) + t(110, 100, 'n₁', rot) + t(300, 100, 'n₂', rot) + t(110, 135, 'Antrieb', B) + t(300, 155, 'Abtrieb', B) + t(120, 158, 'gleiche Geschwindigkeit am Riemen', { s: 10, c: MU })),
  treppe: svg(440, 170,
    p('M60 150 V110 H140 V70 H220 V30 H300', INK, 3) + massv(320, 30, 70, 's') + l(222, 70, 325, 70, GRAU, 1) + mass(140, 220, 100, 'a') + t(330, 110, 'Schrittlänge rund 63 cm', { b: true, a: 'middle', s: 11 }) + t(330, 126, 'zwei Steigungen, ein Auftritt', S)),
  laengenausdehnung: svg(440, 150,
    r(40, 25, 260, 22, '#dbe7f4', BLAU) + t(170, 41, 'kalt', { b: true }) + r(40, 70, 260, 22, '#f6dcd9', ROT) + r(300, 70, 40, 22, ROT, ROT) + t(170, 86, 'warm', { b: true }) + mass(40, 300, 125, 'l₁') + mass(300, 340, 125, 'Δl') + strich(300, 25, 300, 120)),

  // ── Elektrotechnik ─────────────────────────────────────
  stromkreis: svg(440, 190,
    p('M80 45 H350 V145 H80 Z', INK, 2) + batt(80, 95) + t(56, 88, '+', rot) + t(56, 112, '−', blau) + kreisText(190, 45, 'A') + k(350, 95, 16, '#fff') + l(339, 84, 361, 106) + l(361, 84, 339, 106) + p('M350 62 H290 V128 H350', MU, 1.6) + punkt(350, 62) + punkt(350, 128) + kreisText(290, 95, 'V') + pf(105, 34, 150, 34, ROT, 2) + t(127, 26, 'I', rot) + t(190, 82, 'Strommesser', S) + t(190, 96, 'in Reihe', S) + t(268, 120, 'Spannungsmesser', { ...S, a: 'end' }) + t(268, 134, 'parallel', { ...S, a: 'end' }) + t(374, 99, 'R', { b: true, ...li }) + t(220, 178, 'Technische Stromrichtung: außen von Plus nach Minus', S)),
  leiterwiderstand: svg(440, 150,
    p('M70 40 H330 a8 18 0 0 1 0 36 H70 a8 18 0 0 1 0 -36', INK, 1.5, '#e8b98a') + '<ellipse cx="330" cy="58" rx="8" ry="18" fill="#f3d9bd" stroke="#1b1b1b" stroke-width="1.5"/>' + pf(180, 58, 235, 58, ROT, 2.4) + t(170, 63, 'I', { ...rot, a: 'end' }) + l(332, 62, 368, 84, MU, 1) + t(380, 98, 'A in mm²', { b: true }) + mass(66, 330, 105, 'l in m') + t(200, 138, 'lang und dünn = großer Widerstand · kurz und dick = kleiner Widerstand', S)),
  'knoten-masche': svg(440, 200,
    pf(40, 90, 96, 90, BLAU, 2.4) + pf(104, 90, 158, 45, ROT, 2.4) + pf(104, 90, 160, 90, ROT, 2.4) + pf(104, 90, 158, 135, ROT, 2.4) + k(100, 90, 5, INK) + t(60, 80, 'I', blau) + t(168, 44, 'I₁', { ...rot, ...li }) + t(168, 95, 'I₂', { ...rot, ...li }) + t(168, 144, 'I₃', { ...rot, ...li }) + t(100, 180, 'Knoten: rein = raus', B) +
      p('M250 40 H400 V140 H250 Z', INK, 2) + batt(250, 90) + t(230, 94, 'U', blau) + wh(325, 40, 'U₁') + wv(400, 90, 'U₂') + p('M300 85 A24 20 0 1 1 312 108', MU, 1.4) + pf(316, 109, 308, 107, MU, 1.4) + t(325, 180, 'Masche: U = U₁ + U₂', B)),
  spannungsteiler: svg(440, 220,
    [[50, 'unbelastet'], [255, 'belastet']].map(([x, s], i) =>
      l(x, 30, x + 60, 30) + l(x + 60, 30, x + 60, 180) + l(x, 180, x + 60 + (i ? 65 : 50), 180) + l(x + 60, 105, x + 60 + (i ? 65 : 50), 105) + klemme(x, 30) + klemme(x, 180) + pf(x, 40, x, 170, BLAU, 1.6) + t(x - 8, 110, 'U', { ...blau, a: 'end' }) + wv(x + 60, 67, 'R₁') + wv(x + 60, 143, 'R₂', { links: true }) + punkt(x + 60, 105) + (i ? l(x + 125, 105, x + 125, 180) + wv(x + 125, 143, 'R_L') + pf(x + 88, 112, x + 88, 174, ROT, 1.6) + t(x + 93, 147, 'U₂', { ...rot, ...li, s: 11 }) : klemme(x + 110, 105) + klemme(x + 110, 180) + pf(x + 110, 114, x + 110, 171, ROT, 1.6) + t(x + 118, 147, 'U₂', { ...rot, ...li })) + t(x + 60, 208, s, B)).join('')),
  innenwiderstand: svg(440, 180,
    r(40, 25, 110, 130, '#f3efe8', GRAU, ' stroke-dasharray="5 4"') + t(95, 172, 'echte Quelle', B) + p('M80 40 V140 H330 V40 H80', INK, 2) + batt(80, 112) + t(98, 117, 'U₀', { ...li, b: true }) + wv(80, 72, 'R_i') + wv(330, 90, 'R_L') + pf(200, 50, 200, 130, ROT, 1.8) + t(208, 94, 'U (Klemmen)', { ...rot, ...li }) + pf(240, 30, 290, 30, BLAU, 2) + t(265, 22, 'I', blau)),
  vorwiderstand: svg(440, 160,
    p('M80 40 H340 V130 H80 Z', INK, 2) + batt(80, 85) + t(56, 90, 'U', blau) + wh(200, 40, 'R_V') + poly([[326, 74], [354, 74], [340, 98]], '#f6dcd9') + l(326, 98, 354, 98, INK, 2.2) + pf(362, 80, 378, 68, OCKER) + pf(364, 92, 380, 80, OCKER) + t(312, 90, 'LED', { a: 'end', b: true }) + t(390, 105, 'U_F', rot) + pf(110, 30, 150, 30, ROT, 2) + t(130, 22, 'I', rot) + t(200, 68, 'nimmt U − U_F auf', S)),
  batterien: svg(440, 200,
    p('M50 35 V145 H140 V35', INK, 2) + klemme(50, 35) + klemme(140, 35) + `<g transform="rotate(90 72 145)">${batt(72, 145)}</g><g transform="rotate(90 118 145)">${batt(118, 145)}</g>` + pf2(60, 35, 130, 35, BLAU, 1.6) + t(95, 27, '2 · 12 V = 24 V', blau) + t(95, 175, 'Reihe', B) + t(95, 190, 'Spannung addiert sich', S) +
      p('M370 45 H270 V145 H370 M330 45 V145', INK, 2) + klemme(370, 45) + klemme(370, 145) + batt(270, 95) + batt(330, 95) + pf2(370, 55, 370, 135, BLAU, 1.6) + t(378, 99, '12 V', { ...blau, ...li }) + t(320, 175, 'Parallel', B) + t(320, 190, 'Kapazität (Ah) addiert sich', S)),
  kondensator: svg(440, 210,
    achsen(60, 165, 350, 140, 't', 'U_C') + strich(60, 50, 390, 50) + t(50, 60, '100 %', { ...S, a: 'end', s: 10 }) + p(kurve((x) => 165 - 115 * (1 - Math.exp(-(x - 60) / 60)), 60, 380), BLAU, 2.8) + p(kurve((x) => 165 - 115 * Math.exp(-(x - 60) / 60), 60, 380), ROT, 2.8) + strich(120, 92, 120, 165) + strich(60, 92.3, 120, 92.3) + punkt(120, 92.3) + t(52, 97, '63 %', { ...S, a: 'end', s: 10 }) + t(120, 181, 'τ', B) + strich(360, 45, 360, 165) + t(360, 181, '5 τ', B) + t(200, 45, 'laden', { ...blau }) + t(230, 140, 'entladen', rot) + t(210, 200, 'Nach 5 τ ist der Kondensator praktisch voll oder leer.', S)),
  trafo: svg(440, 190,
    r(160, 35, 120, 115, HELL) + r(188, 63, 64, 59, '#faf8f5') + spule(160, 62, 4, -1, 15).replaceAll(INK, ROT) + spule(280, 62, 4, 1, 15).replaceAll(INK, BLAU) + l(80, 62, 160, 62) + l(80, 122, 160, 122) + l(280, 62, 360, 62) + l(280, 122, 360, 122) + klemme(80, 62) + klemme(80, 122) + klemme(360, 62) + klemme(360, 122) + pf(80, 70, 80, 114, ROT) + pf(360, 70, 360, 114, BLAU) + t(70, 97, 'U₁', { ...rot, a: 'end' }) + t(370, 97, 'U₂', { ...blau, ...li }) + pf(95, 52, 125, 52, ROT) + t(110, 44, 'I₁', rot) + pf(315, 52, 345, 52, BLAU) + t(330, 44, 'I₂', blau) + t(142, 97, 'N₁', { ...rot, a: 'end' }) + t(298, 97, 'N₂', { ...blau, ...li }) + t(120, 172, 'Primär (Eingang)', B) + t(320, 172, 'Sekundär (Ausgang)', B)),
  blindwiderstand: svg(440, 210,
    achsen(60, 165, 350, 140, 'f', 'X') + l(60, 165, 340, 45, BLAU, 2.8) + p(kurve((x) => 165 - 7200 / (x - 60), 113, 385), ROT, 2.8) + strich(189.6, 109.4, 189.6, 165) + punkt(189.6, 109.4) + t(190, 181, 'f₀', B) + t(330, 38, 'Spule X_L', { ...blau }) + t(128, 40, 'Kondensator X_C', { ...rot, ...li }) + t(225, 200, 'Bei der Resonanzfrequenz f₀ sind beide gleich groß.', S)),
  filter: svg(440, 250,
    [[25, 'RC-Tiefpass', 'lässt Bässe durch'], [240, 'RC-Hochpass', 'lässt Höhen durch']].map(([x, a, b], i) =>
      l(x, 40, x + 150, 40) + l(x, 95, x + 150, 95) + [[x, 40], [x, 95], [x + 150, 40], [x + 150, 95]].map((q) => klemme(...q)).join('') + l(x + 105, 40, x + 105, 95) + punkt(x + 105, 40) + punkt(x + 105, 95) + (i ? `<g transform="rotate(90 ${x + 50} 40)">${kv(x + 50, 40)}</g>` + t(x + 50, 22, 'C', { b: true }) + r(x + 97, 50, 16, 35, '#fff') + t(x + 119, 72, 'R', { ...li, b: true }) : wh(x + 50, 40, 'R') + kv(x + 105, 67) + t(x + 123, 72, 'C', { ...li, b: true })) + t(x + 4, 72, 'U₀', li) +
        achsen(x + 20, 195, 150, 72, 'f', '') + strich(x + 20, 148, x + 160, 148) + t(x + 14, 152, '−3 dB', { ...S, a: 'end', s: 9 }) + p(kurve((v) => { const q = Math.pow(10, (v - x - 90) / 32); return 195 - 60 * (i ? q : 1) / Math.sqrt(1 + q * q) - 5; }, x + 22, x + 160), i ? ROT : BLAU, 2.8) + strich(x + 90, 125, x + 90, 195) + t(x + 90, 210, 'f_c', B) + t(x + 95, 230, a, B) + t(x + 95, 244, b, S)).join('')),
  'stern-dreieck': svg(440, 260,
    [['L1', 40], ['L2', 125], ['L3', 210]].map(([s, y]) => klemme(20, y) + t(20, y - 9, s, { b: true }) + klemme(250, y) + t(250, y - 9, s, { b: true })).join('') +
      l(20, 40, 110, 40) + l(110, 40, 110, 125) + l(20, 210, 110, 210) + l(110, 210, 110, 125) + l(20, 125, 110, 125) + punkt(110, 125) + r(102, 60, 16, 40, '#fff') + r(102, 150, 16, 40, '#fff') + r(48, 117, 40, 16, '#fff') + l(110, 125, 165, 125, BLAU) + t(170, 129, 'N', { ...blau, ...li }) + pf2(130, 58, 130, 104, ROT, 1.5) + t(136, 80, 'U_Str', { ...rot, ...li }) + t(136, 95, '230 V', { ...rot, ...li, s: 11 }) + t(110, 240, 'Stern (Y)', B) +
      l(250, 40, 350, 40) + l(250, 125, 300, 125) + l(250, 210, 350, 210) + p('M350 40 L300 125 L350 210 Z', INK, 2) + r(342, 105, 16, 40, '#fff') + `<g transform="rotate(30 325 82.5)">${r(317, 64, 16, 37, '#fff')}</g><g transform="rotate(-30 325 167.5)">${r(317, 149, 16, 37, '#fff')}</g>` + pf2(372, 48, 372, 202, ROT, 1.5) + t(379, 122, 'U_Str', { ...rot, ...li }) + t(379, 137, '400 V', { ...rot, ...li, s: 11 }) + t(320, 240, 'Dreieck (Δ)', B)),
  neutralleiterstrom: svg(440, 240,
    (() => {
      // Beispiel 16 A, 10 A, 6 A: Zeiger aneinandergehängt
      const f = 6.5, q = (w, a) => [w * f * Math.sin((a * Math.PI) / 180), -w * f * Math.cos((a * Math.PI) / 180)];
      const a = q(16, 0), b = q(10, 120), c = q(6, 240), x = 270, y = 170;
      const P1 = [x + a[0], y + a[1]], P2 = [P1[0] + b[0], P1[1] + b[1]], P3 = [P2[0] + c[0], P2[1] + c[1]];
      return [[a, 'I₁', BRAUN], [b, 'I₂', INK], [c, 'I₃', GRAU]].map(([v, s, col]) => pf(110, 130, 110 + v[0], 130 + v[1], col, 2.8) + t(110 + v[0] * 1.16 + (v[0] ? 0 : 12), 130 + v[1] * 1.16 + 6, s, { b: true, c: col })).join('') + bogen(110, 130, 24, 90, -30, MU) + t(148, 118, '120°', S) +
        pf(x, y, ...P1, BRAUN, 2.6) + pf(...P1, ...P2, INK, 2.6) + pf(...P2, ...P3, GRAU, 2.6) + pf(x, y, ...P3, BLAU, 3.4) + t(x + 32, 130, 'I_N', { ...blau, ...li, s: 15 }) + t(110, 215, 'drei Ströme, je 120° versetzt', { b: true, s: 11 }) + t(300, 215, 'aneinandergelegt bleibt I_N', { b: true, s: 11 });
    })()),
  kompensation: svg(440, 200,
    poly([[60, 160], [320, 160], [320, 30]], '#fff', '#fff') + l(60, 160, 320, 160, GRUEN, 3) + l(60, 160, 320, 30, GRAU, 2.4) + l(60, 160, 320, 110, BLAU, 3) + l(320, 160, 320, 110, ROT, 3) + pf(332, 30, 332, 108, OCKER, 2.6) + t(342, 74, 'Q_C (Kondensator)', { ...li, b: true, s: 11 }) + t(330, 140, 'Q₂', { ...rot, ...li }) + t(180, 88, 'S₁ vorher', { a: 'end', c: MU, b: true }) + t(240, 118, 'S₂', blau) + t(190, 180, 'P bleibt gleich', gruen) + bogen(60, 160, 100, 0, 10.9) + t(172, 155, 'φ₂', rot)),
  'spannungsfall-arten': svg(440, 230,
    [['Gleichstrom', '2 · l · I', 2], ['Wechselstrom', '2 · l · I · cos φ', 2], ['Drehstrom', '√3 · l · I · cos φ', 3]].map(([a, f, n], i) => {
      const y = 25 + i * 68;
      const adern = n === 3 ? [[y + 6, BRAUN], [y + 18, INK], [y + 30, GRAU]] : [[y + 9, i ? BRAUN : ROT], [y + 27, BLAU]];
      return rr(20, y, 55, 36, '#fff') + t(47, y + 23, ['DC', '230 V', '400 V'][i], { b: true }) + adern.map(([q, c]) => l(75, q, 230, q, c, 2.6)).join('') + rr(230, y, 50, 36, HELL) + t(255, y + 23, 'Last', { b: true }) + t(295, y + 14, a, { ...B, ...li }) + t(295, y + 32, f, { ...blau, ...li });
    }).join('') + mass(75, 230, 222, 'einfache Länge l') + t(295, 220, 'alles geteilt durch κ · A', { ...S, ...li })),
  netzsysteme: svg(440, 390,
    [['TN-S', 'N und PE getrennt', 0, 0], ['TN-C', 'N und PE gemeinsam (PEN)', 1, 0], ['TT', 'Körper eigen geerdet', 0, 1], ['IT', 'Sternpunkt isoliert', 1, 1]].map(([n, b, sx, sy]) => {
      const x = 12 + sx * 214, y = 8 + sy * 192, pe = GRUEN;
      const yl = [22, 34, 46].map((q) => y + q), yn = y + 60, ype = y + 78, gx = x + 128;
      let s = r(x, y, 202, 182, '#fff', '#d8d2c8') + rr(x + 8, y + 14, 34, 54, HELL) + [90, 210, 330].map((g) => l(x + 25, y + 41, x + 25 + 11 * Math.cos((g * Math.PI) / 180), y + 41 - 11 * Math.sin((g * Math.PI) / 180))).join('') + yl.map((q, i) => l(x + 42, q, x + 168, q, [BRAUN, INK, GRAU][i], 2)).join('') + ['L1', 'L2', 'L3'].map((q, i) => t(x + 173, yl[i] + 4, q, { ...li, s: 9 })).join('');
      s += r(gx - 22, y + 96, 58, 34, HELL) + t(gx + 7, y + 117, 'Gerät', { s: 11, b: true }) + l(gx - 12, yl[0], gx - 12, y + 96, BRAUN, 1.6) + punkt(gx - 12, yl[0]);
      if (n === 'IT') s += r(x + 19, y + 74, 12, 22, '#fff') + l(x + 25, y + 68, x + 25, y + 74) + erde(x + 25, y + 96) + t(x + 34, y + 89, 'Z', { ...li, s: 10 });
      else s += l(x + 25, y + 68, x + 25, y + 100) + erde(x + 25, y + 100);
      if (n === 'TN-S') s += l(x + 42, yn, x + 168, yn, BLAU, 2) + t(x + 173, yn + 4, 'N', { ...li, s: 9, ...blau }) + p(`M${x + 25} ${ype} H${x + 168}`, pe, 2.4) + t(x + 173, ype + 4, 'PE', { ...li, s: 9, ...gruen }) + l(gx + 6, yn, gx + 6, y + 96, BLAU, 1.6) + punkt(gx + 6, yn) + l(gx + 26, ype, gx + 26, y + 96, pe, 1.8) + punkt(gx + 26, ype);
      if (n === 'TN-C') s += p(`M${x + 25} ${yn + 10} H${x + 168}`, pe, 3) + p(`M${x + 25} ${yn + 10} H${x + 168}`, BLAU, 3, 'none', ' stroke-dasharray="7 7"') + t(x + 173, yn + 14, 'PEN', { ...li, s: 9, b: true }) + l(gx + 6, yn + 10, gx + 6, y + 96, BLAU, 1.6) + l(gx + 26, yn + 10, gx + 26, y + 96, pe, 1.8) + punkt(gx + 6, yn + 10) + punkt(gx + 26, yn + 10);
      if (n === 'TT') s += l(x + 42, yn, x + 168, yn, BLAU, 2) + t(x + 173, yn + 4, 'N', { ...li, s: 9, ...blau }) + l(gx + 6, yn, gx + 6, y + 96, BLAU, 1.6) + punkt(gx + 6, yn);
      if (n === 'TT' || n === 'IT') s += p(`M${gx + 36} ${y + 112} H${gx + 50} V${y + 122}`, pe, 2) + erde(gx + 50, y + 122);
      return s + t(x + 101, y + 156, n, { ...B, s: 14 }) + t(x + 101, y + 172, b, S);
    }).join('')),
  leiterfarben: svg(440, 170,
    r(20, 40, 90, 95, '#3a3a3a', INK, ' rx="8"') + t(65, 92, 'Mantel', { c: '#fff', b: true }) +
      [['L1', 'braun', BRAUN], ['L2', 'schwarz', '#1b1b1b'], ['L3', 'grau', '#9a9a9a'], ['N', 'blau', BLAU], ['PE', 'grün-gelb', GRUEN]].map(([a, b, c], i) => {
        const y = 45 + i * 21;
        return r(110, y - 6, 150, 12, c, c) + (i === 4 ? [0, 1, 2, 3, 4].map((q) => r(122 + q * 28, y - 6, 14, 12, '#e8c62c', '#e8c62c')).join('') : '') + r(260, y - 3, 22, 6, '#d98a4e', '#d98a4e') + t(300, y + 5, a, { ...li, b: true, s: 13 }) + t(332, y + 5, b, li);
      }).join('') + t(220, 160, 'Fünfadrige Leitung für Drehstrom', S)),
  leitungscode: svg(440, 230,
    [['H', 'harmonisiert', 25, INK], ['07', 'U₀/U = 450/750 V', 62, BLAU], ['R', 'Isolierung Gummi', 102, ROT], ['N', 'Mantel Chloropren', 132, GRUEN], ['-F', 'feindrähtig, flexibel', 172, OCKER], ['5', '5 Adern', 217, INK], ['G', 'mit grün-gelber Ader', 250, GRUEN], ['2,5', '2,5 mm² je Ader', 297, BLAU]].map(([a, b, x, c], i) => {
      const y = 72 + (7 - i) * 20;
      return t(x, 42, a, { s: 26, b: true, c }) + p(`M${x} 50 V${y - 4} H${x + 12}`, c, 1.2) + t(x + 16, y, b, { ...li, c });
    }).join('')),
  dimensionierung: svg(440, 150,
    pf(30, 85, 415, 85, INK, 2) + t(415, 140, 'Strom in A', { ...S, a: 'end' }) + [[90, 'I_b', 'Betriebsstrom', 'was die Last zieht', GRUEN], [215, 'I_n', 'Sicherung', 'nächste Stufe darüber', OCKER], [345, 'I_z', 'Leitung', 'was sie dauerhaft verträgt', ROT]].map(([x, a, b, c, f]) => l(x, 60, x, 95, f, 4) + t(x, 48, a, { b: true, s: 17, c: f }) + t(x, 26, b, B) + t(x, 122, c, { s: 10, c: MU })).join('') + t(152, 78, '≤', B) + t(280, 78, '≤', B)),
  'ls-kennlinie': svg(440, 260,
    (() => {
      const X = (n) => 60 + (Math.log10(n) / Math.log10(30)) * 340; // Vielfaches des Nennstroms, logarithmisch
      const band = (a, b, f, s) => r(X(a), 130, X(b) - X(a), 80, f, 'none') + t((X(a) + X(b)) / 2, 175, s, { s: 20, b: true });
      return band(3, 5, '#dbe7f4', 'B') + band(5, 10, '#dcefe3', 'C') + band(10, 20, '#f6dcd9', 'D') + achsen(60, 210, 355, 185, '', '') + t(415, 248, 'Vielfaches von I_n', { a: 'end', b: true }) + t(52, 38, 'Zeit', { a: 'end', b: true }) +
        p(`M${X(1.13)} 30 C${X(1.25)} 90 ${X(1.9)} 118 ${X(3)} 130`, BLAU, 2.4) + p(`M${X(1.45)} 30 C${X(1.7)} 80 ${X(3)} 112 ${X(5)} 130`, BLAU, 2.4) + [1, 3, 5, 10, 20].map((n) => l(X(n), 207, X(n), 214) + t(X(n), 227, n, { s: 11 })).join('') + t(195, 60, 'Überlast: Bimetall, langsam', { ...S, ...li }) + t(255, 122, 'Kurzschluss: Magnet, sofort', { ...S, ...li });
    })()),
  fehlerschleife: svg(440, 220,
    rr(20, 40, 60, 110, HELL) + t(50, 90, 'Trafo', { b: true }) + l(80, 55, 330, 55, BRAUN, 2.6) + t(105, 47, 'L', { b: true }) + r(150, 44, 46, 22, '#fff') + t(173, 60, 'LS', { b: true }) + l(80, 95, 330, 95, BLAU, 2) + t(105, 88, 'N', blau) + l(80, 135, 370, 135, GRUEN, 2.6) + t(105, 128, 'PE', gruen) + rr(300, 40, 110, 80, '#fff') + t(355, 72, 'Gerät', B) + p('M345 82 L356 92 L348 96 L360 112', ROT, 2.4) + pf(352, 104, 362, 118, ROT, 2.4) + l(370, 120, 370, 135, GRUEN, 2.6) +
      p('M212 68 H285 M290 122 H212', ROT, 1.6) + pf(255, 68, 288, 68, ROT, 2) + pf(250, 122, 215, 122, ROT, 2) + t(250, 82, 'I_k', rot) + erde(50, 150) + t(230, 172, 'Körperschluss: Der Strom fließt über PE zurück.', B) + t(230, 190, 'Er muss groß genug sein, damit der LS sofort auslöst.', S)),
  beruehren: svg(440, 200,
    t(110, 25, 'direktes Berühren', B) + l(30, 60, 175, 60, BRAUN, 6) + l(95, 60, 130, 60, '#d98a4e', 6) + mensch(140, 88) + l(140, 102, 118, 64) + schraffur(80, 190, 146) + t(110, 172, 'blanker Leiter', S) + t(110, 188, 'Basisschutz: Isolierung, Gehäuse', { s: 11, ...gruen }) +
      t(325, 25, 'indirektes Berühren', B) + l(230, 60, 275, 60, BRAUN, 4) + r(275, 45, 60, 70, HELL) + p('M285 60 L298 72 L290 78 L304 94', ROT, 2.4) + mensch(380, 88) + l(380, 102, 337, 84) + schraffur(250, 420, 146) + l(285, 115, 285, 146) + l(325, 115, 325, 146) + t(325, 172, 'Gehäuse steht unter Spannung', S) + t(325, 188, 'Fehlerschutz: Abschaltung über PE', { s: 11, ...gruen })),
  'erdung-rcd': svg(440, 200,
    l(30, 45, 300, 45, BRAUN, 2.4) + l(30, 70, 300, 70, BLAU, 2.4) + t(22, 49, 'L', { a: 'end', b: true }) + t(22, 74, 'N', { ...blau, a: 'end' }) + rr(110, 32, 70, 52, '#fff') + t(145, 55, 'RCD', B) + t(145, 72, 'I_Δn', rot) + rr(300, 32, 90, 60, HELL) + t(345, 66, 'Gerät', B) + l(345, 92, 345, 118, GRUEN, 2.6) + r(337, 118, 16, 34, '#fff') + t(362, 140, 'R_A', { ...li, b: true }) + l(345, 152, 345, 158, GRUEN, 2.6) + erde(345, 158) + schraffur(40, 320, 160) + massv(270, 95, 158, 'U höchstens 50 V', true)),
  cee: svg(440, 200,
    [[80, '16 A, 230 V', 'L, N, PE', BLAU, [90, 210, 330].map((a) => a), 0], [220, '16 / 32 A, 400 V', 'L1, L2, L3, N, PE', ROT, [270, 342, 54, 126, 198], 1], [360, '63 / 125 A, 400 V', 'dazu Pilotkontakt', ROT, [270, 342, 54, 126, 198], 2]].map(([x, a, b, c, w, i]) => {
      const winkel = i ? w : [270, 30, 150];
      return k(x, 80, 52, c, c) + k(x, 80, 42, '#fff', c) + r(x - 9, 126, 18, 9, c, c) + winkel.map((g, q) => k(x + 26 * Math.cos((g * Math.PI) / 180), 80 - 26 * Math.sin((g * Math.PI) / 180), q ? 6 : 8, q ? INK : GRUEN, INK)).join('') + (i === 2 ? k(x, 80, 4, INK) : '') + t(x, 160, a, B) + t(x, 176, b, S);
    }).join('') + t(220, 193, 'grün = PE, dickerer Kontakt, bei beiden Farben auf 6 Uhr (an der Nut)', { s: 10, c: MU })),

  // ── Licht ──────────────────────────────────────────────
  reflexion: svg(440, 210,
    [[110, 'Reflexion'], [325, 'Brechung']].map(([x, s], i) => r(x - 95, 105, 190, 60, i ? '#dbe7f4' : HELL, 'none') + l(x - 95, 105, x + 95, 105, INK, 2) + strich(x, 25, x, 165) + pf(x - 75, 35, x, 105, OCKER, 2.6) + (i ? pf(x, 105, x + 33, 165, OCKER, 2.6) + t(x + 14, 148, 'β', { ...blau, s: 14 }) + t(x + 90, 98, 'Luft n₁', { ...S, a: 'end' }) + t(x + 90, 158, 'Glas n₂', { ...S, a: 'end' }) : pf(x, 105, x + 75, 35, OCKER, 2.6) + t(x + 20, 66, 'α', { ...rot, s: 14 })) + bogen(x, 105, 34, 90, 137) + t(x - 18, 66, 'α', { ...rot, s: 14 }) + t(x, 190, s, B)).join('')),
  linse: svg(440, 220,
    strich(20, 110, 425, 110) + p('M170 40 Q190 110 170 180 Q150 110 170 40 Z', BLAU, 2, '#dbe7f4') + pf(50, 110, 50, 60, GRUEN, 3) + t(50, 50, 'Gegenstand', gruen) +
      // f = 60, g = 120 → b = 120, Bild gleich groß
      l(50, 60, 170, 60, OCKER, 1.8) + l(170, 60, 290, 160, OCKER, 1.8) + l(50, 60, 290, 160, OCKER, 1.8) + pf(290, 110, 290, 160, ROT, 3) + t(300, 158, 'Bild (kopfüber)', { ...rot, ...li }) + punkt(230, 110) + punkt(110, 110) + t(230, 100, 'F', { b: true }) + t(110, 128, 'F', { b: true }) + mass(170, 230, 85, 'f') + mass(50, 170, 205, 'g') + mass(170, 290, 205, 'b')),
  lichtkegel: svg(440, 180,
    poly([[70, 90], [350, 30], [350, 150]], '#fbeebd', '#fbeebd') + l(70, 90, 350, 30, OCKER) + l(70, 90, 350, 150, OCKER) + rr(28, 74, 44, 32, INK) + strich(70, 90, 350, 90) + l(350, 20, 350, 160, INK, 2.4) + bogen(70, 90, 80, -12, 12) + t(160, 84, 'α', { ...rot, s: 14 }) + massv(370, 30, 150, 'd') + mass(70, 350, 172, 'Abstand a')),
  'schraeges-licht': svg(440, 200,
    schraffur(120, 400, 165) + k(110, 40, 11, OCKER) + poly([[110, 40], [215, 165], [290, 165]], '#fbeebd', 'none') + pf(110, 40, 250, 165, OCKER, 2.4) + strich(250, 50, 250, 165) + bogen(250, 165, 48, 90, 138) + t(232, 108, 'ε', { ...rot, s: 15 }) + t(165, 115, 'r', { ...blau, a: 'end', s: 15 }) + t(258, 62, 'Lot auf die Fläche', { ...S, ...li }) + t(262, 156, 'E', { ...gruen, ...li, s: 15 }) + t(95, 25, 'I', { b: true, s: 15 })),
  farbmischung: svg(440, 240,
    [[115, ['#e53935', '#43a047', '#1e5fd0'], ['#f6d33a', '#35c4d6', '#d646b8'], '#fff', 'additiv (Licht)', 'zusammen heller', ['Rot', 'Grün', 'Blau'], 'Weiß', '#1f1f1f'], [325, ['#35c4d6', '#d646b8', '#f6d33a'], ['#1e5fd0', '#e53935', '#43a047'], '#1b1b1b', 'subtraktiv (Filter)', 'zusammen dunkler', ['Cyan', 'Magenta', 'Gelb'], 'Schwarz', '#fff']].map(([x, c, m, z, a, b, n, zn, grund], i) => {
      const q = [[x, 70], [x - 28, 118], [x + 28, 118]], id = (j) => `f${i}${j}`;
      const o = ([u, v], f, clip = '') => `<circle cx="${u}" cy="${v}" r="46" fill="${f}"${clip ? ` clip-path="url(#${clip})"` : ''}/>`;
      const w = i ? INK : '#fff';
      return `<defs>${q.map((v, j) => `<clipPath id="${id(j)}"><circle cx="${v[0]}" cy="${v[1]}" r="46"/></clipPath>`).join('')}</defs>` + rr(x - 95, 12, 190, 164, grund, i ? '#d8d2c8' : grund) + q.map((v, j) => o(v, c[j])).join('') + o(q[1], m[0], id(0)) + o(q[2], m[1], id(1)) + o(q[2], m[2], id(0)) + `<g clip-path="url(#${id(0)})">${o(q[2], z, id(1))}</g>` +
        t(x, 45, n[0], { b: true, c: w }) + t(x - 52, 138, n[1], { b: true, c: w, s: i ? 10 : 12 }) + t(x + 52, 138, n[2], { b: true, c: w }) + t(x, 106, zn, { b: true, s: 10, c: i ? '#fff' : INK }) + t(x, 202, a, B) + t(x, 220, b, S);
    }).join('')),

  // ── Ton ────────────────────────────────────────────────
  laufzeit: svg(440, 180,
    rr(25, 45, 30, 50, INK) + t(40, 118, 'Main-PA', B) + rr(240, 25, 26, 34, BLAU, BLAU) + t(253, 18, 'Delay-Line', blau) + mensch(385, 80) + t(385, 155, 'Publikum', S) + [0, 1, 2, 3, 4].map((i) => p(`M${70 + i * 30} 48 q12 22 0 44`, ROT, 1.6)).join('') + [0, 1, 2].map((i) => p(`M${280 + i * 22} 28 q9 16 0 32`, BLAU, 1.6)).join('') + mass(40, 253, 145, 'Weg s') + t(146, 168, '34 m brauchen rund 100 ms: so viel Delay einstellen', S)),
  abstandsgesetz: svg(440, 230,
    k(50, 85, 7, INK) + [40, 80, 160].map((d, i) => p(`M${(50 + d * 0.94).toFixed(1)} ${(85 - d * 0.34).toFixed(1)} A${d} ${d} 0 0 1 ${(50 + d * 0.94).toFixed(1)} ${(85 + d * 0.34).toFixed(1)}`, BLAU, 2.4 - i * 0.5)).join('') + ['0', '−6', '−12'].map((s, i) => t(50 + [40, 80, 155][i], 22, s + ' dB', { b: true, c: BLAU, s: 11 })).join('') + t(120, 180, 'Punktquelle', B) + t(120, 197, '−6 dB je doppelter Abstand', S) + t(120, 212, 'normale Box im Freien', S) +
      [0, 1, 2, 3, 4, 5].map((i) => r(250, 35 + i * 17, 14, 15, INK)).join('') + [35, 70, 140].map((d, i) => l(264 + d, 40, 264 + d, 132, ROT, 2.4 - i * 0.5) + t(264 + d, 30, ['0', '−3', '−6'][i] + ' dB', { b: true, c: ROT, s: 11 })).join('') + t(330, 180, 'Linienquelle', B) + t(330, 197, '−3 dB je doppelter Abstand', S) + t(330, 212, 'Line-Array, nur im Nahfeld', S) + [35, 70, 140].map((d, i) => t(264 + d, 150, ['r', '2r', '4r'][i], S)).join('') + [40, 80, 160].map((d, i) => t(50 + d, 150, ['r', '2r', '4r'][i], S)).join('')),
  absorption: svg(440, 210,
    r(230, 20, 40, 150, HELL) + pf(70, 45, 226, 95, INK, 5) + pf(226, 103, 110, 140, BLAU, 3) + pf(274, 108, 370, 138, GRUEN, 2) + p('M236 98 q6 -8 12 0 t12 0', ROT, 2.4) + t(100, 38, 'auftreffend P_a', { b: true }) + t(110, 160, 'reflektiert P_r', blau) + t(360, 158, 'durchgelassen', gruen) + t(285, 40, 'geschluckt', { ...rot, ...li }) + l(283, 42, 258, 90, ROT, 1) + t(250, 192, 'Wand', B)),
};
