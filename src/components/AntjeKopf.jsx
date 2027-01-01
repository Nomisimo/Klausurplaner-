import React from 'react';
import { ArrowLeft, ChevronLeft, UserRound } from 'lucide-react';
import { profilNeu } from '../views/Profil.jsx';
import { AntjeFigur } from './AntjeFigur.jsx';
import { ProfilBild } from './ProfilBild.jsx';
import { outfitMotiv } from '../truhen.js';
import { spielstand, aktuelleSerie, xpHeute, level } from '../gamification.js';
import { desktop } from '../server-api.js';
import { Ring } from './Fortschritt.jsx';
import { Icon } from './Icon.jsx';

// Kopfzeile am Handy: links der Titel der Seite, rechts Serie, XP und das Bild mit Level.
// Auf einer Unterseite (zurueck) steht stattdessen der Pfeil links und der Titel in der Mitte.
export function KopfHandy({ ctx, titel, zurueck, unterTitel }) {
  if (zurueck) return <NavKopf titel={unterTitel} onBack={zurueck} />;
  const g = spielstand(ctx.data.settings, ctx.data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const tag = xpHeute(g);
  const neu = profilNeu(ctx);
  const { settings } = ctx.data;
  const name = (ctx.store.konto && ctx.store.konto.name) || '';
  return (
    <div className="kopf-handy">
      <h1>{titel}</h1>
      {serie > 0 || settings.antje ? (
        <span className={'chip serie' + (serie ? ' an' : '')} title="Lerntage am Stück">
          <Icon name="flamme" className="flamme" /> {serie}
        </span>
      ) : null}
      {settings.antje && (
        <span className="chip xp" title={tag.label}>
          <Icon name="stern" /> {g.xp.toLocaleString('de-DE')}
        </span>
      )}
      <button className="kopf-profil" aria-label={`Profil${settings.antje ? `, Level ${l.level}` : ''}${neu ? `, ${neu} offen` : ''}`} onClick={() => ctx.go('profil')}>
        {settings.antje && <Ring wert={l.anteil} groesse={44} dicke={3} farbe="#a77de8" spur="var(--panel2)" label={`Level ${l.level}`} />}
        <span className="kopf-bild">
          {settings.avatar ? <ProfilBild avatar={settings.avatar} groesse={0} className="antje-kopf-figur" /> : settings.antje ? <AntjeFigur className="antje-kopf-figur" id={outfitMotiv(settings)} pose="begruessung" abwechseln={false} /> : name ? name[0].toUpperCase() : <UserRound size={22} />}
        </span>
        {settings.antje && <small className="kopf-level">{l.level}</small>}
        {neu > 0 && <i className="tab-punkt" aria-hidden="true" />}
      </button>
    </div>
  );
}

// Zurück-Pfeil links, Titel mittig. In einer Seite (klebend, class „detail“) blendet sie Kopf und Reiter der App aus.
export function NavKopf({ titel, onBack, rechts, className = '' }) {
  return (
    <div className={'nav-kopf ' + className}>
      <button className="rund" aria-label="Zurück" onClick={onBack}>
        {desktop && desktop.android ? <ArrowLeft size={24} /> : <ChevronLeft size={24} />}
      </button>
      <h1>{titel}</h1>
      <span>{rechts}</span>
    </div>
  );
}
