import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EINSTIEG, neuerTest, antwort, schaetzung, naechsteFrage, stand, ergebnis, uebernehmen, testbar, testSchwierigkeit } from '../src/einstufung.js';
import { EINSTUFUNG } from '../src/data/einstufung.js';
import { FIELDS } from '../src/data/curriculum.js';
import { BASIS_ITEMS } from '../src/data/basis.js';
import { modellAus } from '../src/lernmodell.js';

// reproduzierbarer Zufall
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

// Bestand wie auf dem Server: zu jeder ausgewählten ID eine Auswahlfrage
const ITEMS = FIELDS.flatMap((f) =>
  Object.keys(EINSTUFUNG[f.id]).map((id, i) => ({ id: 'x.momo.' + id, type: 'mc', lf: f.id, topic: f.topics[i % 5], q: 'F', a: 'A', options: ['A', 'B', 'C', 'D'] }))
);

function durchlauf(kann, { items = ITEMS, seed = 3, modell = modellAus({}) } = {}) {
  const rnd = rng(seed);
  let t = neuerTest(modell);
  const fragen = [];
  while (!stand(t).fertig) {
    const f = naechsteFrage(items, t, { rnd });
    if (!f) break;
    fragen.push(f);
    t = antwort(t, f, kann(f));
  }
  return { t, fragen, werte: Object.fromEntries(ergebnis(t).map((e) => [e.id, e])) };
}

test('Auswahl: jedes Lernfeld hat genug Fragen auf allen Stufen, Grundbestand stimmt', () => {
  for (const f of FIELDS) {
    const stufen = Object.values(EINSTUFUNG[f.id]);
    assert.ok(stufen.length >= 20, `${f.id}: ${stufen.length}`);
    for (const s of [1, 2, 3, 4]) assert.ok(stufen.filter((x) => x === s).length >= 2, `${f.id} Stufe ${s}`);
    for (const id of Object.keys(EINSTUFUNG[f.id]).filter((x) => /^m\d+$/.test(x))) {
      const it = BASIS_ITEMS.find((x) => x.id === id);
      assert.ok(it && it.lf === f.id && testbar(it), `${id} in ${f.id}`);
    }
  }
});

test('Keine Karten mit zufälligen Antworten, keine Aufgaben mit Ausgangslage', () => {
  const { fragen } = durchlauf(() => true, { items: BASIS_ITEMS });
  assert.ok(fragen.length > 0);
  assert.ok(fragen.every((f) => f.type === 'mc' && !f.form));
  assert.ok(!testbar({ type: 'card', a: 'x' }));
  assert.ok(!testbar({ type: 'mc', kontext: 'Lage', options: ['1', '2', '3', '4'] }));
});

test('Ergebnis nutzt die Skala: alles richtig hoch, alles falsch niedrig', () => {
  const gut = durchlauf(() => true).werte;
  const schlecht = durchlauf(() => false).werte;
  for (const f of FIELDS) {
    assert.ok(gut[f.id].niveau > 0.8, `${f.id}: ${gut[f.id].niveau}`);
    assert.ok(schlecht[f.id].niveau < 0.12, `${f.id}: ${schlecht[f.id].niveau}`);
  }
});

test('Starke und schwache Lernfelder werden getrennt', () => {
  const { werte } = durchlauf((f) => ['lf1', 'lf5', 'lf8'].includes(f.lf));
  const stark = Math.min(werte.lf1.niveau, werte.lf5.niveau, werte.lf8.niveau);
  const schwach = Math.max(...FIELDS.filter((f) => !['lf1', 'lf5', 'lf8'].includes(f.id)).map((f) => werte[f.id].niveau));
  assert.ok(stark > schwach + 0.1, `${stark} / ${schwach}`);
});

test('Fragen werden schwerer, wenn man viel weiß, und verteilen sich auf alle Lernfelder', () => {
  const schnitt = (l) => l.reduce((s, f) => s + testSchwierigkeit(f), 0) / l.length;
  const { fragen } = durchlauf(() => true);
  assert.ok(schnitt(fragen.slice(-8)) > schnitt(fragen.slice(0, 8)) + 100);
  assert.ok(schnitt(fragen) > schnitt(durchlauf(() => false).fragen) + 150);
  assert.equal(new Set(fragen.map((f) => f.id)).size, fragen.length);
  assert.equal(new Set(fragen.map((f) => f.lf)).size, FIELDS.length);
  assert.ok(fragen.length >= EINSTIEG.min && fragen.length <= EINSTIEG.max);
});

test('Eine Antwort verändert auch andere Lernfelder, aber weniger', () => {
  const it = ITEMS.find((x) => x.lf === 'lf2');
  const s = schaetzung(antwort(neuerTest(modellAus({})), it, false));
  assert.ok(s.lf2.theta < s.lf9.theta && s.lf9.theta < 1000);
  assert.ok(s.lf2.sd < s.lf9.sd);
});

test('Mehr Fragen machen die Schätzung genauer, kürzlich Beantwortetes wird gemieden', () => {
  const { t } = durchlauf((f) => testSchwierigkeit(f) <= 1100);
  const breite = (x) => ergebnis(x).reduce((s, e) => s + e.bis - e.von, 0);
  let mehr = t;
  const rnd = rng(5);
  const vorher = t.antworten.length;
  while (!stand(mehr, vorher + EINSTIEG.mehr).fertig) {
    const f = naechsteFrage(ITEMS, mehr, { rnd });
    mehr = antwort(mehr, f, testSchwierigkeit(f) <= 1100);
  }
  assert.equal(mehr.antworten.length, vorher + EINSTIEG.mehr);
  assert.ok(breite(mehr) < breite(t));
  const meiden = new Set(ITEMS.filter((_, i) => i % 2).map((x) => x.id));
  for (let i = 0; i < 10; i++) assert.ok(!meiden.has(naechsteFrage(ITEMS, neuerTest(modellAus({})), { meiden, rnd: rng(i) }).id));
});

test('Übernehmen: Themen wandern mit, alter Rest verschwindet, ohne Antworten bleibt alles', () => {
  const m = modellAus({ modell: { theta: { lf2: 1000, 'lf2|Schutzmaßnahmen': 1050 }, n: { lf2: 4 }, sigma: { lf2: 90 } } });
  const { t } = durchlauf(() => true, { modell: m });
  const neu = uebernehmen(m, t);
  assert.ok(neu.theta.lf2 > 1200);
  assert.equal(neu.theta['lf2|Schutzmaßnahmen'] - neu.theta.lf2, 50);
  assert.equal(neu.n.lf2, 8);
  assert.equal(neu.sigma, undefined);
  assert.deepEqual(uebernehmen(m, neuerTest(m)).theta, m.theta);
});
