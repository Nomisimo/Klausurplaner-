import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseImport, normLf, safeSvg, filterItems, herkunft, gruppen } from '../src/importformat.js';
import { FIELDS } from '../src/data/curriculum.js';
import { FORMULAS } from '../src/data/formulas.js';

test('Beispieldatei ist fehlerfrei und deckt alle Typen ab', () => {
  const r = parseImport(fs.readFileSync(new URL('../docs/beispiel-aufgaben.json', import.meta.url), 'utf8'));
  assert.deepEqual(r.fehler, []);
  assert.deepEqual(r.hinweise, []);
  assert.equal(r.items.length, 7);
  assert.deepEqual(r.items.map((i) => i.type), ['mc', 'card', 'open', 'card', 'card', 'open', 'verbinden']);
  const sz = r.items.filter((i) => i.kontext);
  assert.equal(sz.length, 2);
  assert.equal(sz[0].diagram, 'drehstrom');
  assert.equal(sz[0].quelle, 'DIN VDE 0100-711');
  assert.ok(sz[0].calc && !sz[1].calc);
  assert.equal(r.items[0].id, 'x.beispiel.rig-001');
  assert.equal(r.items[0].options[0], r.items[0].a);
  assert.equal(herkunft(r.items[0]), 'Quelle: DGUV Regel 109-005 · Autor: Beispiel (Mensch)');
});

test('Fehler werden je Aufgabe gemeldet, gute Aufgaben trotzdem übernommen', () => {
  const r = parseImport({
    autor: 'Lea', agent: 'ChatGPT',
    aufgaben: [
      { typ: 'auswahl', lf: 'LF 4', thema: 'x', frage: 'f', antwort: 'a', falsch: ['b'] },
      { typ: 'karte', lf: 'lf99', thema: 'x', frage: 'f', antwort: 'a' },
      { typ: 'karte', lf: 8, thema: 'Pegel und Dezibel', frage: 'Was sind +6 dB?', antwort: 'doppelter Schalldruck', grafik: { typ: 'unbekannt' } },
    ],
  });
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].lf, 'lf8');
  assert.equal(r.fehler.length, 2);
  assert.match(r.fehler[0], /falsche Antworten/);
  assert.ok(r.hinweise.some((h) => /Grafik-Typ/.test(h)));
  assert.match(parseImport('Hier ist die Datei: {').fehler[0], /kein gültiges JSON/);
  assert.match(parseImport({ aufgaben: [] }).fehler[0], /autor/);
  assert.equal(parseImport('```json\n{"autor":"A","agent":"B","aufgaben":[]}\n```').fehler.length, 0);
});

test('SVG ohne Skripte und Links, LF-Schreibweisen, Auswahl nach Autor und Agent', () => {
  assert.ok(safeSvg('<svg viewBox="0 0 10 10"><rect width="5" height="5"/><use href="#a"/></svg>'));
  assert.equal(safeSvg('<svg><script>alert(1)</script></svg>'), '');
  assert.equal(safeSvg('<svg><rect onclick="x()"/></svg>'), '');
  assert.equal(safeSvg('<svg><image href="https://x/y.png"/></svg>'), '');
  assert.equal(normLf('Lernfeld 10'), 'lf10');
  assert.equal(normLf('WiSo'), 'wiso');
  const items = [
    { id: 'b1', src: 'basis' },
    { id: 'x1', src: 'import', autor: 'Lea', agent: 'ChatGPT' },
    { id: 'x2', src: 'import', autor: 'Ben', agent: 'Claude' },
    { id: 'c1', src: 'material' },
  ];
  assert.deepEqual(filterItems(items, ['agent:ChatGPT']).map((i) => i.id), ['b1', 'x2', 'c1']);
  assert.deepEqual(filterItems(items, ['autor:Grundbestand', 'autor:Ben']).map((i) => i.id), ['x1', 'c1']);
  assert.deepEqual(gruppen(items).agenten.map((g) => [g.name, g.n]), [['Claude', 2], ['ChatGPT', 1]]);
});

test('Format-Beschreibung nennt alle Lernfelder, Themen und Formeln der App', () => {
  const md = fs.readFileSync(new URL('../docs/AUFGABEN-FORMAT.md', import.meta.url), 'utf8');
  for (const f of FIELDS) {
    assert.ok(md.includes('`' + f.id + '`'), f.id);
    for (const t of f.topics) assert.ok(md.includes(t), t);
  }
  for (const f of FORMULAS) assert.ok(md.includes('`' + f.key + '`'), f.key);
});

test('Datei kann Aufgaben verbergen und wieder zeigen, auch ohne neue Aufgaben', () => {
  const kopf = { format: 'pruefungsplaner-aufgaben', version: 1, autor: 'Lea', agent: 'Mensch' };
  const r = parseImport({ ...kopf, verbergen: ['x.lea.a', 'x.lea.a', ' x.lea.b '], zeigen: [] });
  assert.deepEqual([r.fehler, r.items, r.verbergen, r.zeigen], [[], [], ['x.lea.a', 'x.lea.b'], undefined]);
  assert.match(parseImport({ ...kopf, aufgaben: [], verbergen: 'x.lea.a' }).fehler[0], /Liste von ids/);
  assert.match(parseImport(kopf).fehler[0], /Liste "aufgaben"/);
});
