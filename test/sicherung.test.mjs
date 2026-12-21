import test from 'node:test';
import assert from 'node:assert/strict';
import { zusammenfassung, zusammenfassungText, FORMAT, zielAnmelden, pruefen, einspielen, startZuordnung, zuordnungCheck } from '../src/sicherung.js';

const s = {
  format: FORMAT, version: 1, erstellt: '2026-12-21T08:00:00Z', von: 'Momo',
  konten: [{ id: 'k1', name: 'Momo', rolle: 'admin' }, { id: 'k2', name: 'Lea', rolle: 'lernen' }],
  aufgaben: { stand: 3, aufgaben: { a1: {}, a2: {} } }, fortschritt: { k2: {} }, meldungen: [{}],
};

test('Zusammenfassung zählt Konten, Aufgaben und Lernstände', () => {
  const z = zusammenfassung(s);
  assert.deepEqual([z.konten, z.admins, z.aufgaben, z.lernstaende, z.meldungen], [2, 1, 2, 1, 1]);
  assert.match(zusammenfassungText(z), /^2 Konten \(1 Admin\), 2 Aufgaben, 1 Lernstände, 1 Meldungen/);
  assert.throws(() => zusammenfassung({ aufgaben: [] }), /keine Sicherung/);
});

test('Ziel: meldet sich am anderen Server als Admin an, prüft und spielt ein', async () => {
  const aufrufe = [];
  const req = async (base, tok, method, path, body) => {
    aufrufe.push([base, tok, path, body]);
    if (path === '/api/lernen/anmelden') return { token: 'T', konto: { rolle: body.name === 'Admin' ? 'admin' : 'lernen' } };
    return { ok: true };
  };
  const ziel = await zielAnmelden({ url: 'planer-neu.example.de/lernen', name: 'Admin', passwort: 'x' }, req);
  assert.equal(ziel.base, 'https://planer-neu.example.de');
  await pruefen(ziel, s, req);
  await einspielen(ziel, s, { k1: 'neu' }, false, req);
  await ziel.abmelden();
  assert.deepEqual(aufrufe.map((a) => a[2]), ['/api/lernen/anmelden', '/api/lernen/sicherung/pruefen', '/api/lernen/sicherung', '/api/lernen/abmelden']);
  assert.equal(aufrufe[2][1], 'T');
  assert.deepEqual(aufrufe[2][3].zuordnung, { k1: 'neu' });

  aufrufe.length = 0;
  await assert.rejects(zielAnmelden({ url: 'https://planer-neu.example.de', name: 'Lea', passwort: 'x' }, req), /Admin-Konto/);
  assert.deepEqual(aufrufe.map((a) => a[2]), ['/api/lernen/anmelden', '/api/lernen/abmelden']);
  await assert.rejects(zielAnmelden({ url: 'https://a.de/', name: 'Admin', passwort: 'x', eigeneUrl: 'https://a.de' }, req), /dieser Server/);
  assert.throws(() => pruefen(ziel, {}, req), /keine Sicherung/);
});

test('Zuordnung: zählt und warnt bei vergebenen Namen und doppelten Zielen', () => {
  const konten = [{ id: 'q1', name: 'Lea', vorschlag: 'h1' }, { id: 'q2', name: 'Tom', vorschlag: 'neu' }, { id: 'q3', name: 'Ali', vorschlag: 'neu' }];
  const hier = [{ id: 'h1', name: 'lea' }, { id: 'h2', name: 'Max' }];
  const z = startZuordnung(konten);
  assert.deepEqual(z, { q1: 'h1', q2: 'neu', q3: 'neu' });
  const c = zuordnungCheck(konten, hier, z);
  assert.deepEqual([c.neu, c.zusammen, c.aus, c.fehler.length], [2, 1, 0, 0]);
  const c2 = zuordnungCheck(konten, hier, { q1: 'neu', q2: 'h1', q3: 'aus' });
  assert.match(c2.fehler[0], /Lea/);
  assert.equal(c2.aus, 1);
  const c3 = zuordnungCheck(konten, hier, { q1: 'h1', q2: 'h1', q3: 'h2' });
  assert.match(c3.doppelt[0], /Lea und Tom landen beide bei lea/);
});

import { teilSicherung, sicherungHolen, zuordnungSenden, lernstandAenderungen, lernstandMitnehmen } from '../src/sicherung.js';

const alt = {
  '/api/lernen/ich': { konto: { id: 'k1', name: 'Momo', rolle: 'admin' } },
  '/api/lernen/konten': [{ id: 'k1', name: 'Momo', rolle: 'admin' }, { id: 'k2', name: 'Lea', rolle: 'lernen' }],
  '/api/lernen/aufgaben': { stand: 5, aufgaben: [{ id: 'a1', type: 'card', q: 'F', a: 'A', version: 2, vonId: 'k2' }], korrekturen: [{ id: 'a1' }], meineSterne: { a1: 5 } },
  '/api/lernen/meldungen': [{ id: 'm1', aufgabe: 'a1' }],
  '/api/lernen/fortschritt': { rev: 3, settings: { x: 1 }, lists: { state: { a1: { box: 2 } } } },
};
const altGet = async (p) => {
  if (p in alt) return alt[p];
  throw Object.assign(new Error('Not found'), { status: 404 });
};

test('Alter Server: Teil-Sicherung aus den alten Schnittstellen', async () => {
  const s = await sicherungHolen(altGet);
  assert.equal(s.teilweise, true);
  assert.equal(zusammenfassung(s).konten, 2);
  assert.equal(s.konten[0].hash, undefined);
  assert.equal(s.aufgaben.aufgaben.a1.vonId, 'k2');
  assert.deepEqual(s.bewertungen, { a1: { k1: 5 } });
  assert.deepEqual(Object.keys(s.fortschritt), ['k1']);
  assert.deepEqual(s.inhalte, {});
  // Neuer Server: volle Sicherung
  const voll = await sicherungHolen(async () => ({ format: FORMAT, konten: [] }));
  assert.equal(voll.teilweise, undefined);
  await assert.rejects(sicherungHolen(async () => { throw Object.assign(new Error('weg'), { status: 0 }); }), /weg/);
});

test('Zuordnung senden: Konten ohne Passwort bekommen ihr Start-Passwort', async () => {
  const s = await teilSicherung(altGet);
  assert.deepEqual(zuordnungSenden(s, { k1: 'neu', k2: 'h5' }, { k1: 'start-123' }), { k1: { passwort: 'start-123' }, k2: 'h5' });
  assert.deepEqual(zuordnungSenden(s, { k1: 'neu', k2: 'aus' }), { k1: { passwort: '' }, k2: 'aus' });
  const voll = { konten: [{ id: 'q', hash: 'x' }] };
  assert.deepEqual(zuordnungSenden(voll, { q: 'neu' }), { q: 'neu' });
});

test('Lernstand mitnehmen: Neueres auf dem Ziel bleibt, Fehlendes kommt dazu', async () => {
  const ziel = { lists: { state: { a1: { box: 5, last: '2026-12-21' }, a2: { box: 1, last: '2026-12-01' } }, days: { d1: { n: 3, ok: 9 } } } };
  const quelle = { lists: { state: { a1: { box: 2, last: '2026-12-10' }, a2: { box: 4, last: '2026-12-15' }, a3: { box: 1, id: 'a3' } }, days: { d1: { n: 7, ok: 2 } }, cards: { c1: { q: 'x' } } } };
  const a = lernstandAenderungen(ziel, quelle);
  const m = Object.fromEntries(a.map((x) => [`${x.liste}/${x.id}`, x.wert]));
  assert.deepEqual(Object.keys(m).sort(), ['cards/c1', 'days/d1', 'state/a2', 'state/a3']);
  assert.deepEqual(m['days/d1'], { n: 7, ok: 9 });
  assert.equal(m['state/a3'].id, undefined);
  assert.deepEqual(lernstandAenderungen(ziel, ziel), []);

  const aufrufe = [];
  const req = async (base, tok, method, path, body) => {
    aufrufe.push([method, path, body]);
    if (path === '/api/lernen/anmelden') return { token: 'T', konto: { rolle: 'lernen' } };
    if (path === '/api/lernen/fortschritt' && method === 'GET') return { rev: 1, settings: {}, lists: {} };
    if (path === '/api/lernen/aufgaben') return { aufgaben: [{ id: 'a1' }], meineSterne: {} };
    return { ok: true };
  };
  const r = await lernstandMitnehmen(altGet, { url: 'neu.example.de', name: 'Lea', passwort: 'x' }, req);
  assert.deepEqual([r.eintraege, r.sterne], [1, 1]);
  const post = aufrufe.find((x) => x[0] === 'POST' && x[1] === '/api/lernen/fortschritt');
  assert.deepEqual(post[2].settings, { x: 1 });
  assert.ok(aufrufe.some((x) => x[1] === '/api/lernen/aufgaben/a1/bewertung'));
  assert.equal(aufrufe.at(-1)[1], '/api/lernen/abmelden');
});
