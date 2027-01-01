import React, { useEffect, useId, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { FreundBild } from '../views/Freunde.jsx';
import { AntjeFigur } from './AntjeFigur.jsx';
import { SPROSSEN, SICHER, rueckfall } from '../spiele.js';
import { klang } from '../klang.js';
import { Icon } from './Icon.jsx';

// Alles, was die Minispiele nach Spiel aussehen lässt: Kulisse, Duell-Bildschirm, Countdown, Punkte-Effekte, Leiter.
export const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Kulisse: je Spiel ein Streifen am unteren Rand, der sich zur Seite wiederholt ----------
const KOPF = (x, r, arm) => (
  <g key={x}>
    <circle cx={x} cy={92 - r} r={r} />
    <path d={`M${x - r * 1.7} 140v-22a${r * 1.7} ${r * 1.7} 0 0 1 ${r * 3.4} 0v22z`} />
    {arm && <path d={`M${x + r * 1.2} 112l${r * 0.9} -${r * 4.6}`} stroke="currentColor" strokeWidth={r * 0.7} strokeLinecap="round" />}
  </g>
);
const TRAVERSE = (y) => (
  <path d={`M0 ${y}h400M0 ${y + 26}h400` + Array.from({ length: 10 }, (_, i) => `M${i * 40} ${y + 26}l20 -26l20 26`).join('')} fill="none" stroke="currentColor" strokeWidth="4" />
);
const STREIFEN = {
  // Bühnenkante mit Traverse und Boxentürmen
  blitzduell: (
    <>
      <path d="M0 118h400v22H0z" />
      {[30, 320].map((x) => (
        <g key={x}>
          <path d={`M${x} 28h50v86h-50z`} />
          <g fill="var(--bg)">
            <circle cx={x + 25} cy="50" r="13" />
            <circle cx={x + 25} cy="88" r="17" />
          </g>
        </g>
      ))}
    </>
  ),
  ko: (
    <>
      <path d="M0 118h400v22H0z" />
      <path d="M130 118V84h46V58h48v40h46v20z" />
      <path d="M186 18h28v12a14 14 0 0 1-28 0zM197 42h6v10h-6zM190 50h20v6h-20z" />
    </>
  ),
  rennen: (
    <>
      <path d="M0 70h400v70H0z" opacity="0.5" />
      <path d="M0 92h60M100 92h60M200 92h60M300 92h60M0 116h60M100 116h60M200 116h60M300 116h60" stroke="var(--bg)" strokeWidth="4" />
      <path d="M330 20h5v52h-5zM335 20h42v28h-42z" />
      <path d="M335 20h10.500v14h-10.500zM356 20h10.500v14H356zM345.500 34H356v14h-10.500zM366.500 34H377v14h-10.500z" fill="var(--bg)" />
    </>
  ),
  stimmt: (
    <path d="M60 78l20 22 42-48M262 54l44 44M306 54l-44 44" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
  ),
  leiter: (
    <>
      {TRAVERSE(30)}
      <path d="M90 56v84M116 56v84M90 76h26M90 98h26M90 120h26M290 56v84M316 56v84M290 76h26M290 98h26M290 120h26" stroke="currentColor" strokeWidth="4" />
    </>
  ),
  fachwort: (
    <>
      {[['T', 20, 70, -8], ['O', 92, 92, 6], ['N', 160, 62, -4], ['P', 236, 88, 9], ['U', 300, 58, -7], ['L', 352, 94, 5]].map(([c, x, y, w]) => (
        <g key={x} transform={`rotate(${w} ${x + 20} ${y + 20})`}>
          <rect x={x} y={y} width="40" height="40" rx="8" />
          <text x={x + 20} y={y + 30} textAnchor="middle" fontSize="27" fontWeight="800" fill="var(--bg)">
            {c}
          </text>
        </g>
      ))}
    </>
  ),
  waben: (
    <path d="M28 66h36l18 31-18 31H28L10 97zM88 101h36l18 31-18 31H88L70 132zM148 66h36l18 31-18 31h-36l-18-31zM226 92h36l18 31-18 31h-36l-18-31zM286 57h36l18 31-18 31h-36l-18-31zM346 92h36l18 31-18 31h-36l-18-31z" />
  ),
  live: <>{[[24, 14, 1], [72, 12], [118, 15], [168, 13, 1], [214, 14], [262, 12, 1], [308, 15], [356, 13, 1]].map(([x, r, arm]) => KOPF(x, r, arm))}</>,
  tabu: (
    <>
      <path d="M40 40h100a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14H84l-22 22v-22H40a14 14 0 0 1-14-14V54a14 14 0 0 1 14-14z" />
      <path d="M240 60h100a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14h-14v20l-22-20h-64a14 14 0 0 1-14-14V74a14 14 0 0 1 14-14z" opacity="0.6" />
    </>
  ),
  // Gestapelte Cases und ein Würfel
  brett: (
    <>
      <path d="M24 84h84v56H24zM44 40h60v40H44zM112 100h70v40h-70zM300 76h76v64h-76z" />
      <g fill="none" stroke="var(--bg)" strokeWidth="4">
        <path d="M24 102h84M44 54h60M112 114h70M300 96h76" />
      </g>
      <rect x="222" y="92" width="44" height="44" rx="9" transform="rotate(-9 244 114)" />
      <g fill="var(--bg)">
        <circle cx="234" cy="104" r="4" />
        <circle cx="244" cy="114" r="4" />
        <circle cx="254" cy="124" r="4" />
      </g>
    </>
  ),
  challenge: (
    <>
      {TRAVERSE(24)}
      {[50, 150, 250, 350].map((x) => (
        <path key={x} d={`M${x - 11} 54h22l7 26h-36z`} />
      ))}
    </>
  ),
};
export function Kulisse({ art }) {
  const id = useId();
  return (
    <div className={'kulisse k-' + art} aria-hidden="true">
      <i />
      <i />
      <svg width="100%" height="140">
        <defs>
          <pattern id={id} width="400" height="140" patternUnits="userSpaceOnUse" fill="currentColor">
            {STREIFEN[art] || STREIFEN.blitzduell}
          </pattern>
        </defs>
        <rect width="100%" height="140" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

// ---------- Duell-Bildschirm: du gegen die anderen ----------
export function Gegenueber({ spieler, settings }) {
  // Das eigene Bild kennt die App auch ohne Server
  const ich = { ...spieler.find((p) => p.ich), avatar: settings.avatar, ...(settings.antje ? { outfit: settings.outfit } : {}) };
  const andere = spieler.filter((p) => !p.ich && !p.abgelehnt);
  const wer = andere.length === 1 ? andere[0].name : andere.length > 3 ? `${andere.slice(0, 2).map((p) => p.name).join(', ')} und ${andere.length - 2} weitere` : andere.map((p) => p.name).join(', ');
  return (
    <div className="gegenueber">
      <div className="ecke links">
        <FreundBild p={ich} groesse={null} />
        <b>Du</b>
      </div>
      <strong className="vs" aria-label="gegen">
        VS
      </strong>
      <div className={'ecke rechts' + (andere.length > 1 ? ' viele' : '')}>
        <span className="ecke-bilder">
          {andere.slice(0, 3).map((p, i) => (
            <FreundBild key={i} p={p} groesse={null} />
          ))}
        </span>
        <b>{wer}</b>
      </div>
    </div>
  );
}

// 3, 2, 1. Tippen überspringt, ohne Animationen geht es sofort los.
export function Auftakt({ settings, children, onFertig }) {
  const [n, setN] = useState(3);
  const fertig = useRef(onFertig);
  fertig.current = onFertig;
  const aus = useRef(false);
  const los = () => {
    if (aus.current) return;
    aus.current = true;
    fertig.current();
  };
  useEffect(() => {
    if (ruhig() || n === 0) {
      los();
      return undefined;
    }
    klang('tipp', settings);
    const t = setTimeout(() => setN(n - 1), 700);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <button className="auftakt" aria-label="Countdown überspringen" onClick={los}>
      {children}
      <b key={n}>{n || ''}</b>
    </button>
  );
}

// ---------- Punkte fliegen hoch, eine Serie wird gefeiert ----------
// wert: +1, −1 oder 0. nr sorgt dafür, dass die Bewegung bei jeder Antwort neu startet.
export function Treffer({ nr, wert, serie = 0 }) {
  if (!wert && serie < 3) return null;
  return (
    <div className="treffer" key={nr} aria-hidden="true">
      {wert !== 0 && <b className={wert > 0 ? 'plus' : 'minus'}>{wert > 0 ? `+${wert}` : `−${-wert}`}</b>}
      {serie >= 3 && <span><Icon name="flamme" /> {serie} in Folge</span>}
    </div>
  );
}
// So viele der letzten Antworten waren am Stück richtig
export const serieAus = (ok) => {
  let n = 0;
  while (n < ok.length && ok[ok.length - 1 - n]) n++;
  return n;
};
export const trefferKlang = (ok, serie, settings) => klang(ok ? (serie >= 3 ? 'combo' : 'richtig') : 'falsch', settings);

// Antje reagiert auf die Antwort, nur im Antje-Modus
export const SpielAntje = ({ settings, pose, gross }) => (settings.antje ? <AntjeFigur className={'spiel-antje' + (gross ? ' gross' : '')} pose={pose} /> : null);

// ---------- Karriereleiter ----------
// stufe: so viele Sprossen sind geschafft. ok: Ergebnis der laufenden Frage (undefined: noch offen)
export function LeiterTurm({ stufe, ok, settings }) {
  const hoehe = ok === undefined ? stufe : ok ? stufe + 1 : rueckfall(stufe);
  const ziel = Math.min(stufe, SPROSSEN.length - 1);
  return (
    <div className="turm" role="img" aria-label={`Sprosse ${ziel + 1} von ${SPROSSEN.length}: ${SPROSSEN[ziel]}`}>
      <div className="turm-leiter">
        {SPROSSEN.map((s, i) => (
          <i key={s} className={(i < hoehe ? 'da' : i === ziel && ok === undefined ? 'jetzt' : '') + (SICHER.includes(i + 1) ? ' sicher' : '')}>
            {SICHER.includes(i + 1) && <ShieldCheck size={14} />}
          </i>
        ))}
        <span className={'turm-figur' + (ok === false ? ' faellt' : '')} style={{ bottom: `${(hoehe / SPROSSEN.length) * 100}%` }}>
          {settings.antje ? <AntjeFigur id="antje_097_vt_klettergurt_psa" /> : <FreundBild p={{ avatar: settings.avatar }} groesse={null} />}
        </span>
      </div>
    </div>
  );
}
