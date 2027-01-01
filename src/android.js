// Nur in der Android-App: Zurück-Geste, Antipp-Effekt und Fenster, die man nach unten wegzieht.
// Das Aussehen steht in android.css (kommt über scripts/android-web.mjs nur in die Android-App).
import { beobachte, zurueck } from './zurueck.js';

const TIPPBAR = 'button, a[href], summary, label.schalter-zeile, label.wahl-zeile, [role="button"]';
const BLATT = '.knoten-blatt, .nach-panel:not(.fest), .modal[aria-labelledby], .antje-overlay-karte';
export const WEG_AB = 90; // so weit gezogen (px) geht ein Fenster zu

export function androidStart(app) {
  if (!app || !app.android) return;
  if (app.zurueck) {
    app.zurueck(zurueck);
    beobachte(app.zurueckAn);
  }
  antippen();
  wegziehen();
}

// Welle vom Finger aus. Liegt als eigene Ebene über dem Knopf, damit React nichts davon merkt.
function antippen() {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  addEventListener('pointerdown', (e) => {
    let el = e.target.closest && e.target.closest(TIPPBAR);
    if (!el || el.disabled || !e.isPrimary) return;
    if (el.parentElement && el.parentElement.matches('.tabs')) el = el.querySelector('svg') || el;
    const r = el.getBoundingClientRect();
    const welle = document.createElement('span');
    welle.className = 'welle' + (ruhig.matches ? ' ruhig' : '');
    welle.setAttribute('aria-hidden', 'true');
    const stil = getComputedStyle(el);
    Object.assign(welle.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: stil.borderRadius, color: stil.color });
    const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
    const y = Math.min(Math.max(e.clientY - r.top, 0), r.height);
    const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const kreis = document.createElement('i');
    Object.assign(kreis.style, { left: x - d / 2 + 'px', top: y - d / 2 + 'px', width: d + 'px', height: d + 'px' });
    welle.append(kreis);
    // Kurz warten: Wer scrollt, soll keine Welle sehen
    const warten = setTimeout(() => document.body.append(welle), 50);
    const ende = (ev) => {
      if (ev.type === 'pointerup' && !welle.isConnected) document.body.append(welle);
      clearTimeout(warten);
      welle.classList.add('weg');
      setTimeout(() => welle.remove(), ev.type === 'pointerup' ? 350 : 0);
      for (const t of ENDE) removeEventListener(t, ende, true);
    };
    for (const t of ENDE) addEventListener(t, ende, true);
  }, { passive: true });
}
const ENDE = ['pointerup', 'pointercancel', 'scroll'];

// Darf ab dieser Stelle gezogen werden? Nicht, solange zwischen Finger und Fenster noch etwas hochscrollen kann.
function obenAn(el, blatt) {
  for (let n = el; n; n = n.parentElement) {
    if (n.scrollTop > 0) return false;
    if (n === blatt) return true;
  }
  return false;
}

function wegziehen() {
  let zug = null;
  addEventListener('touchstart', (e) => {
    const ziel = e.target.closest ? e.target : null;
    const blatt = ziel && ziel.closest(BLATT);
    zug = null;
    if (!blatt || e.touches.length !== 1 || ziel.closest('input, textarea, select') || !obenAn(ziel, blatt)) return;
    const t = e.touches[0];
    zug = { blatt, x: t.clientX, y: t.clientY, weg: 0, an: false };
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (!zug) return;
    const t = e.touches[0];
    const dy = t.clientY - zug.y;
    if (!zug.an) {
      if (Math.abs(dy) < 8 && Math.abs(t.clientX - zug.x) < 8) return;
      if (dy < Math.abs(t.clientX - zug.x) || e.touches.length !== 1) return void (zug = null); // nach oben oder zur Seite
      zug.an = true;
      zug.blatt.style.animation = 'none';
      zug.blatt.style.transition = 'none';
    }
    if (e.cancelable) e.preventDefault();
    zug.weg = Math.max(0, dy);
    zug.blatt.style.transform = `translateY(${zug.weg}px)`;
  }, { passive: false });
  const los = (e) => {
    const z = zug;
    zug = null;
    if (!z || !z.an) return;
    z.blatt.style.transition = 'transform 0.2s ease-out';
    if (e.type === 'touchend' && z.weg > WEG_AB) {
      z.blatt.style.transform = 'translateY(100%)';
      setTimeout(() => {
        zurueck();
        // Blieb es offen (etwa nur einen Eintrag zurück), wieder an seinen Platz
        requestAnimationFrame(() => z.blatt.isConnected && (z.blatt.style.transform = ''));
      }, 180);
    } else z.blatt.style.transform = '';
  };
  addEventListener('touchend', los);
  addEventListener('touchcancel', los);
}
