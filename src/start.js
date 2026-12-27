// Startbild ein- und ausblenden. Das Markup steht fest in der Seite (src/index.html, src/antje/startbild.js).
const MINDESTENS = 1200; // ms seit dem Öffnen, damit das Startbild in der App nicht nur aufblitzt
const AUSBLENDEN = 300;

// Wie lange das Startbild noch stehen bleibt. Nur beim Öffnen der installierten App, nie beim Neuladen oder im Browser-Tab.
export function restzeit({ installiert, neuGeladen, seitStart }) {
  return installiert && !neuGeladen ? Math.max(0, MINDESTENS - seitStart) : 0;
}

let uhr = 0;
let schonWeg = false;

export function startbild(laedt) {
  const el = typeof document !== 'undefined' && document.getElementById('start');
  if (!el) return;
  clearTimeout(uhr);
  if (laedt) {
    el.classList.remove('weg', 'aus');
    return;
  }
  // PC-App: Dort läuft das Startbild in einem eigenen Fenster, das Hauptfenster erscheint fertig
  const pc = window.ppDesktop && window.ppDesktop.startFertig;
  if (pc) {
    el.classList.add('weg', 'aus');
    pc();
    return;
  }
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const rest = schonWeg ? 0 : restzeit({
    installiert: !!(window.ppDesktop && window.ppDesktop.android) || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches,
    neuGeladen: !!nav && nav.type === 'reload',
    seitStart: performance.now(),
  });
  uhr = setTimeout(() => {
    schonWeg = true;
    el.classList.add('weg');
    uhr = setTimeout(() => el.classList.add('aus'), AUSBLENDEN); // hält auch die Animationen an
  }, rest);
}
