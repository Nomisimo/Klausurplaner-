import test from 'node:test';
import assert from 'node:assert/strict';
import { spielstandMischen, einstellungenMischen } from '../src/einstellungen-mischen.js';

const alt = { xp: 5000, streak: 12, lastStreakDate: '2026-12-20', combo: 4, bestCombo: 15, unlockedMilestones: { 'serie-7': '2026-12-15' }, pathProgress: { a: '2026-12-01' }, xpTage: { '2026-12-19': 60, '2026-12-20': 80 } };

test('Spielstand: neuer Server mit frischem Stand bekommt XP und Flamme vom alten', () => {
  const neu = { xp: 30, streak: 0, lastStreakDate: null, combo: 1, bestCombo: 2, unlockedMilestones: {}, pathProgress: {}, xpTage: { '2026-12-21': 30 } };
  const g = spielstandMischen(neu, alt);
  assert.equal(g.xp, 5030);
  assert.deepEqual([g.streak, g.lastStreakDate], [12, '2026-12-20']);
  assert.equal(g.bestCombo, 15);
  assert.deepEqual(g.unlockedMilestones, { 'serie-7': '2026-12-15' });
  assert.equal(g.xpTage['2026-12-21'], 30);
  // nochmal mischen ändert nichts
  assert.deepEqual(spielstandMischen(g, alt), g);
});

test('Spielstand: Serie auf dem neuen Server schließt an die alte an', () => {
  const neu = { xp: 60, streak: 1, lastStreakDate: '2026-12-21', xpTage: { '2026-12-21': 60 } };
  const g = spielstandMischen(neu, alt);
  assert.deepEqual([g.streak, g.lastStreakDate], [13, '2026-12-21']);
  assert.equal(g.xp, 5060);
  assert.deepEqual([spielstandMischen(g, alt).streak, spielstandMischen(g, alt).xp], [13, 5060]);
  // Lücke dazwischen: nur die neuere Serie zählt
  const g2 = spielstandMischen({ streak: 1, lastStreakDate: '2026-12-23', xpTage: {} }, alt);
  assert.equal(g2.streak, 1);
});

test('Einstellungen: Gesetztes bleibt, Fehlendes und Objekte werden ergänzt', () => {
  const z = { haftung: true, minuten: 20, rechenwege: { r1: { sicher: 1 } } };
  const q = { minuten: 45, examDay: '2027-05-01', rechenwege: { r1: { sicher: 0 }, r2: { sicher: 3 } }, gamification: alt };
  const s = einstellungenMischen(z, q);
  assert.equal(s.minuten, 20);
  assert.equal(s.examDay, '2027-05-01');
  assert.deepEqual(s.rechenwege, { r1: { sicher: 1 }, r2: { sicher: 3 } });
  assert.equal(s.gamification.xp, 5000);
  assert.deepEqual(einstellungenMischen({}, {}), {});
});
