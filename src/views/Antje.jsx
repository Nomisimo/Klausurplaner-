import React, { useMemo } from 'react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { spruch, POSE } from '../antje/sprueche.js';

// Stimmung je Anlass für die animierte Figur
const ZUSTAND = { richtig: 'ist-froh', richtigSchnell: 'ist-froh', endeGut: 'ist-froh', falsch: 'ist-traurig', endeSchwer: 'ist-traurig', comboWeg: 'ist-traurig', aufgedeckt: 'ist-staunend', meilenstein: 'ist-froh' };

export const antjeAn = (ctx) => !!(ctx && ctx.data && ctx.data.settings && ctx.data.settings.antje);

// Antje mit Sprechblase. anlass wie in sprueche.js; werte für Platzhalter.
export function Antje({ anlass, werte, klein, stumm }) {
  const text = useMemo(() => spruch(anlass, werte), [anlass, JSON.stringify(werte || {})]);
  const pose = POSE[anlass] || 'neutral';
  return (
    <div className={'antje' + (klein ? ' klein' : '')} role="status">
      <div className={'antje-bild pose-' + pose}>
        <AntjeFigur pose={anlass} sprechen={stumm ? 0 : 1600} data-text={text} zustand={ZUSTAND[anlass]} />
      </div>
      {!stumm && (
        <p className="antje-blase" key={text}>
          {text}
        </p>
      )}
    </div>
  );
}
