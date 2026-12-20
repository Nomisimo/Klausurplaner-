import React, { useEffect, useMemo } from 'react';
import { AntjeFigur } from './AntjeFigur.jsx';
import { spruch } from '../antje/sprueche.js';

// Großer Antje-Dialog für besondere Momente: Serie, Meilenstein, Fehler, Lob.
// art: idle | happy | streak | fail | milestone
const ART = {
  idle: { pose: 'neutral', anlass: 'start' },
  happy: { pose: 'jubel', anlass: 'richtig', zustand: 'ist-froh' },
  streak: { pose: 'streak', anlass: 'streak', zustand: 'ist-froh' },
  fail: { pose: 'trost', anlass: 'falsch', zustand: 'ist-traurig' },
  milestone: { pose: 'meilenstein', anlass: 'meilenstein', zustand: 'ist-froh' },
};

export function Konfetti({ n = 60 }) {
  const teile = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        links: Math.random() * 100,
        verz: Math.random() * 0.6,
        dauer: 1.6 + Math.random() * 1.4,
        farbe: ['#e5533d', '#f2b632', '#3fa7d6', '#59cd90', '#a77de8', '#ff8fab'][i % 6],
        dreh: Math.random() * 720 - 360,
        breite: 6 + Math.random() * 6,
      })),
    [n],
  );
  return (
    <div className="konfetti" aria-hidden="true">
      {teile.map((t, i) => (
        <i key={i} style={{ left: t.links + '%', animationDelay: t.verz + 's', animationDuration: t.dauer + 's', background: t.farbe, width: t.breite, '--dreh': t.dreh + 'deg' }} />
      ))}
    </div>
  );
}

export function AntjeOverlay({ art = 'happy', text, meilensteine = [], serie, onClose }) {
  const a = ART[art] || ART.happy;
  const satz = useMemo(() => text || (art === 'streak' && serie === 1 ? 'Tag eins einer neuen Serie. Morgen machen wir weiter.' : null) || spruch(a.anlass, { n: serie, titel: meilensteine.map((m) => m.titel).join(', ') }), [text, art]);
  useEffect(() => {
    const on = (e) => (e.key === 'Escape' || e.key === 'Enter') && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);
  const feiern = art === 'milestone' || art === 'streak';
  return (
    <div className={'antje-overlay art-' + art} role="dialog" aria-modal="true" aria-label="Antje" onClick={onClose}>
      {feiern && <Konfetti />}
      <div className="antje-overlay-karte" onClick={(e) => e.stopPropagation()}>
        <AntjeFigur className={'antje-gross pose-' + a.pose} pose={a.pose} zustand={a.zustand} sprechen={1800} />
        {art === 'milestone' && <div className="truhe" aria-hidden="true">🎁</div>}
        {art === 'streak' && (
          <div className="serie-gross">
            <span>🔥</span>
            <b>{serie}</b>
            <small>{serie === 1 ? 'Tag' : 'Tage am Stück'}</small>
          </div>
        )}
        <p className="antje-overlay-text">{satz}</p>
        {meilensteine.length > 0 && (
          <ul className="meilenstein-liste">
            {meilensteine.map((m) => (
              <li key={m.id}>
                <b>{m.titel}</b> <small>+{m.xp || 25} XP</small>
              </li>
            ))}
          </ul>
        )}
        <button className="primary big" autoFocus onClick={onClose}>
          Weiter
        </button>
      </div>
    </div>
  );
}
