// Wischen über die Wortwabe: Welche Felder sind gemeint, wenn der Finger darüber zieht? Ohne Oberfläche.
// Auf dem Weg zu einem Feld liegen oft andere. Gemeint ist ein Feld, wenn das Wischen dort anfängt oder aufhört,
// wenn der Finger darin abbiegt oder kurz bleibt. Wer länger bleibt, bekommt den Buchstaben doppelt.
export const BLEIB = 170; // ms
export const DOPPEL = 800;
const KNICK = 35; // Grad

const winkel = (a, b) => {
  const la = Math.hypot(...a);
  const lb = Math.hypot(...b);
  if (!la || !lb) return 0;
  return (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (la * lb)))) * 180) / Math.PI;
};
const weg = (a, b) => [b[0] - a[0], b[1] - a[1]];

// orte: Mittelpunkte der Felder [x, y], r: so nah an der Mitte gilt der Finger als auf dem Feld.
// onFeld(i): Feld i gilt. Liefert { punkt(x, y, t), uhr(t), ende(), aktiv() }, aktiv: schon über ein zweites Feld gezogen?
export function wischen(orte, r, onFeld) {
  let hier = null; // { i, rein, raus, ab, mal } Feld unter dem Finger oder das letzte
  let drauf = false;
  let vorher = null; // Punkt, an dem der Finger das Feld davor verlassen hat
  let letzter = null;
  let aktiv = false;
  const gilt = (f) => {
    if (!f.mal) {
      f.mal = 1;
      onFeld(f.i);
    }
  };
  const feldBei = (p) => orte.findIndex((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) <= r);
  const schritt = (p, t) => {
    const i = feldBei(p);
    if (hier && i === hier.i) {
      // Wer das Feld verlässt und gleich zurückkommt, meint es nicht noch einmal
      hier.raus = p;
      if (!drauf) hier.ab = t;
      drauf = true;
      return;
    }
    if (i < 0) {
      drauf = false;
      return;
    }
    if (hier) {
      if (!aktiv) {
        aktiv = true;
        gilt(hier);
      }
      if (!hier.mal && vorher && winkel(weg(vorher, hier.rein), weg(hier.raus, p)) > KNICK) gilt(hier);
      vorher = hier.raus;
    }
    hier = { i, rein: p, raus: p, ab: t, mal: 0 };
    drauf = true;
  };
  return {
    // Schnelle Bewegungen kommen in großen Sprüngen an: dazwischen in kleinen Schritten nachziehen
    punkt(x, y, t) {
      const ziel = [x, y];
      if (letzter) {
        const d = weg(letzter, ziel);
        const n = Math.ceil(Math.hypot(...d) / (r / 4));
        for (let k = 1; k < n; k++) schritt([letzter[0] + (d[0] * k) / n, letzter[1] + (d[1] * k) / n], t);
      }
      schritt(ziel, t);
      letzter = ziel;
      this.uhr(t);
    },
    uhr(t) {
      if (!aktiv || !drauf) return;
      if (t - hier.ab >= BLEIB) gilt(hier);
      if (hier.mal === 1 && t - hier.ab >= DOPPEL) {
        hier.mal = 2;
        onFeld(hier.i);
      }
    },
    ende() {
      if (aktiv) gilt(hier);
      return aktiv;
    },
    aktiv: () => aktiv,
  };
}
