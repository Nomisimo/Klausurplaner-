import React, { useState } from 'react';
import { ExternalLink, SquarePlay, X } from 'lucide-react';
import { einbettung, spieltInApp } from '../video.js';

// Video als Zeile zum Antippen, danach der Player an derselben Stelle.
// Erst beim Antippen geht eine Anfrage an YouTube oder Vimeo. Lässt sich das Video nicht einbetten, öffnet es der Browser.
export function Video({ url, titel }) {
  const [an, setAn] = useState(false);
  const e = spieltInApp() ? einbettung(url) : null;
  if (!e)
    return (
      <a className="video-zeile" href={url} target="_blank" rel="noopener noreferrer">
        <SquarePlay size={18} aria-label="Video" /> <span>{titel}</span>
      </a>
    );
  if (!an)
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
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="video-fuss">
        <a href={url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={15} aria-hidden="true" /> Bei {e.anbieter} öffnen
        </a>
        <button type="button" className="small link" onClick={() => setAn(false)}>
          <X size={15} aria-hidden="true" /> Schließen
        </button>
      </div>
    </div>
  );
}
