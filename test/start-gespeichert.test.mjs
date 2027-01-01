// Start mit dem auf dem Gerät gespeicherten Stand (src/store.js). Ohne IndexedDB liegt er im localStorage, so auch hier.
import test from 'node:test';
import assert from 'node:assert/strict';
import { einstellungenNachtragen } from '../src/einstellungen-mischen.js';

const ls = new Map();
globalThis.localStorage = new Proxy(
  { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => void ls.set(k, String(v)), removeItem: (k) => void ls.delete(k) },
  { ownKeys: () => [...ls.keys()], getOwnPropertyDescriptor: (_, k) => ({ value: ls.get(k), enumerable: true, configurable: true }) },
);
const { Store } = await import('../src/store.js');
const KEY = 'pruefungsplaner:token';

// Kleiner Planer-Server: ein Konto, zählt die Anfragen
function server() {
  const s = { rev: 3, settings: { antje: true, minuten: 20 }, lists: { state: {} }, stand: 7, aufgaben: [{ id: 'a', type: 'card', lf: 'lf1', q: 'F', a: 'A', version: 1 }], netz: true, ok: true, log: [] };
  globalThis.fetch = async (url, init) => {
    const pfad = new URL(url).pathname.replace('/api/lernen/', '');
    s.log.push(init.method + ' ' + pfad);
    if (!s.netz) throw new TypeError('Load failed');
    const aus = (status, x) => new Response(JSON.stringify(x), { status });
    if (!s.ok) return aus(401, { error: 'Bitte anmelden' });
    if (pfad === 'ich') return aus(200, { konto: { id: 'k1', name: 'Momo', rolle: 'lernen' }, freigabe: true, berufe: ['vt'] });
    if (pfad === 'stand') return aus(200, { aufgaben: s.stand, fortschritt: s.rev });
    if (pfad === 'aufgaben') return aus(200, { stand: s.stand, aufgaben: s.aufgaben, korrekturen: [] });
    if (pfad === 'fortschritt' && init.method === 'GET') return aus(200, { rev: s.rev, settings: s.settings, lists: s.lists });
    const b = JSON.parse(init.body);
    for (const c of b.aenderungen) c.wert === null ? delete s.lists[c.liste][c.id] : ((s.lists[c.liste] ||= {})[c.id] = { ...c.wert, id: c.id });
    if (b.settings) s.settings = b.settings;
    return aus(200, { rev: ++s.rev });
  };
  return s;
}
const aus = (s) => (clearInterval(s.timer), clearTimeout(s.flushTimer), clearTimeout(s.cacheTimer));
const ruhe = async (s) => {
  for (let i = 0; i < 200 && (s.syncing || s.inflight || !s.abgeglichen); i++) await new Promise((ok) => setTimeout(ok, 5));
};
async function starte() {
  const s = new Store();
  await s.startServer();
  await ruhe(s);
  return s;
}
// Einmal gestartet, gespeichert und geschlossen
async function vorbereitet(t) {
  ls.clear();
  ls.set('pruefungsplaner:server', 'http://planer.test');
  ls.set(KEY, 'token-1');
  const srv = server();
  const s = await starte();
  await s.flush(); // gesehene Fassungen der Aufgaben
  await ruhe(s);
  await s.sichern();
  aus(s);
  srv.log.length = 0;
  return srv;
}

test('Zweiter Start: nichts Großes laden, wenn sich nichts geändert hat', async () => {
  const srv = await vorbereitet();
  const s = await starte();
  aus(s);
  assert.equal(s.mode, 'server');
  assert.equal(s.konto.name, 'Momo');
  assert.equal(s.tasks.length, 1);
  assert.deepEqual(srv.log.sort(), ['GET ich', 'GET stand']);
});

test('Ohne Netz startet die App mit dem gespeicherten Stand', async () => {
  const srv = await vorbereitet();
  srv.netz = false;
  const s = await starte();
  aus(s);
  assert.equal(s.mode, 'server');
  assert.match(s.note, /^Offline/);
});

test('Neuer Lernstand und neue Aufgaben vom Server kommen an', async () => {
  const srv = await vorbereitet();
  srv.lists.state.a = { id: 'a', box: 4 };
  srv.rev++;
  srv.stand++;
  srv.aufgaben = [...srv.aufgaben, { id: 'b', type: 'card', lf: 'lf1', q: 'G', a: 'B', version: 1 }];
  const s = await starte();
  aus(s);
  assert.equal(s.data.state.a.box, 4);
  assert.equal(s.tasks.length, 2);
});

test('Korrektur, die ein anderes Gerät schon gesehen hat, setzt den Lernstand nicht noch einmal zurück', async () => {
  const srv = await vorbereitet();
  srv.aufgaben = [{ ...srv.aufgaben[0], version: 2 }];
  srv.stand++;
  srv.settings = { ...srv.settings, taskVersions: { a: 2 } };
  srv.lists.state.a = { id: 'a', box: 2 };
  srv.rev++;
  const s = await starte();
  await s.flush();
  await ruhe(s);
  aus(s);
  assert.equal(s.data.state.a.box, 2);
  assert.equal(srv.lists.state.a.box, 2);
  assert.deepEqual(srv.settings.taskVersions, { a: 2 });
});

test('Offline Gelerntes kommt beim nächsten Start an, Änderungen eines anderen Geräts bleiben', async () => {
  const srv = await vorbereitet();
  srv.netz = false;
  const a = await starte();
  a.put('state', 'a', { box: 1 });
  a.putSettings({ minuten: 45 });
  await a.sichern();
  aus(a);
  srv.netz = true;
  srv.settings = { ...srv.settings, outfit: 'neu' };
  srv.lists.state.x = { id: 'x', box: 5 };
  srv.rev++;
  const s = await starte();
  aus(s);
  assert.equal(srv.lists.state.a.box, 1);
  assert.equal(srv.settings.minuten, 45);
  assert.equal(srv.settings.outfit, 'neu');
  assert.equal(s.data.settings.outfit, 'neu');
  assert.equal(s.data.state.x.box, 5);
  assert.equal(s.data.state.a.box, 1);
});

test('Gerade Gesendetes gilt beim Speichern noch als offen', async () => {
  const srv = await vorbereitet();
  const s = await starte();
  s.put('state', 'a', { box: 3 });
  const senden = s.flush();
  await s.sichern();
  await senden;
  aus(s);
  const c = JSON.parse(ls.get('pruefungsplaner:server-cache:k1'));
  assert.deepEqual(c.pending.map((p) => p.id), ['a']);
  assert.equal(srv.lists.state.a.box, 3);
});

test('Andere Anmeldung: gespeicherter Stand gilt nicht, alles kommt vom Server', async () => {
  const srv = await vorbereitet();
  ls.set(KEY, 'token-2');
  const s = await starte();
  aus(s);
  assert.ok(srv.log.includes('GET fortschritt') && srv.log.includes('GET aufgaben'));
  assert.equal(s.mode, 'server');
});

test('Abgelaufene Anmeldung führt zum Anmelden', async () => {
  const srv = await vorbereitet();
  srv.ok = false;
  const s = await starte();
  aus(s);
  assert.equal(s.mode, 'login');
  assert.equal(ls.has(KEY), false);
});

test('Einstellungen nachtragen: nur eigene Änderungen, Spielstand zusammengerechnet', () => {
  const basis = { minuten: 20, vorrat: { schutz: 2, joker: 1 }, aus: ['x'], gamification: { xp: 100, xpTage: { '2026-12-30': 100 } } };
  const server = { minuten: 20, outfit: 'neu', vorrat: { schutz: 1, joker: 1 }, aus: ['x'], gamification: { xp: 150, xpTage: { '2026-12-30': 100, '2026-12-31': 50 } } };
  const meine = { minuten: 30, vorrat: { schutz: 2, joker: 0 }, gamification: { xp: 130, xpTage: { '2026-12-30': 100, '2027-01-01': 30 } } };
  const r = einstellungenNachtragen(server, meine, basis);
  assert.equal(r.minuten, 30);
  assert.equal(r.outfit, 'neu');
  assert.deepEqual(r.vorrat, { schutz: 1, joker: 0 });
  assert.equal('aus' in r, false);
  assert.equal(r.gamification.xp, 180);
});
