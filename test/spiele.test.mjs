import test from 'node:test';
import assert from 'node:assert/strict';
import { WOERTER, TABU, TABU_ART, SPIELE, SPROSSEN, wortFuer, hinweise, bewerteWort, zufallAus, spielXp, gutschreiben, fehlerMerken, turnierPreis, koSiege, restzeit, liveAnzahlen, mitPlatz, rueckfall, farbeVon } from '../src/spiele.js';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { tagesaufgaben, festhalten } from '../src/tagesplan.js';
import { istAn, schalten } from '../src/mitteilungen.js';
import { gemeinsam } from '../src/data/faecher.js';
import { setzeBeruf } from '../src/data/curriculum.js';
import { TIPPS } from '../src/data/fachwort-tipps.js';
import { ziehe } from '../src/dynamisch.js';

const heute = new Date(2026, 11, 30, 12);

test('Fachwörter: nur aus dem Lexikon, 5 bis 9 Buchstaben, für alle dasselbe', () => {
  assert.ok(WOERTER.length > 120);
  const lexikon = new Set(NACHSCHLAGEWERK.flatMap((e) => [e.titel, ...(e.stichworte || [])]).map((w) => w.toUpperCase()));
  for (const w of WOERTER) assert.ok(/^[A-ZÄÖÜ]{5,9}$/.test(w.wort) && lexikon.has(w.wort) && w.satz && !w.tipp.toUpperCase().includes(w.wort), w.wort);
  assert.equal(wortFuer('tag:2026-12-30').wort, wortFuer('tag:2026-12-30').wort);
  const tage = new Set(Array.from({ length: 60 }, (_, i) => wortFuer('tag:' + i).wort));
  assert.ok(tage.size > 40, 'die Wörter wechseln');
});

test('Spiele zwischen Berufen: gleiches Wort in jedem Beruf, nur aus gemeinsamer Technik, mit Hinweis je Spiel', () => {
  const woerter = () => Array.from({ length: 40 }, (_, i) => wortFuer('s' + i, true));
  const vt = woerter();
  setzeBeruf('but');
  assert.deepEqual(woerter(), vt);
  setzeBeruf('vt');
  assert.deepEqual([...new Set(vt.map((w) => w.fachId))].sort(), ['licht', 'medien', 'netzwerk', 'ton']);
  assert.ok(new Set(vt.map((w) => w.wort)).size > 25, 'die Wörter wechseln');
  assert.ok(TABU.filter(gemeinsam).length > 20);
  for (const s of SPIELE) assert.ok(s.gemischt || s.id === 'tabu', s.id);
});

test('Fachwort: doppelte Buchstaben zählen nur so oft, wie sie vorkommen', () => {
  assert.deepEqual(bewerteWort('PEGEL', 'PEGEL'), Array(5).fill('da'));
  assert.deepEqual(bewerteWort('EEEEE', 'PEGEL'), ['nein', 'da', 'nein', 'da', 'nein']);
  assert.deepEqual(bewerteWort('LEGEP', 'PEGEL'), ['wo', 'da', 'da', 'da', 'wo']);
  assert.deepEqual(bewerteWort('ALLES', 'KABEL'), ['wo', 'wo', 'nein', 'da', 'nein']);
});

test('Tabu: jeder Begriff steht in seinem Lexikon-Eintrag und hat eine Erklärart', () => {
  assert.ok(TABU.length > 100, String(TABU.length));
  assert.equal(new Set(TABU.map((k) => k.begriff)).size, TABU.length, 'kein Begriff doppelt');
  const lexikon = new Map(NACHSCHLAGEWERK.map((e) => [e.id, JSON.stringify(e).toLowerCase()]));
  for (const k of TABU) {
    const b = k.begriff.toLowerCase();
    assert.ok(lexikon.get(k.eintrag)?.includes(b), k.id);
    assert.ok(k.fach && TABU_ART[k.art], k.id);
    if (k.art === 'pantomime') assert.equal(k.verboten.length, 0, k.id);
    else assert.ok(k.verboten.length >= 3 && k.verboten.length <= 4, k.id);
    for (const v of k.verboten) assert.ok(!b.includes(v.toLowerCase()) && !v.toLowerCase().includes(b), `${k.id}: ${v}`);
  }
  for (const art of Object.keys(TABU_ART)) assert.ok(TABU.filter((k) => gemeinsam(k) && k.art === art).length > 10, art);
});

test('Gleiche Startzahl, gleiche Werte in der Rechenaufgabe', () => {
  const it = { variablen: { F: { min: 1, max: 100, schritt: 1 }, a: { werte: [1, 2, 3] } } };
  assert.deepEqual(ziehe(it, zufallAus(42)), ziehe(it, zufallAus(42)));
  assert.notDeepEqual([1, 2, 3, 4].map((s) => ziehe(it, zufallAus(s)).F), Array(4).fill(ziehe(it, zufallAus(1)).F));
});

test('Punkte aus Spielen zählen für Tag und Serie, Lernstand bleibt', () => {
  assert.equal(spielXp('challenge', { richtig: 5 }), 50);
  assert.equal(spielXp('rennen', { richtig: 40 }), 50);
  assert.equal(spielXp('blitzduell', { richtig: 3 }), 15);
  assert.equal(spielXp('fachwort', { richtig: 1 }), 0);
  const s = { gamification: { xp: 100, streak: 2, lastStreakDate: '2026-12-29', xpTage: { '2026-12-30': 10 } } };
  const p = gutschreiben(s, {}, 50, heute);
  assert.deepEqual(Object.keys(p), ['gamification']);
  assert.equal(p.gamification.xp, 150);
  assert.equal(p.gamification.xpTage['2026-12-30'], 60);
  assert.equal(p.gamification.streak, 3);
  assert.deepEqual(gutschreiben(s, {}, 0, heute), {});
});

test('Fehler aus Spielen kommen in die nächste neue Tagesrunde, höchstens fünf, und nur einmal', () => {
  const items = Array.from({ length: 60 }, (_, i) => ({ id: 'a' + i, lf: 'lf1', topic: 'T', type: 'mc', q: 'q' + i, a: 'a', options: ['a', 'b', 'c'] }));
  const ids = ['a50', 'a51', 'a52', 'a53', 'a54', 'a55', 'a56', 'weg'];
  let settings = { minuten: 1, ...fehlerMerken({}, [...ids, 'a50']) };
  assert.deepEqual(settings.spielfehler, ids);
  assert.deepEqual(fehlerMerken(settings, ['a50']), {});
  const data = { settings, state: {}, days: {}, lessons: {} };
  const t = tagesaufgaben(items, data, { examDay: '2027-05-11' }, heute, () => 0.5);
  const vorn = t.round.slice(0, 5).map((x) => x.id);
  assert.ok(vorn.every((id) => ids.includes(id)));
  assert.equal(new Set(t.round.map((x) => x.id)).size, t.round.length, 'nichts doppelt');
  const patch = festhalten(settings, t.round, heute);
  assert.ok(!patch.spielfehler.some((id) => vorn.includes(id)));
  settings = { ...settings, ...patch };
  assert.equal(festhalten(settings, t.round, heute), null);
});

test('Gewonnenes Turnier: ein Abzeichen und eine Truhe, nur einmal', () => {
  for (const antje of [true, false]) {
    let s = { antje, gamification: { xp: 0, xpTage: {} } };
    const p = turnierPreis(s, {}, 't1', { heute });
    s = { ...s, ...p.patch };
    assert.ok(s.gamification.xp >= 30);
    assert.deepEqual(s.gamification.xpTage, {}, 'zählt nicht fürs Scoreboard');
    assert.equal(koSiege(s), 1);
    assert.equal(turnierPreis(s, {}, 't1', { heute }), null);
  }
});

test('Mitteilungen, die ohne Zutun aus sind', () => {
  const e = { id: 'freunde-gelernt', vorgabeAus: true };
  assert.equal(istAn({}, e), false);
  const s = schalten({}, e.id, true, true);
  assert.deepEqual(s.mitteilungen.an, ['freunde-gelernt']);
  assert.equal(istAn(s, e), true);
  assert.equal(istAn(schalten(s, e.id, false, true), e), false);
  assert.equal(istAn({}, { id: 'spiel-dran' }), true);
  assert.equal(istAn(schalten({}, 'spiel-dran', false), { id: 'spiel-dran' }), false);
});

test('Restzeit und Spieleliste', () => {
  assert.equal(restzeit('2026-01-01T12:00:00Z', Date.parse('2026-01-01T11:30:00Z')), 'noch 30 Min.');
  assert.equal(restzeit('2026-01-02T12:00:00Z', Date.parse('2026-01-01T12:00:00Z')), 'noch 24 Std.');
  assert.equal(restzeit('2026-01-04T12:00:00Z', Date.parse('2026-01-01T12:00:00Z')), 'noch 3 Tage');
  assert.equal(SPIELE.length, 9);
  assert.equal(SPROSSEN.length, 12);
});

test('Live-Quiz: nur so viele Fragen wählbar, wie es gibt', () => {
  const g = { min: 5, max: 50 };
  assert.deepEqual(liveAnzahlen(g, 265), [5, 10, 15, 20, 30, 40, 50]);
  assert.deepEqual(liveAnzahlen(g, 24), [5, 10, 15, 20, 24]);
  assert.deepEqual(liveAnzahlen(g, 20), [5, 10, 15, 20]);
  assert.deepEqual(liveAnzahlen(g, 7), [5, 7]);
  assert.deepEqual(liveAnzahlen(g, 4), []);
});

test('Siegertreppchen: gleich viele Punkte, gleicher Platz', () => {
  const plaetze = (...p) => mitPlatz(p.map((punkte) => ({ punkte }))).map((x) => x.platz);
  assert.deepEqual(plaetze(900, 500, 100), [1, 2, 3]);
  assert.deepEqual(plaetze(900, 900, 100, 100), [1, 1, 3, 3]);
  assert.deepEqual(plaetze(900, 500, 500), [1, 2, 2]);
});

test('Karriereleiter: Rückfall auf die letzte sichere Sprosse', () => {
  assert.deepEqual([0, 3, 4, 7, 8, 11].map(rueckfall), [0, 0, 4, 4, 8, 8]);
});

test('Spielfarben: jedes Spiel hat eine eigene, weiße Schrift bleibt lesbar', () => {
  const hell = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((n, c, i) => n + c * [0.2126, 0.7152, 0.0722][i], 0);
  assert.equal(new Set(SPIELE.map((s) => s.farbe)).size, SPIELE.length);
  for (const f of [...SPIELE.map((s) => s.farbe), farbeVon('challenge')]) assert.ok(1.05 / (hell(f) + 0.05) >= 3, f);
});

test('Fachwort: Überschriften aus dem Lexikon sind kein Tipp', () => {
  for (const w of WOERTER) assert.ok(w.satz && !w.satz.startsWith('#'), w.wort);
});

test('Fachwort: jedes Wort hat zwei eigene Hinweise, die es nicht verraten', () => {
  const glatt = (s) => s.toUpperCase().replace(/Ä/g, 'A').replace(/Ö/g, 'O').replace(/Ü/g, 'U');
  for (const w of WOERTER) {
    assert.ok(w.tipp && w.tipp2 && w.tipp !== w.tipp2, w.wort);
    for (const t of [w.tipp, w.tipp2]) assert.ok(t.length <= 95 && !glatt(t).includes(glatt(w.wort)), `${w.wort}: ${t}`);
  }
  const da = new Set(WOERTER.map((w) => w.wort));
  assert.deepEqual(Object.keys(TIPPS).filter((w) => !da.has(w)), [], 'Hinweise ohne Wort');
  const alle = WOERTER.flatMap((w) => [w.tipp, w.tipp2]);
  assert.equal(new Set(alle).size, alle.length);
});

test('Fachwort: weitere Hinweise kommen nach 2 und 4 Fehlversuchen', () => {
  const w = WOERTER.find((x) => x.wort === 'LUMEN');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((n) => hinweise(w, n).saetze.length), [1, 1, 2, 2, 2, 2]);
  assert.deepEqual([3, 4].map((n) => hinweise(w, n).anfang), ['', 'L']);
});
