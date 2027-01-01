import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, RefreshCw, Smartphone, X } from 'lucide-react';
import { AntjeFigur } from './AntjeFigur.jsx';
import { useZurueck } from '../zurueck.js';

const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const grenze = (x, a, b) => Math.max(a, Math.min(b, x));

// Vorderseite: Name und Bild. selten: Alles ist Regenbogen-Folie, Antje nur als Linien darin. Die Folie wandert mit --x und --y (0 bis 1).
function Vorne({ karte }) {
  return (
    <div className="holo-seite holo-vorne">
      {karte.selten && <span className="holo-folie" aria-hidden="true" />}
      <div className="holo-bild">
        <AntjeFigur id={karte.motiv} />
      </div>
      <b className="holo-name">{karte.titel}</b>
      <span className="holo-glanz" aria-hidden="true" />
    </div>
  );
}

// Kleine Karte fürs Sammelheft: sieht genau aus wie die große, ein Tippen öffnet sie.
// n versetzt den Glanz, damit nicht alle Karten gleich spiegeln.
export function KarteKlein({ karte, n = 0, onClick }) {
  return (
    <button className={'holo-szene klein' + (karte.selten ? ' selten' : '')} onClick={onClick} aria-label={karte.titel} style={{ '--x': 0.15 + ((n * 0.37) % 0.7), '--y': 0.2 + ((n * 0.23) % 0.6) }}>
      <span className="holo-karte">
        <Vorne karte={karte} />
      </span>
    </button>
  );
}

// Große Karte: mit Finger oder Maus kippen, auf Handys mit Lagesensor auch durch Neigen.
// Tippen dreht sie um, hinten stehen Spruch, Bedeutung und Quelle. Unberührt schwingt sie leicht.
export function HoloKarte({ karte, neigen = true }) {
  const ref = useRef(null);
  const [hinten, setHinten] = useState(false);
  const start = useRef(null);
  const beruehrt = useRef(0); // wann zuletzt bewegt
  const [frage, setFrage] = useState(() => neigen && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function');

  // Sanft zum Ziel: Finger, Neigung oder leichtes Schwingen
  const ziel = useRef([0.5, 0.5]);
  useEffect(() => {
    const el = ref.current;
    if (ruhig() || !el) return undefined;
    let raf;
    let [x, y] = [0.5, 0.5];
    const lauf = (t) => {
      if (t - beruehrt.current > 1200) ziel.current = [0.5 + Math.sin(t / 900) * 0.28, 0.5 + Math.cos(t / 1300) * 0.2];
      x += (ziel.current[0] - x) * 0.14;
      y += (ziel.current[1] - y) * 0.14;
      el.style.setProperty('--x', x.toFixed(3));
      el.style.setProperty('--y', y.toFixed(3));
      raf = requestAnimationFrame(lauf);
    };
    raf = requestAnimationFrame(lauf);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!neigen || frage || ruhig() || typeof DeviceOrientationEvent === 'undefined') return undefined;
    let mitte = null; // Haltung beim Öffnen
    let letzte = [0, 0];
    const on = (e) => {
      if (e.beta === null || e.gamma === null) return;
      if (!mitte) mitte = [e.gamma, e.beta];
      if (Math.hypot(e.gamma - letzte[0], e.beta - letzte[1]) < 0.4) return;
      letzte = [e.gamma, e.beta];
      beruehrt.current = performance.now();
      ziel.current = [grenze(0.5 + (e.gamma - mitte[0]) / 50, 0, 1), grenze(0.5 + (e.beta - mitte[1]) / 50, 0, 1)];
    };
    addEventListener('deviceorientation', on);
    return () => removeEventListener('deviceorientation', on);
  }, [frage]);

  const zeiger = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    beruehrt.current = performance.now();
    ziel.current = [grenze((e.clientX - r.left) / r.width, 0, 1), grenze((e.clientY - r.top) / r.height, 0, 1)];
  };
  const erlauben = () =>
    DeviceOrientationEvent.requestPermission()
      .then((r) => r === 'granted' && setFrage(false))
      .catch(() => {});

  return (
    <div className="holo-gross" onClick={(e) => e.stopPropagation()}>
      <div
        ref={ref}
        className={'holo-szene' + (karte.selten ? ' selten' : '')}
        onPointerDown={(e) => ((start.current = [e.clientX, e.clientY]), zeiger(e))}
        onPointerMove={zeiger}
        onClick={(e) => {
          const s = start.current;
          if (e.target.closest('a') || (s && Math.hypot(e.clientX - s[0], e.clientY - s[1]) > 10)) return;
          setHinten((h) => !h);
        }}
      >
        <div className={'holo-karte' + (hinten ? ' hinten' : '')}>
          <Vorne karte={karte} />
          <div className="holo-seite holo-hinten" aria-hidden={!hinten}>
            <small>{karte.titel}</small>
            <p className={'holo-spruch' + (karte.spruch.length < 14 ? ' kurz' : karte.spruch.length > 60 ? ' lang' : '')}>{karte.spruch}</p>
            <p className="holo-heisst">{karte.heisst}</p>
            {karte.url ? (
              <a className="holo-quelle" href={karte.url} target="_blank" rel="noreferrer" tabIndex={hinten ? 0 : -1}>
                {karte.quelle} <ExternalLink size={12} />
              </a>
            ) : (
              <span className="holo-quelle">{karte.quelle}</span>
            )}
            <span className="holo-glanz" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="holo-knoepfe">
        <button className="icon-btn" aria-label={hinten ? 'Bild zeigen' : 'Spruch zeigen'} onClick={() => setHinten((h) => !h)}>
          <RefreshCw size={22} />
        </button>
        {frage && !ruhig() && (
          <button className="icon-btn" aria-label="Mit dem Handy kippen" onClick={erlauben}>
            <Smartphone size={22} />
          </button>
        )}
      </div>
    </div>
  );
}

// Hängt direkt am body: In der Truhe würde .buehne > * sonst das position: fixed überschreiben
export function KarteDialog({ karte, onClose }) {
  useZurueck(onClose, { ebene: 1 });
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && (e.stopImmediatePropagation(), onClose());
    addEventListener('keydown', on, true);
    return () => removeEventListener('keydown', on, true);
  }, [onClose]);
  return createPortal(
    <div className="karte-buehne" role="dialog" aria-modal="true" aria-label={karte.titel} onClick={(e) => (e.stopPropagation(), onClose())}>
      <button className="icon-btn buehne-zu" aria-label="Schließen" autoFocus onClick={onClose}>
        <X size={24} />
      </button>
      <HoloKarte karte={karte} />
    </div>,
    document.body
  );
}
