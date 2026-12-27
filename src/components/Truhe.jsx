import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AntjeFigur } from './AntjeFigur.jsx';
import { Konfetti, Hochzaehlen } from './AntjeOverlay.jsx';
import { TruheBild } from './TruheBild.jsx';
import { HoloKarte, KarteKlein, KarteDialog } from './HoloKarte.jsx';
import { truheBuehne } from '../truhe3d.js';
import { belohnungText, TRUHEN } from '../truhen.js';
import { karteVon } from '../data/sammelkarten.js';
import { klang } from '../klang.js';

const datum = (tag) => new Date(tag + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const FUNKEN = { klein: [1, 0.75, 0.3], level: [0.8, 0.6, 1], mittel: [0.35, 0.8, 1], gross: [1, 0.8, 0.3] };
// Die Karte kommt zuletzt, XP zuerst
const RANG = { xp: 0, joker: 1, doppel: 1, schutz: 2, sticker: 3, outfit: 4, karte: 5 };

function Symbol({ t }) {
  return t.motiv ? <AntjeFigur id={t.motiv} /> : t.bild ? <img src={t.bild} alt="" /> : <span>{t.symbol}</span>;
}

// Eine Belohnung groß, wie sie aus der Truhe fliegt
function Beute({ b }) {
  if (b.art === 'karte' && karteVon(b.id)) return <HoloKarte karte={karteVon(b.id)} neigen={false} />;
  const t = belohnungText(b);
  return (
    <div className={'beute art-' + b.art}>
      <Symbol t={t} />
      <b>{b.art === 'xp' ? <>+<Hochzaehlen bis={b.menge} /> XP</> : t.titel}</b>
    </div>
  );
}

// Gemalte Truhe mit räumlicher Bewegung: Sie dreht sich beim Fallen ein und beim Öffnen nach vorn. auf: Deckel offen, stoss: zählt hoch, jedes Mal hüpft sie und sprüht Funken.
function Truhe3D({ groesse, auf, stoss, onOhne }) {
  const ref = useRef(null);
  const st = useRef({ auf: false, stoss: 0 });
  st.current = { auf, stoss };
  useEffect(() => {
    const c = ref.current;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(c.clientWidth * dpr);
    c.height = Math.round(c.clientHeight * dpr);
    const b = c.width && truheBuehne(c, groesse);
    if (!b) {
      onOhne();
      return undefined;
    }
    let raf;
    let vor = 0;
    let zeit = 0;
    let [y, vy, s, vs, d, vd, glut] = [5.5, 0, 1, 0, 0, 0, 0];
    let gelandet = false;
    let offenSeit = null;
    let gesehen = 0;
    const lauf = (t) => {
      const dt = Math.min(0.033, vor ? (t - vor) / 1000 : 0.016);
      vor = t;
      zeit += dt;
      const { auf: offen, stoss: n } = st.current;
      if (offen && offenSeit === null) {
        offenSeit = zeit;
        gesehen = n;
        [y, vy, gelandet] = [0, 0, true];
      }
      // Fallen, aufkommen, nachfedern
      if (y > 0 || vy) {
        vy -= 26 * dt;
        y += vy * dt;
        if (y <= 0) {
          y = 0;
          vs -= Math.min(5, -vy * 0.45);
          vy = gelandet || vy > -4 ? 0 : -vy * 0.26;
          if (!vy) gelandet = true;
        }
      }
      // Öffnen: erst ducken und rütteln, dann springt der Deckel auf
      const seit = offenSeit === null ? -1 : zeit - offenSeit;
      const ducken = seit >= 0 && seit < 0.42;
      if (seit >= 0.42 && !glut) {
        glut = 0.01;
        vd = 13;
        vs += 5;
        b.spruehe(90, FUNKEN[groesse]);
      }
      if (glut) {
        glut = Math.min(1, glut + dt * 3.5);
        vd += ((1.85 - d) * 120 - vd * 11) * dt;
        d = Math.max(0, d + vd * dt);
        if (n > gesehen) {
          gesehen = n;
          vs -= 4;
          vd -= 5;
          b.spruehe(35, FUNKEN[groesse]);
        }
        if (Math.random() < dt * 9) b.spruehe(1, FUNKEN[groesse]);
      }
      vs += ((ducken ? 0.8 : 1) - s) * 190 * dt - vs * 9 * dt;
      s = Math.max(0.6, Math.min(1.4, s + vs * dt));
      // Vor dem Öffnen ab und zu ungeduldig wackeln
      const p = zeit % 1.9;
      const wackel = ducken ? Math.sin(zeit * 70) * 0.05 : offenSeit === null && gelandet && p < 0.4 ? Math.sin(p * 47) * 0.045 * (1 - p / 0.4) : 0;
      b.zeichne({ y, staucht: s, auf: d, glut, kipp: wackel, dreh: -0.55 + glut * 0.17 - Math.min(y, 5.5) * 0.75 + Math.sin(zeit * 0.9) * 0.12, dt });
      raf = requestAnimationFrame(lauf);
    };
    raf = requestAnimationFrame(lauf);
    return () => {
      cancelAnimationFrame(raf);
      b.weg();
    };
  }, []);
  return <canvas ref={ref} className="buehne-truhe" aria-hidden="true" />;
}

// Truhe öffnen: Sie fällt herein, jedes Tippen holt die nächste Belohnung heraus, am Ende liegt alles nebeneinander.
// neu = false zeigt nur, was drin war. Gespeichert ist die Belohnung schon vorher, Schließen verliert nichts.
export function TruheDialog({ titel, groesse = 'gross', eintrag, neu = false, settings, onClose }) {
  const inhalt = useMemo(() => [...(eintrag.inhalt || [])].sort((a, b) => (RANG[a.art] ?? 3) - (RANG[b.art] ?? 3)), [eintrag]);
  const [schritt, setSchritt] = useState(neu && !ruhig() ? -1 : inhalt.length); // -1 zu, dann Nummer der Belohnung, zuletzt alles
  const [da, setDa] = useState(false); // erste Belohnung wartet, bis der Deckel offen ist
  const [ohne3d, setOhne3d] = useState(false);
  const [karte, setKarte] = useState(null);
  const fertig = schritt >= inhalt.length;
  const rest = inhalt.length - 1 - schritt;

  useEffect(() => {
    if (schritt === -1) return klang('truhe', settings);
    if (schritt === 0) {
      const t = setTimeout(() => (setDa(true), klang('combo', settings)), 620);
      return () => clearTimeout(t);
    }
    if (neu) klang(fertig ? 'fertig' : 'combo', settings);
    return undefined;
  }, [schritt]);
  // Solange die Truhe offen ist, scrollt nichts: weder die Seite dahinter noch die Bühne selbst
  useEffect(() => {
    const el = [document.documentElement, document.body];
    const alt = el.map((e) => e.style.overflow);
    el.forEach((e) => (e.style.overflow = 'hidden'));
    return () => el.forEach((e, i) => (e.style.overflow = alt[i]));
  }, []);
  useEffect(() => {
    const on = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);

  const weiter = () => {
    if (fertig) return;
    if (schritt === 0 && !da) return; // Deckel springt gerade auf
    setSchritt((x) => x + 1);
  };
  const t = TRUHEN[groesse] || TRUHEN.gross;
  return (
    <div className={`buehne g-${groesse}` + (schritt >= 0 ? ' auf' : '') + (fertig ? ' fertig' : '')} role="dialog" aria-modal="true" aria-label={titel} onClick={weiter}>
      <div className="buehne-strahlen" aria-hidden="true" />
      {neu && fertig && <Konfetti />}
      <button className="icon-btn buehne-zu" aria-label="Schließen" onClick={(e) => (e.stopPropagation(), onClose())}>
        <X size={24} />
      </button>
      <header className="buehne-kopf">
        <span className="buehne-rang">{t.rang}</span>
        <h2>{titel}</h2>
        {!neu && eintrag.am && <small>Geöffnet am {datum(eintrag.am)}</small>}
      </header>

      {!fertig && (
        <>
          <div className="buehne-flug" aria-live="polite">
            {schritt >= 0 && da && (
              <div className="flug" key={schritt}>
                <Beute b={inhalt[schritt]} />
              </div>
            )}
          </div>
          {ohne3d ? <TruheBild groesse={groesse} zustand={schritt >= 0 ? 'offen' : 'bereit'} className="buehne-truhe" /> : <Truhe3D groesse={groesse} auf={schritt >= 0} stoss={schritt} onOhne={() => setOhne3d(true)} />}
          {schritt >= 0 && rest > 0 && (
            <span className="buehne-rest" aria-label={`Noch ${rest} in der Truhe`}>
              {rest}
            </span>
          )}
          <button className={'buehne-tippen' + (schritt < 0 ? '' : ' still')} autoFocus onClick={(e) => (e.stopPropagation(), weiter())}>
            {schritt < 0 ? 'Tippen' : 'Weiter'}
          </button>
        </>
      )}

      {fertig && (
        <>
          <ul className="buehne-alles">
            {inhalt.map((b, i) => {
              const k = b.art === 'karte' && karteVon(b.id);
              const x = belohnungText(b);
              return (
                <li key={i} style={{ '--v': i * 0.09 + 's' }}>
                  {k ? (
                    <KarteKlein karte={k} n={1} onClick={(e) => (e.stopPropagation(), setKarte(k))} />
                  ) : (
                    <div className={'beute klein art-' + b.art}>
                      <Symbol t={x} />
                      <b>{x.titel}</b>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <button className="primary big" autoFocus onClick={onClose}>
            {neu ? 'Einsammeln' : 'Schließen'}
          </button>
        </>
      )}
      {karte && <KarteDialog karte={karte} onClose={() => setKarte(null)} />}
    </div>
  );
}
