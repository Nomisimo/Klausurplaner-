// Bildschirmtastatur am Handy: Höhe als CSS-Variable --tastatur, damit Leisten unten
// (Eingabe und „Prüfen“) über der Tastatur hängen statt dahinter zu verschwinden.
import { useEffect } from 'react';

export function useTastatur() {
  useEffect(() => {
    const vv = typeof window !== 'undefined' && window.visualViewport;
    if (!vv) return undefined;
    const root = document.documentElement;
    const setze = () => {
      const h = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      root.style.setProperty('--tastatur', h + 'px');
      root.classList.toggle('tastatur-offen', h > 80);
    };
    vv.addEventListener('resize', setze);
    vv.addEventListener('scroll', setze);
    setze();
    return () => {
      vv.removeEventListener('resize', setze);
      vv.removeEventListener('scroll', setze);
      root.style.removeProperty('--tastatur');
      root.classList.remove('tastatur-offen');
    };
  }, []);
}
