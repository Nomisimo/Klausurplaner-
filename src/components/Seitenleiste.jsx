import React from 'react';
import { Search, UserRound } from 'lucide-react';
import { AntjeFigur } from './AntjeFigur.jsx';
import { ProfilBild } from './ProfilBild.jsx';
import { Icon } from './Icon.jsx';
import { outfitMotiv } from '../truhen.js';
import { spielstand, aktuelleSerie, level } from '../gamification.js';
import { taste } from '../kuerzel.js';

// Navigation am PC: oben die Suche, darunter wenige Hauptpunkte, unten das Profil. Unterseiten stehen als Umschalter oben auf der Seite.
// Am Handy ist sie ausgeblendet, dort gilt die Tab-Leiste unten.
// punkte: [{ id, ziel?, label, icon, zahl?, neu? }], aktiv: id des offenen Punkts
export function Seitenleiste({ ctx, punkte, aktiv, onSuche }) {
  return (
    <nav className="seitenleiste" aria-label="Bereiche">
      <button className="sl-suche" onClick={onSuche}>
        <Search size={16} />
        <span>Suchen</span>
        <kbd>{taste('K')}</kbd>
      </button>
      {punkte.map((p) => (
        <button key={p.id} className={p.id === aktiv ? 'on' : ''} aria-current={p.id === aktiv ? 'page' : undefined} onClick={() => ctx.go(p.ziel || p.id)}>
          <p.icon size={18} />
          <span>{p.label}</span>
          {p.zahl > 0 && (
            <i className="zahl-marke" aria-label={`${p.zahl} offen`}>
              {p.zahl}
            </i>
          )}
          {p.neu && <i className="sl-punkt" aria-label="Spiele warten auf dich" />}
        </button>
      ))}
      <ProfilKnopf ctx={ctx} />
    </nav>
  );
}

// Bild der Person: selbst gestaltet, sonst Antje, ohne Antje-Modus der Anfangsbuchstabe
function ProfilKnopf({ ctx }) {
  const { settings, days } = ctx.data;
  const g = spielstand(settings, days);
  const serie = aktuelleSerie(g);
  const name = (ctx.store.konto && ctx.store.konto.name) || '';
  const an = ['profil', 'antje', 'sammelheft', 'markiert'].includes(ctx.tab);
  return (
    <button className={'sl-profil' + (an ? ' on' : '')} aria-label="Profil" aria-current={an ? 'page' : undefined} onClick={() => ctx.go('profil')}>
      <span className="kopf-bild">
        {settings.avatar ? <ProfilBild avatar={settings.avatar} groesse={0} className="antje-kopf-figur" /> : settings.antje ? <AntjeFigur className="antje-kopf-figur" id={outfitMotiv(settings)} pose="begruessung" abwechseln={false} /> : name ? name[0].toUpperCase() : <UserRound size={20} />}
      </span>
      <span>
        <b>{name || 'Profil'}</b>
        <small>Level {level(g.xp).level}</small>
      </span>
      <em className={serie ? 'an' : ''} title="Lerntage am Stück">
        <Icon name="flamme" /> {serie}
      </em>
    </button>
  );
}
