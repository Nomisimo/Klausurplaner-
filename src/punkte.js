// Ab wann eine Antwort mit Punkten (0 bis 10) als richtig oder teilweise gilt. Überall dieselbe Grenze:
// Anzeige, Wiederholung (FSRS), Lernmodell und XP.
export const RICHTIG_AB = 7;
export const TEILWEISE_AB = 5;
export const punkteUrteil = (p) => (p >= RICHTIG_AB ? 'richtig' : p >= TEILWEISE_AB ? 'teilweise' : 'falsch');
