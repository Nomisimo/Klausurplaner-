import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { truheOeffnen, oeffnen, geoeffnet, doppelSchalten, belohnungText, auslosen, tagesTruhe, levelTruhe, rundenTruhen, schutzAnwenden, jokerStreichen, einloesen, outfitMotiv, TRUHEN, REGELN } from '../src/truhen.js';
import { KARTEN, OUTFITS, karten, outfits, outfitsZeigen } from '../src/data/sammelkarten.js';
import { STICKER } from '../src/data/sticker.js';
import { fieldById, setzeBeruf, berufVonLf } from '../src/data/curriculum.js';
import { pfadAbschnitte } from '../src/pfad.js';
import { aktuelleSerie, xpFuerLevel } from '../src/gamification.js';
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

test('Eine Truhe am Tag: klein fürs Tagesziel, alle 7 Tage Serie die mittlere statt der kleinen', () => {
  const tag = (d) => new Date(2026, 11, d, 12);
  const stand = (streak, d, rest = {}) => ({ ...rest, gamification: { xp: 0, streak, lastStreakDate: `2026-12-${d}`, xpTage: { [`2026-12-${d}`]: 60 } } });
  const auf = (s, d) => ({ ...s, ...oeffnen(tagesTruhe(s, {}, tag(d)), s, {}, { heute: tag(d) }).patch });
  assert.equal(tagesTruhe({ gamification: { xp: 0, xpTage: { '2026-12-20': 40 } } }, {}, tag(20)), null); // Ziel noch nicht geschafft
  let s = stand(6, 20);
  assert.equal(tagesTruhe(s, {}, tag(20)).id, 'd:2026-12-20');
  s = auf(s, 20);
  assert.equal(tagesTruhe(s, {}, tag(20)), null);
  s = stand(7, 21, s);
  assert.equal(tagesTruhe(s, {}, tag(21)).id, 's:2026-12-15:7');
  const verpasst = stand(8, 22, s); // am 7. Tag nicht geöffnet
  assert.equal(tagesTruhe(verpasst, {}, tag(22)).id, 's:2026-12-15:7');
  s = auf(s, 21);
  assert.equal(s.vorrat.schutz, 1);
  assert.equal(tagesTruhe(s, {}, tag(21)), null); // keine kleine dazu
  assert.equal(tagesTruhe(stand(8, 22, s), {}, tag(22)).groesse, 'klein');
  assert.equal(tagesTruhe(stand(14, 28, s), {}, tag(28)).id, 's:2026-12-15:14');
});

test('Jedes neue Level bringt genau eine Truhe, alle 10 Level die große', () => {
  const stand = (xp, rest = {}) => ({ ...rest, gamification: { xp, xpTage: {} } });
  // Erstes Mal: schon erreichte Level zählen nicht nach
  const alt = rundenTruhen(stand(xpFuerLevel(7) + 30), {}, { xpVorher: xpFuerLevel(7) + 10, heute });
  assert.deepEqual([alt.truhen, alt.patch], [[], { levelTruhenAb: 7 }]);
  assert.equal(levelTruhe(stand(5000), {}, heute), null);
  // Level in dieser Runde erreicht
  const s = stand(xpFuerLevel(8) + 5);
  const r = rundenTruhen(s, {}, { xpVorher: xpFuerLevel(8) - 20, heute });
  assert.deepEqual(r.truhen.map((t) => [t.id, t.groesse, t.eintrag.inhalt.length]), [['l:8', 'level', 2]]);
  assert.equal(r.patch.gamification.xp, s.gamification.xp + TRUHEN.level.xp);
  const danach = { ...s, ...r.patch };
  assert.deepEqual(rundenTruhen(danach, {}, { heute }), { patch: {}, truhen: [] });
  assert.equal(levelTruhe(stand(xpFuerLevel(10), { levelTruhenAb: 9 }), {}, heute).groesse, 'gross');
});

test('Mehrere Truhen am Rundenende: Tagestruhe zuerst, höchstens drei Level, der Rest später', () => {
  let s = { levelTruhenAb: 1, gamification: { xp: xpFuerLevel(6), xpTage: { '2026-12-22': 60 } } };
  const r = rundenTruhen(s, {}, { heute });
  assert.deepEqual(r.truhen.map((t) => t.id), ['d:2026-12-22', 'l:2', 'l:3', 'l:4']);
  s = { ...s, ...r.patch };
  assert.equal(s.gamification.xp, xpFuerLevel(6) + TRUHEN.klein.xp + 3 * TRUHEN.level.xp);
  assert.equal(Object.keys(s.truhen).length, 4);
  assert.deepEqual(rundenTruhen(s, {}, { heute }).truhen.map((t) => t.id), ['l:5', 'l:6']);
  // XP aus der Truhe bringen gleich das nächste Level
  const knapp = { levelTruhenAb: 1, gamification: { xp: xpFuerLevel(2) - 5, xpTage: { '2026-12-22': 60 } } };
  assert.deepEqual(rundenTruhen(knapp, {}, { heute }).truhen.map((t) => t.id), ['d:2026-12-22', 'l:2']);
});

test('Fertige Tagesrunde bringt die Truhe auch ohne XP', () => {
  assert.equal(tagesTruhe({ gamification: { xp: 0, streak: 1, lastStreakDate: '2026-12-22', xpTage: { '2026-12-22': 0 } } }, {}, heute).groesse, 'klein');
  assert.equal(tagesTruhe({ gamification: { xp: 0, streak: 1, lastStreakDate: '2026-12-21', xpTage: {} } }, {}, heute), null);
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
  assert.equal(gesehen.length, karten().length + outfits().length);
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
  // Solange es keine Sticker gibt, fällt ihr Los weg und leere Truhen sind häufiger. Erlaubt sind 6 Standardabweichungen.
  const los = Object.entries(TRUHEN.klein.los).filter(([art]) => art !== 'sticker' || STICKER.length);
  const p = TRUHEN.klein.los.nichts / los.reduce((s, [, n]) => s + n, 0);
  assert.ok(Math.abs(leer - 2000 * p) < 6 * Math.sqrt(2000 * p * (1 - p)), String(leer));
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
    if (k.url) assert.match(k.url, /^https:\/\//); // ohne Link: Idee aus der Community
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

test('Karten je Beruf: Truhen und Heft zeigen nur passende, jedes Lernfeld in Bild und Ton hat eine', () => {
  assert.equal(karten().length, 17); // Veranstaltungstechnik wie bisher
  assert.ok(karten().every((k) => k.lf.some((lf) => berufVonLf(lf) === 'vt')));
  setzeBeruf('but');
  try {
    const l = karten();
    assert.equal(l.length, 15);
    for (let i = 1; i <= 11; i++) assert.ok(l.some((k) => k.lf.includes('but' + i)), 'but' + i);
    for (let i = 0; i < 200; i++) for (const b of auslosen('gross', {}, { lf: 'but5' })) if (b.art === 'karte') assert.ok(l.some((k) => k.id === b.id));
  } finally {
    setzeBeruf('vt');
  }
});

test('Outfits je Beruf: Truhen verlosen nur passende, gesammelte bleiben beim Wechsel sichtbar', () => {
  const alle = () => {
    let s = {};
    for (let i = 0; i < 60; i++) s = { ...s, ...oeffnen({ id: 's:x:' + i, groesse: 'gross' }, s, {}, { heute }).patch };
    return Object.keys(s.sammlung).filter((k) => k.startsWith('outfit:')).map((k) => k.slice(7)).sort();
  };
  const fuerAlle = ['doktorhut', 'friesennerz', 'krone', 'sonnenbrille'];
  assert.deepEqual(alle(), [...fuerAlle, 'handschuhe', 'helm', 'klettergurt', 'warnweste'].sort()); // wie bisher
  setzeBeruf('but');
  try {
    assert.deepEqual(alle(), [...fuerAlle, 'filmklappe', 'kamera', 'kopfhoerer', 'regiekappe', 'tonangel'].sort());
    const ids = outfitsZeigen({ 'outfit:helm': 'x' }).map((o) => o.id);
    assert.ok(ids.includes('helm') && !ids.includes('warnweste'));
    assert.ok(outfitMotiv({ outfit: 'helm', sammlung: { 'outfit:helm': 'x' } }));
  } finally {
    setzeBeruf('vt');
  }
});
