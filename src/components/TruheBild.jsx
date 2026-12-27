import React from 'react';
import { truheFoto } from '../truhe3d.js';

// Truhe als Bild, im Stil von Antjes Cases. zustand: zu (verschlossen, grau) | bereit (geschlossen, darf geöffnet werden) | offen
// groesse: klein | level | mittel | gross, jede sieht anders aus. Ohne WebGL gibt es die gezeichnete Fassung.
export function TruheBild({ zustand = 'zu', groesse = 'gross', className = '' }) {
  const foto = truheFoto(groesse, zustand === 'offen');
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
