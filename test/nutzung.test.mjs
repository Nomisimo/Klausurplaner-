import test from 'node:test';
import assert from 'node:assert/strict';
import { lernSekunden, zeitText, anteile, quote, wannText, rolleText, geraetInfo, nutzerListe } from '../src/nutzung.js';
import { eintragen } from '../src/arbeitsblatt.js';
import { localDay } from '../src/srs.js';

test('Lernzeit je Aufgabe ist gedeckelt und nie negativ', () => {
  assert.deepEqual([lernSekunden(0, 12_400), lernSekunden(0, 9e6), lernSekunden(5000, 0)], [12, 600, 0]);
});

test('Zeit in Worten', () => {
  assert.deepEqual([0, 20, 90, 3600, 5400, 3599, 45000].map(zeitText), ['0 Min.', 'unter 1 Min.', '2 Min.', '1 Std.', '1 Std. 30 Min.', '1 Std.', '13 Std.']);
});

test('Anteile ergeben zusammen 100 %', () => {
  const a = anteile({ n: 2, ok: 1, passe: 1 });
  assert.equal(a.richtig.p + a.falsch.p + a.passe.p, 100);
  assert.deepEqual([a.richtig.n, a.falsch.n, a.passe.n], [1, 1, 1]);
  assert.equal(anteile({}), null);
  assert.deepEqual([quote({ n: 4, ok: 3 }), quote({})], ['75 %', '–']);
});

test('Tag in Worten, Rolle und Gerät', () => {
  const h = new Date(2026, 11, 30, 9);
  assert.deepEqual([wannText('2026-12-30', h), wannText('2026-12-29', h), wannText(null, h)], ['heute', 'gestern', 'noch nie']);
  assert.match(wannText('2025-03-01', h), /2025/);
  assert.deepEqual([{ rolle: 'lernen', super: true }, { rolle: 'admin' }, { rolle: 'admin', super: true }].map(rolleText), ['Lernkonto', 'Admin', 'Super-Admin']);
  assert.deepEqual([geraetInfo({ art: 'pc', app: '0.20.0' }), geraetInfo({})], ['PC-App Version 0.20.0', '']);
});

test('Nutzerliste: suchen und sortieren', () => {
  const l = [{ name: 'Lea', zuletztGelernt: null, monat: { n: 9 } }, { name: 'Ali', zuletztGelernt: '2026-12-30', monat: { n: 1 } }, { name: 'Bea', zuletztGelernt: null, monat: { n: 0 } }];
  const namen = (o) => nutzerListe(l, o).map((x) => x.name);
  assert.deepEqual([namen(), namen({ sortierung: 'aufgaben' }), namen({ suche: ' EA', sortierung: 'name' })], [['Ali', 'Bea', 'Lea'], ['Lea', 'Ali', 'Bea'], ['Bea', 'Lea']]);
});

test('Arbeitsblatt eintragen behält Lernzeit und „Weiß ich nicht“ des Tages', () => {
  const data = { settings: {}, state: {}, days: { [localDay()]: { n: 1, ok: 1, passe: 2, sek: 80 } } };
  const store = { data, put: (l, id, w) => (data[l][id] = w), putSettings: (s) => Object.assign(data.settings, s) };
  eintragen(store, '2030-01-01', [{ it: { id: 'x', type: 'mc' }, ergebnis: 'richtig' }]);
  assert.deepEqual(data.days[localDay()], { n: 2, ok: 2, passe: 2, sek: 80, fresh: 1 });
});
