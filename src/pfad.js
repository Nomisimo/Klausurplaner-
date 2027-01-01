// Lernpfad für den Antje-Modus: je Lernfeld ein Abschnitt mit Knoten.
// Reihenfolge der Lernfelder aus dem Lernweg (auswahl.js, wenn vorhanden), sonst nach Nummer.
// Knoten: Grundlagen je Thema, Praxis-Check, Meilenstein-Truhe, Boss-Level.
import { FIELDS, fieldById, fieldLabel } from './data/curriculum.js';
import { recall } from './srs.js';
import { schwierigkeit } from './lernmodell.js';
import { wartetIn } from './stufen.js';

const sid = (it) => it.stateId || it.id;
export const BOSS_GRENZE = 0.7; // ab so viel richtig gilt ein Knoten als geschafft

// Stand einer Liste: gesehen, Abruf (0 bis 1)
function stand(items, data, now) {
  let seen = 0;
  let sum = 0;
  for (const it of items) {
    const st = data.state[sid(it)];
    if (st && st.fsrs) seen++;
    sum += recall(st, now);
  }
  return { total: items.length, seen, ready: items.length ? sum / items.length : 0 };
}

const istPraxis = (it) => it.type === 'beschriften' || it.type === 'verbinden' || it.calc || it.formula || it.variablen || it.niveau >= 3 || it.type === 'open';

// Abschnitte bauen. weg: Ergebnis von lernweg() (optional), progress: gamification.pathProgress
export function pfadAbschnitte(items, data, { weg, progress = {}, now = new Date() } = {}) {
  const reihenfolge = weg && weg.length ? weg.map((w) => w.lf) : FIELDS.map((f) => f.id);
  const nachLf = new Map();
  for (const it of items) {
    if ((data.state[sid(it)] || {}).hidden) continue;
    if (!nachLf.has(it.lf)) nachLf.set(it.lf, []);
    nachLf.get(it.lf).push(it);
  }
  const abschnitte = [];
  for (const lf of reihenfolge) {
    const f = fieldById[lf];
    const alle = nachLf.get(lf) || [];
    if (!f || !alle.length) continue;
    // Themen in Rahmenlehrplan-Reihenfolge, dann weitere aus den Aufgaben
    const wegThemen = weg ? ((weg.find((w) => w.lf === lf) || {}).themen || []) : [];
    const namen = [...new Set([...(wegThemen.length ? wegThemen.map((t) => t.topic) : f.topics), ...alle.map((it) => it.topic).filter(Boolean)])];
    const knoten = [];
    for (const topic of namen) {
      const its = alle.filter((it) => it.topic === topic);
      if (!its.length) continue;
      const s = stand(its, data, now);
      const w = wegThemen.find((t) => t.topic === topic);
      const id = `g:${lf}:${topic}`;
      const fertig = !!progress[id] || (w ? !!w.sitzt : s.total > 0 && s.seen >= s.total * 0.8 && s.ready >= 0.6);
      knoten.push({ id, art: 'grundlagen', titel: topic, lf, items: its, stand: s, fertig });
    }
    const praxisItems = alle.filter(istPraxis);
    const sAlle = stand(alle, data, now);
    if (praxisItems.length >= 3) knoten.push({ id: `p:${lf}`, art: 'praxis', titel: 'Praxis-Check', lf, items: praxisItems, stand: stand(praxisItems, data, now), fertig: !!progress[`p:${lf}`] });
    knoten.push({ id: `t:${lf}`, art: 'truhe', titel: 'Meilenstein-Truhe', lf, items: [], stand: sAlle, fertig: !!progress[`t:${lf}`] });
    knoten.push({ id: `b:${lf}`, art: 'boss', titel: 'Boss-Level', lf, items: alle, stand: sAlle, fertig: !!progress[`b:${lf}`] });
    // Zustände: fertig, offen (der nächste), gesperrt. Die Truhe öffnet erst, wenn alles davor fertig ist.
    let offenGesetzt = false;
    for (let i = 0; i < knoten.length; i++) {
      const k = knoten[i];
      const davorFertig = knoten.slice(0, i).every((x) => x.fertig);
      if (k.fertig) k.zustand = 'fertig';
      else if (!offenGesetzt && (k.art !== 'truhe' || davorFertig)) {
        k.zustand = 'offen';
        offenGesetzt = true;
      } else k.zustand = k.art === 'truhe' && !davorFertig ? 'zu' : 'gesperrt';
      k.fortschritt = knotenFortschritt(k, knoten.slice(0, i));
      // Geschafft, aber das Wissen ist inzwischen verblasst: Antje schlägt Auffrischen vor
      k.auffrischen = k.fertig && k.art !== 'truhe' && k.stand.seen > 0 && k.stand.ready < 0.5;
    }
    abschnitte.push({ lf, titel: f.title, label: fieldLabel(f), knoten, stand: sAlle, fertig: knoten.every((k) => k.fertig) });
  }
  return abschnitte;
}

// Wie weit ein Knoten bis „geschafft“ ist (0 bis 1), für den Ring am Knoten.
// Geschafft heißt immer voller Ring. Vorher erreicht der Ring nie ganz 1, damit „fast voll“ nicht wie geschafft aussieht.
export function knotenFortschritt(k, davor = []) {
  if (k.fertig) return 1;
  const s = k.stand || { total: 0, seen: 0, ready: 0 };
  let v;
  if (k.art === 'truhe') v = davor.length ? davor.filter((x) => x.fertig).length / davor.length : 0;
  else if (k.art === 'grundlagen') {
    // Geschafft ab 80 % gesehen und 60 % prüfungsreif: beides zählt zur Hälfte
    const gesehen = s.total ? Math.min(1, s.seen / (s.total * 0.8)) : 0;
    v = 0.5 * gesehen + 0.5 * Math.min(1, s.ready / 0.6);
  } else v = s.ready || 0; // Praxis-Check und Boss: geschafft erst mit bestandenem Test
  return Math.min(0.92, Math.max(0, v));
}

// Der nächste offene Knoten über alle Abschnitte (für Antje und „Weiter“)
export function naechsterKnoten(abschnitte) {
  for (const a of abschnitte) for (const k of a.knoten) if (k.zustand === 'offen') return k;
  return null;
}

// Aufgaben für eine Runde an einem Knoten.
// Neue Aufgaben kommen von leicht nach schwer: Erst die Grundlagen, dann die Aufgaben, die darauf aufbauen.
// Schwere neue Aufgaben rücken nach hinten und werden eher in einer späteren Runde gezogen.
// Gibt es zum selben Inhalt eine leichtere Aufgabe, wartet die schwere, bis diese gelöst ist (stufen.js).
// Der Boss-Level ist ein Test über alles und bleibt zufällig.
export function knotenRunde(k, data, n = 10, zufall = Math.random) {
  const now = new Date();
  const neu = (it) => {
    const st = data.state[sid(it)];
    return !st || !st.fsrs;
  };
  const wert = (it) => {
    const st = data.state[sid(it)];
    if (!st || !st.fsrs) return 0.5 + (schwierigkeit(it) - 800) / 1000 + zufall() * 0.1;
    return recall(st, now) + (new Date(st.fsrs.due) <= now ? -1 : 0) + zufall() * 0.2;
  };
  const anzahl = k.art === 'boss' ? 12 : n;
  const wartet = wartetIn(k.items, data.state);
  const runde = k.items
    .filter((it) => k.art === 'boss' || !neu(it) || !wartet(it))
    .map((it) => [k.art === 'boss' ? zufall() : wert(it), it])
    .sort((a, b) => a[0] - b[0])
    .slice(0, anzahl)
    .map((x) => x[1])
    .sort(() => zufall() - 0.5);
  if (k.art === 'boss') return runde;
  // Gemischt bleibt gemischt, nur die neuen Aufgaben tauschen ihre Plätze: leichte zuerst
  const plaetze = runde.map((it, i) => (neu(it) ? i : -1)).filter((i) => i >= 0);
  const neue = plaetze.map((i) => runde[i]).sort((a, b) => schwierigkeit(a) - schwierigkeit(b));
  plaetze.forEach((i, j) => (runde[i] = neue[j]));
  return runde;
}

// Ergebnis einer Knoten-Runde: geschafft ab 70 % richtig (Boss) bzw. 60 % (sonst)
export const knotenGeschafft = (art, richtig, gesamt) => gesamt > 0 && richtig / gesamt >= (art === 'boss' ? BOSS_GRENZE : 0.6);
