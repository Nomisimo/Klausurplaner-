import React, { useState } from 'react';
import { localDay, parseDay } from '../srs.js';
import { level } from '../gamification.js';

// Fortschritt als Formen statt Zahlen: Ringe, Lernkalender, Aufgaben je Tag. Selbst gezeichnetes SVG.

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
    <Ring wert={v} groesse={groesse} dicke={12} farbe={v >= 1 ? '#59cd90' : '#f2b632'} label={`Tagesaufgaben: ${erledigt} von ${ziel}`} className="tagesziel">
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

const datum = (d, opt) => d.toLocaleDateString('de-DE', opt);
const anzahlText = (n) => (n ? `${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'}` : 'nicht gelernt');
const tagText = (k, days) => `${datum(parseDay(k), { weekday: 'short', day: 'numeric', month: 'long' })}: ${anzahlText((days[k] || {}).n || 0)}`;

// Lernkalender der letzten Wochen: eine Spalte je Woche, oben die Monate, links die Wochentage.
// Antippen zeigt Datum und Anzahl. days: { 'YYYY-MM-DD': { n } }
export function Kalender({ days, wochen = 12, heute = new Date() }) {
  const [tag, setTag] = useState(null);
  const heuteK = localDay(heute);
  const start = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - (wochen - 1) * 7); // Montag vor (wochen − 1) Wochen
  const max = Math.max(10, ...Object.values(days).map((d) => d.n || 0));
  const monate = [];
  const zellen = [];
  let aktiv = 0;
  for (let i = 0; i < wochen * 7; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const k = localDay(d);
    const n = (days[k] || {}).n || 0;
    const zukunft = k > heuteK;
    const spalte = Math.floor(i / 7) + 2;
    if (n && !zukunft) aktiv++;
    // Der Monat steht über der Woche, in der er beginnt, und ganz links
    if (!zukunft && (i === 0 || d.getDate() === 1)) monate.push({ spalte, name: datum(d, { month: 'short' }).replace('.', '') });
    zellen.push(
      <i
        key={k}
        data-tag={zukunft ? undefined : k}
        title={zukunft ? undefined : tagText(k, days)}
        className={(zukunft ? 'zukunft' : n ? 'aktiv' : '') + (k === heuteK ? ' heute' : '') + (k === tag ? ' gewaehlt' : '')}
        style={{ gridColumn: spalte, gridRow: (i % 7) + 2, ...(n && !zukunft ? { '--staerke': `${Math.round(35 + 65 * Math.min(1, n / max))}%` } : {}) }}
      />,
    );
  }
  // Beginnt gleich nach dem linken Rand ein neuer Monat, ist für beide Namen kein Platz
  if (monate.length > 1 && monate[1].spalte - monate[0].spalte < 2) monate.shift();
  return (
    <div className="kalender-block">
      <div
        className="kalender"
        role="img"
        aria-label={`Lernkalender, letzte ${wochen} Wochen: an ${aktiv} ${aktiv === 1 ? 'Tag' : 'Tagen'} gelernt`}
        style={{ gridTemplateColumns: `auto repeat(${wochen}, minmax(0, 1fr))`, '--wochen': wochen }}
        onClick={(e) => e.target.dataset.tag && setTag(e.target.dataset.tag)}
      >
        {monate.map((m) => (
          <span key={m.spalte} className="kal-monat" style={{ gridColumn: `${m.spalte} / -1` }}>
            {m.name}
          </span>
        ))}
        {['Mo', 'Mi', 'Fr', 'So'].map((t, i) => (
          <span key={t} className="kal-tag" style={{ gridRow: i * 2 + 2 }}>
            {t}
          </span>
        ))}
        {zellen}
      </div>
      <p className="ablesen" aria-live="polite">
        {tagText(tag || heuteK, days)}
      </p>
    </div>
  );
}

// Beantwortete Aufgaben je Tag als Balken mit Datum. Zahlen stehen am besten Tag und am gewählten (zuerst heute).
export function TageBalken({ days, anzahl = 14, heute = new Date() }) {
  const heuteK = localDay(heute);
  const [tag, setTag] = useState(null);
  const gewaehlt = tag || heuteK;
  const tage = Array.from({ length: anzahl }, (_, i) => {
    const d = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - (anzahl - 1 - i));
    const k = localDay(d);
    return { k, d, n: (days[k] || {}).n || 0 };
  });
  const top = Math.max(...tage.map((t) => t.n));
  const besterTag = top ? [...tage].reverse().find((t) => t.n === top).k : null;
  return (
    <>
      <div className="tage-balken" role="group" aria-label={`Beantwortete Aufgaben je Tag, letzte ${anzahl} Tage`} style={{ gridTemplateColumns: `repeat(${anzahl}, minmax(0, 1fr))` }}>
        {tage.map((t) => (
          <button key={t.k} className={t.k === gewaehlt ? 'gewaehlt' : ''} aria-pressed={t.k === gewaehlt} aria-label={tagText(t.k, days)} title={tagText(t.k, days)} onClick={() => setTag(t.k)}>
            <span className="tb-flaeche">
              {t.n > 0 && (t.k === besterTag || t.k === gewaehlt) && <b>{t.n}</b>}
              {t.n > 0 && <i style={{ height: `${(t.n / Math.max(10, top)) * 100}%` }} />}
            </span>
            <small>{datum(t.d, { weekday: 'short' }).replace('.', '')}</small>
            <small>{t.d.getDate()}.</small>
          </button>
        ))}
      </div>
      <p className="ablesen" aria-live="polite">
        {tagText(gewaehlt, days)}
      </p>
    </>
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
