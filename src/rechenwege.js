// Lernstand der Rechenwege: vier Stufen (Lektion, geführt, frei, gemischt) und Formel, die verblasst.
// Gespeichert in settings.rechenwege = { key: { lektion, gefuehrt, frei: [{ tag, ok, hilfe }], erkannt, falschErkannt } }.
import { seiteZu } from './data/formelsammlung.js';
import { RECHENWEGE, rechenwegByKey, rechenwegVon, seitenKey } from './data/rechenwege.js';
import { localDay } from './srs.js';

export const GEFUEHRT_NOETIG = 2; // so oft geführt richtig, dann frei
export const SICHER_TAGE = 3; // an so vielen Tagen frei richtig (ohne Formel-Hilfe) = sicher

export const STUFEN = {
  lektion: { name: 'Lektion', nr: 1 },
  gefuehrt: { name: 'Geführt', nr: 2 },
  frei: { name: 'Frei', nr: 3 },
  sicher: { name: 'Sicher', nr: 4 },
};

export const fortschritt = (settings, key) => ((settings && settings.rechenwege) || {})[key] || {};

// Tage mit mindestens einer richtigen freien Lösung ohne Formel-Hilfe
export function sichereTage(p) {
  return new Set((p.frei || []).filter((f) => f.ok && !f.hilfe).map((f) => f.tag)).size;
}
const richtigOhneHilfe = (p) => (p.frei || []).filter((f) => f.ok && !f.hilfe).length;

export function stufeVon(p) {
  if (!p.lektion) return 'lektion';
  if ((p.gefuehrt || 0) < GEFUEHRT_NOETIG) return 'gefuehrt';
  if (sichereTage(p) < SICHER_TAGE) return 'frei';
  return 'sicher';
}

// Formel bei Rechnungen: zeigen → nur Seite (Knopf) → nur Knopf
export function formelStufe(p) {
  if (stufeVon(p) === 'sicher') return 'knopf';
  return richtigOhneHilfe(p) < 2 ? 'zeigen' : 'seite';
}

// Anteil bis „sicher“ (0 bis 1) für den Balken
export function anteil(p) {
  const s = stufeVon(p);
  if (s === 'sicher') return 1;
  const l = p.lektion ? 1 : 0;
  const g = Math.min(GEFUEHRT_NOETIG, p.gefuehrt || 0);
  const f = Math.min(SICHER_TAGE, sichereTage(p));
  return (l + g + f) / (1 + GEFUEHRT_NOETIG + SICHER_TAGE);
}

// Sichere Rechenwege kommen in wachsenden Abständen wieder (3, 6, 12 … höchstens 30 Tage)
export function faellig(p, now = new Date()) {
  if (stufeVon(p) !== 'sicher') return false;
  const letzte = (p.frei || []).map((f) => f.tag).sort().pop();
  if (!letzte) return true;
  const tage = (new Date(localDay(now)) - new Date(letzte)) / 864e5;
  const abstand = Math.min(30, 3 * 2 ** Math.max(0, sichereTage(p) - SICHER_TAGE));
  return tage >= abstand;
}

function setze(store, key, f) {
  const alle = { ...((store.data.settings && store.data.settings.rechenwege) || {}) };
  alle[key] = f({ ...(alle[key] || {}) });
  return store.putSettings({ rechenwege: alle });
}

export const lektionGelesen = (store, key) => setze(store, key, (p) => ({ ...p, lektion: p.lektion || new Date().toISOString() }));
export const gefuehrtGeschafft = (store, key) => setze(store, key, (p) => ({ ...p, lektion: p.lektion || new Date().toISOString(), gefuehrt: (p.gefuehrt || 0) + 1 }));
export const freiGerechnet = (store, key, ok, hilfe = false) =>
  setze(store, key, (p) => ({ ...p, frei: [...(p.frei || []), { tag: localDay(), ok: !!ok, ...(hilfe ? { hilfe: true } : {}) }].slice(-20) }));
export const erkannt = (store, key, ok) => setze(store, key, (p) => (ok ? { ...p, erkannt: (p.erkannt || 0) + 1 } : { ...p, falschErkannt: (p.falschErkannt || 0) + 1 }));

// Erzeugte Aufgabe als Session-Aufgabe (Ergebnis-Eingabe, Formel, Schaubild)
export function genItem(r, id) {
  const g = r.gen();
  const letzter = g.schritte[g.schritte.length - 1];
  return {
    id: id || 'rw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    stateId: 'rw-' + r.key,
    type: 'card',
    calc: true,
    lf: r.lf,
    topic: r.topic,
    q: g.q,
    a: g.a,
    erkl: r.vorgehen.map((s, i) => `${i + 1}. ${s}`).join(' '),
    ergebnis: { wert: letzter.wert, einheit: letzter.einheit || '', ...(letzter.groesse ? { groesse: letzter.groesse } : {}) },
    rechenweg: r.key,
    diagram: r.diagram || undefined,
    dd: r.diagram ? g.d : null,
    src: 'gen',
    quelle: `Rechenweg ${r.name}`,
  };
}

// Aufgaben aus dem Bestand zu einem Rechenweg
export const aufgabenZu = (items, key) => items.filter((it) => it.calc && (rechenwegVon(it) || {}).key === key);

const mische = (a) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

// Freies Üben: Aufgaben aus den Arbeitsblättern zuerst (gemischt), aufgefüllt mit neuen Zahlen
export function freieRunde(items, r, anzahl = 5) {
  const echt = mische(aufgabenZu(items, r.key)).slice(0, Math.ceil(anzahl / 2));
  const gen = Array.from({ length: anzahl - echt.length }, () => genItem(r));
  return mische([...echt, ...gen]);
}

// Gemischt: welche Rechenwege kommen dran? Fällige und freie zuerst, nur nach der geführten Stufe.
export function gemischteAuswahl(settings, now = new Date()) {
  const da = RECHENWEGE.filter((r) => ['frei', 'sicher'].includes(stufeVon(fortschritt(settings, r.key))));
  const faell = da.filter((r) => faellig(fortschritt(settings, r.key), now));
  return { da, faell };
}

// Eine gemischte Aufgabe: Rechenweg erkennen, dann rechnen. Optionen: richtiger und drei andere Rechenwege.
export function gemischteAufgabe(items, settings, rnd = Math.random) {
  const { da, faell } = gemischteAuswahl(settings);
  if (da.length < 2) return null;
  const pool = faell.length && rnd() < 0.6 ? faell : da;
  const r = pool[Math.floor(rnd() * pool.length)];
  const echt = aufgabenZu(items, r.key);
  const it = echt.length && rnd() < 0.5 ? echt[Math.floor(rnd() * echt.length)] : genItem(r);
  const rest = RECHENWEGE.filter((x) => x.key !== r.key);
  // Ähnliche zuerst (gleiche Gruppe), damit Erkennen wirklich geübt wird
  const andere = [...mische(rest.filter((x) => x.gruppe === r.gruppe)).slice(0, 2), ...mische(rest.filter((x) => x.gruppe !== r.gruppe))].slice(0, 3);
  return { r, it, optionen: mische([r, ...andere]) };
}

// Für Tagesrunde, Unterwegs und „Einfach lernen“: Rechenwege, die heute dran sind.
// Frei geübte, die heute noch nicht ohne Hilfe richtig waren, und sichere, die fällig sind.
export function heuteDran(settings, now = new Date()) {
  const heute = localDay(now);
  return RECHENWEGE.filter((r) => {
    const p = fortschritt(settings, r.key);
    const st = stufeVon(p);
    if (st === 'sicher') return faellig(p, now);
    if (st === 'frei') return !(p.frei || []).some((f) => f.tag === heute && f.ok && !f.hilfe);
    return false;
  });
}

// Bis zu max Aufgaben zu den heute fälligen Rechenwegen (neue Zahlen oder Arbeitsblatt-Aufgabe)
export function rechenwegAufgaben(items, settings, max = 3, now = new Date(), rnd = Math.random) {
  return mische(heuteDran(settings, now))
    .slice(0, max)
    .map((r) => {
      const echt = aufgabenZu(items, r.key);
      return echt.length && rnd() < 0.4 ? echt[Math.floor(rnd() * echt.length)] : genItem(r);
    });
}

// Aufgaben an zufälligen Stellen einstreuen, nicht ganz am Anfang
export function einstreuen(liste, neu, rnd = Math.random) {
  const out = [...liste];
  const ids = new Set(out.map((it) => it.stateId || it.id));
  for (const it of neu) {
    if (ids.has(it.stateId || it.id)) continue;
    out.splice(Math.min(out.length, 1 + Math.floor(rnd() * out.length)), 0, it);
  }
  return out;
}

// Eigene Seitenzahl, sonst die aus der 7. Auflage
export const seiteVon = (settings, r) => seiteZu(settings, seitenKey(r));

export { RECHENWEGE, rechenwegByKey, rechenwegVon };
