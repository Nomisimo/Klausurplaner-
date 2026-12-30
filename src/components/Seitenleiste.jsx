import React from 'react';

// Navigation am PC: wenige Hauptpunkte, Unterseiten stehen als Umschalter oben auf der Seite.
// Am Handy ist sie ausgeblendet, dort gilt die Tab-Leiste unten.
// punkte: [{ id, ziel?, label, icon, zahl?, neu? }], aktiv: id des offenen Punkts
export function Seitenleiste({ ctx, punkte, aktiv }) {
  return (
    <nav className="seitenleiste" aria-label="Bereiche">
      {punkte.map((p) => (
        <button key={p.id} className={p.id === aktiv ? 'on' : ''} aria-current={p.id === aktiv ? 'page' : undefined} onClick={() => ctx.go(p.ziel || p.id)}>
          <p.icon size={20} />
          <span>{p.label}</span>
          {p.zahl > 0 && (
            <i className="zahl-marke" aria-label={`${p.zahl} offen`}>
              {p.zahl}
            </i>
          )}
          {p.neu && <i className="sl-punkt" aria-label="Spiele warten auf dich" />}
        </button>
      ))}
    </nav>
  );
}
