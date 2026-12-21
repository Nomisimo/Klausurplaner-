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
