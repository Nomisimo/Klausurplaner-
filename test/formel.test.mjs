import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { zerlege, ganzeFormel, formelZeilen, ersteFormel, zeichenListe, mitIndex, svgMitIndex } from '../src/formel.js';
import { fzText } from '../src/formelzeichen.js';
import { RECHENWEGE } from '../src/data/rechenwege.js';
import { FORMULAS } from '../src/data/formulas.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const formeln = (t) => zerlege(t).filter((s) => s.art === 'formel');
const rohe = (t) => formeln(t).map((s) => s.roh);
const tex = (t) => formeln(t)[0].teile.join(' ').replace(/\\(?:nobreak|allowbreak)/g, ' ').replace(/ +/g, ' ').replace(/ ?(\\[cd]dot) ?/g, ' $1 ').trim();

test('Brüche: Zähler ist das ganze Produkt, Klammern im Nenner fallen weg', () => {
  assert.equal(tex('I = P / (U · cos φ)'), 'I = \\dfrac{P}{U \\cdot \\cos \\varphi}');
  assert.match(tex('ΔU = 2 · l · I / (κ · A)'), /\\dfrac\{2 \\cdot \\ell \\cdot I\}\{\\kappa \\cdot A\}/);
  assert.match(tex('Δu = ΔU / U · 100 %'), /\\dfrac\{\\Delta U\}\{U\} \\cdot 100/);
  assert.equal(tex('F_S = F/2 · L / h').match(/\\dfrac/g).length, 2);
});

test('Parallelschaltung mit Index in jeder Schreibweise', () => {
  const ziel = /\\dfrac\{1\}\{R\} = \\dfrac\{1\}\{R_\{\\mathrm\{1\}\}\} \+ \\dfrac\{1\}\{R_\{\\mathrm\{2\}\}\}/;
  for (const t of ['1/R = 1/R₁ + 1/R₂', '1/R = 1/R1 + 1/R2', '1/R = 1/R_1 + 1/R_2']) assert.match(tex(t), ziel);
});

test('Index ohne Unterstrich: IB ≤ IN ≤ IZ', () => {
  assert.equal(tex('IB ≤ IN ≤ IZ'), 'I_{\\mathrm{B}} \\le I_{\\mathrm{N}} \\le I_{\\mathrm{Z}}');
  assert.deepEqual(rohe('Betriebsstrom IB und die Sicherung IN'), ['IB', 'IN']);
});

test('Einheiten sind keine Formelzeichen', () => {
  assert.match(tex('g = 9,81 m/s²'), /9\{,\}81\\,\\mathrm\{m\/s\^\{2\}\}/);
  assert.match(tex('t = 60 m / 343 m/s'), /\\dfrac\{60\\,\\mathrm\{m\}\}\{343\\,\\mathrm\{m\/s\}\}/);
  assert.deepEqual(rohe('v in m/s und km/h, Kraft in N/m²'), []);
});

test('Rechnung im Satz: Formel erkannt, Text bleibt', () => {
  const s = zerlege('Die Leistung ist P = U · I = 230 V · 16 A = 3.680 W. Das reicht.');
  assert.deepEqual(s.map((x) => x.art), ['text', 'formel', 'text']);
  assert.equal(s[1].ohneSatz.length, 4);
  assert.equal(s[2].text, ' Das reicht.');
});

test('Kein Formelsatz für normalen Text', () => {
  for (const t of ['PE = grün-gelb', 'Spot / Flood', 'untere 80 dB(A) / 135 dB(C) Spitze', 'L1 / L2 / L3', 'DIN VDE 0100-520', '192.168.1.0/24', 'Siehe https://a.de/x_y = 3', 'Anschluss 230/400 V', 'Stern-Dreieck Δ/Y', 'PC = Plankonvex'])
    assert.deepEqual(rohe(t), [], t);
  assert.equal(fzText('Spot / Flood'), 'Spot / Flood');
});

test('Ein Zähler, der im Satz früher beginnt, wird kein falscher Bruch', () => {
  assert.ok(!rohe('Last mal Abstand zum anderen Auflager / Länge = 200 · 6 / 8').some((r) => r.includes('Auflager')));
});

test('Formelkarte: eine Formel je Zeile mit Bezeichnung', () => {
  const z = formelZeilen('Allgemein: 1/R = 1/R₁ + 1/R₂\nZwei Widerstände: R = R₁ · R₂ / (R₁ + R₂)');
  assert.deepEqual(z.map((x) => x.label), ['Allgemein', 'Zwei Widerstände']);
  assert.equal(formelZeilen('U = R · I   I = U / R').length, 2);
  assert.equal(ersteFormel('Allgemein: 1/R = 1/R₁\nR = 1'), '1/R = 1/R₁');
});

test('Legende: Zeichen und Bedeutung getrennt', () => {
  assert.deepEqual(zeichenListe('F_A, F_B Auflagerkräfte in N, l Länge (Abstand A, B) in m').map((x) => x.text), ['Auflagerkräfte in N', 'Länge (Abstand A, B) in m']);
  assert.deepEqual(zeichenListe('Gewichte in kg oder t'), [{ text: 'Gewichte in kg oder t' }]);
});

test('Schaubilder: Index tiefgestellt, Attribute bleiben', () => {
  assert.deepEqual(mitIndex('F_G = ?'), [{ text: 'F' }, { text: 'G', tief: true }, { text: ' = ?' }]);
  const svg = svgMitIndex('<g id="a_b"><text x="1">I_Z = 5 A</text></g>');
  assert.match(svg, /id="a_b"/);
  assert.match(svg, /I<tspan dy="0.3em" font-size="75%">Z<\/tspan>/);
});

test('Alles aus Rechenwegen und Grundbestand lässt sich setzen, kein Unterstrich bleibt in Formelkarten', () => {
  const setze = (seg, wo) => {
    for (const s of seg) {
      if (s.art === 'text') assert.doesNotMatch(s.text, /\p{L}_\p{L}/u, wo);
      else s.teile.forEach((t) => katex.renderToString(t, { strict: 'ignore' }));
    }
  };
  for (const r of [...RECHENWEGE, ...FORMULAS]) {
    formelZeilen(r.formel || r.f).forEach((z) => setze(z.segmente, r.key));
    zeichenListe(r.zeichen || r.vars).forEach((z) => z.tex && katex.renderToString(z.tex, { strict: 'ignore' }));
    if (r.schritte) continue;
    const g = r.gen();
    setze(zerlege(g.a), r.key);
    (g.schritte || []).forEach((s) => s.groesse && setze(ganzeFormel(s.groesse), r.key));
  }
  for (const it of BASIS_ITEMS) for (const f of ['q', 'a', 'erkl']) if (it[f]) setze(zerlege(it[f]), it.id);
});
