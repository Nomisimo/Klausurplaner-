import React from 'react';
import { truheFoto } from '../truhe3d.js';

// Schatztruhe als Bild. zustand: zu (verschlossen, grau) | bereit (geschlossen, darf geöffnet werden) | offen
// groesse: klein | mittel | gross, jede sieht anders aus. Ohne WebGL gibt es die gezeichnete Fassung.
export function TruheBild({ zustand = 'zu', groesse = 'gross', className = '' }) {
  const foto = truheFoto(groesse, zustand === 'offen');
  if (foto) return <img className={`truhe-bild t-${zustand} ${className}`} src={foto} alt="" draggable="false" />;
  return (
    <svg className={`truhe-bild t-${zustand} ${className}`} viewBox="0 0 120 110" aria-hidden="true">
      <ellipse className="t-schatten" cx="60" cy="102" rx="46" ry="5" />
      {/* Innenseite mit Münzen, erst zu sehen, wenn der Deckel oben ist */}
      <g className="t-innen">
        <path d="M16 34 H104 V62 H16 Z" fill="#3b2313" />
        <g fill="#f6c945" stroke="#c98a12" strokeWidth="1.5">
          <circle cx="32" cy="56" r="8" />
          <circle cx="88" cy="56" r="8" />
          <circle cx="46" cy="51" r="9" />
          <circle cx="74" cy="51" r="9" />
          <circle cx="60" cy="47" r="10" />
        </g>
        <path d="M60 41 l1.8 4 4.4 .4 -3.3 2.9 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -2.9 4.4 -.4 Z" fill="#fff3c4" />
      </g>
      <g className="t-kasten">
        <rect x="14" y="56" width="92" height="44" rx="6" fill="var(--t-holz)" />
        <path d="M14 71 H106 M14 86 H106" stroke="var(--t-fuge)" strokeWidth="2" />
        <rect x="24" y="56" width="10" height="44" fill="var(--t-band)" />
        <rect x="86" y="56" width="10" height="44" fill="var(--t-band)" />
        <rect x="14" y="56" width="92" height="7" rx="2" fill="var(--t-band)" />
      </g>
      <g className="t-deckel">
        <path d="M12 56 V42 Q12 18 36 18 H84 Q108 18 108 42 V56 Z" fill="var(--t-deckel)" />
        <path d="M13 38 H107" stroke="var(--t-fuge)" strokeWidth="2" />
        <path d="M24 56 V24 Q28 20 34 18.5 V56 Z M96 56 V24 Q92 20 86 18.5 V56 Z" fill="var(--t-band)" />
        <rect x="12" y="50" width="96" height="7" rx="2" fill="var(--t-band)" />
      </g>
      <g className="t-schloss">
        <rect x="49" y="50" width="22" height="24" rx="5" fill="var(--t-schloss)" stroke="var(--t-fuge)" strokeWidth="2" />
        <circle cx="60" cy="59" r="3.5" fill="#2a1a0e" />
        <path d="M58.5 60 h3 l1.2 8 h-5.4 Z" fill="#2a1a0e" />
      </g>
    </svg>
  );
}
