// Rechenwege der Montagetechnik: je Rechenweg eine Mini-Lektion (Idee, Formel, Vorgehen,
// typische Fehler) und ein Generator für Aufgaben mit Schritten. Die Zahlen rechnet der Code,
// damit Schritte, Lösung und Ergebnis immer zusammenpassen.
//
// gen(rnd) liefert:
//   q          Aufgabentext
//   gegeben    [[Zeichen, Wert mit Einheit], …]
//   gesucht    Text, z. B. "F₂ in N"
//   schritte   [{ t, art: 'wahl', optionen: [richtig, falsch…], loesung } | { t, art: 'zahl', wert, einheit, groesse, loesung }]
//              Der letzte Schritt ist immer das Ergebnis.
//   a          Lösung als Text (wie in der Prüfung aufgeschrieben)
//   d          Beschriftungen fürs Schaubild

import { RECHENWEGE_ALLE, GRUPPEN_ALLE } from './rechenwege-alle.js';
import { ZUORDNUNG_ALLE } from './rechenwege-zuordnung.js';

export const G = 9.81;
const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
const stufe = (rnd, min, max, schritt) => min + schritt * Math.floor(rnd() * (Math.round((max - min) / schritt) + 1));
export const n = (v, d = 2) => Number(v).toLocaleString('de-DE', { maximumFractionDigits: d });
const rad = (g) => (g * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

// Gruppen in der Übersicht
const GRUPPEN_MONTAGE = [
  { id: 'kraefte', name: 'Kräfte, Hebel und Auflager' },
  { id: 'anschlagen', name: 'Anschlagen und Kräfte am Punkt' },
  { id: 'heben', name: 'Heben: Flaschenzug, Kettenzug, Konterzug' },
  { id: 'bewegen', name: 'Bewegen: Geschwindigkeit und Drehung' },
  { id: 'lasten', name: 'Podeste, Anschlagmittel, Ladung' },
];

const RECHENWEGE_MONTAGE = [
  // ───────────────────────── Kräfte, Hebel, Auflager
  {
    key: 'gewicht',
    name: 'Gewichtskraft',
    gruppe: 'kraefte',
    lf: 'lf7',
    topic: 'Kräfte und Hebel',
    formel: 'F_G = m · g',
    zeichen: 'F_G Gewichtskraft in N, m Masse in kg, g = 9,81 m/s²',
    idee: 'Die Masse (kg) sagt, wie viel Stoff da ist. Die Gewichtskraft (N) ist die Kraft, mit der die Erde daran zieht. Fast jede Rechnung in der Montagetechnik beginnt damit, kg in N umzurechnen.',
    vorgehen: ['Masse in kg aus der Aufgabe nehmen (t → kg: · 1000).', 'Mit g = 9,81 m/s² malnehmen.', 'Ergebnis in N, bei großen Werten in kN (÷ 1000).'],
    fehler: ['kg und N verwechseln: 500 kg sind nicht 500 N, sondern 4.905 N.', 'Beim Umrechnen in kN durch 100 statt durch 1000 teilen.'],
    merke: 'Faustregel zum Prüfen: 100 kg ≈ 1 kN.',
    diagram: 'last',
    gen(rnd = Math.random) {
      const m = pick(rnd, [25, 40, 65, 80, 120, 250, 320, 500, 750, 1000, 1250, 2000]);
      const FG = m * G;
      const inKn = m >= 500 && rnd() < 0.5;
      const ding = pick(rnd, ['eine Traverse mit Scheinwerfern', 'ein Line-Array', 'eine Kiste', 'ein Case', 'eine Videowand', 'ein Lautsprecher']);
      const schritte = [
        { t: 'Welche Formel brauchst du?', art: 'wahl', optionen: ['F_G = m · g', 'F_G = m / g', 'F_G = m + g'], loesung: 'Gewichtskraft = Masse mal Erdbeschleunigung.' },
        { t: 'Gewichtskraft in N', art: 'zahl', wert: FG, einheit: 'N', groesse: 'F_G', loesung: `F_G = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N` },
      ];
      if (inKn) schritte.push({ t: 'Umrechnen in kN', art: 'zahl', wert: FG / 1000, einheit: 'kN', groesse: 'F_G', loesung: `${n(FG, 1)} N ÷ 1000 = ${n(FG / 1000, 3)} kN` });
      return {
        q: `Wie groß ist die Gewichtskraft, wenn ${ding} ${n(m)} kg wiegt? Gib das Ergebnis in ${inKn ? 'kN' : 'N'} an.`,
        gegeben: [['m', `${n(m)} kg`], ['g', '9,81 m/s²']],
        gesucht: `F_G in ${inKn ? 'kN' : 'N'}`,
        schritte,
        a: `F_G = m · g = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N${inKn ? ` = ${n(FG / 1000, 3)} kN` : ''}`,
        d: { m: `${n(m)} kg`, F: 'F_G = ?' },
      };
    },
  },
  {
    key: 'hebel',
    name: 'Hebelgesetz',
    gruppe: 'kraefte',
    lf: 'lf7',
    topic: 'Kräfte und Hebel',
    formel: 'F₁ · l₁ = F₂ · l₂',
    zeichen: 'F Kraft in N, l Hebelarm in m (Abstand zum Drehpunkt), M = F · l Drehmoment in Nm',
    idee: 'Ein Hebel ist im Gleichgewicht, wenn die Drehmomente links und rechts gleich groß sind (Σ M_links = Σ M_rechts). Langer Hebelarm, kleine Kraft. Kurzer Hebelarm, große Kraft.',
    vorgehen: ['Drehpunkt finden und die Hebelarme vom Drehpunkt aus messen.', 'Bekanntes Drehmoment ausrechnen: M = F · l.', 'Gleichung nach dem Gesuchten umstellen und einsetzen.'],
    fehler: ['Hebelarm nicht vom Drehpunkt aus gemessen, sondern vom Ende des Hebels.', 'Beim Umstellen malgenommen statt geteilt: F₂ = F₁ · l₁ / l₂.'],
    merke: 'Prüfe am Ende: Der längere Arm hat die kleinere Kraft.',
    diagram: 'hebel',
    gen(rnd = Math.random) {
      const F1 = stufe(rnd, 100, 1200, 50);
      const l1 = pick(rnd, [0.2, 0.25, 0.4, 0.5, 0.6, 0.8, 1, 1.5]);
      let l2 = pick(rnd, [0.3, 0.5, 0.75, 1, 1.2, 1.5, 2, 2.5]);
      if (l2 === l1) l2 = l1 * 2;
      const M = F1 * l1;
      const F2 = M / l2;
      const lage = pick(rnd, ['An einer Brechstange', 'An einem zweiseitigen Hebel', 'An einem Kistenhebel']);
      return {
        q: `${lage} wirkt die Last F₁ = ${n(F1)} N im Abstand l₁ = ${n(l1)} m vom Drehpunkt. Die Handkraft greift l₂ = ${n(l2)} m vom Drehpunkt an. Welche Kraft F₂ ist für das Gleichgewicht nötig?`,
        gegeben: [['F₁', `${n(F1)} N`], ['l₁', `${n(l1)} m`], ['l₂', `${n(l2)} m`]],
        gesucht: 'F₂ in N',
        schritte: [
          { t: 'Drehmoment auf der Lastseite M₁ = F₁ · l₁', art: 'zahl', wert: M, einheit: 'Nm', groesse: 'M', loesung: `M₁ = ${n(F1)} N · ${n(l1)} m = ${n(M)} Nm` },
          { t: 'Hebelgesetz nach F₂ umstellen', art: 'wahl', optionen: ['F₂ = F₁ · l₁ / l₂', 'F₂ = F₁ · l₂ / l₁', 'F₂ = F₁ · l₁ · l₂'], loesung: 'F₁ · l₁ = F₂ · l₂ → beide Seiten durch l₂ teilen.' },
          { t: 'Kraft F₂ in N', art: 'zahl', wert: F2, einheit: 'N', groesse: 'F₂', loesung: `F₂ = ${n(M)} Nm / ${n(l2)} m = ${n(F2, 1)} N` },
        ],
        a: `Σ M_L = Σ M_R: F₁ · l₁ = F₂ · l₂ → F₂ = F₁ · l₁ / l₂ = ${n(F1)} N · ${n(l1)} m / ${n(l2)} m = ${n(F2, 1)} N`,
        d: { F1: `${n(F1)} N`, l1: `${n(l1)} m`, l2: `${n(l2)} m`, F2: 'F₂ = ?' },
      };
    },
  },
  {
    key: 'auflager',
    name: 'Auflagerkräfte',
    gruppe: 'kraefte',
    lf: 'lf7',
    topic: 'Kräfte und Hebel',
    formel: 'F_B · l = F · a\nF_A + F_B = F',
    zeichen: 'F_A, F_B Auflagerkräfte in N, F Last in N, a Abstand der Last von A in m, l Abstand A bis B in m',
    idee: 'Eine Traverse auf zwei Auflagern (oder an zwei Kettenzügen) ist ein Hebel. Wie im Informationsblatt: Drehpunkt in ein Auflager legen, das andere Auflager ist dann eine Kraft am Hebel. Was nicht A trägt, trägt B.',
    vorgehen: ['Ersatzskizze zeichnen, Drehpunkt in A legen.', 'Momente um A: F_B · l = F · a, nach F_B umstellen.', 'Zweites Auflager: F_A = F − F_B (Summe der Auflager = Summe der Lasten).', 'Probe: Das Auflager näher an der Last trägt mehr.'],
    fehler: ['Abstand von der falschen Seite gemessen: Für F_B zählt der Abstand der Last von A.', 'Vergessen, dass F_A + F_B genau die Last ergeben muss.'],
    merke: 'Hängt die Last mittig, trägt jedes Auflager die Hälfte.',
    diagram: 'traverse',
    gen(rnd = Math.random) {
      const l = pick(rnd, [4, 5, 6, 8, 10]);
      let a = pick(rnd, [0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
      if (a >= l) a = l / 4;
      const F = stufe(rnd, 400, 3000, 100);
      const FB = (F * a) / l;
      const FA = F - FB;
      const fragA = rnd() < 0.5;
      const schritte = [
        { t: 'Drehpunkt in A: welche Momentengleichung stimmt?', art: 'wahl', optionen: ['F_B · l = F · a', 'F_B · a = F · l', 'F_B · l = F · (l − a)'], loesung: 'Um A dreht F mit dem Hebelarm a, F_B mit dem Hebelarm l.' },
        { t: 'Auflagerkraft F_B in N', art: 'zahl', wert: FB, einheit: 'N', groesse: 'F_B', loesung: `F_B = F · a / l = ${n(F)} N · ${n(a)} m / ${n(l)} m = ${n(FB, 1)} N` },
      ];
      if (fragA) schritte.push({ t: 'Auflagerkraft F_A in N (F_A + F_B = F)', art: 'zahl', wert: FA, einheit: 'N', groesse: 'F_A', loesung: `F_A = F − F_B = ${n(F)} N − ${n(FB, 1)} N = ${n(FA, 1)} N` });
      return {
        q: `Eine Traverse (l = ${n(l)} m) liegt auf den Auflagern A (links) und B (rechts). ${n(a)} m von A hängt eine Last F = ${n(F)} N. Wie groß ist die Auflagerkraft ${fragA ? 'F_A' : 'F_B'}? Eigengewicht vernachlässigen.`,
        gegeben: [['l', `${n(l)} m`], ['a', `${n(a)} m`], ['F', `${n(F)} N`]],
        gesucht: `${fragA ? 'F_A' : 'F_B'} in N`,
        schritte,
        a: `Drehpunkt A: F_B · l = F · a → F_B = ${n(F)} N · ${n(a)} m / ${n(l)} m = ${n(FB, 1)} N${fragA ? `; F_A = F − F_B = ${n(FA, 1)} N` : ''}`,
        d: { F: `${n(F)} N`, a: `${n(a)} m`, l: `${n(l)} m` },
      };
    },
  },
  {
    key: 'kippen',
    name: 'Standsicherheit (Kippen)',
    gruppe: 'kraefte',
    lf: 'lf7',
    topic: 'Kräfte und Hebel',
    formel: 'Standsicherheit: ν = M_S / M_K\nStandmoment: M_S = F_G · b\nKippmoment: M_K = F_H · h',
    zeichen: 'ν Standsicherheit, M_S Standmoment in Nm, M_K Kippmoment in Nm, b Abstand Schwerpunkt-Lot bis Kippkante in m, F_H waagerechte Kraft in N, h ihre Höhe in m',
    idee: 'Ein Stativ oder Steher kippt um die Kippkante. Das Gewicht hält ihn (Standmoment), eine seitliche Kraft wie Wind oder Zug will ihn umwerfen (Kippmoment). Standsicher ist er, wenn das Standmoment genug größer ist, meist ν ≥ 1,5.',
    vorgehen: ['Kippkante festlegen.', 'Gewichtskraft F_G = m · g.', 'Standmoment M_S = F_G · b.', 'Kippmoment M_K = F_H · h.', 'ν = M_S / M_K und mit der geforderten Sicherheit vergleichen.'],
    fehler: ['Für b die ganze Fußbreite statt des Abstands vom Schwerpunkt-Lot zur Kippkante nehmen.', 'kg statt N ins Standmoment einsetzen.'],
    merke: 'ν kleiner als 1 heißt: kippt. Zwischen 1 und 1,5: steht, aber ohne die geforderte Sicherheit.',
    diagram: 'kippen',
    gen(rnd = Math.random) {
      const m = stufe(rnd, 30, 250, 10);
      const b = pick(rnd, [0.3, 0.4, 0.5, 0.6, 0.75, 0.8]);
      const h = pick(rnd, [1.5, 2, 2.5, 3, 3.5, 4]);
      const FH = pick(rnd, [40, 50, 60, 80, 100, 120, 150]);
      const FG = m * G;
      const MS = FG * b;
      const MK = FH * h;
      const nu = MS / MK;
      return {
        q: `Ein Stativ mit Last wiegt zusammen ${n(m)} kg. Das Schwerpunkt-Lot liegt b = ${n(b)} m von der Kippkante entfernt. In h = ${n(h)} m Höhe drückt der Wind mit F_H = ${n(FH)} N. Wie groß ist die Standsicherheit ν?`,
        gegeben: [['m', `${n(m)} kg`], ['b', `${n(b)} m`], ['h', `${n(h)} m`], ['F_H', `${n(FH)} N`]],
        gesucht: 'ν (ohne Einheit)',
        schritte: [
          { t: 'Gewichtskraft F_G in N', art: 'zahl', wert: FG, einheit: 'N', groesse: 'F_G', loesung: `F_G = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N` },
          { t: 'Standmoment M_S in Nm', art: 'zahl', wert: MS, einheit: 'Nm', groesse: 'M_S', loesung: `M_S = F_G · b = ${n(FG, 1)} N · ${n(b)} m = ${n(MS, 1)} Nm` },
          { t: 'Kippmoment M_K in Nm', art: 'zahl', wert: MK, einheit: 'Nm', groesse: 'M_K', loesung: `M_K = F_H · h = ${n(FH)} N · ${n(h)} m = ${n(MK, 1)} Nm` },
          { t: 'Wie rechnest du die Standsicherheit?', art: 'wahl', optionen: ['ν = M_S / M_K', 'ν = M_K / M_S', 'ν = M_S − M_K'], loesung: 'Standsicherheit = haltendes Moment geteilt durch kippendes Moment.' },
          { t: 'Standsicherheit ν', art: 'zahl', wert: nu, einheit: '', groesse: 'ν', loesung: `ν = ${n(MS, 1)} Nm / ${n(MK, 1)} Nm = ${n(nu)} → ${nu >= 1.5 ? 'standsicher (≥ 1,5)' : nu >= 1 ? 'steht, aber unter 1,5: Ballast nötig' : 'kippt!'}` },
        ],
        a: `F_G = ${n(FG, 1)} N; M_S = F_G · b = ${n(MS, 1)} Nm; M_K = F_H · h = ${n(MK, 1)} Nm; ν = M_S / M_K = ${n(nu)}`,
        d: { m: `${n(m)} kg`, b: `${n(b)} m`, h: `${n(h)} m`, FH: `${n(FH)} N` },
      };
    },
  },
  // ───────────────────────── Anschlagen und Kräfte am Punkt
  {
    key: 'zweistrang',
    name: 'Zwei Stränge mit Neigungswinkel',
    gruppe: 'anschlagen',
    lf: 'lf7',
    topic: 'Bridle und Traversen',
    formel: 'F_S = F_G / (2 · cos β)',
    zeichen: 'F_S Kraft in einem Strang in N, F_G Last in N, β Neigungswinkel eines Strangs gegen die Senkrechte',
    idee: 'Hängt eine Last an zwei schrägen Ketten, trägt jede Kette mehr als die Hälfte. Je flacher die Ketten, desto größer die Kraft. Das ist das zentrale Kräftesystem: Nur der senkrechte Anteil jeder Kette trägt die Last.',
    vorgehen: ['Gewichtskraft F_G = m · g.', 'Winkel gegen die Senkrechte bestimmen (bei Öffnungswinkel γ zwischen den Ketten: β = γ / 2).', 'Jede Kette trägt senkrecht F_G / 2, also F_S · cos β = F_G / 2.', 'F_S = F_G / (2 · cos β).'],
    fehler: ['Den ganzen Öffnungswinkel statt des halben einsetzen.', 'Winkel gegen die Waagerechte mit cos statt sin rechnen.'],
    merke: 'Bei 60° gegen die Senkrechte (120° Öffnungswinkel) trägt jede Kette schon die ganze Last. Deshalb höchstens 60°.',
    diagram: 'anschlag',
    gen(rnd = Math.random) {
      const m = stufe(rnd, 100, 1200, 50);
      const offen = rnd() < 0.5;
      const beta = pick(rnd, [15, 20, 25, 30, 35, 40, 45, 50]);
      const FG = m * G;
      const S = FG / (2 * Math.cos(rad(beta)));
      const schritte = [{ t: 'Gewichtskraft F_G in N', art: 'zahl', wert: FG, einheit: 'N', groesse: 'F_G', loesung: `F_G = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N` }];
      if (offen) schritte.push({ t: 'Winkel einer Kette gegen die Senkrechte β in °', art: 'zahl', wert: beta, einheit: '°', groesse: 'β', loesung: `β = ${2 * beta}° / 2 = ${beta}°` });
      schritte.push(
        { t: 'Welche Formel gilt für die Kraft in einer Kette?', art: 'wahl', optionen: ['F_S = F_G / (2 · cos β)', 'F_S = F_G / 2 · cos β', 'F_S = F_G / (2 · sin β)'], loesung: 'Senkrechter Anteil je Kette: F_S · cos β = F_G / 2.' },
        { t: 'Kraft in einer Kette F_S in N', art: 'zahl', wert: S, einheit: 'N', groesse: 'F_S', loesung: `F_S = ${n(FG, 1)} N / (2 · cos ${beta}°) = ${n(S, 1)} N` },
      );
      return {
        q: offen
          ? `Eine Kiste mit ${n(m)} kg hängt an zwei gleich langen Anschlagketten. Die Ketten schließen am Haken einen Winkel von ${2 * beta}° ein. Welche Zugkraft wirkt in einer Kette?`
          : `Eine Last mit ${n(m)} kg hängt an zwei gleich langen Strängen. Jeder Strang ist um β = ${beta}° gegen die Senkrechte geneigt. Welche Kraft wirkt in einem Strang?`,
        gegeben: [['m', `${n(m)} kg`], offen ? ['γ', `${2 * beta}° (Öffnungswinkel)`] : ['β', `${beta}°`]],
        gesucht: 'F_S in N',
        schritte,
        a: `F_G = ${n(FG, 1)} N; ${offen ? `β = ${2 * beta}° / 2 = ${beta}°; ` : ''}F_S = F_G / (2 · cos β) = ${n(FG, 1)} N / (2 · cos ${beta}°) = ${n(S, 1)} N`,
        d: { b: `${beta}°`, G: `${n(m)} kg` },
      };
    },
  },
  {
    key: 'bridle',
    name: 'Bridle aus Maßen',
    gruppe: 'anschlagen',
    lf: 'lf7',
    topic: 'Bridle und Traversen',
    formel: 'Schenkellänge: L = √((a/2)² + h²)\nKraft je Schenkel: F_S = F/2 · L / h',
    zeichen: 'a Abstand der Anschlagpunkte in m, h Höhe des Bridles in m, L Schenkellänge in m, F Last in N, F_S Kraft je Schenkel in N',
    idee: 'Beim symmetrischen Bridle kennt man meist keine Winkel, sondern Maße. Schenkel, halber Abstand und Höhe bilden ein rechtwinkliges Dreieck. Die Kraft im Schenkel verhält sich wie seine Länge zur Höhe.',
    vorgehen: ['Halben Abstand a/2 bilden.', 'Schenkellänge L mit Pythagoras.', 'F_S = F/2 · L / h (Kraftdreieck ist ähnlich zum Längendreieck).'],
    fehler: ['Den ganzen Abstand a statt a/2 in Pythagoras nehmen.', 'L / h umdrehen: Die Schenkelkraft ist immer größer als F/2.'],
    merke: 'Flacher Bridle (kleines h) heißt große Schenkelkräfte. Faustregel: Öffnungswinkel höchstens 120°.',
    diagram: 'bridle',
    gen(rnd = Math.random) {
      const a = pick(rnd, [2, 3, 4, 5, 6]);
      const h = pick(rnd, [1, 1.5, 2, 2.5, 3]);
      const F = stufe(rnd, 1000, 5000, 250);
      const L = Math.sqrt((a / 2) ** 2 + h ** 2);
      const S = (F / 2) * (L / h);
      return {
        q: `Ein symmetrischer Bridle: Die Anschlagpunkte liegen ${n(a)} m auseinander, der Lastpunkt hängt ${n(h)} m darunter. Es hängen F = ${n(F)} N daran. Welche Kraft wirkt in jedem Schenkel?`,
        gegeben: [['a', `${n(a)} m`], ['h', `${n(h)} m`], ['F', `${n(F)} N`]],
        gesucht: 'F_S in N',
        schritte: [
          { t: 'Schenkellänge L in m', art: 'zahl', wert: L, einheit: 'm', groesse: 'L', loesung: `L = √((${n(a)} m / 2)² + (${n(h)} m)²) = ${n(L, 3)} m` },
          { t: 'Welche Formel gilt für die Schenkelkraft?', art: 'wahl', optionen: ['F_S = F/2 · L / h', 'F_S = F/2 · h / L', 'F_S = F · L / h'], loesung: 'Kraftdreieck und Längendreieck sind ähnlich: F_S / (F/2) = L / h.' },
          { t: 'Kraft je Schenkel F_S in N', art: 'zahl', wert: S, einheit: 'N', groesse: 'F_S', loesung: `F_S = ${n(F)} N / 2 · ${n(L, 3)} m / ${n(h)} m = ${n(S, 1)} N` },
        ],
        a: `L = √((a/2)² + h²) = ${n(L, 3)} m; F_S = F/2 · L / h = ${n(F / 2)} N · ${n(L, 3)} / ${n(h)} = ${n(S, 1)} N`,
        d: { a: `${n(a)} m`, h: `${n(h)} m`, F: `${n(F)} N` },
      };
    },
  },
  {
    key: 'rolle',
    name: 'Kraft an der Umlenkrolle',
    gruppe: 'anschlagen',
    lf: 'lf7',
    topic: 'Kräfte und Hebel',
    formel: 'F_R = 2 · F · cos(φ / 2)',
    zeichen: 'F_R Kraft auf die Rollenachse in N, F Seilkraft in N (auf beiden Seiten gleich), φ Winkel zwischen den beiden Seilsträngen',
    idee: 'Ein Seil über eine Rolle zieht mit beiden Strängen an der Achse. Laufen die Stränge parallel (φ = 0°), wirkt die doppelte Seilkraft. Je weiter sie auseinandergehen, desto kleiner wird die Kraft auf die Achse.',
    vorgehen: ['Winkel φ zwischen den beiden Strängen bestimmen.', 'Halben Winkel φ / 2 bilden.', 'F_R = 2 · F · cos(φ / 2).'],
    fehler: ['cos φ statt cos(φ/2) rechnen.', 'Nur einmal F statt 2 · F nehmen.'],
    merke: 'φ = 0°: 2 · F. φ = 90°: 1,41 · F. φ = 120°: 1 · F.',
    diagram: 'rolle',
    gen(rnd = Math.random) {
      const F = stufe(rnd, 200, 4000, 100);
      const phi = pick(rnd, [0, 30, 45, 60, 90, 110, 120]);
      const FR = 2 * F * Math.cos(rad(phi / 2));
      return {
        q: `Ein Seil läuft über eine Umlenkrolle und wird auf beiden Seiten mit F = ${n(F)} N belastet. Die beiden Seilstränge schließen den Winkel φ = ${phi}° ein. Welche Kraft wirkt auf die Befestigung der Rolle?`,
        gegeben: [['F', `${n(F)} N`], ['φ', `${phi}°`]],
        gesucht: 'F_R in N',
        schritte: [
          { t: 'Halber Winkel φ / 2 in °', art: 'zahl', wert: phi / 2, einheit: '°', groesse: 'φ/2', loesung: `φ / 2 = ${phi}° / 2 = ${n(phi / 2)}°` },
          { t: 'Welche Formel gilt?', art: 'wahl', optionen: ['F_R = 2 · F · cos(φ / 2)', 'F_R = F · cos φ', 'F_R = 2 · F · sin(φ / 2)'], loesung: 'Jeder Strang trägt mit F · cos(φ/2) in Richtung der Winkelhalbierenden bei, zwei Stränge also doppelt.' },
          { t: 'Kraft auf die Rolle F_R in N', art: 'zahl', wert: FR, einheit: 'N', groesse: 'F_R', loesung: `F_R = 2 · ${n(F)} N · cos ${n(phi / 2)}° = ${n(FR, 1)} N` },
        ],
        a: `F_R = 2 · F · cos(φ/2) = 2 · ${n(F)} N · cos ${n(phi / 2)}° = ${n(FR, 1)} N`,
        d: { F: `${n(F)} N`, phi: `${phi}°` },
      };
    },
  },
  {
    key: 'resultierende',
    name: 'Resultierende aus zwei Kräften',
    gruppe: 'anschlagen',
    lf: 'lf7',
    topic: 'Bridle und Traversen',
    formel: 'Waagerecht: F_x = Σ F · cos α\nSenkrecht: F_y = Σ F · sin α\nResultierende: F_R = √(F_x² + F_y²)',
    zeichen: 'α Winkel einer Kraft gegen die Waagerechte, F_x und F_y Anteile in x- und y-Richtung, F_R Resultierende, α_R ihr Winkel gegen die Waagerechte (tan α_R = F_y / F_x)',
    idee: 'Greifen mehrere Kräfte an einem Punkt an (zentrales Kräftesystem), zerlegt man jede in einen waagerechten und einen senkrechten Anteil. Die Anteile addiert man mit Vorzeichen. Aus den Summen ergibt Pythagoras die Resultierende.',
    vorgehen: ['Jede Kraft zerlegen: F_x = F · cos α, F_y = F · sin α (α gegen die Waagerechte).', 'Vorzeichen: nach rechts und nach oben plus, nach links und nach unten minus.', 'Alle x-Anteile addieren, alle y-Anteile addieren.', 'F_R = √(F_x² + F_y²), Richtung: tan α_R = F_y / F_x.'],
    fehler: ['Vorzeichen vergessen: Kräfte nach links ziehen die x-Summe kleiner.', 'Winkel gegen die Senkrechte mit cos und sin wie gegen die Waagerechte behandeln (dann sin und cos tauschen).'],
    merke: 'Ist der Winkel gegen die Senkrechte gegeben, gilt: F_x = F · sin β, F_y = F · cos β.',
    diagram: 'zentral',
    gen(rnd = Math.random) {
      const F1 = stufe(rnd, 10, 60, 5);
      const F2 = stufe(rnd, 10, 60, 5);
      const a1 = pick(rnd, [20, 30, 40, 45, 50, 60]);
      let a2 = pick(rnd, [20, 30, 40, 45, 50, 60]);
      if (a2 === a1 && F1 === F2) a2 = a1 === 60 ? 30 : a1 + 10;
      // F1 zieht nach rechts oben, F2 nach links oben (wie Spannseile an einer Verankerung)
      const x = F1 * Math.cos(rad(a1)) - F2 * Math.cos(rad(a2));
      const y = F1 * Math.sin(rad(a1)) + F2 * Math.sin(rad(a2));
      const R = Math.sqrt(x * x + y * y);
      const richtung = deg(Math.atan2(y, Math.abs(x)));
      return {
        q: `An einer Verankerung ziehen zwei Spannseile: F₁ = ${n(F1)} kN nach rechts oben unter α₁ = ${a1}° zur Waagerechten und F₂ = ${n(F2)} kN nach links oben unter α₂ = ${a2}° zur Waagerechten. Wie groß ist die resultierende Kraft F_R?`,
        gegeben: [['F₁', `${n(F1)} kN, α₁ = ${a1}° (rechts)`], ['F₂', `${n(F2)} kN, α₂ = ${a2}° (links)`]],
        gesucht: 'F_R in kN',
        schritte: [
          { t: 'Waagerechte Summe F_x in kN (rechts plus, links minus)', art: 'zahl', wert: x, einheit: 'kN', groesse: 'F_x', loesung: `F_x = ${n(F1)} · cos ${a1}° − ${n(F2)} · cos ${a2}° = ${n(x, 2)} kN` },
          { t: 'Senkrechte Summe F_y in kN', art: 'zahl', wert: y, einheit: 'kN', groesse: 'F_y', loesung: `F_y = ${n(F1)} · sin ${a1}° + ${n(F2)} · sin ${a2}° = ${n(y, 2)} kN` },
          { t: 'Wie bekommst du F_R aus F_x und F_y?', art: 'wahl', optionen: ['F_R = √(F_x² + F_y²)', 'F_R = F_x + F_y', 'F_R = F_y / F_x'], loesung: 'F_x und F_y stehen senkrecht aufeinander: Pythagoras.' },
          { t: 'Resultierende F_R in kN', art: 'zahl', wert: R, einheit: 'kN', groesse: 'F_R', loesung: `F_R = √(${n(x, 2)}² + ${n(y, 2)}²) = ${n(R, 2)} kN, Richtung ${n(richtung, 1)}° zur Waagerechten (${x >= 0 ? 'nach rechts' : 'nach links'} geneigt)` },
        ],
        a: `F_x = ${n(x, 2)} kN; F_y = ${n(y, 2)} kN; F_R = √(F_x² + F_y²) = ${n(R, 2)} kN; tan α_R = F_y / |F_x| → α_R = ${n(richtung, 1)}°`,
        d: { F1: `${n(F1)} kN`, F2: `${n(F2)} kN`, a1: `${a1}°`, a2: `${a2}°` },
      };
    },
  },
  // ───────────────────────── Heben
  {
    key: 'flaschenzug',
    name: 'Flaschenzug',
    gruppe: 'heben',
    lf: 'lf7',
    topic: 'Kettenzüge',
    formel: 'Zugkraft: F = F_G / (n · η)\nSeilweg: s = n · h',
    zeichen: 'F Zugkraft in N, F_G Last in N, n Zahl der tragenden Stränge, η Wirkungsgrad (ohne Angabe 1), s Seilweg, h Hubhöhe',
    idee: 'Die Last verteilt sich auf alle tragenden Stränge. Darum braucht man nur einen Bruchteil der Kraft, muss aber entsprechend mehr Seil ziehen (goldene Regel der Mechanik). Reibung (η) macht die Zugkraft wieder etwas größer.',
    vorgehen: ['Tragende Stränge zählen: nur die, die an der losen Rolle hängen.', 'F_G = m · g.', 'F = F_G / (n · η).', 'Seilweg: s = n · h.'],
    fehler: ['Den Strang mitzählen, an dem man zieht, obwohl er an einer festen Rolle umgelenkt wird.', 'Mit η malnehmen statt durch η teilen: Reibung macht die Kraft größer, nicht kleiner.'],
    merke: 'Kraft gespart = Weg zugelegt: halbe Kraft, doppelter Weg.',
    diagram: 'flaschenzug',
    gen(rnd = Math.random) {
      const nS = pick(rnd, [2, 3, 4, 6]);
      const m = stufe(rnd, 20, 300, 10);
      const weg = rnd() < 0.3;
      if (weg) {
        const h = pick(rnd, [1.5, 2, 3, 4, 5]);
        const s = nS * h;
        return {
          q: `Mit einem Flaschenzug mit ${nS} tragenden Strängen soll eine Last um ${n(h)} m gehoben werden. Wie viel Seil musst du ziehen?`,
          gegeben: [['n', String(nS)], ['h', `${n(h)} m`]],
          gesucht: 's in m',
          schritte: [
            { t: 'Welche Formel gilt für den Seilweg?', art: 'wahl', optionen: ['s = n · h', 's = h / n', 's = h + n'], loesung: 'Jeder tragende Strang wird um h kürzer, also zieht man n · h Seil.' },
            { t: 'Seilweg s in m', art: 'zahl', wert: s, einheit: 'm', groesse: 's', loesung: `s = ${nS} · ${n(h)} m = ${n(s)} m` },
          ],
          a: `s = n · h = ${nS} · ${n(h)} m = ${n(s)} m`,
          d: { n: String(nS), G: `${n(m)} kg` },
        };
      }
      const eta = pick(rnd, [1, 1, 0.8, 0.85, 0.9, 0.95]);
      const FG = m * G;
      const F = FG / (nS * eta);
      return {
        q: `Ein Flaschenzug hat ${nS} tragende Stränge${eta < 1 ? ` und einen Wirkungsgrad η = ${n(eta)}` : ' (Reibung vernachlässigen)'}. Er soll ${n(m)} kg heben. Welche Zugkraft ist nötig?`,
        gegeben: [['n', String(nS)], ['m', `${n(m)} kg`], ...(eta < 1 ? [['η', n(eta)]] : [])],
        gesucht: 'F in N',
        schritte: [
          { t: 'Gewichtskraft F_G in N', art: 'zahl', wert: FG, einheit: 'N', groesse: 'F_G', loesung: `F_G = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N` },
          { t: 'Welche Formel gilt für die Zugkraft?', art: 'wahl', optionen: ['F = F_G / (n · η)', 'F = F_G · n · η', 'F = F_G · η / n'], loesung: 'Die Last verteilt sich auf n Stränge, Reibung (η < 1) macht die Kraft größer.' },
          { t: 'Zugkraft F in N', art: 'zahl', wert: F, einheit: 'N', groesse: 'F', loesung: `F = ${n(FG, 1)} N / (${nS}${eta < 1 ? ' · ' + n(eta) : ''}) = ${n(F, 1)} N` },
        ],
        a: `F_G = ${n(FG, 1)} N; F = F_G / (n · η) = ${n(FG, 1)} N / (${nS} · ${n(eta)}) = ${n(F, 1)} N`,
        d: { n: String(nS), G: `${n(m)} kg` },
      };
    },
  },
  {
    key: 'hubleistung',
    name: 'Hubleistung',
    gruppe: 'heben',
    lf: 'lf7',
    topic: 'Kettenzüge',
    formel: 'Mechanisch: P = F_G · v\nElektrisch aufgenommen: P_zu = P / η',
    zeichen: 'P mechanische Leistung in W, F_G Last in N, v Hubgeschwindigkeit in m/s, η Wirkungsgrad, P_zu aufgenommene elektrische Leistung in W',
    idee: 'Leistung heißt: Kraft mal Geschwindigkeit. Ein Kettenzug hebt die Gewichtskraft mit seiner Hubgeschwindigkeit. Weil Motor und Getriebe Verluste haben, nimmt er mehr elektrische Leistung auf, als er mechanisch abgibt.',
    vorgehen: ['F_G = m · g.', 'Geschwindigkeit in m/s umrechnen (m/min ÷ 60).', 'P = F_G · v.', 'Mit Wirkungsgrad: P_zu = P / η.'],
    fehler: ['m/min nicht in m/s umgerechnet: Ergebnis 60-mal zu groß.', 'Mit η malnehmen statt teilen.'],
    merke: 'Typische Kettenzüge fahren 4 m/min, das sind nur 0,067 m/s.',
    diagram: 'last',
    gen(rnd = Math.random) {
      const m = pick(rnd, [250, 320, 500, 750, 1000, 1250, 2000]);
      const v = pick(rnd, [4, 8, 16]);
      const eta = rnd() < 0.5 ? pick(rnd, [0.6, 0.65, 0.7, 0.75, 0.8]) : 0;
      const FG = m * G;
      const vs = v / 60;
      const P = FG * vs;
      const schritte = [
        { t: 'Gewichtskraft F_G in N', art: 'zahl', wert: FG, einheit: 'N', groesse: 'F_G', loesung: `F_G = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N` },
        { t: 'Geschwindigkeit v in m/s', art: 'zahl', wert: vs, einheit: 'm/s', groesse: 'v', loesung: `v = ${v} m/min ÷ 60 = ${n(vs, 4)} m/s` },
        { t: 'Welche Formel gilt für die Hubleistung?', art: 'wahl', optionen: ['P = F_G · v', 'P = F_G / v', 'P = m · v'], loesung: 'Mechanische Leistung = Kraft mal Geschwindigkeit (N · m/s = W).' },
        { t: 'Mechanische Hubleistung P in W', art: 'zahl', wert: P, einheit: 'W', groesse: 'P', loesung: `P = ${n(FG, 1)} N · ${n(vs, 4)} m/s = ${n(P, 0)} W` },
      ];
      if (eta) schritte.push({ t: 'Aufgenommene Leistung P_zu in W', art: 'zahl', wert: P / eta, einheit: 'W', groesse: 'P_zu', loesung: `P_zu = P / η = ${n(P, 0)} W / ${n(eta)} = ${n(P / eta, 0)} W` });
      return {
        q: `Ein Kettenzug hebt ${n(m)} kg mit ${v} m/min.${eta ? ` Sein Wirkungsgrad ist η = ${n(eta)}. Welche elektrische Leistung nimmt er auf?` : ' Wie groß ist die mechanische Hubleistung (ohne Verluste)?'}`,
        gegeben: [['m', `${n(m)} kg`], ['v', `${v} m/min`], ...(eta ? [['η', n(eta)]] : [])],
        gesucht: eta ? 'P_zu in W' : 'P in W',
        schritte,
        a: `F_G = ${n(FG, 1)} N; v = ${n(vs, 4)} m/s; P = F_G · v = ${n(P, 0)} W${eta ? `; P_zu = P / η = ${n(P / eta, 0)} W` : ''}`,
        d: { m: `${n(m)} kg`, F: `v = ${v} m/min` },
      };
    },
  },
  {
    key: 'konterzug',
    name: 'Gegengewicht am Konterzug',
    gruppe: 'heben',
    lf: 'lf7',
    topic: 'Obermaschinerie',
    formel: 'Direkt: m_Gegengewicht = m_Last\nDoubliert (halber Weg): m_Gegengewicht = 2 · m_Last\nWeg doubliert: s = h / 2',
    zeichen: 'm_Last Zuglatte plus Dekoration in kg, m_Gegengewicht im Gewichtskasten in kg, h Fahrweg der Zuglatte, s Weg des Gegengewichts',
    idee: 'Beim Handkonterzug hält das Gegengewicht die Last im Gleichgewicht, damit man sie mit wenig Kraft fahren kann. Beim doublierten Zug läuft das Seil über eine lose Rolle am Gewichtskasten: Der Kasten fährt nur den halben Weg, muss dafür aber doppelt so schwer sein.',
    vorgehen: ['Last zusammenzählen: Zuglatte plus Prospekt oder Dekoration.', 'Direkt: Gegengewicht = Last. Doubliert: Gegengewicht = 2 · Last.', 'Was schon im Kasten ist (Kastengewicht), abziehen.'],
    fehler: ['Beim doublierten Zug nur die einfache Last einlegen.', 'Das Eigengewicht der Zuglatte vergessen.'],
    merke: 'Beladen: erst die Last an die Stange, dann das Gegengewicht. Entladen umgekehrt.',
    diagram: 'konterzug',
    gen(rnd = Math.random) {
      const z = pick(rnd, [40, 50, 60, 80]);
      const p = stufe(rnd, 20, 150, 10);
      const k = pick(rnd, [20, 25, 30]);
      const doub = rnd() < 0.5;
      const L = z + p;
      const g = doub ? 2 * L : L;
      return {
        q: `An einem ${doub ? 'doublierten Handkonterzug (Übersetzung 1:2)' : 'direkten Handkonterzug'} hängt eine Zuglatte mit ${n(z)} kg und daran ein Prospekt mit ${n(p)} kg. Der leere Gewichtskasten wiegt ${n(k)} kg. Wie viel Gegengewicht musst du einlegen?`,
        gegeben: [['Zuglatte', `${n(z)} kg`], ['Prospekt', `${n(p)} kg`], ['Kasten', `${n(k)} kg`], ['Art', doub ? 'doubliert 1:2' : 'direkt']],
        gesucht: 'einzulegendes Gegengewicht in kg',
        schritte: [
          { t: 'Last an der Zuglatte in kg', art: 'zahl', wert: L, einheit: 'kg', groesse: 'm', loesung: `${n(z)} kg + ${n(p)} kg = ${n(L)} kg` },
          { t: 'Wie viel Gegengewicht braucht der Zug insgesamt?', art: 'wahl', optionen: doub ? ['2 · Last', 'gleich der Last', 'halbe Last'] : ['gleich der Last', '2 · Last', 'halbe Last'], loesung: doub ? 'Doubliert: Der Kasten fährt den halben Weg und muss doppelt so schwer sein.' : 'Direkt: Gegengewicht und Last sind gleich schwer.' },
          { t: 'Gesamtes Gegengewicht in kg', art: 'zahl', wert: g, einheit: 'kg', groesse: 'm', loesung: `${doub ? `2 · ${n(L)} kg` : `${n(L)} kg`} = ${n(g)} kg` },
          { t: 'Einzulegen (ohne Kasten) in kg', art: 'zahl', wert: g - k, einheit: 'kg', groesse: 'm', loesung: `${n(g)} kg − ${n(k)} kg = ${n(g - k)} kg` },
        ],
        a: `Last = ${n(z)} + ${n(p)} = ${n(L)} kg; ${doub ? `doubliert: 2 · ${n(L)} = ${n(g)} kg` : `direkt: ${n(g)} kg`}; einzulegen ${n(g)} − ${n(k)} = ${n(g - k)} kg`,
        d: { L: `${n(L)} kg`, art: doub ? '1:2' : '1:1' },
      };
    },
  },
  // ───────────────────────── Bewegen
  {
    key: 'weg-zeit',
    name: 'Weg, Zeit, Geschwindigkeit',
    gruppe: 'bewegen',
    lf: 'lf7',
    topic: 'Untermaschinerie und Podeste',
    formel: 'v = s / t',
    zeichen: 'v Geschwindigkeit in m/s, s Weg in m, t Zeit in s. Richtwerte DGUV Vorschrift 17: mit Personen 0,7 m/s (Hubpodien, Versenkungen, Bühnenwagen), Personen steigen zu 0,3 m/s, ohne Personen 1,2 m/s',
    idee: 'Bühnenmaschinen haben Höchstgeschwindigkeiten, damit niemand verletzt wird. Man rechnet die Geschwindigkeit aus Weg und Zeit und vergleicht sie mit dem Richtwert. Oder man rechnet, wie lange eine Fahrt mindestens dauern muss.',
    vorgehen: ['Einheiten angleichen: m und s (m/min ÷ 60 = m/s).', 'v = s / t, oder umgestellt t = s / v.', 'Mit dem Richtwert vergleichen.'],
    fehler: ['m/min und m/s vermischen.', 'Beim Umstellen t = v / s statt t = s / v.'],
    merke: 'Kettenzug 4 m/min: Für 8 m braucht er 2 Minuten.',
    diagram: 'weg',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['v', 'v', 't', 'kette']);
      if (art === 'kette') {
        const v = pick(rnd, [4, 8, 16]);
        const h = pick(rnd, [4, 6, 8, 10, 12]);
        const t = h / v;
        return {
          q: `Ein Kettenzug fährt mit ${v} m/min. Wie viele Sekunden dauert es, eine Traverse um ${n(h)} m anzuheben?`,
          gegeben: [['v', `${v} m/min`], ['s', `${n(h)} m`]],
          gesucht: 't in s',
          schritte: [
            { t: 'v = s / t nach t umstellen', art: 'wahl', optionen: ['t = s / v', 't = v / s', 't = s · v'], loesung: 'Beide Seiten mal t, dann durch v teilen.' },
            { t: 'Zeit t in min', art: 'zahl', wert: t, einheit: 'min', groesse: 't', loesung: `t = ${n(h)} m / ${v} m/min = ${n(t, 3)} min` },
            { t: 'Zeit t in s', art: 'zahl', wert: t * 60, einheit: 's', groesse: 't', loesung: `${n(t, 3)} min · 60 = ${n(t * 60, 1)} s` },
          ],
          a: `t = s / v = ${n(h)} m / ${v} m/min = ${n(t, 3)} min = ${n(t * 60, 1)} s`,
          d: { s: `${n(h)} m`, v: `${v} m/min` },
        };
      }
      const s = pick(rnd, [2, 3, 4, 5, 6, 8, 10, 12]);
      if (art === 't') {
        const v = 0.7;
        const t = s / v;
        return {
          q: `Ein Bühnenwagen mit Darstellern soll ${n(s)} m fahren. Richtwert mit Personen: 0,7 m/s. Wie lange muss die Fahrt mindestens dauern?`,
          gegeben: [['s', `${n(s)} m`], ['v_max', '0,7 m/s']],
          gesucht: 't in s',
          schritte: [
            { t: 'v = s / t nach t umstellen', art: 'wahl', optionen: ['t = s / v', 't = v / s', 't = s · v'], loesung: 'Beide Seiten mal t, dann durch v teilen.' },
            { t: 'Mindestdauer t in s', art: 'zahl', wert: t, einheit: 's', groesse: 't', loesung: `t = ${n(s)} m / 0,7 m/s = ${n(t, 1)} s` },
          ],
          a: `t = s / v = ${n(s)} m / 0,7 m/s = ${n(t, 1)} s`,
          d: { s: `${n(s)} m`, v: '0,7 m/s' },
        };
      }
      const t = pick(rnd, [4, 5, 6, 8, 10, 12, 15]);
      const v = s / t;
      const ding = pick(rnd, ['Eine Versenkung fährt eine Darstellerin', 'Ein Hubpodium fährt zwei Darsteller', 'Eine Lastgondel fährt zwei Personen']);
      return {
        q: `${ding} in ${t} s um ${n(s)} m. Wie schnell ist das? Richtwert mit Personen ohne Zu- oder Abgang: 0,7 m/s.`,
        gegeben: [['s', `${n(s)} m`], ['t', `${t} s`]],
        gesucht: 'v in m/s',
        schritte: [
          { t: 'Welche Formel brauchst du?', art: 'wahl', optionen: ['v = s / t', 'v = t / s', 'v = s · t'], loesung: 'Geschwindigkeit = Weg durch Zeit.' },
          { t: 'Geschwindigkeit v in m/s', art: 'zahl', wert: v, einheit: 'm/s', groesse: 'v', loesung: `v = ${n(s)} m / ${t} s = ${n(v, 3)} m/s → ${v <= 0.7 ? 'zulässig (≤ 0,7 m/s)' : 'zu schnell (> 0,7 m/s)'}` },
        ],
        a: `v = s / t = ${n(s)} m / ${t} s = ${n(v, 3)} m/s; ${v <= 0.7 ? 'unter' : 'über'} dem Richtwert 0,7 m/s`,
        d: { s: `${n(s)} m`, v: 'v = ?' },
      };
    },
  },
  {
    key: 'kreis',
    name: 'Drehbühne und Seiltrommel',
    gruppe: 'bewegen',
    lf: 'lf7',
    topic: 'Obermaschinerie',
    formel: 'v = π · d · n',
    zeichen: 'v Umfangsgeschwindigkeit, d Durchmesser in m, n Drehzahl in 1/min. Ergebnis in m/min, ÷ 60 ergibt m/s',
    idee: 'Bei jeder Umdrehung legt ein Punkt am Rand einmal den Umfang π · d zurück. Mal Umdrehungen pro Minute ergibt den Weg pro Minute. So rechnet man, wie schnell eine Person am Rand der Drehbühne fährt oder wie schnell eine Trommel Seil aufwickelt.',
    vorgehen: ['Durchmesser in m (mm ÷ 1000).', 'v = π · d · n ergibt m/min.', 'In m/s umrechnen (÷ 60) und mit dem Richtwert vergleichen.', 'Umgekehrt: n = v / (π · d), v dafür in m/min.'],
    fehler: ['Durchmesser in mm stehen lassen: Ergebnis 1000-mal zu groß.', 'Radius statt Durchmesser einsetzen (oder umgekehrt).'],
    merke: 'Drehscheibe mit Personen: 1,0 m/s am Rand, mit Zu- oder Abgang 0,3 m/s.',
    diagram: 'trommel',
    gen(rnd = Math.random) {
      const art = pick(rnd, ['trommel', 'buehne', 'drehzahl']);
      if (art === 'trommel') {
        const d = pick(rnd, [300, 400, 500, 600]);
        const nn = pick(rnd, [20, 30, 40, 50, 60]);
        const vm = Math.PI * (d / 1000) * nn;
        return {
          q: `Eine Seiltrommel mit d = ${d} mm dreht mit n = ${nn} 1/min. Mit welcher Geschwindigkeit in m/s wird das Seil aufgewickelt?`,
          gegeben: [['d', `${d} mm`], ['n', `${nn} 1/min`]],
          gesucht: 'v in m/s',
          schritte: [
            { t: 'Durchmesser in m', art: 'zahl', wert: d / 1000, einheit: 'm', groesse: 'd', loesung: `${d} mm ÷ 1000 = ${n(d / 1000)} m` },
            { t: 'Welche Formel gilt?', art: 'wahl', optionen: ['v = π · d · n', 'v = d · n', 'v = π · d / n'], loesung: 'Je Umdrehung einmal der Umfang π · d.' },
            { t: 'Geschwindigkeit v in m/min', art: 'zahl', wert: vm, einheit: 'm/min', groesse: 'v', loesung: `v = π · ${n(d / 1000)} m · ${nn} 1/min = ${n(vm, 2)} m/min` },
            { t: 'Geschwindigkeit v in m/s', art: 'zahl', wert: vm / 60, einheit: 'm/s', groesse: 'v', loesung: `${n(vm, 2)} m/min ÷ 60 = ${n(vm / 60, 3)} m/s` },
          ],
          a: `v = π · d · n = π · ${n(d / 1000)} m · ${nn} 1/min = ${n(vm, 2)} m/min = ${n(vm / 60, 3)} m/s`,
          d: { d: `${d} mm`, n: `${nn} 1/min` },
        };
      }
      if (art === 'buehne') {
        const d = pick(rnd, [8, 10, 12, 14, 16]);
        const nn = pick(rnd, [0.5, 1, 1.5, 2, 2.5]);
        const vm = Math.PI * d * nn;
        return {
          q: `Eine Drehbühne (d = ${n(d)} m) dreht mit n = ${n(nn)} 1/min. Wie schnell in m/s bewegt sich eine Person am Rand? Richtwert mit Personen: 1,0 m/s.`,
          gegeben: [['d', `${n(d)} m`], ['n', `${n(nn)} 1/min`]],
          gesucht: 'v in m/s',
          schritte: [
            { t: 'Welche Formel gilt?', art: 'wahl', optionen: ['v = π · d · n', 'v = d · n', 'v = π · d / n'], loesung: 'Je Umdrehung einmal der Umfang π · d.' },
            { t: 'Geschwindigkeit v in m/min', art: 'zahl', wert: vm, einheit: 'm/min', groesse: 'v', loesung: `v = π · ${n(d)} m · ${n(nn)} 1/min = ${n(vm, 2)} m/min` },
            { t: 'Geschwindigkeit v in m/s', art: 'zahl', wert: vm / 60, einheit: 'm/s', groesse: 'v', loesung: `${n(vm, 2)} m/min ÷ 60 = ${n(vm / 60, 3)} m/s → ${vm / 60 <= 1 ? 'zulässig' : 'zu schnell'}` },
          ],
          a: `v = π · d · n = ${n(vm, 2)} m/min = ${n(vm / 60, 3)} m/s`,
          d: { d: `${n(d)} m`, n: `${n(nn)} 1/min` },
        };
      }
      const d = pick(rnd, [6, 8, 10, 12, 14]);
      const v = 0.3;
      const nn = (v * 60) / (Math.PI * d);
      return {
        q: `Bei einer Drehscheibe (d = ${n(d)} m) sollen Personen während der Fahrt zusteigen. Richtwert 0,3 m/s am Rand. Wie viele Umdrehungen pro Minute darf sie höchstens machen?`,
        gegeben: [['d', `${n(d)} m`], ['v', '0,3 m/s']],
        gesucht: 'n in 1/min',
        schritte: [
          { t: 'Geschwindigkeit in m/min', art: 'zahl', wert: v * 60, einheit: 'm/min', groesse: 'v', loesung: '0,3 m/s · 60 = 18 m/min' },
          { t: 'v = π · d · n nach n umstellen', art: 'wahl', optionen: ['n = v / (π · d)', 'n = π · d / v', 'n = v · π · d'], loesung: 'Durch π · d teilen.' },
          { t: 'Höchstdrehzahl n in 1/min', art: 'zahl', wert: nn, einheit: '1/min', groesse: 'n', loesung: `n = 18 m/min / (π · ${n(d)} m) = ${n(nn, 3)} 1/min` },
        ],
        a: `n = v / (π · d) = 18 m/min / (π · ${n(d)} m) = ${n(nn, 3)} 1/min`,
        d: { d: `${n(d)} m`, n: 'n = ?' },
      };
    },
  },
  // ───────────────────────── Podeste, Anschlagmittel, Ladung
  {
    key: 'flaechenlast',
    name: 'Podest: Flächenlast',
    gruppe: 'lasten',
    lf: 'lf7',
    topic: 'Untermaschinerie und Podeste',
    formel: 'Gesamtlast: F = q · A\nLast je Fuß: F_Fuß = F / Anzahl Füße',
    zeichen: 'q Flächenlast in kN/m², A Fläche in m² (Länge · Breite), F Gesamtlast in kN',
    idee: 'Podeste werden für eine Last pro Quadratmeter ausgelegt (Flächenlast, z. B. 5 kN/m² für Publikum oder Bühnen). Mal Fläche ergibt die Gesamtlast. Bei gleichmäßiger Verteilung trägt jeder Fuß seinen Anteil.',
    vorgehen: ['Fläche A = Länge · Breite.', 'F = q · A (kN/m² · m² = kN).', 'Eigengewicht dazuzählen, wenn angegeben.', 'Je Fuß: F geteilt durch die Zahl der Füße.'],
    fehler: ['Fläche falsch: 2 m × 1 m sind 2 m², nicht 3 m².', 'Eigengewicht vergessen, wenn es in der Aufgabe steht.'],
    merke: 'Ein Praktikabel 2 m × 1 m bei 5 kN/m² trägt 10 kN, also rund 1 Tonne.',
    diagram: 'podest',
    gen(rnd = Math.random) {
      const a = pick(rnd, [1, 2, 2, 3, 4]);
      const b = pick(rnd, [1, 1, 2, 2]);
      const q = pick(rnd, [2, 3, 5, 7.5]);
      const fuesse = pick(rnd, [4, 4, 6, 8]);
      const eig = pick(rnd, [0, 0, 0.3, 0.5]);
      const A = a * b;
      const F = q * A + eig;
      const schritte = [
        { t: 'Fläche A in m²', art: 'zahl', wert: A, einheit: 'm²', groesse: 'A', loesung: `A = ${n(a)} m · ${n(b)} m = ${n(A)} m²` },
        { t: 'Welche Formel gilt für die Nutzlast?', art: 'wahl', optionen: ['F = q · A', 'F = q / A', 'F = A / q'], loesung: 'Last pro Quadratmeter mal Quadratmeter.' },
        { t: `Gesamtlast F in kN${eig ? ' (mit Eigengewicht)' : ''}`, art: 'zahl', wert: F, einheit: 'kN', groesse: 'F', loesung: `F = ${n(q)} kN/m² · ${n(A)} m²${eig ? ` + ${n(eig)} kN` : ''} = ${n(F, 2)} kN` },
        { t: 'Last je Fuß in kN', art: 'zahl', wert: F / fuesse, einheit: 'kN', groesse: 'F', loesung: `${n(F, 2)} kN / ${fuesse} = ${n(F / fuesse, 3)} kN` },
      ];
      return {
        q: `Ein Podest ${n(a)} m × ${n(b)} m ist für ${n(q)} kN/m² Nutzlast ausgelegt und steht auf ${fuesse} Füßen.${eig ? ` Es wiegt selbst ${n(eig)} kN.` : ''} Welche Last trägt ein Fuß bei voller, gleichmäßiger Belastung?`,
        gegeben: [['Fläche', `${n(a)} m × ${n(b)} m`], ['q', `${n(q)} kN/m²`], ['Füße', String(fuesse)], ...(eig ? [['Eigengewicht', `${n(eig)} kN`]] : [])],
        gesucht: 'Last je Fuß in kN',
        schritte,
        a: `A = ${n(A)} m²; F = q · A${eig ? ' + Eigengewicht' : ''} = ${n(F, 2)} kN; je Fuß ${n(F / fuesse, 3)} kN`,
        d: { a: `${n(a)} m`, b: `${n(b)} m`, q: `${n(q)} kN/m²` },
      };
    },
  },
  {
    key: 'anschlagart',
    name: 'Anschlagart und Tragfähigkeit',
    gruppe: 'lasten',
    lf: 'lf4',
    topic: 'Anschlagmittel und Ablegereife',
    formel: 'zulässige Last = WLL · Lastfaktor',
    zeichen: 'WLL Tragfähigkeit im direkten Hub. Lastfaktoren Rundschlinge: direkt 1, Schnürgang 0,8, Hängegang senkrecht 2, Hängegang bis 45° 1,4. Zweisträngiges Gehänge: bis 45° 1,4, 45° bis 60° 1,0',
    idee: 'Die Tragfähigkeit auf dem Etikett gilt für den direkten, senkrechten Hub. Wie man anschlägt, ändert sie: Im Hängegang tragen zwei Stränge, im Schnürgang wird das Band geknickt und trägt weniger. Schräge Stränge tragen weniger als senkrechte.',
    vorgehen: ['WLL vom Etikett ablesen.', 'Anschlagart und Neigungswinkel bestimmen.', 'Lastfaktor aus der Tabelle nehmen.', 'WLL · Lastfaktor.'],
    fehler: ['Im Schnürgang die volle WLL ansetzen.', 'Bei zwei Strängen einfach 2 · WLL rechnen, obwohl die Stränge schräg sind.'],
    merke: 'Farbe der Rundschlinge: violett 1 t, grün 2 t, gelb 3 t, grau 4 t, rot 5 t.',
    diagram: null,
    gen(rnd = Math.random) {
      const arten = [
        ['im Schnürgang', 0.8],
        ['im Hängegang senkrecht', 2],
        ['im Hängegang mit Neigungswinkel bis 45°', 1.4],
      ];
      const ketten = rnd() < 0.3;
      if (ketten) {
        const W = pick(rnd, [1120, 2000, 3150, 5300]);
        const [txt, f] = pick(rnd, [['bis 45°', 1.4], ['zwischen 45° und 60°', 1]]);
        return {
          q: `Ein zweisträngiges Kettengehänge hat je Strang ${n(W)} kg Tragfähigkeit. Der Neigungswinkel liegt ${txt}. Welche Last darf das Gehänge tragen?`,
          gegeben: [['WLL je Strang', `${n(W)} kg`], ['Neigung', txt]],
          gesucht: 'zulässige Last in kg',
          schritte: [
            { t: 'Welcher Lastfaktor gilt?', art: 'wahl', optionen: [n(f), n(f === 1 ? 1.4 : 1), '2'], loesung: `Zweisträngig ${txt}: Faktor ${n(f)}.` },
            { t: 'Zulässige Last in kg', art: 'zahl', wert: W * f, einheit: 'kg', groesse: 'm', loesung: `${n(f)} · ${n(W)} kg = ${n(W * f)} kg` },
          ],
          a: `Faktor ${n(f)}: ${n(f)} · ${n(W)} kg = ${n(W * f)} kg`,
          d: {},
        };
      }
      const W = pick(rnd, [1000, 2000, 3000, 4000, 5000]);
      const [txt, f] = pick(rnd, arten);
      return {
        q: `Eine Rundschlinge mit ${n(W)} kg Tragfähigkeit (direkter Hub) wird ${txt} eingesetzt. Welche Last darf sie tragen?`,
        gegeben: [['WLL', `${n(W)} kg`], ['Anschlagart', txt]],
        gesucht: 'zulässige Last in kg',
        schritte: [
          { t: 'Welcher Lastfaktor gilt?', art: 'wahl', optionen: [n(f), ...[0.8, 1.4, 2, 1].filter((x) => x !== f).slice(0, 2).map((x) => n(x))], loesung: `${txt[0].toUpperCase() + txt.slice(1)}: Faktor ${n(f)}.` },
          { t: 'Zulässige Last in kg', art: 'zahl', wert: W * f, einheit: 'kg', groesse: 'm', loesung: `${n(f)} · ${n(W)} kg = ${n(W * f)} kg` },
        ],
        a: `Faktor ${n(f)}: ${n(f)} · ${n(W)} kg = ${n(W * f)} kg`,
        d: {},
      };
    },
  },
  {
    key: 'ladung',
    name: 'Ladungssicherung',
    gruppe: 'lasten',
    lf: 'lf4',
    topic: 'Lagern und Verladen',
    formel: 'F_S = F_G · (c − μ)\nNach vorn: c = 0,8\nZur Seite und nach hinten: c = 0,5',
    zeichen: 'F_S nötige Sicherungskraft in N, F_G Gewichtskraft der Ladung in N, μ Gleitreibbeiwert, c Beschleunigungsbeiwert',
    idee: 'Beim Bremsen will die Ladung mit bis zu 0,8 · F_G nach vorn rutschen, in Kurven mit 0,5 · F_G zur Seite. Die Reibung hält einen Teil davon fest (μ · F_G). Den Rest müssen Gurte, Sperrbalken oder Formschluss aufnehmen.',
    vorgehen: ['F_G = m · g.', 'Richtung wählen: nach vorn c = 0,8, zur Seite oder nach hinten c = 0,5.', 'F_S = F_G · (c − μ).'],
    fehler: ['Für die Seite 0,8 statt 0,5 nehmen.', 'Die Reibung addieren statt abziehen.'],
    merke: 'Antirutschmatten (μ ≈ 0,6) senken die nötige Sicherungskraft stark.',
    diagram: 'ladung',
    gen(rnd = Math.random) {
      const m = stufe(rnd, 50, 500, 25);
      const mu = pick(rnd, [0.2, 0.3, 0.4]);
      const vorn = rnd() < 0.6;
      const c = vorn ? 0.8 : 0.5;
      const FG = m * G;
      const F = FG * (c - mu);
      return {
        q: `Ein Case mit ${n(m)} kg steht auf der Ladefläche, Gleitreibbeiwert μ = ${n(mu)}. Welche Sicherungskraft ist ${vorn ? 'nach vorn' : 'zur Seite'} zusätzlich zur Reibung nötig?`,
        gegeben: [['m', `${n(m)} kg`], ['μ', n(mu)], ['Richtung', vorn ? 'nach vorn' : 'zur Seite']],
        gesucht: 'F_S in N',
        schritte: [
          { t: 'Gewichtskraft F_G in N', art: 'zahl', wert: FG, einheit: 'N', groesse: 'F_G', loesung: `F_G = ${n(m)} kg · 9,81 m/s² = ${n(FG, 1)} N` },
          { t: `Welcher Beiwert gilt ${vorn ? 'nach vorn' : 'zur Seite'}?`, art: 'wahl', optionen: vorn ? ['0,8', '0,5', '1,0'] : ['0,5', '0,8', '1,0'], loesung: 'Nach vorn 0,8 (Vollbremsung), zur Seite und nach hinten 0,5.' },
          { t: 'Sicherungskraft F_S in N', art: 'zahl', wert: F, einheit: 'N', groesse: 'F_S', loesung: `F_S = ${n(FG, 1)} N · (${n(c)} − ${n(mu)}) = ${n(F, 0)} N` },
        ],
        a: `F_S = m · g · (${n(c)} − μ) = ${n(m)} · 9,81 · (${n(c)} − ${n(mu)}) = ${n(F, 0)} N`,
        d: { m: `${n(m)} kg`, mu: `μ = ${n(mu)}` },
      };
    },
  },
];

// Montagetechnik (LF 7, LF 4) plus alle anderen Themen
export const GRUPPEN = [...GRUPPEN_MONTAGE.map((g) => ({ ...g, name: g.name + (g.id === 'lasten' ? ' (LF 4, LF 7)' : ' (LF 7)') })), ...GRUPPEN_ALLE];
export const RECHENWEGE = [...RECHENWEGE_MONTAGE, ...RECHENWEGE_ALLE];
export const rechenwegByKey = Object.fromEntries(RECHENWEGE.map((r) => [r.key, r]));
export const seitenKey = (r) => 'rw-' + r.key;

// Zuordnung der vorhandenen Aufgaben (alle-aufgaben.json) zu Rechenwegen.
// Gilt, solange eine Aufgabe kein eigenes Feld "rechenweg" mitbringt.
export const ZUORDNUNG = {
  gewicht: ['ls04-mt-002', 'ax-lf7-h04'],
  hebel: ['ls04-mt-001', 'mw-ls04-014', 'ax-lf7-h03', 'ax-lf7-h05', 'ax-lf7-h06', 'ax-lf7-h07', 'ax-lf7-h16', 'ax-lf7-h01', 'ax-lf7-h02'],
  auflager: ['vt-rig-02', 'ax-lf7-h08', 'ax-lf7-h09', 'ax-lf7-h10', 'ax-lf7-h17', 'ax-lf7-b12', 'ax-lf7-b16', 'ax-lf7-b09', 'mx-ls04-001', 'mx-ls04-002', 'mx-ls04-003'],
  kippen: ['ls06-mt-001', 'mw-ls06-008', 'mx-ls06-001', 'mx-ls06-002', 'mx-ls06-003', 'ax-lf7-h11', 'ax-lf7-h12', 'ax-lf7-h13'],
  zweistrang: ['ls07-mt-002', 'ax-lf7-h14', 'mt-zk-02', 'mt-zk-03'],
  bridle: ['vt-rig-sz', 'ax-lf7-b03', 'ax-lf7-b04', 'ax-lf7-b05', 'ax-lf7-b06'],
  rolle: ['ax-lf7-h15', 'mt-zk-04'],
  resultierende: ['mt-zk-05', 'mt-zk-06', 'mt-zk-06b', 'mt-zk-e1', 'mt-zk-e2', 'mt-zk-e2b'],
  flaschenzug: ['mw-ls08-006', 'mw-ls08-007', 'ax-lf7-k15', 'ax-lf7-k16', 'ax-lf7-k17', 'ax-lf7-k18', 'ax-lf7-k19', 'ls08-mt-001'],
  hubleistung: ['ax-lf7-k06', 'ax-lf7-k07', 'ax-lf7-u20'],
  konterzug: ['ax-lf7-o07', 'ax-lf7-o08'],
  'weg-zeit': ['mv-ls08-002', 'mv-ls08-003', 'ax-lf7-k05', 'ax-lf7-o11', 'ax-lf7-o18', 'ax-lf7-u05', 'ax-lf7-u21', 'ax-lf7-u22'],
  kreis: ['mv-ls08-004', 'mv-ls08-005', 'mw-ls08-003', 'mw-ls08-004', 'ax-lf7-o12', 'ax-lf7-o13', 'ax-lf7-u06', 'ax-lf7-u07', 'ax-lf7-u08'],
  flaechenlast: ['ax-lf7-u13', 'ax-lf7-u14', 'ax-lf7-u26'],
  anschlagart: ['ax-lf4-n02', 'ax-lf4-n03', 'ax-lf4-n04'],
  ladung: ['ax-lf4-v03', 'ax-lf4-v04'],
};
const PER_ID = {};
for (const [k, ids] of [...Object.entries(ZUORDNUNG), ...Object.entries(ZUORDNUNG_ALLE)]) for (const id of ids) PER_ID[id] = k;

// Rechenweg einer Aufgabe (Feld aus der Aufgabe, sonst aus der Zuordnung)
// Vom Server kommen Ids wie „x.momo.ax-lf7-h05“, Teile von Szenarien mit „-1“, „-2“ dahinter.
function ausZuordnung(id) {
  if (!id) return null;
  const roh = String(id).split('.').pop();
  return PER_ID[roh] || PER_ID[roh.replace(/-\d+$/, '')] || null;
}

export function rechenwegVon(it) {
  if (!it) return null;
  const k = it.rechenweg || ausZuordnung(it.id) || ausZuordnung(it.stateId) || (it.stateId && String(it.stateId).startsWith('rw-') ? it.stateId.slice(3) : null);
  return k && rechenwegByKey[k] ? rechenwegByKey[k] : null;
}
