// App-Symbol passend zum Beruf: Browser-Tab und Startbildschirm (src/symbol-kopf.js), PC-App und Android-App (ppDesktop.symbol).
// iOS liest das Symbol nur beim Hinzufügen zum Home-Bildschirm, danach bleibt es, wie es ist.
const KEY = 'pruefungsplaner:symbol';

export function symbolSetzen(beruf, w = window) {
  try {
    w.localStorage.setItem(KEY, beruf);
  } catch (e) {
    /* ohne localStorage gilt es bis zum Neuladen */
  }
  if (w.ppSymbol) w.ppSymbol(beruf);
  if (w.ppDesktop && w.ppDesktop.symbol) w.ppDesktop.symbol(beruf);
}

// Letzter Schritt der Einrichtung (views/Installieren.jsx) steht noch offen: überlebt das Neuladen, nicht das Schließen
const SCHRITT = 'pruefungsplaner:installieren';
export function schrittOffen() {
  try {
    return sessionStorage.getItem(SCHRITT) === '1';
  } catch (e) {
    return false;
  }
}
export function schrittMerken(an) {
  try {
    if (an) sessionStorage.setItem(SCHRITT, '1');
    else sessionStorage.removeItem(SCHRITT);
  } catch (e) {
    /* egal */
  }
}

// Safari kann das Symbol schon beim Laden der Seite gelesen haben. Kam sie noch mit dem eines anderen Berufs,
// einmal neu laden, aber erst, wenn alles auf dem Server ist. Ohne Netz bleibt die Seite stehen.
export async function neuLadenFuerSymbol(store, beruf, w = window) {
  if (!w.ppSymbol || (w.ppSymbol.geladen || 'vt') === beruf) return false;
  for (let i = 0; i < 10; i++) {
    await store.flush();
    if (!store.pending.size && !store.pendingSettings && !store.inflight) {
      if (!schrittOffen()) return false; // inzwischen weitergetippt
      w.location.reload();
      return true;
    }
    await new Promise((ok) => setTimeout(ok, 300));
  }
  return false;
}
