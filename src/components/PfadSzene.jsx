import React, { useEffect, useRef, useState } from 'react';
import { ANTJE_CSS, MOTIVE } from '../antje/motive.js';
import { ladeMotiv } from '../antje/figur.js';

// Kleine Szene neben dem Lernpfad: Antje bei der Arbeit, passend zum Lernfeld. Als Bild statt eingebettet, damit das Scrollen
// flüssig bleibt, und erst geladen, wenn sie bald zu sehen ist. Sie bewegt sich nicht.
export function PfadSzene({ motiv, x, y, g }) {
  const ref = useRef(null);
  const [src, setSrc] = useState('');
  useEffect(() => {
    let aktiv = true;
    let url = '';
    const laden = () =>
      ladeMotiv(motiv, MOTIVE).then((s) => {
        if (!aktiv || !s) return;
        const svg = s.replace('class="antje-svg"', 'class="antje-svg ist-still"').replace('>', `><style>${ANTJE_CSS.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>`);
        url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        setSrc(url);
      });
    const io = new IntersectionObserver(
      (l) => {
        if (!l.some((e) => e.isIntersecting)) return;
        io.disconnect();
        laden();
      },
      { rootMargin: '800px' },
    );
    io.observe(ref.current);
    return () => {
      aktiv = false;
      io.disconnect();
      if (url) URL.revokeObjectURL(url);
    };
  }, [motiv]);
  return (
    <li ref={ref} className="pfad-szene" aria-hidden="true" style={{ '--sx': Math.abs(x) + 'px', '--seite': Math.sign(x) || 1, '--g': g + 'px', top: y - g / 2 }}>
      {src && <img src={src} alt="" decoding="async" />}
    </li>
  );
}
