// Formelkatalog. Jede Formel kann eine Seitenzahl aus der eigenen Formelsammlung bekommen
// (Grossigk/Krienelke, Veranstaltungstechnik – Formeln und Tabellen, 7. Aufl.), die die
// Person selbst einträgt oder per Foto des Inhaltsverzeichnisses einlesen lässt.
// gen() erzeugt eine Rechenaufgabe mit Zufallswerten; die Lösung rechnet der Code.

export const BOOK = 'Grossigk/Krienelke, Formeln und Tabellen, 7. Aufl.';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const n = (v, d = 2) => Number(v).toLocaleString('de-DE', { maximumFractionDigits: d });
const K_CU = 56;

export const FORMULAS = [
  {
    key: 'leistung', name: 'Elektrische Leistung', lf: 'lf1', topic: 'Elektrische Grundgrößen',
    f: 'P = U · I', vars: 'P Leistung in W, U Spannung in V, I Strom in A', diagram: 'kreis',
    gen() {
      const P = pick([300, 500, 650, 1000, 1200, 2000, 2500]);
      const I = P / 230;
      return { q: `Ein Scheinwerfer hat ${n(P)} W und hängt an 230 V. Welcher Strom fließt?`, a: `I = P / U = ${n(P)} W / 230 V ≈ ${n(I)} A`, d: { U: '230 V', P: `${n(P)} W` } };
    },
  },
  {
    key: 'ohm', name: 'Ohmsches Gesetz', lf: 'lf1', topic: 'Elektrische Grundgrößen',
    f: 'U = R · I', vars: 'U Spannung in V, R Widerstand in Ω, I Strom in A', diagram: 'kreis',
    gen() {
      const R = pick([23, 46, 52.9, 115, 230]);
      return { q: `Ein Heizwiderstand hat ${n(R)} Ω und liegt an 230 V. Welcher Strom fließt?`, a: `I = U / R = 230 V / ${n(R)} Ω ≈ ${n(230 / R)} A`, d: { U: '230 V', R: `${n(R)} Ω` } };
    },
  },
  {
    key: 'parallel', name: 'Parallelschaltung', lf: 'lf1', topic: 'Reihen- und Parallelschaltung',
    f: '1/R = 1/R₁ + 1/R₂', vars: 'R Gesamtwiderstand, R₁ und R₂ Teilwiderstände in Ω', diagram: 'parallel',
    gen() {
      const a = pick([4, 8, 16]);
      const b = pick([4, 8, 16]);
      const R = (a * b) / (a + b);
      return { q: `Zwei Lautsprecher mit ${a} Ω und ${b} Ω hängen parallel am Verstärker. Welche Gesamtimpedanz sieht der Verstärker?`, a: `R = R₁ · R₂ / (R₁ + R₂) = ${a} · ${b} / ${a + b} ≈ ${n(R)} Ω`, d: { R1: `${a} Ω`, R2: `${b} Ω` } };
    },
  },
  {
    key: 'reihe', name: 'Reihenschaltung', lf: 'lf1', topic: 'Reihen- und Parallelschaltung',
    f: 'R = R₁ + R₂', vars: 'Strom überall gleich, Spannungen addieren sich', diagram: 'reihe',
    gen() {
      const a = pick([4, 8]);
      const b = pick([4, 8, 16]);
      return { q: `Zwei Lautsprecher mit ${a} Ω und ${b} Ω sind in Reihe geschaltet. Wie groß ist die Gesamtimpedanz?`, a: `R = R₁ + R₂ = ${a} Ω + ${b} Ω = ${a + b} Ω`, d: { R1: `${a} Ω`, R2: `${b} Ω` } };
    },
  },
  {
    key: 'strom1', name: 'Strom bei Wechselstrom', lf: 'lf10', topic: 'Leistungsarten',
    f: 'I = P / (U · cos φ)', vars: 'P Wirkleistung in W, U = 230 V, cos φ Leistungsfaktor', diagram: 'kreis',
    gen() {
      const P = pick([1500, 2000, 2400, 3000, 3600]);
      const c = pick([1, 0.95, 0.9, 0.8]);
      return { q: `Ein Verstärker nimmt ${n(P)} W Wirkleistung bei cos φ = ${n(c)} an 230 V auf. Welcher Strom fließt?`, a: `I = P / (U · cos φ) = ${n(P)} / (230 · ${n(c)}) ≈ ${n(P / (230 * c))} A`, d: { U: '230 V', P: `${n(P)} W` } };
    },
  },
  {
    key: 'drehstrom', name: 'Leistung bei Drehstrom', lf: 'lf10', topic: 'Drehstrom und Lastverteilung',
    f: 'P = √3 · U · I · cos φ', vars: 'U = 400 V Außenleiterspannung, I Strom je Außenleiter', diagram: 'drehstrom',
    gen() {
      const I = pick([16, 32, 63, 125]);
      const c = pick([1, 0.9, 0.8]);
      return { q: `Welche Wirkleistung liefert ein CEE-Anschluss ${I} A (400 V) bei cos φ = ${n(c)}?`, a: `P = √3 · 400 V · ${I} A · ${n(c)} ≈ ${n((Math.sqrt(3) * 400 * I * c) / 1000)} kW`, d: { I: `${I} A` } };
    },
  },
  {
    key: 'lastverteilung', name: 'Lastverteilung auf drei Phasen', lf: 'lf10', topic: 'Drehstrom und Lastverteilung',
    f: 'I je Außenleiter = P je Außenleiter / 230 V', vars: 'Lasten gleichmäßig auf L1, L2, L3 verteilen', diagram: 'drehstrom',
    gen() {
      const k = pick([6, 9, 12, 15, 18]);
      const p = pick([500, 650, 1000, 1200]);
      const per = k / 3;
      const I = (per * p) / 230;
      return { q: `${k} Scheinwerfer mit je ${n(p)} W (230 V) sollen auf einen Drehstromanschluss verteilt werden. Wie viele je Außenleiter, und welcher Strom fließt dann je Außenleiter?`, a: `${per} je Außenleiter. I = ${per} · ${n(p)} W / 230 V ≈ ${n(I)} A`, d: { I: `${n(I, 1)} A` } };
    },
  },
  {
    key: 'du1', name: 'Spannungsfall Wechselstrom', lf: 'lf10', topic: 'Spannungsfall',
    f: 'ΔU = 2 · l · I · cos φ / (κ · A)', vars: 'l einfache Länge in m, A Querschnitt in mm², κ Cu = 56 m/(Ω·mm²); Prozent auf 230 V', diagram: 'leitung',
    gen() {
      const l = pick([20, 25, 30, 40, 50]);
      const I = pick([10, 13, 16]);
      const A = pick([1.5, 2.5]);
      const du = (2 * l * I) / (K_CU * A);
      return { q: `Eine Schuko-Verlängerung (${n(A)} mm² Cu) ist ${l} m lang, es fließen ${I} A bei cos φ = 1. Wie groß ist der Spannungsfall in V und %?`, a: `ΔU = 2 · ${l} · ${I} / (56 · ${n(A)}) ≈ ${n(du)} V. Bezogen auf 230 V: ≈ ${n((du / 230) * 100)} %`, d: { l: `${l} m`, I: `${I} A`, A: `${n(A)} mm²` } };
    },
  },
  {
    key: 'du3', name: 'Spannungsfall Drehstrom', lf: 'lf10', topic: 'Spannungsfall',
    f: 'ΔU = √3 · l · I · cos φ / (κ · A)', vars: 'l einfache Länge in m, A in mm², κ Cu = 56; Prozent auf 400 V', diagram: 'leitung',
    gen() {
      const [I, A] = pick([[16, 2.5], [32, 6], [32, 10], [63, 16], [125, 35]]);
      const l = pick([25, 40, 50, 60, 80, 100]);
      const du = (Math.sqrt(3) * l * I) / (K_CU * A);
      return { q: `Drehstrom, ${I} A, ${l} m Leitung mit ${n(A)} mm² Cu, cos φ = 1. Berechne den Spannungsfall in V und %.`, a: `ΔU = √3 · ${l} · ${I} / (56 · ${n(A)}) ≈ ${n(du)} V. Bezogen auf 400 V: ≈ ${n((du / 400) * 100)} %`, d: { l: `${l} m`, I: `${I} A`, A: `${n(A)} mm²` } };
    },
  },
  {
    key: 'zs', name: 'Abschaltbedingung Schleifenimpedanz', lf: 'lf10', topic: 'Errichtungsprüfung',
    f: 'Z_s · I_a ≤ U₀', vars: 'U₀ = 230 V, I_a Abschaltstrom (B: 5 · I_n, C: 10 · I_n)', diagram: 'schleife',
    gen() {
      const [ch, m] = pick([['B', 5], ['C', 10]]);
      const In = pick([10, 16, 20, 32]);
      const Ia = m * In;
      return { q: `Welche Schleifenimpedanz darf ein Stromkreis mit ${ch}${In} höchstens haben?`, a: `I_a = ${m} · ${In} A = ${Ia} A. Z_s ≤ 230 V / ${Ia} A ≈ ${n(230 / Ia)} Ω`, d: { I: `${ch}${In}` } };
    },
  },
  {
    key: 'e-dist', name: 'Photometrisches Entfernungsgesetz', lf: 'lf5', topic: 'Lichttechnische Größen',
    f: 'E = I / r²', vars: 'E Beleuchtungsstärke in lx, I Lichtstärke in cd, r Entfernung in m', diagram: 'licht',
    gen() {
      const I = pick([5000, 10000, 20000, 40000, 80000]);
      const r = pick([4, 5, 8, 10, 12, 15]);
      return { q: `Ein Scheinwerfer mit ${n(I)} cd leuchtet senkrecht auf eine Fläche in ${r} m Entfernung. Wie groß ist die Beleuchtungsstärke?`, a: `E = I / r² = ${n(I)} / ${r * r} ≈ ${n(I / (r * r), 1)} lx`, d: { r: `${r} m`, I: `${n(I)} cd` } };
    },
  },
  {
    key: 'e-flux', name: 'Beleuchtungsstärke aus Lichtstrom', lf: 'lf5', topic: 'Lichttechnische Größen',
    f: 'E = Φ / A', vars: 'Φ Lichtstrom in lm, A Fläche in m²', diagram: 'licht',
    gen() {
      const phi = pick([5000, 8000, 12000, 20000]);
      const A = pick([10, 16, 20, 25, 40]);
      return { q: `${n(phi)} lm fallen gleichmäßig auf eine Fläche von ${A} m². Wie hoch ist die Beleuchtungsstärke?`, a: `E = Φ / A = ${n(phi)} / ${A} = ${n(phi / A, 1)} lx`, d: { r: '', I: `${n(phi)} lm` } };
    },
  },
  {
    key: 'dmx', name: 'DMX-Startadressen', lf: 'lf5', topic: 'DMX und Steuerung',
    f: 'nächste Adresse = Start + Kanalzahl', vars: 'letzter belegter Kanal = Start + Kanalzahl − 1; Universe 1 bis 512', diagram: 'dmx',
    gen() {
      const s = pick([1, 17, 33, 101, 201]);
      const ch = pick([6, 8, 12, 16, 24, 36]);
      const k = pick([3, 4, 5, 6]);
      const last = s + k * ch - 1;
      return { q: `${k} gleiche Geräte mit je ${ch} Kanälen werden ab Adresse ${s} lückenlos gepatcht. Welche Startadresse hat das letzte Gerät, und welcher Kanal ist der letzte belegte?`, a: `Letztes Gerät: ${s} + ${k - 1} · ${ch} = ${s + (k - 1) * ch}. Letzter Kanal: ${last}${last > 512 ? ' – passt nicht mehr in ein Universe!' : ''}`, d: { s: String(s), ch: String(ch) } };
    },
  },
  {
    key: 'throw', name: 'Projektionsabstand', lf: 'lf6', topic: 'Projektion',
    f: 'Abstand = Bildbreite · Projektionsverhältnis', vars: 'Throw Ratio z. B. 1,5:1', diagram: 'projektion',
    gen() {
      const w = pick([3, 4, 5, 6, 8]);
      const t = pick([0.8, 1.2, 1.5, 2, 2.5]);
      return { q: `Ein Bild soll ${w} m breit werden. Das Objektiv hat ein Projektionsverhältnis von ${n(t)}:1. Wie weit muss der Projektor von der Leinwand entfernt stehen?`, a: `Abstand = ${w} m · ${n(t)} = ${n(w * t)} m`, d: { w: `${w} m`, t: `${n(t)}:1` } };
    },
  },
  {
    key: 'hosts', name: 'Hosts im Subnetz', lf: 'lf6', topic: 'Netzwerk',
    f: 'Hosts = 2^(32 − Präfix) − 2', vars: 'Präfix = Anzahl Netzbits', diagram: null,
    gen() {
      const p = pick([22, 23, 24, 25, 26, 27, 28, 29]);
      return { q: `Wie viele nutzbare Host-Adressen hat ein /${p}-Netz?`, a: `2^(32 − ${p}) − 2 = ${2 ** (32 - p)} − 2 = ${2 ** (32 - p) - 2}` };
    },
  },
  {
    key: 'datenrate', name: 'Datenrate Audio', lf: 'lf6', topic: 'Digitalisierung',
    f: 'Datenrate = Abtastrate · Bittiefe · Kanäle', vars: 'in bit/s; Datenmenge = Datenrate · Zeit', diagram: null,
    gen() {
      const fs = pick([44.1, 48, 96]);
      const b = pick([16, 24]);
      const k = pick([2, 8, 32, 64]);
      const r = fs * 1000 * b * k;
      return { q: `Wie groß ist die Datenrate von ${k} Audiokanälen mit ${n(fs)} kHz und ${b} Bit (unkomprimiert)?`, a: `${n(fs * 1000)} · ${b} · ${k} = ${n(r, 0)} bit/s ≈ ${n(r / 1e6)} Mbit/s` };
    },
  },
  {
    key: 'auflager', name: 'Auflagerkräfte', lf: 'lf7', topic: 'Kräfte und Hebel',
    f: 'F_A = F · b / l, F_B = F · a / l', vars: 'a Abstand Last–A, b Abstand Last–B, l = a + b', diagram: 'traverse',
    gen() {
      const l = pick([6, 8, 10, 12]);
      const a = pick([1, 2, 3, l / 2 - 1]);
      const F = pick([100, 150, 200, 250, 300]);
      const b = l - a;
      return { q: `Eine ${l} m lange Traverse hängt an zwei Punkten A und B an ihren Enden. Eine Last von ${F} kg hängt ${n(a)} m von A entfernt. Welche Last tragen A und B?`, a: `F_A = ${F} · ${n(b)} / ${l} ≈ ${n((F * b) / l, 1)} kg. F_B = ${F} · ${n(a)} / ${l} ≈ ${n((F * a) / l, 1)} kg. Kontrolle: Summe ${F} kg.`, d: { l: `${l} m`, a: `${n(a)} m`, F: `${F} kg` } };
    },
  },
  {
    key: 'flaschenzug', name: 'Flaschenzug', lf: 'lf7', topic: 'Kräfte und Hebel',
    f: 'F = G / n', vars: 'G Last, n Anzahl tragender Seilstränge (ohne Reibung)', diagram: 'flaschenzug',
    gen() {
      const k = pick([2, 3, 4, 6]);
      const G = pick([60, 80, 120, 150, 240]);
      return { q: `Ein Flaschenzug hat ${k} tragende Seilstränge. Welche Zugkraft brauchst du für ${G} kg (ohne Reibung)?`, a: `F = ${G} kg / ${k} = ${n(G / k, 1)} kg ≈ ${n((G / k) * 9.81, 0)} N`, d: { n: String(k), G: `${G} kg` } };
    },
  },
  {
    key: 'anschlag', name: 'Kraft im Anschlagstrang', lf: 'lf4', topic: 'Anschlagmittel und Ablegereife',
    f: 'F_Strang = G / (n · cos β)', vars: 'G Last, n tragende Stränge, β Neigungswinkel zur Senkrechten', diagram: 'anschlag',
    gen() {
      const G = pick([200, 300, 500, 800, 1000]);
      const b = pick([0, 30, 45, 60]);
      const F = G / (2 * Math.cos((b * Math.PI) / 180));
      return { q: `Eine Last von ${G} kg hängt an zwei Strängen mit ${b}° Neigungswinkel zur Senkrechten. Welche Last trägt ein Strang?`, a: `F = ${G} / (2 · cos ${b}°) = ${G} / (2 · ${n(Math.cos((b * Math.PI) / 180), 3)}) ≈ ${n(F, 0)} kg`, d: { b: `${b}°`, G: `${G} kg` } };
    },
  },
  {
    key: 'rettungsweg', name: 'Rettungswegbreite', lf: 'lf3', topic: 'Rettungswege',
    f: 'Breite = Personen / 200 · 1,20 m (in 0,60-m-Schritten)', vars: 'Mindestbreite 1,20 m', diagram: null,
    gen() {
      const p = pick([300, 450, 600, 800, 1000, 1500, 2000]);
      const w = Math.ceil((p / 200) * 1.2 / 0.6 - 1e-9) * 0.6;
      return { q: `Ein Versammlungsraum hat ${p} Plätze. Wie breit müssen die Rettungswege insgesamt mindestens sein?`, a: `${p} / 200 · 1,20 m = ${n((p / 200) * 1.2)} m → auf 0,60-m-Schritte: ${n(w)} m` };
    },
  },
  {
    key: 'wellenlaenge', name: 'Wellenlänge', lf: 'lf8', topic: 'Akustische Grundlagen',
    f: 'λ = c / f', vars: 'c ≈ 343 m/s in Luft bei 20 °C, f Frequenz in Hz', diagram: null,
    gen() {
      const f = pick([40, 50, 63, 100, 250, 1000, 4000]);
      return { q: `Wie lang ist die Wellenlänge eines Tons mit ${n(f)} Hz in Luft (c = 343 m/s)?`, a: `λ = 343 / ${n(f)} ≈ ${n(343 / f, 3)} m` };
    },
  },
  {
    key: 'laufzeit', name: 'Laufzeit / Delay', lf: 'lf8', topic: 'Akustische Grundlagen',
    f: 't = s / c', vars: 's Weg in m, c ≈ 343 m/s; rund 2,9 ms pro Meter', diagram: 'delay',
    gen() {
      const s = pick([17, 25, 34, 40, 51, 68]);
      return { q: `Ein Delay-Lautsprecher steht ${s} m hinter der Hauptbeschallung. Wie groß ist die Laufzeit des Schalls?`, a: `t = ${s} m / 343 m/s ≈ ${n((s / 343) * 1000, 1)} ms`, d: { s: `${s} m` } };
    },
  },
  {
    key: 'pegel-abstand', name: 'Pegelabfall über Entfernung', lf: 'lf8', topic: 'Pegel und Dezibel',
    f: 'L₂ = L₁ − 20 · log(r₂ / r₁)', vars: 'Punktquelle im Freifeld: −6 dB je Entfernungsverdopplung', diagram: 'pegel',
    gen() {
      const L1 = pick([100, 106, 110, 120]);
      const r1 = 1;
      const r2 = pick([2, 4, 8, 10, 16, 20]);
      const L2 = L1 - 20 * Math.log10(r2 / r1);
      return { q: `Ein Lautsprecher erzeugt ${L1} dB in 1 m. Welcher Pegel herrscht in ${r2} m (Punktquelle, Freifeld)?`, a: `L₂ = ${L1} − 20 · log(${r2}) ≈ ${n(L2, 1)} dB`, d: { L1: `${L1} dB`, r2: `${r2} m` } };
    },
  },
  {
    key: 'kompressor', name: 'Kompressor', lf: 'lf8', topic: 'Dynamikbearbeitung',
    f: 'Ausgang über Threshold = Eingang über Threshold / Ratio', vars: 'Ratio z. B. 4:1', diagram: null,
    gen() {
      const t = pick([-20, -15, -10]);
      const over = pick([4, 6, 8, 12, 16]);
      const r = pick([2, 4, 8]);
      return { q: `Threshold ${t} dB, Ratio ${r}:1. Das Eingangssignal liegt bei ${t + over} dB. Welcher Pegel kommt heraus (ohne Make-up-Gain)?`, a: `${over} dB über Threshold / ${r} = ${n(over / r, 1)} dB → ${n(t + over / r, 1)} dB` };
    },
  },
  {
    key: 'kalkulation', name: 'Angebotskalkulation', lf: 'lf9', topic: 'Kalkulation und Angebot',
    f: 'Selbstkosten · (1 + Gewinn) · (1 + USt)', vars: 'Selbstkosten = Einzelkosten + Gemeinkosten', diagram: null,
    gen() {
      const m = pick([800, 1500, 2000, 3500]);
      const p = pick([1200, 2400, 3000, 4800]);
      const g = pick([10, 15, 20, 25]);
      const w = pick([5, 10, 15]);
      const sk = (m + p) * (1 + g / 100);
      const net = sk * (1 + w / 100);
      return { q: `Material ${n(m)} €, Personal ${n(p)} €, Gemeinkosten ${g} %, Gewinn ${w} %. Wie hoch sind Nettopreis und Angebotspreis mit 19 % USt?`, a: `Selbstkosten ${n(m + p)} · ${n(1 + g / 100)} = ${n(sk)} €. Netto ${n(sk)} · ${n(1 + w / 100)} = ${n(net)} €. Brutto · 1,19 = ${n(net * 1.19)} €` };
    },
  },
];

export const formulaByKey = Object.fromEntries(FORMULAS.map((f) => [f.key, f]));

// Formeln zu den Rechenaufgaben im Grundbestand.
export const ITEM_FORMULA = {
  b001: 'leistung', b002: 'parallel', b003: 'reihe', b018: 'rettungsweg', b026: 'anschlag', b030: 'e-flux', b031: 'e-dist',
  b034: 'dmx', b040: 'datenrate', b041: 'throw', b043: 'hosts', b048: 'auflager', b049: 'flaschenzug', b052: 'wellenlaenge',
  b053: 'laufzeit', b054: 'pegel-abstand', b057: 'kompressor', b064: 'kalkulation', b068: 'strom1', b069: 'drehstrom',
  b070: 'lastverteilung', b071: 'du3', b072: 'du3', b074: 'zs', o004: 'dmx', o006: 'du3', o007: 'lastverteilung', o002: 'rettungsweg',
};

// Zahlen zu den Schaubildern der festen Aufgaben.
export const ITEM_DIAGRAM_DATA = {
  b001: { U: '230 V', P: '?' }, b002: { R1: '100 Ω', R2: '100 Ω' }, b003: { R1: 'R₁', R2: 'R₂' }, b026: { b: '45°', G: '500 kg' },
  b031: { r: '10 m', I: '20 000 cd' }, b034: { s: '33', ch: '16' }, b041: { w: '4 m', t: '1,5:1' }, b048: { l: '8 m', a: '2 m', F: '200 kg' },
  b049: { n: '4', G: '100 kg' }, b053: { s: '34 m' }, b054: { L1: 'L', r2: '2 · r' }, b068: { U: '230 V', P: '3,68 kW' },
  b069: { I: '32 A' }, b070: { I: '' }, b071: { l: '50 m', I: '32 A', A: '6 mm²' }, b072: { l: 'l', I: 'I', A: 'A' }, b074: { I: 'B16' },
  o004: { s: '1', ch: '24' }, o006: { l: '80 m', I: '63 A', A: '16 mm²' }, o007: { I: '?' },
};
