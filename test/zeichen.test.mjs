import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZEICHEN, zeichenById, ZEICHEN_EINTRAEGE } from '../src/data/zeichen.js';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { FIELDS } from '../src/data/curriculum.js';
import { parseImport, safeSvg } from '../src/importformat.js';
import { optionBilder, optionName, istBildfrage } from '../src/zeichenbild.js';
import { waehleVariante, waehleForm } from '../src/varianten.js';
import { formAus, aufgabeAus, aenderungen } from '../src/editor-form.js';
import { lexikonAusAufgaben } from '../src/lexikon.js';
import { practiceSet, imLernplan } from '../src/srs.js';

const datei = (aufgaben) => parseImport({ format: 'pruefungsplaner-aufgaben', version: 1, autor: 'A', agent: 'B', aufgaben });
const wahl = {
  id: 'sk', typ: 'auswahl', lf: 'lf2', thema: 'Schutzmaßnahmen', frage: 'Was bedeutet dieses Zeichen?', antwort: 'Schutzklasse II', falsch: ['Schutzklasse I', 'Schutzklasse III'],
  erklaerung: 'x', quelle: 'y', grafik: { typ: 'zeichen', werte: { id: 'sk2' } },
  varianten: [{ frage: 'Welches Symbol steht für Schutzklasse II?', antwort: 'Quadrate', falsch: ['Erde', 'Raute'], bilder: { Quadrate: 'sk2', Erde: 'sk1', Raute: 'sk3' } }],
};

test('Zeichenkatalog: eindeutig, vollständig, sauberes SVG, gültige Themen und Verwechslungen', () => {
  assert.equal(new Set(ZEICHEN.map((z) => z.id)).size, ZEICHEN.length);
  for (const z of ZEICHEN) {
    assert.ok(z.name && z.aussehen && z.info, z.id);
    assert.ok(safeSvg(z.svg), `${z.id}: SVG`);
    assert.ok(!/<title/.test(z.svg), `${z.id}: Titel verrät die Lösung`);
    assert.ok(FIELDS.find((f) => f.id === z.lf).topics.includes(z.thema), `${z.id}: ${z.thema}`);
    // Von den Brandklassen gibt es nur drei Piktogramme
    const n = z.gruppe === 'brandklassen-piktogramme' ? 2 : 3;
    assert.equal(z.aehnlich.length, n, z.id);
    const alle = [z, ...z.aehnlich.map((id) => zeichenById[id])];
    assert.ok(alle.every((x) => x && x.gruppe === z.gruppe), z.id);
    assert.equal(new Set(alle.map((x) => x.name)).size, n + 1, z.id);
    assert.equal(new Set(alle.map((x) => x.aussehen)).size, n + 1, z.id);
  }
  const ids = new Set(NACHSCHLAGEWERK.map((e) => e.id));
  assert.equal(ids.size, NACHSCHLAGEWERK.length);
  for (const e of ZEICHEN_EINTRAEGE) for (const s of e.siehe) assert.ok(ids.has(s), `${e.id} → ${s}`);
});

test('Import: Zeichen als Grafik und Bilder als Antworten', () => {
  const { items: [it], fehler, hinweise } = datei([wahl]);
  assert.deepEqual([fehler, hinweise], [[], []]);
  assert.deepEqual([it.diagram, it.dd], ['zeichen', { id: 'sk2' }]);
  assert.deepEqual(it.varianten[0].optionBilder, { Quadrate: 'sk2', Erde: 'sk1', Raute: 'sk3' });
  assert.match(datei([{ ...wahl, grafik: { typ: 'zeichen', werte: { id: 'gibtsnicht' } } }]).fehler[0], /gibt es nicht/);
  // Fehlt ein Bild, bleibt es bei Text: ein einzelnes Bild würde die Lösung verraten
  const halb = datei([{ ...wahl, bilder: { 'Schutzklasse II': 'sk2' } }]);
  assert.equal(halb.items[0].optionBilder, undefined);
  assert.match(halb.hinweise[0], /bilder/);
});

test('Variante mit Bildern zeigt nicht die Grafik der Aufgabe, denn die wäre die Lösung', () => {
  const [it] = datei([wahl]).items;
  const v = waehleVariante(it, null, () => 0.99);
  assert.equal(v.variante, 1);
  assert.equal(v.diagram, undefined);
  assert.equal(v.dd, undefined);
  assert.ok(optionBilder(v));
  assert.equal(optionName(v, 'Quadrate'), zeichenById.sk2.name);
  const sitzt = { fsrs: { stability: 30 } };
  assert.equal(waehleForm(v, sitzt, () => 0).type, 'mc');
  // Das Original kann später frei gefragt werden, das Bild bleibt
  const frei = waehleForm(waehleVariante(it, null, () => 0), sitzt, () => 0);
  assert.deepEqual([frei.type, frei.diagram], ['card', 'zeichen']);
});

test('Editor behält Bilder, auch wenn sich ein Antworttext ändert', () => {
  const [it] = datei([{ ...wahl, grafik: undefined, varianten: undefined, bilder: { 'Schutzklasse II': 'sk2', 'Schutzklasse I': 'sk1', 'Schutzklasse III': 'sk3' } }]).items;
  const f = formAus(it);
  assert.equal(f.bilder, 'sk2\nsk1\nsk3');
  assert.deepEqual(aenderungen(f, it), {});
  const { aufgabe, fehler } = aufgabeAus({ ...f, a: 'SK II' }, it);
  assert.deepEqual(fehler, []);
  assert.equal(aufgabe.optionBilder['SK II'], 'sk2');
  assert.ok(aufgabeAus({ ...f, bilder: 'sk2' }, it).fehler.length);
});

test('Bildfragen: eigener Übungsfilter, aber keine Zeile im Merkzettel des Themas', () => {
  const items = datei([wahl, { ...wahl, id: 'b' }, { ...wahl, id: 'c' }]).items;
  assert.ok(items.every(istBildfrage));
  assert.deepEqual(lexikonAusAufgaben(items), []);
  const text = { id: 't', type: 'mc', lf: 'lf2', q: 'x', a: 'y', options: ['y', 'z'] };
  assert.equal(practiceSet([...items, text], { state: {} }, { type: 'zeichen' }).length, 3);
  const tafel = { ...text, id: 'tafel', type: 'beschriften', lexikon: ['warnzeichen'] };
  const bauteile = { ...tafel, id: 'bauteile', lexikon: ['dimmer'] };
  assert.deepEqual(practiceSet([tafel, bauteile], { state: {} }, { type: 'zeichen' }).map((it) => it.id), ['tafel']);
});

test('Kern und Zusatz: freiwillige Aufgaben nur beim Üben unter „Symbole“', () => {
  assert.equal(ZEICHEN.filter((z) => z.kern).length, 64);
  const [kern, frei] = datei([wahl, { ...wahl, id: 'frei', zusatz: true }]).items;
  assert.deepEqual([kern, frei].map(imLernplan), [true, false]);
  assert.deepEqual(practiceSet([kern, frei], { state: {} }, {}), [kern]);
  assert.equal(practiceSet([kern, frei], { state: {} }, { type: 'zeichen' }).length, 2);
  // Der Editor behält die Einstellung und kann sie zurücknehmen
  assert.deepEqual(aenderungen(formAus(frei), frei), {});
  assert.equal(aufgabeAus({ ...formAus(frei), zusatz: false }, frei).aufgabe.zusatz, null);
});

test('Aufgaben-Skript baut für jedes Zeichen eine Aufgabe, der Import nimmt alles ohne Hinweis', () => {
  const ordner = mkdtempSync(join(tmpdir(), 'zeichen-'));
  try {
    const ziel = join(ordner, 'zs.json');
    execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/zeichen-aufgaben.mjs', import.meta.url)), ziel, '--autor', 'Test']);
    const { items, fehler, hinweise } = parseImport(readFileSync(ziel, 'utf8'));
    assert.deepEqual([fehler, hinweise], [[], []]);
    for (const z of ZEICHEN) {
      const it = items.find((x) => x.id === `x.test.zs-${z.id}`);
      assert.ok(it, z.id);
      assert.equal(imLernplan(it), z.kern, z.id);
    }
    // Tafeln im Lernplan enthalten nur Kernzeichen, die mit Zusatz-Zeichen bleiben freiwillig
    const roh = JSON.parse(readFileSync(ziel, 'utf8')).aufgaben;
    assert.equal(items.filter((it) => it.zusatz).length, roh.filter((x) => x.zusatz).length);
    assert.ok(items.some((it) => it.type === 'beschriften' && it.zusatz));
    for (const it of items.filter((x) => x.type === 'mc')) {
      for (const x of [it, ...(it.varianten || [])]) assert.equal(new Set(x.options).size, /zs-brand-|zs-praxis-molton/.test(it.id) ? 3 : 4, it.id);
      assert.ok(it.diagram === 'zeichen' || optionBilder(it), it.id);
    }
  } finally {
    rmSync(ordner, { recursive: true });
  }
});
