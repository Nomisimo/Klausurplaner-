import test from 'node:test';
import assert from 'node:assert/strict';
import { cosinus, stichwortCheck, punkteAus, bewerteLokal, teile, modellPunkte, verlangt } from '../src/local-ai.js';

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

test('Punkte ohne Modell: Stichwörter, Deckel bei fehlenden Begriffen', () => {
  assert.equal(punkteAus({ anteil: 1 }), 10);
  assert.equal(punkteAus({ anteil: 0.5 }), 5);
  assert.equal(punkteAus({ anteil: 0 }), 0);
  assert.equal(punkteAus({ anteil: 0.75 }), 8);
});

test('Musterlösung in Aussagen zerlegen, „bzw.“ beendet keinen Satz', () => {
  assert.deepEqual(teile('Ein Blockschaltbild (bzw. Übersichtsschaltplan) der Anlage und die ausgefüllten Messprotokolle der Errichtungsprüfung.'), [
    'Ein Blockschaltbild (bzw. Übersichtsschaltplan) der Anlage',
    'die ausgefüllten Messprotokolle der Errichtungsprüfung',
  ]);
  assert.equal(teile(it.a).length, 3);
  assert.deepEqual(teile('Schaltplan und Protokoll'), ['Schaltplan Protokoll']);
});

test('Punkte mit Modell: Bedeutung führt, fehlende Stichwörter ziehen nicht runter', () => {
  // beide Aussagen gut getroffen, kein einziges Stichwort: volle Punkte
  assert.equal(modellPunkte({ ganz: 0.5, teilAehnlich: [0.7, 0.68], teilStichworte: [0, 0] }).punkte, 10);
  // eine Aussage getroffen, eine nicht
  assert.equal(modellPunkte({ ganz: 0.45, teilAehnlich: [0.7, 0.2], teilStichworte: [0, 0] }).punkte, 5);
  // Thema verfehlt
  assert.equal(modellPunkte({ ganz: 0.15, teilAehnlich: [0.2, 0.1] }).punkte, 0);
  // Stichwörter einer Aussage zählen, wenn das Modell sie schlechter sieht
  assert.equal(modellPunkte({ ganz: 0.3, teilAehnlich: [0.3, 0.3], teilStichworte: [1, 0] }).punkte, 5);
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
  assert.match(g.begruendung, /3 von 3 Aussagen/);
  assert.equal(g.fehlt.length, 0);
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

// Nachgebautes Modell, das Wortähnlichkeit misst (gleiche Wortanfänge = ähnlich)
const wortModell = async (texte) => ({
  tolist: () =>
    texte.map((t) => {
      const v = new Array(64).fill(0);
      for (const w of String(t).toLowerCase().match(/[a-zäöüß]{4,}/g) || []) {
        let h = 0;
        for (const c of w.slice(0, 5)) h = (h * 31 + c.charCodeAt(0)) % 64;
        v[h] += 1;
      }
      return v;
    }),
});

test('Mit Modell: knappe richtige Antwort bekommt viele Punkte, Stichwörter nur als Tipp', async () => {
  const frage = { q: 'Welche zwei Unterlagen?', a: 'Ein Blockschaltbild (bzw. Übersichtsschaltplan) der Anlage und die ausgefüllten Messprotokolle der Errichtungsprüfung.' };
  const g = await bewerteLokal('Den Übersichtsschaltplan der Anlage und Messprotokolle', frage, { modell: true, laden: () => wortModell });
  assert.equal(g.lokal, 'modell');
  assert.ok(g.punkte >= 7, JSON.stringify(g)); // ab 7 „Richtig!“
  assert.ok(!g.fehlt.some((f) => f.startsWith('Begriff')), JSON.stringify(g.fehlt));
  assert.match(g.tipp, /Blockschaltbild/);
  const h = await bewerteLokal('Eine Gefährdungsbeurteilung', frage, { modell: true, laden: () => wortModell });
  assert.ok(h.punkte <= 2, JSON.stringify(h));
  assert.equal(h.fehlt.length, 2);
});

// Gemeldet am 27.12.: vage Antwort bekam 8/10, weil die Gesamtähnlichkeit (65 %) die fehlenden Aussagen überstimmt hat
const sampling = {
  q: 'Was ist der Unterschied zwischen Sampling und Quantisierung?',
  a: 'Sampling: Das analoge Signal wird in festen Zeitabständen abgetastet. Quantisierung: Jedem Abtastwert wird ein digitaler Zahlenwert zugeordnet, die Auflösung bestimmt die Bittiefe (z. B. 16 bit bei der CD).',
};

test('Überschriften aus der Frage sind keine eigene Aussage', () => {
  assert.deepEqual(teile(sampling.a, 10, sampling.q), [
    'Das analoge Signal wird in festen Zeitabständen abgetastet',
    'Jedem Abtastwert wird ein digitaler Zahlenwert zugeordnet',
    'die Auflösung bestimmt die Bittiefe (z. B. 16 bit bei der CD)',
  ]);
  // nicht in der Frage: die Überschrift gehört zur Aussage dahinter
  assert.deepEqual(teile('H: harmonisierte Norm; 07: Nennspannung 450/750 V'), ['H: harmonisierte Norm', '07 Nennspannung 450/750 V']);
  assert.deepEqual(teile('5 Punkte, z. B.: schließt durch Eigengewicht; rauchdicht und feuerfest', 10, 'Nennen Sie fünf Anforderungen an den Vorhang.'), ['schließt durch Eigengewicht', 'rauchdicht', 'feuerfest']);
});

test('Nebensätze bleiben bei ihrer Aussage', () => {
  assert.deepEqual(teile('Geräte kommunizieren direkt, wenn die ersten drei Oktette gleich sind.'), ['Geräte kommunizieren direkt, wenn die ersten drei Oktette gleich sind']);
  assert.deepEqual(teile('Innenleiter, umgeben von einem Außenleiter, der den Innenleiter abschirmt. Beispiel: RG 58.'), ['Innenleiter', 'umgeben von einem Außenleiter, der den Innenleiter abschirmt']);
  assert.deepEqual(teile('Reflexion (in alle Richtungen, ideal für Leinwände und Wände), gerichtete Reflexion'), ['Reflexion (in alle Richtungen, ideal für Leinwände und Wände)', 'gerichtete Reflexion']);
});

test('Hohe Gesamtähnlichkeit überstimmt fehlende Aussagen nicht', () => {
  // Werte wie im Screenshot: gesamt 65 %, zwei Aussagen unter 0,5. Selbst mit voll getroffener erster Aussage nicht „Richtig“.
  assert.ok(modellPunkte({ ganz: 0.65, teilAehnlich: [1, 0.5, 0.5], teilStichworte: [0, 0, 0] }).punkte <= 5);
  // fast wörtlich die Musterlösung
  assert.equal(modellPunkte({ ganz: 0.96, teilAehnlich: [0.6, 0.6] }).punkte, 10);
});

test('Begriffe aus der Frage abschreiben gibt keine Punkte, die richtige Antwort schon', async () => {
  const opt = { modell: true, laden: () => wortModell };
  const vage = await bewerteLokal('Sampling über die Zeit gemessen\nQuantifizierung in der amplitude', sampling, opt);
  assert.ok(vage.punkte <= 3, JSON.stringify(vage));
  assert.equal(vage.fehlt.length, 3);
  const gut = await bewerteLokal('Beim Sampling wird das Signal in festen Zeitabständen abgetastet. Bei der Quantisierung bekommt jeder Abtastwert einen Zahlenwert, die Bittiefe ist die Auflösung.', sampling, opt);
  assert.ok(gut.punkte >= 7, JSON.stringify(gut));
});

test('„Nennen Sie zwei …“: zwei richtige Punkte reichen', async () => {
  assert.equal(verlangt('Nennen Sie fünf Anforderungen an den Eisernen Vorhang.'), 5);
  assert.equal(verlangt('Nenne 3 Schutzklassen.'), 3);
  assert.equal(verlangt('Nennen Sie zwei Nachteile von Gantt-Diagrammen und erklären Sie das Kanban-Board.'), 0);
  assert.equal(verlangt(sampling.q), 0);
  const frage = { q: 'Nennen Sie zwei Anforderungen an den Vorhang.', a: '2 Punkte, z. B.: schließt durch Eigengewicht; rauchdicht; akustisches Warnsignal beim Fahren; berieselt durch Löschanlage' };
  const g = await bewerteLokal('Warnsignal akustisch beim Fahren, schließt durch Eigengewicht', frage, { modell: true, laden: () => wortModell });
  assert.equal(g.punkte, 10, JSON.stringify(g));
  assert.equal(g.fehlt.length, 0);
});
