import React, { useMemo } from 'react';
import { BILDER } from '../antje/bilder.js';
import { spruch, POSE } from '../antje/sprueche.js';

// Platzhalter-Figur, solange keine Bilder da sind
function Moewe() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="34" r="22" fill="#f4f4f4" stroke="#999" strokeWidth="2" />
      <circle cx="40" cy="28" r="3" fill="#222" />
      <path d="M50 32 l10 3 -10 3 z" fill="#f2b632" />
      <path d="M14 40 q12 -10 24 0" fill="none" stroke="#999" strokeWidth="2" />
    </svg>
  );
}

export const antjeAn = (ctx) => !!(ctx && ctx.data && ctx.data.settings && ctx.data.settings.antje);

// Antje mit Sprechblase. anlass wie in sprueche.js; werte für Platzhalter.
export function Antje({ anlass, werte, klein, stumm }) {
  const text = useMemo(() => spruch(anlass, werte), [anlass, JSON.stringify(werte || {})]);
  const pose = POSE[anlass] || 'neutral';
  const bild = BILDER[pose] || BILDER.neutral;
  return (
    <div className={'antje' + (klein ? ' klein' : '')} role="status">
      <div className={'antje-bild pose-' + pose}>{bild ? <img src={bild} alt="" /> : <Moewe />}</div>
      {!stumm && (
        <p className="antje-blase" key={text}>
          {text}
        </p>
      )}
    </div>
  );
}
