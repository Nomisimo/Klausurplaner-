import test from 'node:test';
import assert from 'node:assert/strict';
import { truheOeffnen, geoeffnet, alleTruhen, belohnungText, TRUHE_XP } from '../src/truhen.js';
import { pfadAbschnitte } from '../src/pfad.js';
import { einstellungenMischen } from '../src/einstellungen-mischen.js';

const heute = new Date(2026, 11, 22, 12);
const items = [1, 2, 3].map((i) => ({ id: 'a' + i, lf: 'lf1', topic: 'Eigenes Thema', type: 'card', q: 'q', a: 'a', calc: true }));
const settings = { modell: { lf1: 1200 }, gamification: { xp: 100, xpTage: { '2026-12-22': 10 }, pathProgress: { 'g:lf1:Eigenes Thema': '2026-12-20', 'p:lf1': '2026-12-21' } } };
const truheVon = (s) => pfadAbschnitte(items, { state: {}, settings: s, days: {} }, { progress: s.gamification.pathProgress })[0].knoten.find((k) => k.art === 'truhe');

test('Öffnen schreibt XP einmal gut und merkt sich den Inhalt', () => {
  const { patch, eintrag } = truheOeffnen(truheVon(settings), settings, {}, heute);
  const s = { ...settings, ...patch };
  assert.equal(s.gamification.xp, 100 + TRUHE_XP);
  assert.deepEqual(geoeffnet(s, 't:lf1'), eintrag);
  assert.equal(eintrag.am, '2026-12-22');
  assert.equal(truheVon(s).zustand, 'fertig');
  // auch mit einem veralteten Knoten gibt es nichts doppelt
  assert.equal(truheOeffnen(truheVon(settings), s, {}, heute), null);
});

test('Belohnung ändert weder Lernmodell noch Tagesziel', () => {
  const { patch } = truheOeffnen(truheVon(settings), settings, {}, heute);
  assert.deepEqual(Object.keys(patch).sort(), ['gamification', 'truhen']);
  assert.deepEqual(patch.gamification.xpTage, settings.gamification.xpTage);
});

test('Verschlossene Truhe bleibt zu', () => {
  const s = { gamification: { xp: 0, pathProgress: { 'p:lf1': '2026-12-21' } } };
  assert.equal(truheVon(s).zustand, 'zu');
  assert.equal(truheOeffnen(truheVon(s), s, {}, heute), null);
});

test('Früher geöffnete Truhen zählen mit 50 XP, die Sammlung zeigt den Fortschritt', () => {
  const s = { gamification: { pathProgress: { 't:lf1': '2026-12-01' } } };
  assert.deepEqual(geoeffnet(s, 't:lf1'), { am: '2026-12-01', inhalt: [{ art: 'xp', menge: 50 }] });
  const [t] = alleTruhen(pfadAbschnitte(items, { state: {}, settings: {}, days: {} }, { progress: { 'p:lf1': 1 } }), {});
  assert.deepEqual([t.eintrag, t.geschafft, t.gesamt], [null, 1, 2]);
});

test('Umzug führt Truhen einzeln zusammen, unbekannte Belohnungen bleiben lesbar', () => {
  const s = einstellungenMischen({ truhen: { 't:lf1': { am: 'a' } } }, { truhen: { 't:lf2': { am: 'b' } } });
  assert.deepEqual(Object.keys(s.truhen).sort(), ['t:lf1', 't:lf2']);
  assert.equal(belohnungText({ art: 'neu', titel: 'Karte' }).titel, 'Karte');
});
