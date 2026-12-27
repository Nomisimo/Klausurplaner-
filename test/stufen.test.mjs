import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VORSTUFEN } from '../src/data/gruppen.js';
import { wartetIn, geloest } from '../src/stufen.js';
import { planeRunde, naechsterBlock } from '../src/auswahl.js';
import { knotenRunde } from '../src/pfad.js';
import { review, Rating } from '../src/srs.js';

const EXAM = '2027-05-11';
const jetzt = new Date(2027, 0, 5, 18);
const auf = (id, type = 'mc', niveau = 1) => ({ id: 'x.momo.' + id, type, niveau, lf: 'lf1', topic: 'Leitungen und Steckverbinder', q: id, a: 'a', options: ['a', 'b', 'c'] });
const schwer = auf('mw-ls05-001', 'open', 2);
const leicht = auf('mw-ls05-001-b', 'beschriften');
const items = [schwer, leicht, auf('fuell-1'), auf('fuell-2')];
const mit = (...paare) => ({ days: {}, settings: {}, state: Object.fromEntries(paare.map(([it, r]) => [it.id, review(null, r, EXAM, {}, jetzt)])) });
const auswahlen = {
  Tagesrunde: (d) => planeRunde(items, d, { newPerDay: 20, examDay: EXAM }, jetzt).round,
  'Einfach lernen': (d) => naechsterBlock(items, d, { groesse: 8 }, jetzt),
  Lernpfad: (d) => knotenRunde({ art: 'grundlagen', items }, d),
};

test('Vorstufen: keine Kreise, keine Aufgabe ist ihre eigene Vorstufe', () => {
  for (const start of Object.keys(VORSTUFEN)) {
    const weg = new Set();
    for (let id = start; id; id = VORSTUFEN[id]) {
      assert.ok(!weg.has(id), id);
      weg.add(id);
    }
  }
});

for (const [name, runde] of Object.entries(auswahlen)) {
  test(`${name}: die schwere Aufgabe wartet auf die gelöste leichte`, () => {
    for (let i = 0; i < 20; i++) {
      const neu = runde(mit());
      assert.ok(neu.includes(leicht) && !neu.includes(schwer));
      assert.ok(!runde(mit([leicht, Rating.Again])).includes(schwer)); // falsch reicht nicht
      assert.ok(runde(mit([leicht, Rating.Good])).includes(schwer));
    }
  });
}

test('Schon bekannte schwere Aufgaben kommen weiter, auch ohne die leichte', () => {
  const d = mit([schwer, Rating.Again]);
  const morgen = new Date(jetzt.getTime() + 3 * 86400000);
  assert.ok(planeRunde(items, d, { newPerDay: 20, examDay: EXAM }, morgen).round.includes(schwer));
});

test('Einmal richtig genügt, auch wenn es später wieder falsch war', () => {
  assert.ok(!geloest(undefined));
  assert.ok(geloest({ fsrs: {}, lastRating: 1, zeiten: [12] }));
  assert.ok(!geloest({ fsrs: {}, lastRating: 1 }));
});

test('Gruppen: schwere warten auf eine leichtere, fehlt sie, wartet nichts', () => {
  const l = auf('ax-lf1-o06');
  const l2 = auf('ax-lf1-o08');
  const s = auf('b1-licht-006', 'open', 3);
  assert.ok(wartetIn([l, l2, s], {})(s));
  assert.ok(!wartetIn([l, l2, s], {})(l));
  assert.ok(!wartetIn([l, l2, s], mit([l2, Rating.Good]).state)(s));
  assert.ok(!wartetIn([s], {})(s));
  assert.ok(!wartetIn([schwer], {})(schwer));
});

test('Vom Server hoch eingestufte Vorstufe hält sich nicht mit der schweren gegenseitig auf', () => {
  const l = { ...leicht, schwierigkeit: 1300 };
  const w = wartetIn([schwer, l], {});
  assert.ok(!w(l) && w(schwer));
});
