import React from 'react';
import { spieleDa } from '../views/Freunde.jsx';

// Navigation am PC: alle Bereiche einzeln, nach Gruppen. Am Handy ist sie ausgeblendet, dort gilt die Tab-Leiste unten.
// gruppen: [{ id, titel?, punkte: [{ id, label, icon, zahl? }] }], aktiv: id des offenen Punkts
export function Seitenleiste({ ctx, gruppen, aktiv }) {
  return (
    <nav className="seitenleiste" aria-label="Bereiche">
      {gruppen.map((g) => (
        <div key={g.id} className="sl-gruppe" data-gruppe={g.id} role="group" aria-label={g.titel || undefined}>
          {g.titel && <small aria-hidden="true">{g.titel}</small>}
          {g.punkte.map((p) => (
            <button key={p.id} className={p.id === aktiv ? 'on' : ''} aria-current={p.id === aktiv ? 'page' : undefined} onClick={() => ctx.go(p.id)}>
              <p.icon size={18} />
              <span>{p.label}</span>
              {p.zahl > 0 && (
                <i className="zahl-marke" aria-label={`${p.zahl} offen`}>
                  {p.zahl}
                </i>
              )}
              {p.id === 'spiele' && spieleDa(ctx.store) && ctx.store.spiele > 0 && <i className="sl-punkt" aria-label="Spiele warten auf dich" />}
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}
