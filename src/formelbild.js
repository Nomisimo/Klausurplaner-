// Formeln als Bild fürs ausfüllbare PDF: KaTeX setzt im Browser, die Lage jedes Zeichens wird gemessen
// und auf eine Leinwand gezeichnet. Kein foreignObject, weil Safari solche Bilder nicht wieder herausgibt.
//
//   const s = formelSetzer();
//   await s.formel(tex, fett) → [kasten, …]   je Stück, vor dem die Zeile umbrechen darf
//   await s.wort(text, fett)  → [kasten]      Wort mit Zeichen, die der PDF-Schrift fehlen (Ω, √, →)
//   s.ende()                                  Messfläche wieder entfernen
//
// kasten: { id, png, breite, x, hoch, tief, bildBreite }, Maße in em (mal Schriftgröße), hoch/tief ab Grundlinie.
import katex from 'katex';

const PX = 48; // Pixel je em, bei 11 pt gut 300 dpi
const SCHRIFT = 'Helvetica, Arial, sans-serif';

function zeichne(teile, breite) {
  if (!teile.length) return { breite: breite / PX, hoch: 0, tief: 0 };
  const links = Math.floor(Math.min(...teile.map((t) => t.l))) - 1;
  const rechts = Math.ceil(Math.max(...teile.map((t) => t.r))) + 1;
  const oben = Math.floor(Math.min(...teile.map((t) => t.o))) - 1;
  const unten = Math.ceil(Math.max(...teile.map((t) => t.u))) + 1;
  const c = document.createElement('canvas');
  c.width = rechts - links;
  c.height = unten - oben;
  const g = c.getContext('2d');
  g.fillStyle = g.strokeStyle = '#000';
  g.translate(-links, -oben);
  for (const t of teile) {
    g.save();
    t.male(g);
    g.restore();
  }
  return { png: c.toDataURL('image/png'), breite: breite / PX, x: links / PX, hoch: -oben / PX, tief: unten / PX, bildBreite: c.width / PX };
}

function textTeil(g, text, font, x, y, fett) {
  g.font = font;
  const m = g.measureText(text);
  return {
    l: x - m.actualBoundingBoxLeft,
    r: x + m.actualBoundingBoxRight,
    o: y - m.actualBoundingBoxAscent,
    u: y + m.actualBoundingBoxDescent,
    male: (z) => {
      z.font = font;
      z.fillText(text, x, y);
      if (fett) {
        z.lineWidth = 1.2;
        z.strokeText(text, x, y);
      }
    },
  };
}

// Wurzelhaken und große Klammern sind bei KaTeX SVG-Pfade, die rechts abgeschnitten werden
function svgTeil(svg, x0, y0) {
  const r = svg.getBoundingClientRect();
  const a = (svg.closest('.hide-tail') || svg).getBoundingClientRect();
  const [vx, vy, vw, vh] = (svg.getAttribute('viewBox') || `0 0 ${r.width} ${r.height}`).split(/[\s,]+/).map(Number);
  const art = svg.getAttribute('preserveAspectRatio') || '';
  const kx = r.width / vw;
  const ky = r.height / vh;
  const k = art.includes('slice') ? Math.max(kx, ky) : Math.min(kx, ky);
  const l = Math.max(r.left, a.left) - x0;
  const re = Math.min(r.right, a.right) - x0;
  const o = Math.max(r.top, a.top) - y0;
  const u = Math.min(r.bottom, a.bottom) - y0;
  const pfade = [...svg.querySelectorAll('path')].map((p) => p.getAttribute('d'));
  return {
    l, r: re, o, u,
    male: (g) => {
      g.beginPath();
      g.rect(l, o, re - l, u - o);
      g.clip();
      g.translate(r.left - x0, r.top - y0);
      g.scale(art === 'none' ? kx : k, art === 'none' ? ky : k);
      g.translate(-vx, -vy);
      for (const d of pfade) g.fill(new Path2D(d));
    },
  };
}

export function formelSetzer() {
  const flaeche = document.createElement('div');
  flaeche.setAttribute('aria-hidden', 'true');
  flaeche.style.cssText = `position:absolute;left:0;top:0;width:20000px;visibility:hidden;pointer-events:none;color:#000;font:${PX}px ${SCHRIFT};white-space:nowrap;letter-spacing:normal;text-align:left`;
  const halter = document.createElement('div');
  halter.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden';
  halter.append(flaeche);
  document.body.append(halter);
  const mess = document.createElement('canvas').getContext('2d');
  const fertig = new Map();
  let nr = 0;

  const grundlinie = (vor) => {
    const p = document.createElement('span');
    p.style.cssText = 'display:inline-block;width:0;height:0;margin:0;padding:0';
    vor(p);
    return p;
  };

  async function setze(tex, fett) {
    flaeche.innerHTML = katex.renderToString(tex, { throwOnError: false, strict: 'ignore', output: 'html' });
    for (const el of flaeche.querySelectorAll('.mord.text')) el.style.fontFamily = SCHRIFT;
    const fonts = new Set();
    const kaesten = [...flaeche.querySelectorAll('.katex-base')].map((base) => {
      const texte = [];
      const lauf = document.createTreeWalker(base, NodeFilter.SHOW_TEXT);
      while (lauf.nextNode()) if (lauf.currentNode.data.replace(/[\s\u200b\u00a0]/g, '')) texte.push(lauf.currentNode);
      return {
        base,
        null: grundlinie((p) => base.append(p)),
        texte: texte.map((n) => {
          const cs = getComputedStyle(n.parentElement);
          const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          fonts.add(font);
          return { n, font, y: grundlinie((p) => n.before(p)) };
        }),
      };
    });
    // Erst messen, wenn die Schriften da sind, sonst stimmen die Breiten nicht
    await Promise.all([...fonts].map((f) => document.fonts.load(f).catch(() => 0)));
    return kaesten.map(({ base, null: nullpunkt, texte }) => {
      const b = base.getBoundingClientRect();
      const y0 = nullpunkt.getBoundingClientRect().bottom;
      const teile = texte.map(({ n, font, y }) => {
        const r = document.createRange();
        r.selectNodeContents(n);
        return textTeil(mess, n.data, font, r.getBoundingClientRect().left - b.left, y.getBoundingClientRect().bottom - y0, fett);
      });
      for (const el of base.querySelectorAll('.frac-line, .overline-line, .underline-line, .rule')) {
        const r = el.getBoundingClientRect();
        const h = Math.max(r.height, 1.5);
        const [l, o] = [r.left - b.left, r.top - y0];
        teile.push({ l, r: l + r.width, o, u: o + h, male: (g) => g.fillRect(l, o, r.width, h) });
      }
      for (const svg of base.querySelectorAll('svg')) teile.push(svgTeil(svg, b.left, y0));
      return zeichne(teile, b.width);
    });
  }

  const merke = (schluessel, mache) => {
    if (!fertig.has(schluessel)) fertig.set(schluessel, mache().then((k) => k.map((x) => ({ ...x, id: ++nr }))));
    return fertig.get(schluessel);
  };

  return {
    formel: (tex, fett = false) => merke(`f${fett}${tex}`, () => setze(tex, fett)),
    wort: (text, fett = false) =>
      merke(`w${fett}${text}`, async () => {
        const font = `${fett ? 'bold ' : ''}${PX}px ${SCHRIFT}`;
        const t = textTeil(mess, text, font, 0, 0, false);
        return [zeichne([t], mess.measureText(text).width)];
      }),
    ende: () => halter.remove(),
  };
}
