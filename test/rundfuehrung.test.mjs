import test from 'node:test';
import assert from 'node:assert/strict';
import { variante, vormerken, offen, erledigt, schritte, kartenPlatz } from '../src/rundfuehrung.js';

const fenster = (breit, touch, extra = {}) => ({ matchMedia: (q) => ({ matches: q.includes('min-width') ? breit : touch }), ...extra });
const ids = (v, lage) => schritte(v, lage).map((s) => s.id);

test('Variante: PC-App und Android-App fest, im Browser nach Breite und Maus', () => {
  assert.equal(variante(fenster(false, false, { ppDesktop: {} })), 'pc');
  assert.equal(variante(fenster(true, true, { ppDesktop: { android: true } })), 'handy');
  assert.equal(variante(fenster(true, false)), 'pc');
  assert.equal(variante(fenster(true, true)), 'handy');
  assert.equal(variante(fenster(false, false)), 'handy');
});

test('Nur neue Nutzer: je einmal am Handy und am PC', () => {
  const bestand = { modell: { einstieg: { zeit: 'x' } } };
  assert.deepEqual(vormerken(bestand), {});
  assert.equal(offen(bestand, 'pc'), false);
  let s = { ...vormerken({}) };
  assert.ok(offen(s, 'handy') && offen(s, 'pc'));
  s = { ...s, ...erledigt(s, 'handy', 'z') };
  assert.equal(offen(s, 'handy'), false);
  assert.equal(offen(s, 'pc'), true);
  assert.deepEqual(erledigt(s, 'pc', 'y'), { rundfuehrung: { handy: 'z', pc: 'y' } });
});

test('Schritte passen zu Gerät, Konto und Antje-Modus', () => {
  assert.ok(ids('pc', {}).includes('tasten') && !ids('handy', {}).includes('tasten'));
  assert.ok(ids('pc', { antje: true }).includes('pfad') && ids('pc', {}).includes('endlos'));
  assert.ok(ids('pc', { server: true }).includes('handy') && !ids('pc', {}).includes('handy'));
  assert.ok(ids('handy', { mitteilungen: 'ok' }).includes('mitteilungen'));
  assert.ok(ids('handy', { mitteilungen: 'ios-home', manuell: true }).includes('home'));
  assert.ok(!ids('handy', { mitteilungen: 'ios-home' }).includes('home')); // steht schon am Ende der Einrichtung
  assert.ok(!ids('handy', { mitteilungen: '' }).some((x) => ['mitteilungen', 'home'].includes(x)));
});

test('Frage nach Einführungen: einmal, von Hand gestartet immer', () => {
  for (const v of ['handy', 'pc']) {
    assert.ok(ids(v, {}).includes('frage'));
    assert.ok(!ids(v, { gefragt: true }).includes('frage'));
    assert.ok(ids(v, { gefragt: true, manuell: true }).includes('frage'));
  }
});

test('Karte bleibt im Fenster und verdeckt das Ziel möglichst nicht', () => {
  const f = { w: 390, h: 844, oben: 47, unten: 34 };
  const k = { w: 366, h: 220 };
  assert.equal(kartenPlatz({ left: 10, top: 100, width: 370, height: 60 }, k, f).top, 174);
  assert.equal(kartenPlatz({ left: 300, top: 760, width: 70, height: 60 }, k, f).top, 526);
  const hoch = kartenPlatz({ left: 4, top: 60, width: 380, height: 780 }, k, f);
  assert.equal(hoch.top, 844 - 220 - 12 - 34);
  // Leiste links am PC: Karte daneben
  assert.equal(kartenPlatz({ left: 4, top: 4, width: 200, height: 790 }, k, { w: 1280, h: 800 }).left, 218);
});
