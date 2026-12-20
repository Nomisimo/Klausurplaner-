import test from 'node:test';
import assert from 'node:assert/strict';
import { cosinus, stichwortCheck, punkteAus, bewerteLokal } from '../src/local-ai.js';

const it = { q: 'Warum braucht man einen RCD?', a: 'Der Fehlerstromschutzschalter vergleicht hin- und zurückfließenden Strom und schaltet bei Differenzstrom ab. Er schützt Personen bei indirektem Berühren.' };

test('Kosinus-Ähnlichkeit', () => {
  assert.equal(cosinus([1, 0], [1, 0]), 1);
  assert.equal(cosinus([1, 0], [0, 1]), 0);
});

test('Stichwort-Check findet Begriffe auch gebeugt', () => {
  const r = stichwortCheck('Er vergleicht den Strom und schaltet bei einem Differenzstrom ab, das schützt Personen.', it.a);
  assert.ok(r.anteil >= 0.5, JSON.stringify(r));
  assert.ok(stichwortCheck('weiß nicht', it.a).anteil < 0.2);
});

test('Punkte: Ähnlichkeit und Stichwörter, Deckel bei fehlenden Begriffen', () => {
  assert.equal(punkteAus({ aehnlich: 0.9, anteil: 1 }), 10);
  assert.equal(punkteAus({ aehnlich: 0.9, anteil: 0.5 }), 6);
  assert.equal(punkteAus({ aehnlich: 0.2, anteil: 0 }), 0);
  assert.equal(punkteAus({ aehnlich: null, anteil: 0.75 }), 8);
});

test('Ohne Modell (oder wenn es nicht lädt) bleibt der Stichwort-Abgleich', async () => {
  const g = await bewerteLokal('Vergleicht Strom, schaltet bei Differenzstrom ab, schützt Personen beim Berühren', it, { modell: false });
  assert.equal(g.lokal, 'stichworte');
  assert.ok(g.punkte >= 5 && g.punkte <= 10, JSON.stringify(g));
  assert.ok(Array.isArray(g.fehlt));
});

// Nachgebautes Satz-Modell: gibt für beide Texte denselben Vektor zurück
const fakeModell = async (texte) => ({ tolist: () => texte.map(() => [1, 0, 1]) });

test('Modell eingeschaltet, aber noch nicht im Speicher: es wird geladen und genutzt (z. B. nach Neustart der Homescreen-App)', async () => {
  let geladen = 0;
  const laden = () => new Promise((ok) => setTimeout(() => (geladen++, ok(fakeModell)), 20));
  const g = await bewerteLokal('Vergleicht Strom, schaltet bei Differenzstrom ab, schützt Personen beim Berühren', it, { modell: true, laden });
  assert.equal(geladen, 1);
  assert.equal(g.lokal, 'modell');
  assert.match(g.begruendung, /100 % ähnlich/);
});

test('Modell lädt zu lange: Schlüsselwörter, mit Grund', async () => {
  const g = await bewerteLokal('Differenzstrom', it, { modell: true, wartenMs: 20, laden: () => new Promise(() => {}) });
  assert.equal(g.lokal, 'stichworte');
  assert.match(g.begruendung, /lädt noch/);
});

test('Modell geht nicht: Schlüsselwörter, mit Fehlermeldung', async () => {
  const g = await bewerteLokal('Differenzstrom', it, { modell: true, laden: () => Promise.reject(new Error('kaputt')) });
  assert.equal(g.lokal, 'stichworte');
  assert.match(g.begruendung, /kaputt/);
});
