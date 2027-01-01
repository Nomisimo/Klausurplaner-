// Form des Lernpfads und Plätze für die ein, zwei Szenen daneben. Alles hängt nur am Schlüssel des Lernfelds (kern):
// Jeder Abschnitt läuft anders, beim nächsten Öffnen sitzt aber jede Station wieder an derselben Stelle.
// x zählt ab der Mitte, y ab der Oberkante des Abschnitts.
const LUECKE = 30; // Abstand bis zum nächsten Kopf (padding-bottom von .pfad-abschnitt)
const LUFT = 8; // so weit vor dem Kopf hört die Linie auf
const OBEN = 146;
export const RAND_PC = 400; // weiter außen sitzt am PC keine Station
export const RAND_HANDY = 96;

const r = Math.round;

// Zufall mit festem Start: gleicher Text, gleiche Folge
export function wuerfel(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Weiche Linie durch alle Punkte. Gibt auch Punkte auf der Linie zurück, damit die Szenen ihr ausweichen können.
function linie(pts) {
  const teile = [`M ${r(pts[0].x)} ${r(pts[0].y)}`];
  const spur = [];
  const richtung = (i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return pts[i].t || [(b.x - a.x) / l, (b.y - a.y) / l];
  };
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const g = Math.hypot(b.x - a.x, b.y - a.y) * 0.38;
    const ta = richtung(i - 1);
    const tb = richtung(i);
    const c = [a.x + ta[0] * g, a.y + ta[1] * g, b.x - tb[0] * g, b.y - tb[1] * g];
    teile.push(`C ${c.map(r).join(' ')} ${r(b.x)} ${r(b.y)}`);
    for (let s = 0; s < 1; s += 0.125) {
      const u = 1 - s;
      const m = (p, q, v, w) => u * u * u * p + 3 * u * u * s * q + 3 * u * s * s * v + s * s * s * w;
      spur.push({ x: m(a.x, c[0], c[2], b.x), y: m(a.y, c[1], c[3], b.y) });
    }
  }
  return { d: teile.join(' '), spur };
}

// Kurze Abschnitte bekommen eine Szene, längere zwei
const wieViele = (anzahl) => (anzahl >= 7 ? 2 : anzahl >= 2 ? 1 : 0);

const LEER = { punkte: [], szenen: [], d: '', spur: [], hoehe: 0, ende: 0 };

// Am PC: Reihen mit zwei bis vier Stationen in ungleichen Abständen, dazwischen Kehren, mal mit Station und mal ohne.
// start: wo die Linie aus dem Abschnitt darüber ankommt. weiter: darunter folgt noch ein Abschnitt.
// titel: wo der Name steht (unten, oben, links, rechts)
export function pfadForm(anzahl, start, weiter = false, kern = '') {
  if (!anzahl) return { ...LEER, ende: start || 0 };
  const z = wuerfel('pc' + kern);
  const von = (a, b) => a + z() * (b - a);
  let dir = start === undefined ? (z() < 0.5 ? 1 : -1) : start > 0 ? -1 : 1;
  const alle = [];
  let y = OBEN;
  let da = 0;
  let oben = 0;
  while (da < anzahl) {
    const n = Math.min(anzahl - da, 2 + Math.floor(z() * 3));
    const halb = n === 4 ? von(315, 340) : n === 3 ? von(215, 320) : von(120, 230);
    const mitte = von(-1, 1) * Math.min(90, 345 - halb);
    const wackeln = n === 4 ? 14 : 24;
    for (let j = 0; j < n; j++) {
      const x = n === 1 ? dir * von(-260, 120) : mitte + dir * (-halb + (2 * halb * j) / (n - 1)) + von(-wackeln, wackeln);
      alle.push({ x: r(x), y: Math.max(j ? 0 : oben, r(y + von(-32, 32))), titel: 'unten' });
    }
    da += n;
    const hoch = r(von(250, 300));
    const letzter = alle[alle.length - 1];
    if (da >= anzahl) {
      letzter.titel = dir > 0 ? 'rechts' : 'links';
      if (letzter.x * dir > 260) letzter.titel = 'oben';
      break;
    }
    // Vor der Kehre steht der Name oben, sonst liefe die Linie hindurch
    letzter.titel = 'oben';
    if (z() < 0.45) {
      const ky = r(y + hoch / 2);
      letzter.y = Math.min(letzter.y, ky - 120); // Abstand zur Station in der Kehre, auch darunter
      oben = ky + 120;
      alle.push({ x: r(dir * von(375, RAND_PC)), y: ky, titel: dir > 0 ? 'links' : 'rechts', t: [0, 1] });
      da++;
    } else alle.push({ x: r(dir * Math.min(RAND_PC, Math.abs(letzter.x * dir + von(120, 170)))), y: r(y + hoch / 2), t: [0, 1], nurWeg: true });
    dir = -dir;
    y += hoch;
  }
  let form = fertig(alle, start, weiter, 100);
  let szenen = szenenPlaetze(form, wieViele(anzahl), z);
  if (!szenen.length && wieViele(anzahl)) {
    // Kurzer Abschnitt ohne freie Stelle: unten Platz schaffen
    form = fertig(alle, start, weiter, 270);
    szenen = szenenPlaetze(form, 1, z);
  }
  return { ...form, szenen };
}

// Am Handy: nach unten in ungleichen Schritten. Zwischen den Stationen schwingt der Weg weiter aus, sie sitzen also auch innen.
export function pfadHandy(anzahl, start, weiter = false, kern = '') {
  if (!anzahl) return { ...LEER, ende: start || 0 };
  const z = wuerfel('handy' + kern);
  const von = (a, b) => a + z() * (b - a);
  const alle = [];
  let x = r(von(-RAND_HANDY, RAND_HANDY));
  let y = 58;
  let sinn = x > 0 ? -1 : 1;
  // Nach diesen Stationen ist neben dem Weg Platz für eine Szene
  const n = wieViele(anzahl);
  const nach = new Set(Array.from({ length: n }, (_, i) => Math.floor(((i + von(0.25, 0.75)) * (anzahl - 1)) / n)));
  const szenen = [];
  for (let i = 0; i < anzahl; i++) {
    if (i && nach.has(i - 1)) {
      // Beide Stationen und der Bogen dazwischen auf einer Seite, die Szene auf der anderen
      const seite = x > 0 ? -1 : 1;
      const hoch = r(von(186, 204));
      szenen.push({ x: seite * 122, y: r(y + hoch / 2), g: 128 });
      alle.push({ x: r(-seite * von(45, 120)), y: r(y + hoch / 2), nurWeg: true });
      x = r(-seite * von(8, RAND_HANDY));
      y += hoch;
    } else if (i) {
      const alt = x;
      if (z() < 0.55) sinn = -sinn;
      const schritt = von(36, 150);
      if (Math.abs(x + sinn * schritt) > RAND_HANDY) sinn = -sinn;
      x = r(Math.max(-RAND_HANDY, Math.min(RAND_HANDY, x + sinn * schritt)));
      const schwung = z() < 0.6;
      const hoch = r(schwung ? von(112, 136) : von(94, 112));
      if (schwung) alle.push({ x: r(Math.max(-130, Math.min(130, (alt + x) / 2 + (z() < 0.5 ? -1 : 1) * von(34, 70)))), y: r(y + hoch / 2), nurWeg: true });
      y += hoch;
    }
    // Der Name steht dort, wo mehr Platz ist
    alle.push({ x, y, titel: x > 0 ? 'links' : 'rechts' });
  }
  return { ...fertig(alle, start, weiter, 62), szenen };
}

function fertig(alle, start, weiter, unten) {
  const punkte = alle.filter((p) => !p.nurWeg);
  const letzter = punkte[punkte.length - 1];
  const hoehe = Math.max(...punkte.map((p) => p.y)) + unten;
  const weg = [{ x: start === undefined ? punkte[0].x : start, y: LUFT, t: [0, 1] }, ...alle];
  if (weiter) weg.push({ x: letzter.x, y: hoehe + LUECKE - LUFT, t: [0, 1] });
  return { punkte, ...linie(weg), hoehe, ende: letzter.x };
}

// Am PC: die größten freien Stellen neben Weg, Stationen und Namen, weit genug auseinander
const HALB = 470;
function szenenPlaetze({ punkte, spur, hoehe }, anzahl, z) {
  const belegt = punkte.flatMap((p) => {
    const name = { rechts: [56, -32, 246, 32], links: [-246, -32, -56, 32], oben: [-95, -100, 95, -44], unten: [-95, 44, 95, 100] }[p.titel];
    return [[-52, -52, 52, 52], name].map(([a, b, c, d]) => [p.x + a, p.y + b, p.x + c, p.y + d]);
  });
  const frei = (x, y, h) => !belegt.some(([a, b, c, d]) => x + h > a && x - h < c && y + h > b && y - h < d) && !spur.some((s) => Math.abs(s.x - x) < h + 14 && Math.abs(s.y - y) < h + 14);
  const szenen = [];
  for (let g = 210; g >= 120 && szenen.length < anzahl; g -= 15) {
    for (let v = 0; v < 160 && szenen.length < anzahl; v++) {
      const x = r((z() * 2 - 1) * (HALB - g / 2));
      const y = r(g / 2 + 4 + z() * (hoehe - g));
      if (frei(x, y, g / 2) && szenen.every((s) => Math.hypot(s.x - x, s.y - y) > 330)) szenen.push({ x, y, g });
    }
  }
  return szenen;
}
