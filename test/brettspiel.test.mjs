import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ZIEL, PANNEN, LEITERN, KABEL, artVon, bereichVon, passt, frageFuer, neuesSpiel, wuerfeln, ziehen, antworten, weiter, schritte, platzierung, brauchbar } from '../src/brettspiel.js';
import { PUNKTE, KABELWEG, FIGUREN } from '../src/brett/punkte.js';
import { BASIS_ITEMS } from '../src/data/basis.js';
import { zufallAus } from '../src/spiele.js';
import { fachVon } from '../src/data/faecher.js';

const zwei = () => neuesSpiel([{ name: 'A', figur: 'antje' }, { name: 'B', figur: 'fisch' }]);
const auf = (feld, mehr = {}) => {
  const s = zwei();
  s.spieler[0].feld = feld;
  return { ...s, ...mehr };
};

test('Brett: jedes Feld hat einen Punkt, jedes Kabel einen Weg, jede Figur ein Bild', () => {
  assert.equal(PUNKTE.length, ZIEL + 1);
  for (const [x, y] of PUNKTE) assert.ok(x > 0 && x < 100 && y > 0 && y < 100);
  for (const k of Object.keys(KABEL)) assert.ok(KABELWEG[k].length > 5, k);
  for (const [v, n] of Object.entries(LEITERN)) assert.ok(n > v);
  for (const [v, n] of Object.entries(KABEL)) assert.ok(n < v);
  assert.equal(Object.keys(FIGUREN).length, 6);
  for (const id of Object.keys(FIGUREN)) assert.ok(readFileSync(new URL(`../src/brett/figur-${id}.webp`, import.meta.url)).length > 5000);
  assert.deepEqual([0, 2, 7, 13, 18, 12, 27].map(artVon), ['frei', 'leiter', 'panne', 'pause', 'kabel', 'frage', 'ziel']);
  assert.deepEqual([0, 12, 19, 27].map((f) => bereichVon(f).name), ['Lager', 'Aufbau', 'Soundcheck', 'Show']);
});

test('Fragen: nur aus dem Bestand, passend zum Bereich, keine doppelt, bis alle durch sind', () => {
  const it = frageFuer(BASIS_ITEMS, 12, [], zufallAus(3));
  assert.ok(BASIS_ITEMS.includes(it) && passt(it));
  assert.ok(['montage', 'elektro'].includes(fachVon(it.lf, it.topic)));
  const gut = BASIS_ITEMS.filter(passt).slice(0, 3);
  const benutzt = [];
  for (let i = 0; i < 3; i++) benutzt.push(frageFuer(gut, 1, benutzt).id);
  assert.equal(new Set(benutzt).size, 3);
  assert.ok(frageFuer(gut, 1, benutzt), 'danach geht es von vorn los');
  const naechstes = neuesSpiel([{ name: 'A' }, { name: 'B' }], benutzt.slice(0, 2));
  assert.equal(frageFuer(gut, 1, naechstes.benutzt).id, benutzt[2], 'im nächsten Spiel zuerst, was noch nicht dran war');
  assert.equal(frageFuer([], 1), null);
});

test('Frage: richtig bringt zwei Felder, falsch bleibt stehen und wird gemerkt', () => {
  const s = ziehen(auf(8), 4, BASIS_ITEMS, zufallAus(1));
  assert.equal(s.spieler[0].feld, 12);
  const it = BASIS_ITEMS.find((x) => x.id === s.ereignis.id);
  assert.deepEqual([...s.ereignis.optionen].sort(), [...it.options].sort());
  assert.equal(weiter(s), s, 'ohne Antwort geht es nicht weiter');
  assert.equal(ziehen(s, 3, BASIS_ITEMS), s, 'kein zweiter Wurf');
  const ja = weiter(antworten(s, it.a, it.a));
  assert.equal(ja.spieler[0].feld, 14);
  assert.equal(ja.ereignis, null, 'das neue Feld löst nichts aus');
  assert.equal(ja.dran, 1);
  const b = antworten(s, 'x', it.a);
  assert.equal(antworten(b, it.a, it.a), b, 'nur eine Antwort');
  const nein = weiter(b);
  assert.equal(nein.spieler[0].feld, 12);
  assert.deepEqual(nein.spieler[0].fehler, [it.id]);
});

test('Leiter, Kabel, Panne und Pause', () => {
  assert.equal(weiter(ziehen(auf(0), 2, [])).spieler[0].feld, 10);
  assert.equal(weiter(ziehen(auf(15), 3, [])).spieler[0].feld, 11);
  PANNEN.forEach((k, i) => assert.equal(weiter(ziehen(auf(3), 4, [], () => (i + 0.5) / PANNEN.length)).spieler[0].feld, 7 + k.um));
  const pause = weiter(ziehen(auf(10), 3, []));
  assert.equal(pause.dran, 1);
  const danach = weiter(ziehen(pause, 3, []));
  assert.equal(danach.dran, 1, 'A setzt aus');
  assert.deepEqual(danach.ausgesetzt, [0]);
  assert.equal(weiter(ziehen({ ...danach }, 2, [])).dran, 0);
});

test('Ziel: nicht genau treffen, auch über eine richtige Antwort, gleicher Platz bei gleichem Feld', () => {
  const s = ziehen(auf(25), 6, []);
  assert.equal(s.sieger, 0);
  assert.equal(s.spieler[0].feld, ZIEL);
  assert.equal(ziehen(s, 1, []), s);
  const drei = neuesSpiel(['A', 'B', 'C'].map((name) => ({ name })));
  drei.spieler[2].feld = 5;
  assert.deepEqual(platzierung(drei).map((p) => [p.name, p.platz]), [['C', 1], ['A', 2], ['B', 2]]);
  assert.deepEqual(schritte(3, 6), [4, 5, 6]);
  assert.deepEqual(schritte(7, 5), [6, 5]);
});

test('Ganze Spiele kommen an, und jeder Zwischenstand lässt sich speichern', () => {
  let zuege = 0;
  for (let n = 0; n < 200; n++) {
    const rnd = zufallAus(n);
    let s = neuesSpiel(Array.from({ length: 2 + (n % 5) }, (_, i) => ({ name: 'P' + i })));
    let i = 0;
    while (s.sieger === null) {
      assert.ok(++i < 1000, 'Spiel ' + n + ' endet nicht');
      assert.ok(brauchbar(JSON.parse(JSON.stringify(s))));
      const w = wuerfeln(rnd);
      assert.ok(w >= 1 && w <= 6);
      s = ziehen(s, w, BASIS_ITEMS, rnd);
      if (s.ereignis && s.ereignis.art === 'frage') s = antworten(s, rnd() < 0.6 ? 'ja' : 'nein', 'ja');
      s = weiter(s);
    }
    assert.ok(!brauchbar(s), 'beendete Spiele gehen nicht weiter');
    zuege += i / s.spieler.length;
  }
  assert.ok(zuege / 200 > 4 && zuege / 200 < 14, 'Runden je Spiel: ' + zuege / 200);
});

test('gegen Freunde: zeigt genau die Züge, die man noch nicht gesehen hat', async () => {
  const { anfang, naechsterZug } = await import('../src/brettspiel.js');
  const brett = {
    nr: 4,
    spieler: [{ feld: 3 }, { feld: 12 }, { feld: 0 }],
    zuege: [
      { nr: 1, wer: 0, art: 'frei', von: 0, auf: 3, nach: 3 },
      { nr: 2, wer: 1, art: 'leiter', von: 0, auf: 2, nach: 10 },
      { nr: 3, wer: 2, art: 'verpasst', von: 0, auf: 0, nach: 0 },
      { nr: 4, wer: 1, art: 'frage', von: 10, auf: 12 },
    ],
  };
  // Ohne Merker: alles nach dem eigenen letzten Zug
  let s = anfang(brett, 0);
  assert.deepEqual(s, { gezeigt: { nr: 1, teil: false }, felder: [3, 0, 0] });
  assert.equal(naechsterZug(brett, s.gezeigt).nr, 2);
  s = anfang(brett, 0, 2);
  assert.deepEqual(s.felder, [3, 10, 0]);
  // Offene Frage: der Weg dorthin nur einmal, danach erst wieder, wenn sie beantwortet ist
  assert.equal(naechsterZug(brett, { nr: 3, teil: false }).nr, 4);
  assert.equal(naechsterZug(brett, { nr: 3, teil: true }), null);
  brett.zuege[3].nach = 14;
  assert.equal(naechsterZug(brett, { nr: 3, teil: true }).nr, 4);
  delete brett.zuege[3].nach;
  // Die eigene offene Frage steht sofort da
  assert.deepEqual(anfang(brett, 1), { gezeigt: { nr: 3, teil: true }, felder: [3, 12, 0] });
});
