// Freitext bewerten, für Lernrunde und Arbeitsblatt. Niemand beurteilt sich selbst:
//   1. Kurze Lösungen (Wert, Fachwort) prüft die App genau, das geht immer (kurzantwort.js).
//   2. Auf der Claude-Seite bewertet Claude.
//   3. Sonst das Sprachmodell auf dem Gerät (local-ai.js). Es kostet nichts und läuft ohne Netz, sobald es geladen ist.
// Geht nichts davon, kommt NichtBewertet. Dann bleibt die Antwort gespeichert und zählt weder als richtig noch als falsch.
import { getSample, gradeOpen } from './ai.js';
import { ergebnisAus } from './ergebnis.js';
import { kurzUrteil } from './kurzantwort.js';

export class NichtBewertet extends Error {
  constructor(grund, text, ursache) {
    super(text, { cause: ursache }); // ursache: technischer Fehler, nur zum Nachsehen
    this.grund = grund; // modell-fehlt | modell-fehler
  }
}

// Freitext, den nicht schon eine feste Lösung prüft (Auswahl, Ergebnis, Lücken, Beschriften …)
export const istFreitext = (it) => it.type === 'open' || (it.type === 'card' && !ergebnisAus(it));

const KURZ_TEXT = (k) => (k.punkte === 10 ? 'Stimmt mit der Lösung überein.' : `Gefehlt hat: ${k.fehlend.join(', ')}.`);

export async function bewerteAntwort(antwort, it, settings = {}, { laden, wartenMs, claude = getSample, claudeBewerten = gradeOpen } = {}) {
  const kurz = it.stichworte ? null : kurzUrteil(antwort, it);
  if (kurz && kurz.sicher) return { punkte: kurz.punkte, begruendung: KURZ_TEXT(kurz), fehlt: [], ursache: null };
  if (await claude()) {
    try {
      return await claudeBewerten({ q: it.kontext ? `${it.kontext}\n\n${it.q}` : it.q, a: it.a, answer: antwort });
    } catch (e) {
      // dann das Modell auf dem Gerät
    }
  }
  if (!settings.lokaleKi) throw new NichtBewertet('modell-fehlt', 'Zum Bewerten braucht dein Gerät einmal das Sprachmodell (ca. 120 MB). Danach geht es auch ohne Netz.');
  const { bewerteLokal, feedbackLokal } = await import('./local-ai.js');
  let g;
  try {
    g = await bewerteLokal(antwort, it, { kurz, ...(laden ? { laden } : {}), ...(wartenMs ? { wartenMs } : {}) });
  } catch (e) {
    const zeit = e && e.message === 'Zeitüberschreitung';
    throw new NichtBewertet('modell-fehler', zeit ? 'Das Sprachmodell lädt noch.' : 'Das Sprachmodell ließ sich nicht starten. Zum ersten Laden brauchst du Internet.', e);
  }
  if (settings.lokalesLlm) {
    try {
      const f = await feedbackLokal(antwort, it, g.punkte);
      if (f) g.begruendung = f + ' ' + g.begruendung;
    } catch (e) {
      /* ohne Feedback-Text */
    }
  }
  return g;
}
