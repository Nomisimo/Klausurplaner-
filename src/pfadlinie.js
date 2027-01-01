// Form des Lernpfads am PC: ein Band, das in weiten Bögen hin und her schwingt.
// Je Bogen liegen drei Stationen, eine vierte sitzt in der runden Kehre am Rand.
// x zählt ab der Mitte, y ab der Oberkante des Abschnitts.
const SEITE = 250; // Stationen links und rechts der Mitte
const KEHRE = 390; // Station außen in der Kehre
const ZEILE = 216; // Abstand zweier Bögen
const HUB = 16; // so weit hebt und senkt sich ein Bogen
const OBEN = 110;
const UEBER = 60; // läuft unter den Kopfbalken weiter, damit das Band über die Lernfelder hinweg ganz bleibt

const r = Math.round;

// start: wo das Band aus dem Abschnitt darüber ankommt. weiter: darunter folgt noch ein Abschnitt.
export function pfadForm(anzahl, start = -SEITE, weiter = false) {
  if (!anzahl) return { punkte: [], d: '', hoehe: 0, ende: start };
  const dir0 = start > 0 ? -1 : 1;
  const versatz = start === 0 ? 1 : 0;
  const punkte = Array.from({ length: anzahl }, (_, i) => {
    const n = i + versatz;
    const reihe = Math.floor(n / 4);
    const dir = reihe % 2 ? -dir0 : dir0;
    const s = n % 4;
    const y = OBEN + reihe * ZEILE;
    if (s === 3) return { x: dir * KEHRE, y: y + ZEILE / 2, kehre: true, dir, t: [0, 1] };
    return { x: dir * (s - 1) * SEITE, y: y + (1 - s) * HUB, kehre: false, dir, t: s === 1 ? [dir, -0.25] : [dir, 0] };
  });
  const kurve = (a, b) => {
    const dx = Math.abs(b.x - a.x);
    const dy = Math.abs(b.y - a.y);
    // In die Kehre und heraus ein Viertelbogen, dazwischen eine flache Welle.
    const griff = (p) => (a.kehre || b.kehre ? [dx * 0.56, dy * 0.56] : [dx * 0.4, dx * 0.4]).map((g, k) => g * p.t[k]);
    const [ax, ay] = griff(a);
    const [bx, by] = griff(b);
    return `C ${r(a.x + ax)} ${r(a.y + ay)} ${r(b.x - bx)} ${r(b.y - by)} ${b.x} ${b.y}`;
  };
  const erster = punkte[0];
  const letzter = punkte[anzahl - 1];
  const hoehe = letzter.y + (letzter.kehre ? 70 : 100);
  const teile = [`M ${start} ${-UEBER}`, start === erster.x ? `L ${erster.x} ${erster.y}` : `L ${start} 0 C ${start} ${r(erster.y * 0.7)} ${r((start + erster.x) / 2)} ${erster.y} ${erster.x} ${erster.y}`];
  for (let i = 1; i < anzahl; i++) teile.push(kurve(punkte[i - 1], punkte[i]));
  if (weiter) teile.push(`L ${letzter.x} ${hoehe + UEBER}`);
  return { punkte, d: teile.join(' '), hoehe, ende: letzter.x };
}

// Am Handy: Stationen abwechselnd links und rechts, seite sagt, wo der Titel steht (1 rechts, -1 links).
const HANDY_X = 66;
const HANDY_ZEILE = 100;
export function pfadHandy(anzahl) {
  const punkte = Array.from({ length: anzahl }, (_, i) => ({ x: i % 2 ? HANDY_X : -HANDY_X, y: 50 + i * HANDY_ZEILE, seite: i % 2 ? -1 : 1 }));
  const d = punkte.map((p, i) => (i ? `C ${punkte[i - 1].x} ${punkte[i - 1].y + HANDY_ZEILE * 0.62} ${p.x} ${p.y - HANDY_ZEILE * 0.62} ${p.x} ${p.y}` : `M ${p.x} ${p.y}`)).join(' ');
  return { punkte, d, hoehe: anzahl ? 50 + anzahl * HANDY_ZEILE - 40 : 0 };
}
