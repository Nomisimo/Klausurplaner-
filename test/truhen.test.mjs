import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { truheOeffnen, oeffnen, geoeffnet, doppelSchalten, belohnungText, auslosen, bereiteTruhen, schutzAnwenden, jokerStreichen, einloesen, outfitMotiv, tagGeschafft, TRUHEN, REGELN } from '../src/truhen.js';
import { KARTEN, OUTFITS } from '../src/data/sammelkarten.js';
import { fieldById } from '../src/data/curriculum.js';
import { pfadAbschnitte } from '../src/pfad.js';
import { aktuelleSerie } from '../src/gamification.js';
import { einstellungenMischen } from '../src/einstellungen-mischen.js';

const heute = new Date(2026, 11, 22, 12);
const items = [1, 2, 3].map((i) => ({ id: 'a' + i, lf: 'lf1', topic: 'Eigenes Thema', type: 'card', q: 'q', a: 'a', calc: true }));
const settings = { modell: { lf1: 1200 }, gamification: { xp: 100, xpTage: { '2026-12-22': 10 }, pathProgress: { 'g:lf1:Eigenes Thema': '2026-12-20', 'p:lf1': '2026-12-21' } } };
const truheVon = (s) => pfadAbschnitte(items, { state: {}, settings: s, days: {} }, { progress: s.gamification.pathProgress })[0].knoten.find((k) => k.art === 'truhe');
const folge = (...z) => () => (z.length > 1 ? z.shift() : z[0]);

test('Große Truhe: XP einmal, Karte zum Lernfeld, Outfit, alles gespeichert', () => {
  const { patch, eintrag } = truheOeffnen(truheVon(settings), settings, {}, { heute, zufall: folge(0) });
  const s = { ...settings, ...patch };
  assert.equal(s.gamification.xp, 100 + TRUHEN.gross.xp);
  assert.deepEqual(geoeffnet(s, 't:lf1'), eintrag);
  const karte = eintrag.inhalt.find((b) => b.art === 'karte');
  assert.ok(KARTEN.find((k) => k.id === karte.id).lf.includes('lf1'));
  assert.equal(s.sammlung['karte:' + karte.id], '2026-12-22');
  assert.ok(eintrag.inhalt.some((b) => b.art === 'outfit'));
  assert.equal(truheVon(s).zustand, 'fertig');
  // auch mit einem veralteten Knoten gibt es nichts doppelt
  assert.equal(truheOeffnen(truheVon(settings), s, {}, { heute }), null);
});

test('Belohnungen ändern weder Lernmodell noch Tagesziel', () => {
  const { patch } = truheOeffnen(truheVon(settings), settings, {}, { heute });
  assert.deepEqual(Object.keys(patch).sort(), ['gamification', 'sammlung', 'truhen', 'vorrat']);
  assert.deepEqual(patch.gamification.xpTage, settings.gamification.xpTage);
});

test('Verschlossene Truhe bleibt zu', () => {
  const s = { gamification: { xp: 0, pathProgress: { 'p:lf1': '2026-12-21' } } };
  assert.equal(truheOeffnen(truheVon(s), s, {}, { heute }), null);
});

test('Tagestruhe für das Tagesziel, Serientruhe alle 7 Tage, jede nur einmal', () => {
  const xpTage = Object.fromEntries([15, 16, 17, 18, 19, 20, 21, 22].map((d) => ['2026-12-' + d, 60]));
  let s = { gamification: { xp: 0, streak: 8, lastStreakDate: '2026-12-22', xpTage } };
  const b = bereiteTruhen(s, {}, heute);
  assert.equal(b.filter((t) => t.groesse === 'klein').length, REGELN.tageOffen);
  assert.equal(b[b.length - 1].id, 's:2026-12-15:7');
  for (const t of b) s = { ...s, ...oeffnen(t, s, {}, { heute }).patch };
  assert.deepEqual(bereiteTruhen(s, {}, heute), []);
  assert.equal(s.vorrat.schutz, 1);
  // die Serie wächst weiter: bis 14 keine neue, dann wieder eine
  const g14 = { ...s.gamification, streak: 14, lastStreakDate: '2026-12-28' };
  assert.deepEqual(bereiteTruhen({ ...s, gamification: g14 }, {}, new Date(2026, 11, 28, 12)).map((t) => t.id), ['s:2026-12-15:14']);
});

test('Tagesziel zählt auch mit fertiger Tagesrunde unter 50 XP, nicht an geschützten Tagen', () => {
  const g = { streak: 2, lastStreakDate: '2026-12-22', xpTage: { '2026-12-22': 20, '2026-12-20': 20 }, geschuetzt: { '2026-12-21': true } };
  assert.ok(tagGeschafft(g, '2026-12-22'));
  assert.ok(!tagGeschafft(g, '2026-12-21'));
  assert.ok(!tagGeschafft(g, '2026-12-20'));
});

test('Kleine Truhe hat keine Holo-Karten, nichts kommt doppelt, volle Sammlung gibt Ersatz', () => {
  for (let i = 0; i < 200; i++) for (const b of auslosen('klein')) if (b.art === 'karte') assert.ok(!KARTEN.find((k) => k.id === b.id).selten);
  let s = { gamification: { xp: 0, xpTage: {} } };
  const gesehen = [];
  for (let i = 0; i < 60; i++) {
    const r = oeffnen({ id: 's:x:' + i, groesse: 'gross' }, s, {}, { heute });
    s = { ...s, ...r.patch };
    gesehen.push(...r.eintrag.inhalt.filter((b) => b.id).map((b) => b.art + b.id));
    assert.ok(r.eintrag.inhalt.length >= 1);
  }
  assert.equal(new Set(gesehen).size, gesehen.length);
  assert.equal(gesehen.length, KARTEN.length + OUTFITS.length);
  for (const [art, max] of Object.entries(REGELN.maxVorrat)) assert.ok((s.vorrat[art] || 0) <= max);
});

test('Anzahl je Truhe: klein höchstens eine Sache, mittel zwei, groß drei mit Holo-Karte', () => {
  let leer = 0;
  for (let i = 0; i < 2000; i++) {
    const k = auslosen('klein').length - 1;
    assert.ok(k <= 1);
    if (!k) leer++;
    assert.equal(auslosen('mittel').length, 3);
  }
  assert.ok(leer > 850 && leer < 1250, String(leer));
  for (const lf of Object.keys(fieldById)) {
    const g = auslosen('gross', {}, { lf });
    assert.equal(g.length, 4);
    assert.ok(g.some((b) => b.art === 'karte' && KARTEN.find((k) => k.id === b.id).selten));
  }
});

test('Nach drei Tagestruhen nur mit XP ist sicher etwas drin', () => {
  const nurXp = { inhalt: [{ art: 'xp', menge: 10 }] };
  const truhen = { 'd:2026-12-18': { inhalt: [{ art: 'joker' }] }, 'd:2026-12-19': nurXp, 'd:2026-12-20': nurXp, 'd:2026-12-21': nurXp };
  for (let i = 0; i < 200; i++) assert.equal(auslosen('klein', { truhen }).length, 2);
});

test('Serienschutz überbrückt verpasste Tage nur, wenn er reicht', () => {
  const s = { vorrat: { schutz: 1 }, gamification: { xp: 0, streak: 5, lastStreakDate: '2026-12-20', xpTage: {} } };
  assert.equal(aktuelleSerie(s.gamification, heute), 0);
  const p = schutzAnwenden(s, heute);
  assert.equal(aktuelleSerie(p.gamification, heute), 6);
  assert.deepEqual([p.vorrat.schutz, p.gamification.geschuetzt], [0, { '2026-12-21': true }]);
  assert.equal(schutzAnwenden({ ...s, ...p }, heute), null);
  assert.equal(schutzAnwenden({ ...s, gamification: { ...s.gamification, lastStreakDate: '2026-12-19' } }, heute), null);
  assert.equal(schutzAnwenden({ ...s, gamification: { ...s.gamification, lastStreakDate: '2026-12-21' } }, heute), null);
});

test('Joker lässt die richtige und eine falsche Antwort stehen', () => {
  const weg = jokerStreichen(['a', 'b', 'c', 'd'], 'a');
  assert.equal(weg.length, 2);
  assert.ok(!weg.includes('a'));
  assert.equal(jokerStreichen(['a', 'b'], 'a').length, 0);
  assert.equal(einloesen({}, 'joker'), null);
  assert.equal(einloesen({ vorrat: { joker: 2 } }, 'joker').vorrat.joker, 1);
});

test('Karten und Outfits: Quelle, Lernfeld und Motiv stimmen', async () => {
  const motive = await readFile(new URL('../src/antje/motive.js', import.meta.url), 'utf8');
  assert.equal(new Set(KARTEN.map((k) => k.id)).size, KARTEN.length);
  for (const x of [...KARTEN, ...OUTFITS]) assert.ok(motive.includes(`"${x.motiv}"`), x.motiv);
  for (const k of KARTEN) {
    assert.match(k.url, /^https:\/\//);
    assert.ok(k.quelle && k.spruch && k.heisst);
    for (const lf of k.lf) assert.ok(fieldById[lf]);
  }
  assert.equal(outfitMotiv({ outfit: 'helm' }), undefined); // nur, was man auch hat
  assert.ok(outfitMotiv({ outfit: 'helm', sammlung: { 'outfit:helm': 'x' } }));
});

test('Früher geöffnete Truhen zählen mit 50 XP', () => {
  const s = { gamification: { pathProgress: { 't:lf1': '2026-12-01' } } };
  assert.deepEqual(geoeffnet(s, 't:lf1'), { am: '2026-12-01', inhalt: [{ art: 'xp', menge: 50 }] });
});

test('Umzug führt Truhen einzeln zusammen, unbekannte Belohnungen bleiben lesbar', () => {
  const s = einstellungenMischen({ truhen: { 't:lf1': { am: 'a' } }, sammlung: { 'karte:uri': 'a' } }, { truhen: { 't:lf2': { am: 'b' } }, sammlung: { 'karte:pui': 'b' } });
  assert.deepEqual(Object.keys(s.truhen).sort(), ['t:lf1', 't:lf2']);
  assert.deepEqual(Object.keys(s.sammlung).sort(), ['karte:pui', 'karte:uri']);
  assert.equal(belohnungText({ art: 'neu', titel: 'Karte' }).titel, 'Karte');
});

test('Doppelte Punkte lassen sich an- und ohne Verlust wieder ausschalten', () => {
  const s = { vorrat: { doppel: 1 } };
  const an = { ...s, ...doppelSchalten(s) };
  assert.deepEqual([an.doppelAktiv, an.vorrat.doppel], [true, 0]);
  const aus = { ...an, ...doppelSchalten(an) };
  assert.deepEqual([aus.doppelAktiv, aus.vorrat.doppel], [false, 1]);
  assert.equal(doppelSchalten({}), null);
});
