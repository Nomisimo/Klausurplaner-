// Schaubilder für das Lexikon als SVG-Text. Gleicher Stil wie die Aufgaben-Grafiken:
// heller Grund, dunkle Linien, Rot/Blau/Grün/Ocker als Akzente. Keine Skripte, keine externen Links.

const INK = '#1b1b1b';
const MU = '#6b6660';
const ROT = '#b3483f';
const BLAU = '#2f6fb3';
const GRUEN = '#3d8a5a';
const OCKER = '#c98a1b';
const GRAU = '#8a8580';
const HELL = '#ece7df';

const FONT = `font-family="system-ui,-apple-system,'Segoe UI',sans-serif"`;
const rund = (n) => Math.round(n * 10) / 10;

const svg = (w, h, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${FONT} font-size="12" fill="${INK}"><rect width="${w}" height="${h}" rx="8" fill="#faf8f5"/>${inner}</svg>`;

// Text: o.a Ausrichtung (start|middle|end), o.s Größe, o.b fett, o.c Farbe, o.i kursiv
const t = (x, y, s, o = {}) =>
  `<text x="${rund(x)}" y="${rund(y)}" text-anchor="${o.a || 'middle'}"${o.s ? ` font-size="${o.s}"` : ''}${o.b ? ' font-weight="bold"' : ''}${o.i ? ' font-style="italic"' : ''}${o.c ? ` fill="${o.c}"` : ''}>${s}</text>`;
const l = (x1, y1, x2, y2, c = INK, w = 1.8, extra = '') => `<line x1="${rund(x1)}" y1="${rund(y1)}" x2="${rund(x2)}" y2="${rund(y2)}" stroke="${c}" stroke-width="${w}"${extra}/>`;
// Pfeil mit eigener Spitze (Marker färben sich in Bildern nicht überall mit)
const spitze = (x1, y1, x2, y2, c, w) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 5 + w * 1.5;
  const q = (d) => [x2 - h * Math.cos(a + d), y2 - h * Math.sin(a + d)];
  return `<polygon points="${[[x2, y2], q(0.42), q(-0.42)].map((z) => z.map(rund).join(',')).join(' ')}" fill="${c}"/>`;
};
const pf = (x1, y1, x2, y2, c = INK, w = 1.8) => l(x1, y1, x2, y2, c, w) + spitze(x1, y1, x2, y2, c, w);
const pf2 = (x1, y1, x2, y2, c = INK, w = 1.8) => pf(x1, y1, x2, y2, c, w) + spitze(x2, y2, x1, y1, c, w);
const strich = (x1, y1, x2, y2, c = MU, w = 1.2) => l(x1, y1, x2, y2, c, w, ' stroke-dasharray="4 3"');
const r = (x, y, w, h, f = 'none', s = INK, o = '') => `<rect x="${rund(x)}" y="${rund(y)}" width="${rund(w)}" height="${rund(h)}" fill="${f}" stroke="${s}" stroke-width="1.5"${o}/>`;
const rr = (x, y, w, h, f, s = INK) => r(x, y, w, h, f, s, ' rx="6"');
const k = (x, y, rad, f = 'none', s = INK, w = 1.5) => `<circle cx="${rund(x)}" cy="${rund(y)}" r="${rund(rad)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const p = (d, s = INK, w = 1.8, f = 'none', extra = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const poly = (pts, f, s = INK, w = 1.5) => `<polygon points="${pts.map((q) => q.map(rund).join(',')).join(' ')}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;

// Kurve aus Punkten
const kurve = (f, x0, x1, n = 120) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += (i ? ' L' : 'M') + rund(x) + ' ' + rund(f(x));
  }
  return d;
};

// Merkdreieck: oben eine Größe, unten zwei. Abdecken, was gesucht ist.
function dreieck(cx, top, oben, links, rechts, farbe) {
  const b = 150;
  const h = 130;
  const y0 = top;
  const y1 = top + h;
  const ym = top + h * 0.55;
  const halb = (b / 2) * 0.55;
  return (
    poly([[cx, y0], [cx - b / 2, y1], [cx + b / 2, y1]], '#fff', INK, 2) +
    l(cx - halb, ym, cx + halb, ym, INK, 2) +
    l(cx, ym, cx, y1, INK, 2) +
    t(cx, ym - 14, oben, { s: 30, b: true, c: farbe }) +
    t(cx - 30, y1 - 18, links, { s: 26, b: true }) +
    t(cx + 30, y1 - 18, rechts, { s: 26, b: true })
  );
}

export const GRAFIKEN = {
  'ohm-dreieck': svg(
    440,
    230,
    dreieck(100, 30, 'U', 'R', 'I', ROT) +
      t(100, 200, 'Ohmsches Gesetz', { s: 13, b: true }) +
      dreieck(300, 30, 'P', 'U', 'I', BLAU) +
      t(300, 200, 'Leistung', { s: 13, b: true }) +
      t(220, 222, 'Gesuchte Größe abdecken: nebeneinander = mal, übereinander = geteilt', { s: 11, c: MU }),
  ),

  'ohm-formeln': svg(
    440,
    170,
    [
      ['U = R · I', 'Spannung in V', ROT],
      ['R = U / I', 'Widerstand in Ω', INK],
      ['I = U / R', 'Strom in A', BLAU],
    ]
      .map(([f, e, c], i) => rr(20 + i * 140, 24, 120, 70, '#fff') + t(80 + i * 140, 58, f, { s: 17, b: true, c }) + t(80 + i * 140, 80, e, { s: 11, c: MU }))
      .join('') +
      [
        ['P = U · I', ''],
        ['P = I² · R', ''],
        ['P = U² / R', ''],
      ]
        .map(([f], i) => rr(20 + i * 140, 106, 120, 44, HELL, HELL) + t(80 + i * 140, 133, f, { s: 15, b: true, c: GRUEN }))
        .join(''),
  ),

  'reihe-parallel': svg(
    460,
    230,
    // Reihe
    t(110, 22, 'Reihenschaltung', { s: 13, b: true }) +
      p('M30 60 H60 M100 60 H130 M170 60 H200 V150 H30 V60') +
      r(60, 52, 40, 16, '#fff') +
      r(130, 52, 40, 16, '#fff') +
      t(80, 46, 'R₁') +
      t(150, 46, 'R₂') +
      k(30, 105, 10, '#fff') +
      t(30, 109, 'U', { s: 11, b: true }) +
      t(115, 178, 'R = R₁ + R₂', { s: 13, b: true, c: ROT }) +
      t(115, 196, 'I überall gleich', { s: 11, c: MU }) +
      t(115, 212, 'U teilt sich auf: U = U₁ + U₂', { s: 11, c: MU }) +
      // Parallel
      t(345, 22, 'Parallelschaltung', { s: 13, b: true }) +
      p('M260 50 H430 M300 50 V64 M300 96 V120 M380 50 V64 M380 96 V120 M260 120 H430 M260 50 V120 M430 50 V120') +
      r(292, 64, 16, 32, '#fff') +
      r(372, 64, 16, 32, '#fff') +
      t(322, 84, 'R₁', { a: 'start' }) +
      t(402, 84, 'R₂', { a: 'start' }) +
      k(260, 85, 10, '#fff') +
      t(260, 89, 'U', { s: 11, b: true }) +
      t(345, 160, '1/R = 1/R₁ + 1/R₂', { s: 13, b: true, c: BLAU }) +
      t(345, 178, 'U überall gleich', { s: 11, c: MU }) +
      t(345, 194, 'I teilt sich auf: I = I₁ + I₂', { s: 11, c: MU }) +
      t(345, 210, 'R gesamt ist kleiner als der kleinste', { s: 11, c: MU }),
  ),

  leistungsdreieck: svg(
    420,
    220,
    poly([[60, 170], [300, 170], [300, 50]], '#fff', INK, 1) +
      l(60, 170, 300, 170, GRUEN, 4) +
      l(300, 170, 300, 50, ROT, 4) +
      l(60, 170, 300, 50, BLAU, 4) +
      p('M110 170 A50 50 0 0 0 105 148', MU, 1.5) +
      t(122, 160, 'φ', { s: 15, i: true }) +
      t(180, 192, 'Wirkleistung P in W', { s: 12, b: true, c: GRUEN }) +
      t(310, 114, 'Blindleistung', { s: 12, b: true, c: ROT, a: 'start' }) +
      t(310, 130, 'Q in var', { s: 12, b: true, c: ROT, a: 'start' }) +
      t(150, 96, 'Scheinleistung S in VA', { s: 12, b: true, c: BLAU, a: 'end' }) +
      t(210, 212, 'S² = P² + Q²    cos φ = P / S    S = U · I', { s: 12, c: INK }),
  ),

  'sinus-effektiv': svg(
    440,
    210,
    l(40, 105, 420, 105, MU, 1) +
      l(40, 20, 40, 190, MU, 1) +
      p(kurve((x) => 105 - 70 * Math.sin(((x - 40) / 320) * 2 * Math.PI), 40, 360), BLAU, 2.2) +
      strich(40, 35, 380, 35, ROT) +
      strich(40, 105 - 70 * 0.707, 380, 105 - 70 * 0.707, GRUEN) +
      t(425, 31, 'Û Scheitelwert (325 V)', { s: 11, a: 'end', c: ROT }) +
      t(425, 52, 'U_eff = Û / √2 (230 V)', { s: 11, a: 'end', c: GRUEN }) +
      pf2(40, 186, 360, 186, MU, 1.2) +
      t(140, 182, 'Periode T = 20 ms bei 50 Hz', { s: 11, c: MU }) +
      t(30, 109, '0', { s: 11, a: 'end', c: MU }) +
      t(420, 140, 'f = 1 / T', { s: 13, b: true, a: 'end' }),
  ),

  drehstrom: svg(
    460,
    230,
    l(30, 100, 330, 100, MU, 1) +
      [
        ['#7a4a26', 0, 'L1'],
        [INK, (2 * Math.PI) / 3, 'L2'],
        [GRAU, (4 * Math.PI) / 3, 'L3'],
      ]
        .map(([c, ph, n], i) => p(kurve((x) => 100 - 60 * Math.sin(((x - 30) / 240) * 2 * Math.PI - ph), 30, 330), c, 2.2) + t(54 + i * 50, 204, n, { s: 12, b: true, c, a: 'start' }) + l(34 + i * 50, 200, 50 + i * 50, 200, c, 4))
        .join('') +
      pf(30, 170, 110, 170, MU, 1) +
      t(70, 164, '120°', { s: 11, c: MU }) +
      // Stern
      [0, 1, 2].map((i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        return l(395, 110, 395 + 50 * Math.cos(a), 110 + 50 * Math.sin(a), ['#7a4a26', INK, GRAU][i], 3);
      }).join('') +
      k(395, 110, 4, BLAU, BLAU) +
      t(395, 40, 'L1', { s: 11, b: true }) +
      t(345, 150, 'L3', { s: 11, b: true }) +
      t(445, 150, 'L2', { s: 11, b: true }) +
      t(408, 118, 'N', { s: 11, b: true, c: BLAU, a: 'start' }) +
      t(395, 186, 'L–N: 230 V', { s: 12, b: true }) +
      t(395, 202, 'L–L: 400 V', { s: 12, b: true }) +
      t(395, 218, '= √3 · 230 V', { s: 10, c: MU }),
  ),

  'tn-s': svg(
    460,
    220,
    rr(20, 36, 90, 100, '#fff') +
      t(65, 56, 'Trafo', { s: 12, b: true }) +
      [0, 1, 2].map((i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
        return l(65, 96, 65 + 22 * Math.cos(a), 96 + 22 * Math.sin(a), INK, 2);
      }).join('') +
      t(65, 130, 'Sternpunkt', { s: 9, c: MU }) +
      [
        ['L1', 50, '#7a4a26'],
        ['L2', 74, INK],
        ['L3', 98, GRAU],
        ['N', 122, BLAU],
      ]
        .map(([n, y, c]) => l(110, y, 400, y, c, 3) + t(410, y + 4, n, { a: 'start', b: true, c }))
        .join('') +
      l(150, 122, 150, 146, GRUEN, 2) +
      k(150, 122, 3.5, INK, INK) +
      l(150, 146, 400, 146, GRUEN, 3) +
      l(150, 146, 400, 146, '#d8c21a', 3, ' stroke-dasharray="8 8"') +
      t(410, 150, 'PE', { a: 'start', b: true, c: GRUEN }) +
      l(65, 136, 65, 160, INK, 2) +
      l(51, 160, 79, 160, INK, 2) +
      l(56, 166, 74, 166, INK, 2) +
      l(61, 172, 69, 172, INK, 2) +
      t(84, 168, 'Betriebserder', { a: 'start', s: 10, c: MU }) +
      t(270, 186, 'T: Sternpunkt geerdet · N: Körper über Schutzleiter', { s: 11, c: MU }) +
      t(270, 204, 'S: N und PE ab Einspeisung getrennt (5 Leiter)', { s: 11, c: MU }),
  ),

  schutzklassen: svg(
    460,
    190,
    // I: Erdungszeichen im Kreis
    k(80, 80, 40, '#fff') +
      l(80, 56, 80, 82, INK, 3) +
      l(60, 82, 100, 82, INK, 3) +
      l(66, 92, 94, 92, INK, 3) +
      l(72, 102, 88, 102, INK, 3) +
      t(80, 148, 'Schutzklasse I', { s: 13, b: true }) +
      t(80, 166, 'Schutzleiter (PE)', { s: 11, c: MU }) +
      // II
      r(195, 45, 70, 70, '#fff', INK) +
      r(212, 62, 36, 36, '#fff', INK) +
      t(230, 148, 'Schutzklasse II', { s: 13, b: true }) +
      t(230, 166, 'doppelte Isolierung', { s: 11, c: MU }) +
      // III
      poly([[380, 38], [422, 80], [380, 122], [338, 80]], '#fff', INK, 2) +
      t(380, 88, 'III', { s: 22, b: true }) +
      t(380, 148, 'Schutzklasse III', { s: 13, b: true }) +
      t(380, 166, 'Schutzkleinspannung', { s: 11, c: MU }),
  ),

  'ip-code': svg(
    440,
    200,
    t(140, 70, 'IP', { s: 44, b: true }) +
      rr(190, 30, 56, 56, '#fff', ROT) +
      t(218, 72, '6', { s: 40, b: true, c: ROT }) +
      rr(256, 30, 56, 56, '#fff', BLAU) +
      t(284, 72, '5', { s: 40, b: true, c: BLAU }) +
      pf(218, 92, 130, 130, ROT, 1.5) +
      pf(284, 92, 320, 130, BLAU, 1.5) +
      t(110, 148, '1. Ziffer: Fremdkörper', { s: 12, b: true, c: ROT }) +
      t(110, 166, '0 bis 6 · 6 = staubdicht', { s: 11, c: MU }) +
      t(330, 148, '2. Ziffer: Wasser', { s: 12, b: true, c: BLAU }) +
      t(330, 166, '0 bis 9 · 5 = Strahlwasser', { s: 11, c: MU }) +
      t(220, 190, 'X = nicht geprüft, z. B. IPX4', { s: 11, c: MU }),
  ),

  rcd: svg(
    460,
    230,
    t(20, 26, 'Hin = Rück? Sonst Abschaltung', { s: 12, b: true, a: 'start' }) +
      k(170, 100, 46, 'none', GRAU, 8) +
      l(60, 80, 400, 80, '#7a4a26', 3) +
      l(60, 120, 400, 120, BLAU, 3) +
      t(50, 84, 'L', { a: 'end', b: true, c: '#7a4a26' }) +
      t(50, 124, 'N', { a: 'end', b: true, c: BLAU }) +
      pf(250, 70, 300, 70, '#7a4a26', 1.5) +
      pf(300, 132, 250, 132, BLAU, 1.5) +
      t(170, 44, 'Summenstromwandler', { s: 11, c: MU }) +
      p('M170 146 V184 H200', INK, 1.5) +
      rr(200, 170, 80, 28, '#fff') +
      t(240, 188, 'Auslöser', { s: 11 }) +
      r(400, 64, 44, 72, '#fff') +
      t(422, 104, 'Gerät', { s: 10 }) +
      p('M422 136 V206 H330', ROT, 1.5, 'none', ' stroke-dasharray="5 3"') +
      t(440, 222, 'Fehlerstrom fließt über PE oder Mensch ab', { s: 11, c: ROT, a: 'end' }),
  ),

  koerperstrom: (() => {
    const x = (mA) => 30 + (Math.log10(mA) + 1) * 100; // 0,1 mA … 1000 mA
    return svg(
      460,
      200,
      `<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#cfe6d6"/><stop offset="0.5" stop-color="#f3dfa6"/><stop offset="1" stop-color="#ecb3ad"/></linearGradient></defs>` +
        r(30, 96, 400, 22, 'url(#g)', 'none') +
        [0.1, 1, 10, 100, 1000].map((v) => l(x(v), 118, x(v), 124, MU, 1) + t(x(v), 138, String(v).replace('.', ','), { s: 10, c: MU })).join('') +
        t(230, 156, 'Körperstrom in mA (50 Hz, logarithmisch)', { s: 11, c: MU }) +
        l(x(0.5), 70, x(0.5), 96, GRUEN, 2) +
        t(x(0.5), 64, 'Wahrnehmung', { s: 11, b: true, c: GRUEN }) +
        l(x(10), 48, x(10), 96, OCKER, 2) +
        t(x(10) - 4, 44, 'Loslassgrenze', { s: 11, b: true, c: OCKER, a: 'end' }) +
        l(x(30), 26, x(30), 96, BLAU, 2) +
        t(x(30), 20, 'RCD 30 mA löst aus', { s: 11, b: true, c: BLAU }) +
        l(x(50), 70, x(50), 96, ROT, 2) +
        t(x(50) + 5, 62, 'Herzkammer-', { s: 11, b: true, c: ROT, a: 'start' }) +
        t(x(50) + 5, 75, 'flimmern möglich', { s: 11, b: true, c: ROT, a: 'start' }) +
        t(230, 186, 'Gefahr steigt mit Stromstärke und Einwirkdauer', { s: 12, b: true }),
    );
  })(),

  sicherheitsregeln: svg(
    460,
    160,
    ['Frei-\nschalten', 'Gegen Wieder-\neinschalten\nsichern', 'Spannungs-\nfreiheit\nfeststellen', 'Erden und\nkurz-\nschließen', 'Benachbarte\nTeile\nabdecken'].map((n, i) => {
      const x = 10 + i * 90;
      return (
        rr(x, 30, 82, 88, i < 3 ? '#fff' : HELL) +
        k(x + 41, 30, 13, ROT, ROT) +
        t(x + 41, 35, String(i + 1), { s: 13, b: true, c: '#fff' }) +
        n.split('\n').map((z, j) => t(x + 41, 64 + j * 14, z, { s: 10 })).join('') +
        (i < 4 ? pf(x + 82, 74, x + 90, 74, MU, 1) : '')
      );
    }).join('') + t(230, 144, 'Danach in umgekehrter Reihenfolge wieder aufheben', { s: 11, c: MU }),
  ),

  sicherheitszeichen: svg(
    470,
    180,
    k(55, 70, 34, '#fff', ROT, 8) +
      l(31, 46, 79, 94, ROT, 8) +
      t(55, 132, 'Verbot', { s: 12, b: true }) +
      t(55, 148, 'rot, Kreis, Balken', { s: 10, c: MU }) +
      k(145, 70, 38, BLAU, BLAU) +
      t(145, 77, '!', { s: 26, b: true, c: '#fff' }) +
      t(145, 132, 'Gebot', { s: 12, b: true }) +
      t(145, 148, 'blau, Kreis', { s: 10, c: MU }) +
      poly([[240, 30], [282, 104], [198, 104]], '#f7d34a', INK, 4) +
      t(240, 96, '!', { s: 30, b: true }) +
      t(240, 132, 'Warnung', { s: 12, b: true }) +
      t(240, 148, 'gelb, Dreieck', { s: 10, c: MU }) +
      rr(305, 36, 70, 70, GRUEN, GRUEN) +
      t(340, 80, 'EXIT', { s: 14, b: true, c: '#fff' }) +
      t(340, 132, 'Rettung', { s: 12, b: true }) +
      t(340, 148, 'grün, Quadrat', { s: 10, c: MU }) +
      rr(392, 36, 70, 70, ROT, ROT) +
      t(427, 80, 'Löscher', { s: 12, b: true, c: '#fff' }) +
      t(427, 132, 'Brandschutz', { s: 12, b: true }) +
      t(427, 148, 'rot, Quadrat', { s: 10, c: MU }) +
      t(235, 172, 'Form und Farbe zeigen die Art des Zeichens', { s: 11, c: MU }),
  ),

  brandklassen: svg(
    470,
    170,
    [
      ['A', 'feste Stoffe', 'Holz, Papier, Molton'],
      ['B', 'Flüssigkeiten', 'Benzin, Öl, Lack'],
      ['C', 'Gase', 'Propan, Erdgas'],
      ['D', 'Metalle', 'Alu-, Magnesium'],
      ['F', 'Speisefette', 'Fritteuse'],
    ].map(([b, n, bsp], i) => {
      const x = 14 + i * 91;
      return rr(x, 24, 80, 80, '#fff', ROT) + t(x + 40, 80, b, { s: 46, b: true, c: ROT }) + t(x + 40, 124, n, { s: 12, b: true }) + t(x + 40, 140, bsp, { s: 10, c: MU });
    }).join('') + t(235, 162, 'Eine Brandklasse E gibt es nicht mehr', { s: 11, c: MU }),
  ),

  rettungsweg: svg(
    460,
    200,
    [
      [200, 1.2],
      [300, 1.8],
      [400, 2.4],
      [600, 3.6],
    ]
      .map(([n, b], i) => {
        const y = 24 + i * 36;
        return t(110, y + 18, n + ' Personen', { s: 12, a: 'end' }) + r(120, y + 4, b * 75, 20, i ? HELL : GRUEN, GRUEN) + t(128 + b * 75, y + 19, String(b).replace('.', ',') + ' m', { s: 12, b: true, a: 'start' });
      })
      .join('') +
      t(230, 180, 'je 200 Personen 1,20 m · Staffelung in 0,60-m-Schritten', { s: 12, b: true }),
  ),

  'stop-prinzip': svg(
    460,
    220,
    [
      ['S', 'Substitution', 'Gefahr ersetzen (LED statt Pyro)', GRUEN],
      ['T', 'Technisch', 'Geländer, Abdeckung, RCD', BLAU],
      ['O', 'Organisatorisch', 'Absperren, Unterweisen, Pausen', OCKER],
      ['P', 'Persönlich', 'PSA: Helm, Gurt, Gehörschutz', ROT],
    ]
      .map(([b, n, bsp, c], i) => {
        const y = 22 + i * 44;
        const w = 200 - i * 34;
        return rr(150 - w / 2 + 10, y, w, 36, c, c) + t(160, y + 25, b, { s: 20, b: true, c: '#fff' }) + t(280, y + 16, n, { s: 12, b: true, a: 'start' }) + t(280, y + 31, bsp, { s: 10, c: MU, a: 'start' });
      })
      .join('') +
      pf(30, 196, 30, 26, MU, 1.5) +
      t(36, 212, 'Wirkung: oben am stärksten, P nur als letztes Mittel', { s: 11, c: MU, a: 'start' }),
  ),

  gefaehrdungsbeurteilung: (() => {
    const schritte = ['Arbeitsbereiche\nfestlegen', 'Gefährdungen\nermitteln', 'Gefährdungen\nbeurteilen', 'Maßnahmen\nfestlegen', 'Maßnahmen\ndurchführen', 'Wirksamkeit\nprüfen', 'Fortschreiben,\ndokumentieren'];
    const cx = 230;
    const cy = 140;
    const R = 84;
    return svg(
      460,
      280,
      k(cx, cy, R, 'none', HELL, 10) +
        t(cx, cy - 4, 'Gefährdungs-', { s: 13, b: true }) +
        t(cx, cy + 12, 'beurteilung', { s: 13, b: true }) +
        t(cx, cy + 30, 'ArbSchG § 5', { s: 10, c: MU }) +
        schritte
          .map((n, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7;
            const x = cx + R * Math.cos(a);
            const y = cy + R * Math.sin(a);
            const c = Math.cos(a);
            const anchor = i === 0 ? 'start' : c > 0.2 ? 'start' : c < -0.2 ? 'end' : 'middle';
            const tx = i === 0 ? x + 20 : x + (anchor === 'start' ? 20 : anchor === 'end' ? -20 : 0);
            const ty = i === 0 ? y - 6 : y + (Math.sin(a) > 0.8 ? 30 : -2);
            return k(x, y, 13, OCKER, OCKER) + t(x, y + 5, String(i + 1), { s: 13, b: true, c: '#fff' }) + n.split('\n').map((z, j) => t(tx, ty + j * 12, z, { s: 10, a: anchor })).join('');
          })
          .join(''),
    );
  })(),

  'dmx-kette': svg(
    470,
    190,
    rr(10, 60, 70, 50, '#fff') +
      t(45, 82, 'Licht-', { s: 11, b: true }) +
      t(45, 96, 'pult', { s: 11, b: true }) +
      [
        [1, 16],
        [17, 16],
        [33, 8],
      ]
        .map(([a, n], i) => {
          const x = 110 + i * 105;
          return pf(x - 30 + (i ? 10 : 0), 85, x, 85, BLAU, 2) + rr(x, 55, 80, 60, '#fff') + t(x + 40, 78, 'Adr. ' + a, { s: 12, b: true, c: BLAU }) + t(x + 40, 94, n + ' Kanäle', { s: 11, c: MU }) + t(x + 40, 108, 'Kanal ' + a + '–' + (a + n - 1), { s: 10, c: MU });
        })
        .join('') +
      pf(400, 85, 420, 85, BLAU, 2) +
      rr(420, 70, 40, 30, ROT, ROT) +
      t(440, 90, '120 Ω', { s: 10, b: true, c: '#fff' }) +
      t(440, 124, 'Abschluss', { s: 10, c: MU }) +
      t(235, 30, 'Linie (Daisy Chain), keine Abzweige ohne Splitter', { s: 12, b: true }) +
      t(235, 160, 'nächste Startadresse = Startadresse + Kanalzahl', { s: 12, b: true, c: BLAU }) +
      t(235, 178, '1 Universe = 512 Kanäle, je 0–255', { s: 11, c: MU }),
  ),

  entfernungsgesetz: svg(
    460,
    240,
    k(40, 110, 10, '#f7d34a', OCKER) +
      p('M48 108 L420 15 M48 112 L420 205', OCKER, 1, 'none', ' stroke-dasharray="3 4"') +
      [
        [1, 120, 'E'],
        [2, 210, 'E/4'],
        [3, 300, 'E/9'],
      ]
        .map(([n, x, e]) => {
          const h = (x - 40) * 0.5;
          return l(x, 110 - h / 2, x, 110 + h / 2, INK, 3) + t(x, 110 + h / 2 + 16, n + ' m', { s: 11, c: MU }) + t(x + 6, 110 - h / 2 - 6, e, { s: 13, b: true, c: ROT, a: 'start' });
        })
        .join('') +
      t(230, 228, 'E = I / r²  · doppelter Abstand: ein Viertel der Beleuchtungsstärke', { s: 12, b: true }),
  ),

  lichtgroessen: svg(
    460,
    220,
    k(80, 70, 12, '#f7d34a', OCKER) +
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4;
        return pf(80 + 18 * Math.cos(a), 70 + 18 * Math.sin(a), 80 + 40 * Math.cos(a), 70 + 40 * Math.sin(a), OCKER, 1.5);
      }).join('') +
      t(80, 140, 'Lichtstrom Φ', { s: 12, b: true }) +
      t(80, 156, 'Lumen (lm)', { s: 10, c: MU }) +
      t(80, 169, 'alles Licht der Lampe', { s: 10, c: MU }) +
      k(230, 50, 12, '#f7d34a', OCKER) +
      poly([[236, 58], [270, 120], [200, 120]], '#f7d34a55', OCKER, 1) +
      pf(232, 64, 236, 116, ROT, 2) +
      t(230, 140, 'Lichtstärke I', { s: 12, b: true }) +
      t(230, 156, 'Candela (cd)', { s: 10, c: MU }) +
      t(230, 169, 'in eine Richtung', { s: 10, c: MU }) +
      k(380, 40, 12, '#f7d34a', OCKER) +
      poly([[380, 50], [420, 110], [340, 110]], '#f7d34a55', OCKER, 1) +
      l(330, 112, 430, 112, INK, 4) +
      t(380, 140, 'Beleuchtungsstärke E', { s: 12, b: true }) +
      t(380, 156, 'Lux (lx) = lm/m²', { s: 10, c: MU }) +
      t(380, 169, 'auf der Fläche', { s: 10, c: MU }) +
      t(230, 202, 'E = Φ / A   ·   E = I / r²', { s: 13, b: true, c: BLAU }),
  ),

  farbtemperatur: svg(
    460,
    170,
    `<defs><linearGradient id="kt" x1="0" x2="1"><stop offset="0" stop-color="#ff8a2a"/><stop offset="0.3" stop-color="#ffc479"/><stop offset="0.55" stop-color="#fff4e6"/><stop offset="0.75" stop-color="#e8f0ff"/><stop offset="1" stop-color="#a9c6ff"/></linearGradient></defs>` +
      rr(30, 50, 400, 36, 'url(#kt)', MU) +
      [
        [1900, 'Kerze'],
        [3200, 'Halogen'],
        [5600, 'Tageslicht'],
        [8000, 'bedeckter Himmel'],
      ]
        .map(([kv, n], i) => {
          const x = 30 + ((kv - 1500) / 8500) * 400;
          return l(x, 86, x, 98, INK, 1.5) + t(x, 112, kv + ' K', { s: 11, b: true }) + t(x, 126, n, { s: 10, c: MU });
        })
        .join('') +
      t(30, 38, 'warm, rötlich', { s: 11, a: 'start', c: ROT }) +
      t(430, 38, 'kalt, bläulich', { s: 11, a: 'end', c: BLAU }) +
      t(230, 156, 'Mired = 1 000 000 / K  (Filterwerte addieren sich)', { s: 12, b: true }),
  ),

  phasenanschnitt: (() => {
    const sx = (x) => 40 + x * 360; // x 0..1 = eine Periode
    const sy = (v) => 95 - 60 * v;
    const sin = (x) => Math.sin(2 * Math.PI * x);
    const flaeche = (a, b) => {
      let d = `M${rund(sx(a))} ${sy(0)}`;
      for (let i = 0; i <= 30; i++) {
        const x = a + ((b - a) * i) / 30;
        d += ` L${rund(sx(x))} ${rund(sy(sin(x)))}`;
      }
      return `<path d="${d} L${rund(sx(b))} ${sy(0)} Z" fill="#f7d34a"/>`;
    };
    return svg(
      440,
      200,
      l(40, 95, 410, 95, MU, 1) +
        flaeche(0.2, 0.5) +
        flaeche(0.7, 1) +
        p(kurve((x) => sy(sin((x - 40) / 360)), 40, 400), GRAU, 1.5, 'none', ' stroke-dasharray="4 3"') +
        l(sx(0.2), sy(0), sx(0.2), sy(sin(0.2)), ROT, 2) +
        l(sx(0.7), sy(0), sx(0.7), sy(sin(0.7)), ROT, 2) +
        t(sx(0.2), 176, 'Zündzeitpunkt', { s: 11, c: ROT }) +
        pf(sx(0.2), 164, sx(0.2), 100, ROT, 1) +
        t(sx(0.36), 74, 'Strom fließt', { s: 11, b: true }) +
        t(220, 194, 'Später zünden = weniger Leistung = dunkler', { s: 12, b: true }),
    );
  })(),

  'licht-positionen': svg(
    460,
    250,
    r(40, 36, 380, 150, HELL, HELL) +
      t(410, 54, 'Bühne von oben', { s: 10, c: MU, a: 'end' }) +
      t(230, 236, 'Publikum', { s: 12, b: true, c: MU }) +
      k(230, 110, 16, '#fff', INK, 2) +
      t(230, 115, 'D', { s: 13, b: true }) +
      // Gegenlicht
      k(230, 30, 9, ROT, ROT) +
      pf(230, 42, 230, 90, ROT, 2) +
      t(244, 28, 'Gegenlicht: trennt vom Hintergrund', { s: 11, b: true, c: ROT, a: 'start' }) +
      // Seitenlicht
      k(60, 110, 9, GRUEN, GRUEN) +
      pf(72, 110, 210, 110, GRUEN, 2) +
      t(56, 134, 'Seitenlicht', { s: 11, b: true, c: GRUEN, a: 'start' }) +
      t(56, 147, 'Plastizität (Tanz)', { s: 9, c: MU, a: 'start' }) +
      // Führungslicht
      k(140, 205, 9, OCKER, OCKER) +
      pf(148, 196, 216, 124, OCKER, 2) +
      t(128, 209, 'Führungslicht', { s: 11, b: true, c: OCKER, a: 'end' }) +
      t(128, 222, '≈ 45° von vorn', { s: 9, c: MU, a: 'end' }) +
      // Aufhelllicht
      k(320, 205, 9, BLAU, BLAU) +
      pf(312, 196, 244, 124, BLAU, 2) +
      t(332, 209, 'Aufhelllicht', { s: 11, b: true, c: BLAU, a: 'start' }) +
      t(332, 222, 'Gegenseite, schwächer', { s: 9, c: MU, a: 'start' }),
  ),

  profilscheinwerfer: svg(
    470,
    190,
    p('M30 40 Q80 30 116 60 L116 120 Q80 150 30 140 Z', INK, 1.8, '#fff') +
      k(62, 90, 10, '#f7d34a', OCKER) +
      t(70, 164, 'Lampe und', { s: 10, c: MU }) +
      t(70, 176, 'Ellipsenspiegel', { s: 10, c: MU }) +
      l(150, 52, 150, 128, ROT, 4) +
      t(150, 30, 'Gate: Schieber,', { s: 10, c: ROT }) +
      t(150, 42, 'Gobo, Iris', { s: 10, c: ROT }) +
      p('M116 60 L380 60 M116 120 L380 120', INK, 1.5) +
      p('M260 50 Q272 90 260 130 Q248 90 260 50 Z', BLAU, 1.5, '#dbe7f5') +
      p('M330 50 Q342 90 330 130 Q318 90 330 50 Z', BLAU, 1.5, '#dbe7f5') +
      t(295, 150, 'Linsen (Zoom, Fokus)', { s: 10, c: BLAU }) +
      p('M380 60 L455 30 M380 120 L455 150', OCKER, 1.2, 'none', ' stroke-dasharray="4 3"') +
      t(300, 180, 'Das Gate wird scharf abgebildet: harte Kanten, Gobos', { s: 11, b: true }),
  ),

  abtastung: svg(
    460,
    210,
    (() => {
      const f = (x) => 100 - 55 * Math.sin(((x - 40) / 380) * 2 * Math.PI) * (0.7 + 0.3 * Math.cos(((x - 40) / 380) * 6 * Math.PI));
      const q = (v) => 100 - Math.round((100 - v) / 15) * 15;
      let s = '';
      for (let y = 25; y <= 175; y += 15) s += l(40, y, 420, y, HELL, 1);
      s += p(kurve(f, 40, 420), GRAU, 1.5);
      let treppe = '';
      for (let i = 0; i <= 19; i++) {
        const x = 40 + i * 20;
        const v = q(f(x));
        s += l(x, 100, x, v, BLAU, 1.5) + k(x, v, 3, BLAU, BLAU);
        treppe += (i ? ' L' : 'M') + x + ' ' + v + ' L' + (x + 20) + ' ' + v;
      }
      s += p(treppe, ROT, 1.5);
      return s + pf(40, 186, 60, 186, MU, 1) + t(64, 190, 'Abtastabstand = 1 / Abtastrate', { s: 10, c: MU, a: 'start' }) + t(420, 190, 'Stufen = Quantisierung (Bittiefe)', { s: 10, c: ROT, a: 'end' }) + t(230, 204, 'Abtastrate mindestens doppelt so hoch wie die höchste Frequenz', { s: 11, b: true });
    })(),
  ),

  osi: svg(
    460,
    300,
    [
      ['7', 'Anwendung', 'Application', 'HTTP, Art-Net, sACN'],
      ['6', 'Darstellung', 'Presentation', 'Kodierung, Verschlüsselung'],
      ['5', 'Sitzung', 'Session', 'Verbindung steuern'],
      ['4', 'Transport', 'Transport', 'TCP, UDP, Ports'],
      ['3', 'Vermittlung', 'Network', 'IP-Adresse, Router'],
      ['2', 'Sicherung', 'Data Link', 'MAC-Adresse, Switch, VLAN'],
      ['1', 'Bitübertragung', 'Physical', 'Kabel, Stecker, Hub'],
    ]
      .map(([n, de, en, bsp], i) => {
        const y = 14 + i * 38;
        const c = i < 3 ? BLAU : i < 4 ? OCKER : i < 6 ? GRUEN : INK;
        return rr(20, y, 34, 32, c, c) + t(37, y + 21, n, { s: 14, b: true, c: '#fff' }) + rr(60, y, 380, 32, '#fff') + t(70, y + 20, de, { s: 12, b: true, a: 'start' }) + t(180, y + 20, en, { s: 11, a: 'start', c: MU, i: true }) + t(430, y + 20, bsp, { s: 10, a: 'end', c });
      })
      .join('') + t(230, 290, 'Merksatz von 1 nach 7: Please Do Not Throw Salami Pizza Away', { s: 11, c: MU }),
  ),

  subnetz: svg(
    460,
    200,
    t(230, 28, '192.168.10.25 / 24  (Maske 255.255.255.0)', { s: 13, b: true }) +
      ['192', '168', '10', '25'].map((n, i) => rr(40 + i * 98, 44, 90, 40, i < 3 ? '#dbe7f5' : '#d9ecdf', i < 3 ? BLAU : GRUEN) + t(85 + i * 98, 70, n, { s: 16, b: true })).join('') +
      pf2(40, 100, 326, 100, BLAU, 1.5) +
      t(183, 118, 'Netzanteil: 24 Bit', { s: 12, b: true, c: BLAU }) +
      t(375, 118, 'Host: 8 Bit', { s: 12, b: true, c: GRUEN }) +
      t(230, 152, 'Hosts = 2^(32 − 24) − 2 = 254', { s: 13, b: true }) +
      t(230, 172, '.0 = Netzadresse   ·   .255 = Broadcast', { s: 11, c: MU }),
  ),

  projektion: svg(
    460,
    220,
    rr(30, 80, 50, 34, '#fff') +
      k(80, 97, 6, '#f7d34a', OCKER) +
      p('M86 97 L380 30 M86 97 L380 164', OCKER, 1.2, 'none', ' stroke-dasharray="4 3"') +
      l(380, 30, 380, 164, INK, 5) +
      pf2(86, 206, 378, 206, MU, 1.2) +
      t(232, 200, 'Projektionsabstand', { s: 11, c: MU }) +
      pf2(400, 32, 400, 162, ROT, 1.2) +
      t(408, 92, 'Bild-', { s: 11, c: ROT, a: 'start' }) +
      t(408, 106, 'breite', { s: 11, c: ROT, a: 'start' }) +
      t(55, 70, 'Projektor', { s: 11 }) +
      t(24, 144, 'Projektionsverhältnis', { s: 12, b: true, c: BLAU, a: 'start' }) +
      t(24, 160, '= Abstand / Bildbreite', { s: 12, b: true, c: BLAU, a: 'start' }) +
      t(24, 178, 'z. B. 1,5 : 1 und 4 m Bild → 6 m Abstand', { s: 10, c: MU, a: 'start' }),
  ),

  bildwinkel: svg(
    460,
    190,
    rr(20, 80, 40, 30, '#fff') +
      p('M60 95 L420 20 M60 95 L420 170', GRUEN, 1.5) +
      p('M60 95 L420 70 M60 95 L420 120', ROT, 2) +
      t(420, 16, 'Weitwinkel (kurze Brennweite): großer Bildwinkel', { s: 11, c: GRUEN, a: 'end' }) +
      t(420, 100, 'Tele (lange Brennweite)', { s: 11, c: ROT, a: 'end' }) +
      t(230, 186, 'Blende zu (große Blendenzahl) = weniger Licht, mehr Schärfentiefe', { s: 11, b: true }),
  ),

  'pegel-abstand': svg(
    460,
    200,
    k(40, 90, 9, INK, INK) +
      [
        [1, 100, 90],
        [2, 94, 160],
        [4, 88, 260],
        [8, 82, 400],
      ]
        .map(([m, db, x], i) => {
          const d = x - 40;
          const a = Math.asin(Math.min(0.95, 55 / d));
          const x1 = 40 + d * Math.cos(a);
          return `<path d="M${rund(x1)} ${rund(90 - d * Math.sin(a))} A${d} ${d} 0 0 1 ${rund(x1)} ${rund(90 + d * Math.sin(a))}" fill="none" stroke="${BLAU}" stroke-width="1.8" opacity="${1 - i * 0.18}"/>` + t(x, 164, m + ' m', { s: 11, c: MU }) + t(x, 24, db + ' dB', { s: 12, b: true, c: BLAU });
        })
        .join('') +
      t(230, 190, 'Punktquelle: Abstand verdoppeln = −6 dB · Linienquelle im Nahfeld: −3 dB', { s: 11, b: true }),
  ),

  richtcharakteristik: (() => {
    const polar = (cx, cy, a, R) => {
      let d = '';
      for (let i = 0; i <= 180; i++) {
        const th = (i / 180) * 2 * Math.PI;
        const rr0 = Math.abs(a + (1 - a) * Math.cos(th)) * R;
        d += (i ? ' L' : 'M') + rund(cx + rr0 * Math.sin(th)) + ' ' + rund(cy - rr0 * Math.cos(th));
      }
      return d;
    };
    return svg(
      460,
      210,
      [
        [80, 1, 'Kugel', 'Druckempfänger'],
        [230, 0.5, 'Niere', 'Rückseite gedämpft'],
        [380, 0, 'Acht', 'seitlich unempfindlich'],
      ]
        .map(([x, a, n, e]) => k(x, 90, 55, 'none', HELL, 1) + k(x, 90, 27, 'none', HELL, 1) + l(x, 30, x, 150, HELL, 1) + p(polar(x, 90, a, 55), BLAU, 2.2, '#2f6fb322') + pf(x, 22, x, 36, ROT, 2) + t(x, 172, n, { s: 13, b: true }) + t(x, 188, e, { s: 10, c: MU }))
        .join('') + t(230, 204, 'Pfeil = Einsprechrichtung (0°)', { s: 10, c: ROT }),
    );
  })(),

  kompressor: svg(
    420,
    240,
    l(50, 200, 380, 200, MU, 1) +
      l(50, 200, 50, 20, MU, 1) +
      t(215, 226, 'Eingangspegel', { s: 11, c: MU }) +
      `<text x="20" y="110" text-anchor="middle" font-size="11" fill="${MU}" transform="rotate(-90 20 110)">Ausgangspegel</text>` +
      strich(50, 200, 230, 20, GRAU) +
      t(214, 30, '1:1', { s: 11, c: GRAU, a: 'end' }) +
      l(50, 200, 170, 80, BLAU, 2.5) +
      l(170, 80, 370, 30, BLAU, 2.5) +
      strich(170, 80, 170, 200, ROT) +
      t(170, 214, 'Threshold', { s: 11, b: true, c: ROT }) +
      t(300, 70, 'Ratio 4:1', { s: 12, b: true, c: BLAU }) +
      t(300, 86, '4 dB mehr rein = 1 dB mehr raus', { s: 10, c: MU }) +
      t(130, 178, 'unter Threshold: unverändert', { s: 10, c: MU, a: 'start' }),
  ),

  wellenlaenge: svg(
    460,
    170,
    l(30, 80, 430, 80, MU, 1) +
      p(kurve((x) => 80 - 40 * Math.sin(((x - 30) / 160) * 2 * Math.PI), 30, 430), BLAU, 2.2) +
      strich(70, 40, 70, 130, ROT) +
      strich(230, 40, 230, 130, ROT) +
      pf2(70, 130, 230, 130, ROT, 1.5) +
      t(150, 148, 'Wellenlänge λ', { s: 12, b: true, c: ROT }) +
      t(340, 140, 'λ = c / f', { s: 15, b: true }) +
      t(340, 158, 'Schall in Luft: c ≈ 343 m/s', { s: 10, c: MU }),
  ),

  hebel: svg(
    460,
    200,
    poly([[230, 112], [214, 142], [246, 142]], HELL, INK) +
      l(60, 106, 400, 106, INK, 6) +
      pf(80, 30, 80, 100, ROT, 2.5) +
      t(80, 24, 'F₁', { s: 14, b: true, c: ROT }) +
      r(370, 70, 30, 30, OCKER, INK) +
      pf(385, 100, 385, 170, BLAU, 2.5) +
      t(400, 170, 'F₂', { s: 14, b: true, c: BLAU, a: 'start' }) +
      pf2(80, 160, 228, 160, MU, 1) +
      t(155, 176, 'Kraftarm a₁', { s: 11, c: MU }) +
      pf2(232, 160, 383, 160, MU, 1) +
      t(305, 176, 'Lastarm a₂', { s: 11, c: MU }) +
      t(230, 194, 'F₁ · a₁ = F₂ · a₂   (Drehmoment M = F · a)', { s: 13, b: true }),
  ),

  anschlagwinkel: svg(
    460,
    240,
    l(40, 30, 420, 30, INK, 4) +
      p('M130 30 L230 150 L330 30', INK, 2.2) +
      strich(230, 30, 230, 150, MU) +
      p('M230 110 A40 40 0 0 0 204 119', ROT, 1.5) +
      t(212, 104, 'β', { s: 14, b: true, c: ROT }) +
      r(195, 150, 70, 40, OCKER, INK) +
      pf(230, 190, 230, 226, BLAU, 2.5) +
      t(240, 222, 'G', { s: 13, b: true, c: BLAU, a: 'start' }) +
      t(300, 90, 'F je Strang', { s: 11, b: true, a: 'start' }) +
      t(440, 130, 'F = G / (n · cos β)', { s: 13, b: true, a: 'end' }) +
      t(440, 150, 'β = 45°: F ≈ 0,71 · G', { s: 11, c: MU, a: 'end' }) +
      t(440, 166, 'β = 60°: F = G (Grenze)', { s: 11, c: ROT, a: 'end' }) +
      t(20, 130, 'β zur Senkrechten', { s: 11, c: MU, a: 'start' }) +
      t(20, 146, 'messen', { s: 11, c: MU, a: 'start' }),
  ),

  bridle: svg(
    460,
    230,
    l(30, 30, 430, 30, INK, 4) +
      p('M100 30 L280 140 L400 30', INK, 2.2) +
      k(100, 30, 6, ROT, ROT) +
      k(400, 30, 6, ROT, ROT) +
      t(100, 22, 'Punkt A', { s: 11, b: true }) +
      t(400, 22, 'Punkt B', { s: 11, b: true }) +
      l(280, 140, 280, 190, INK, 2.2) +
      k(280, 140, 5, '#fff', INK) +
      r(255, 190, 50, 26, OCKER, INK) +
      t(280, 208, 'Last', { s: 11, b: true }) +
      t(180, 104, 'langer Schenkel', { s: 10, c: MU, a: 'end' }) +
      t(350, 104, 'kurzer Schenkel', { s: 10, c: MU, a: 'start' }) +
      t(130, 160, 'Punkt B (näher an der Last,', { s: 11, b: true, c: ROT }) +
      t(130, 175, 'kurzer Schenkel) trägt mehr', { s: 11, b: true, c: ROT }) +
      t(130, 198, 'Winkel an der Spitze', { s: 10, c: MU }) +
      t(130, 211, 'max. 120°, besser ≤ 90°', { s: 10, c: MU }),
  ),

  flaschenzug: svg(
    440,
    240,
    l(60, 20, 260, 20, INK, 4) +
      k(130, 50, 18, '#fff') +
      k(190, 50, 18, '#fff') +
      k(130, 160, 18, '#fff') +
      k(190, 160, 18, '#fff') +
      p('M112 50 V160 M148 50 V160 M172 50 V160 M208 50 V130', INK, 1.5) +
      p('M148 160 A18 18 0 0 0 112 160 M208 160 A18 18 0 0 0 172 160', INK, 1.5) +
      l(160, 20, 160, 32, INK, 3) +
      l(160, 178, 160, 196, INK, 2) +
      r(130, 196, 60, 30, OCKER, INK) +
      t(160, 216, 'G', { s: 13, b: true }) +
      pf(226, 50, 226, 120, ROT, 2.5) +
      t(234, 116, 'F', { s: 14, b: true, c: ROT, a: 'start' }) +
      t(340, 80, 'F = G / n', { s: 16, b: true }) +
      t(340, 100, 'n = tragende Stränge', { s: 11, c: MU }) +
      t(340, 120, 'hier n = 4', { s: 11, c: MU }) +
      t(340, 150, 'Zugweg = Hubweg · n', { s: 12, b: true, c: BLAU }) +
      t(340, 168, '(Reibung nicht gerechnet)', { s: 10, c: MU }),
  ),

  leiter: svg(
    440,
    240,
    l(260, 20, 260, 220, INK, 3) +
      l(20, 220, 420, 220, INK, 2) +
      p('M150 220 L272 36', OCKER, 4) +
      p('M164 220 L286 36', OCKER, 4) +
      [1, 2, 3, 4, 5, 6, 7].map((i) => l(150 + i * 15.25, 220 - i * 23, 164 + i * 15.25, 220 - i * 23, OCKER, 3)).join('') +
      p('M196 220 A40 40 0 0 0 175 183', ROT, 1.5) +
      t(205, 206, '65°–75°', { s: 12, b: true, c: ROT, a: 'start' }) +
      pf2(300, 60, 300, 38, BLAU, 1.2) +
      t(306, 52, 'mind. 1 m über', { s: 11, c: BLAU, a: 'start' }) +
      t(306, 66, 'Austrittsstelle', { s: 11, c: BLAU, a: 'start' }) +
      t(306, 120, 'Ellenbogenprobe:', { s: 11, b: true, a: 'start' }) +
      t(306, 134, 'Arm waagerecht berührt', { s: 10, c: MU, a: 'start' }) +
      t(306, 147, 'die Sprosse', { s: 10, c: MU, a: 'start' }),
  ),

  gantt: svg(
    460,
    220,
    ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'].map((d, i) => t(150 + i * 50, 24, d, { s: 11, c: MU }) + l(125 + i * 50, 30, 125 + i * 50, 180, HELL, 1)).join('') +
      [
        ['Planung', 0, 1.5, BLAU],
        ['Material', 1, 1.5, BLAU],
        ['Transport', 2.5, 0.5, OCKER],
        ['Aufbau', 3, 1.5, GRUEN],
        ['Show', 4.5, 0.5, ROT],
        ['Abbau', 5, 0.8, GRUEN],
      ]
        .map(([n, s, d, c], i) => {
          const y = 40 + i * 22;
          return t(115, y + 13, n, { s: 11, a: 'end' }) + rr(125 + s * 50, y, d * 50, 16, c, c);
        })
        .join('') +
      p('M200 48 V64 H216', MU, 1.2) + spitze(200, 64, 222, 64, MU, 1.2) +
      poly([[350, 176], [358, 184], [350, 192], [342, 184]], ROT, ROT) +
      t(364, 188, 'Meilenstein: Show', { s: 10, a: 'start', c: ROT }) +
      t(230, 212, 'Balken = Dauer · Pfeil = Abhängigkeit · Raute = Meilenstein', { s: 11, b: true }),
  ),

  kalkulation: svg(
    460,
    230,
    [
      ['Material, Miete', 60],
      ['Personal', 70],
      ['Gemeinkosten', 40],
    ]
      .map(([n, h], i, a) => {
        const y = 190 - a.slice(0, i + 1).reduce((s, x) => s + x[1], 0);
        return r(40, y, 100, h, HELL, MU) + t(90, y + h / 2 + 4, n, { s: 10 });
      })
      .join('') +
      t(90, 208, 'Selbstkosten', { s: 11, b: true }) +
      t(160, 110, '+', { s: 18, b: true, c: MU }) +
      r(180, 20, 100, 30, '#d9ecdf', GRUEN) +
      t(230, 40, 'Gewinn', { s: 11, b: true, c: GRUEN }) +
      r(180, 50, 100, 140, HELL, MU) +
      t(230, 124, 'Selbstkosten', { s: 10, c: MU }) +
      t(230, 208, 'Angebot netto', { s: 11, b: true }) +
      t(300, 110, '+', { s: 18, b: true, c: MU }) +
      r(320, 20, 100, 26, '#dbe7f5', BLAU) +
      t(370, 38, '19 % USt', { s: 10, b: true, c: BLAU }) +
      r(320, 46, 100, 144, HELL, MU) +
      t(370, 124, 'Netto', { s: 10, c: MU }) +
      t(370, 208, 'Brutto an Kunden', { s: 11, b: true }) +
      t(230, 226, 'Rabatt und Skonto mindern den Preis, der beim Kunden ankommt', { s: 10, c: MU }),
  ),

  konjunktur: (() => {
    const f = (x) => 100 - 55 * Math.sin(((x - 30) / 400) * 2 * Math.PI + 0.3) - (x - 30) * 0.06;
    return svg(
      460,
      210,
      strich(30, 100, 430, 76, MU) +
        t(432, 94, 'Trend', { s: 10, c: MU, a: 'end' }) +
        p(kurve(f, 30, 430), BLAU, 2.5) +
        t(36, 114, 'Aufschwung', { s: 12, b: true, c: GRUEN, a: 'start' }) +
        t(111, 28, 'Boom', { s: 12, b: true, c: ROT }) +
        t(236, 64, 'Abschwung', { s: 12, b: true, c: OCKER, a: 'start' }) +
        t(311, 162, 'Tief (Depression)', { s: 12, b: true, c: BLAU }) +
        t(230, 198, 'Konjunkturzyklus: Schwankungen um den Wachstumstrend (BIP)', { s: 11, c: MU }),
    );
  })(),

  'magisches-viereck': svg(
    460,
    230,
    poly([[230, 44], [330, 115], [230, 186], [130, 115]], '#fff', INK, 2) +
      t(230, 22, 'Stabiles Preisniveau', { s: 12, b: true }) +
      t(230, 36, 'Inflation um 2 %', { s: 10, c: MU }) +
      t(340, 112, 'Hoher', { s: 12, b: true, a: 'start' }) +
      t(340, 127, 'Beschäftigungsstand', { s: 10, c: MU, a: 'start' }) +
      t(230, 204, 'Außenwirtschaftliches Gleichgewicht', { s: 12, b: true }) +
      t(230, 218, 'Export und Import im Lot', { s: 10, c: MU }) +
      t(120, 112, 'Stetiges', { s: 12, b: true, a: 'end' }) +
      t(120, 127, 'Wachstum (BIP)', { s: 10, c: MU, a: 'end' }) +
      t(230, 112, 'Stabilitätsgesetz', { s: 11, b: true, c: BLAU }) +
      t(230, 127, '1967', { s: 10, c: MU }),
  ),

  sozialversicherung: svg(
    470,
    220,
    poly([[20, 50], [235, 14], [450, 50]], HELL, INK) +
      t(235, 44, 'Sozialversicherung', { s: 13, b: true }) +
      [
        ['Kranken-', 'Krankenkasse'],
        ['Pflege-', 'Pflegekasse'],
        ['Renten-', 'DRV'],
        ['Arbeitsl.-', 'Bundesagentur'],
        ['Unfall-', 'Berufsgenoss.'],
      ]
        .map(([n, tr], i) => {
          const x = 30 + i * 84;
          return r(x, 56, 74, 110, i === 4 ? '#f8e3c6' : '#fff') + t(x + 37, 100, n, { s: 11, b: true }) + t(x + 37, 114, 'versicherung', { s: 10 }) + t(x + 37, 150, tr, { s: 9, c: MU });
        })
        .join('') +
      r(20, 166, 430, 10, HELL) +
      t(235, 196, 'Beiträge je zur Hälfte Arbeitnehmer und Arbeitgeber', { s: 11, b: true }) +
      t(235, 212, 'Unfallversicherung zahlt der Arbeitgeber allein', { s: 11, c: OCKER }),
  ),

  kommunikationsquadrat: svg(
    460,
    230,
    rr(150, 40, 160, 160, '#fff', INK) +
      t(230, 122, 'Nachricht', { s: 13, b: true }) +
      t(230, 32, 'Sachinhalt', { s: 12, b: true, c: BLAU }) +
      t(230, 56, 'Worüber informiere ich?', { s: 9, c: MU }) +
      t(230, 216, 'Beziehung', { s: 12, b: true, c: ROT }) +
      t(230, 192, 'Was halte ich von dir?', { s: 9, c: MU }) +
      `<text x="132" y="120" text-anchor="middle" font-size="12" font-weight="bold" fill="${GRUEN}" transform="rotate(-90 132 120)">Selbstoffenbarung</text>` +
      `<text x="326" y="120" text-anchor="middle" font-size="12" font-weight="bold" fill="${OCKER}" transform="rotate(90 326 120)">Appell</text>` +
      t(68, 110, 'Sender', { s: 12, b: true }) +
      t(68, 126, '4 Schnäbel', { s: 10, c: MU }) +
      t(396, 110, 'Empfänger', { s: 12, b: true }) +
      t(396, 126, '4 Ohren', { s: 10, c: MU }) +
      t(68, 150, 'Schulz von Thun', { s: 9, c: MU }),
  ),

  spannungsfall: svg(
    460,
    200,
    r(20, 70, 60, 50, '#fff') +
      t(50, 100, '230 V', { s: 11, b: true }) +
      l(80, 84, 380, 84, '#7a4a26', 3) +
      l(80, 106, 380, 106, BLAU, 3) +
      r(380, 70, 60, 50, '#fff') +
      t(410, 100, '≈ 223 V', { s: 11, b: true, c: ROT }) +
      pf2(80, 140, 380, 140, MU, 1) +
      t(230, 134, 'Länge l (Hin- und Rückleiter: 2 · l)', { s: 11, c: MU }) +
      t(230, 60, 'Leitung wirkt als Widerstand', { s: 11, c: MU }) +
      t(230, 172, 'ΔU = 2 · l · I · cos φ / (κ · A)', { s: 13, b: true }) +
      t(230, 190, 'κ Kupfer = 56 m/(Ω·mm²) · Grenze meist 3 %', { s: 11, c: MU }),
  ),

  ladungssicherung: svg(
    460,
    200,
    l(20, 150, 210, 150, INK, 4) +
      r(60, 90, 110, 60, OCKER, INK) +
      p('M50 150 L70 88 L160 88 L180 150', ROT, 2.2) +
      pf(115, 70, 115, 86, ROT, 2) +
      t(115, 30, 'Niederzurren', { s: 12, b: true }) +
      t(115, 46, 'drückt auf die Fläche,', { s: 10, c: MU }) +
      t(115, 58, 'Reibung hält', { s: 10, c: MU }) +
      l(250, 150, 440, 150, INK, 4) +
      r(290, 90, 110, 60, OCKER, INK) +
      p('M260 150 L290 110 M430 150 L400 110', BLAU, 2.2) +
      t(345, 30, 'Direktzurren', { s: 12, b: true }) +
      t(345, 46, 'Gurt hält die Ladung', { s: 10, c: MU }) +
      t(345, 58, 'direkt an Zurrpunkten', { s: 10, c: MU }) +
      t(230, 184, 'Formschluss (lückenlos an der Bordwand) ist am besten', { s: 12, b: true }),
  ),
};
