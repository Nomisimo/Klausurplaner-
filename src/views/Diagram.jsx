import React from 'react';

// Schaubilder zu Rechenaufgaben, aus denselben Zahlen wie die Aufgabe gezeichnet.
// Farben kommen aus CSS (Klassen ln, acc, mu, tx), damit Hell und Dunkel passen.

const T = ({ x, y, children, a = 'middle', c = 'tx', s = 13 }) => (
  <text x={x} y={y} textAnchor={a} className={c} fontSize={s}>
    {children}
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
      <T x="150" y="22">I = ?</T>
    </>
  ),
  reihe: (d) => (
    <>
      <line x1="20" y1="75" x2="300" y2="75" className="ln" />
      <rect x="80" y="60" width="60" height="30" className="acc-f" />
      <rect x="180" y="60" width="60" height="30" className="acc-f" />
      <T x="110" y="80" c="on">{d.R1 || 'R₁'}</T>
      <T x="210" y="80" c="on">{d.R2 || 'R₂'}</T>
      <T x="160" y="125" c="mu">ein Weg: Strom überall gleich</T>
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
      <T x="160" y="145" c="mu">zwei Wege: gleiche Spannung</T>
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
      <T x="170" y="165" c="mu">230 V gegen N · 400 V zwischen L {d.I ? `· ${d.I}` : ''}</T>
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
      <T x="170" y="135" c="mu">Schleife: L hin, über Fehler, PE zurück</T>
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
            {i === 0 && d.s ? d.s : i === 0 ? 'Start' : '?'}
          </T>
        </g>
      ))}
      <line x1="300" y1="75" x2="315" y2="75" className="ln" />
      <rect x="312" y="66" width="8" height="18" className="ln bgf" />
      <T x="316" y="110" s={11}>120 Ω</T>
      <T x="170" y="135" c="mu">{d.ch ? `je ${d.ch} Kanäle` : 'Kanäle je Gerät'}</T>
    </>
  ),
  projektion: (d) => (
    <>
      <rect x="20" y="65" width="40" height="24" rx="3" className="acc-f" />
      <path d="M60 77 L 290 20 L 290 135 Z" className="beam" />
      <line x1="290" y1="20" x2="290" y2="135" className="ln" strokeWidth="4" />
      <T x="305" y="82" a="start">{d.w || 'B'}</T>
      <Dim x1="60" x2="290" y="160" label={`Abstand = ? · Throw ${d.t || ''}`} />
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
      <T x="215" y="140" a="start" c="mu">F = ?</T>
      <rect x="135" y="125" width="50" height="30" rx="3" className="acc-f" />
      <T x="160" y="145" c="on">{d.G || 'G'}</T>
      <T x="100" y="75" a="end" c="mu">n = {d.n || 'n'}</T>
    </>
  ),
  delay: (d) => (
    <>
      <rect x="30" y="40" width="30" height="60" className="acc-f" />
      <rect x="260" y="50" width="24" height="44" className="acc-f" />
      {[1, 2, 3].map((i) => (
        <path key={i} d={`M${60 + i * 25} 50 q 12 20 0 40`} className="mu-l" fill="none" />
      ))}
      <Dim x1="45" x2="272" y="130" label={`s = ${d.s || 's'}`} />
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
      <T x="270" y="105">{d.r2 || 'r₂'} · L₂ = ?</T>
      <T x="170" y="145" c="mu">−6 dB je Verdopplung der Entfernung</T>
    </>
  ),
};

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
