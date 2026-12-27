// Feste Reihenfolge zum selben Inhalt: Eine neue schwere Aufgabe wartet, bis die leichtere sitzt.
//   1. Vorstufen (data/gruppen.js): genau diese leichtere Aufgabe muss gelöst sein.
//   2. Gruppen: Gibt es in der Gruppe deutlich leichtere Aufgaben, muss eine davon gelöst sein.
// Nur neue Aufgaben warten. Was schon bekannt ist, wiederholt FSRS wie geplant.
import { VORSTUFEN, gruppeVon, rohId } from './data/gruppen.js';
import { schwierigkeit } from './lernmodell.js';

const STUFE = 100; // ab diesem Abstand gilt eine Aufgabe als leichter
const IST_VORSTUFE = new Set(Object.values(VORSTUFEN));

// Einmal richtig (auch langsam oder teilweise) genügt. „zeiten“ entstehen nur bei richtigen
// Antworten und bleiben, wenn die Aufgabe später wieder falsch war.
// Bei Lückentexten steht dafür die Stufe.
export const geloest = (st) => !!(st && st.fsrs && (st.lastRating >= 2 || st.stufe > 0 || (st.zeiten || []).length));

// Prüfer für eine Auswahl: wartet(aufgabe) → true, solange die leichtere noch fehlt.
// Zählt nur, was in items vorkommt: Ausgeblendete oder abgewählte Aufgaben halten nichts auf.
export function wartetIn(items, state) {
  const perId = new Map();
  const gruppen = new Map();
  for (const it of items) {
    perId.set(rohId(it), it);
    const g = gruppeVon(it);
    if (!g) continue;
    if (!gruppen.has(g)) gruppen.set(g, []);
    gruppen.get(g).push(it);
  }
  const ok = (it) => geloest(state[it.stateId || it.id]);
  return (it) => {
    const roh = rohId(it);
    const vor = perId.get(VORSTUFEN[roh]);
    if (vor && !ok(vor)) return true;
    // Eine Vorstufe wartet nie auf ihre Gruppe, sonst könnten sich zwei gegenseitig aufhalten
    if (IST_VORSTUFE.has(roh)) return false;
    const leichter = (gruppen.get(gruppeVon(it)) || []).filter((x) => schwierigkeit(x) <= schwierigkeit(it) - STUFE);
    return leichter.length > 0 && !leichter.some(ok);
  };
}
