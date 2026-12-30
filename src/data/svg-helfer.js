// Zeichenhelfer für Schaubilder als SVG-Text (lexikon-grafiken.js, formel-grafiken.js).
// Heller Grund, dunkle Linien, Rot/Blau/Grün/Ocker als Akzente.

export const INK = '#1b1b1b';
export const MU = '#6b6660';
export const ROT = '#b3483f';
export const BLAU = '#2f6fb3';
export const GRUEN = '#3d8a5a';
export const OCKER = '#c98a1b';
export const GRAU = '#8a8580';
export const HELL = '#ece7df';

export const FONT = `font-family="system-ui,-apple-system,'Segoe UI',sans-serif"`;
export const rund = (n) => Math.round(n * 10) / 10;

export const svg = (w, h, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${FONT} font-size="12" fill="${INK}"><rect width="${w}" height="${h}" rx="8" fill="#faf8f5"/>${inner}</svg>`;

// Text: o.a Ausrichtung (start|middle|end), o.s Größe, o.b fett, o.c Farbe, o.i kursiv
export const t = (x, y, s, o = {}) =>
  `<text x="${rund(x)}" y="${rund(y)}" text-anchor="${o.a || 'middle'}"${o.s ? ` font-size="${o.s}"` : ''}${o.b ? ' font-weight="bold"' : ''}${o.i ? ' font-style="italic"' : ''}${o.c ? ` fill="${o.c}"` : ''}>${s}</text>`;
export const l = (x1, y1, x2, y2, c = INK, w = 1.8, extra = '') => `<line x1="${rund(x1)}" y1="${rund(y1)}" x2="${rund(x2)}" y2="${rund(y2)}" stroke="${c}" stroke-width="${w}"${extra}/>`;
// Pfeil mit eigener Spitze (Marker färben sich in Bildern nicht überall mit)
export const spitze = (x1, y1, x2, y2, c, w) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 5 + w * 1.5;
  const q = (d) => [x2 - h * Math.cos(a + d), y2 - h * Math.sin(a + d)];
  return `<polygon points="${[[x2, y2], q(0.42), q(-0.42)].map((z) => z.map(rund).join(',')).join(' ')}" fill="${c}"/>`;
};
export const pf = (x1, y1, x2, y2, c = INK, w = 1.8) => l(x1, y1, x2, y2, c, w) + spitze(x1, y1, x2, y2, c, w);
export const pf2 = (x1, y1, x2, y2, c = INK, w = 1.8) => pf(x1, y1, x2, y2, c, w) + spitze(x2, y2, x1, y1, c, w);
export const strich = (x1, y1, x2, y2, c = MU, w = 1.2) => l(x1, y1, x2, y2, c, w, ' stroke-dasharray="4 3"');
export const r = (x, y, w, h, f = 'none', s = INK, o = '') => `<rect x="${rund(x)}" y="${rund(y)}" width="${rund(w)}" height="${rund(h)}" fill="${f}" stroke="${s}" stroke-width="1.5"${o}/>`;
export const rr = (x, y, w, h, f, s = INK) => r(x, y, w, h, f, s, ' rx="6"');
export const k = (x, y, rad, f = 'none', s = INK, w = 1.5) => `<circle cx="${rund(x)}" cy="${rund(y)}" r="${rund(rad)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
export const p = (d, s = INK, w = 1.8, f = 'none', extra = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
export const poly = (pts, f, s = INK, w = 1.5) => `<polygon points="${pts.map((q) => q.map(rund).join(',')).join(' ')}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;

// Kurve aus Punkten
export const kurve = (f, x0, x1, n = 120) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += (i ? ' L' : 'M') + rund(x) + ' ' + rund(f(x));
  }
  return d;
};
