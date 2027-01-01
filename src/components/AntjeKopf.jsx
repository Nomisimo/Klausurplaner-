import React, { useMemo } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, UserRound } from 'lucide-react';
import { navVon } from '../App.jsx';
import { profilNeu } from '../views/Profil.jsx';
import { AntjeFigur } from './AntjeFigur.jsx';
import { ProfilBild } from './ProfilBild.jsx';
import { outfitMotiv } from '../truhen.js';
import { spruch } from '../antje/sprueche.js';
import { spielstand, aktuelleSerie, xpHeute, level } from '../gamification.js';
import { desktop } from '../server-api.js';
import { localDay, daysUntil } from '../srs.js';
import { Ring, Kalender } from './Fortschritt.jsx';
import { Icon } from './Icon.jsx';

// Oben links: das Bild der Person öffnet das Profil. Ohne eigenes Profilbild Antje, ohne Antje-Modus der Anfangsbuchstabe.
function KopfProfil({ ctx }) {
  const { settings } = ctx.data;
  const name = (ctx.store.konto && ctx.store.konto.name) || '';
  // Am PC haben Statistik und Einstellungen eigene Punkte in der Seitenleiste, samt der Zahl für Offenes
  const an = ctx.leiste ? ['profil', 'antje', 'sammelheft', 'markiert'].includes(ctx.tab) : navVon(ctx.tab) === 'profil';
  const neu = ctx.leiste ? 0 : profilNeu(ctx);
  return (
    <button className={'kopf-profil' + (an ? ' on' : '')} aria-label={neu ? `Profil, ${neu} offen` : 'Profil'} aria-current={an ? 'page' : undefined} onClick={() => ctx.go('profil')}>
      <span className="kopf-bild">
        {settings.avatar ? <ProfilBild avatar={settings.avatar} groesse={0} className="antje-kopf-figur" /> : settings.antje ? <AntjeFigur className="antje-kopf-figur" id={outfitMotiv(settings)} pose="begruessung" abwechseln={false} /> : name ? name[0].toUpperCase() : <UserRound size={22} />}
      </span>
      <span className="antje-kopf-name">
        <b>{name || 'Profil'}</b>
        <small>Dein Profil</small>
      </span>
      <ChevronRight className="kopf-pfeil" size={16} aria-hidden="true" />
      {neu > 0 && <i className="tab-punkt" aria-hidden="true" />}
    </button>
  );
}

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

// Kopf im Antje-Modus am PC: Profil, Serie, XP und Level.
export function AntjeKopf({ ctx }) {
  const g = spielstand(ctx.data.settings, ctx.data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const tag = xpHeute(g);
  return (
    <div className="antje-kopf">
      <KopfProfil ctx={ctx} />
      <div className="antje-kopf-chips">
        <span className={'chip serie' + (serie ? ' an' : '') + (tag.ziel ? ' heute' : '')} title="Lerntage am Stück">
          <Icon name="flamme" className="flamme" /> {serie}
        </span>
        <span className="chip xp" title={tag.label}>
          <Icon name="stern" /> {g.xp.toLocaleString('de-DE')}
        </span>
        <span className="chip level" title={`Level ${l.level}, noch ${l.rest} XP`}>
          <Ring wert={l.anteil} groesse={20} dicke={4} farbe="#a77de8" spur="var(--line)" label={`Level ${l.level}`} />
          <span>{l.level}</span>
        </span>
      </div>
    </div>
  );
}

// Kopf ohne Antje: Profil links, rechts Tage bis zur Prüfung und Lerntage am Stück
export function KopfOhneAntje({ ctx }) {
  const g = spielstand(ctx.data.settings, ctx.data.days);
  const serie = aktuelleSerie(g);
  const tage = Math.max(0, daysUntil(ctx.examDay));
  return (
    <div className="kopf-schlicht">
      <KopfProfil ctx={ctx} />
      <div className="antje-kopf-chips">
        <span className="chip" title="Tage bis zur Prüfung">
          <Icon name="ziel" /> {tage} T
        </span>
        {serie > 0 && (
          <span className="chip serie an" title="Lerntage am Stück">
            <Icon name="flamme" className="flamme" /> {serie}
          </span>
        )}
      </div>
    </div>
  );
}

// Seitenspalte am breiten Bildschirm: Antje groß mit Sprechblase, Tagesziel und Lernkalender.
export function AntjeSeiten({ ctx }) {
  const g = spielstand(ctx.data.settings, ctx.data.days);
  const heute = ctx.data.days[localDay()] || {};
  const serie = aktuelleSerie(g);
  const tag = xpHeute(g);
  const text = useMemo(() => (!heute.n ? spruch('pause') : tag.ziel ? spruch('streak', { n: Math.max(1, serie) }) : spruch('start', { name: '' })), [!heute.n, tag.ziel]);
  return (
    <aside className="antje-seite" aria-label="Antje">
      <div className="antje-seite-figur">
        <p className="antje-blase gross">{text}</p>
        <AntjeFigur className="antje-seite-bild" id={outfitMotiv(ctx.data.settings)} pose={!heute.n ? 'pause' : tag.ziel ? 'endeGut' : 'richtig'} sprechen={2000} data-text={text} />
      </div>
      <div className="antje-seite-ziel">
        <Ring wert={tag.anteil} groesse={110} dicke={12} farbe={tag.farbe} label={tag.label}>
          <b>{tag.xp}</b>
          <small>{tag.einheit}</small>
        </Ring>
        <span className="muted">Tagesziel für die Serie</span>
      </div>
      {!['profil', 'statistik'].includes(ctx.tab) && (
        <div>
          <small className="muted">Lerntage, letzte 10 Wochen</small>
          <Kalender days={ctx.data.days} wochen={10} />
        </div>
      )}
    </aside>
  );
}
