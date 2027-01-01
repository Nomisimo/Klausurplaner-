import React, { useState } from 'react';
import { ExternalLink, Play, X } from 'lucide-react';
import { darfVorladen, einbettung, spieltInApp } from '../video.js';

// Inhalt des Abspielknopfs, auch für Videodateien aus Moodle
export const VideoKnopf = ({ titel, von }) => (
  <>
    <span className="video-play" aria-hidden="true">
      <Play size={20} fill="currentColor" />
    </span>
    <span>
      <b>{titel}</b>
      {von && <small className="muted">{von}</small>}
    </span>
  </>
);

// Video als Abspielknopf, nach dem Antippen der Player an derselben Stelle. Vorher geht keine Anfrage raus.
// direkt: im WLAN steht gleich der Player da und wartet auf den Tipp auf Abspielen (siehe darfVorladen).
// Lässt sich das Video nicht einbetten, öffnet es der Browser.
export function Video({ url, titel, direkt = false }) {
  const [an, setAn] = useState(() => (direkt && darfVorladen() ? 'bereit' : ''));
  const e = spieltInApp() ? einbettung(url, an === 'spielt') : null;
  if (!e)
    return (
      <a className="video-zeile" href={url} target="_blank" rel="noopener noreferrer">
        <VideoKnopf titel={titel} von="Öffnet im Browser" />
      </a>
    );
  if (!an)
    return (
      <button type="button" className="video-zeile" aria-label={`Video abspielen: ${titel}, ${e.anbieter}`} onClick={() => setAn('spielt')}>
        <VideoKnopf titel={titel} von={e.anbieter} />
      </button>
    );
  return (
    <div className="video">
      <iframe
        src={e.src}
        title={titel}
        loading={an === 'bereit' ? 'lazy' : undefined}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="video-fuss">
        {an === 'bereit' && <span>{titel}</span>}
        <a href={url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={15} aria-hidden="true" /> Bei {e.anbieter} öffnen
        </a>
        {an === 'spielt' && (
          <button type="button" className="small link" onClick={() => setAn('')}>
            <X size={15} aria-hidden="true" /> Schließen
          </button>
        )}
      </div>
    </div>
  );
}
