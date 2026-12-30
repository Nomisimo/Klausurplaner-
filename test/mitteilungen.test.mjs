import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spielstand, aktuelleSerie, TAGES_XP } from '../src/gamification.js';
import { geraetArt, geraetName, moeglich, gleicherSchluessel, schalten, zeitSetzen, zeitOk, zielAusNachricht, einstellungen, ZIELE } from '../src/mitteilungen.js';

// Dieselben Fälle stehen im Planer-Server (test/mitteilungen.test.js, SERIE_FAELLE) gegen src/mitteilungen/fakten.js.
// Ändert sich die Rechnung hier, muss sie dort mit.
const SERIE_FAELLE = [
  { name: 'gestern gezählt', g: { streak: 4, lastStreakDate: '2026-01-14', xpTage: {} }, heute: '2026-01-15', serie: 4, ziel: false },
  { name: 'heute gezählt', g: { streak: 5, lastStreakDate: '2026-01-15', xpTage: { '2026-01-15': 20 } }, heute: '2026-01-15', serie: 5, ziel: true },
  { name: 'vorgestern: verfallen', g: { streak: 9, lastStreakDate: '2026-01-13', xpTage: {} }, heute: '2026-01-15', serie: 0, ziel: false },
  { name: '50 XP heute, noch nicht gezählt', g: { streak: 2, lastStreakDate: '2026-01-14', xpTage: { '2026-01-15': 50 } }, heute: '2026-01-15', serie: 2, ziel: true },
  { name: '49 XP heute', g: { streak: 2, lastStreakDate: '2026-01-14', xpTage: { '2026-01-15': 49 } }, heute: '2026-01-15', serie: 2, ziel: false },
  { name: 'Monatswechsel', g: { streak: 7, lastStreakDate: '2026-02-28', xpTage: {} }, heute: '2026-03-01', serie: 7, ziel: false },
];

test('Mitteilungen: Serie und Tagesziel rechnen wie im Server', () => {
  for (const f of SERIE_FAELLE) {
    const heute = new Date(f.heute + 'T12:00:00');
    const g = spielstand({ gamification: f.g }, {}, heute);
    assert.equal(aktuelleSerie(g, heute), f.serie, f.name);
    // wie truhen.js: Tagesziel geschafft
    assert.equal((g.xpTage[f.heute] || 0) >= TAGES_XP || g.lastStreakDate === f.heute, f.ziel, f.name);
  }
  assert.equal(TAGES_XP, 50, 'Server rechnet mit 50 XP');
  // Ohne gespeicherten Spielstand aus den Lerntagen, ab gestern
  const g = spielstand({}, { '2026-01-13': { n: 3 }, '2026-01-14': { n: 1, ok: 1 }, '2026-01-15': { n: 2 } }, new Date('2026-01-15T12:00:00'));
  assert.equal(g.streak, 2);
});

test('Mitteilungen: jedes Ziel des Servers ist eine Seite der App', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  const profil = fs.readFileSync(new URL('../src/views/Profil.jsx', import.meta.url), 'utf8');
  const freunde = fs.readFileSync(new URL('../src/views/Freunde.jsx', import.meta.url), 'utf8');
  for (const z of ZIELE) {
    const [a, b] = z.split('/');
    if (b) {
      assert.match(profil, new RegExp(`id: '${a}'`), z);
      assert.match(profil, new RegExp(`id: '${b}'`), z);
    } else assert.ok(app.includes(`'${a}'`) || profil.includes(`'${a}'`) || freunde.includes(`'${a}'`), z);
  }
});

test('Mitteilungen: was das Gerät kann', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
  const mm = (an) => () => ({ matches: an });
  assert.deepEqual(geraetArt({ userAgent: iphone }, mm(false)), { ios: true, homescreen: false });
  assert.deepEqual(geraetArt({ userAgent: iphone, standalone: true }, mm(false)), { ios: true, homescreen: true });
  assert.deepEqual(geraetArt({ userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 5 }, mm(true)), { ios: true, homescreen: true }, 'iPad meldet sich als Mac');
  assert.equal(geraetName(iphone), 'iPhone');
  assert.equal(geraetName('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'), 'Android, Chrome');
  assert.equal(geraetName('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36 Edg/131.0'), 'Windows, Edge');
  assert.equal(moeglich({ ppDesktop: {} }), 'desktop');
  assert.equal(moeglich({ navigator: { userAgent: iphone }, matchMedia: () => ({ matches: false }) }), 'ios-home');
  assert.equal(moeglich({ navigator: { userAgent: 'Firefox' } }), 'kein-push', 'nicht vom Server ausgeliefert');
});

test('Mitteilungen: Schlüssel vergleichen, Einstellungen, Uhrzeit, Ziel aus dem Service Worker', () => {
  const k = 'BAEC';
  assert.ok(gleicherSchluessel(new Uint8Array([4, 1, 2]).buffer, k));
  assert.ok(!gleicherSchluessel(new Uint8Array([4, 1, 3]).buffer, k));
  assert.ok(!gleicherSchluessel(null, k));

  let s = {};
  s = { ...s, ...schalten(s, 'lernzeit', false) };
  assert.deepEqual(einstellungen(s), { aus: ['lernzeit'], an: [], zeiten: {} });
  s = { ...s, ...zeitSetzen(s, 'lernzeit', '18:30') };
  s = { ...s, ...schalten(s, 'lernzeit', true) };
  assert.deepEqual(s.mitteilungen, { aus: [], an: [], zeiten: { lernzeit: '18:30' } });
  s = { ...s, ...zeitSetzen(s, 'lernzeit', '23:00') };
  assert.deepEqual(s.mitteilungen.zeiten, {}, 'Ruhezeit: zurück zur Vorgabe');
  assert.ok(zeitOk('07:00') && zeitOk('21:59'));
  assert.ok(!zeitOk('22:00') && !zeitOk('06:59') && !zeitOk('7:00'));

  const seiten = ['heute', 'einstellungen/mitteilungen'];
  assert.equal(zielAusNachricht({ art: 'mitteilung', ziel: 'heute' }, seiten), 'heute');
  assert.equal(zielAusNachricht({ art: 'mitteilung', ziel: 'einstellungen/mitteilungen' }, seiten), 'einstellungen/mitteilungen');
  assert.equal(zielAusNachricht({ art: 'mitteilung', ziel: 'verwaltung/konten' }, seiten), null, 'nur bekannte Seiten');
  assert.equal(zielAusNachricht({ art: 'mitteilung', ziel: 'javascript:alert(1)' }, seiten), null);
  assert.equal(zielAusNachricht({ art: 'anders', ziel: 'heute' }, seiten), null);
  assert.equal(zielAusNachricht({ art: 'mitteilung', ziel: 'verwaltung/konten' }), null, 'keine Admin-Seiten');
  assert.equal(zielAusNachricht({ art: 'mitteilung', ziel: 'einstellungen/mitteilungen' }), 'einstellungen/mitteilungen');
});
