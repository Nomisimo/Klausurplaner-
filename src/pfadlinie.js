// Form des Lernpfads und Plätze für die Deko daneben. Alles hängt nur am Schlüssel des Lernfelds (kern):
// Jeder Abschnitt läuft anders, beim nächsten Öffnen sitzt aber jede Station wieder an derselben Stelle.
// x zählt ab der Mitte, y ab der Oberkante des Abschnitts.
const UEBER = 60; // läuft unter den Kopfbalken weiter, damit das Band über die Lernfelder hinweg ganz bleibt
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

// Weiche Linie durch alle Punkte. Gibt auch Punkte auf der Linie zurück, damit die Deko ihr ausweichen kann.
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

const LEER = { punkte: [], d: '', spur: [], hoehe: 0, ende: 0 };

// Am PC: Reihen mit zwei bis vier Stationen in ungleichen Abständen, dazwischen Kehren, mal mit Station und mal ohne.
// start: wo das Band aus dem Abschnitt darüber ankommt. weiter: darunter folgt noch ein Abschnitt.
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
    const hoch = r(von(228, 268));
    const letzter = alle[alle.length - 1];
    if (da >= anzahl) {
      letzter.titel = dir > 0 ? 'rechts' : 'links';
      if (letzter.x * dir > 260) letzter.titel = 'oben';
      break;
    }
    // Vor der Kehre steht der Name oben, sonst liefe das Band hindurch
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
  return fertig(alle, start, weiter, 100);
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
  for (let i = 0; i < anzahl; i++) {
    if (i) {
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
  return fertig(alle, start, weiter, 62);
}

function fertig(alle, start, weiter, unten) {
  const punkte = alle.filter((p) => !p.nurWeg);
  const letzter = punkte[punkte.length - 1];
  const hoehe = Math.max(...punkte.map((p) => p.y)) + unten;
  const weg = [{ x: start === undefined ? punkte[0].x : start, y: -UEBER, t: [0, 1] }, ...alle];
  if (weiter) weg.push({ x: letzter.x, y: hoehe + UEBER, t: [0, 1] });
  return { punkte, ...linie(weg), hoehe, ende: letzter.x };
}

// Plätze für die Deko links und rechts vom Weg. halb: halbe Breite der Fläche. Über den Rand ragen darf sie ein Stück.
// Ergebnis: [{ x, y, g (Größe), w (Drehung), n (laufende Nummer) }] für Motive und [{ x, y, g, n }] für Funken.
export function dekoPlaetze(form, { halb, breit = false, kern = '' }) {
  const z = wuerfel('deko' + kern);
  const von = (a, b) => a + z() * (b - a);
  // Belegt: Stationen und ihre Namen als Rechtecke, dazu Platz für Antje neben der Station
  const belegt = [];
  for (const p of form.punkte) {
    belegt.push([p.x - 48, p.y - 48, p.x + 48, p.y + 48]);
    const b = breit ? 190 : Math.min(150, halb - 24);
    const k = breit ? 56 : 42;
    if (p.titel === 'rechts') belegt.push([p.x + k, p.y - 32, p.x + k + b, p.y + 32]);
    else if (p.titel === 'links') belegt.push([p.x - k - b, p.y - 32, p.x - k, p.y + 32]);
    else if (p.titel === 'oben') belegt.push([p.x - 95, p.y - 100, p.x + 95, p.y - 44]);
    else belegt.push([p.x - 95, p.y + 44, p.x + 95, p.y + 100]);
  }
  const band = breit ? 22 : 15;
  const frei = (x, y, g) => {
    const h = g / 2;
    if (belegt.some(([a, b, c, d]) => x + h > a && x - h < c && y + h > b && y - h < d)) return false;
    return !form.spur.some((s) => Math.abs(s.x - x) < h + band && Math.abs(s.y - y) < h + band);
  };
  const setzen = (x, y, g, luft) => belegt.push([x - g / 2 - luft, y - g / 2 - luft, x + g / 2 + luft, y + g / 2 + luft]);
  const motive = [];
  const funken = [];
  const schritt = breit ? 104 : 74;
  const [klein, gross] = breit ? [66, 124] : [40, 78];
  let n = 0;
  for (let y0 = 0; y0 < form.hoehe; y0 += schritt) {
    for (const seite of z() < 0.5 ? [-1, 1] : [1, -1]) {
      // Erst groß versuchen, dann kleiner. Außen wird zuerst probiert.
      for (let v = 0; v < 26; v++) {
        const g = r(Math.max(klein, gross - (gross - klein) * (v / 25 + von(0, 0.75))));
        const x = r(seite * (halb - g * 0.36 - (breit ? von(0, halb * 0.75) * (v / 25) : von(0, 1) * v * 2.4)));
        const y = r(Math.min(form.hoehe - g * 0.45, Math.max(g * 0.5, y0 + von(0, schritt))));
        if (!frei(x, y, g * 0.94)) continue;
        motive.push({ x, y, g, w: r(von(-11, 11)), n: n++ });
        setzen(x, y, g, breit ? 20 : 5);
        break;
      }
    }
  }
  // Am PC ist auch zwischen den Reihen Platz
  for (let v = 0; breit && v < form.hoehe / 4; v++) {
    const g = r(von(56, 84));
    const x = r(von(-halb, halb) * 0.85);
    const y = r(von(g * 0.6, form.hoehe - g * 0.6));
    if (!frei(x, y, g + 16)) continue;
    motive.push({ x, y, g, w: r(von(-11, 11)), n: n++ });
    setzen(x, y, g, 34);
  }
  const viele = r((form.hoehe * halb) / (breit ? 15000 : 9000));
  for (let i = 0; i < viele * 3 && funken.length < viele; i++) {
    const g = r(von(7, breit ? 18 : 14));
    const x = r(von(-halb, halb));
    const y = r(von(8, form.hoehe - 8));
    if (!frei(x, y, g + 8)) continue;
    funken.push({ x, y, g, n: i });
    setzen(x, y, g, 12);
  }
  return { motive, funken };
}

// Gewellter Rand hinter der Deko, links und rechts je eine Fläche
export function dekoRand(hoehe, { halb, breit = false, kern = '' }) {
  const z = wuerfel('rand' + kern);
  const tief = breit ? [30, 130] : [14, 62];
  return [-1, 1]
    .map((seite) => {
      const aussen = seite * (halb + 2);
      let y = 0;
      let d = `M ${aussen} 0`;
      while (y < hoehe) {
        let l = (breit ? 130 : 90) + z() * (breit ? 170 : 110);
        if (hoehe - y - l < 70) l = hoehe - y; // kein schmaler Rest am Ende
        const x = r(seite * (halb - tief[0] - z() * (tief[1] - tief[0]) * 1.33));
        d += ` C ${x} ${r(y + l * 0.1)} ${x} ${r(y + l * 0.9)} ${aussen} ${r(y + l)}`;
        y += l;
      }
      return d + ' Z';
    })
    .join(' ');
}
