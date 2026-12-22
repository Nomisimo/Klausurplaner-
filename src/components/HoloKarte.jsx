import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { AntjeFigur } from './AntjeFigur.jsx';

const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const grenze = (x, a, b) => Math.max(a, Math.min(b, x));

// Sammelkarte zum Kippen: mit Finger oder Maus, auf Handys mit Lagesensor auch durch Neigen.
// Der Glanz wandert über CSS-Variablen mit (--x, --y: 0 bis 1).
export function HoloKarte({ karte }) {
  const ref = useRef(null);
  const [bewegt, setBewegt] = useState(false);
  const stelle = (x, y) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--x', x.toFixed(3));
    el.style.setProperty('--y', y.toFixed(3));
  };
  const zeiger = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setBewegt(true);
    stelle(grenze((e.clientX - r.left) / r.width, 0, 1), grenze((e.clientY - r.top) / r.height, 0, 1));
  };
  const los = () => {
    setBewegt(false);
    stelle(0.5, 0.5);
  };
  // Neigen: die Haltung beim Öffnen ist die Mitte
  const [frage, setFrage] = useState(() => typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function');
  useEffect(() => {
    if (frage || ruhig() || typeof DeviceOrientationEvent === 'undefined') return undefined;
    let mitte = null;
    const on = (e) => {
      if (e.beta === null || e.gamma === null) return;
      if (!mitte) mitte = [e.gamma, e.beta];
      setBewegt(true);
      stelle(grenze(0.5 + (e.gamma - mitte[0]) / 50, 0, 1), grenze(0.5 + (e.beta - mitte[1]) / 50, 0, 1));
    };
    addEventListener('deviceorientation', on);
    return () => removeEventListener('deviceorientation', on);
  }, [frage]);
  const erlauben = () =>
    DeviceOrientationEvent.requestPermission()
      .then((r) => r === 'granted' && setFrage(false))
      .catch(() => {});
  return (
    <>
      <div className="holo-szene" onPointerDown={zeiger} onPointerMove={zeiger} onPointerLeave={los} onPointerUp={(e) => e.pointerType !== 'mouse' && los()} onPointerCancel={los}>
        <div ref={ref} className={'holo-karte' + (karte.selten ? ' selten' : '') + (bewegt ? ' bewegt' : '')}>
          <div className="holo-kopf">
            <b>{karte.titel}</b>
            <span>{karte.selten ? '★ Holo' : 'Karte'}</span>
          </div>
          <div className="holo-bild">
            <AntjeFigur id={karte.motiv} />
          </div>
          <p className={'holo-spruch' + (karte.spruch.length < 14 ? ' kurz' : karte.spruch.length > 60 ? ' lang' : '')}>{karte.spruch}</p>
          <span className="holo-folie" aria-hidden="true" />
          <span className="holo-glanz" aria-hidden="true" />
        </div>
      </div>
      {frage && !ruhig() && (
        <button className="link" onClick={erlauben}>
          Mit dem Handy kippen
        </button>
      )}
    </>
  );
}

export function KarteAnsicht({ karte }) {
  return (
    <>
      <HoloKarte karte={karte} />
      <p className="holo-heisst">{karte.heisst}</p>
      <a className="holo-quelle" href={karte.url} target="_blank" rel="noreferrer">
        Merkhilfe von {karte.quelle} <ExternalLink size={13} />
      </a>
    </>
  );
}

export function KarteDialog({ karte, onClose }) {
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="antje-overlay art-karte" role="dialog" aria-modal="true" aria-label={karte.titel} onClick={onClose}>
      <div className="antje-overlay-karte" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn holo-zu" aria-label="Schließen" autoFocus onClick={onClose}>
          <X size={20} />
        </button>
        <KarteAnsicht karte={karte} />
      </div>
    </div>
  );
}
