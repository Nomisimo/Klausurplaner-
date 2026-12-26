// Rechenwege für alle anderen Themen (Elektro, Licht, Medien, Ton, Sicherheit, Planung, Geld).
// Aufbau wie in rechenwege.js: Mini-Lektion plus Generator mit Schritten. Der letzte Schritt ist
// immer eine Zahl, die der Code selbst ausrechnet.

const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
const stufe = (rnd, min, max, schritt) => min + schritt * Math.floor(rnd() * (Math.round((max - min) / schritt) + 1));
const n = (v, d = 2) => Number(v).toLocaleString('de-DE', { maximumFractionDigits: d });
const rad = (g) => (g * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const lg = Math.log10;
const W3 = Math.sqrt(3);
const wahl = (t, optionen, loesung) => ({ t, art: 'wahl', optionen, loesung });
const zahl = (t, wert, einheit, groesse, loesung) => ({
  t,
  art: 'zahl',
  wert,
  einheit,
  groesse,
  loesung,
});
const uhr = (h) => `${((h % 24) + 24) % 24}:00 Uhr`;

export const GRUPPEN_ALLE = [
  { id: 'strom', name: 'Strom, Spannung, Widerstand (LF 1)' },
  { id: 'netz', name: 'Drehstrom, Leistung, Leitungen (LF 10)' },
  { id: 'schutz', name: 'Schutzmaßnahmen (LF 2, LF 10)' },
  { id: 'licht', name: 'Licht und DMX (LF 5)' },
  { id: 'medien', name: 'Video, Daten, Netzwerk (LF 6)' },
  { id: 'ton', name: 'Ton und Pegel (LF 1, LF 8)' },
  {
    id: 'sicherheit',
    name: 'Versammlungsstätte und Arbeitsschutz (LF 3, LF 11)',
  },
  { id: 'planung', name: 'Personal, Zeit, Transport (LF 4, LF 9)' },
  { id: 'geld', name: 'Kalkulation und WiSo (LF 9, WiSo)' },
];

export const RECHENWEGE_ALLE = [
  // ───────────────────────── Strom, Spannung, Widerstand
  {
    key: 'ohm',
    name: 'Ohmsches Gesetz',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Elektrische Grundgrößen',
    formel: 'U = R · I   I = U / R   R = U / I',
    zeichen: 'U Spannung in V, R Widerstand in Ω, I Strom in A',
    idee: 'Spannung treibt den Strom, der Widerstand bremst ihn. Wer zwei der drei Größen kennt, rechnet die dritte aus. Das Dreieck U oben, R und I unten hilft beim Umstellen.',
    vorgehen: ['Gegebene Größen mit Einheit herausschreiben.', 'Formel nach der gesuchten Größe umstellen (Dreieck: Gesuchtes abdecken).', 'Einsetzen, mA vorher in A umrechnen.'],
    fehler: ['mA nicht in A umgerechnet: 250 mA sind 0,25 A.', 'Falsch umgestellt: I = R / U statt I = U / R.'],
    merke: 'Mehr Widerstand bei gleicher Spannung heißt weniger Strom.',
    gen(rnd = Math.random) {
      const R = pick(rnd, [4, 8, 10, 12, 22, 47, 100, 150, 220, 470]);
      const I = pick(rnd, [0.2, 0.25, 0.5, 1.2, 1.5, 2, 2.5, 4]);
      const U = R * I;
      const was = pick(rnd, ['I', 'R', 'U']);
      if (was === 'I')
        return {
          q: `An einem Widerstand von ${n(R)} Ω liegen ${n(U)} V. Welcher Strom fließt?`,
          gegeben: [
            ['R', `${n(R)} Ω`],
            ['U', `${n(U)} V`],
          ],
          gesucht: 'I in A',
          schritte: [
            wahl('Formel nach I umgestellt', ['I = U / R', 'I = R / U', 'I = U · R'], 'Strom = Spannung geteilt durch Widerstand.'),
            zahl('Strom I in A', I, 'A', 'I', `I = ${n(U)} V / ${n(R)} Ω = ${n(I, 3)} A`),
          ],
          a: `I = U / R = ${n(U)} V / ${n(R)} Ω = ${n(I, 3)} A`,
        };
      if (was === 'R')
        return {
          q: `Durch ein Gerät fließen ${n(I)} A bei ${n(U)} V. Wie groß ist sein Widerstand?`,
          gegeben: [
            ['I', `${n(I)} A`],
            ['U', `${n(U)} V`],
          ],
          gesucht: 'R in Ω',
          schritte: [
            wahl('Formel nach R umgestellt', ['R = U / I', 'R = I / U', 'R = U · I'], 'Widerstand = Spannung geteilt durch Strom.'),
            zahl('Widerstand R in Ω', R, 'Ω', 'R', `R = ${n(U)} V / ${n(I)} A = ${n(R)} Ω`),
          ],
          a: `R = U / I = ${n(U)} V / ${n(I)} A = ${n(R)} Ω`,
        };
      return {
        q: `Durch einen Widerstand von ${n(R)} Ω fließen ${n(I)} A. Welche Spannung liegt an?`,
        gegeben: [
          ['R', `${n(R)} Ω`],
          ['I', `${n(I)} A`],
        ],
        gesucht: 'U in V',
        schritte: [wahl('Welche Formel?', ['U = R · I', 'U = R / I', 'U = I / R'], 'Spannung = Widerstand mal Strom.'), zahl('Spannung U in V', U, 'V', 'U', `U = ${n(R)} Ω · ${n(I)} A = ${n(U)} V`)],
        a: `U = R · I = ${n(R)} Ω · ${n(I)} A = ${n(U)} V`,
      };
    },
  },
  {
    key: 'leistung',
    name: 'Elektrische Leistung',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Elektrische Grundgrößen',
    formel: 'P = U · I   P = I² · R   P = U² / R',
    zeichen: 'P Leistung in W, U Spannung in V, I Strom in A, R Widerstand in Ω',
    idee: 'Leistung ist Spannung mal Strom. Mit dem Ohmschen Gesetz eingesetzt gibt es zwei weitere Formen: mit I² · R, wenn U fehlt, und mit U² / R, wenn I fehlt.',
    vorgehen: ['Schauen, welche zwei Größen gegeben sind.', 'Passende Form wählen: U und I → P = U · I; I und R → P = I² · R; U und R → P = U² / R.', 'Einsetzen, bei Strom gesucht: I = P / U.'],
    fehler: ['Bei P = I² · R das Quadrat vergessen.', 'Beim Strom aus der Leistung malgenommen statt geteilt.'],
    merke: 'Ein 1-kW-Scheinwerfer an 230 V zieht gut 4,3 A.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['I', 'IR', 'UR']);
      if (art === 'I') {
        const P = pick(rnd, [300, 500, 575, 650, 750, 1000, 1200, 2000, 2500]);
        const I = P / 230;
        return {
          q: `Ein Scheinwerfer nimmt an 230 V ${n(P)} W auf. Welcher Strom fließt?`,
          gegeben: [
            ['P', `${n(P)} W`],
            ['U', '230 V'],
          ],
          gesucht: 'I in A',
          schritte: [
            wahl('P = U · I nach I umgestellt', ['I = P / U', 'I = U / P', 'I = P · U'], 'Strom = Leistung durch Spannung.'),
            zahl('Strom I in A', I, 'A', 'I', `I = ${n(P)} W / 230 V = ${n(I, 2)} A`),
          ],
          a: `I = P / U = ${n(P)} W / 230 V = ${n(I, 2)} A`,
        };
      }
      if (art === 'IR') {
        const R = pick(rnd, [4, 8, 10, 20, 47, 100]);
        const I = pick(rnd, [0.5, 1, 1.5, 2, 2.5, 3]);
        const P = I * I * R;
        return {
          q: `Durch einen Widerstand von ${n(R)} Ω fließen ${n(I)} A. Welche Leistung wird umgesetzt?`,
          gegeben: [
            ['R', `${n(R)} Ω`],
            ['I', `${n(I)} A`],
          ],
          gesucht: 'P in W',
          schritte: [
            wahl('U ist nicht gegeben. Welche Form passt?', ['P = I² · R', 'P = U² / R', 'P = I · R'], 'Mit I und R: P = I² · R.'),
            zahl('Leistung P in W', P, 'W', 'P', `P = (${n(I)} A)² · ${n(R)} Ω = ${n(P)} W`),
          ],
          a: `P = I² · R = (${n(I)} A)² · ${n(R)} Ω = ${n(P)} W`,
        };
      }
      const R = pick(rnd, [4, 8, 16]);
      const U = pick(rnd, [10, 16, 20, 28, 40]);
      const P = (U * U) / R;
      return {
        q: `An einem ${n(R)}-Ω-Lautsprecher liegen ${n(U)} V (effektiv). Welche Leistung nimmt er auf?`,
        gegeben: [
          ['R', `${n(R)} Ω`],
          ['U', `${n(U)} V`],
        ],
        gesucht: 'P in W',
        schritte: [
          wahl('I ist nicht gegeben. Welche Form passt?', ['P = U² / R', 'P = I² · R', 'P = U / R'], 'Mit U und R: P = U² / R.'),
          zahl('Leistung P in W', P, 'W', 'P', `P = (${n(U)} V)² / ${n(R)} Ω = ${n(P)} W`),
        ],
        a: `P = U² / R = (${n(U)} V)² / ${n(R)} Ω = ${n(P)} W`,
      };
    },
  },
  {
    key: 'ladung-energie',
    name: 'Ladung, Energie, Kosten',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Elektrische Grundgrößen',
    formel: 'Q = I · t   W = P · t   Kosten = W · Preis',
    zeichen: 'Q Ladung in Ah (mAh), I Strom in A, t Zeit in h, W Energie in kWh, P Leistung in kW',
    idee: 'Ein Akku speichert Ladung: Strom mal Zeit. Ein Gerät verbraucht Energie: Leistung mal Zeit. Für die Stromrechnung wird die Energie in kWh mit dem Preis pro kWh malgenommen.',
    vorgehen: ['Einheiten angleichen: mA mit mAh, W in kW (÷ 1000), Minuten in h.', 'Laufzeit: t = Q / I. Energie: W = P · t.', 'Kosten: kWh · Preis pro kWh.'],
    fehler: ['W statt kW eingesetzt: 2000 W · 3 h sind 6 kWh, nicht 6000 kWh.', 'mA und Ah gemischt.'],
    merke: 'Akku-Laufzeit = Kapazität geteilt durch Stromaufnahme.',
    gen(rnd = Math.random) {
      if (rnd() < 0.5) {
        const C = pick(rnd, [1800, 2000, 2400, 2600, 3000]);
        const I = pick(rnd, [90, 120, 150, 180, 200, 250]);
        const t = C / I;
        return {
          q: `Ein Funkmikrofon zieht ${n(I)} mA aus einem Akku mit ${n(C)} mAh. Wie lange hält der Akku rechnerisch?`,
          gegeben: [
            ['Q', `${n(C)} mAh`],
            ['I', `${n(I)} mA`],
          ],
          gesucht: 't in h',
          schritte: [
            wahl('Welche Formel?', ['t = Q / I', 't = Q · I', 't = I / Q'], 'Q = I · t nach t umgestellt.'),
            zahl('Laufzeit t in h', t, 'h', 't', `t = ${n(C)} mAh / ${n(I)} mA = ${n(t, 2)} h`),
          ],
          a: `t = Q / I = ${n(C)} mAh / ${n(I)} mA = ${n(t, 2)} h`,
        };
      }
      const P = pick(rnd, [800, 1200, 2000, 2500, 5000, 12000]);
      const t = pick(rnd, [3, 4, 5, 6, 8, 10]);
      const preis = pick(rnd, [0.3, 0.32, 0.35, 0.4]);
      const W = (P / 1000) * t;
      const K = W * preis;
      return {
        q: `Eine Lichtanlage nimmt ${n(P)} W auf und läuft ${n(t)} h. Was kostet die Energie bei ${n(preis)} € pro kWh?`,
        gegeben: [
          ['P', `${n(P)} W`],
          ['t', `${n(t)} h`],
          ['Preis', `${n(preis)} €/kWh`],
        ],
        gesucht: 'Kosten in €',
        schritte: [
          zahl('Energie W in kWh', W, 'kWh', 'W', `W = ${n(P / 1000, 3)} kW · ${n(t)} h = ${n(W, 2)} kWh`),
          zahl('Kosten in €', K, '€', 'K', `${n(W, 2)} kWh · ${n(preis)} €/kWh = ${n(K, 2)} €`),
        ],
        a: `W = P · t = ${n(P / 1000, 3)} kW · ${n(t)} h = ${n(W, 2)} kWh; Kosten = ${n(W, 2)} kWh · ${n(preis)} € = ${n(K, 2)} €`,
      };
    },
  },
  {
    key: 'leiterwiderstand',
    name: 'Leitungswiderstand',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Leitungen und Steckverbinder',
    formel: 'Eine Ader: R = l / (κ · A)\nHin und zurück: R = 2 · l / (κ · A)',
    zeichen: 'R Leiterwiderstand in Ω, l einfache Länge in m, κ Leitfähigkeit (Kupfer 56 m/(Ω·mm²)), A Querschnitt in mm²',
    idee: 'Lange und dünne Leitungen haben mehr Widerstand. Beim Stromkreis fließt der Strom hin und zurück, deshalb zählt dann die doppelte Länge.',
    vorgehen: ['Klären: ein Leiter oder Hin- und Rückleiter (dann 2 · l).', 'κ für Kupfer: 56.', 'R = Länge / (κ · A) ausrechnen.'],
    fehler: ['Bei Hin- und Rückleiter die doppelte Länge vergessen.', 'A in m² statt mm² eingesetzt.'],
    merke: 'Doppelter Querschnitt, halber Widerstand.',
    gen(rnd = Math.random) {
      const l = pick(rnd, [10, 15, 20, 25, 30, 40, 50, 75, 100]);
      const A = pick(rnd, [1.5, 2.5, 4, 6, 10]);
      const beide = rnd() < 0.5;
      const L = beide ? 2 * l : l;
      const R = L / (56 * A);
      return {
        q: `Eine ${n(l)} m lange Kupferleitung hat ${n(A)} mm² Querschnitt. Wie groß ist ${beide ? 'der Widerstand von Hin- und Rückleiter zusammen' : 'der Widerstand eines Leiters'} (κ = 56 m/(Ω·mm²))?`,
        gegeben: [
          ['l', `${n(l)} m`],
          ['A', `${n(A)} mm²`],
          ['κ', '56 m/(Ω·mm²)'],
        ],
        gesucht: 'R in Ω',
        schritte: [
          wahl(
            'Mit welcher Länge rechnest du?',
            beide ? [`${n(2 * l)} m (hin und zurück)`, `${n(l)} m`, `${n(l / 2)} m`] : [`${n(l)} m (ein Leiter)`, `${n(2 * l)} m`, `${n(l / 2)} m`],
            beide ? 'Hin- und Rückleiter: doppelte Länge.' : 'Nur ein Leiter: einfache Länge.',
          ),
          zahl('Widerstand R in Ω', R, 'Ω', 'R', `R = ${n(L)} m / (56 · ${n(A)} mm²) = ${n(R, 4)} Ω`),
        ],
        a: `R = ${beide ? '2 · ' : ''}l / (κ · A) = ${n(L)} m / (56 m/(Ω·mm²) · ${n(A)} mm²) = ${n(R, 4)} Ω`,
      };
    },
  },
  {
    key: 'reihe',
    name: 'Reihenschaltung',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Reihen- und Parallelschaltung',
    formel: 'Gesamtwiderstand: R = R₁ + R₂ + …\nStrom: überall gleich\nTeilspannung: U₁ = R₁ · I',
    zeichen: 'R Gesamtwiderstand in Ω, I Strom in A, U₁ Teilspannung in V',
    idee: 'In Reihe fließt durch alle Bauteile derselbe Strom. Die Widerstände addieren sich, die Spannung teilt sich im Verhältnis der Widerstände auf.',
    vorgehen: ['Gesamtwiderstand: alle Widerstände addieren.', 'Strom: I = U / R_ges.', 'Teilspannung: U₁ = R₁ · I.'],
    fehler: ['Für die Teilspannung die Gesamtspannung genommen.', 'Kehrwerte addiert wie bei parallel.'],
    merke: 'Probe: Die Teilspannungen ergeben zusammen die Gesamtspannung.',
    gen(rnd = Math.random) {
      const R1 = pick(rnd, [10, 15, 22, 33, 47, 68, 100]);
      const R2 = pick(rnd, [12, 20, 27, 39, 56, 82, 120]);
      const U = pick(rnd, [12, 24, 48, 230]);
      const R = R1 + R2;
      const I = U / R;
      const U1 = R1 * I;
      return {
        q: `R₁ = ${n(R1)} Ω und R₂ = ${n(R2)} Ω liegen in Reihe an ${n(U)} V. Wie groß ist die Spannung an R₁?`,
        gegeben: [
          ['R₁', `${n(R1)} Ω`],
          ['R₂', `${n(R2)} Ω`],
          ['U', `${n(U)} V`],
        ],
        gesucht: 'U₁ in V',
        schritte: [
          zahl('Gesamtwiderstand R in Ω', R, 'Ω', 'R', `R = ${n(R1)} Ω + ${n(R2)} Ω = ${n(R)} Ω`),
          zahl('Strom I in A', I, 'A', 'I', `I = ${n(U)} V / ${n(R)} Ω = ${n(I, 3)} A`),
          zahl('Teilspannung U₁ in V', U1, 'V', 'U₁', `U₁ = ${n(R1)} Ω · ${n(I, 3)} A = ${n(U1, 2)} V`),
        ],
        a: `R = R₁ + R₂ = ${n(R)} Ω; I = U / R = ${n(I, 3)} A; U₁ = R₁ · I = ${n(U1, 2)} V`,
      };
    },
  },
  {
    key: 'parallel',
    name: 'Parallelschaltung',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Reihen- und Parallelschaltung',
    formel: 'Allgemein: 1/R = 1/R₁ + 1/R₂ + …\nZwei Widerstände: R = R₁ · R₂ / (R₁ + R₂)\nn gleiche Widerstände: R = R₁ / n',
    zeichen: 'R Gesamtwiderstand (Impedanz) in Ω, R₁, R₂ Einzelwiderstände in Ω, n Anzahl der gleichen Widerstände',
    idee: 'Parallel teilt sich der Strom auf mehrere Wege. Dadurch wird der Gesamtwiderstand kleiner als der kleinste Einzelwiderstand. Bei Lautsprechern heißt das: mehr Boxen parallel, kleinere Impedanz am Verstärker.',
    vorgehen: ['Bei zwei Widerständen: Produkt durch Summe.', 'Bei n gleichen: Einzelwert durch n.', 'Bei mehr: Kehrwerte addieren, Ergebnis wieder umkehren.'],
    fehler: ['Am Ende den Kehrwert nicht wieder umgedreht.', 'Widerstände einfach addiert.'],
    merke: 'Probe: Das Ergebnis ist immer kleiner als der kleinste Einzelwiderstand.',
    gen(rnd = Math.random) {
      if (rnd() < 0.4) {
        const Z = pick(rnd, [4, 8, 16]);
        const k = pick(rnd, [2, 4]);
        const R = Z / k;
        return {
          q: `${k} gleiche Lautsprecher mit je ${n(Z)} Ω werden parallel an einen Verstärkerkanal geschaltet. Wie groß ist die Gesamtimpedanz?`,
          gegeben: [
            ['Z', `${n(Z)} Ω`],
            ['n', String(k)],
          ],
          gesucht: 'Z_ges in Ω',
          schritte: [
            wahl('Welche Formel?', ['Z_ges = Z / n', 'Z_ges = Z · n', 'Z_ges = Z + n'], 'n gleiche parallel: Einzelwert durch n.'),
            zahl('Gesamtimpedanz in Ω', R, 'Ω', 'Z', `Z_ges = ${n(Z)} Ω / ${k} = ${n(R)} Ω`),
          ],
          a: `Z_ges = Z / n = ${n(Z)} Ω / ${k} = ${n(R)} Ω`,
        };
      }
      const R1 = pick(rnd, [10, 20, 30, 40, 60, 100, 150]);
      let R2 = pick(rnd, [15, 20, 50, 60, 120, 200]);
      if (R2 === R1) R2 = R1 * 2;
      const R = (R1 * R2) / (R1 + R2);
      const U = 230;
      const I = U / R;
      return {
        q: `Zwei Widerstände R₁ = ${n(R1)} Ω und R₂ = ${n(R2)} Ω liegen parallel an ${U} V. Wie groß ist der Gesamtstrom?`,
        gegeben: [
          ['R₁', `${n(R1)} Ω`],
          ['R₂', `${n(R2)} Ω`],
          ['U', `${U} V`],
        ],
        gesucht: 'I in A',
        schritte: [
          wahl('Gesamtwiderstand von zwei parallelen Widerständen', ['R = R₁ · R₂ / (R₁ + R₂)', 'R = R₁ + R₂', 'R = (R₁ + R₂) / (R₁ · R₂)'], 'Produkt durch Summe.'),
          zahl('Gesamtwiderstand R in Ω', R, 'Ω', 'R', `R = ${n(R1)} · ${n(R2)} / (${n(R1)} + ${n(R2)}) = ${n(R, 2)} Ω`),
          zahl('Gesamtstrom I in A', I, 'A', 'I', `I = ${U} V / ${n(R, 2)} Ω = ${n(I, 2)} A`),
        ],
        a: `R = R₁ · R₂ / (R₁ + R₂) = ${n(R, 2)} Ω; I = U / R = ${n(I, 2)} A`,
      };
    },
  },
  {
    key: 'vorwiderstand',
    name: 'LED-Vorwiderstand',
    gruppe: 'strom',
    lf: 'lf1',
    topic: 'Reihen- und Parallelschaltung',
    formel: 'R_V = (U − U_F) / I',
    zeichen: 'R_V Vorwiderstand in Ω, U Betriebsspannung in V, U_F Durchlassspannung der LED in V, I LED-Strom in A',
    idee: 'Die LED braucht nur ihre Durchlassspannung. Der Rest muss am Vorwiderstand abfallen. Der Widerstand liegt in Reihe, also fließt derselbe Strom.',
    vorgehen: ['Restspannung: U − U_F.', 'Strom von mA in A umrechnen.', 'R_V = Restspannung / Strom.'],
    fehler: ['Ganze Betriebsspannung statt Restspannung genommen.', 'mA nicht in A umgerechnet (Ergebnis 1000-mal zu klein).'],
    merke: 'Am Vorwiderstand fällt ab, was die LED nicht braucht.',
    gen(rnd = Math.random) {
      const U = pick(rnd, [5, 9, 12, 24]);
      const Uf = pick(rnd, [1.8, 2, 2.1, 3.2, 3.4]);
      const I = pick(rnd, [10, 15, 20, 25, 30]);
      const dU = U - Uf;
      const R = dU / (I / 1000);
      return {
        q: `Eine LED (U_F = ${n(Uf)} V, I = ${n(I)} mA) soll an ${n(U)} V betrieben werden. Wie groß muss der Vorwiderstand sein?`,
        gegeben: [
          ['U', `${n(U)} V`],
          ['U_F', `${n(Uf)} V`],
          ['I', `${n(I)} mA`],
        ],
        gesucht: 'R_V in Ω',
        schritte: [
          zahl('Spannung am Vorwiderstand in V', dU, 'V', 'U_R', `U_R = ${n(U)} V − ${n(Uf)} V = ${n(dU)} V`),
          zahl('Vorwiderstand R_V in Ω', R, 'Ω', 'R_V', `R_V = ${n(dU)} V / ${n(I / 1000, 3)} A = ${n(R, 1)} Ω`),
        ],
        a: `R_V = (U − U_F) / I = ${n(dU)} V / ${n(I / 1000, 3)} A = ${n(R, 1)} Ω`,
      };
    },
  },

  // ───────────────────────── Drehstrom, Leistung, Leitungen
  {
    key: 'drehstrom',
    name: 'Drehstromleistung',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Drehstrom und Lastverteilung',
    formel: 'P = √3 · U · I · cos φ   I = P / (√3 · U · cos φ)',
    zeichen: 'P Wirkleistung in W, U = 400 V (Außenleiterspannung), I Strom je Außenleiter in A',
    idee: 'Beim Drehstrom arbeiten drei Außenleiter zusammen. Mit der Spannung zwischen zwei Außenleitern (400 V) kommt der Faktor √3 ≈ 1,73 dazu. So rechnest du, was ein CEE-Anschluss liefern kann oder welcher Strom je Außenleiter fließt.',
    vorgehen: ['U = 400 V, cos φ aus der Aufgabe (ohmsche Last: 1).', 'Leistung: √3 · 400 V · I · cos φ.', 'Strom: P / (√3 · 400 V · cos φ). kW vorher in W.'],
    fehler: ['230 V statt 400 V in die Drehstromformel gesetzt.', '√3 vergessen oder mit 3 gerechnet.'],
    merke: 'CEE 16 A ≈ 11 kW, CEE 32 A ≈ 22 kW, CEE 63 A ≈ 43,6 kW.',
    gen(rnd = Math.random) {
      if (rnd() < 0.5) {
        const I = pick(rnd, [16, 32, 63, 125]);
        const P = W3 * 400 * I;
        return {
          q: `Welche Leistung kann ein CEE-${I}-A-Anschluss (400 V, cos φ = 1) höchstens liefern? Gib das Ergebnis in kW an.`,
          gegeben: [
            ['U', '400 V'],
            ['I', `${I} A`],
            ['cos φ', '1'],
          ],
          gesucht: 'P in kW',
          schritte: [
            wahl('Welche Formel?', ['P = √3 · U · I · cos φ', 'P = U · I · cos φ', 'P = 3 · U · I'], 'Drehstrom: √3 mit 400 V.'),
            zahl('Leistung P in kW', P / 1000, 'kW', 'P', `P = 1,73 · 400 V · ${I} A = ${n(P / 1000, 2)} kW`),
          ],
          a: `P = √3 · U · I · cos φ = 1,732 · 400 V · ${I} A · 1 = ${n(P / 1000, 2)} kW`,
        };
      }
      const P = pick(rnd, [3, 4.5, 5.5, 7.5, 9, 12, 15]);
      const c = pick(rnd, [0.75, 0.8, 0.85, 0.9]);
      const I = (P * 1000) / (W3 * 400 * c);
      return {
        q: `Ein Drehstromverbraucher nimmt ${n(P)} kW bei cos φ = ${n(c)} an 400 V auf. Welcher Strom fließt je Außenleiter?`,
        gegeben: [
          ['P', `${n(P)} kW`],
          ['U', '400 V'],
          ['cos φ', n(c)],
        ],
        gesucht: 'I in A',
        schritte: [
          wahl('Formel nach I umgestellt', ['I = P / (√3 · U · cos φ)', 'I = P · √3 / (U · cos φ)', 'I = P / (U · cos φ)'], 'P = √3 · U · I · cos φ durch √3 · U · cos φ teilen.'),
          zahl('Strom I in A', I, 'A', 'I', `I = ${n(P * 1000)} W / (1,732 · 400 V · ${n(c)}) = ${n(I, 2)} A`),
        ],
        a: `I = P / (√3 · U · cos φ) = ${n(P * 1000)} W / (1,732 · 400 V · ${n(c)}) = ${n(I, 2)} A`,
      };
    },
  },
  {
    key: 'lastverteilung',
    name: 'Lastverteilung auf L1 bis L3',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Drehstrom und Lastverteilung',
    formel: 'P = Summe der Lasten am Leiter\nI = P / 230 V',
    zeichen: 'P Leistung je Außenleiter in W, I Strom im Außenleiter in A',
    idee: 'Jeder Außenleiter wird wie ein eigener 230-V-Kreis gerechnet. Was an L1 hängt, zählt nur für L1. Gleichmäßig verteilt fließt in jedem Leiter derselbe Strom, und der Neutralleiter bleibt fast stromlos.',
    vorgehen: ['Verbraucher möglichst gleichmäßig auf L1, L2, L3 verteilen.', 'Leistung je Außenleiter zusammenzählen.', 'Strom je Außenleiter: P / 230 V. Mit der Absicherung vergleichen.'],
    fehler: ['Gesamtleistung durch 230 V geteilt statt nur die Last eines Leiters.', 'Mit 400 V gerechnet, obwohl die Geräte an 230 V hängen.'],
    merke: 'Der höchstbelastete Außenleiter entscheidet, ob die Sicherung hält.',
    gen(rnd = Math.random) {
      const je = pick(rnd, [2, 3, 4]);
      const k = 3 * je;
      const p = pick(rnd, [500, 575, 650, 750, 1000, 1200]);
      const P = je * p;
      const I = P / 230;
      return {
        q: `${k} Scheinwerfer zu je ${n(p)} W (cos φ = 1) werden symmetrisch auf L1 bis L3 verteilt. Welcher Strom fließt in jedem Außenleiter?`,
        gegeben: [
          ['Anzahl', String(k)],
          ['P', `${n(p)} W je Scheinwerfer`],
          ['U', '230 V je Außenleiter'],
        ],
        gesucht: 'I je Außenleiter in A',
        schritte: [
          zahl('Scheinwerfer je Außenleiter', je, '', 'n', `${k} / 3 = ${je}`),
          zahl('Leistung je Außenleiter in W', P, 'W', 'P', `${je} · ${n(p)} W = ${n(P)} W`),
          zahl('Strom je Außenleiter in A', I, 'A', 'I', `I = ${n(P)} W / 230 V = ${n(I, 2)} A`),
        ],
        a: `${je} Scheinwerfer je Außenleiter, P = ${n(P)} W; I = P / 230 V = ${n(I, 2)} A`,
      };
    },
  },
  {
    key: 'leistungsarten',
    name: 'Schein-, Wirk- und Blindleistung',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Leistungsarten',
    formel: 'S = U · I   P = S · cos φ   Q = √(S² − P²)',
    zeichen: 'S Scheinleistung in VA, P Wirkleistung in W, Q Blindleistung in var, cos φ Leistungsfaktor',
    idee: 'Bei Motoren und Netzteilen pendelt ein Teil der Leistung nur hin und her (Blindleistung). Das Netz muss die Scheinleistung liefern, nutzbar ist nur die Wirkleistung. Die drei bilden ein rechtwinkliges Dreieck.',
    vorgehen: ['Scheinleistung: S = U · I (Drehstrom: √3 · U · I).', 'Wirkleistung: P = S · cos φ.', 'Blindleistung: Q = √(S² − P²).'],
    fehler: ['Q = S − P gerechnet statt mit Pythagoras.', 'Einheiten vertauscht: S in VA, P in W, Q in var.'],
    merke: 'cos φ = P / S. Je kleiner cos φ, desto mehr Strom für dieselbe Wirkleistung.',
    gen(rnd = Math.random) {
      const U = 230;
      const I = pick(rnd, [2, 3.5, 4, 5, 6.5, 8, 10]);
      const c = pick(rnd, [0.6, 0.7, 0.75, 0.8, 0.85, 0.9]);
      const S = U * I;
      const P = S * c;
      const Q = Math.sqrt(S * S - P * P);
      return {
        q: `Ein Gerät nimmt an ${U} V einen Strom von ${n(I)} A bei cos φ = ${n(c)} auf. Wie groß ist die Blindleistung?`,
        gegeben: [
          ['U', `${U} V`],
          ['I', `${n(I)} A`],
          ['cos φ', n(c)],
        ],
        gesucht: 'Q in var',
        schritte: [
          zahl('Scheinleistung S in VA', S, 'VA', 'S', `S = ${U} V · ${n(I)} A = ${n(S)} VA`),
          zahl('Wirkleistung P in W', P, 'W', 'P', `P = ${n(S)} VA · ${n(c)} = ${n(P, 1)} W`),
          zahl('Blindleistung Q in var', Q, 'var', 'Q', `Q = √(${n(S)}² − ${n(P, 1)}²) = ${n(Q, 1)} var`),
        ],
        a: `S = U · I = ${n(S)} VA; P = S · cos φ = ${n(P, 1)} W; Q = √(S² − P²) = ${n(Q, 1)} var`,
      };
    },
  },
  {
    key: 'wirkungsgrad',
    name: 'Wirkungsgrad',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Leistungsarten',
    formel: 'η = P_ab / P_zu   P_V = P_zu − P_ab',
    zeichen: 'η Wirkungsgrad (0 bis 1 oder %), P_ab abgegebene Leistung, P_zu aufgenommene Leistung, P_V Verlust',
    idee: 'Kein Gerät gibt alles ab, was es aufnimmt. Der Rest wird zu Wärme. Der Wirkungsgrad sagt, welcher Anteil wirklich ankommt.',
    vorgehen: ['Abgegebene und aufgenommene Leistung in derselben Einheit.', 'η = P_ab / P_zu, mal 100 für Prozent.', 'Verlust: P_zu − P_ab.'],
    fehler: ['Bruch umgedreht: η kann nie über 1 (100 %) liegen.', 'kW und W gemischt.'],
    merke: 'Typenschild-Leistung bei Motoren ist meist die abgegebene Leistung.',
    gen(rnd = Math.random) {
      const Pab = pick(rnd, [800, 1100, 1500, 2200, 3000]);
      const eta = pick(rnd, [0.7, 0.75, 0.8, 0.85]);
      const Pzu = Math.round(Pab / eta);
      const e = Pab / Pzu;
      return {
        q: `Ein Kettenzugmotor gibt ${n(Pab)} W mechanisch ab und nimmt ${n(Pzu)} W elektrisch auf. Wie groß ist der Wirkungsgrad in %?`,
        gegeben: [
          ['P_ab', `${n(Pab)} W`],
          ['P_zu', `${n(Pzu)} W`],
        ],
        gesucht: 'η in %',
        schritte: [
          wahl('Welche Formel?', ['η = P_ab / P_zu', 'η = P_zu / P_ab', 'η = P_zu − P_ab'], 'Abgegeben durch aufgenommen.'),
          zahl('Wirkungsgrad η in %', e * 100, '%', 'η', `η = ${n(Pab)} W / ${n(Pzu)} W = ${n(e, 3)} = ${n(e * 100, 1)} %`),
        ],
        a: `η = P_ab / P_zu = ${n(Pab)} W / ${n(Pzu)} W = ${n(e * 100, 1)} %; Verlust ${n(Pzu - Pab)} W`,
      };
    },
  },
  {
    key: 'scheitelwert',
    name: 'Scheitel- und Effektivwert',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Leistungsarten',
    formel: 'û = U · √2   U = û / √2',
    zeichen: 'û Scheitelwert (Spitze) in V, U Effektivwert in V',
    idee: 'Die Netzspannung schwingt. 230 V ist der Effektivwert, also der Wert, der dieselbe Wärme macht wie Gleichspannung. Die Spitze liegt um √2 ≈ 1,41 höher.',
    vorgehen: ['Klären, ob Spitze oder Effektivwert gesucht ist.', 'Spitze: mal √2. Effektivwert: durch √2.'],
    fehler: ['Richtung vertauscht: Der Scheitelwert ist immer größer.', 'Mit √3 statt √2 gerechnet: √3 gehört zum Drehstrom.'],
    merke: '230 V effektiv haben etwa 325 V Spitze.',
    gen(rnd = Math.random) {
      if (rnd() < 0.5) {
        const U = pick(rnd, [12, 24, 110, 120, 230, 400]);
        const u = U * Math.SQRT2;
        return {
          q: `Eine Wechselspannung hat den Effektivwert ${n(U)} V. Wie groß ist der Scheitelwert?`,
          gegeben: [['U', `${n(U)} V`]],
          gesucht: 'û in V',
          schritte: [wahl('Welche Formel?', ['û = U · √2', 'û = U / √2', 'û = U · √3'], 'Spitze = effektiv mal √2.'), zahl('Scheitelwert û in V', u, 'V', 'û', `û = ${n(U)} V · 1,414 = ${n(u, 1)} V`)],
          a: `û = U · √2 = ${n(U)} V · 1,414 = ${n(u, 1)} V`,
        };
      }
      const u = pick(rnd, [17, 34, 170, 311, 325, 566]);
      const U = u / Math.SQRT2;
      return {
        q: `Eine Wechselspannung hat den Scheitelwert û = ${n(u)} V. Wie groß ist der Effektivwert?`,
        gegeben: [['û', `${n(u)} V`]],
        gesucht: 'U in V',
        schritte: [wahl('Welche Formel?', ['U = û / √2', 'U = û · √2', 'U = û / 2'], 'Effektiv = Spitze durch √2.'), zahl('Effektivwert U in V', U, 'V', 'U', `U = ${n(u)} V / 1,414 = ${n(U, 1)} V`)],
        a: `U = û / √2 = ${n(u)} V / 1,414 = ${n(U, 1)} V`,
      };
    },
  },
  {
    key: 'belastbarkeit',
    name: 'Strombelastbarkeit und Sicherung',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Leitungsdimensionierung',
    formel: 'Belastbarkeit: I_z = I_r · f₁ · f₂\nBedingung: I_b ≤ I_n ≤ I_z',
    zeichen: 'I_r Belastbarkeit laut Tabelle, f₁ Faktor Umgebungstemperatur, f₂ Faktor Häufung, I_z korrigierte Belastbarkeit, I_b Betriebsstrom, I_n Sicherung',
    idee: 'Eine Leitung verträgt weniger Strom, wenn es warm ist oder viele Leitungen gebündelt liegen. Die Tabellenwerte werden deshalb mit Faktoren verkleinert. Die Sicherung muss zwischen Betriebsstrom und Belastbarkeit liegen.',
    vorgehen: ['I_r aus der Tabelle, f₁ und f₂ aus der Aufgabe.', 'I_z = I_r · f₁ · f₂.', 'Prüfen: I_b ≤ I_n ≤ I_z.'],
    fehler: ['Faktoren addiert statt malgenommen.', 'Sicherung größer als I_z gewählt: dann schützt sie die Leitung nicht.'],
    merke: 'Die Sicherung schützt die Leitung, nicht das Gerät.',
    gen(rnd = Math.random) {
      const Ir = pick(rnd, [18.5, 20, 24, 26, 32, 34, 44]);
      const f1 = pick(rnd, [0.82, 0.87, 0.91, 0.94, 1]);
      const f2 = pick(rnd, [0.7, 0.8, 0.85, 1]);
      const Iz = Ir * f1 * f2;
      return {
        q: `Eine Leitung hat laut Tabelle I_r = ${n(Ir)} A. Umgebungstemperatur: f₁ = ${n(f1)}, Häufung: f₂ = ${n(f2)}. Wie groß ist die korrigierte Strombelastbarkeit I_z?`,
        gegeben: [
          ['I_r', `${n(Ir)} A`],
          ['f₁', n(f1)],
          ['f₂', n(f2)],
        ],
        gesucht: 'I_z in A',
        schritte: [
          wahl('Wie werden die Faktoren verrechnet?', ['I_z = I_r · f₁ · f₂', 'I_z = I_r · (f₁ + f₂)', 'I_z = I_r / (f₁ · f₂)'], 'Beide Faktoren verkleinern I_r: malnehmen.'),
          zahl('Belastbarkeit I_z in A', Iz, 'A', 'I_z', `I_z = ${n(Ir)} A · ${n(f1)} · ${n(f2)} = ${n(Iz, 2)} A`),
        ],
        a: `I_z = I_r · f₁ · f₂ = ${n(Ir)} A · ${n(f1)} · ${n(f2)} = ${n(Iz, 2)} A. Die Sicherung muss zwischen I_b und I_z liegen.`,
      };
    },
  },
  {
    key: 'spannungsfall',
    name: 'Spannungsfall Wechselstrom',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Spannungsfall',
    formel: 'In Volt: ΔU = 2 · l · I · cos φ / (κ · A)\nIn Prozent: Δu = ΔU / U · 100 %',
    zeichen: 'ΔU Spannungsfall in V, l einfache Länge in m, I Strom in A, κ Leitfähigkeit (Kupfer 56 m/(Ω·mm²)), A Querschnitt in mm², U = 230 V',
    idee: 'Auf einer langen Leitung geht Spannung verloren. Beim Wechselstrom fließt der Strom hin und zurück, daher die 2. Am Ende wird geprüft, ob der Spannungsfall unter der erlaubten Grenze bleibt (in mobilen Anlagen 5 %).',
    vorgehen: ['Werte einsetzen: 2 · l · I · cos φ.', 'Durch κ · A teilen: ergibt ΔU in V.', 'In Prozent: ΔU / 230 V · 100.'],
    fehler: ['Die 2 für Hin- und Rückleiter vergessen.', 'Mit 400 V statt 230 V ins Verhältnis gesetzt.'],
    merke: 'Längere Leitung oder mehr Strom: mehr Spannungsfall. Größerer Querschnitt: weniger.',
    gen(rnd = Math.random) {
      const l = pick(rnd, [20, 25, 30, 40, 50, 60, 80]);
      const A = pick(rnd, [1.5, 2.5, 4]);
      const I = pick(rnd, [6, 8, 10, 12, 16]);
      const dU = (2 * l * I) / (56 * A);
      const p = (dU / 230) * 100;
      return {
        q: `Eine Wechselstromleitung (Kupfer, κ = 56) ist ${n(l)} m lang, A = ${n(A)} mm², I = ${n(I)} A, cos φ = 1. Wie groß ist der Spannungsfall in Prozent?`,
        gegeben: [
          ['l', `${n(l)} m`],
          ['A', `${n(A)} mm²`],
          ['I', `${n(I)} A`],
          ['κ', '56'],
        ],
        gesucht: 'Δu in %',
        schritte: [
          wahl(
            'Welche Formel für Wechselstrom?',
            ['ΔU = 2 · l · I · cos φ / (κ · A)', 'ΔU = √3 · l · I · cos φ / (κ · A)', 'ΔU = l · I / (κ · A)'],
            'Wechselstrom: Hin- und Rückleiter, also Faktor 2.',
          ),
          zahl('Spannungsfall ΔU in V', dU, 'V', 'ΔU', `ΔU = 2 · ${n(l)} · ${n(I)} / (56 · ${n(A)}) = ${n(dU, 2)} V`),
          zahl('Spannungsfall Δu in %', p, '%', 'Δu', `Δu = ${n(dU, 2)} V / 230 V · 100 = ${n(p, 2)} %`),
        ],
        a: `ΔU = 2 · l · I · cos φ / (κ · A) = ${n(dU, 2)} V; Δu = ΔU / U · 100 % = ${n(p, 2)} %`,
      };
    },
  },
  {
    key: 'spannungsfall-dreh',
    name: 'Spannungsfall Drehstrom',
    gruppe: 'netz',
    lf: 'lf10',
    topic: 'Spannungsfall',
    formel: 'In Volt: ΔU = √3 · l · I · cos φ / (κ · A)\nIn Prozent: Δu = ΔU / 400 V · 100 %',
    zeichen: 'ΔU Spannungsfall in V, l einfache Länge in m, I Strom je Außenleiter in A, κ Leitfähigkeit (Kupfer 56 m/(Ω·mm²)), A Querschnitt in mm²',
    idee: 'Beim Drehstrom ersetzt √3 die 2 aus der Wechselstromformel, und der Prozentwert bezieht sich auf 400 V.',
    vorgehen: ['√3 · l · I · cos φ ausrechnen.', 'Durch κ · A teilen.', 'In Prozent von 400 V umrechnen.'],
    fehler: ['Mit 2 statt √3 gerechnet.', 'Prozent auf 230 V bezogen.'],
    merke: 'Drehstrom: √3 und 400 V. Wechselstrom: 2 und 230 V.',
    gen(rnd = Math.random) {
      const l = pick(rnd, [25, 40, 50, 60, 80, 100]);
      const A = pick(rnd, [2.5, 4, 6, 10, 16]);
      const I = pick(rnd, [16, 20, 25, 32]);
      const dU = (W3 * l * I) / (56 * A);
      const p = (dU / 400) * 100;
      return {
        q: `Eine Drehstromleitung (Kupfer) ist ${n(l)} m lang, A = ${n(A)} mm², I = ${n(I)} A je Außenleiter, cos φ = 1. Wie groß ist der Spannungsfall in Prozent?`,
        gegeben: [
          ['l', `${n(l)} m`],
          ['A', `${n(A)} mm²`],
          ['I', `${n(I)} A`],
          ['κ', '56'],
        ],
        gesucht: 'Δu in %',
        schritte: [
          wahl('Welche Formel für Drehstrom?', ['ΔU = √3 · l · I · cos φ / (κ · A)', 'ΔU = 2 · l · I · cos φ / (κ · A)', 'ΔU = 3 · l · I / (κ · A)'], 'Drehstrom: Faktor √3.'),
          zahl('Spannungsfall ΔU in V', dU, 'V', 'ΔU', `ΔU = 1,732 · ${n(l)} · ${n(I)} / (56 · ${n(A)}) = ${n(dU, 2)} V`),
          zahl('Spannungsfall Δu in %', p, '%', 'Δu', `Δu = ${n(dU, 2)} V / 400 V · 100 = ${n(p, 2)} %`),
        ],
        a: `ΔU = √3 · l · I · cos φ / (κ · A) = ${n(dU, 2)} V; Δu = ${n(dU, 2)} V / 400 V · 100 % = ${n(p, 2)} %`,
      };
    },
  },

  // ───────────────────────── Schutzmaßnahmen
  {
    key: 'schleife',
    name: 'Abschaltstrom und Schleifenimpedanz',
    gruppe: 'schutz',
    lf: 'lf10',
    topic: 'Errichtungsprüfung',
    formel: 'Abschaltstrom, Typ B: I_a = 5 · I_n\nAbschaltstrom, Typ C: I_a = 10 · I_n\nSchleifenimpedanz: Z_S ≤ U₀ / I_a\nKurzschlussstrom: I_k = U₀ / Z_S',
    zeichen: 'I_a Abschaltstrom, I_n Nennstrom des LS-Schalters, Z_S Schleifenimpedanz in Ω, I_k Kurzschlussstrom in A, U₀ = 230 V',
    idee: 'Bei einem Körperschluss muss der LS-Schalter sofort auslösen. Dafür muss genug Fehlerstrom fließen: bei B das 5-fache, bei C das 10-fache des Nennstroms. Daraus folgt, wie groß die Schleifenimpedanz höchstens sein darf.',
    vorgehen: ['Charakteristik ablesen: B → 5 · I_n, C → 10 · I_n.', 'Abschaltstrom I_a ausrechnen.', 'Z_S,max = 230 V / I_a.'],
    fehler: ['B und C verwechselt.', 'Mit 400 V gerechnet: Die Schleife geht über Außenleiter und Schutzleiter, also 230 V.'],
    merke: 'B16 braucht 80 A Fehlerstrom, Z_S höchstens 2,875 Ω.',
    gen(rnd = Math.random) {
      const typ = pick(rnd, ['B', 'C']);
      const In = pick(rnd, [10, 13, 16, 20, 25, 32]);
      const f = typ === 'B' ? 5 : 10;
      const Ia = f * In;
      const Z = 230 / Ia;
      return {
        q: `Welche Schleifenimpedanz darf höchstens gemessen werden, damit ein ${typ}${In}-LS-Schalter sicher magnetisch auslöst (U₀ = 230 V)?`,
        gegeben: [
          ['LS', `${typ}${In}`],
          ['U₀', '230 V'],
        ],
        gesucht: 'Z_S in Ω',
        schritte: [
          wahl(`Abschaltstrom bei Charakteristik ${typ}`, [`${f} · I_n`, `${typ === 'B' ? 10 : 5} · I_n`, '3 · I_n'], `${typ}: das ${f}-fache des Nennstroms.`),
          zahl('Abschaltstrom I_a in A', Ia, 'A', 'I_a', `I_a = ${f} · ${In} A = ${Ia} A`),
          zahl('Höchste Schleifenimpedanz Z_S in Ω', Z, 'Ω', 'Z_S', `Z_S = 230 V / ${Ia} A = ${n(Z, 3)} Ω`),
        ],
        a: `I_a = ${f} · I_n = ${Ia} A; Z_S ≤ U₀ / I_a = 230 V / ${Ia} A = ${n(Z, 3)} Ω`,
      };
    },
  },
  {
    key: 'koerperstrom',
    name: 'Körperstrom',
    gruppe: 'schutz',
    lf: 'lf2',
    topic: 'Gefahren des Stroms',
    formel: 'I_K = U_B / R_K',
    zeichen: 'I_K Körperstrom in A (mA), U_B Berührungsspannung in V, R_K Körperwiderstand in Ω',
    idee: 'Der Körper ist ein Widerstand. Mit dem Ohmschen Gesetz siehst du, wie viel Strom durch ihn fließt. Ab etwa 30 mA wird es lebensgefährlich, deshalb lösen Personenschutz-RCDs bei 30 mA aus.',
    vorgehen: ['Berührungsspannung und Körperwiderstand aus der Aufgabe.', 'I = U / R ausrechnen.', 'In mA umrechnen (· 1000) und mit 30 mA vergleichen.'],
    fehler: ['Ergebnis in A gelassen und dann falsch mit 30 mA verglichen.', 'Bei Nässe den kleineren Widerstand vergessen.'],
    merke: 'Nasse Haut: kleinerer Widerstand, größerer Strom.',
    gen(rnd = Math.random) {
      const U = pick(rnd, [50, 120, 230]);
      const R = pick(rnd, [500, 750, 1000, 1500, 2000, 3000]);
      const I = (U / R) * 1000;
      return {
        q: `Eine Person berührt ein Gehäuse mit ${n(U)} V Berührungsspannung. Ihr Körperwiderstand beträgt ${n(R)} Ω. Wie groß ist der Körperstrom in mA?`,
        gegeben: [
          ['U_B', `${n(U)} V`],
          ['R_K', `${n(R)} Ω`],
        ],
        gesucht: 'I_K in mA',
        schritte: [
          wahl('Welche Formel?', ['I = U / R', 'I = R / U', 'I = U · R'], 'Ohmsches Gesetz.'),
          zahl('Körperstrom in mA', I, 'mA', 'I_K', `I = ${n(U)} V / ${n(R)} Ω = ${n(I / 1000, 4)} A = ${n(I, 1)} mA`),
        ],
        a: `I_K = U_B / R_K = ${n(U)} V / ${n(R)} Ω = ${n(I, 1)} mA${I > 30 ? ' (über 30 mA: lebensgefährlich)' : ''}`,
      };
    },
  },
  {
    key: 'erdung',
    name: 'Erdungswiderstand beim RCD',
    gruppe: 'schutz',
    lf: 'lf2',
    topic: 'Fehlerstromschutz (RCD)',
    formel: 'R_A ≤ U_L / I_Δn',
    zeichen: 'R_A Erdungswiderstand in Ω, U_L = 50 V zulässige Berührungsspannung, I_Δn Bemessungsfehlerstrom des RCD in A',
    idee: 'Im TT-Netz fließt der Fehlerstrom über die Erde zurück. Der RCD löst bei I_Δn aus. Bis dahin darf am Gehäuse höchstens 50 V anliegen, das begrenzt den Erdungswiderstand.',
    vorgehen: ['I_Δn von mA in A umrechnen.', 'R_A = 50 V / I_Δn.'],
    fehler: ['30 mA als 30 A eingesetzt.', 'Mit 230 V statt 50 V gerechnet.'],
    merke: 'Mit 30-mA-RCD sind bis zu 1667 Ω erlaubt.',
    gen(rnd = Math.random) {
      const I = pick(rnd, [10, 30, 100, 300, 500]);
      const R = 50 / (I / 1000);
      return {
        q: `Ein RCD mit I_Δn = ${n(I)} mA ist in einem TT-Netz eingebaut. Welcher Erdungswiderstand ist höchstens zulässig (U_L = 50 V)?`,
        gegeben: [
          ['I_Δn', `${n(I)} mA`],
          ['U_L', '50 V'],
        ],
        gesucht: 'R_A in Ω',
        schritte: [zahl('I_Δn in A', I / 1000, 'A', 'I_Δn', `${n(I)} mA = ${n(I / 1000, 3)} A`), zahl('Erdungswiderstand R_A in Ω', R, 'Ω', 'R_A', `R_A = 50 V / ${n(I / 1000, 3)} A = ${n(R, 1)} Ω`)],
        a: `R_A ≤ U_L / I_Δn = 50 V / ${n(I / 1000, 3)} A = ${n(R, 1)} Ω`,
      };
    },
  },
];

RECHENWEGE_ALLE.push(
  // ───────────────────────── Licht und DMX
  {
    key: 'beleuchtung',
    name: 'Beleuchtungsstärke aus Lichtstärke',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'Lichttechnische Größen',
    formel: 'Senkrechter Einfall: E = I / r²\nAbstand: r = √(I / E)\nSchräger Einfall: E = I · cos ε / r²',
    zeichen: 'E Beleuchtungsstärke in lx, I Lichtstärke in cd, r Abstand in m, ε Einfallswinkel zur Senkrechten',
    idee: 'Das Licht eines Scheinwerfers verteilt sich mit dem Abstand auf eine immer größere Fläche. Deshalb sinkt die Beleuchtungsstärke mit dem Quadrat des Abstands. Trifft das Licht schräg, kommt noch cos ε dazu.',
    vorgehen: ['Lichtstärke I und Abstand r herausschreiben.', 'r quadrieren.', 'E = I / r², bei schrägem Einfall mal cos ε. Für den Abstand: r = √(I / E).'],
    fehler: ['Das Quadrat beim Abstand vergessen.', 'Bei schrägem Licht sin statt cos genommen.'],
    merke: 'Doppelter Abstand, ein Viertel der Beleuchtungsstärke.',
    gen(rnd = Math.random) {
      const I = pick(rnd, [5000, 8000, 12000, 20000, 30000, 45000, 60000]);
      const r = pick(rnd, [2, 3, 4, 5, 6, 8, 10]);
      const art = pick(rnd, ['E', 'E', 'r', 'schraeg']);
      if (art === 'r') {
        const E = pick(rnd, [300, 500, 800, 1000, 1500]);
        const rr = Math.sqrt(I / E);
        return {
          q: `Eine Person soll mit ${n(E)} lx ausgeleuchtet werden. Der Scheinwerfer hat ${n(I)} cd. Wie weit darf er höchstens entfernt sein?`,
          gegeben: [
            ['E', `${n(E)} lx`],
            ['I', `${n(I)} cd`],
          ],
          gesucht: 'r in m',
          schritte: [
            wahl('E = I / r² nach r umgestellt', ['r = √(I / E)', 'r = I / E', 'r = √(E / I)'], 'r² = I / E, dann die Wurzel.'),
            zahl('Abstand r in m', rr, 'm', 'r', `r = √(${n(I)} / ${n(E)}) = ${n(rr, 2)} m`),
          ],
          a: `r = √(I / E) = √(${n(I)} cd / ${n(E)} lx) = ${n(rr, 2)} m`,
        };
      }
      if (art === 'schraeg') {
        const e = pick(rnd, [20, 30, 40, 45, 60]);
        const E = (I * Math.cos(rad(e))) / (r * r);
        return {
          q: `Ein Scheinwerfer mit ${n(I)} cd trifft eine Fläche in ${n(r)} m Abstand unter einem Einfallswinkel von ${e}° zur Senkrechten. Wie groß ist die Beleuchtungsstärke?`,
          gegeben: [
            ['I', `${n(I)} cd`],
            ['r', `${n(r)} m`],
            ['ε', `${e}°`],
          ],
          gesucht: 'E in lx',
          schritte: [
            wahl('Welche Formel bei schrägem Einfall?', ['E = I · cos ε / r²', 'E = I · sin ε / r²', 'E = I / (r² · cos ε)'], 'Schräg: mit cos ε malnehmen.'),
            zahl('Beleuchtungsstärke E in lx', E, 'lx', 'E', `E = ${n(I)} · cos ${e}° / ${n(r)}² = ${n(E, 1)} lx`),
          ],
          a: `E = I · cos ε / r² = ${n(I)} cd · ${n(Math.cos(rad(e)), 3)} / ${n(r * r)} m² = ${n(E, 1)} lx`,
        };
      }
      const E = I / (r * r);
      return {
        q: `Ein Scheinwerfer hat eine Lichtstärke von ${n(I)} cd und leuchtet senkrecht auf eine Person in ${n(r)} m Abstand. Wie groß ist die Beleuchtungsstärke?`,
        gegeben: [
          ['I', `${n(I)} cd`],
          ['r', `${n(r)} m`],
        ],
        gesucht: 'E in lx',
        schritte: [
          wahl('Welche Formel?', ['E = I / r²', 'E = I / r', 'E = I · r²'], 'Photometrisches Entfernungsgesetz.'),
          zahl('Beleuchtungsstärke E in lx', E, 'lx', 'E', `E = ${n(I)} cd / (${n(r)} m)² = ${n(E, 1)} lx`),
        ],
        a: `E = I / r² = ${n(I)} cd / ${n(r * r)} m² = ${n(E, 1)} lx`,
      };
    },
  },
  {
    key: 'abstand-licht',
    name: 'Abstandsgesetz (Licht)',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'Lichttechnische Größen',
    formel: 'E₂ = E₁ · (r₁ / r₂)²',
    zeichen: 'E₁, E₂ Beleuchtungsstärken in lx, r₁, r₂ Abstände in m',
    idee: 'Kennst du die Beleuchtungsstärke in einem Abstand, kannst du sie für jeden anderen Abstand ausrechnen. Sie ändert sich mit dem Quadrat des Abstandsverhältnisses.',
    vorgehen: ['Verhältnis r₁ / r₂ bilden.', 'Quadrieren.', 'Mit E₁ malnehmen.'],
    fehler: ['Verhältnis umgedreht: weiter weg muss weniger Licht ergeben.', 'Nicht quadriert.'],
    merke: 'Probe: weiter weg, weniger lx.',
    gen(rnd = Math.random) {
      const r1 = pick(rnd, [1, 2, 3, 4]);
      const r2 = r1 * pick(rnd, [1.5, 2, 2.5, 3, 4]);
      const E1 = pick(rnd, [800, 1200, 2000, 3600, 5000]);
      const f = (r1 / r2) ** 2;
      const E2 = E1 * f;
      return {
        q: `Ein Scheinwerfer erzeugt in ${n(r1)} m Abstand ${n(E1)} lx. Wie groß ist die Beleuchtungsstärke in ${n(r2)} m Abstand?`,
        gegeben: [
          ['E₁', `${n(E1)} lx`],
          ['r₁', `${n(r1)} m`],
          ['r₂', `${n(r2)} m`],
        ],
        gesucht: 'E₂ in lx',
        schritte: [zahl('Faktor (r₁ / r₂)²', f, '', 'f', `(${n(r1)} / ${n(r2)})² = ${n(f, 4)}`), zahl('Beleuchtungsstärke E₂ in lx', E2, 'lx', 'E₂', `E₂ = ${n(E1)} lx · ${n(f, 4)} = ${n(E2, 1)} lx`)],
        a: `E₂ = E₁ · (r₁ / r₂)² = ${n(E1)} lx · (${n(r1)} / ${n(r2)})² = ${n(E2, 1)} lx`,
      };
    },
  },
  {
    key: 'lichtstrom',
    name: 'Lichtstrom, Fläche, Lichtausbeute',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'Lichttechnische Größen',
    formel: 'E = Φ / A   Φ = E · A   η = Φ / P',
    zeichen: 'E Beleuchtungsstärke in lx, Φ Lichtstrom in lm, A Fläche in m², η Lichtausbeute in lm/W, P Leistung in W',
    idee: 'Lux heißt Lumen pro Quadratmeter. Verteilt sich ein Lichtstrom gleichmäßig auf eine Fläche, teilst du einfach durch die Fläche. So rechnest du auch, wie viele ANSI-Lumen ein Projektor für eine Leinwand braucht.',
    vorgehen: ['Fläche ausrechnen (Breite · Höhe), falls nötig.', 'E = Φ / A oder Φ = E · A.', 'Lichtausbeute: Lumen durch Watt.'],
    fehler: ['Fläche nicht ausgerechnet, sondern nur die Breite genommen.', 'lm und lx verwechselt.'],
    merke: '1 lx = 1 lm / m².',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['E', 'Phi', 'eta']);
      if (art === 'eta') {
        const P = pick(rnd, [100, 150, 250, 400, 575, 1000]);
        const e = pick(rnd, [20, 25, 60, 80, 100, 120]);
        const F = P * e;
        return {
          q: `Eine Lampe gibt ${n(F)} lm ab und nimmt ${n(P)} W auf. Wie groß ist die Lichtausbeute?`,
          gegeben: [
            ['Φ', `${n(F)} lm`],
            ['P', `${n(P)} W`],
          ],
          gesucht: 'η in lm/W',
          schritte: [wahl('Welche Formel?', ['η = Φ / P', 'η = P / Φ', 'η = Φ · P'], 'Lumen pro Watt.'), zahl('Lichtausbeute in lm/W', e, 'lm/W', 'η', `η = ${n(F)} lm / ${n(P)} W = ${n(e)} lm/W`)],
          a: `η = Φ / P = ${n(F)} lm / ${n(P)} W = ${n(e)} lm/W`,
        };
      }
      const b = pick(rnd, [3, 4, 5, 6, 8]);
      const h = (b * 9) / 16;
      const A = b * h;
      if (art === 'Phi') {
        const E = pick(rnd, [300, 500, 800, 1000]);
        const F = E * A;
        return {
          q: `Eine Leinwand ist ${n(b)} m × ${n(h, 3)} m groß und soll ${n(E)} lx bekommen. Wie viele ANSI-Lumen braucht der Projektor mindestens?`,
          gegeben: [
            ['b', `${n(b)} m`],
            ['h', `${n(h, 3)} m`],
            ['E', `${n(E)} lx`],
          ],
          gesucht: 'Φ in lm',
          schritte: [zahl('Fläche A in m²', A, 'm²', 'A', `A = ${n(b)} m · ${n(h, 3)} m = ${n(A, 2)} m²`), zahl('Lichtstrom Φ in lm', F, 'lm', 'Φ', `Φ = ${n(E)} lx · ${n(A, 2)} m² = ${n(F, 0)} lm`)],
          a: `A = ${n(A, 2)} m²; Φ = E · A = ${n(E)} lx · ${n(A, 2)} m² = ${n(F, 0)} lm`,
        };
      }
      const F = pick(rnd, [3000, 5000, 6000, 8000, 10000, 12000]);
      const E = F / A;
      return {
        q: `Ein Projektor liefert ${n(F)} lm auf eine ${n(b)} m × ${n(h, 3)} m große Leinwand. Welche Beleuchtungsstärke ergibt sich?`,
        gegeben: [
          ['Φ', `${n(F)} lm`],
          ['b', `${n(b)} m`],
          ['h', `${n(h, 3)} m`],
        ],
        gesucht: 'E in lx',
        schritte: [
          zahl('Fläche A in m²', A, 'm²', 'A', `A = ${n(b)} m · ${n(h, 3)} m = ${n(A, 2)} m²`),
          zahl('Beleuchtungsstärke E in lx', E, 'lx', 'E', `E = ${n(F)} lm / ${n(A, 2)} m² = ${n(E, 1)} lx`),
        ],
        a: `E = Φ / A = ${n(F)} lm / ${n(A, 2)} m² = ${n(E, 1)} lx`,
      };
    },
  },
  {
    key: 'lichtkegel',
    name: 'Lichtkegel und Abstrahlwinkel',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'Lichttechnische Größen',
    formel: 'd = 2 · a · tan(α / 2)   a = d / (2 · tan(α / 2))',
    zeichen: 'd Durchmesser des Lichtkreises in m, a Abstand in m, α Abstrahlwinkel in °',
    idee: 'Der Lichtkegel ist ein Dreieck. Halbierst du ihn, entsteht ein rechtwinkliges Dreieck mit dem halben Winkel. Mit dem Tangens kommst du vom Abstand zum Radius.',
    vorgehen: ['Winkel halbieren.', 'Radius: a · tan(α / 2).', 'Durchmesser: Radius · 2.'],
    fehler: ['Mit dem ganzen Winkel statt dem halben gerechnet.', 'Taschenrechner nicht auf Grad (DEG) gestellt.'],
    merke: 'Bei 53° ist der Lichtkreis etwa so groß wie der Abstand.',
    gen(rnd = Math.random) {
      const w = pick(rnd, [10, 15, 19, 26, 36, 50]);
      const t = Math.tan(rad(w / 2));
      if (rnd() < 0.6) {
        const a = pick(rnd, [5, 6, 8, 10, 12, 15, 20]);
        const d = 2 * a * t;
        return {
          q: `Ein Profiler mit ${w}° Abstrahlwinkel hängt ${n(a)} m vom Objekt entfernt. Wie groß ist der Durchmesser des Lichtkreises?`,
          gegeben: [
            ['α', `${w}°`],
            ['a', `${n(a)} m`],
          ],
          gesucht: 'd in m',
          schritte: [
            wahl('Mit welchem Winkel rechnest du im rechtwinkligen Dreieck?', [`${w / 2}° (halber Winkel)`, `${w}°`, `${2 * w}°`], 'Der halbe Kegel bildet das rechtwinklige Dreieck.'),
            zahl('Radius in m', a * t, 'm', 'r', `r = ${n(a)} m · tan ${w / 2}° = ${n(a * t, 3)} m`),
            zahl('Durchmesser d in m', d, 'm', 'd', `d = 2 · ${n(a * t, 3)} m = ${n(d, 2)} m`),
          ],
          a: `d = 2 · a · tan(α / 2) = 2 · ${n(a)} m · tan ${w / 2}° = ${n(d, 2)} m`,
        };
      }
      const d = pick(rnd, [2, 3, 4, 5, 6]);
      const a = d / (2 * t);
      return {
        q: `Ein Banner von ${n(d)} m Breite soll mit einem ${w}°-Profiler gerade ganz ausgeleuchtet werden. In welchem Abstand muss der Scheinwerfer hängen?`,
        gegeben: [
          ['α', `${w}°`],
          ['d', `${n(d)} m`],
        ],
        gesucht: 'a in m',
        schritte: [
          wahl('Formel nach a umgestellt', ['a = d / (2 · tan(α / 2))', 'a = 2 · d · tan(α / 2)', 'a = d · tan(α / 2)'], 'd = 2 · a · tan(α / 2) durch 2 · tan(α / 2) teilen.'),
          zahl('Abstand a in m', a, 'm', 'a', `a = ${n(d)} m / (2 · tan ${w / 2}°) = ${n(a, 2)} m`),
        ],
        a: `a = d / (2 · tan(α / 2)) = ${n(d)} m / (2 · ${n(t, 4)}) = ${n(a, 2)} m`,
      };
    },
  },
  {
    key: 'dmx',
    name: 'DMX-Adressen und Universen',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'DMX und Steuerung',
    formel: 'Endadresse = Start + Kanäle − 1   nächste Start = Start + Kanäle   Universen = aufgerundet(Parameter / 512)',
    zeichen: 'Ein DMX-Universum hat 512 Kanäle',
    idee: 'Jedes Gerät belegt so viele Adressen, wie es Kanäle hat, ab seiner Startadresse. Das nächste Gerät beginnt direkt danach. Ein Universum endet bei 512.',
    vorgehen: ['Kanäle je Gerät aus dem Datenblatt.', 'Endadresse: Start + Kanäle − 1. Nächster Start: Start + Kanäle.', 'Geräte je Universum: 512 / Kanäle abrunden. Universen: aufrunden.'],
    fehler: ['Das − 1 bei der Endadresse vergessen.', 'Bei Geräten je Universum aufgerundet: ein halbes Gerät passt nicht.'],
    merke: 'Startadresse von Gerät k: 1 + (k − 1) · Kanäle.',
    gen(rnd = Math.random) {
      const c = pick(rnd, [8, 12, 14, 16, 20, 24, 32, 39]);
      const art = pick(rnd, ['start', 'ende', 'proUni']);
      if (art === 'proUni') {
        const g = Math.floor(512 / c);
        return {
          q: `Wie viele Geräte mit je ${c} Kanälen passen in ein DMX-Universum?`,
          gegeben: [
            ['Kanäle', String(c)],
            ['Universum', '512'],
          ],
          gesucht: 'Anzahl Geräte',
          schritte: [
            wahl('Runden?', ['abrunden', 'aufrunden', 'kaufmännisch runden'], 'Nur ganze Geräte passen hinein.'),
            zahl('Geräte je Universum', g, '', 'n', `512 / ${c} = ${n(512 / c, 2)} → ${g}`),
          ],
          a: `512 / ${c} = ${n(512 / c, 2)}, abgerundet ${g} Geräte`,
        };
      }
      const s = pick(rnd, [1, 1, 25, 49, 101, 201]);
      if (art === 'ende') {
        const e = s + c - 1;
        return {
          q: `Ein Gerät braucht ${c} DMX-Kanäle und startet bei Adresse ${s}. Welche ist seine letzte Adresse?`,
          gegeben: [
            ['Start', String(s)],
            ['Kanäle', String(c)],
          ],
          gesucht: 'letzte Adresse',
          schritte: [
            wahl('Welche Formel?', ['Start + Kanäle − 1', 'Start + Kanäle', 'Start + Kanäle + 1'], 'Die Startadresse zählt schon als erster Kanal.'),
            zahl('Letzte Adresse', e, '', 'Ende', `${s} + ${c} − 1 = ${e}`),
          ],
          a: `Endadresse = ${s} + ${c} − 1 = ${e}`,
        };
      }
      const k = pick(rnd, [3, 4, 5, 6]);
      const st = s + (k - 1) * c;
      return {
        q: `Movingheads mit je ${c} Kanälen werden lückenlos ab Adresse ${s} adressiert. Welche Startadresse bekommt Gerät ${k}?`,
        gegeben: [
          ['Start Gerät 1', String(s)],
          ['Kanäle', String(c)],
          ['Gerät', String(k)],
        ],
        gesucht: `Startadresse Gerät ${k}`,
        schritte: [
          wahl('Welche Formel?', ['Start + (k − 1) · Kanäle', 'Start + k · Kanäle', 'k · Kanäle − 1'], 'Vor Gerät k liegen k − 1 Geräte.'),
          zahl(`Startadresse Gerät ${k}`, st, '', 'Start', `${s} + ${k - 1} · ${c} = ${st}`),
        ],
        a: `Start Gerät ${k} = ${s} + (${k} − 1) · ${c} = ${st}`,
      };
    },
  },
  {
    key: 'dimmerkanal',
    name: 'Dimmerkanal belegen',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'Dimmer',
    formel: 'Leistung je Kanal: P_max = 230 V · I_Kanal\nAnzahl (abrunden): Scheinwerfer = P_max / P',
    zeichen: 'P_max Leistung, die ein Kanal tragen darf, I_Kanal Absicherung des Kanals in A, P Leistung eines Scheinwerfers in W',
    idee: 'Ein Dimmerkanal ist ein 230-V-Stromkreis mit eigener Sicherung. Mehr als 230 V mal Sicherungsstrom darf nicht dranhängen.',
    vorgehen: ['P_max = 230 V · Sicherung.', 'Durch die Leistung eines Scheinwerfers teilen.', 'Abrunden.'],
    fehler: ['Aufgerundet: dann löst die Sicherung aus.', 'Mit 400 V gerechnet.'],
    merke: '10-A-Kanal: 2,3 kW. 16-A-Kanal: 3,68 kW.',
    gen(rnd = Math.random) {
      const I = pick(rnd, [10, 16]);
      const P = pick(rnd, [300, 500, 575, 650, 750, 1000, 1200]);
      const Pm = 230 * I;
      const k = Math.floor(Pm / P);
      return {
        q: `An einem ${I}-A-Dimmerkanal sollen Scheinwerfer mit je ${n(P)} W hängen. Wie viele passen höchstens?`,
        gegeben: [
          ['I', `${I} A`],
          ['U', '230 V'],
          ['P', `${n(P)} W`],
        ],
        gesucht: 'Anzahl Scheinwerfer',
        schritte: [
          zahl('Höchstleistung des Kanals in W', Pm, 'W', 'P_max', `P_max = 230 V · ${I} A = ${n(Pm)} W`),
          zahl('Anzahl Scheinwerfer (abgerundet)', k, '', 'n', `${n(Pm)} W / ${n(P)} W = ${n(Pm / P, 2)} → ${k}`),
        ],
        a: `P_max = 230 V · ${I} A = ${n(Pm)} W; ${n(Pm)} / ${n(P)} = ${n(Pm / P, 2)} → ${k} Scheinwerfer`,
      };
    },
  },
  {
    key: 'mired',
    name: 'Mired und Farbtemperatur',
    gruppe: 'licht',
    lf: 'lf5',
    topic: 'Leuchtmittel und Farbe',
    formel: 'Mired = 1.000.000 / T   Filterwert = Mired_Ziel − Mired_Quelle',
    zeichen: 'T Farbtemperatur in K',
    idee: 'Farbkorrekturfilter wirken in Mired gleich stark, egal bei welcher Farbtemperatur. Deshalb rechnet man Kelvin in Mired um und zieht ab.',
    vorgehen: ['Beide Farbtemperaturen in Mired umrechnen: 1.000.000 / K.', 'Ziel minus Quelle: positiv = wärmer (CTO), negativ = kälter (CTB).'],
    fehler: ['Kelvin direkt abgezogen.', 'Vorzeichen vertauscht.'],
    merke: '3200 K = 312,5 Mired, 5600 K ≈ 178,6 Mired.',
    gen(rnd = Math.random) {
      const K = pick(rnd, [2700, 3000, 3200, 4000, 5000, 5600, 6500]);
      const M = 1e6 / K;
      return {
        q: `Wie viel Mired hat Licht mit ${n(K)} K?`,
        gegeben: [['T', `${n(K)} K`]],
        gesucht: 'Mired',
        schritte: [
          wahl('Welche Formel?', ['Mired = 1.000.000 / T', 'Mired = T / 1000', 'Mired = 1000 / T'], 'Eine Million durch Kelvin.'),
          zahl('Mired', M, '', 'M', `1.000.000 / ${n(K)} K = ${n(M, 1)}`),
        ],
        a: `Mired = 1.000.000 / ${n(K)} K = ${n(M, 1)}`,
      };
    },
  },

  // ───────────────────────── Video, Daten, Netzwerk
  {
    key: 'datenrate-audio',
    name: 'Datenrate Audio',
    gruppe: 'medien',
    lf: 'lf6',
    topic: 'Digitalisierung',
    formel: 'R = f_s · Bit · Kanäle',
    zeichen: 'R Datenrate in bit/s, f_s Abtastrate in Hz, Bit Wortbreite, Kanäle (Stereo = 2)',
    idee: 'Jede Sekunde wird f_s-mal abgetastet, jeder Wert hat so viele Bit wie die Wortbreite, und das für jeden Kanal.',
    vorgehen: ['Abtastrate in Hz (48 kHz = 48.000 Hz).', 'Mal Bit, mal Kanäle.', 'In kbit/s (÷ 1000) oder Mbit/s (÷ 1.000.000).'],
    fehler: ['Stereo vergessen (Kanäle = 2).', 'kHz nicht in Hz umgerechnet.'],
    merke: 'CD-Qualität: 44,1 kHz · 16 bit · 2 = 1411,2 kbit/s.',
    gen(rnd = Math.random) {
      const fs = pick(rnd, [44.1, 48, 96]);
      const b = pick(rnd, [16, 24]);
      const k = pick(rnd, [1, 2, 2, 8]);
      const R = fs * b * k;
      return {
        q: `Ein Audiosignal wird mit ${n(fs)} kHz und ${b} bit aufgenommen, ${k === 1 ? 'mono' : k === 2 ? 'stereo' : `${k} Kanäle`}. Wie groß ist die Datenrate in kbit/s?`,
        gegeben: [
          ['f_s', `${n(fs)} kHz`],
          ['Bit', String(b)],
          ['Kanäle', String(k)],
        ],
        gesucht: 'R in kbit/s',
        schritte: [
          wahl('Welche Formel?', ['R = f_s · Bit · Kanäle', 'R = f_s · Bit / Kanäle', 'R = f_s / Bit · Kanäle'], 'Alles malnehmen.'),
          zahl('Datenrate in kbit/s', R, 'kbit/s', 'R', `R = ${n(fs)} kHz · ${b} bit · ${k} = ${n(R, 1)} kbit/s`),
        ],
        a: `R = f_s · Bit · Kanäle = ${n(fs * 1000)} Hz · ${b} bit · ${k} = ${n(R, 1)} kbit/s`,
      };
    },
  },
  {
    key: 'datenrate-video',
    name: 'Datenrate Video',
    gruppe: 'medien',
    lf: 'lf6',
    topic: 'Digitalisierung',
    formel: 'R = Breite · Höhe · Bit je Pixel · Bilder je s',
    zeichen: 'R Datenrate in bit/s, Bit je Pixel z. B. 24 (3 Farben · 8 bit)',
    idee: 'Ein Bild hat Breite mal Höhe Pixel, jedes Pixel hat einige Bit Farbinformation, und es kommen viele Bilder pro Sekunde.',
    vorgehen: ['Pixel je Bild: Breite · Höhe.', 'Mal Bit je Pixel.', 'Mal Bilder pro Sekunde, dann in Mbit/s oder Gbit/s.'],
    fehler: ['Bit und Byte verwechselt (1 Byte = 8 bit).', 'Bit je Farbe statt je Pixel eingesetzt.'],
    merke: '1080p50 mit 24 bit sind knapp 2,5 Gbit/s.',
    gen(rnd = Math.random) {
      const [w, h] = pick(rnd, [
        [1280, 720],
        [1920, 1080],
        [3840, 2160],
      ]);
      const b = pick(rnd, [24, 30]);
      const f = pick(rnd, [25, 30, 50, 60]);
      const px = w * h;
      const R = (px * b * f) / 1e9;
      return {
        q: `Wie groß ist die unkomprimierte Datenrate eines Videos mit ${w} × ${h} Pixeln, ${b} bit je Pixel und ${f} Bildern pro Sekunde in Gbit/s?`,
        gegeben: [
          ['Pixel', `${w} × ${h}`],
          ['Bit/Pixel', String(b)],
          ['fps', String(f)],
        ],
        gesucht: 'R in Gbit/s',
        schritte: [zahl('Pixel je Bild', px, '', 'Pixel', `${w} · ${h} = ${n(px)}`), zahl('Datenrate in Gbit/s', R, 'Gbit/s', 'R', `${n(px)} · ${b} bit · ${f} /s = ${n(R, 3)} Gbit/s`)],
        a: `R = ${w} · ${h} · ${b} bit · ${f} /s = ${n(R * 1e9)} bit/s = ${n(R, 3)} Gbit/s`,
      };
    },
  },
  {
    key: 'speicher',
    name: 'Speicherbedarf und Aufnahmezeit',
    gruppe: 'medien',
    lf: 'lf6',
    topic: 'Digitalisierung',
    formel: 'Speicher = R · t / 8   t = Speicher · 8 / R',
    zeichen: 'R Datenrate in Mbit/s, t Zeit in s, Speicher in MB (÷ 1000 = GB)',
    idee: 'Datenrate mal Zeit ergibt die Bitmenge. Durch 8 geteilt sind es Byte. Umgekehrt: Wie lange passt auf eine Karte?',
    vorgehen: ['Zeit in Sekunden (Minuten · 60).', 'Rate · Zeit = Mbit, durch 8 = MB.', 'MB durch 1000 = GB.'],
    fehler: ['Durch 8 vergessen: Bit sind nicht Byte.', 'Minuten nicht in Sekunden umgerechnet.'],
    merke: '100 Mbit/s sind 12,5 MB pro Sekunde, 45 GB pro Stunde.',
    gen(rnd = Math.random) {
      const r = pick(rnd, [24, 35, 50, 100, 150, 200, 400]);
      if (rnd() < 0.55) {
        const t = pick(rnd, [10, 15, 30, 45, 60, 90]);
        const MB = (r * t * 60) / 8;
        return {
          q: `Eine Kamera zeichnet mit ${n(r)} Mbit/s auf. Wie viel Speicher (GB) braucht eine Aufnahme von ${t} Minuten?`,
          gegeben: [
            ['R', `${n(r)} Mbit/s`],
            ['t', `${t} min`],
          ],
          gesucht: 'Speicher in GB',
          schritte: [
            zahl('Zeit in s', t * 60, 's', 't', `${t} · 60 = ${t * 60} s`),
            zahl('Speicher in MB', MB, 'MB', 'S', `${n(r)} · ${t * 60} / 8 = ${n(MB)} MB`),
            zahl('Speicher in GB', MB / 1000, 'GB', 'S', `${n(MB)} MB / 1000 = ${n(MB / 1000, 2)} GB`),
          ],
          a: `Speicher = R · t / 8 = ${n(r)} Mbit/s · ${t * 60} s / 8 = ${n(MB)} MB = ${n(MB / 1000, 2)} GB`,
        };
      }
      const G = pick(rnd, [32, 64, 128, 256]);
      const tmin = (G * 1000 * 8) / r / 60;
      return {
        q: `Eine Speicherkarte hat ${G} GB. Wie viele Minuten Video mit ${n(r)} Mbit/s passen darauf?`,
        gegeben: [
          ['Speicher', `${G} GB`],
          ['R', `${n(r)} Mbit/s`],
        ],
        gesucht: 't in min',
        schritte: [
          zahl('Speicher in Mbit', G * 8000, 'Mbit', 'S', `${G} GB · 1000 · 8 = ${n(G * 8000)} Mbit`),
          zahl('Zeit in min', tmin, 'min', 't', `${n(G * 8000)} Mbit / ${n(r)} Mbit/s / 60 = ${n(tmin, 1)} min`),
        ],
        a: `t = Speicher · 8 / R = ${n(G * 8000)} Mbit / ${n(r)} Mbit/s = ${n(tmin * 60, 0)} s = ${n(tmin, 1)} min`,
      };
    },
  },
  {
    key: 'bit',
    name: 'Bit, Stufen, Dynamik, Abtastung',
    gruppe: 'medien',
    lf: 'lf6',
    topic: 'Digitalisierung',
    formel: 'Stufen = 2ⁿ   Dynamik ≈ 6 dB · n   f_s ≥ 2 · f_max',
    zeichen: 'n Bit, f_s Abtastrate, f_max höchste Signalfrequenz',
    idee: 'Jedes zusätzliche Bit verdoppelt die Zahl der Stufen und bringt etwa 6 dB Dynamik. Damit keine Fehlfrequenzen entstehen, muss mindestens doppelt so oft abgetastet werden wie die höchste Frequenz (Abtasttheorem).',
    vorgehen: ['Stufen: 2 hoch Bitzahl.', 'Dynamik: 6,02 dB · Bit.', 'Abtastrate: mindestens 2 · f_max.'],
    fehler: ['2 · n statt 2ⁿ gerechnet.', 'Beim Abtasttheorem halbiert statt verdoppelt.'],
    merke: '16 bit: 65.536 Stufen, etwa 96 dB.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['stufen', 'dyn', 'fs']);
      if (art === 'fs') {
        const f = pick(rnd, [15, 18, 20, 22, 40]);
        return {
          q: `Ein Audiosignal enthält Frequenzen bis ${f} kHz. Welche Abtastfrequenz ist mindestens nötig?`,
          gegeben: [['f_max', `${f} kHz`]],
          gesucht: 'f_s in kHz',
          schritte: [
            wahl('Abtasttheorem', ['f_s ≥ 2 · f_max', 'f_s ≥ f_max / 2', 'f_s ≥ f_max'], 'Mindestens doppelt so oft abtasten.'),
            zahl('Abtastfrequenz in kHz', 2 * f, 'kHz', 'f_s', `f_s = 2 · ${f} kHz = ${2 * f} kHz`),
          ],
          a: `f_s ≥ 2 · f_max = 2 · ${f} kHz = ${2 * f} kHz`,
        };
      }
      const b = pick(rnd, [8, 10, 12, 16, 20, 24]);
      if (art === 'dyn') {
        const D = 6.02 * b;
        return {
          q: `Wie groß ist der theoretische Dynamikumfang eines ${b}-bit-Audiosignals?`,
          gegeben: [['n', `${b} bit`]],
          gesucht: 'Dynamik in dB',
          schritte: [
            wahl('Faustformel', ['≈ 6 dB je Bit', '≈ 3 dB je Bit', '≈ 10 dB je Bit'], 'Jedes Bit verdoppelt die Stufen: + 6 dB.'),
            zahl('Dynamik in dB', D, 'dB', 'D', `${b} · 6,02 dB = ${n(D, 1)} dB`),
          ],
          a: `Dynamik ≈ 6,02 dB · ${b} = ${n(D, 1)} dB`,
        };
      }
      const s = 2 ** b;
      return {
        q: `Wie viele Quantisierungsstufen hat ein Signal mit ${b} bit?`,
        gegeben: [['n', `${b} bit`]],
        gesucht: 'Stufen',
        schritte: [wahl('Welche Formel?', ['2ⁿ', '2 · n', 'n²'], 'Jedes Bit verdoppelt.'), zahl('Stufen', s, '', 'Stufen', `2^${b} = ${n(s)}`)],
        a: `2^${b} = ${n(s)} Stufen`,
      };
    },
  },
  {
    key: 'hosts',
    name: 'Hosts im Subnetz, Binärzahlen',
    gruppe: 'medien',
    lf: 'lf6',
    topic: 'Netzwerk',
    formel: 'Hosts = 2^(32 − Präfix) − 2',
    zeichen: 'Präfix z. B. /24; abgezogen werden Netz- und Broadcastadresse',
    idee: 'Das Präfix sagt, wie viele Bit zum Netz gehören. Der Rest sind Host-Bits. Davon gehen die erste (Netz) und die letzte Adresse (Broadcast) ab.',
    vorgehen: ['Host-Bits: 32 − Präfix.', '2 hoch Host-Bits.', 'Minus 2.'],
    fehler: ['Die − 2 vergessen.', '2 · statt 2 hoch gerechnet.'],
    merke: '/24: 254 Hosts. /16: 65.534 Hosts.',
    gen(rnd = Math.random) {
      if (rnd() < 0.3) {
        const bits = Array.from({ length: 6 }, () => (rnd() < 0.5 ? 1 : 0));
        bits[0] = 1;
        const z = parseInt(bits.join(''), 2);
        return {
          q: `Wandle die Binärzahl ${bits.join('')} in eine Dezimalzahl um.`,
          gegeben: [['binär', bits.join('')]],
          gesucht: 'Dezimalzahl',
          schritte: [
            wahl('Welchen Wert hat die linke von sechs Stellen?', ['32', '64', '6'], 'Stellenwerte von rechts: 1, 2, 4, 8, 16, 32.'),
            zahl(
              'Dezimalzahl',
              z,
              '',
              'z',
              bits
                .map((x, i) => (x ? 2 ** (5 - i) : 0))
                .filter(Boolean)
                .join(' + ') + ` = ${z}`,
            ),
          ],
          a: `${bits.join('')}₂ = ${bits
            .map((x, i) => (x ? 2 ** (5 - i) : 0))
            .filter(Boolean)
            .join(' + ')} = ${z}`,
        };
      }
      const p = pick(rnd, [22, 23, 24, 25, 26, 27, 28]);
      const hb = 32 - p;
      const h = 2 ** hb - 2;
      return {
        q: `Wie viele Hosts sind in einem Netz mit Präfix /${p} möglich?`,
        gegeben: [['Präfix', `/${p}`]],
        gesucht: 'Hosts',
        schritte: [zahl('Host-Bits', hb, '', 'Bits', `32 − ${p} = ${hb}`), zahl('Hosts', h, '', 'Hosts', `2^${hb} − 2 = ${n(2 ** hb)} − 2 = ${n(h)}`)],
        a: `Hosts = 2^(32 − ${p}) − 2 = ${n(h)}`,
      };
    },
  },
  {
    key: 'projektion',
    name: 'Projektionsabstand und Bildformat',
    gruppe: 'medien',
    lf: 'lf6',
    topic: 'Projektion',
    formel: 'Abstand = Throw Ratio · Bildbreite   Throw Ratio = Abstand / Breite   Höhe = Breite · 9/16',
    zeichen: 'Throw Ratio (Projektionsverhältnis) z. B. 1,8 : 1',
    idee: 'Die Throw Ratio sagt, wie weit der Projektor pro Meter Bildbreite entfernt stehen muss. Beim Zoomobjektiv gibt es einen Bereich, kleinster und größter Abstand.',
    vorgehen: ['Bildbreite bestimmen (16 : 9 → Höhe = Breite · 9 / 16).', 'Abstand = Throw Ratio · Breite.', 'Bei Zoom: beide Grenzen ausrechnen.'],
    fehler: ['Mit der Höhe statt der Breite gerechnet.', 'Throw Ratio umgedreht.'],
    merke: 'Throw Ratio 2 : 1 heißt: 2 m Abstand je 1 m Bildbreite.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['D', 'D', 'TR', 'H']);
      const B = pick(rnd, [2.4, 3, 3.6, 4, 4.8, 6]);
      if (art === 'H') {
        const H = (B * 9) / 16;
        return {
          q: `Eine Leinwand im Format 16 : 9 ist ${n(B)} m breit. Wie hoch ist das Bild?`,
          gegeben: [['B', `${n(B)} m`]],
          gesucht: 'H in m',
          schritte: [
            wahl('Welche Formel?', ['H = B · 9 / 16', 'H = B · 16 / 9', 'H = B / 9 · 16'], 'Höhe ist 9 Teile, Breite 16 Teile.'),
            zahl('Höhe H in m', H, 'm', 'H', `H = ${n(B)} m · 9 / 16 = ${n(H, 3)} m`),
          ],
          a: `H = B · 9 / 16 = ${n(B)} m · 9 / 16 = ${n(H, 3)} m`,
        };
      }
      const tr = pick(rnd, [1.2, 1.5, 1.8, 2, 2.3, 2.8]);
      const D = tr * B;
      if (art === 'TR')
        return {
          q: `Eine Leinwand ist ${n(B)} m breit, der Projektor steht ${n(D, 2)} m davor. Welche Throw Ratio braucht das Objektiv?`,
          gegeben: [
            ['B', `${n(B)} m`],
            ['D', `${n(D, 2)} m`],
          ],
          gesucht: 'Throw Ratio',
          schritte: [
            wahl('Welche Formel?', ['TR = Abstand / Breite', 'TR = Breite / Abstand', 'TR = Abstand · Breite'], 'Abstand je Meter Breite.'),
            zahl('Throw Ratio', tr, '', 'TR', `TR = ${n(D, 2)} m / ${n(B)} m = ${n(tr, 2)} : 1`),
          ],
          a: `TR = D / B = ${n(D, 2)} m / ${n(B)} m = ${n(tr, 2)} : 1`,
        };
      return {
        q: `Ein Projektor hat eine Throw Ratio von ${n(tr)} : 1. Das Bild soll ${n(B)} m breit werden. Wie weit muss er von der Leinwand entfernt stehen?`,
        gegeben: [
          ['TR', `${n(tr)} : 1`],
          ['B', `${n(B)} m`],
        ],
        gesucht: 'D in m',
        schritte: [
          wahl('Welche Formel?', ['D = TR · B', 'D = B / TR', 'D = TR / B'], 'Abstand = Throw Ratio mal Breite.'),
          zahl('Abstand D in m', D, 'm', 'D', `D = ${n(tr)} · ${n(B)} m = ${n(D, 2)} m`),
        ],
        a: `D = TR · B = ${n(tr)} · ${n(B)} m = ${n(D, 2)} m`,
      };
    },
  },

  // ───────────────────────── Ton und Pegel
  {
    key: 'wellenlaenge',
    name: 'Wellenlänge, Frequenz, Periode',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Akustische Grundlagen',
    formel: 'λ = c / f   f = c / λ   T = 1 / f',
    zeichen: 'λ Wellenlänge in m, c Schallgeschwindigkeit (343 m/s), f Frequenz in Hz, T Periodendauer in s',
    idee: 'Eine Welle legt in einer Periode genau eine Wellenlänge zurück. Tiefe Töne haben lange Wellen (mehrere Meter), hohe Töne kurze (Zentimeter).',
    vorgehen: ['c aus der Aufgabe (Luft meist 343 m/s, manchmal 340).', 'λ = c / f, f = c / λ.', 'Periodendauer: T = 1 / f, in ms · 1000.'],
    fehler: ['kHz nicht in Hz umgerechnet.', 'λ = f / c gerechnet.'],
    merke: '100 Hz ≈ 3,4 m, 1 kHz ≈ 34 cm.',
    gen(rnd = Math.random) {
      const c = pick(rnd, [340, 343]);
      const art = pick(rnd, ['l', 'l', 'f', 'T']);
      if (art === 'f') {
        const l = pick(rnd, [0.5, 1, 1.7, 2, 3.43, 5, 6.86]);
        const f = c / l;
        return {
          q: `Welche Frequenz hat eine Schallwelle mit ${n(l)} m Wellenlänge (c = ${c} m/s)?`,
          gegeben: [
            ['λ', `${n(l)} m`],
            ['c', `${c} m/s`],
          ],
          gesucht: 'f in Hz',
          schritte: [wahl('Welche Formel?', ['f = c / λ', 'f = λ / c', 'f = c · λ'], 'Nach f umgestellt.'), zahl('Frequenz f in Hz', f, 'Hz', 'f', `f = ${c} m/s / ${n(l)} m = ${n(f, 1)} Hz`)],
          a: `f = c / λ = ${c} m/s / ${n(l)} m = ${n(f, 1)} Hz`,
        };
      }
      const f = pick(rnd, [40, 50, 63, 80, 100, 250, 500, 1000, 4000]);
      if (art === 'T') {
        const T = 1000 / f;
        return {
          q: `Wie viele Millisekunden dauert eine Periode eines ${n(f)}-Hz-Tons?`,
          gegeben: [['f', `${n(f)} Hz`]],
          gesucht: 'T in ms',
          schritte: [
            wahl('Welche Formel?', ['T = 1 / f', 'T = f / 1000', 'T = c / f'], 'Periodendauer ist der Kehrwert der Frequenz.'),
            zahl('Periodendauer in ms', T, 'ms', 'T', `T = 1 / ${n(f)} Hz = ${n(T / 1000, 5)} s = ${n(T, 3)} ms`),
          ],
          a: `T = 1 / f = 1 / ${n(f)} Hz = ${n(T, 3)} ms`,
        };
      }
      const l = c / f;
      return {
        q: `Wie groß ist die Wellenlänge eines Tons mit ${n(f)} Hz (c = ${c} m/s)?`,
        gegeben: [
          ['f', `${n(f)} Hz`],
          ['c', `${c} m/s`],
        ],
        gesucht: 'λ in m',
        schritte: [
          wahl('Welche Formel?', ['λ = c / f', 'λ = f / c', 'λ = c · f'], 'Schallgeschwindigkeit durch Frequenz.'),
          zahl('Wellenlänge λ in m', l, 'm', 'λ', `λ = ${c} m/s / ${n(f)} Hz = ${n(l, 3)} m`),
        ],
        a: `λ = c / f = ${c} m/s / ${n(f)} Hz = ${n(l, 3)} m`,
      };
    },
  },
  {
    key: 'laufzeit',
    name: 'Laufzeit und Delay',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Akustische Grundlagen',
    formel: 't = s / c   s = c · t',
    zeichen: 't Laufzeit in s (· 1000 = ms), s Weg in m, c = 343 m/s',
    idee: 'Schall braucht für jeden Meter knapp 3 ms. Ein Delay-Lautsprecher weiter hinten muss genau so lange verzögert werden, wie der Schall der Hauptbeschallung bis dorthin braucht.',
    vorgehen: ['Abstand zur Hauptbeschallung bestimmen.', 't = s / c.', 'In ms umrechnen (· 1000).'],
    fehler: ['Ergebnis in s statt ms angegeben.', 's · c statt s / c gerechnet.'],
    merke: 'Faustregel: 1 m ≈ 2,9 ms, 100 m ≈ 0,29 s.',
    gen(rnd = Math.random) {
      const c = 343;
      if (rnd() < 0.7) {
        const s = pick(rnd, [10, 20, 25, 30, 40, 50, 60, 75]);
        const t = (s / c) * 1000;
        return {
          q: `Ein Delay-Lautsprecher steht ${n(s)} m hinter der Hauptbeschallung. Um wie viele ms muss sein Signal verzögert werden (c = 343 m/s)?`,
          gegeben: [
            ['s', `${n(s)} m`],
            ['c', '343 m/s'],
          ],
          gesucht: 't in ms',
          schritte: [
            wahl('Welche Formel?', ['t = s / c', 't = c / s', 't = s · c'], 'Weg durch Geschwindigkeit.'),
            zahl('Delay in ms', t, 'ms', 't', `t = ${n(s)} m / 343 m/s = ${n(t / 1000, 4)} s = ${n(t, 1)} ms`),
          ],
          a: `t = s / c = ${n(s)} m / 343 m/s = ${n(t, 1)} ms`,
        };
      }
      const t = pick(rnd, [5, 10, 15, 20, 30, 50]);
      const s = (c * t) / 1000;
      return {
        q: `Ein Laufzeitunterschied von ${t} ms zwischen zwei Lautsprechern entspricht welchem Wegunterschied (c = 343 m/s)?`,
        gegeben: [
          ['t', `${t} ms`],
          ['c', '343 m/s'],
        ],
        gesucht: 's in m',
        schritte: [zahl('Zeit in s', t / 1000, 's', 't', `${t} ms = ${n(t / 1000, 3)} s`), zahl('Wegunterschied in m', s, 'm', 's', `s = 343 m/s · ${n(t / 1000, 3)} s = ${n(s, 2)} m`)],
        a: `s = c · t = 343 m/s · ${n(t / 1000, 3)} s = ${n(s, 2)} m`,
      };
    },
  },
  {
    key: 'pegel-abstand',
    name: 'Schallpegel und Entfernung',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Pegel und Dezibel',
    formel: 'Punktquelle: L₂ = L₁ − 20 · lg(r₂ / r₁)   Linienquelle: L₂ = L₁ − 10 · lg(r₂ / r₁)',
    zeichen: 'L Schalldruckpegel in dB, r Abstand in m',
    idee: 'Bei einer Punktquelle sinkt der Pegel um 6 dB je Entfernungsverdopplung, bei einer Linienquelle (Line-Array im Nahfeld) nur um 3 dB.',
    vorgehen: ['Verhältnis r₂ / r₁ bilden.', 'Logarithmus, mal 20 (Punkt) oder 10 (Linie).', 'Vom Ausgangspegel abziehen.'],
    fehler: ['10 und 20 verwechselt.', 'Abstände in die falsche Richtung ins Verhältnis gesetzt.'],
    merke: 'Punktquelle: − 6 dB je Verdopplung. Line-Array: − 3 dB.',
    gen(rnd = Math.random) {
      const r1 = pick(rnd, [1, 1, 2, 4]);
      const r2 = r1 * pick(rnd, [2, 4, 5, 8, 10, 16, 25]);
      const L1 = pick(rnd, [110, 115, 120, 125, 130]);
      const linie = rnd() < 0.3;
      const k = linie ? 10 : 20;
      const d = k * lg(r2 / r1);
      const L2 = L1 - d;
      return {
        q: `${linie ? 'Ein Line-Array (Linienquelle)' : 'Ein Lautsprecher (Punktquelle)'} erzeugt in ${n(r1)} m Abstand ${n(L1)} dB. Welcher Pegel herrscht in ${n(r2)} m?`,
        gegeben: [
          ['L₁', `${n(L1)} dB`],
          ['r₁', `${n(r1)} m`],
          ['r₂', `${n(r2)} m`],
        ],
        gesucht: 'L₂ in dB',
        schritte: [
          wahl(
            `Welcher Faktor für eine ${linie ? 'Linienquelle' : 'Punktquelle'}?`,
            linie ? ['10 · lg(r₂ / r₁)', '20 · lg(r₂ / r₁)', '6 · lg(r₂ / r₁)'] : ['20 · lg(r₂ / r₁)', '10 · lg(r₂ / r₁)', '6 · lg(r₂ / r₁)'],
            linie ? 'Linienquelle: 3 dB je Verdopplung → 10 · lg.' : 'Punktquelle: 6 dB je Verdopplung → 20 · lg.',
          ),
          zahl('Pegelabnahme in dB', d, 'dB', 'ΔL', `${k} · lg(${n(r2)} / ${n(r1)}) = ${n(d, 1)} dB`),
          zahl('Pegel L₂ in dB', L2, 'dB', 'L₂', `L₂ = ${n(L1)} dB − ${n(d, 1)} dB = ${n(L2, 1)} dB`),
        ],
        a: `L₂ = L₁ − ${k} · lg(r₂ / r₁) = ${n(L1)} dB − ${n(d, 1)} dB = ${n(L2, 1)} dB`,
      };
    },
  },
  {
    key: 'kennschall',
    name: 'Pegel aus Kennschalldruck',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Pegel und Dezibel',
    formel: 'L = L_K + 10 · lg(P / 1 W) − 20 · lg(r / 1 m)',
    zeichen: 'L_K Kennschalldruck in dB (1 W / 1 m), P Leistung in W, r Abstand in m',
    idee: 'Der Kennschalldruck gilt für 1 W in 1 m. Mehr Leistung bringt + 10 · lg(P), mehr Abstand kostet − 20 · lg(r).',
    vorgehen: ['Leistungsgewinn: 10 · lg(P).', 'Abstandsverlust: 20 · lg(r).', 'L = L_K + Gewinn − Verlust.'],
    fehler: ['Für die Leistung 20 · lg genommen.', 'Den Abstand vergessen, wenn er nicht 1 m ist.'],
    merke: 'Doppelte Leistung: nur + 3 dB.',
    gen(rnd = Math.random) {
      const K = pick(rnd, [88, 92, 95, 98, 100, 104]);
      const P = pick(rnd, [10, 50, 100, 200, 400, 800, 1000]);
      const r = pick(rnd, [1, 2, 4, 8, 10, 16, 20]);
      const g = 10 * lg(P);
      const v = 20 * lg(r);
      const L = K + g - v;
      return {
        q: `Ein Lautsprecher hat ${n(K)} dB Kennschalldruck (1 W / 1 m) und wird mit ${n(P)} W betrieben. Welcher Pegel ergibt sich in ${n(r)} m Abstand?`,
        gegeben: [
          ['L_K', `${n(K)} dB`],
          ['P', `${n(P)} W`],
          ['r', `${n(r)} m`],
        ],
        gesucht: 'L in dB',
        schritte: [
          zahl('Leistungsgewinn 10 · lg(P) in dB', g, 'dB', 'ΔL_P', `10 · lg(${n(P)}) = ${n(g, 1)} dB`),
          zahl('Abstandsverlust 20 · lg(r) in dB', v, 'dB', 'ΔL_r', `20 · lg(${n(r)}) = ${n(v, 1)} dB`),
          zahl('Pegel L in dB', L, 'dB', 'L', `L = ${n(K)} + ${n(g, 1)} − ${n(v, 1)} = ${n(L, 1)} dB`),
        ],
        a: `L = L_K + 10 · lg(P) − 20 · lg(r) = ${n(K)} + ${n(g, 1)} − ${n(v, 1)} = ${n(L, 1)} dB`,
      };
    },
  },
  {
    key: 'db-faktor',
    name: 'Dezibel und Faktor',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Pegel und Dezibel',
    formel: 'Leistung: Faktor = 10^(dB / 10)   Spannung: Faktor = 10^(dB / 20)   n gleiche Quellen: ΔL = 10 · lg(n)   dBu in Volt: U = 0,775 V · 10^(dBu / 20)',
    zeichen: 'dB Pegeldifferenz, dBu Pegel bezogen auf 0,775 V, ΔL Pegelzuwachs in dB',
    idee: 'Dezibel beschreibt Verhältnisse. Für Leistungen gilt 10 · lg, für Spannungen und Schalldruck 20 · lg. Rückwärts rechnest du mit 10 hoch.',
    vorgehen: ['Klären: Leistung (10) oder Spannung/Schalldruck (20)?', 'Faktor = 10^(dB / 10) bzw. 10^(dB / 20).', 'Mehrere gleiche Quellen: + 10 · lg(n).'],
    fehler: ['10 und 20 verwechselt.', 'Pegel einfach addiert: zwei Boxen mit 100 dB sind 103 dB, nicht 200 dB.'],
    merke: '+ 3 dB = doppelte Leistung, + 6 dB = doppelte Spannung, + 10 dB = zehnfache Leistung.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['P', 'U', 'n', 'dbu']);
      if (art === 'n') {
        const k = pick(rnd, [2, 3, 4, 6, 8, 10]);
        const L = pick(rnd, [85, 90, 94, 100]);
        const Lg = L + 10 * lg(k);
        return {
          q: `${k} gleich laute Quellen mit je ${L} dB spielen gleichzeitig (unkorreliert). Wie groß ist der Gesamtpegel?`,
          gegeben: [
            ['n', String(k)],
            ['L', `${L} dB`],
          ],
          gesucht: 'L_ges in dB',
          schritte: [
            wahl('Welche Formel?', ['L_ges = L + 10 · lg(n)', 'L_ges = n · L', 'L_ges = L + 20 · lg(n)'], 'Leistungen addieren sich: 10 · lg.'),
            zahl('Gesamtpegel in dB', Lg, 'dB', 'L', `${L} dB + 10 · lg(${k}) = ${L} + ${n(10 * lg(k), 1)} = ${n(Lg, 1)} dB`),
          ],
          a: `L_ges = L + 10 · lg(n) = ${L} dB + ${n(10 * lg(k), 1)} dB = ${n(Lg, 1)} dB`,
        };
      }
      if (art === 'dbu') {
        const u = pick(rnd, [-10, -6, 0, 4, 6, 10, 18]);
        const U = 0.775 * 10 ** (u / 20);
        return {
          q: `Ein Signal hat ${u} dBu. Welche Spannung ist das (0 dBu = 0,775 V)?`,
          gegeben: [
            ['L', `${u} dBu`],
            ['U₀', '0,775 V'],
          ],
          gesucht: 'U in V',
          schritte: [
            wahl('Welche Formel?', ['U = 0,775 V · 10^(L / 20)', 'U = 0,775 V · 10^(L / 10)', 'U = 0,775 V · L / 20'], 'Spannung: 20 im Nenner.'),
            zahl('Spannung U in V', U, 'V', 'U', `U = 0,775 V · 10^(${u} / 20) = ${n(U, 3)} V`),
          ],
          a: `U = 0,775 V · 10^(${u} / 20) = ${n(U, 3)} V`,
        };
      }
      const d = pick(rnd, [3, 6, 9, 10, 12, 20]);
      const k = art === 'P' ? 10 : 20;
      const f = 10 ** (d / k);
      return {
        q: art === 'P' ? `Wie viel mehr Verstärkerleistung (Faktor) brauchst du für ${d} dB mehr Pegel?` : `Um welchen Faktor ändert sich die Spannung bei + ${d} dB?`,
        gegeben: [['ΔL', `${d} dB`]],
        gesucht: 'Faktor',
        schritte: [
          wahl(
            art === 'P' ? 'Leistung: welche Formel?' : 'Spannung: welche Formel?',
            art === 'P' ? ['10^(dB / 10)', '10^(dB / 20)', 'dB / 10'] : ['10^(dB / 20)', '10^(dB / 10)', 'dB / 20'],
            art === 'P' ? 'Leistungsgrößen: 10.' : 'Feldgrößen (Spannung, Schalldruck): 20.',
          ),
          zahl('Faktor', f, '', 'Faktor', `10^(${d} / ${k}) = ${n(f, 2)}`),
        ],
        a: `Faktor = 10^(${d} / ${k}) = ${n(f, 2)}`,
      };
    },
  },
  {
    key: 'kompressor',
    name: 'Kompressor',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Dynamikbearbeitung',
    formel: 'L_aus = T + (L_ein − T) / Ratio   Gain Reduction = (L_ein − T) − (L_ein − T) / Ratio',
    zeichen: 'T Threshold in dB, Ratio z. B. 4 : 1, L_ein Eingangspegel, L_aus Ausgangspegel',
    idee: 'Unter dem Threshold passiert nichts. Was darüber liegt, wird durch die Ratio geteilt. Bei 4 : 1 kommt von 8 dB Überschuss nur 2 dB durch.',
    vorgehen: ['Überschuss: L_ein − T.', 'Überschuss durch Ratio.', 'L_aus = T + verkleinerter Überschuss (plus Make-up-Gain, falls gegeben).'],
    fehler: ['Den ganzen Eingangspegel durch die Ratio geteilt.', 'Vorzeichen bei negativen dB-Werten verwechselt.'],
    merke: 'Gain Reduction = Überschuss − Überschuss / Ratio.',
    gen(rnd = Math.random) {
      const T = pick(rnd, [-30, -24, -20, -18, -12, -10]);
      const r = pick(rnd, [2, 3, 4, 5, 8, 10]);
      const ue = pick(rnd, [6, 8, 10, 12, 15, 20]);
      const i = T + ue;
      const o = T + ue / r;
      const gr = ue - ue / r;
      const fragGr = rnd() < 0.35;
      return {
        q: `Kompressor: Threshold ${T} dB, Ratio ${r} : 1. Eingangspegel ${i} dB. Wie groß ist ${fragGr ? 'die Gain Reduction' : 'der Ausgangspegel'}?`,
        gegeben: [
          ['T', `${T} dB`],
          ['Ratio', `${r} : 1`],
          ['L_ein', `${i} dB`],
        ],
        gesucht: fragGr ? 'Gain Reduction in dB' : 'L_aus in dB',
        schritte: [
          zahl('Überschuss über dem Threshold in dB', ue, 'dB', 'Ü', `${i} − (${T}) = ${ue} dB`),
          zahl('Überschuss nach dem Kompressor in dB', ue / r, 'dB', 'Ü', `${ue} dB / ${r} = ${n(ue / r, 2)} dB`),
          fragGr ? zahl('Gain Reduction in dB', gr, 'dB', 'GR', `${ue} − ${n(ue / r, 2)} = ${n(gr, 2)} dB`) : zahl('Ausgangspegel in dB', o, 'dB', 'L_aus', `${T} + ${n(ue / r, 2)} = ${n(o, 2)} dB`),
        ],
        a: fragGr ? `Überschuss ${ue} dB → ${n(ue / r, 2)} dB; Gain Reduction = ${n(gr, 2)} dB` : `L_aus = T + (L_ein − T) / Ratio = ${T} + ${ue} / ${r} = ${n(o, 2)} dB`,
      };
    },
  },
  {
    key: 'laerm',
    name: 'Lärmdosis und Expositionszeit',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Lautsprechersysteme und Lärmschutz',
    formel: 'erlaubte Zeit = 8 h / 2^((L − 85) / 3)',
    zeichen: 'L Pegel in dB(A), 85 dB(A) über 8 h = 100 % Tagesdosis',
    idee: 'Je 3 dB mehr verdoppelt sich die Schallenergie. Damit die Dosis gleich bleibt, halbiert sich die erlaubte Zeit.',
    vorgehen: ['Wie viele dB über 85? (L − 85)', 'Durch 3: so oft wird halbiert.', '8 h durch 2 hoch diese Zahl.'],
    fehler: ['Je 6 dB halbiert statt je 3 dB.', 'In Minuten umrechnen vergessen.'],
    merke: '88 dB: 4 h, 91 dB: 2 h, 94 dB: 1 h, 100 dB: 15 min.',
    gen(rnd = Math.random) {
      const L = pick(rnd, [88, 91, 94, 97, 100, 103]);
      const k = (L - 85) / 3;
      const h = 8 / 2 ** k;
      const min = h * 60;
      return {
        q: `Wie lange darf man ${L} dB(A) ohne Gehörschutz ausgesetzt sein, damit die Tagesdosis von 85 dB(A) über 8 h nicht überschritten wird? Gib das Ergebnis in Minuten an.`,
        gegeben: [
          ['L', `${L} dB(A)`],
          ['Bezug', '85 dB(A), 8 h'],
        ],
        gesucht: 't in min',
        schritte: [zahl('Wie oft wird halbiert?', k, '', 'k', `(${L} − 85) / 3 = ${k}`), zahl('Zeit in min', min, 'min', 't', `8 h / 2^${k} = ${n(h, 3)} h = ${n(min, 1)} min`)],
        a: `t = 8 h / 2^((${L} − 85) / 3) = 8 h / ${2 ** k} = ${n(min, 1)} min`,
      };
    },
  },
  {
    key: 'im3',
    name: 'Intermodulation (IM3)',
    gruppe: 'ton',
    lf: 'lf8',
    topic: 'Mikrofone und Funk',
    formel: 'Untere IM3: f_IM = 2 · f₁ − f₂\nObere IM3: f_IM = 2 · f₂ − f₁',
    zeichen: 'f₁, f₂ Trägerfrequenzen in MHz (f₁ ist die kleinere), f_IM Störfrequenz in MHz',
    idee: 'Zwei Sender erzeugen zusammen Störfrequenzen. Die stärksten liegen bei 2 · f₁ − f₂ und 2 · f₂ − f₁, also genau einen Abstand unter und über dem Paar. Dort darf keine weitere Funkstrecke liegen.',
    vorgehen: ['Abstand f₂ − f₁ bestimmen.', 'Untere IM3: f₁ − Abstand (= 2 · f₁ − f₂).', 'Obere IM3: f₂ + Abstand (= 2 · f₂ − f₁).'],
    fehler: ['f₁ + f₂ gerechnet.', 'Nur eine der beiden Frequenzen angegeben.'],
    merke: 'IM3 liegt immer einen Abstand neben dem Paar.',
    gen(rnd = Math.random) {
      const f1 = stufe(rnd, 823, 830, 0.1);
      const f2 = f1 + pick(rnd, [0.4, 0.6, 0.8, 1, 1.2, 1.5]);
      const u = 2 * f1 - f2;
      const o = 2 * f2 - f1;
      const oben = rnd() < 0.5;
      return {
        q: `Zwei Funkstrecken senden auf ${n(f1, 3)} MHz und ${n(f2, 3)} MHz. Auf welcher Frequenz liegt das ${oben ? 'obere' : 'untere'} IM3-Produkt?`,
        gegeben: [
          ['f₁', `${n(f1, 3)} MHz`],
          ['f₂', `${n(f2, 3)} MHz`],
        ],
        gesucht: `IM3 ${oben ? 'oben' : 'unten'} in MHz`,
        schritte: [
          wahl(
            'Welche Formel?',
            oben ? ['2 · f₂ − f₁', '2 · f₁ − f₂', 'f₁ + f₂'] : ['2 · f₁ − f₂', '2 · f₂ − f₁', 'f₂ − f₁'],
            oben ? 'Oben: doppelte obere minus untere.' : 'Unten: doppelte untere minus obere.',
          ),
          zahl(`IM3 ${oben ? 'oben' : 'unten'} in MHz`, oben ? o : u, 'MHz', 'f', oben ? `2 · ${n(f2, 3)} − ${n(f1, 3)} = ${n(o, 3)} MHz` : `2 · ${n(f1, 3)} − ${n(f2, 3)} = ${n(u, 3)} MHz`),
        ],
        a: `IM3: 2 · f₁ − f₂ = ${n(u, 3)} MHz und 2 · f₂ − f₁ = ${n(o, 3)} MHz`,
      };
    },
  },
  {
    key: 'daempfungsfaktor',
    name: 'Dämpfungsfaktor',
    gruppe: 'ton',
    lf: 'lf1',
    topic: 'Audiosignale und Kabel',
    formel: 'D = Z / (R_i + R_L)',
    zeichen: 'D Dämpfungsfaktor, Z Lautsprecherimpedanz in Ω, R_i Innenwiderstand des Verstärkers, R_L Leitungswiderstand (hin und zurück)',
    idee: 'Der Verstärker soll die Membran gut bremsen können. Das klappt, wenn alles zwischen Endstufe und Box (Innenwiderstand plus Kabel) klein ist gegenüber der Box-Impedanz.',
    vorgehen: ['Widerstände vor der Box addieren: R_i + R_L.', 'Box-Impedanz durch diese Summe teilen.'],
    fehler: ['Kabelwiderstand vergessen.', 'Bruch umgedreht.'],
    merke: 'Lange, dünne Lautsprecherkabel ruinieren den Dämpfungsfaktor.',
    gen(rnd = Math.random) {
      const Z = pick(rnd, [4, 8]);
      const Ri = pick(rnd, [0.01, 0.02, 0.04, 0.05]);
      const RL = pick(rnd, [0.1, 0.15, 0.2, 0.3, 0.4]);
      const D = Z / (Ri + RL);
      return {
        q: `Verstärker R_i = ${n(Ri)} Ω, Leitung (hin und zurück) ${n(RL)} Ω, Box ${Z} Ω. Wie groß ist der wirksame Dämpfungsfaktor?`,
        gegeben: [
          ['Z', `${Z} Ω`],
          ['R_i', `${n(Ri)} Ω`],
          ['R_L', `${n(RL)} Ω`],
        ],
        gesucht: 'D',
        schritte: [zahl('Widerstand vor der Box in Ω', Ri + RL, 'Ω', 'R', `${n(Ri)} + ${n(RL)} = ${n(Ri + RL)} Ω`), zahl('Dämpfungsfaktor D', D, '', 'D', `D = ${Z} Ω / ${n(Ri + RL)} Ω = ${n(D, 1)}`)],
        a: `D = Z / (R_i + R_L) = ${Z} Ω / ${n(Ri + RL)} Ω = ${n(D, 1)}`,
      };
    },
  },
);

RECHENWEGE_ALLE.push(
  // ───────────────────────── Versammlungsstätte und Arbeitsschutz
  {
    key: 'rettungsweg',
    name: 'Rettungswegbreite',
    gruppe: 'sicherheit',
    lf: 'lf3',
    topic: 'Rettungswege',
    formel: 'In Gebäuden: b = aufgerundet(P / 200) · 1,20 m\nIm Freien: b = aufgerundet(P / 600) · 1,20 m',
    zeichen: 'b Breite aller Rettungswege in m, P Personen; Mindestbreite 1,20 m',
    idee: 'Die MVStättV rechnet in Modulen: Je angefangene 200 Personen (im Freien 600) braucht es 1,20 m Rettungswegbreite. Angefangen heißt: immer aufrunden.',
    vorgehen: ['Personen durch 200 (Freien: 600) teilen.', 'Auf die nächste ganze Zahl aufrunden.', 'Mal 1,20 m.'],
    fehler: ['Abgerundet oder mit der Kommazahl weitergerechnet.', 'Im Freien mit 200 statt 600 gerechnet.'],
    merke: 'Rückwärts: Personen = Breite / 1,20 m · 200 (abrunden auf ganze Module).',
    gen(rnd = Math.random) {
      const frei = rnd() < 0.3;
      const je = frei ? 600 : 200;
      const P = frei ? stufe(rnd, 1500, 9000, 250) : stufe(rnd, 250, 1900, 50);
      const m = Math.ceil(P / je);
      const b = m * 1.2;
      return {
        q: `Wie breit müssen die Rettungswege für ${n(P)} Personen ${frei ? 'bei einer Veranstaltung im Freien' : 'in einer Halle'} nach MVStättV insgesamt mindestens sein?`,
        gegeben: [
          ['P', `${n(P)} Personen`],
          ['je 1,20 m', `${je} Personen`],
        ],
        gesucht: 'b in m',
        schritte: [
          wahl('Wie rundest du die Module?', ['aufrunden (angefangene)', 'abrunden', 'gar nicht runden'], 'Je angefangene 200 bzw. 600 Personen.'),
          zahl('Anzahl Module', m, '', 'Module', `${n(P)} / ${je} = ${n(P / je, 2)} → ${m}`),
          zahl('Breite in m', b, 'm', 'b', `${m} · 1,20 m = ${n(b, 2)} m`),
        ],
        a: `${n(P)} / ${je} = ${n(P / je, 2)} → ${m} Module; b = ${m} · 1,20 m = ${n(b, 2)} m`,
      };
    },
  },
  {
    key: 'personen-flaeche',
    name: 'Besucherzahl aus der Fläche',
    gruppe: 'sicherheit',
    lf: 'lf3',
    topic: 'Versammlungsstättenverordnung',
    formel: 'Personen = Fläche · Personen je m²\nRichtwerte je m²: Stehplätze 2, Reihen 2, Tische 1',
    zeichen: 'Fläche in m²',
    idee: 'Die zulässige Besucherzahl richtet sich nach der Fläche und der Nutzung. Stehplätze und Reihenbestuhlung: 2 Personen je m². Mit Tischen: 1 Person je m².',
    vorgehen: ['Fläche ausrechnen (Länge · Breite).', 'Nutzung erkennen: stehen/Reihen → 2, Tische → 1.', 'Fläche mal Faktor.'],
    fehler: ['Bei Tischen 2 je m² genommen.', 'Fläche nicht ausgerechnet.'],
    merke: 'Stehen oder Reihen: 2 je m². Tische: 1 je m².',
    gen(rnd = Math.random) {
      const a = pick(rnd, [12, 15, 18, 20, 25, 30]);
      const b = pick(rnd, [10, 12, 15, 20]);
      const tisch = rnd() < 0.35;
      const k = tisch ? 1 : 2;
      const A = a * b;
      return {
        q: `Ein Raum ist ${a} m × ${b} m groß und wird ${tisch ? 'mit Tischen und Stühlen' : 'mit Stehplätzen'} genutzt. Wie viele Besucher sind zulässig?`,
        gegeben: [
          ['Fläche', `${a} m × ${b} m`],
          ['Nutzung', tisch ? 'Tische' : 'Stehplätze'],
        ],
        gesucht: 'Personen',
        schritte: [
          zahl('Fläche in m²', A, 'm²', 'A', `${a} m · ${b} m = ${A} m²`),
          wahl('Wie viele Personen je m²?', tisch ? ['1', '2', '4'] : ['2', '1', '4'], tisch ? 'Mit Tischen: 1 je m².' : 'Stehplätze: 2 je m².'),
          zahl('Zulässige Besucher', A * k, '', 'P', `${A} m² · ${k} = ${A * k}`),
        ],
        a: `A = ${A} m²; ${A} m² · ${k} Personen/m² = ${A * k} Besucher`,
      };
    },
  },
  {
    key: 'anzahl-je',
    name: 'Anzahl je Personen (aufrunden)',
    gruppe: 'sicherheit',
    lf: 'lf11',
    topic: 'Sicherheitskonzept',
    formel: 'Eine Kraft je N Personen: Anzahl = aufgerundet(Personen / N)\nIn Prozent: Anzahl = aufgerundet(Personen · p / 100)',
    zeichen: 'N Personen je Kraft, p Prozentsatz. Beispiele: Ordner je 100 Besucher, Sanitäter je 1000, Ersthelfer 5 % (Verwaltung) oder 10 %, Brandschutzhelfer 5 %',
    idee: 'Viele Vorgaben sagen „einer je so und so viele“ oder „so viel Prozent“. Weil es keine halben Menschen gibt und die Vorgabe ein Minimum ist, wird immer aufgerundet.',
    vorgehen: ['Vorgabe lesen: je X Personen oder Prozent?', 'Teilen bzw. Prozent ausrechnen.', 'Aufrunden.'],
    fehler: ['Abgerundet: dann sind es zu wenige.', 'Prozent als Teiler genommen (durch 5 statt · 0,05).'],
    merke: 'Mindestvorgaben immer aufrunden.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['ordner', 'san', 'erst', 'brand']);
      if (art === 'ordner' || art === 'san') {
        const je = art === 'ordner' ? pick(rnd, [50, 100, 150, 200]) : 1000;
        const s = art === 'san' ? pick(rnd, [2, 3, 4]) : 1;
        const P = stufe(rnd, 1200, 9800, 150);
        const roh = (P / je) * s;
        const k = Math.ceil(roh);
        const wer = art === 'ordner' ? `einen Ordner je ${je} Besucher` : `${s} Sanitäter je 1000 Besucher`;
        return {
          q: `Ein Konzert hat ${n(P)} Besucher. Das Sicherheitskonzept sieht ${wer} vor. Wie viele ${art === 'ordner' ? 'Ordner' : 'Sanitäter'} brauchst du?`,
          gegeben: [
            ['P', `${n(P)} Besucher`],
            ['Vorgabe', wer],
          ],
          gesucht: 'Anzahl',
          schritte: [
            wahl('Wie wird gerundet?', ['aufrunden', 'abrunden', 'kaufmännisch'], 'Mindestvorgabe: aufrunden.'),
            zahl('Anzahl', k, '', 'n', `${n(P)} / ${je}${s > 1 ? ` · ${s}` : ''} = ${n(roh, 2)} → ${k}`),
          ],
          a: `${n(P)} / ${je}${s > 1 ? ` · ${s}` : ''} = ${n(roh, 2)}, aufgerundet ${k}`,
        };
      }
      const p = art === 'erst' ? pick(rnd, [5, 10]) : 5;
      const N = stufe(rnd, 22, 180, 1);
      const roh = (N * p) / 100;
      const k = Math.ceil(roh);
      return {
        q: `Ein Betrieb hat ${N} Beschäftigte. Vorgeschrieben sind mindestens ${p} % ${art === 'erst' ? 'Ersthelfer' : 'Brandschutzhelfer'}. Wie viele brauchst du?`,
        gegeben: [
          ['Beschäftigte', String(N)],
          ['Anteil', `${p} %`],
        ],
        gesucht: 'Anzahl',
        schritte: [zahl(`${p} % von ${N}`, roh, '', 'n', `${N} · ${p} / 100 = ${n(roh, 2)}`), zahl('Anzahl (aufgerundet)', k, '', 'n', `${n(roh, 2)} → ${k}`)],
        a: `${N} · ${p} % = ${n(roh, 2)}, aufgerundet ${k}`,
      };
    },
  },
  {
    key: 'risiko',
    name: 'Risikozahl',
    gruppe: 'sicherheit',
    lf: 'lf11',
    topic: 'Gefährdungsbeurteilung',
    formel: 'R = W · S   Senkung in % = (R_alt − R_neu) / R_alt · 100',
    zeichen: 'W Eintrittswahrscheinlichkeit (1 bis 5), S Schadensschwere (1 bis 5), R Risikozahl',
    idee: 'In der Risikomatrix wird Wahrscheinlichkeit mal Schwere gerechnet. Maßnahmen senken meist die Wahrscheinlichkeit, manchmal die Schwere.',
    vorgehen: ['R = W · S.', 'Nach der Maßnahme neu rechnen.', 'Senkung: Differenz durch alten Wert.'],
    fehler: ['W und S addiert.', 'Die Senkung auf den neuen statt auf den alten Wert bezogen.'],
    merke: 'Hohe Risikozahl: zuerst Maßnahmen nach STOP-Prinzip.',
    gen(rnd = Math.random) {
      const W = pick(rnd, [3, 4, 5]);
      const S = pick(rnd, [2, 3, 4, 5]);
      const w = W - pick(rnd, [1, 2]);
      const R = W * S;
      const Rn = w * S;
      const p = ((R - Rn) / R) * 100;
      return {
        q: `Ein Risiko wurde mit W = ${W} und S = ${S} bewertet. Durch eine Absperrung sinkt W auf ${w}. Um wie viel Prozent sinkt die Risikozahl?`,
        gegeben: [
          ['W', String(W)],
          ['S', String(S)],
          ['W neu', String(w)],
        ],
        gesucht: 'Senkung in %',
        schritte: [
          zahl('Risikozahl vorher', R, '', 'R', `${W} · ${S} = ${R}`),
          zahl('Risikozahl nachher', Rn, '', 'R', `${w} · ${S} = ${Rn}`),
          zahl('Senkung in %', p, '%', 'Senkung', `(${R} − ${Rn}) / ${R} · 100 = ${n(p, 1)} %`),
        ],
        a: `R = ${R} → ${Rn}; Senkung = (${R} − ${Rn}) / ${R} · 100 % = ${n(p, 1)} %`,
      };
    },
  },

  // ───────────────────────── Personal, Zeit, Transport
  {
    key: 'personenstunden',
    name: 'Personenstunden',
    gruppe: 'planung',
    lf: 'lf9',
    topic: 'Personalplanung',
    formel: 'PS = Personen · Stunden   Dauer = PS / Personen   Personen = aufgerundet(PS / Stunden)',
    zeichen: 'PS Personenstunden (Arbeitsaufwand)',
    idee: 'Personenstunden messen den Arbeitsaufwand. 4 Leute 5 Stunden sind 20 Personenstunden. Mit mehr Leuten geht es schneller (wenn sich die Arbeit teilen lässt).',
    vorgehen: ['Aufwand: Personen · Stunden.', 'Dauer bei gegebener Crew: Aufwand / Personen.', 'Crewgröße bei gegebener Zeit: Aufwand / Stunden, aufrunden.'],
    fehler: ['Bei der Crewgröße abgerundet.', 'Personen und Stunden addiert.'],
    merke: 'Personen werden immer aufgerundet.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['PS', 'Dauer', 'Personen']);
      if (art === 'PS') {
        const k = pick(rnd, [3, 4, 5, 6, 8]);
        const h = pick(rnd, [4, 6, 7.5, 8, 10]);
        return {
          q: `${k} Techniker arbeiten je ${n(h)} h. Wie viele Personenstunden sind das?`,
          gegeben: [
            ['Personen', String(k)],
            ['Stunden', `${n(h)} h`],
          ],
          gesucht: 'Personenstunden',
          schritte: [
            wahl('Welche Formel?', ['Personen · Stunden', 'Personen + Stunden', 'Stunden / Personen'], 'Aufwand = Leute mal Zeit.'),
            zahl('Personenstunden', k * h, 'h', 'PS', `${k} · ${n(h)} h = ${n(k * h)} h`),
          ],
          a: `${k} · ${n(h)} h = ${n(k * h)} Personenstunden`,
        };
      }
      const PS = pick(rnd, [36, 48, 60, 72, 90, 120]);
      if (art === 'Dauer') {
        const k = pick(rnd, [4, 6, 8, 10, 12]);
        return {
          q: `Ein Arbeitspaket umfasst ${PS} Personenstunden. Es sind ${k} Techniker verfügbar. Wie lange dauert es?`,
          gegeben: [
            ['PS', `${PS} h`],
            ['Personen', String(k)],
          ],
          gesucht: 'Dauer in h',
          schritte: [
            wahl('Welche Formel?', ['Dauer = PS / Personen', 'Dauer = PS · Personen', 'Dauer = Personen / PS'], 'Aufwand verteilt sich auf alle.'),
            zahl('Dauer in h', PS / k, 'h', 't', `${PS} h / ${k} = ${n(PS / k, 2)} h`),
          ],
          a: `Dauer = ${PS} Personenstunden / ${k} Personen = ${n(PS / k, 2)} h`,
        };
      }
      const h = pick(rnd, [5, 7, 8, 10]);
      const k = Math.ceil(PS / h);
      return {
        q: `Ein Aufbau braucht ${PS} Personenstunden. Er muss in ${h} h fertig sein. Wie viele Techniker brauchst du mindestens?`,
        gegeben: [
          ['PS', `${PS} h`],
          ['Zeit', `${h} h`],
        ],
        gesucht: 'Personen',
        schritte: [zahl('Rechnerische Personen', PS / h, '', 'n', `${PS} / ${h} = ${n(PS / h, 2)}`), zahl('Personen (aufgerundet)', k, '', 'n', `${n(PS / h, 2)} → ${k}`)],
        a: `${PS} h / ${h} h = ${n(PS / h, 2)}, aufgerundet ${k} Techniker`,
      };
    },
  },
  {
    key: 'zeitplan',
    name: 'Zeitplan rückwärts rechnen',
    gruppe: 'planung',
    lf: 'lf9',
    topic: 'Projektplanung und Gantt',
    formel: 'Beginn = fester Termin − Summe aller Dauern davor',
    zeichen: 'Uhrzeiten in Stunden; über Mitternacht: − 24 h',
    idee: 'Bei Produktionen steht meist ein Termin fest (Einlass, Showbeginn, Ankunft). Von dort rechnest du rückwärts: alle Schritte davor abziehen.',
    vorgehen: ['Festen Termin notieren.', 'Alle Dauern davor addieren (Puffer nicht vergessen).', 'Vom Termin abziehen.'],
    fehler: ['Einen Schritt oder den Puffer vergessen.', 'Über Mitternacht falsch gerechnet.'],
    merke: 'Erst alle Dauern zusammenzählen, dann einmal abziehen.',
    gen(rnd = Math.random) {
      const E = pick(rnd, [18, 19, 20]);
      const s = pick(rnd, [1, 2]);
      const l = pick(rnd, [2, 3, 4]);
      const a = pick(rnd, [3, 4, 5, 6]);
      const p = pick(rnd, [0, 1]);
      const sum = s + l + a + p;
      const B = E - sum;
      return {
        q: `Einlass ist um ${E}:00 Uhr. Vorher brauchst du ${s} h Soundcheck, davor ${l} h Einleuchten und davor ${a} h Aufbau${p ? ', dazu 1 h Puffer' : ''}. Wann muss der Aufbau spätestens beginnen?`,
        gegeben: [
          ['Einlass', `${E}:00 Uhr`],
          ['Dauern', `${a} h + ${l} h + ${s} h${p ? ' + 1 h' : ''}`],
        ],
        gesucht: 'Beginn (Uhrzeit, volle Stunde)',
        schritte: [zahl('Summe der Dauern in h', sum, 'h', 'Σ', `${a} + ${l} + ${s}${p ? ' + 1' : ''} = ${sum} h`), zahl('Beginn (Uhr)', B, 'Uhr', 'Beginn', `${E} − ${sum} = ${B} → ${uhr(B)}`)],
        a: `${E}:00 Uhr − ${sum} h = ${uhr(B)}`,
      };
    },
  },
  {
    key: 'arbzg',
    name: 'Pausen und Ruhezeit (ArbZG)',
    gruppe: 'planung',
    lf: 'lf9',
    topic: 'Personalplanung',
    formel: 'Pause bei über 6 h: 30 min\nPause bei über 9 h: 45 min\nRuhezeit: 11 h (unter 18: 12 h)',
    zeichen: 'JArbSchG für unter 18: über 4,5 h 30 min, über 6 h 60 min Pause, 12 h Ruhezeit',
    idee: 'Nach dem Arbeitsende muss eine ununterbrochene Ruhezeit folgen, bevor es weitergeht. Pausen richten sich nach der Arbeitszeit.',
    vorgehen: ['Arbeitsende notieren.', 'Ruhezeit addieren: 11 h (Jugendliche 12 h).', 'Über Mitternacht: − 24 h.'],
    fehler: ['Bei Jugendlichen 11 statt 12 h genommen.', 'Die Pause zur Ruhezeit gezählt.'],
    merke: 'Ende 23 Uhr + 11 h = frühestens 10 Uhr.',
    gen(rnd = Math.random) {
      if (rnd() < 0.35) {
        const h = pick(rnd, [5, 6.5, 7, 8, 9.5, 10]);
        const p = h > 9 ? 45 : h > 6 ? 30 : 0;
        return {
          q: `Ein Techniker (erwachsen) arbeitet ${n(h)} h. Wie viele Minuten Pause stehen ihm nach ArbZG mindestens zu?`,
          gegeben: [['Arbeitszeit', `${n(h)} h`]],
          gesucht: 'Pause in min',
          schritte: [
            wahl(
              'Welche Regel greift?',
              h > 9
                ? ['über 9 h: 45 min', 'über 6 h: 30 min', 'bis 6 h: keine']
                : h > 6
                  ? ['über 6 h: 30 min', 'über 9 h: 45 min', 'bis 6 h: keine']
                  : ['bis 6 h: keine', 'über 6 h: 30 min', 'über 9 h: 45 min'],
              'ArbZG § 4.',
            ),
            zahl('Pause in min', p, 'min', 'Pause', `${n(h)} h → ${p} min`),
          ],
          a: `${n(h)} h Arbeit → mindestens ${p} min Pause`,
        };
      }
      const jung = rnd() < 0.4;
      const e = pick(rnd, [20, 21, 22, 23, 24, 25]);
      const r = jung ? 12 : 11;
      const b = (e + r) % 24;
      return {
        q: `${jung ? 'Ein Auszubildender unter 18' : 'Ein Techniker'} beendet die Arbeit um ${uhr(e)}. Wann darf er am nächsten Tag frühestens wieder anfangen?`,
        gegeben: [
          ['Ende', uhr(e)],
          ['Alter', jung ? 'unter 18' : 'erwachsen'],
        ],
        gesucht: 'Beginn (Uhr)',
        schritte: [
          wahl('Welche Ruhezeit gilt?', jung ? ['12 h', '11 h', '8 h'] : ['11 h', '12 h', '8 h'], jung ? 'JArbSchG: 12 h.' : 'ArbZG: 11 h.'),
          zahl('Frühester Beginn (Uhr)', b, 'Uhr', 'Beginn', `${e % 24} + ${r} = ${(e % 24) + r} → ${uhr(b)}`),
        ],
        a: `${uhr(e)} + ${r} h Ruhezeit = ${uhr(b)}`,
      };
    },
  },
  {
    key: 'nutzlast',
    name: 'Nutzlast und Auslastung',
    gruppe: 'planung',
    lf: 'lf4',
    topic: 'Lagern und Verladen',
    formel: 'Nutzlast = zul. Gesamtgewicht − Leergewicht   Auslastung = Ladung / Nutzlast · 100 %',
    zeichen: 'Gewichte in kg oder t',
    idee: 'Was ein Fahrzeug laden darf, ist das zulässige Gesamtgewicht minus Leergewicht (und Personen). Die Ladung wird dann ins Verhältnis gesetzt.',
    vorgehen: ['Nutzlast ausrechnen (Fahrer und Beifahrer abziehen, falls genannt).', 'Ladung zusammenzählen: Anzahl · Gewicht.', 'Auslastung: Ladung / Nutzlast · 100.'],
    fehler: ['t und kg gemischt.', 'Personen im Fahrzeug vergessen.'],
    merke: 'Über 100 % heißt: überladen.',
    gen(rnd = Math.random) {
      const zul = pick(rnd, [3.5, 7.49, 12, 18]);
      const leer = Math.round(zul * pick(rnd, [0.45, 0.5, 0.55, 0.6]) * 100) / 100;
      const NL = (zul - leer) * 1000;
      const m = pick(rnd, [45, 60, 80, 95, 120]);
      const c = Math.round((NL * pick(rnd, [0.6, 0.75, 0.9])) / m);
      const L = c * m;
      const p = (L / NL) * 100;
      return {
        q: `Ein Lkw hat ${n(zul)} t zulässiges Gesamtgewicht und ${n(leer)} t Leergewicht. Es sollen ${c} Cases zu je ${m} kg drauf. Wie viel Prozent der Nutzlast sind das?`,
        gegeben: [
          ['zGG', `${n(zul)} t`],
          ['Leergewicht', `${n(leer)} t`],
          ['Ladung', `${c} · ${m} kg`],
        ],
        gesucht: 'Auslastung in %',
        schritte: [
          zahl('Nutzlast in kg', NL, 'kg', 'NL', `(${n(zul)} − ${n(leer)}) t = ${n(NL)} kg`),
          zahl('Ladung in kg', L, 'kg', 'm', `${c} · ${m} kg = ${n(L)} kg`),
          zahl('Auslastung in %', p, '%', 'A', `${n(L)} / ${n(NL)} · 100 = ${n(p, 1)} %`),
        ],
        a: `Nutzlast = ${n(NL)} kg; Ladung = ${n(L)} kg; Auslastung = ${n(p, 1)} %`,
      };
    },
  },
  {
    key: 'volumen',
    name: 'Volumen und Ladefläche',
    gruppe: 'planung',
    lf: 'lf9',
    topic: 'Transport und Logistik',
    formel: 'V = l · b · h   Stück je Lage = abgerundet(L / a) · abgerundet(B / b)',
    zeichen: 'Maße in m (cm ÷ 100), V in m³',
    idee: 'Für den Laderaum zählt das Volumen. Für Cases auf der Ladefläche zählt, wie viele ganze Cases in Länge und Breite nebeneinander passen.',
    vorgehen: ['Alles in m umrechnen.', 'Volumen: Länge · Breite · Höhe.', 'Cases: Länge durch Caselänge abrunden, Breite durch Casebreite abrunden, malnehmen.'],
    fehler: ['cm³ und m³ verwechselt.', 'Flächen geteilt statt Reihen gezählt: halbe Cases passen nicht.'],
    merke: '1 m³ = 1.000.000 cm³.',
    gen(rnd = Math.random) {
      if (rnd() < 0.5) {
        const l = pick(rnd, [4.2, 6, 7.2, 9.6, 13.6]);
        const b = 2.4;
        const h = pick(rnd, [2.2, 2.4, 2.6, 2.7]);
        const V = l * b * h;
        return {
          q: `Ein Koffer-Lkw hat innen ${n(l)} m Länge, ${n(b)} m Breite und ${n(h)} m Höhe. Wie groß ist das Ladevolumen?`,
          gegeben: [
            ['l', `${n(l)} m`],
            ['b', `${n(b)} m`],
            ['h', `${n(h)} m`],
          ],
          gesucht: 'V in m³',
          schritte: [
            wahl('Welche Formel?', ['V = l · b · h', 'V = l + b + h', 'V = l · b'], 'Quader: Länge mal Breite mal Höhe.'),
            zahl('Volumen in m³', V, 'm³', 'V', `${n(l)} · ${n(b)} · ${n(h)} = ${n(V, 2)} m³`),
          ],
          a: `V = l · b · h = ${n(l)} m · ${n(b)} m · ${n(h)} m = ${n(V, 2)} m³`,
        };
      }
      const L = pick(rnd, [6, 7.2, 9.6, 13.6]);
      const B = 2.4;
      const a = pick(rnd, [0.6, 0.8, 1.2]);
      const b = pick(rnd, [0.6, 0.8]);
      const nl = Math.floor(L / a + 1e-9);
      const nb = Math.floor(B / b + 1e-9);
      return {
        q: `Wie viele Cases mit ${n(a)} m × ${n(b)} m Grundfläche passen in einer Lage auf eine Ladefläche von ${n(L)} m × ${n(B)} m (Länge an Länge)?`,
        gegeben: [
          ['Ladefläche', `${n(L)} m × ${n(B)} m`],
          ['Case', `${n(a)} m × ${n(b)} m`],
        ],
        gesucht: 'Cases je Lage',
        schritte: [
          zahl('Cases in der Länge', nl, '', 'n_L', `${n(L)} / ${n(a)} = ${n(L / a, 2)} → ${nl}`),
          zahl('Cases in der Breite', nb, '', 'n_B', `${n(B)} / ${n(b)} = ${n(B / b, 2)} → ${nb}`),
          zahl('Cases je Lage', nl * nb, '', 'n', `${nl} · ${nb} = ${nl * nb}`),
        ],
        a: `${nl} in der Länge · ${nb} in der Breite = ${nl * nb} Cases`,
      };
    },
  },
  {
    key: 'fahrzeit',
    name: 'Fahrzeit, Lenkzeit, Verbrauch',
    gruppe: 'planung',
    lf: 'lf9',
    topic: 'Transport und Logistik',
    formel: 'Fahrzeit: t = s / v\nPause: nach 4,5 h Lenkzeit 45 min\nKraftstoff: V = s · b / 100',
    zeichen: 's Strecke in km, v Durchschnittsgeschwindigkeit in km/h, V Kraftstoff in l, b Verbrauch in l je 100 km',
    idee: 'Fahrzeit ist Strecke durch Geschwindigkeit. Lkw über 3,5 t brauchen nach 4,5 h Lenkzeit 45 min Pause. Der Verbrauch wird pro 100 km angegeben.',
    vorgehen: ['Reine Fahrzeit: s / v.', 'Pausen dazu: je angefangene 4,5 h nach den ersten 4,5 h eine Pause von 45 min.', 'Verbrauch: Strecke / 100 · Liter je 100 km.'],
    fehler: ['Dezimalstunden falsch in Minuten umgerechnet (0,5 h = 30 min).', 'Hin- und Rückfahrt vergessen.'],
    merke: '0,1 h = 6 min.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['t', 'lenk', 'verbrauch']);
      if (art === 'verbrauch') {
        const c = pick(rnd, [9, 12, 18, 25, 30]);
        const s = pick(rnd, [120, 180, 250, 340, 450]);
        const S = 2 * s;
        const V = (S * c) / 100;
        return {
          q: `Ein Lkw verbraucht ${c} l Diesel pro 100 km. Die Strecke beträgt ${s} km einfach, es geht hin und zurück. Wie viel Diesel wird verbraucht?`,
          gegeben: [
            ['Verbrauch', `${c} l/100 km`],
            ['s', `${s} km einfach`],
          ],
          gesucht: 'Liter',
          schritte: [zahl('Gesamtstrecke in km', S, 'km', 's', `2 · ${s} km = ${S} km`), zahl('Verbrauch in l', V, 'l', 'V', `${S} / 100 · ${c} = ${n(V, 1)} l`)],
          a: `${S} km / 100 · ${c} l = ${n(V, 1)} l`,
        };
      }
      const s = pick(rnd, [150, 240, 300, 380, 420, 520]);
      const v = pick(rnd, [60, 65, 70, 75, 80]);
      const t = s / v;
      if (art === 't')
        return {
          q: `Die Fahrstrecke beträgt ${s} km, die Durchschnittsgeschwindigkeit ${v} km/h. Wie lange dauert die Fahrt in Stunden?`,
          gegeben: [
            ['s', `${s} km`],
            ['v', `${v} km/h`],
          ],
          gesucht: 't in h',
          schritte: [wahl('Welche Formel?', ['t = s / v', 't = s · v', 't = v / s'], 'Strecke durch Geschwindigkeit.'), zahl('Fahrzeit in h', t, 'h', 't', `${s} km / ${v} km/h = ${n(t, 2)} h`)],
          a: `t = s / v = ${s} km / ${v} km/h = ${n(t, 2)} h (${Math.floor(t)} h ${Math.round((t % 1) * 60)} min)`,
        };
      const pausen = Math.max(0, Math.ceil(t / 4.5) - 1);
      const T = t + pausen * 0.75;
      return {
        q: `Ein Lkw über 3,5 t fährt ${s} km mit durchschnittlich ${v} km/h. Nach je 4,5 h Lenkzeit sind 45 min Pause Pflicht. Wie lange ist er insgesamt unterwegs (in h)?`,
        gegeben: [
          ['s', `${s} km`],
          ['v', `${v} km/h`],
          ['Pause', '45 min je 4,5 h'],
        ],
        gesucht: 'Gesamtzeit in h',
        schritte: [
          zahl('Reine Fahrzeit in h', t, 'h', 't', `${s} / ${v} = ${n(t, 2)} h`),
          zahl('Anzahl Pausen', pausen, '', 'Pausen', `${n(t, 2)} h → ${pausen} Pause${pausen === 1 ? '' : 'n'}`),
          zahl('Gesamtzeit in h', T, 'h', 't', `${n(t, 2)} + ${pausen} · 0,75 = ${n(T, 2)} h`),
        ],
        a: `Fahrzeit ${n(t, 2)} h + ${pausen} · 45 min = ${n(T, 2)} h`,
      };
    },
  },
  {
    key: 'leiter',
    name: 'Anlegeleiter und Fallraum',
    gruppe: 'planung',
    lf: 'lf4',
    topic: 'Leitern und Arbeiten in der Höhe',
    formel: 'Abstand = L · cos 70°   Höhe = L · sin 70°',
    zeichen: 'L Leiterlänge in m, Anstellwinkel 65° bis 75° (Rechnung mit 70°)',
    idee: 'Leiter, Wand und Boden bilden ein rechtwinkliges Dreieck. Die Leiter ist die lange Seite. Mit cos bekommst du den Abstand am Boden, mit sin die Höhe an der Wand.',
    vorgehen: ['Leiterlänge ist die Hypotenuse.', 'Abstand: L · cos 70°. Höhe: L · sin 70°.', 'Taschenrechner auf Grad (DEG).'],
    fehler: ['sin und cos vertauscht: der Abstand ist der kleine Wert.', 'Taschenrechner im Bogenmaß.'],
    merke: 'Bei 70° steht der Fuß etwa ein Drittel der Leiterlänge von der Wand weg.',
    gen(rnd = Math.random) {
      const L = pick(rnd, [3, 3.5, 4, 5, 6, 7, 8]);
      const hoehe = rnd() < 0.5;
      const v = hoehe ? L * Math.sin(rad(70)) : L * Math.cos(rad(70));
      return {
        q: hoehe
          ? `Welche Höhe erreicht die Oberkante einer ${n(L)} m langen Anlegeleiter bei 70° Anlegewinkel?`
          : `Eine Anlegeleiter ist ${n(L)} m lang und wird unter 70° angelegt. Wie weit steht der Fuß von der Wand entfernt?`,
        gegeben: [
          ['L', `${n(L)} m`],
          ['α', '70°'],
        ],
        gesucht: hoehe ? 'h in m' : 'a in m',
        schritte: [
          wahl(
            'Welche Winkelfunktion?',
            hoehe ? ['sin 70°', 'cos 70°', 'tan 70°'] : ['cos 70°', 'sin 70°', 'tan 70°'],
            hoehe ? 'Höhe liegt dem Winkel gegenüber: Sinus.' : 'Abstand liegt am Winkel an: Kosinus.',
          ),
          zahl(hoehe ? 'Höhe in m' : 'Abstand in m', v, 'm', hoehe ? 'h' : 'a', `${n(L)} m · ${hoehe ? 'sin' : 'cos'} 70° = ${n(v, 2)} m`),
        ],
        a: `${hoehe ? 'h' : 'a'} = L · ${hoehe ? 'sin' : 'cos'} 70° = ${n(L)} m · ${n(hoehe ? Math.sin(rad(70)) : Math.cos(rad(70)), 3)} = ${n(v, 2)} m`,
      };
    },
  },

  // ───────────────────────── Kalkulation und WiSo
  {
    key: 'ust',
    name: 'Umsatzsteuer',
    gruppe: 'geld',
    lf: 'lf9',
    topic: 'Kalkulation und Angebot',
    formel: 'brutto = netto · 1,19   netto = brutto / 1,19   USt = brutto − netto',
    zeichen: 'Regelsteuersatz 19 %',
    idee: 'Netto ist der Preis ohne Steuer (100 %). Brutto sind 119 %. Rückwärts teilst du deshalb durch 1,19, nicht 19 % abziehen.',
    vorgehen: ['Klären: netto gegeben oder brutto?', 'netto → brutto: · 1,19. brutto → netto: / 1,19.', 'Steuerbetrag: Differenz.'],
    fehler: ['Vom Bruttobetrag 19 % abgezogen: falsch, weil die 19 % sich auf netto beziehen.', 'Mit 0,19 malgenommen und das Ergebnis als Bruttobetrag angegeben.'],
    merke: 'In 119 € stecken 19 € Steuer.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['brutto', 'netto', 'ust']);
      if (art === 'brutto') {
        const ne = stufe(rnd, 400, 9800, 50);
        const b = ne * 1.19;
        return {
          q: `Ein Angebot beträgt netto ${n(ne)} €. Wie hoch ist der Bruttobetrag mit 19 % Umsatzsteuer?`,
          gegeben: [['netto', `${n(ne)} €`]],
          gesucht: 'brutto in €',
          schritte: [
            wahl('Welche Formel?', ['brutto = netto · 1,19', 'brutto = netto / 1,19', 'brutto = netto · 0,19'], 'Netto ist 100 %, brutto 119 %.'),
            zahl('Brutto in €', b, '€', 'brutto', `${n(ne)} € · 1,19 = ${n(b, 2)} €`),
          ],
          a: `brutto = ${n(ne)} € · 1,19 = ${n(b, 2)} €`,
        };
      }
      const b = stufe(rnd, 595, 11900, 119);
      const ne = b / 1.19;
      if (art === 'netto')
        return {
          q: `Eine Rechnung lautet brutto ${n(b)} €. Wie hoch ist der Nettobetrag (19 % USt)?`,
          gegeben: [['brutto', `${n(b)} €`]],
          gesucht: 'netto in €',
          schritte: [
            wahl('Welche Formel?', ['netto = brutto / 1,19', 'netto = brutto · 0,81', 'netto = brutto − 19'], 'Brutto sind 119 %, also durch 1,19.'),
            zahl('Netto in €', ne, '€', 'netto', `${n(b)} € / 1,19 = ${n(ne, 2)} €`),
          ],
          a: `netto = ${n(b)} € / 1,19 = ${n(ne, 2)} €`,
        };
      return {
        q: `Wie viel Umsatzsteuer steckt in einem Bruttobetrag von ${n(b)} €?`,
        gegeben: [['brutto', `${n(b)} €`]],
        gesucht: 'USt in €',
        schritte: [zahl('Netto in €', ne, '€', 'netto', `${n(b)} € / 1,19 = ${n(ne, 2)} €`), zahl('Umsatzsteuer in €', b - ne, '€', 'USt', `${n(b)} € − ${n(ne, 2)} € = ${n(b - ne, 2)} €`)],
        a: `netto = ${n(ne, 2)} €; USt = ${n(b)} € − ${n(ne, 2)} € = ${n(b - ne, 2)} €`,
      };
    },
  },
  {
    key: 'prozent',
    name: 'Prozentrechnung (Rabatt, Skonto, Quote)',
    gruppe: 'geld',
    lf: 'lf9',
    topic: 'Kalkulation und Angebot',
    formel: 'W = G · p / 100   p = W / G · 100   neu = G · (1 ± p / 100)',
    zeichen: 'G Grundwert, W Prozentwert, p Prozentsatz',
    idee: 'Fast alles im Geschäft ist Prozentrechnung: Rabatt und Skonto ziehen ab, Zuschläge und Erhöhungen kommen dazu, Quoten setzen einen Teil ins Verhältnis zum Ganzen.',
    vorgehen: ['Grundwert finden (worauf bezieht sich die Prozentangabe?).', 'Prozentwert: G · p / 100.', 'Abziehen oder addieren, oder für eine Quote: Teil / Ganzes · 100.'],
    fehler: ['Falschen Grundwert genommen (bei Skonto: Rechnungsbetrag nach Rabatt).', 'Prozentpunkte und Prozent verwechselt.'],
    merke: 'Erst Rabatt, dann Skonto.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['rabatt', 'skonto', 'quote', 'erhoehung']);
      if (art === 'quote') {
        const N = pick(rnd, [40, 80, 120, 150, 200, 250]);
        const f = Math.max(1, Math.round(N * pick(rnd, [0.04, 0.05, 0.08, 0.1, 0.12])));
        const p = (f / N) * 100;
        return {
          q: `Bei der Prüfung von ${N} Geräten waren ${f} fehlerhaft. Wie hoch ist die Fehlerquote?`,
          gegeben: [
            ['Grundwert', `${N} Geräte`],
            ['fehlerhaft', String(f)],
          ],
          gesucht: 'Quote in %',
          schritte: [
            wahl('Welche Formel?', ['p = W / G · 100', 'p = G / W · 100', 'p = W · G / 100'], 'Teil durch Ganzes mal 100.'),
            zahl('Fehlerquote in %', p, '%', 'p', `${f} / ${N} · 100 = ${n(p, 2)} %`),
          ],
          a: `p = ${f} / ${N} · 100 % = ${n(p, 2)} %`,
        };
      }
      const G = stufe(rnd, 400, 8000, 50);
      const p = art === 'skonto' ? pick(rnd, [2, 3]) : pick(rnd, [5, 8, 10, 12, 15, 20]);
      const W = (G * p) / 100;
      const plus = art === 'erhoehung';
      const neu = plus ? G + W : G - W;
      const text = {
        rabatt: `Der Listenpreis beträgt ${n(G)} €. Du gewährst ${p} % Rabatt. Wie hoch ist der Preis nach Rabatt?`,
        skonto: `Eine Rechnung über ${n(G)} € wird innerhalb von 10 Tagen mit ${p} % Skonto bezahlt. Wie viel wird überwiesen?`,
        erhoehung: `Ein Monatsentgelt von ${n(G)} € steigt um ${p} %. Wie hoch ist das neue Entgelt?`,
      }[art];
      return {
        q: text,
        gegeben: [
          ['G', `${n(G)} €`],
          ['p', `${p} %`],
        ],
        gesucht: 'Betrag in €',
        schritte: [
          zahl(`${p} % von ${n(G)} € in €`, W, '€', 'W', `${n(G)} € · ${p} / 100 = ${n(W, 2)} €`),
          zahl('Neuer Betrag in €', neu, '€', 'Betrag', `${n(G)} € ${plus ? '+' : '−'} ${n(W, 2)} € = ${n(neu, 2)} €`),
        ],
        a: `${p} % von ${n(G)} € = ${n(W, 2)} €; ${n(G)} € ${plus ? '+' : '−'} ${n(W, 2)} € = ${n(neu, 2)} €`,
      };
    },
  },
  {
    key: 'kalkulation',
    name: 'Kalkulation mit Zuschlägen',
    gruppe: 'geld',
    lf: 'lf9',
    topic: 'Kalkulation und Angebot',
    formel: 'Personalkosten = Personen · Stunden · Stundensatz   Angebotspreis = Selbstkosten · (1 + Gewinn % / 100)',
    zeichen: 'Selbstkosten = alle Kosten (Personal, Technik, Transport, Gemeinkosten)',
    idee: 'Ein Angebot entsteht schrittweise: Kosten zusammenzählen, dann Zuschläge (Gemeinkosten, Gewinn) obendrauf. Jeder Zuschlag bezieht sich auf die Summe davor.',
    vorgehen: ['Einzelkosten ausrechnen (z. B. Personal: Personen · Stunden · Satz).', 'Alles zu den Selbstkosten addieren.', 'Gewinnzuschlag: Selbstkosten · (1 + p / 100).'],
    fehler: ['Zuschläge auf den falschen Grundwert gerechnet.', 'Personen oder Stunden vergessen.'],
    merke: 'Erst summieren, dann Zuschlag.',
    gen(rnd = Math.random) {
      const k = pick(rnd, [2, 3, 4, 5, 6]);
      const h = pick(rnd, [6, 8, 10, 12]);
      const s = pick(rnd, [38, 42, 45, 48, 55]);
      const tech = stufe(rnd, 600, 3000, 100);
      const g = pick(rnd, [10, 12, 15, 20]);
      const P = k * h * s;
      const SK = P + tech;
      const A = SK * (1 + g / 100);
      return {
        q: `Für eine Veranstaltung arbeiten ${k} Techniker je ${h} h zu ${s} € pro Stunde. Dazu kommen ${n(tech)} € Technikmiete. Der Gewinnzuschlag beträgt ${g} %. Wie hoch ist der Angebotspreis (netto)?`,
        gegeben: [
          ['Personal', `${k} · ${h} h · ${s} €`],
          ['Technik', `${n(tech)} €`],
          ['Gewinn', `${g} %`],
        ],
        gesucht: 'Angebotspreis in €',
        schritte: [
          zahl('Personalkosten in €', P, '€', 'K_P', `${k} · ${h} h · ${s} € = ${n(P)} €`),
          zahl('Selbstkosten in €', SK, '€', 'SK', `${n(P)} € + ${n(tech)} € = ${n(SK)} €`),
          zahl('Angebotspreis in €', A, '€', 'Preis', `${n(SK)} € · ${n(1 + g / 100)} = ${n(A, 2)} €`),
        ],
        a: `Personal ${n(P)} € + Technik ${n(tech)} € = ${n(SK)} €; mit ${g} % Gewinn: ${n(A, 2)} €`,
      };
    },
  },
  {
    key: 'sozialversicherung',
    name: 'Sozialversicherungsbeiträge',
    gruppe: 'geld',
    lf: 'wiso',
    topic: 'Sozialversicherung',
    formel: 'Arbeitnehmeranteil = Brutto · Beitragssatz / 2\nKrankenversicherung: Beitragssatz = 14,6 % + Zusatzbeitrag',
    zeichen: 'RV 18,6 %, AV 2,6 %, KV 14,6 % + Zusatzbeitrag, PV je nach Kindern und Alter',
    idee: 'Die Beiträge zur Renten-, Arbeitslosen- und Krankenversicherung teilen sich Arbeitgeber und Arbeitnehmer je zur Hälfte. Ausnahme: kinderlose Arbeitnehmer ab 23 zahlen in der Pflegeversicherung einen Zuschlag allein.',
    vorgehen: ['Beitragssatz aus der Aufgabe (bei KV: allgemeiner Satz + Zusatzbeitrag).', 'Halbieren (Arbeitnehmeranteil).', 'Mit dem Brutto malnehmen.'],
    fehler: ['Den vollen Satz statt der Hälfte genommen.', 'Den Zusatzbeitrag vergessen.'],
    merke: 'RV-Anteil des Arbeitnehmers: 9,3 %.',
    gen(rnd = Math.random) {
      const b = stufe(rnd, 1200, 4200, 50);
      const art = pick(rnd, ['RV', 'AV', 'KV']);
      const z = pick(rnd, [1.7, 2.5, 2.9]);
      const satz = art === 'RV' ? 18.6 : art === 'AV' ? 2.6 : 14.6 + z;
      const an = satz / 2;
      const B = (b * an) / 100;
      const name = {
        RV: 'Rentenversicherung (18,6 %)',
        AV: 'Arbeitslosenversicherung (2,6 %)',
        KV: `Krankenversicherung (14,6 % + ${n(z)} % Zusatzbeitrag)`,
      }[art];
      return {
        q: `Ein Arbeitnehmer verdient ${n(b)} € brutto. Wie hoch ist sein Anteil zur ${name}?`,
        gegeben: [
          ['Brutto', `${n(b)} €`],
          ['Satz', `${n(satz)} %`],
        ],
        gesucht: 'Arbeitnehmeranteil in €',
        schritte: [zahl('Arbeitnehmeranteil in %', an, '%', 'p', `${n(satz)} % / 2 = ${n(an, 2)} %`), zahl('Beitrag in €', B, '€', 'Beitrag', `${n(b)} € · ${n(an, 2)} / 100 = ${n(B, 2)} €`)],
        a: `${n(b)} € · ${n(satz)} % / 2 = ${n(b)} € · ${n(an, 2)} % = ${n(B, 2)} €`,
      };
    },
  },
  {
    key: 'inflation',
    name: 'Inflation, Reallohn, Wachstum',
    gruppe: 'geld',
    lf: 'wiso',
    topic: 'Wirtschaftspolitik',
    formel: 'Preis neu = Preis · (1 + i / 100)ⁿ   real ≈ nominal − Inflation   Wachstum = (neu − alt) / alt · 100',
    zeichen: 'i Inflationsrate in %, n Jahre',
    idee: 'Steigen die Preise jedes Jahr um einige Prozent, wächst der Preis wie mit Zinseszins. Ob man sich mehr leisten kann, zeigt der Reallohn: Lohnplus minus Inflation.',
    vorgehen: ['Wachstumsfaktor: 1 + i / 100.', 'Für n Jahre: hoch n.', 'Reallohn: Lohnsteigerung minus Inflation (Näherung).'],
    fehler: ['Bei mehreren Jahren einfach i · n gerechnet.', 'Inflation und Lohnsteigerung verwechselt.'],
    merke: 'Lohn + 3 %, Inflation 4 %: real etwa − 1 %.',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['preis', 'wachstum']);
      if (art === 'wachstum') {
        const a = stufe(rnd, 800, 4200, 50);
        const g = pick(rnd, [-2, -1, 1, 1.5, 2, 3, 4]);
        const b = Math.round(a * (1 + g / 100));
        const p = ((b - a) / a) * 100;
        return {
          q: `Das BIP eines Landes veränderte sich von ${n(a)} Mrd. € auf ${n(b)} Mrd. €. Wie hoch ist die Wachstumsrate?`,
          gegeben: [
            ['alt', `${n(a)} Mrd. €`],
            ['neu', `${n(b)} Mrd. €`],
          ],
          gesucht: 'Wachstum in %',
          schritte: [zahl('Veränderung in Mrd. €', b - a, '', 'Δ', `${n(b)} − ${n(a)} = ${n(b - a)}`), zahl('Wachstum in %', p, '%', 'p', `${n(b - a)} / ${n(a)} · 100 = ${n(p, 2)} %`)],
          a: `(${n(b)} − ${n(a)}) / ${n(a)} · 100 % = ${n(p, 2)} %`,
        };
      }
      const P = stufe(rnd, 200, 3000, 50);
      const i = pick(rnd, [2, 2.5, 3, 4, 5]);
      const j = pick(rnd, [2, 3, 5]);
      const f = (1 + i / 100) ** j;
      return {
        q: `Ein Mischpult kostet ${n(P)} €. Die Preise steigen ${j} Jahre lang um je ${n(i)} %. Was kostet es danach?`,
        gegeben: [
          ['Preis', `${n(P)} €`],
          ['i', `${n(i)} %`],
          ['n', `${j} Jahre`],
        ],
        gesucht: 'Preis in €',
        schritte: [
          wahl('Wie rechnest du mehrere Jahre?', [`· (1 + ${n(i / 100)})^${j}`, `· (1 + ${n((i * j) / 100)})`, `+ ${n(i)} % · ${j} vom Startpreis`], 'Jedes Jahr auf den neuen Preis: hoch n.'),
          zahl('Faktor', f, '', 'f', `${n(1 + i / 100, 3)}^${j} = ${n(f, 4)}`),
          zahl('Preis in €', P * f, '€', 'Preis', `${n(P)} € · ${n(f, 4)} = ${n(P * f, 2)} €`),
        ],
        a: `${n(P)} € · (1 + ${n(i / 100)})^${j} = ${n(P * f, 2)} €`,
      };
    },
  },
);
