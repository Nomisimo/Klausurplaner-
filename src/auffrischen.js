// Hält einen Abschnitt von selbst aktuell, solange die App sichtbar ist. Der nächste Abruf kommt erst takt ms nach dem letzten.
// Im Hintergrund ruht es. Kommt die App wieder nach vorn oder das Netz zurück, geht es sofort weiter:
// iOS hält die Timer einer Web-App im Hintergrund an.
export function auffrischen(hole, takt, { dok = document, fenster = window } = {}) {
  let aus = false;
  let laeuft = false;
  let t;
  const los = async () => {
    clearTimeout(t);
    if (aus || laeuft || dok.visibilityState !== 'visible') return;
    laeuft = true;
    try {
      await hole();
    } catch (e) {
      /* beim nächsten Mal */
    }
    laeuft = false;
    if (!aus) t = setTimeout(los, takt);
  };
  dok.addEventListener('visibilitychange', los);
  fenster.addEventListener('pageshow', los);
  fenster.addEventListener('online', los);
  los();
  return () => {
    aus = true;
    clearTimeout(t);
    dok.removeEventListener('visibilitychange', los);
    fenster.removeEventListener('pageshow', los);
    fenster.removeEventListener('online', los);
  };
}
