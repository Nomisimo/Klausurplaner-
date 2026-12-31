// Tagesaufgaben: Beim Start der Tagesrunde wird festgehalten, was heute dran ist. Danach bleiben bis zum
// nächsten Tag nur die übrigen, statt dass nach jeder Runde wieder eine volle geplant wird.
// settings.tagesplan = { tag, ids: [...], fertig: [...], unterwegs }
import { localDay } from './srs.js';
import { planeRunde } from './auswahl.js';
import { zeitbedarf, modellAus } from './lernmodell.js';
import { rechenwegAufgaben, einstreuen, genItem, rechenwegByKey } from './rechenwege.js';

// Erzeugte Rechenaufgaben haben jedes Mal eine neue id, dort zählt der Rechenweg
const idVon = (it) => (it.src === 'gen' ? it.stateId || it.id : it.id);
const heutiger = (settings, now) => {
  const p = settings && settings.tagesplan;
  return p && p.tag === localDay(now) && Array.isArray(p.ids) ? p : null;
};

// Stand der Tagesaufgaben: { round (übrige), gesamt, erledigt, neu, sekunden, fertig, angefangen }
// rechenwege: so viele fällige Rechenwege kommen beim Planen dazu
export function tagesaufgaben(items, data, { examDay, rechenwege = 0 } = {}, now = new Date(), rnd = Math.random) {
  const s = data.settings;
  const noCalc = !!s.onTheGo;
  const p = heutiger(s, now);
  let round;
  let erledigt = 0;
  let zurueckgestellt = 0; // Rechenaufgaben, solange „Unterwegs“ an ist
  if (p) {
    const fertig = new Set(p.fertig || []);
    const nachId = new Map(items.map((it) => [it.id, it]));
    erledigt = p.ids.filter((id) => fertig.has(id)).length;
    round = [];
    for (const id of p.ids) {
      if (fertig.has(id)) continue;
      const rw = !nachId.has(id) && id.startsWith('rw-') ? rechenwegByKey[id.slice(3)] : null;
      const it = rw ? genItem(rw) : nachId.get(id);
      if (!it) continue; // inzwischen gelöscht oder ausgeblendet
      if (noCalc && it.calc && !p.unterwegs) zurueckgestellt++;
      else round.push(it);
    }
  } else {
    round = planeRunde(items, data, { examDay, minuten: s.minuten || 20, noCalc }, now, rnd).round;
    round = [...spielfehler(items, s, round, noCalc), ...round];
    if (rechenwege) round = einstreuen(round, rechenwegAufgaben(items, s, rechenwege, now, rnd), rnd);
  }
  const m = modellAus(s);
  const st = (it) => data.state[it.stateId || it.id];
  return {
    round,
    gesamt: erledigt + round.length + zurueckgestellt,
    erledigt,
    zurueckgestellt,
    neu: round.filter((it) => it.src !== 'gen' && !(st(it) || {}).fsrs).length,
    sekunden: round.reduce((sum, it) => sum + zeitbedarf(it, st(it), m), 0),
    angefangen: erledigt > 0,
    fertig: !round.length && !zurueckgestellt && (!!p || items.length > 0),
  };
}

// Fehler aus Spielen und Tages-Challenge kommen vorn in die nächste Tagesrunde, höchstens fünf
const MAX_SPIELFEHLER = 5;
function spielfehler(items, s, round, noCalc) {
  const offen = (s.spielfehler || []).filter((id) => !round.some((it) => it.id === id));
  const nachId = new Map(items.map((it) => [it.id, it]));
  return offen.map((id) => nachId.get(id)).filter((it) => it && !(noCalc && it.calc)).slice(0, MAX_SPIELFEHLER);
}

// Beim Start festhalten. Gibt es für heute schon einen Plan, bleibt er: null
export function festhalten(settings, round, now = new Date()) {
  if (heutiger(settings, now) || !round.length) return null;
  const ids = round.map(idVon);
  const fehler = settings.spielfehler || [];
  const rest = fehler.filter((id) => !ids.includes(id));
  return { tagesplan: { tag: localDay(now), ids, fertig: [], ...(settings.onTheGo ? { unterwegs: true } : {}) }, ...(rest.length < fehler.length ? { spielfehler: rest } : {}) };
}

// Aufgabe beantwortet, egal in welcher Runde: Änderung für die Einstellungen oder {}
export function abhaken(settings, it, now = new Date()) {
  const p = heutiger(settings, now);
  const id = idVon(it);
  if (!p || !p.ids.includes(id) || (p.fertig || []).includes(id)) return {};
  return { tagesplan: { ...p, fertig: [...(p.fertig || []), id] } };
}

// Tagesrunde fertig: Es gab heute einen Plan, und jede Aufgabe daraus, die es noch gibt, ist beantwortet.
// Ein leerer Plan oder lauter ausgeblendete Aufgaben zählen nicht.
export function rundeGeschafft(settings, items, now = new Date()) {
  const p = heutiger(settings, now);
  if (!p) return false;
  const fertig = new Set(p.fertig || []);
  if (!p.ids.some((id) => fertig.has(id))) return false;
  const offen = p.ids.filter((id) => !fertig.has(id));
  if (!offen.length) return true;
  const da = new Set(items.map((it) => it.id));
  return !offen.some((id) => da.has(id) || (id.startsWith('rw-') && rechenwegByKey[id.slice(3)]));
}
