import React, { useMemo } from 'react';
import { ChevronRight, UserRound } from 'lucide-react';
import { navVon } from '../App.jsx';
import { profilNeu } from '../views/Profil.jsx';
import { AntjeFigur } from './AntjeFigur.jsx';
import { ProfilBild } from './ProfilBild.jsx';
import { outfitMotiv } from '../truhen.js';
import { spruch } from '../antje/sprueche.js';
import { spielstand, aktuelleSerie, heuteXp, level, TAGES_XP } from '../gamification.js';
import { localDay, daysUntil } from '../srs.js';
import { EXAM_DEFAULT } from '../data/curriculum.js';
import { Ring, Kalender } from './Fortschritt.jsx';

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

// Kopf im Antje-Modus: Profil, Serie, XP und Level. Am Handy nur Bild und Chips.
export function AntjeKopf({ ctx }) {
  const g = spielstand(ctx.data.settings, ctx.data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const xp = heuteXp(g);
  return (
    <div className="antje-kopf">
      <KopfProfil ctx={ctx} />
      <div className="antje-kopf-chips">
        <span className={'chip serie' + (serie ? ' an' : '') + (xp >= TAGES_XP ? ' heute' : '')} title="Lerntage am Stück">
          <span className="flamme">🔥</span> {serie}
        </span>
        <span className="chip xp" title={`${xp} von ${TAGES_XP} XP heute`}>
          ⭐ {g.xp.toLocaleString('de-DE')}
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
  const tage = Math.max(0, daysUntil(ctx.data.settings.examDay || EXAM_DEFAULT));
  return (
    <div className="kopf-schlicht">
      <KopfProfil ctx={ctx} />
      <div className="antje-kopf-chips">
        <span className="chip" title="Tage bis zur Prüfung">
          🎯 {tage} T
        </span>
        {serie > 0 && (
          <span className="chip serie an" title="Lerntage am Stück">
            <span className="flamme">🔥</span> {serie}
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
  const xp = heuteXp(g);
  const text = useMemo(() => (!heute.n ? spruch('pause') : xp >= TAGES_XP ? spruch('streak', { n: Math.max(1, serie) }) : spruch('start', { name: '' })), [!heute.n, xp >= TAGES_XP]);
  return (
    <aside className="antje-seite" aria-label="Antje">
      <div className="antje-seite-figur">
        <p className="antje-blase gross">{text}</p>
        <AntjeFigur className="antje-seite-bild" id={outfitMotiv(ctx.data.settings)} pose={!heute.n ? 'pause' : xp >= TAGES_XP ? 'endeGut' : 'richtig'} sprechen={2000} data-text={text} />
      </div>
      <div className="antje-seite-ziel">
        <Ring wert={xp / TAGES_XP} groesse={110} dicke={12} farbe={xp >= TAGES_XP ? '#59cd90' : '#f2b632'} label={`${xp} von ${TAGES_XP} XP heute`}>
          <b>{xp}</b>
          <small>/{TAGES_XP} XP</small>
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
