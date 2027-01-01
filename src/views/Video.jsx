import React, { useState } from 'react';
import { ExternalLink, SquarePlay, X } from 'lucide-react';
import { einbettung, spieltInApp } from '../video.js';

// direkt: gleich der Player. Er lädt, sobald er in die Nähe des Bildschirms kommt, und spielt erst auf Antippen.
// Sonst eine Zeile zum Antippen (lange Listen, weitere Videos), danach der Player an derselben Stelle.
// Ohne Internet oder wenn sich das Video nicht einbetten lässt, bleibt der Link in den Browser.
export function Video({ url, titel, direkt = false }) {
  const [an, setAn] = useState(false);
  const [netz] = useState(() => navigator.onLine !== false);
  const e = spieltInApp() && (netz || !direkt) ? einbettung(url, !direkt) : null;
  if (!e)
    return (
      <a className="video-zeile" href={url} target="_blank" rel="noopener noreferrer">
        <SquarePlay size={18} aria-label="Video" /> <span>{titel}</span>
      </a>
    );
  if (!an && !direkt)
    return (
      <button type="button" className="video-zeile" onClick={() => setAn(true)}>
        <SquarePlay size={18} aria-label="Video abspielen:" />{' '}
        <span>
          {titel} <small className="muted">{e.anbieter}</small>
        </span>
      </button>
    );
  return (
    <div className="video">
      <iframe
        src={e.src}
        title={titel}
        loading={direkt ? 'lazy' : undefined}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="video-fuss">
        {direkt && <span>{titel}</span>}
        <a href={url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={15} aria-hidden="true" /> Bei {e.anbieter} öffnen
        </a>
        {!direkt && (
          <button type="button" className="small link" onClick={() => setAn(false)}>
            <X size={15} aria-hidden="true" /> Schließen
          </button>
        )}
      </div>
    </div>
  );
}
