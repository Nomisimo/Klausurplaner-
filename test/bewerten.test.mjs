// Freitext bewerten ohne Selbstbeurteilung: kurze Lösungen genau, der Rest mit Sprachmodell, sonst gar nicht
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kurzUrteil, freiPruefbar, zahlen } from '../src/kurzantwort.js';
import { bewerteAntwort, istFreitext, NichtBewertet } from '../src/bewerten.js';
import { waehleForm } from '../src/varianten.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const p = (antwort, q, a) => (kurzUrteil(antwort, { q, a }) || { punkte: null }).punkte;
const ohneClaude = { claude: async () => null };
const laden = (aehnlich) => async () => async (texte) => ({ tolist: () => texte.map((_, i) => (i === 0 ? [1, 0] : [aehnlich, Math.sqrt(1 - aehnlich * aehnlich)])) });

test('Werte: Zahl und Einheit müssen stimmen, Schreibweise ist egal', () => {
  const q = 'Um wie viel steigt der Pegel?';
  for (const x of ['3 dB', 'um 3dB', '3', 'Um drei dB', 'Es sind 3 dB mehr']) assert.equal(p(x, q, 'Um 3 dB.'), 10, x);
  for (const x of ['6 dB', '30 dB', 'weiß nicht']) assert.equal(p(x, q, 'Um 3 dB.'), 0, x);
  assert.equal(p('1,2 m', 'Wie breit je 200 Personen?', '1,20 m'), 10);
  assert.equal(p('30 A', 'Ab wann löst er aus?', '30 mA'), 0);
  assert.equal(p('0,03 A', 'Ab wann löst er aus?', '30 mA'), 10);
  assert.equal(p('11 h', 'Wie lang ist die Ruhezeit?', '11 Stunden.'), 10);
  assert.deepEqual(zahlen('4 Punkte: ab 1.000 Lux (2 P)'), [{ wert: 1000, einheit: 'lx' }]);
});

test('Fachwörter: ähnlich klingende sind falsch, Tippfehler nicht', () => {
  const q = '„Die Teilstromstärken addieren sich.“';
  for (const x of ['Parallelschaltung', 'parallel', 'eine Paralelschaltung']) assert.equal(p(x, q, 'Parallelschaltung'), 10, x);
  assert.equal(p('Reihenschaltung', q, 'Parallelschaltung'), 0);
  assert.ok(p('Reihenschaltung oder Parallelschaltung', q, 'Parallelschaltung') < 5);
  assert.ok(p('keine Parallelschaltung', q, 'Parallelschaltung') < 5);
  assert.equal(p('Durch R2', 'Durch welchen Widerstand?', 'Durch R₃.'), 0);
  assert.equal(p('r3', 'Durch welchen Widerstand?', 'Durch R₃.'), 10);
  assert.equal(p('7EF', 'Hexadezimal?', '7FF'), 0);
  assert.equal(p('Messen und Besichtigen', 'Welche drei Teile?', 'Besichtigen, Erproben, Messen.'), 7);
  assert.equal(p('Kondensatormikrofon', 'Welches Mikrofon und welche Spannung?', 'Das Kondensatormikrofon, 48 V.') < 7, true);
});

test('Längere Lösungen, Formeln und mehrere Werte sind nicht „kurz“', () => {
  assert.equal(kurzUrteil('x', { q: 'Schutzfristen?', a: '6 Wochen vor und 8 Wochen nach der Entbindung' }), null);
  assert.equal(kurzUrteil('x', { q: 'E?', a: 'E = Φ / A' }), null);
  assert.equal(kurzUrteil('x', { q: 'Weg?', a: 'Vom Minuspol über den Verbraucher zum Pluspol' }), null);
});

test('Jede eigene Kurzlösung des Grundbestands gilt als richtig', () => {
  for (const it of BASIS_ITEMS) {
    const k = kurzUrteil(it.a, it);
    if (k) assert.equal(k.punkte, 10, `${it.q} → ${it.a}`);
  }
});

test('Auswahl ohne Vorschläge nur, wenn sich die Antwort gerecht prüfen lässt', () => {
  const st = { fsrs: { stability: 30 } };
  const mc = (q, a) => ({ type: 'mc', q, a, options: [a, 'x', 'y'] });
  assert.equal(waehleForm(mc('Was ändert sich am Widerstand?', 'Er halbiert sich'), st, () => 0).type, 'mc');
  assert.equal(waehleForm(mc('In welcher Einheit misst man sie?', 'Lux'), st, () => 0).type, 'card');
  assert.equal(freiPruefbar({ q: 'Was ist das?', a: 'Notausgang (links)' }), false);
});

test('Kurze Antwort: fertig ohne Sprachmodell', async () => {
  const it = { type: 'card', q: 'Um wie viel?', a: 'Um 3 dB.' };
  assert.equal(istFreitext(it), true);
  assert.equal(istFreitext({ type: 'card', calc: true, q: '?', a: 'I = 5 A', ergebnis: { wert: 5, einheit: 'A' } }), false);
  assert.equal((await bewerteAntwort('3 dB', it, {}, ohneClaude)).punkte, 10);
  assert.equal((await bewerteAntwort('6 dB', it, {}, ohneClaude)).punkte, 0);
});

test('Ohne Modell oder wenn es ausfällt: kein Urteil, mit Grund', async () => {
  const it = { type: 'open', q: 'Warum braucht man einen RCD?', a: 'Er schaltet bei Differenzstrom ab und schützt Personen bei indirektem Berühren vor einem Stromschlag.' };
  await assert.rejects(bewerteAntwort('Schutz', it, {}, ohneClaude), (e) => e instanceof NichtBewertet && e.grund === 'modell-fehlt' && /120 MB/.test(e.message));
  const kaputt = { ...ohneClaude, laden: () => Promise.reject(new Error('offline')) };
  await assert.rejects(bewerteAntwort('Schutz', it, { lokaleKi: true }, kaputt), (e) => e.grund === 'modell-fehler' && /Internet/.test(e.message) && /offline/.test(e.cause.message));
  // Fällt Claude aus, übernimmt das Modell auf dem Gerät
  const g = await bewerteAntwort('Schutz', it, { lokaleKi: true }, { claude: async () => ({}), claudeBewerten: () => Promise.reject(new Error('Limit')), laden: laden(0.99) });
  assert.equal(g.punkte, 10);
});

test('Synonym bei kurzer Lösung: nur bei fast gleicher Bedeutung', async () => {
  const it = { type: 'card', q: 'Wer haftet?', a: 'Der Veranstalter' };
  const mit = (x) => bewerteAntwort('Ausrichter', it, { lokaleKi: true }, { ...ohneClaude, laden: laden(x) });
  assert.equal((await mit(0.96)).punkte, 10);
  assert.equal((await mit(0.75)).punkte, 0);
});

test('Nirgends in der App beurteilt man sich selbst', () => {
  for (const f of ['Session', 'Arbeitsblatt', 'Today']) {
    const s = fs.readFileSync(new URL(`../src/views/${f}.jsx`, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /bewertung4|nicht-gewusst|sinngemaess|Selbst einschätzen|Antwort zeigen|Papier-Ergebnis/, f);
  }
});
