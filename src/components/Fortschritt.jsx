import React from 'react';
import { localDay } from '../srs.js';
import { level } from '../gamification.js';

// Fortschritt als Formen statt Zahlen: Ringe, Raster, Verlauf, Kalender. Selbst gezeichnetes SVG.

export const reifeFarbe = (v) => `hsl(${Math.round(Math.max(0, Math.min(1, v)) * 125)}, 70%, 50%)`;

// Kreis, der sich füllt. wert 0 bis 1.
// Rahmen mit runden Ecken als ein Pfad, der oben in der Mitte beginnt (für eckige Knoten wie den Boss)
function rahmenPfad(groesse, dicke, ecke) {
  const a = dicke / 2, b = groesse - dicke / 2, m = groesse / 2, r = Math.min(ecke, m - a);
  return `M ${m} ${a} H ${b - r} A ${r} ${r} 0 0 1 ${b} ${a + r} V ${b - r} A ${r} ${r} 0 0 1 ${b - r} ${b} H ${a + r} A ${r} ${r} 0 0 1 ${a} ${b - r} V ${a + r} A ${r} ${r} 0 0 1 ${a + r} ${a} Z`;
}

export function Ring({ wert = 0, groesse = 96, dicke = 10, farbe, spur = 'var(--panel2)', children, label, marken = [], className = '', ecke }) {
  const r = (groesse - dicke) / 2;
  const u = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, wert || 0));
  if (ecke !== undefined) {
    const d = rahmenPfad(groesse, dicke, ecke);
    return (
      <div className={'ring eckig ' + className + (v >= 1 ? ' voll' : '')} style={{ width: groesse, height: groesse }} role="img" aria-label={label || `${Math.round(v * 100)} %`}>
        <svg viewBox={`0 0 ${groesse} ${groesse}`} width={groesse} height={groesse}>
          <path d={d} fill="none" stroke={spur} strokeWidth={dicke} />
          {v > 0.004 && <path className="ring-fuellung" d={d} pathLength="1" fill="none" stroke={farbe || reifeFarbe(v)} strokeWidth={dicke} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${v} 1`} />}
        </svg>
        {children && <div className="ring-innen">{children}</div>}
      </div>
    );
  }
  return (
    <div className={'ring ' + className + (v >= 1 ? ' voll' : '')} style={{ width: groesse, height: groesse }} role="img" aria-label={label || `${Math.round(v * 100)} %`}>
      <svg viewBox={`0 0 ${groesse} ${groesse}`} width={groesse} height={groesse}>
        <circle cx={groesse / 2} cy={groesse / 2} r={r} fill="none" stroke={spur} strokeWidth={dicke} />
        {v > 0.004 && (
        <circle
          className="ring-fuellung"
          cx={groesse / 2}
          cy={groesse / 2}
          r={r}
          fill="none"
          stroke={farbe || reifeFarbe(v)}
          strokeWidth={dicke}
          strokeLinecap="round"
          strokeDasharray={`${u * v} ${u}`}
          transform={`rotate(-90 ${groesse / 2} ${groesse / 2})`}
        />
        )}
        {marken.map((m) => {
          const w = m * 2 * Math.PI - Math.PI / 2;
          const x1 = groesse / 2 + Math.cos(w) * (r - dicke / 2 - 1);
          const y1 = groesse / 2 + Math.sin(w) * (r - dicke / 2 - 1);
          const x2 = groesse / 2 + Math.cos(w) * (r + dicke / 2 + 1);
          const y2 = groesse / 2 + Math.sin(w) * (r + dicke / 2 + 1);
          return <line key={m} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeOpacity="0.55" strokeWidth="1.5" />;
        })}
      </svg>
      {children && <div className="ring-innen">{children}</div>}
    </div>
  );
}

// Tagesziel: Ring mit Anzahl in der Mitte
export function TageszielRing({ erledigt, ziel, groesse = 120 }) {
  const v = ziel ? erledigt / ziel : 0;
  return (
    <Ring wert={v} groesse={groesse} dicke={12} farbe={v >= 1 ? '#59cd90' : '#f2b632'} label={`Tagesziel: ${erledigt} von ${ziel}`} className="tagesziel">
      <b>{erledigt}</b>
      <small>von {ziel}</small>
    </Ring>
  );
}

// Level-Ring aus den XP
export function LevelRing({ xp, groesse = 64 }) {
  const l = level(xp || 0);
  return (
    <Ring wert={l.anteil} groesse={groesse} dicke={7} farbe="#a77de8" label={`Level ${l.level}, noch ${l.rest} XP bis zum nächsten`} className="level-ring">
      <small>Lvl</small>
      <b>{l.level}</b>
    </Ring>
  );
}

// Raster kleiner Ringe, z. B. Prüfungsreife je Lernfeld mit Marken bei 50 und 80 %
export function RingRaster({ eintraege, groesse = 64, onClick }) {
  return (
    <div className="ring-raster">
      {eintraege.map((e) => (
        <button key={e.id} className="ring-zelle" onClick={onClick ? () => onClick(e) : undefined} disabled={!onClick} title={`${e.label}: ${Math.round(e.wert * 100)} %`}>
          <Ring wert={e.wert} groesse={groesse} dicke={7} marken={[0.5, 0.8]} label={`${e.label}: ${Math.round(e.wert * 100)} %`}>
            <b>{Math.round(e.wert * 100)}</b>
          </Ring>
          <span>{e.kurz || e.label}</span>
        </button>
      ))}
    </div>
  );
}

// Linie über die Zeit. punkte: [{ tag: 'YYYY-MM-DD', wert: 0..1 }], ziel: { tag, wert } für die gestrichelte Ziellinie
export function Verlauf({ punkte, ziel, hoehe = 140, breite = 520, label = 'Verlauf' }) {
  const p = punkte.filter((x) => Number.isFinite(x.wert));
  if (p.length < 2) return <p className="muted">Der Verlauf erscheint nach ein paar Lerntagen.</p>;
  const t = (s) => new Date(s + 'T12:00:00').getTime();
  const t0 = t(p[0].tag);
  const t1 = Math.max(t(p[p.length - 1].tag), ziel ? t(ziel.tag) : 0);
  const rand = 28;
  const x = (s) => rand + ((t(s) - t0) / Math.max(1, t1 - t0)) * (breite - rand - 8);
  const y = (v) => 8 + (1 - v) * (hoehe - 28);
  const pfad = p.map((q, i) => `${i ? 'L' : 'M'}${x(q.tag).toFixed(1)},${y(q.wert).toFixed(1)}`).join(' ');
  const flaeche = `${pfad} L${x(p[p.length - 1].tag).toFixed(1)},${y(0)} L${x(p[0].tag).toFixed(1)},${y(0)} Z`;
  const letzt = p[p.length - 1];
  return (
    <svg className="verlauf" viewBox={`0 0 ${breite} ${hoehe}`} role="img" aria-label={label}>
      <defs>
        <linearGradient id="verlauf-fl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#59cd90" stopOpacity="0.45" />
          <stop offset="1" stopColor="#59cd90" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((v) => (
        <g key={v}>
          <line x1={rand} x2={breite - 8} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={v === 0.5 ? '3 4' : ''} />
          <text x={rand - 4} y={y(v) + 4} textAnchor="end" fontSize="10" fill="var(--mute)">
            {v * 100}
          </text>
        </g>
      ))}
      <path d={flaeche} fill="url(#verlauf-fl)" />
      <path className="verlauf-linie" d={pfad} fill="none" stroke="#59cd90" strokeWidth="2.5" strokeLinejoin="round" />
      {ziel && <line x1={x(letzt.tag)} y1={y(letzt.wert)} x2={x(ziel.tag)} y2={y(ziel.wert)} stroke="#f2b632" strokeWidth="2" strokeDasharray="5 5" />}
      {ziel && <circle cx={x(ziel.tag)} cy={y(ziel.wert)} r="4" fill="#f2b632" />}
      <circle cx={x(letzt.tag)} cy={y(letzt.wert)} r="4.5" fill="#59cd90" />
      <text x={breite - 8} y={hoehe - 4} textAnchor="end" fontSize="10" fill="var(--mute)">
        {ziel ? 'Prüfung' : ''}
      </text>
    </svg>
  );
}

// Lern-Kalender der letzten Wochen (Waben wie bei GitHub). days: { 'YYYY-MM-DD': { n } }
export function Kalender({ days, wochen = 12, heute = new Date() }) {
  const start = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - (wochen - 1) * 7); // Montag vor (wochen − 1) Wochen
  const ende = new Date(start);
  ende.setDate(ende.getDate() + wochen * 7 - 1);
  const zellen = [];
  const max = Math.max(10, ...Object.values(days).map((d) => d.n || 0));
  for (let d = new Date(start), i = 0; d <= ende; d.setDate(d.getDate() + 1), i++) {
    const k = localDay(d);
    const n = (days[k] || {}).n || 0;
    const zukunft = d > heute;
    zellen.push(<i key={k} title={`${k}: ${n}`} className={zukunft ? 'zukunft' : n ? 'aktiv' : ''} style={n ? { opacity: 0.35 + 0.65 * Math.min(1, n / max) } : undefined} />);
  }
  return (
    <div className="kalender" role="img" aria-label="Lerntage der letzten Wochen" style={{ gridTemplateColumns: `repeat(${wochen}, minmax(0, 1fr))` }}>
      {zellen}
    </div>
  );
}

// Combo-Flamme mit Multiplikator
export function ComboFlamme({ combo, mult }) {
  return (
    <span className={'combo-gross' + (combo >= 5 ? ' heiss' : '')} title="Combo: richtige Antworten am Stück">
      🔥 <b>{combo}</b>
      {mult > 1 && <small>×{String(mult).replace('.', ',')}</small>}
    </span>
  );
}
