import React, { useEffect, useState } from 'react';
import { truheFoto, truheFotoDa } from '../truhe3d.js';

// Truhe als Bild, im Stil von Antjes Cases. zustand: zu (verschlossen, grau) | bereit (geschlossen, darf geöffnet werden) | offen
// groesse: klein | level | mittel | gross, jede sieht anders aus. Ohne WebGL gibt es die gezeichnete Fassung.
export function TruheBild({ zustand = 'zu', groesse = 'gross', className = '' }) {
  const offen = zustand === 'offen';
  // Das erste Zeichnen in 3D dauert am Handy spürbar: erst die Seite zeigen, dann die Truhe
  const [, setN] = useState(0);
  const da = truheFotoDa(groesse, offen);
  useEffect(() => {
    if (da) return undefined;
    const uhr = setTimeout(() => (truheFoto(groesse, offen), setN((n) => n + 1)), 60);
    return () => clearTimeout(uhr);
  }, [groesse, offen, da]);
  if (!da) return <span className={`truhe-bild ${className}`} style={{ aspectRatio: 1 }} aria-hidden="true" />;
  const foto = truheFoto(groesse, offen);
  if (foto) return <img className={`truhe-bild t-${zustand} ${className}`} src={foto} alt="" draggable="false" />;
  return (
    <svg className={`truhe-bild t-${zustand} g-${groesse} ${className}`} viewBox="0 0 120 110" aria-hidden="true" stroke="#102b4d" strokeWidth="4" strokeLinejoin="round">
      {zustand === 'offen' && <rect x="16" y="8" width="88" height="46" rx="4" fill="#1b3355" />}
      {zustand === 'offen' && <circle cx="42" cy="46" r="13" fill="#f46e49" />}
      <rect x="12" y="50" width="96" height="50" rx="6" fill="var(--t-farbe)" />
      {zustand !== 'offen' && <rect x="12" y="26" width="96" height="26" rx="6" fill="var(--t-farbe)" />}
      <path d="M12 88 H108 V94 Q108 100 102 100 H18 Q12 100 12 94 Z" fill="var(--t-rand)" />
      <rect x="30" y="44" width="13" height="18" rx="3" fill="var(--t-rand)" />
      <rect x="77" y="44" width="13" height="18" rx="3" fill="var(--t-rand)" />
    </svg>
  );
}
