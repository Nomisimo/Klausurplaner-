import { test } from 'node:test';
import assert from 'node:assert/strict';
import { autoBewertung, einstiegRest, EINSTIEG, p, startSchwierigkeit, aktualisiere, qualitaet, modellAus, einstiegFrage, einstiegAntwort, ausVerlauf, kompetenz, zaehltFuerKompetenz } from '../src/lernmodell.js';
import { planeRunde, naechsterBlock, neuProTag, empfehlungen } from '../src/auswahl.js';
import { waehleVariante, waehleForm, ablenker, brauchtVorschlaege } from '../src/varianten.js';
import { review, Rating } from '../src/srs.js';
import { parseImport } from '../src/importformat.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const empty = () => ({ settings: {}, state: {}, cards: {}, lessons: {}, materials: {}, days: {} });
// reproduzierbarer Zufall
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

test('Elo: Erwartung und Startschwierigkeit nach Aufgabentyp', () => {
  assert.equal(p(1000, 1000), 0.5);
  assert.ok(p(1200, 1000) > 0.7);
  const d = (x) => startSchwierigkeit(x);
  assert.ok(d({ type: 'mc' }) < d({ type: 'card' }));
  assert.ok(d({ type: 'card' }) < d({ type: 'open' }));
  assert.ok(d({ type: 'open' }) < d({ type: 'card', calc: true, berechnet: { a: 1, b: 2, c: 3 } }));
  assert.equal(d({ type: 'card', niveau: 4 }), 1150);
});

test('Kompetenz steigt bei richtig, sinkt bei falsch, Schritte werden kleiner', () => {
  const it = { lf: 'lf7', topic: 'Kräfte und Hebel', type: 'card' };
  let m = modellAus({});
  const a = aktualisiere(m, it, 1).modell;
  assert.ok(a.theta['lf7|Kräfte und Hebel'] > 1000 && a.theta.lf7 > 1000);
  const b = aktualisiere(m, it, 0).modell;
  assert.ok(b.theta['lf7|Kräfte und Hebel'] < 1000);
  const schritt1 = a.theta['lf7|Kräfte und Hebel'] - 1000;
  for (let i = 0; i < 20; i++) m = aktualisiere(m, it, 0.5).modell;
  const vor = m.theta['lf7|Kräfte und Hebel'];
  const nach = aktualisiere(m, it, 1).modell.theta['lf7|Kräfte und Hebel'];
  assert.ok(nach - vor < schritt1 / 2, `${nach - vor} vs ${schritt1}`);
  // Unbekanntes Thema erbt das Lernfeld
  assert.equal(kompetenz({ theta: { lf7: 1100 }, n: {} }, 'lf7', 'Obermaschinerie'), 1100);
});

test('Antwortqualität: falsch bleibt niedrig, langsam drückt etwas', () => {
  assert.ok(qualitaet({ rating: Rating.Good, richtig: false }) <= 0.15);
  const schnell = qualitaet({ rating: Rating.Good, sek: 10, ziel: 20 });
  const langsam = qualitaet({ rating: Rating.Good, sek: 60, ziel: 20 });
  assert.ok(schnell > langsam);
  assert.ok(qualitaet({ rating: Rating.Good, punkte: 3 }) < qualitaet({ rating: Rating.Good, punkte: 10 }));
});

test('Wiederholung innerhalb von 12 Stunden zählt nicht für die Kompetenz', () => {
  const now = new Date(2027, 0, 10, 12);
  assert.ok(zaehltFuerKompetenz(undefined, now));
  assert.ok(!zaehltFuerKompetenz({ last: new Date(2027, 0, 10, 11).toISOString() }, now));
  assert.ok(zaehltFuerKompetenz({ last: new Date(2027, 0, 9, 11).toISOString() }, now));
});

test('Abdeckungsplan: neue pro Tag reichen bis drei Wochen vor der Prüfung', () => {
  const d = empty();
  const now = new Date(2027, 0, 1, 10);
  const n = neuProTag(BASIS_ITEMS, d, '2027-05-11', now);
  const tage = Math.round((new Date(2027, 4, 11) - new Date(2027, 0, 1)) / 86400000) - 21;
  assert.equal(n.auto, Math.max(3, Math.ceil(n.offen / tage)));
  assert.equal(n.anzahl, n.auto);
  d.settings.newPerDay = 20;
  assert.equal(neuProTag(BASIS_ITEMS, d, '2027-05-11', now).anzahl, 20);
});

test('Tagesrunde: Rückstau rotiert statt immer dieselben oben', () => {
  const d = empty();
  const now = new Date(2027, 0, 20, 10);
  const alt = new Date(2027, 0, 10, 10);
  // alles gesehen und fällig, gleiche Lage
  for (const it of BASIS_ITEMS) d.state[it.id] = review(undefined, Rating.Hard, '2027-05-11', {}, alt);
  const a = planeRunde(BASIS_ITEMS, d, { max: 30, examDay: '2027-05-11' }, now, rng(1)).round.map((x) => x.id);
  const b = planeRunde(BASIS_ITEMS, d, { max: 30, examDay: '2027-05-11' }, now, rng(2)).round.map((x) => x.id);
  assert.equal(a.length, 30);
  const gleich = a.filter((x) => b.includes(x)).length;
  assert.ok(gleich < 24, `Überschneidung ${gleich} von 30`);
  assert.equal(new Set(a).size, a.length, 'keine Aufgabe doppelt');
});

test('Tagesrunde: Neues kommt auch bei großem Rückstau und in Themenblöcken', () => {
  const d = empty();
  const now = new Date(2027, 0, 20, 10);
  const half = BASIS_ITEMS.slice(0, 80);
  for (const it of half) d.state[it.id] = review(undefined, Rating.Hard, '2027-05-11', {}, new Date(2027, 0, 10));
  const r = planeRunde(BASIS_ITEMS, d, { max: 20, newPerDay: 12, examDay: '2027-05-11' }, now, rng(3));
  assert.ok(r.newCount >= 6, `neu ${r.newCount}`);
  // neue Aufgaben stehen in Blöcken desselben Themas
  const neu = r.round.filter((x) => !d.state[x.id]);
  let paare = 0;
  for (let i = 1; i < r.round.length; i++) if (!d.state[r.round[i].id] && !d.state[r.round[i - 1].id] && r.round[i].topic === r.round[i - 1].topic) paare++;
  assert.ok(neu.length < 2 || paare >= 1, 'mindestens ein Themenblock');
});

test('Neue Aufgaben: Anfänger bekommen eher leichte, Fortgeschrittene eher schwere', () => {
  const items = BASIS_ITEMS;
  const schnitt = (theta) => {
    const d = empty();
    d.settings.modell = { theta: Object.fromEntries(['lf1', 'lf2', 'lf3', 'lf4', 'lf5', 'lf6', 'lf7', 'lf8', 'lf9', 'lf10', 'lf11', 'wiso'].map((l) => [l, theta])), n: {} };
    let s = 0;
    let n = 0;
    for (let k = 0; k < 20; k++) {
      const r = planeRunde(items, d, { max: 12, newPerDay: 12, examDay: '2027-05-11' }, new Date(2027, 0, 5), rng(k + 10)).round;
      for (const it of r) (s += startSchwierigkeit(it)), n++;
    }
    return s / n;
  };
  assert.ok(schnitt(1300) > schnitt(800) + 40, `${schnitt(800)} / ${schnitt(1300)}`);
});

test('Einfach lernen: fällige Wiederholungen kommen mit', () => {
  const d = empty();
  const now = new Date(2027, 0, 20, 10);
  for (const it of BASIS_ITEMS.slice(0, 20)) d.state[it.id] = review(undefined, Rating.Again, '2027-05-11', {}, new Date(2027, 0, 19));
  const b = naechsterBlock(BASIS_ITEMS, d, { groesse: 8 }, now, rng(4));
  assert.equal(b.length, 8);
  assert.ok(b.filter((x) => d.state[x.id]).length >= 4);
  const ohne = naechsterBlock(BASIS_ITEMS, d, { groesse: 8, ausser: new Set(b.map((x) => x.id)) }, now, rng(5));
  assert.ok(!ohne.some((x) => b.includes(x)));
});

test('Einstufungstest: Auswahlfragen, große Schritte', () => {
  const m = modellAus({});
  const f = einstiegFrage(BASIS_ITEMS, m, new Set(), rng(6));
  assert.ok(f && f.type === 'mc');
  const m2 = einstiegAntwort(m, f, true);
  assert.ok(m2.theta[f.lf] - 1000 > 30);
  const m3 = einstiegAntwort(m, f, false);
  assert.ok(1000 - m3.theta[f.lf] > 60);
  // nächste Frage aus einem anderen Lernfeld
  const g = einstiegFrage(BASIS_ITEMS, m2, new Set([f.id]), rng(7));
  assert.notEqual(g.lf, f.lf);
});

test('Startwerte aus bisherigem Verlauf', () => {
  const d = empty();
  const it = BASIS_ITEMS.find((x) => x.lf === 'lf8');
  d.state[it.id] = review(undefined, Rating.Easy, '2027-05-11', {}, new Date(2027, 0, 1));
  const r = ausVerlauf(BASIS_ITEMS, d.state, modellAus({}));
  assert.equal(r.anzahl, 1);
  assert.ok(r.modell.theta.lf8 > 1000);
});

test('Empfehlungen: vergessene Themen', () => {
  const d = empty();
  const list = BASIS_ITEMS.filter((x) => x.lf === 'lf2').slice(0, 4);
  for (const it of list) d.state[it.id] = review(undefined, Rating.Hard, '2027-05-11', {}, new Date(2026, 9, 1));
  const e = empfehlungen(BASIS_ITEMS, d, new Date(2027, 0, 20));
  assert.ok(e.some((x) => x.art === 'vergessen' && x.lf === 'lf2'));
});

test('Varianten: anders gestellt, gleicher Lernstand', () => {
  const it = { id: 'x1', type: 'mc', lf: 'lf3', topic: 'Brandschutz', q: 'Q0', a: 'B', options: ['B', 'A', 'C'], varianten: [{ q: 'Q1' }, { q: 'Q2', a: 'Flüssigkeiten', options: ['Flüssigkeiten', 'Gase', 'Metalle'] }] };
  const qs = new Set();
  const r = rng(8);
  for (let i = 0; i < 30; i++) qs.add(waehleVariante(it, undefined, r).q);
  assert.deepEqual([...qs].sort(), ['Q0', 'Q1', 'Q2']);
  const v2 = waehleVariante(it, { variante: 1 }, () => 0.5); // 0.5 * 3 = 1 → nicht dieselbe wie zuletzt
  assert.notEqual(v2.variante, 1);
  const q2 = waehleVariante(it, undefined, () => 0.99);
  assert.equal(q2.a, 'Flüssigkeiten');
  assert.ok(q2.options.includes('Gase'));
});

test('Formwechsel: Karte zuerst als Auswahl, danach frei', () => {
  const karte = BASIS_ITEMS.find((x) => x.type === 'card' && !x.calc && x.a.length < 60 && ablenker(x, BASIS_ITEMS, 3));
  assert.ok(karte, 'passende Karte im Grundbestand');
  const neu = waehleForm(karte, undefined, BASIS_ITEMS, rng(9));
  assert.equal(neu.type, 'mc');
  assert.equal(neu.form, 'auswahl');
  assert.equal(neu.options.length, 4);
  assert.equal(neu.options[0], karte.a);
  const st = review(undefined, Rating.Good, '2027-05-11', {}, new Date(2027, 0, 1));
  assert.equal(waehleForm(karte, st, BASIS_ITEMS, rng(9)).type, 'card');
});

test('Auswahlfragen, die sich auf die Vorschläge beziehen, kommen nie ohne Vorschläge', () => {
  for (const q of [
    'Welche Aussage zu AGB ist richtig?',
    'Ein Tontechniker sagt: „+6 dB, jetzt ist es doppelt so laut.“ Was stimmt?',
    'Laptops bekommen Adressen mit Subnetzmaske 255.255.0.0. Welche Aussage stimmt?',
    'Welche Angabe beschreibt die Lichtstärke?',
    'Welche Messung gehört nicht zur Errichtungsprüfung?',
    'Was gehört NICHT zur Erstprüfung?',
    'Welche Reihenfolge der Schutzmaßnahmen ist richtig (wirksamste zuerst)?',
  ]) assert.ok(brauchtVorschlaege({ q }), q);
  for (const q of ['Wer ist für die Ladungssicherung verantwortlich?', 'In welcher Reihenfolge wird ein Lkw beladen?', 'Was bestimmt die Attack-Zeit beim Kompressor?'])
    assert.ok(!brauchtVorschlaege({ q }), q);
  const st = { fsrs: { reps: 5, stability: 30 } };
  const mc = { type: 'mc', lf: 'lf1', topic: 'x', q: 'Welche Aussage ist richtig?', a: 'A', options: ['A', 'B', 'C', 'D'] };
  for (let i = 1; i < 30; i++) assert.equal(waehleForm(mc, st, [], rng(i)).type, 'mc');
  const frei = { ...mc, q: 'Was bestimmt der Q-Faktor?' };
  assert.ok([...Array(30)].some((_, i) => waehleForm(frei, st, [], rng(i + 1)).form === 'frei'));
});

test('Import: varianten und niveau', () => {
  const r = parseImport({
    autor: 'Test',
    agent: 'Mensch',
    aufgaben: [
      { id: 'v1', typ: 'auswahl', lf: 'lf3', thema: 'Brandschutz', frage: 'F', antwort: 'B', falsch: ['A', 'C'], niveau: 1, erklaerung: 'e', quelle: 'q', varianten: [{ frage: 'F2', antwort: 'Flüssig', falsch: ['Gas', 'Metall'] }, { frage: 'F3' }, { antwort: 'ohne frage' }] },
    ],
  });
  assert.deepEqual(r.fehler, []);
  const it = r.items[0];
  assert.equal(it.niveau, 1);
  assert.equal(it.varianten.length, 2);
  assert.deepEqual(it.varianten[0], { q: 'F2', a: 'Flüssig', options: ['Flüssig', 'Gas', 'Metall'] });
  assert.ok(r.hinweise.some((h) => h.includes('Variante 3')));
});

test('Umformulieren: Wortlaut ändern, Begriffskarte umdrehen, erstes Mal Original', async () => {
  const { umformulierungen, vielleichtUmformulieren } = await import('../src/umformulieren.js');
  const qs = (q, extra = {}) => umformulierungen({ q, a: 'x', type: 'card', ...extra }).map((x) => x.q);
  assert.ok(qs('Nennen Sie vier Kriterien für die Auswahl einer Traverse.').includes('Welche vier Kriterien für die Auswahl einer Traverse kennen Sie?'));
  assert.ok(qs('Ein Gerät hat 28 V / 250 W. Wie groß ist der Strom?').includes('Ein Gerät hat 28 V / 250 W. Berechnen Sie den Strom.'));
  assert.deepEqual(qs('Was ist ein VLAN, und was bedeuten tagged und untagged Port?'), []);
  const karte = { q: 'Was ist die Schleifenimpedanz?', a: 'Widerstand der Fehlerschleife: Außenleiter bis zur Fehlerstelle und zurück über den Schutzleiter.', type: 'card' };
  const um = umformulierungen(karte).find((x) => x.art === 'umgekehrt');
  assert.equal(um.a, 'Schleifenimpedanz');
  assert.ok(um.q.includes('Fehlerschleife'));
  assert.equal(vielleichtUmformulieren(karte, undefined, () => 0).q, karte.q);
  const st = review(undefined, Rating.Good, '2027-05-11', {}, new Date(2027, 0, 1));
  assert.notEqual(vielleichtUmformulieren(karte, st, () => 0).q, karte.q);
});

test('Es geht nie aus: alles gesehen, nichts fällig, trotzdem ein voller Block', () => {
  const d = empty();
  const now = new Date(2027, 0, 20, 10);
  for (const it of BASIS_ITEMS) d.state[it.id] = review(undefined, Rating.Easy, '2027-05-11', {}, new Date(2027, 0, 19, 10));
  const b = naechsterBlock(BASIS_ITEMS, d, { groesse: 8 }, now, rng(11));
  assert.equal(b.length, 8);
});

test('Lernweg: Grundlagen-Lernfelder vor Aufbau', async () => {
  const { lernweg } = await import('../src/auswahl.js');
  const w = lernweg(BASIS_ITEMS, empty()).map((x) => x.lf);
  assert.equal(w.length, 12);
  assert.ok(w.indexOf('lf1') < w.indexOf('lf10') && w.indexOf('lf2') < w.indexOf('lf10') && w.indexOf('lf4') < w.indexOf('lf7'));
});

test('Automatische Bewertung aus Ergebnis und Zeit', () => {
  assert.equal(autoBewertung({ urteil: 'falsch', sek: 5, ziel: 20 }), Rating.Again);
  assert.equal(autoBewertung({ urteil: 'teilweise' }), Rating.Hard);
  assert.equal(autoBewertung({ urteil: 'richtig', sek: 20, ziel: 20 }), Rating.Good);
  assert.equal(autoBewertung({ urteil: 'richtig', sek: 8, ziel: 20 }), Rating.Easy);
  assert.equal(autoBewertung({ urteil: 'richtig', sek: 60, ziel: 20 }), Rating.Hard);
  assert.equal(autoBewertung({ punkte: 3 }), Rating.Again);
  assert.equal(autoBewertung({ punkte: 8, sek: 100, ziel: 150 }), Rating.Good);
});

test('Einstufungstest passt die Länge an und fragt nahe am Stand', () => {
  let m = { ...modellAus({}), sigma: {} };
  const r = rng(21);
  const gefragt = new Set();
  let n = 0;
  // Person, die alles weiß: Schätzungen steigen, Fragen werden schwerer
  const d0 = [];
  while (!einstiegRest(BASIS_ITEMS, m, n).fertig) {
    const f = einstiegFrage(BASIS_ITEMS, m, gefragt, r);
    if (!f) break;
    assert.equal(f.type, 'mc');
    d0.push(startSchwierigkeit(f));
    m = einstiegAntwort(m, f, true);
    gefragt.add(f.id);
    n++;
  }
  assert.ok(n >= EINSTIEG.min && n <= EINSTIEG.max, `${n} Fragen`);
  const lfMitTest = Object.keys(m.sigma);
  assert.ok(lfMitTest.length >= 10, 'fast alle Lernfelder getestet');
  assert.ok(lfMitTest.every((lf) => m.theta[lf] > 1000));
  // Wer schon viele Antworten hat, wird kürzer getestet
  const erfahren = { ...modellAus({}), sigma: {}, n: Object.fromEntries(lfMitTest.map((lf) => [lf, 30])) };
  assert.ok(einstiegRest(BASIS_ITEMS, erfahren, 0).rest <= EINSTIEG.min);
});
