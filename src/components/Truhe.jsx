import React, { useEffect, useState } from 'react';
import { AntjeFigur } from './AntjeFigur.jsx';
import { Konfetti } from './AntjeOverlay.jsx';
import { TruheBild } from './TruheBild.jsx';
import { belohnungText } from '../truhen.js';
import { klang } from '../klang.js';

const datum = (tag) => new Date(tag + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Belohnungen({ inhalt }) {
  return (
    <ul className="belohnungen">
      {inhalt.map((b, i) => {
        const t = belohnungText(b);
        return (
          <li key={i} style={{ '--v': i * 0.18 + 's' }}>
            <span className="belohnung-symbol" aria-hidden="true">
              {t.symbol}
            </span>
            <span>
              <b>{t.titel}</b>
              {t.text && <small>{t.text}</small>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// Inhalt einer Truhe. neu: gerade geöffnet, dann wackelt sie erst und springt auf.
// Gespeichert ist die Belohnung schon vorher, Schließen mitten in der Animation verliert nichts.
export function TruheDialog({ label, eintrag, neu = false, settings, onClose }) {
  const [offen, setOffen] = useState(!neu || ruhig());
  useEffect(() => {
    if (offen) return undefined;
    klang('truhe', settings);
    const t = setTimeout(() => setOffen(true), 1100);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (neu && offen) klang('fertig', settings);
  }, [offen]);
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="antje-overlay art-truhe" role="dialog" aria-modal="true" aria-label={`Truhe ${label}`} onClick={onClose}>
      {neu && offen && <Konfetti />}
      <div className="antje-overlay-karte" onClick={(e) => e.stopPropagation()}>
        <div className={'truhe-buehne' + (offen ? ' auf' : ' wackelt') + (neu ? ' neu' : '')}>
          <TruheBild zustand={offen ? 'offen' : 'bereit'} />
          {neu && <AntjeFigur className="truhe-antje" pose="meilenstein" zustand={offen ? 'ist-froh' : 'ist-staunend'} />}
        </div>
        <div className="truhe-inhalt" aria-live="polite">
          {offen ? (
            <>
              <p className="antje-overlay-text">{neu ? `Truhe ${label} ist auf!` : `Truhe ${label}`}</p>
              {!neu && eintrag.am && <p className="muted">Geöffnet am {datum(eintrag.am)}</p>}
              <Belohnungen inhalt={eintrag.inhalt || []} />
            </>
          ) : (
            <p className="antje-overlay-text">Moment, die klemmt …</p>
          )}
        </div>
        <button className="primary big" autoFocus onClick={offen ? onClose : () => setOffen(true)}>
          {!offen ? 'Überspringen' : neu ? 'Einsammeln' : 'Schließen'}
        </button>
      </div>
    </div>
  );
}
