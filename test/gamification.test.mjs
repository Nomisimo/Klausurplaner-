import test from 'node:test';
import assert from 'node:assert/strict';
import { leer, spielstand, wertung, multiplikator, antwort, serieAktualisieren, aktuelleSerie, neueMeilensteine, level, TAGES_XP } from '../src/gamification.js';
import { pruefeMoodle } from '../src/inhalte.js';
import fs from 'node:fs';

const d = (s) => new Date(s + 'T12:00:00');

test('Wertung: Punkte gehen vor, sonst Bewertung', () => {
  assert.equal(wertung(3), 'richtig');
  assert.equal(wertung(4), 'richtig');
  assert.equal(wertung(2), 'teilweise');
  assert.equal(wertung(1), 'falsch');
  assert.equal(wertung(1, 7), 'richtig');
  assert.equal(wertung(3, 5), 'teilweise');
  assert.equal(wertung(3, 4), 'falsch');
});

test('Combo steigt, Multiplikator wächst, falsch setzt auf 0, teilweise hält', () => {
  let g = leer();
  const heute = d('2027-01-10');
  const xs = [];
  for (let i = 0; i < 5; i++) {
    const r = antwort(g, { rating: 3, heute });
    g = r.g;
    xs.push(r.xp);
  }
  assert.deepEqual(xs, [10, 10, 15, 15, 20]);
  assert.equal(g.combo, 5);
  const t = antwort(g, { rating: 2, heute });
  assert.equal(t.g.combo, 5);
  assert.equal(t.xp, 5);
  const f = antwort(t.g, { rating: 1, heute });
  assert.equal(f.g.combo, 0);
  assert.equal(f.xp, 0);
  assert.equal(f.comboVerloren, 5);
  assert.equal(f.g.bestCombo, 5);
  assert.equal(multiplikator(10), 3);
});

test('Serie: einmal am Tag ab 50 XP oder fertiger Tagesrunde, Lücke setzt auf 1', () => {
  let g = { ...leer(), streak: 4, lastStreakDate: '2027-01-09' };
  let r = serieAktualisieren(g, { heute: d('2027-01-10') });
  assert.equal(r.neu, false);
  r = serieAktualisieren(g, { heute: d('2027-01-10'), rundeFertig: true });
  assert.equal(r.g.streak, 5);
  assert.equal(serieAktualisieren(r.g, { heute: d('2027-01-10'), rundeFertig: true }).neu, false);
  g = { ...leer(), streak: 4, lastStreakDate: '2027-01-07', xpTage: { '2027-01-10': TAGES_XP } };
  assert.equal(serieAktualisieren(g, { heute: d('2027-01-10') }).g.streak, 1);
  assert.equal(aktuelleSerie({ streak: 4, lastStreakDate: '2027-01-07' }, d('2027-01-10')), 0);
  // XP über Antworten lösen die Serie aus
  let h = leer();
  for (let i = 0; i < 4; i++) h = antwort(h, { rating: 3, heute: d('2027-01-10') }).g;
  assert.equal(h.streak, 1);
});

test('Startstand aus bisherigen Lerntagen', () => {
  const days = { '2027-01-08': { n: 5, ok: 3 }, '2027-01-09': { n: 2, ok: 2 }, '2027-01-10': { n: 1, ok: 0 } };
  const g = spielstand({}, days, d('2027-01-10'));
  assert.equal(g.streak, 2);
  assert.equal(g.lastStreakDate, '2027-01-09');
  assert.equal(g.xp, 30 + 6 + 20 + 3);
  assert.equal(spielstand({ gamification: { xp: 7 } }, days).xp, 7);
});

test('Meilensteine: Reife 50/80 % je Lernfeld, Serie, Combo, nur einmal', () => {
  const g = { ...leer(), streak: 7, lastStreakDate: '2027-01-10', bestCombo: 12, xp: 100 };
  const r = neueMeilensteine(g, { reife: { lf1: 0.82, lf2: 0.3 }, labels: { lf1: 'LF 1' }, heute: d('2027-01-10') });
  const ids = r.neu.map((m) => m.id).sort();
  assert.deepEqual(ids, ['combo-10', 'reife-lf1-50', 'reife-lf1-80', 'serie-3', 'serie-7']);
  assert.equal(r.g.xp, 100 + 5 * 25);
  assert.equal(neueMeilensteine(r.g, { reife: { lf1: 0.82 }, heute: d('2027-01-10') }).neu.length, 0);
});

test('Level steigen mit XP', () => {
  assert.equal(level(0).level, 1);
  assert.equal(level(100).level, 2);
  assert.equal(level(299).level, 2);
  assert.equal(level(300).level, 3);
  assert.ok(level(150).anteil > 0.2 && level(150).anteil < 0.3);
});

test('moodle-links.json aus den Projektdateien wird angenommen', { skip: !fs.existsSync('/mnt/project-files/moodle-archiv/moodle-links.json') }, () => {
  const x = pruefeMoodle(JSON.parse(fs.readFileSync('/mnt/project-files/moodle-archiv/moodle-links.json', 'utf8')));
  const n = Object.values(x.faecher).reduce((a, l) => a + l.length, 0);
  assert.ok(n >= 40);
});
