// Tastenkürzel am PC: Anzeige und Prüfungen an einer Stelle
import { useEffect, useRef } from 'react';

const MAC = typeof navigator !== 'undefined' && /mac/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');
export const taste = (t) => (MAC ? '⌘ ' : 'Strg ') + t;

// Tippt die Person gerade in ein Feld? Dann gehören die Tasten dem Feld.
export const imFeld = (el) => !!el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
// Liegt ein Fenster über der Seite?
export const fensterOffen = () => typeof document !== 'undefined' && !!document.querySelector('.modal-bg, .knoten-blatt-bg, .moodle-pdf, .formel-panel, .rundgang, .ps-bg, [aria-modal="true"], .nach-panel[role="dialog"]');

// Gehört dieser Tastendruck der Seite? Enter auf einem Knopf drückt den Knopf.
export function seitenTaste(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || imFeld(e.target) || fensterOffen()) return false;
  return !(e.key === 'Enter' && e.target && ['BUTTON', 'A', 'SUMMARY'].includes(e.target.tagName));
}

// Kürzel einer Seite: { Enter: fn, '/': fn }. aktiv: false schaltet sie ab.
export function useKuerzel(tasten, aktiv = true) {
  const ref = useRef(tasten);
  ref.current = tasten;
  useEffect(() => {
    if (!aktiv) return undefined;
    const on = (e) => {
      const fn = ref.current[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!fn || !seitenTaste(e)) return;
      e.preventDefault();
      fn();
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [aktiv]);
}
