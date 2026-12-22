import React from 'react';
import { mitIndex } from '../formel.js';

// Schaubilder zu Rechenaufgaben, aus denselben Zahlen wie die Aufgabe gezeichnet.
// Farben kommen aus CSS (Klassen ln, acc, mu, tx), damit Hell und Dunkel passen.

// „F_G = ?“ mit tiefgestelltem G
const beschriftung = (c) =>
  [c].flat().map((t, i) =>
    typeof t !== 'string' || !t.includes('_')
      ? t
      : mitIndex(t).map((x, k, alle) => (
          <tspan key={i + '.' + k} dy={x.tief ? '0.3em' : k && alle[k - 1].tief ? '-0.225em' : undefined} fontSize={x.tief ? '75%' : undefined}>
            {x.text}
          </tspan>
        )),
  );

const T = ({ x, y, children, a = 'middle', c = 'tx', s = 13 }) => (
  <text x={x} y={y} textAnchor={a} className={c} fontSize={s}>
    {beschriftung(children)}
  </text>
);

function Arrow(props) {
  const { c = 'acc' } = props;
  const [x1, y1, x2, y2] = [props.x1, props.y1, props.x2, props.y2].map(Number);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = 8;
  const p = (d) => `${x2 - h * Math.cos(ang + d)},${y2 - h * Math.sin(ang + d)}`;
  return (
    <g className={c}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="2" stroke="currentColor" />
      <polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill="currentColor" />
    </g>
  );
}

function Dim(props) {
  const { label } = props;
  const [x1, x2, y] = [props.x1, props.x2, props.y].map(Number);
  return (
    <g className="mu">
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="currentColor" />
      <line x1={x1} y1={y - 5} x2={x1} y2={y + 5} stroke="currentColor" />
      <line x1={x2} y1={y - 5} x2={x2} y2={y + 5} stroke="currentColor" />
      <T x={(x1 + x2) / 2} y={y - 6} c="tx">
        {label}
      </T>
    </g>
  );
}

const D = {
  kreis: (d) => (
    <>
      <rect x="40" y="30" width="240" height="90" rx="6" className="ln" fill="none" />
      <circle cx="40" cy="75" r="16" className="ln bgf" />
      <T x="40" y="80">~</T>
      <T x="40" y="112">{d.U || 'U'}</T>
      <rect x="250" y="55" width="60" height="40" rx="4" className="acc-f" />
      <T x="280" y="80" c="on">{d.P || d.R || 'Last'}</T>
      <Arrow x1="120" y1="30" x2="180" y2="30" />
      <T x="150" y="22">{d.I || 'I'}</T>
    </>
  ),
  reihe: (d) => (
    <>
      <line x1="20" y1="75" x2="300" y2="75" className="ln" />
      <rect x="80" y="60" width="60" height="30" className="acc-f" />
      <rect x="180" y="60" width="60" height="30" className="acc-f" />
      <T x="110" y="80" c="on">{d.R1 || 'R₁'}</T>
      <T x="210" y="80" c="on">{d.R2 || 'R₂'}</T>
    </>
  ),
  parallel: (d) => (
    <>
      <line x1="20" y1="75" x2="80" y2="75" className="ln" />
      <line x1="240" y1="75" x2="300" y2="75" className="ln" />
      <line x1="80" y1="40" x2="80" y2="110" className="ln" />
      <line x1="240" y1="40" x2="240" y2="110" className="ln" />
      <line x1="80" y1="40" x2="240" y2="40" className="ln" />
      <line x1="80" y1="110" x2="240" y2="110" className="ln" />
      <rect x="130" y="25" width="60" height="30" className="acc-f" />
      <rect x="130" y="95" width="60" height="30" className="acc-f" />
      <T x="160" y="45" c="on">{d.R1 || 'R₁'}</T>
      <T x="160" y="115" c="on">{d.R2 || 'R₂'}</T>
    </>
  ),
  leitung: (d) => (
    <>
      <rect x="10" y="45" width="60" height="60" rx="4" className="ln bgf" />
      <T x="40" y="80">Netz</T>
      <path d="M70 75 C 120 40, 160 110, 210 75 S 250 60, 260 75" className="acc" fill="none" strokeWidth="4" stroke="currentColor" />
      <rect x="260" y="45" width="55" height="60" rx="4" className="acc-f" />
      <T x="287" y="80" c="on">Last</T>
      <Dim x1="70" x2="260" y="130" label={`l = ${d.l || 'l'}`} />
      <T x="165" y="30">{[d.A, d.I].filter(Boolean).join(' · ')}</T>
    </>
  ),
  drehstrom: (d) => (
    <>
      {['L1', 'L2', 'L3', 'N'].map((p, i) => (
        <g key={p}>
          <line x1="40" y1={30 + i * 30} x2="300" y2={30 + i * 30} className={i < 3 ? 'ln' : 'mu-l'} />
          <T x="28" y={34 + i * 30} a="end">{p}</T>
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={110 + i * 70} y1={30 + i * 30} x2={110 + i * 70} y2="125" className="ln" />
          <circle cx={110 + i * 70} cy={30 + i * 30} r="4" className="acc-fc" />
          <rect x={95 + i * 70} y="125" width="30" height="16" className="acc-f" />
        </g>
      ))}
      {d.I && <T x="170" y="165" c="mu">Anschluss {d.I}</T>}
    </>
  ),
  schleife: (d) => (
    <>
      <rect x="20" y="40" width="70" height="70" rx="4" className="ln bgf" />
      <T x="55" y="80">Trafo</T>
      <line x1="90" y1="55" x2="250" y2="55" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="90" y1="95" x2="250" y2="95" className="acc" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
      <rect x="140" y="45" width="40" height="20" className="ln bgf" />
      <T x="160" y="60" s={11}>{d.I || 'LS'}</T>
      <rect x="250" y="40" width="50" height="70" rx="4" className="acc-f" />
      <T x="275" y="80" c="on">Fehler</T>
    </>
  ),
  licht: (d) => (
    <>
      <polygon points="40,40 70,30 70,60" className="acc-f" />
      <path d="M70 32 L 280 10 L 280 140 L 70 58 Z" className="beam" />
      <line x1="280" y1="10" x2="280" y2="140" className="ln" strokeWidth="4" />
      <Dim x1="70" x2="280" y="160" label={`r = ${d.r || 'r'}`} />
      <T x="55" y="22">{d.I || 'I'}</T>
      <T x="300" y="80" a="start">E</T>
    </>
  ),
  dmx: (d) => (
    <>
      <rect x="10" y="55" width="50" height="40" rx="4" className="ln bgf" />
      <T x="35" y="80">Pult</T>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={60 + i * 80} y1="75" x2={90 + i * 80} y2="75" className="ln" />
          <rect x={90 + i * 80} y="55" width="50" height="40" rx="4" className="acc-f" />
          <T x={115 + i * 80} y="80" c="on" s={11}>
            {i === 0 && d.s ? d.s : ''}
          </T>
        </g>
      ))}
      <line x1="300" y1="75" x2="315" y2="75" className="ln" />
      <rect x="312" y="66" width="8" height="18" className="ln bgf" />
      <T x="316" y="110" s={11}>120 Ω</T>
      {d.ch && <T x="170" y="135" c="mu">je {d.ch} Kanäle</T>}
    </>
  ),
  projektion: (d) => (
    <>
      <rect x="20" y="65" width="40" height="24" rx="3" className="acc-f" />
      <path d="M60 77 L 290 20 L 290 135 Z" className="beam" />
      <line x1="290" y1="20" x2="290" y2="135" className="ln" strokeWidth="4" />
      <T x="305" y="82" a="start">{d.w || 'B'}</T>
      <Dim x1="60" x2="290" y="160" label="Abstand" />
      {d.t && <T x="160" y="40" c="mu">Throw {d.t}</T>}
    </>
  ),
  traverse: (d) => (
    <>
      <line x1="40" y1="20" x2="40" y2="60" className="ln" />
      <line x1="280" y1="20" x2="280" y2="60" className="ln" />
      <T x="40" y="15">A</T>
      <T x="280" y="15">B</T>
      <rect x="30" y="60" width="260" height="14" className="ln bgf" />
      <line x1="110" y1="74" x2="110" y2="105" className="ln" />
      <Arrow x1="110" y1="105" x2="110" y2="130" />
      <T x="110" y="148">{d.F || 'F'}</T>
      <Dim x1="40" x2="110" y="95" label={d.a || 'a'} />
      <Dim x1="40" x2="280" y="170" label={`l = ${d.l || 'l'}`} />
    </>
  ),
  anschlag: (d) => (
    <>
      <line x1="60" y1="20" x2="260" y2="20" className="ln" strokeWidth="3" />
      <line x1="80" y1="20" x2="160" y2="110" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="240" y1="20" x2="160" y2="110" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="160" y1="20" x2="160" y2="110" className="mu-l" strokeDasharray="4 4" />
      <T x="175" y="75" a="start" c="mu">β = {d.b || 'β'}</T>
      <rect x="130" y="110" width="60" height="34" rx="3" className="acc-f" />
      <T x="160" y="132" c="on">{d.G || 'G'}</T>
    </>
  ),
  flaschenzug: (d) => (
    <>
      <line x1="60" y1="15" x2="260" y2="15" className="ln" strokeWidth="3" />
      <circle cx="160" cy="40" r="18" className="ln bgf" />
      <circle cx="160" cy="105" r="18" className="ln bgf" />
      <line x1="142" y1="40" x2="142" y2="105" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="178" y1="40" x2="178" y2="105" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="200" y1="40" x2="200" y2="150" className="mu-l" />
      <rect x="135" y="125" width="50" height="30" rx="3" className="acc-f" />
      <T x="160" y="145" c="on">{d.G || 'G'}</T>
      <T x="100" y="75" a="end" c="mu">{d.n ? `n = ${d.n}` : 'n'}</T>
    </>
  ),
  delay: (d) => (
    <>
      <rect x="30" y="40" width="30" height="60" className="acc-f" />
      <rect x="260" y="50" width="24" height="44" className="acc-f" />
      {[1, 2, 3].map((i) => (
        <path key={i} d={`M${60 + i * 25} 50 q 12 20 0 40`} className="mu-l" fill="none" />
      ))}
      <Dim x1="45" x2="272" y="130" label={d.s ? `s = ${d.s}` : 's'} />
      <T x="45" y="30">Haupt</T>
      <T x="272" y="40">Delay</T>
    </>
  ),
  pegel: (d) => (
    <>
      <rect x="20" y="55" width="30" height="50" className="acc-f" />
      {[1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${50 + i * 22} ${80 - i * 10} q ${10 + i * 2} ${i * 10} 0 ${i * 20}`} className="mu-l" fill="none" />
      ))}
      <circle cx="90" cy="80" r="4" className="acc-fc" />
      <circle cx="270" cy="80" r="4" className="acc-fc" />
      <T x="90" y="105">1 m · {d.L1 || 'L₁'}</T>
      <T x="270" y="105">{d.r2 || 'r₂'}</T>
    </>
  ),
};

// Schaubilder der Rechenwege (Montagetechnik)
Object.assign(D, {
  last: (d) => (
    <>
      <line x1="60" y1="15" x2="270" y2="15" className="ln" strokeWidth="3" />
      <line x1="165" y1="15" x2="165" y2="60" className="ln" />
      <rect x="120" y="60" width="90" height="50" rx="4" className="acc-f" />
      <T x="165" y="90" c="on">{d.m || 'm'}</T>
      <Arrow x1="165" y1="112" x2="165" y2="150" />
      <T x="175" y="145" a="start">{d.F || 'F_G'}</T>
    </>
  ),
  hebel: (d) => (
    <>
      <rect x="30" y="70" width="270" height="10" rx="3" className="ln bgf" />
      <polygon points="120,80 105,110 135,110" className="ln bgf" />
      <Arrow x1="45" y1="25" x2="45" y2="68" />
      <T x="45" y="18">{d.F1 || 'F₁'}</T>
      <Arrow x1="285" y1="25" x2="285" y2="68" />
      <T x="285" y="18">{d.F2 || 'F₂'}</T>
      <Dim x1="45" x2="120" y="135" label={d.l1 ? `l₁ = ${d.l1}` : 'l₁'} />
      <Dim x1="120" x2="285" y="135" label={d.l2 ? `l₂ = ${d.l2}` : 'l₂'} />
      <T x="120" y="165" c="mu" s={11}>Drehpunkt</T>
    </>
  ),
  kippen: (d) => (
    <>
      <line x1="20" y1="160" x2="310" y2="160" className="ln" />
      <rect x="130" y="40" width="40" height="120" className="ln bgf" />
      <rect x="95" y="150" width="110" height="10" className="acc-f" />
      <line x1="150" y1="60" x2="150" y2="160" className="mu-l" strokeDasharray="4 4" />
      <Arrow x1="150" y1="95" x2="150" y2="130" />
      <T x="140" y="115" a="end">{d.m || 'F_G'}</T>
      <Arrow x1="60" y1="45" x2="128" y2="45" />
      <T x="60" y="37" a="start">{d.FH || 'F_H'}</T>
      <circle cx="205" cy="160" r="4" className="acc-fc" />
      <T x="215" y="152" a="start" c="mu" s={11}>Kippkante</T>
      <Dim x1="150" x2="205" y="172" label={d.b ? `b = ${d.b}` : 'b'} />
      <line x1="240" y1="45" x2="240" y2="160" className="mu-l" />
      <T x="246" y="105" a="start" c="mu">{d.h ? `h = ${d.h}` : 'h'}</T>
    </>
  ),
  bridle: (d) => (
    <>
      <line x1="40" y1="20" x2="290" y2="20" className="ln" strokeWidth="3" />
      <line x1="70" y1="20" x2="165" y2="110" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="260" y1="20" x2="165" y2="110" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="165" y1="20" x2="165" y2="110" className="mu-l" strokeDasharray="4 4" />
      <T x="172" y="70" a="start" c="mu">{d.h ? `h = ${d.h}` : 'h'}</T>
      <Dim x1="70" x2="260" y="40" label={d.a ? `a = ${d.a}` : 'a'} />
      <T x="100" y="80" a="end" c="mu">L</T>
      <Arrow x1="165" y1="112" x2="165" y2="150" />
      <T x="175" y="148" a="start">{d.F || 'F'}</T>
    </>
  ),
  rolle: (d) => (
    <>
      <circle cx="165" cy="60" r="28" className="ln bgf" />
      <circle cx="165" cy="60" r="4" className="acc-fc" />
      <line x1="137" y1="60" x2="110" y2="160" className="acc" stroke="currentColor" strokeWidth="2" />
      <line x1="193" y1="60" x2="220" y2="160" className="acc" stroke="currentColor" strokeWidth="2" />
      <T x="100" y="160" a="end">{d.F || 'F'}</T>
      <T x="230" y="160" a="start">{d.F || 'F'}</T>
      <T x="165" y="140" c="mu">{d.phi ? `φ = ${d.phi}` : 'φ'}</T>
      <line x1="165" y1="60" x2="165" y2="15" className="mu-l" strokeDasharray="4 4" />
      <T x="175" y="22" a="start" c="mu">F_R</T>
    </>
  ),
  zentral: (d) => (
    <>
      <line x1="20" y1="130" x2="310" y2="130" className="mu-l" strokeDasharray="4 4" />
      <polygon points="165,130 145,165 185,165" className="ln bgf" />
      <circle cx="165" cy="130" r="5" className="acc-fc" />
      <Arrow x1="165" y1="130" x2="275" y2="65" />
      <T x="280" y="60" a="start">{d.F1 || 'F₁'}</T>
      <Arrow x1="165" y1="130" x2="85" y2="35" />
      <T x="80" y="30" a="end">{d.F2 || 'F₂'}</T>
      <T x="225" y="125" c="mu">{d.a1 ? `α₁ = ${d.a1}` : 'α₁'}</T>
      <T x="105" y="125" c="mu">{d.a2 ? `α₂ = ${d.a2}` : 'α₂'}</T>
    </>
  ),
  trommel: (d) => (
    <>
      <circle cx="120" cy="85" r="50" className="ln bgf" />
      <circle cx="120" cy="85" r="5" className="acc-fc" />
      <line x1="70" y1="85" x2="170" y2="85" className="mu-l" />
      <T x="120" y="78" c="mu">{d.d ? `d = ${d.d}` : 'd'}</T>
      <path d="M120 25 a60 60 0 0 1 58 45" className="acc" stroke="currentColor" fill="none" strokeWidth="2" />
      <T x="190" y="40" a="start">{d.n ? `n = ${d.n}` : 'n'}</T>
      <Arrow x1="170" y1="85" x2="170" y2="150" />
      <T x="180" y="140" a="start">v</T>
    </>
  ),
  konterzug: (d) => (
    <>
      <line x1="40" y1="15" x2="290" y2="15" className="ln" strokeWidth="3" />
      <circle cx="90" cy="30" r="12" className="ln bgf" />
      <circle cx="240" cy="30" r="12" className="ln bgf" />
      <line x1="78" y1="30" x2="78" y2="110" className="ln" />
      <line x1="90" y1="18" x2="240" y2="18" className="ln" />
      <line x1="252" y1="30" x2="252" y2="90" className="ln" />
      <rect x="30" y="110" width="100" height="10" className="acc-f" />
      <T x="80" y="140">Zuglatte {d.L || ''}</T>
      <rect x="232" y="90" width="40" height="55" rx="3" className="acc-fc" />
      <T x="252" y="162">Gewichtskasten {d.art || ''}</T>
    </>
  ),
  podest: (d) => (
    <>
      <polygon points="60,70 220,70 270,40 110,40" className="ln bgf" />
      <rect x="60" y="70" width="160" height="16" className="acc-f" />
      <polygon points="220,70 270,40 270,56 220,86" className="acc-f" />
      {[70, 210, 120, 260].map((x, i) => (
        <line key={i} x1={x} y1={i < 2 ? 86 : 56} x2={x} y2={i < 2 ? 140 : 110} className="ln" />
      ))}
      <T x="140" y="105" c="mu">{d.a || 'a'}</T>
      <T x="262" y="30" c="mu">{d.b || 'b'}</T>
      <T x="165" y="20">{d.q || 'q'}</T>
    </>
  ),
  ladung: (d) => (
    <>
      <rect x="30" y="110" width="270" height="12" className="ln bgf" />
      <rect x="120" y="60" width="90" height="50" rx="3" className="acc-f" />
      <T x="165" y="90" c="on">{d.m || 'm'}</T>
      <Arrow x1="215" y1="85" x2="290" y2="85" />
      <T x="250" y="78">0,8 · F_G</T>
      <Arrow x1="165" y1="107" x2="100" y2="107" c="mu" />
      <T x="80" y="145">{d.mu || 'μ'} (Reibung)</T>
    </>
  ),
  weg: (d) => (
    <>
      <line x1="20" y1="120" x2="310" y2="120" className="ln" />
      <rect x="40" y="85" width="70" height="35" rx="3" className="acc-f" />
      <Arrow x1="120" y1="100" x2="200" y2="100" />
      <T x="160" y="92">{d.v || 'v'}</T>
      <Dim x1="40" x2="290" y="150" label={d.s ? `s = ${d.s}` : 's'} />
    </>
  ),
});

export const HAS_DIAGRAM = new Set(Object.keys(D));

export function Diagram({ type, data }) {
  if (!type || !D[type]) return null;
  return (
    <figure className="diagram">
      <svg viewBox="0 0 330 175" role="img" aria-label="Schaubild zur Aufgabe">
        {D[type](data || {})}
      </svg>
    </figure>
  );
}
