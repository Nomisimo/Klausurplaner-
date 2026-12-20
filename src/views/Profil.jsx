import React from 'react';
import { ChevronLeft, ChevronRight, BarChart3, Settings, FolderUp, UserRound, Bookmark, AlertTriangle } from 'lucide-react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { Ring, Kalender } from '../components/Fortschritt.jsx';
import { spielstand, aktuelleSerie, heuteXp, level, TAGES_XP } from '../gamification.js';
import { localDay } from '../srs.js';
import { Card } from './ui.jsx';
import { Statistik, Einstellungen, Markiert } from './Today.jsx';
import { Material } from './Material.jsx';
import { Konto } from './Konto.jsx';
import { WochenStreifen } from '../components/AntjeOverlay.jsx';

// Unterseiten des Profils, jede mit eigener Adresse (#statistik, #einstellungen …)
export const PROFIL_SEITEN = ['profil', 'statistik', 'einstellungen', 'material', 'konto', 'markiert'];
const TITEL = { statistik: 'Statistik', einstellungen: 'Einstellungen', material: 'Material und Import', konto: 'Konto', markiert: 'Markierte Aufgaben' };

export function Profil({ ctx, seite = 'profil' }) {
  if (seite !== 'profil')
    return (
      <div className="stack-v unterseite">
        <button className="link back" onClick={() => ctx.go('profil')}>
          <ChevronLeft size={18} /> Profil
        </button>
        {seite !== 'material' && seite !== 'konto' && <h1 className="page">{TITEL[seite]}</h1>}
        {seite === 'statistik' && <Statistik ctx={ctx} />}
        {seite === 'einstellungen' && <Einstellungen ctx={ctx} />}
        {seite === 'material' && <Material ctx={ctx} />}
        {seite === 'konto' && (ctx.store.mode === 'server' ? <Konto ctx={ctx} /> : <p className="muted">Nur mit Server-Konto.</p>)}
        {seite === 'markiert' && <MarkiertSeite ctx={ctx} />}
      </div>
    );

  const { data, store } = ctx;
  const g = spielstand(data.settings, data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const xp = heuteXp(g);
  const heute = data.days[localDay()] || {};
  const markiert = ctx.items.filter((it) => (data.state[it.stateId || it.id] || {}).markiert).length;
  const zeilen = [
    { id: 'statistik', icon: BarChart3, titel: 'Statistik', info: 'Prüfungsreife, Verlauf, Lerntage' },
    markiert ? { id: 'markiert', icon: Bookmark, titel: 'Markierte Aufgaben', info: `${markiert} gemerkt` } : null,
    { id: 'einstellungen', icon: Settings, titel: 'Einstellungen', info: 'Prüfungstag, Lernzeit, Antje, Töne' },
    { id: 'material', icon: FolderUp, titel: 'Material und Import', info: 'Lernzettel, Aufgaben-Dateien, Moodle, Formelsammlung' },
    store.mode === 'server' ? { id: 'konto', icon: UserRound, titel: 'Konto', info: store.konto ? store.konto.name : '' } : null,
  ].filter(Boolean);

  return (
    <div className="stack-v profil">
      <div className="profil-kopf">
        <AntjeFigur className="profil-figur" pose={!heute.n ? 'pause' : xp >= TAGES_XP ? 'endeGut' : 'statistik'} sprechen={1400} />
        <div>
          <h1 className="page">{store.konto ? store.konto.name : 'Dein Profil'}</h1>
          <p className="muted">
            Level {l.level} · noch {l.rest} XP bis Level {l.level + 1}
          </p>
        </div>
      </div>
      <div className="profil-kacheln">
        <div className={'kachel' + (serie ? ' heiss' : '')}>
          <span className="kachel-icon flamme">🔥</span>
          <b>{serie}</b>
          <small>{serie === 1 ? 'Tag am Stück' : 'Tage am Stück'}</small>
        </div>
        <div className="kachel">
          <Ring wert={xp / TAGES_XP} groesse={34} dicke={5} farbe={xp >= TAGES_XP ? '#59cd90' : '#f2b632'} label={`${xp} von ${TAGES_XP} XP heute`} />
          <b>{xp}</b>
          <small>/{TAGES_XP} XP heute</small>
        </div>
        <div className="kachel">
          <span className="kachel-icon">⭐</span>
          <b>{g.xp.toLocaleString('de-DE')}</b>
          <small>XP gesamt</small>
        </div>
      </div>
      <Card className="woche-karte">
        <WochenStreifen ctx={ctx} />
        <div className="nur-breit">
          <Kalender days={data.days} wochen={10} />
        </div>
      </Card>
      <ul className="ios-liste">
        {zeilen.map((z) => (
          <li key={z.id}>
            <button onClick={() => ctx.go(z.id)}>
              <span className="ios-icon">
                <z.icon size={18} />
              </span>
              <span className="grow">
                <b>{z.titel}</b>
                <small className="muted">{z.info}</small>
              </span>
              <ChevronRight size={18} className="muted" />
            </button>
          </li>
        ))}
      </ul>
      {store.mode === 'local' && (
        <Card className="warn">
          <AlertTriangle size={18} /> Dein Stand liegt nur in diesem Browser. Unter Material und Import kannst du dich mit dem Server verbinden.
        </Card>
      )}
    </div>
  );
}

function MarkiertSeite({ ctx }) {
  const n = ctx.items.filter((it) => (ctx.data.state[it.stateId || it.id] || {}).markiert).length;
  if (!n) return <p className="muted">Nichts markiert. In einer Runde merkst du dir Aufgaben mit dem Lesezeichen oben rechts.</p>;
  return <Markiert ctx={ctx} />;
}

// Kurzfassung für die Startseite: Serie, XP heute, Level und die Woche. Tippen öffnet das Profil.
export function SerieKarte({ ctx }) {
  const { data } = ctx;
  const g = spielstand(data.settings, data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const xp = heuteXp(g);
  return (
    <button className="serie-karte" onClick={() => ctx.go('profil')} aria-label="Serie und Punkte, zum Profil">
      <span className="serie-werte">
        <span className={'serie-wert' + (serie ? ' heiss' : '')}>
          <span className="flamme">🔥</span>
          <b>{serie}</b>
          <small>{serie === 1 ? 'Tag' : 'Tage'}</small>
        </span>
        <span className="serie-wert">
          <Ring wert={xp / TAGES_XP} groesse={26} dicke={4} farbe={xp >= TAGES_XP ? '#59cd90' : '#f2b632'} label={`${xp} von ${TAGES_XP} XP heute`} />
          <b>{xp}</b>
          <small>/{TAGES_XP} XP</small>
        </span>
        <span className="serie-wert">
          <span>⭐</span>
          <b>Lvl {l.level}</b>
        </span>
      </span>
      <WochenStreifen ctx={ctx} g={g} />
    </button>
  );
}
