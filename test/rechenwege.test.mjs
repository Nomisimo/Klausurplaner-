import test from 'node:test';
import assert from 'node:assert/strict';
import { RECHENWEGE, rechenwegVon, ZUORDNUNG } from '../src/data/rechenwege.js';
import { stufeVon, formelStufe, sichereTage, anteil, faellig, genItem, gemischteAufgabe, SICHER_TAGE } from '../src/rechenwege.js';
import { pruefe } from '../src/ergebnis.js';

test('jeder Rechenweg erzeugt stimmige Aufgaben mit Schritten', () => {
  for (const r of RECHENWEGE) {
    assert.ok(r.idee && r.formel && r.vorgehen.length >= 2 && r.fehler.length >= 2, r.key);
    for (let i = 0; i < 300; i++) {
      const g = r.gen();
      assert.ok(g.q && g.a && g.gesucht, r.key);
      const letzter = g.schritte[g.schritte.length - 1];
      assert.equal(letzter.art, 'zahl', r.key);
      for (const s of g.schritte) {
        if (s.art === 'zahl') {
          assert.ok(Number.isFinite(s.wert), `${r.key}: ${s.t}`);
          // die eigene Lösung muss die Prüfung bestehen
          assert.ok(pruefe(String(s.wert).replace('.', ','), { wert: s.wert, einheit: s.einheit || '' }).ok, `${r.key}: ${s.t}`);
        } else {
          assert.equal(new Set(s.optionen).size, s.optionen.length, `${r.key}: doppelte Option ${s.optionen}`);
          assert.ok(s.optionen.length >= 2);
        }
      }
    }
  }
});

test('Rechenweg einer Aufgabe: Feld, Zuordnung, Server-Id und Szenario-Teil', () => {
  assert.equal(rechenwegVon({ id: 'x', rechenweg: 'hebel' }).key, 'hebel');
  assert.equal(rechenwegVon({ id: 'ax-lf7-h05' }).key, 'hebel');
  assert.equal(rechenwegVon({ id: 'x.momo.ax-lf7-h08' }).key, 'auflager');
  assert.equal(rechenwegVon({ id: 'x.momo.mx-ls04-001-2' }).key, 'auflager');
  assert.equal(rechenwegVon({ id: 'g1', stateId: 'rw-kreis' }).key, 'kreis');
  assert.equal(rechenwegVon({ id: 'x.momo.ax-lf9-a01' }), null);
  for (const k of Object.keys(ZUORDNUNG)) assert.ok(RECHENWEGE.some((r) => r.key === k), k);
});

test('Stufen: Lektion, geführt, frei, sicher; Formel verblasst', () => {
  assert.equal(stufeVon({}), 'lektion');
  assert.equal(stufeVon({ lektion: 'x' }), 'gefuehrt');
  assert.equal(stufeVon({ lektion: 'x', gefuehrt: 2 }), 'frei');
  assert.equal(formelStufe({ lektion: 'x', gefuehrt: 2 }), 'zeigen');
  const zweiRichtig = { lektion: 'x', gefuehrt: 2, frei: [{ tag: '2026-12-01', ok: true }, { tag: '2026-12-01', ok: true }] };
  assert.equal(formelStufe(zweiRichtig), 'seite');
  // mit Formel-Hilfe zählt es nicht
  const hilfe = { lektion: 'x', gefuehrt: 2, frei: ['01', '02', '03'].map((d) => ({ tag: '2026-12-' + d, ok: true, hilfe: true })) };
  assert.equal(sichereTage(hilfe), 0);
  assert.equal(stufeVon(hilfe), 'frei');
  // gleicher Tag zählt einmal
  const sicher = { lektion: 'x', gefuehrt: 2, frei: ['01', '01', '02', '04'].map((d) => ({ tag: '2026-12-' + d, ok: true })) };
  assert.equal(sichereTage(sicher), SICHER_TAGE);
  assert.equal(stufeVon(sicher), 'sicher');
  assert.equal(formelStufe(sicher), 'knopf');
  assert.equal(anteil(sicher), 1);
  assert.equal(faellig(sicher, new Date('2026-12-05T12:00')), false);
  assert.equal(faellig(sicher, new Date('2026-12-08T12:00')), true);
});

test('erzeugte Aufgabe hat Ergebnis und Rechenweg, gemischt braucht zwei Rechenwege', () => {
  const r = RECHENWEGE.find((x) => x.key === 'bridle');
  const it = genItem(r);
  assert.equal(it.rechenweg, 'bridle');
  assert.equal(it.stateId, 'rw-bridle');
  assert.ok(Number.isFinite(it.ergebnis.wert) && it.calc);
  assert.equal(gemischteAufgabe([], { rechenwege: { hebel: { lektion: 'x', gefuehrt: 2 } } }), null);
  const s = { rechenwege: { hebel: { lektion: 'x', gefuehrt: 2 }, auflager: { lektion: 'x', gefuehrt: 3 } } };
  for (let i = 0; i < 20; i++) {
    const a = gemischteAufgabe([], s);
    assert.ok(['hebel', 'auflager'].includes(a.r.key));
    assert.equal(a.optionen.length, 4);
    assert.ok(a.optionen.some((o) => o.key === a.r.key));
  }
});

test('alle Themen: Zuordnung zeigt auf vorhandene Rechenwege, jede Gruppe hat Rechenwege', async () => {
  const { ZUORDNUNG_ALLE } = await import('../src/data/rechenwege-zuordnung.js');
  const { GRUPPEN } = await import('../src/data/rechenwege.js');
  for (const k of Object.keys(ZUORDNUNG_ALLE)) assert.ok(RECHENWEGE.some((r) => r.key === k), k);
  for (const g of GRUPPEN) assert.ok(RECHENWEGE.some((r) => r.gruppe === g.id), g.id);
  assert.equal(new Set(RECHENWEGE.map((r) => r.key)).size, RECHENWEGE.length);
  assert.equal(rechenwegVon({ id: 'x.momo.ax-lf10-s02' }).key, 'spannungsfall');
  assert.equal(rechenwegVon({ id: 'x.momo.ls08-el-002-3' }).key, 'leistungsarten');
  assert.equal(rechenwegVon({ id: 'ax-wiso-s04' }).key, 'sozialversicherung');
});

test('Tagesrunde und Unterwegs: fällige und frei geübte Rechenwege kommen dazu', async () => {
  const { heuteDran, rechenwegAufgaben, einstreuen } = await import('../src/rechenwege.js');
  const now = new Date('2026-12-20T10:00:00');
  const settings = {
    rechenwege: {
      ohm: { lektion: 'x', gefuehrt: 2, frei: [] }, // frei, heute noch nicht
      hebel: { lektion: 'x', gefuehrt: 2, frei: [{ tag: '2026-12-20', ok: true }] }, // heute schon geschafft
      reihe: { lektion: 'x' }, // noch geführt
      kreis: { lektion: 'x', gefuehrt: 2, frei: ['2026-11-01', '2026-11-02', '2026-11-03'].map((tag) => ({ tag, ok: true })) }, // sicher, fällig
    },
  };
  const dran = heuteDran(settings, now).map((r) => r.key).sort();
  assert.deepEqual(dran, ['kreis', 'ohm']);
  const neu = rechenwegAufgaben([], settings, 3, now);
  assert.equal(neu.length, 2);
  assert.ok(neu.every((it) => it.calc && it.ergebnis && it.rechenweg));
  const runde = einstreuen([{ id: 'a' }, { id: 'b' }], neu);
  assert.equal(runde.length, 4);
  assert.equal(runde[0].id, 'a');
});
