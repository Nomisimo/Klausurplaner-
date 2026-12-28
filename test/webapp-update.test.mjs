import test from 'node:test';
import assert from 'node:assert/strict';

const speicher = { 'pruefungsplaner:server': 'https://planer.example.org', 'pruefungsplaner:token': 't' };
globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => (speicher[k] = v), removeItem: (k) => delete speicher[k] };
let antwort;
const anfragen = [];
globalThis.fetch = async (u, init) => {
  anfragen.push(`${init.method} ${u.replace('https://planer.example.org', '')}`);
  const [status, body] = antwort;
  return new Response(JSON.stringify(body), { status });
};
const { suchen, aktualisieren, zustand } = await import('../src/webapp-update.js');
const stand = { app: { installiert: '0.15.0', neueste: '0.16.0', neu: true }, server: { installiert: '0.13.0', neueste: '0.13.0', neu: false } };

test('Web-App-Update: älterer Server, Netzfehler beim Start, suchen und einspielen', async () => {
  antwort = [404, { error: 'Not found' }];
  await suchen();
  assert.equal(zustand().alt, true);
  assert.equal(zustand().fehler, '');

  antwort = [502, { error: 'GitHub ist vom Server aus nicht erreichbar' }];
  await suchen({ still: true });
  assert.equal(zustand().fehler, '');
  await suchen({ frisch: true });
  assert.match(zustand().fehler, /GitHub/);
  assert.equal(anfragen.at(-1), 'GET /api/lernen/app/update?frisch=1');

  antwort = [200, stand];
  await suchen();
  assert.equal(zustand().alt, false);
  assert.equal(zustand().stand.app.neu, true);

  // Fehlschlag: Der Knopf bleibt für einen neuen Versuch
  antwort = [502, { error: 'Prüfsumme' }];
  await aktualisieren();
  assert.deepEqual([zustand().fehler, zustand().laeuft, zustand().stand.app.neu], ['Prüfsumme', '', true]);

  antwort = [200, { ok: true, geaendert: true, version: '0.16.0', vorher: '0.15.0' }];
  await aktualisieren();
  assert.equal(anfragen.at(-1), 'POST /api/lernen/app/update');
  assert.deepEqual([zustand().fertig, zustand().fehler, zustand().stand.app.installiert, zustand().stand.app.neu], ['0.16.0', '', '0.16.0', false]);
});
