import React, { useEffect, useMemo } from 'react';
import { AntjeFigur } from './AntjeFigur.jsx';
import { spruch } from '../antje/sprueche.js';
import { spielstand, aktuelleSerie } from '../gamification.js';
import { localDay } from '../srs.js';
import { klang } from '../klang.js';
import { Icon } from './Icon.jsx';
import { useZurueck } from '../zurueck.js';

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

// Diese Woche Mo bis So: welche Tage gehören zur laufenden Serie?
export function wochenTage(g, heute = new Date()) {
  const serie = aktuelleSerie(g, heute);
  const ende = g.lastStreakDate;
  const tage = [];
  const mo = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
  for (let i = 0; i < 7; i++) {
    const d = new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + i);
    const k = localDay(d);
    let drin = false;
    if (serie && ende) {
      const [y, m, t] = ende.split('-').map(Number);
      const diff = Math.round((new Date(y, m - 1, t) - d) / 86400000);
      drin = diff >= 0 && diff < serie;
    }
    tage.push({ schutz: !!(g.geschuetzt || {})[k], k, kurz: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][i], drin, heute: k === localDay(heute), zukunft: d > heute });
  }
  return tage;
}

export function WochenStreifen({ ctx, g: g0 }) {
  const g = g0 || spielstand(ctx.data.settings, ctx.data.days);
  return (
    <ol className="woche" aria-label="Lerntage dieser Woche">
      {wochenTage(g).map((t, i) => (
        <li key={t.k} className={(t.drin ? 'drin' : '') + (t.heute ? ' heute' : '') + (t.zukunft ? ' zukunft' : '')} style={{ '--v': i * 70 + 'ms' }}>
          <small>{t.kurz}</small>
          <span>{t.drin ? <Icon name={t.schutz ? 'eis' : 'flamme'} /> : null}</span>
        </li>
      ))}
    </ol>
  );
}

// Zahl, die von 0 hochzählt
export function Hochzaehlen({ bis, dauer = 900 }) {
  const [n, setN] = React.useState(0);
  useEffect(() => {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(bis);
    let raf;
    const t0 = performance.now();
    const schritt = (t) => {
      const p = Math.min(1, (t - t0) / dauer);
      setN(Math.round(bis * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(schritt);
    };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
  }, [bis]);
  return n;
}

export function AntjeOverlay({ art = 'happy', text, meilensteine = [], serie, onClose, g }) {
  const a = ART[art] || ART.happy;
  useZurueck(onClose, { ebene: 1 });
  const satz = useMemo(() => text || (meilensteine.length > 1 ? `${meilensteine.length} Meilensteine geschafft!` : null) || (art === 'streak' && serie === 1 ? 'Tag eins einer neuen Serie. Morgen machen wir weiter.' : null) || spruch(a.anlass, { n: serie, titel: meilensteine.map((m) => m.titel).join(', ') }), [text, art]);
  useEffect(() => {
    const on = (e) => (e.key === 'Escape' || e.key === 'Enter') && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);
  const feiern = art === 'milestone' || art === 'streak';
  useEffect(() => {
    if (feiern) klang('fertig');
  }, []);
  return (
    <div className={'antje-overlay art-' + art} role="dialog" aria-modal="true" aria-label="Antje" onClick={onClose}>
      {feiern && <Konfetti />}
      <div className="antje-overlay-karte" onClick={(e) => e.stopPropagation()}>
        <AntjeFigur className={'antje-gross pose-' + a.pose} pose={a.pose} zustand={a.zustand} sprechen={1800} />
        {art === 'streak' && (
          <>
            <div className="serie-gross">
              <Icon name="flamme" className="flamme gross" />
              <b>
                <Hochzaehlen bis={serie || 0} />
              </b>
              <small>{serie === 1 ? 'Tag' : 'Tage am Stück'}</small>
            </div>
            {g && <WochenStreifen g={g} />}
          </>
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
