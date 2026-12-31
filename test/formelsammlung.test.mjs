import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { FORMELSAMMLUNG, FS_GRUPPEN, seiteZu, eigeneSeite, sucheFormeln } from '../src/data/formelsammlung.js';
import { FORMEL_GRAFIKEN } from '../src/data/formel-grafiken.js';
import { FORMULAS } from '../src/data/formulas.js';
import { RECHENWEGE, seitenKey } from '../src/data/rechenwege.js';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { formelZeilen, zeichenListe } from '../src/formel.js';
import { safeSvg } from '../src/importformat.js';
import { eintragZuWeg, seiteVonEintrag } from '../src/formelverweis.js';

test('Einträge: eindeutig, bekannte Gruppe, gültige Verweise', () => {
  const gruppen = new Set(FS_GRUPPEN.map((g) => g.id));
  const lex = new Set(NACHSCHLAGEWERK.map((e) => e.id));
  const fk = new Set(FORMULAS.map((x) => x.key));
  const rw = new Set(RECHENWEGE.map((x) => x.key));
  assert.equal(new Set(FORMELSAMMLUNG.map((e) => e.key)).size, FORMELSAMMLUNG.length);
  for (const e of FORMELSAMMLUNG) {
    assert.ok(e.name && e.f && gruppen.has(e.gruppe), e.key);
    if (e.lex) assert.ok(lex.has(e.lex), `${e.key} → ${e.lex}`);
    for (const k of e.fk || []) assert.ok(fk.has(k), k);
    for (const k of e.rw || []) assert.ok(rw.has(k), k);
    if (e.tabelle) for (const z of e.tabelle.zeilen) assert.equal(z.length, e.tabelle.kopf.length, e.key);
  }
});

test('Jede Übungsformel und jeder Rechenweg steht genau einmal in der Formelsammlung', () => {
  const alle = FORMELSAMMLUNG.flatMap((e) => e.seitenKeys);
  assert.equal(new Set(alle).size, alle.length);
  for (const x of FORMULAS) assert.ok(alle.includes(x.key), x.key);
  for (const r of RECHENWEGE) assert.ok(alle.includes(seitenKey(r)), r.key);
});

test('Formeln und Legenden lassen sich setzen', () => {
  for (const e of FORMELSAMMLUNG) {
    const teile = formelZeilen(e.f).flatMap((z) => z.segmente.filter((s) => s.art !== 'text').flatMap((s) => s.teile));
    for (const tex of [...teile, ...zeichenListe(e.z || '').map((z) => z.tex).filter(Boolean)]) katex.renderToString(tex, { strict: 'ignore' });
  }
});

test('Schaubilder: sauberes SVG, keine Bilddateien, jedes wird benutzt', () => {
  const benutzt = new Set([...FORMELSAMMLUNG.map((e) => e.g), ...NACHSCHLAGEWERK.map((e) => e.grafik)]);
  for (const [k, svg] of Object.entries(FORMEL_GRAFIKEN)) {
    assert.ok(safeSvg(svg), k);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, k);
    assert.ok(benutzt.has(svg), k);
  }
});

test('Seitenzahlen: Vorgabe aus der 7. Auflage, eigene Eingabe geht vor', () => {
  const r = RECHENWEGE.find((x) => x.key === 'spannungsfall');
  assert.equal(seiteZu({}, 'du1'), '134');
  assert.equal(seiteVonEintrag({}, eintragZuWeg(r)), '134');
  assert.equal(seiteZu({ formulaPages: { du1: '99' } }, ['du1', 'rw-spannungsfall']), '99');
  assert.equal(eigeneSeite({}, 'du1'), '');
  assert.equal(seiteZu(undefined, 'dmx'), '');
});

test('Suche findet Namen und Zeichen, auch mit mehreren Wörtern', () => {
  assert.deepEqual(sucheFormeln('spannungsfall dreh').map((e) => e.key).includes('du3'), true);
  assert.ok(sucheFormeln('neutralleiter').some((e) => e.key === 'neutralleiter'));
  assert.equal(sucheFormeln('gibtsnicht').length, 0);
});
