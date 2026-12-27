import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lueckentext, lueckeRichtig, pruefeLuecken, stufeAus, naechsteStufe } from '../src/luecken.js';
import { stelle } from '../src/varianten.js';
import { tipps, verdecke } from '../src/hilfe.js';
import { wiederEinreihen, sicheresVorziehen, geschafft, geplant, etappen, bilanz } from '../src/runde.js';
import { startSchwierigkeit, schwierigkeit, autoBewertung, formStufe, modellAus, zeitbedarf } from '../src/lernmodell.js';
import { planeRunde } from '../src/auswahl.js';
import { review, grade10ToRating, Rating } from '../src/srs.js';
import { wertung } from '../src/gamification.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const EXAM = '2027-05-11';
const offen = { id: 'o', type: 'open', niveau: 2, lf: 'lf7', topic: 'Kräfte und Hebel', q: 'Was ist ein Handkonterzug?', a: 'Ein Prospektzug, dessen Last durch ein Gegengewicht im Kasten ausgeglichen wird.' };
const leer = () => ({ settings: {}, state: {}, days: {} });
const zug = (n) => Array.from({ length: n }, (_, i) => ({ id: 'a' + i, type: 'mc', lf: 'lf1', topic: 'x' }));

test('Lückentext: Wörter aus der Lösung, nichts aus der Frage', () => {
  const l = lueckentext(offen.a, offen.q);
  assert.ok(l.woerter.includes('Gegengewicht'));
  assert.equal(l.teile.length, l.woerter.length + 1);
  assert.equal(l.teile.map((t, i) => t + (l.woerter[i] || '')).join(''), offen.a);
  assert.ok(!lueckentext('Die Prüfung der Leitung ist wichtig hier.', 'Wozu dient die Prüfung der Leitung?')?.woerter.includes('Prüfung'));
  assert.equal(lueckentext('Ja, immer.', 'Darf man?'), null);
});

test('Lücken prüfen: Tippfehler erlaubt, Reihenfolge in Aufzählungen egal', () => {
  assert.ok(lueckeRichtig('gegengewich', 'Gegengewicht'));
  assert.ok(lueckeRichtig('Boeden', 'Böden'));
  assert.ok(!lueckeRichtig('Gewicht', 'Gegengewicht'));
  assert.ok(!lueckeRichtig('', 'Last'));
  const l = lueckentext('Schutzziele, Organisation und Planung, Brandschutz, Wetter und kleine Dinge, Sanitätsdienst.', 'Was gehört dazu?');
  assert.ok(l.woerter.length >= 2);
  assert.equal(pruefeLuecken(l, [...l.woerter].reverse()).richtig, l.woerter.length);
  assert.equal(pruefeLuecken(l, l.woerter.map(() => l.woerter[0])).richtig, 1, 'ein Wort zählt nur einmal');
  assert.equal(pruefeLuecken({ teile: [], woerter: ['Spannung', 'Strom'], gruppen: [null, null] }, ['Strom', 'Spannung']).richtig, 0);
});

test('Offene Fragen: Lücken mit Auswahl, dann ausfüllen, dann frei', () => {
  const o = { settings: {}, items: [offen], rnd: () => 0.3 };
  const st = (stufe) => ({ fsrs: {}, stufe, lastRating: 3 });
  assert.equal(stelle(offen, undefined, o).form, 'luecke0');
  assert.equal(stelle(offen, st(1), o).form, 'luecke1');
  assert.equal(stelle(offen, st(2), o).type, 'open');
  assert.equal(stelle(offen, undefined, { ...o, pruefung: true }), offen);
  assert.equal(stelle({ ...offen, kontext: 'Halle' }, undefined, o).type, 'open');
  // Ältere Lernstände ohne Stufe: Gewusstes bleibt frei
  assert.equal(stufeAus({ fsrs: {}, lastRating: 3 }), 2);
  assert.equal(stufeAus({ fsrs: {}, lastRating: 1 }), 1);
  assert.deepEqual([naechsteStufe(0, 3), naechsteStufe(2, 3), naechsteStufe(1, 2), naechsteStufe(1, 1), naechsteStufe(0, 1)], [1, 2, 1, 0, 0]);
  // Wer das Thema gut kann, antwortet gleich frei
  assert.equal(formStufe(modellAus({ modell: { theta: { lf7: 1500 } } }), offen, undefined), 2);
});

test('Offene Fragen gelten als schwerer als Auswahl, auch mit Niveau und alten Messwerten', () => {
  assert.ok(startSchwierigkeit(offen) >= startSchwierigkeit({ type: 'mc', niveau: 2 }) + 200);
  assert.ok(schwierigkeit({ ...offen, schwierigkeit: 700 }) >= 1000);
  assert.equal(schwierigkeit({ type: 'mc', schwierigkeit: 700 }), 700);
});

test('Punkte: überall dieselbe Grenze', () => {
  const soll = { 4: ['falsch', 1], 5: ['teilweise', 2], 6: ['teilweise', 2], 7: ['richtig', 3] };
  for (const [p, [w, r]] of Object.entries(soll)) {
    assert.equal(wertung(3, Number(p)), w);
    assert.equal(grade10ToRating(Number(p)), r);
    assert.equal(autoBewertung({ punkte: Number(p) }), r);
  }
});

test('Wiederholung kommt nach drei bis fünf anderen und ist leichter', () => {
  const q = zug(12);
  for (const [z, abstand] of [[0, 3], [0.5, 4], [0.99, 5]]) {
    const neu = wiederEinreihen(q, 2, q[2], () => z);
    assert.equal(neu.findIndex((x) => x.wdh) - 2 - 1, abstand);
  }
  assert.ok(wiederEinreihen(q, 11, q[11]).at(-1).wdh);
  const mc = { id: 'm', type: 'mc', q: 'Q', a: 'A', options: ['A', 'B', 'C', 'D'], wdh: true };
  const leichter = stelle(mc, undefined, {});
  assert.equal(leichter.options.length, 3);
  assert.ok(leichter.options.includes('A'));
  assert.equal(mc.options.length, 4);
  assert.equal(stelle({ ...offen, wdh: true }, { fsrs: {}, stufe: 2 }, { items: [offen] }).form, 'luecke0');
});

test('Nach zwei Fehlern kommt etwas Sicheres', () => {
  const d = leer();
  const now = new Date(2027, 0, 5, 12);
  const q = zug(8);
  d.state.a6 = review(undefined, Rating.Easy, EXAM, {}, new Date(2027, 0, 5, 10));
  const neu = sicheresVorziehen(q, 1, [], d, { now });
  assert.equal(neu[2].id, 'a6');
  assert.equal(neu.length, q.length);
  // nicht in der Runde: aus dem Gelernten, zählt nicht zur Runde
  d.state = { x: d.state.a6 };
  const extra = sicheresVorziehen(q, 1, [{ id: 'x', type: 'mc' }], d, { now });
  assert.ok(extra[2].extra);
  assert.equal(geplant(extra), 8);
  // noch nichts gelernt: die leichteste neue
  d.state = {};
  const gemischt = [...q.slice(0, 4).map((x) => ({ ...x, type: 'card', calc: true })), q[5]];
  assert.equal(sicheresVorziehen(gemischt, 0, [], d, { now })[1].id, 'a5');
});

test('Fehler machen die Runde nicht länger, Etappen teilen sie auf', () => {
  const q = wiederEinreihen(zug(10), 0, zug(1)[0], () => 0);
  assert.equal(geplant(q), 10);
  assert.equal(geschafft(q, 5), 4);
  assert.deepEqual(etappen(12), []);
  assert.deepEqual(etappen(20), [10]);
  assert.deepEqual(etappen(38), [10, 19, 29]);
});

test('Bilanz zählt jede Aufgabe einmal', () => {
  const b = bilanz([
    { id: 'neu', r: 3, neu: true },
    { id: 'neu2', r: 1, neu: true },
    { id: 'alt', r: 3, wackelte: true },
    { id: 'alt2', r: 1 },
    { id: 'neu2', r: 2 },
    { id: 'alt2', r: 2 },
    { id: 'weg', r: 1, neu: true },
  ]);
  assert.deepEqual(b, { gesamt: 5, ersterVersuch: 2, neuGelernt: 2, sitztJetzt: 1, zweiterAnlauf: 1, kommtWieder: 1 });
});

test('Tagesrunde passt in die Lernzeit', () => {
  const now = new Date(2027, 0, 20, 10);
  const d = leer();
  for (const it of BASIS_ITEMS) d.state[it.id] = review(undefined, Rating.Hard, EXAM, {}, new Date(2027, 0, 10));
  for (let seed = 1; seed <= 40; seed++) {
    const minuten = seed % 2 ? 10 : 20;
    let x = seed * 7919;
    const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
    const { round, sekunden } = planeRunde(BASIS_ITEMS, d, { minuten, examDay: EXAM }, now, rnd);
    assert.ok(sekunden <= minuten * 60 * 1.2 && sekunden >= minuten * 60 * 0.8, `${minuten} Min.: ${sekunden} s`);
    assert.equal(Math.round(round.reduce((s, it) => s + zeitbedarf(it, d.state[it.id], modellAus({})), 0)), Math.round(sekunden));
  }
});

test('Tipps verraten die Lösung nicht', () => {
  const it = { id: 'm', type: 'mc', lf: 'lf2', topic: 'x', q: 'Welcher Schutz trennt bei Fehlerstrom?', a: 'RCD mit 30 mA', options: ['RCD mit 30 mA', 'Sicherung', 'Schalter'], lexikon: ['e'] };
  const e = { id: 'e', titel: 'Fehlerstrom', text: 'Der Schutz bei Fehlerstrom heißt RCD und löst bei 30 mA innerhalb kurzer Zeit zuverlässig aus.' };
  const t = verdecke(e.text, it).text;
  assert.ok(!/RCD|30/.test(t) && /Fehlerstrom/.test(t));
  assert.ok(!/dB/.test(verdecke('+6 dB: doppelter Schalldruck', { q: 'Welche Einheit?', a: 'Pegel in dB' }).text));
  const l = tipps(it, [e]);
  assert.equal(l[0].art, 'lexikon');
  assert.equal(l[1].art, 'streichen');
  assert.notEqual(l[1].option, it.a);
  const o = tipps(offen, []);
  assert.ok(o[0].text.length < offen.a.length / 2);
});
