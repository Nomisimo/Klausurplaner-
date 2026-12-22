import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Star, Dumbbell, Gift, Crown, Lock, Check, Play, X, RotateCcw } from 'lucide-react';
import * as auswahl from '../auswahl.js';
import { planeRunde } from '../auswahl.js';
import { pfadAbschnitte, naechsterKnoten, knotenRunde } from '../pfad.js';
import { spielstand, aktuelleSerie, heuteXp, TAGES_XP } from '../gamification.js';
import { daysUntil, localDay } from '../srs.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { spruch } from '../antje/sprueche.js';
import { AntjeOverlay } from '../components/AntjeOverlay.jsx';
import { TageszielRing, LevelRing, Ring } from '../components/Fortschritt.jsx';
import { EinstufungErinnerung, KorrekturHinweis } from './Today.jsx';
import { SerieKarte } from './Profil.jsx';

const FARBEN = ['#3fa7d6', '#59cd90', '#f2b632', '#e5533d', '#a77de8', '#ff8fab', '#2ec4b6', '#f79256'];
const ICON = { grundlagen: Star, praxis: Dumbbell, truhe: Gift, boss: Crown };
const VERSATZ = [0, 56, 84, 56, 0, -56, -84, -56]; // Schlangenlinie

// Startseite im Antje-Modus: Antje mit Tagesziel, darunter der Lernpfad. Statistik liegt im Profil.
export function PfadView({ ctx }) {
  return <Pfad ctx={ctx} />;
}

function Pfad({ ctx }) {
  const { data, lernItems: items, examDay } = ctx;
  const g = spielstand(data.settings, data.days);
  const weg = useMemo(() => (typeof auswahl.lernweg === 'function' ? auswahl.lernweg(items, data) : null), [items, ctx.store.version]);
  const abschnitte = useMemo(() => pfadAbschnitte(items, data, { weg, progress: g.pathProgress }), [items, weg, ctx.store.version]);
  const naechster = naechsterKnoten(abschnitte);
  const [wahl, setWahl] = useState(null);
  const [feier, setFeier] = useState(null);
  const plan = planeRunde(items, data, { examDay, max: Math.max(10, Math.min(80, (data.settings.minuten || 20) * 2)), noCalc: !!data.settings.onTheGo });
  const heute = data.days[localDay()] || {};
  const ziel = Math.max(1, (heute.n || 0) + plan.round.length);
  const serie = aktuelleSerie(g);
  const tage = Math.max(0, daysUntil(examDay));
  const hinRef = useRef(null);

  // Zum aktuellen Knoten rutschen, aber nur, wenn er nicht schon zu sehen ist
  useEffect(() => {
    const el = hinRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * 1.1) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);

  const gruss = useMemo(() => {
    if (!heute.n) return spruch('pause');
    if (serie > 1) return spruch('streak', { n: serie });
    return spruch('start', { name: ctx.store.konto ? ctx.store.konto.name : '', thema: naechster ? naechster.titel : '' });
  }, [heute.n > 0, serie]);

  function starten(k) {
    if (k.art === 'truhe') {
      if (k.zustand !== 'offen') return;
      const neu = { ...g, xp: g.xp + 50, pathProgress: { ...g.pathProgress, [k.id]: localDay() } };
      ctx.store.putSettings({ gamification: neu });
      setFeier({ art: 'milestone', meilensteine: [{ id: k.id, titel: `Truhe ${abschnitte.find((a) => a.lf === k.lf).label} geöffnet` }] });
      setWahl(null);
      return;
    }
    const titel = k.art === 'boss' ? `Boss-Level ${k.lf.toUpperCase()}` : k.art === 'praxis' ? `Praxis-Check ${k.lf.toUpperCase()}` : k.titel;
    ctx.startSession(titel, knotenRunde(k, data), undefined, { knoten: k.id, art: k.art });
  }

  return (
    <div className="stack-v pfad-seite">
      <KorrekturHinweis ctx={ctx} />
      <div className="antje-kopf-karte">
        <AntjeFigur className="antje-kopf-bild" pose={heute.n ? 'richtig' : 'pause'} sprechen={1600} />
        <div className="antje-kopf-text">
          <p className="antje-blase gross">{gruss}</p>
          <div className="tagesziel-balken" title="Tagesziel für die Serie">
            <div className="balken">
              <i style={{ width: Math.min(100, (heuteXp(g) / TAGES_XP) * 100) + '%' }} />
            </div>
            <small>
              {heuteXp(g) >= TAGES_XP ? 'Tagesziel geschafft 🔥' : `${heuteXp(g)}/${TAGES_XP} XP Tagesziel`} · 🎯 {tage} Tage
            </small>
          </div>
        </div>
        <div className="antje-kopf-ringe">
          <TageszielRing erledigt={Math.min(heute.n || 0, 999)} ziel={ziel} groesse={96} />
          <LevelRing xp={g.xp} groesse={72} />
        </div>
        <div className="antje-kopf-aktionen">
          <button className="primary big" disabled={!plan.round.length} onClick={() => ctx.startSession('Tagesrunde', plan.round)}>
            <Play size={18} /> {plan.round.length ? `Tagesrunde (${plan.round.length})` : 'Tagesrunde erledigt'}
          </button>
          {plan.round.length > 0 && (
            <small className="muted runde-teile">
              {plan.newCount} neue, {plan.round.length - plan.newCount} Wiederholungen
            </small>
          )}
          {naechster && (
            <button className="big weiter-btn" onClick={() => starten(naechster)}>
              Weiter: {naechster.titel}
            </button>
          )}
        </div>
      </div>
      <SerieKarte ctx={ctx} />
      <EinstufungErinnerung ctx={ctx} />

      <div className="pfad">
        {abschnitte.map((a, ai) => {
          const farbe = FARBEN[ai % FARBEN.length];
          return (
            <section key={a.lf} className={'pfad-abschnitt' + (a.fertig ? ' fertig' : '')} style={{ '--farbe': farbe }}>
              <header className="pfad-kopf">
                <Ring wert={a.stand.ready} groesse={52} dicke={6} marken={[0.5, 0.8]} label={`${a.label}: ${Math.round(a.stand.ready * 100)} % prüfungsreif`}>
                  <b>{Math.round(a.stand.ready * 100)}</b>
                </Ring>
                <div>
                  <small>{a.label}</small>
                  <h2>{a.titel}</h2>
                </div>
              </header>
              <ol className="pfad-knoten">
                {a.knoten.map((k, i) => {
                  const Icon = k.zustand === 'zu' ? Lock : k.zustand === 'fertig' && k.art !== 'boss' ? Check : ICON[k.art];
                  const hier = naechster && naechster.id === k.id;
                  return (
                    <li key={k.id} style={{ '--x': VERSATZ[i % VERSATZ.length] + 'px' }} ref={hier ? hinRef : undefined}>
                      <button
                        className={`knoten art-${k.art} z-${k.zustand}`}
                        aria-label={`${k.titel}, ${{ fertig: 'geschafft', offen: 'als Nächstes dran', gesperrt: 'noch nicht dran, trotzdem startbar', zu: 'öffnet sich, wenn alles davor geschafft ist' }[k.zustand]}`}
                        onClick={() => setWahl(k)}
                      >
                        <Ring
                          wert={k.fortschritt}
                          groesse={84}
                          dicke={6}
                          farbe={k.fertig ? '#f2b632' : 'var(--farbe)'}
                          spur="color-mix(in srgb, var(--farbe) 18%, transparent)"
                          ecke={k.art === 'boss' ? 26 : undefined}
                          label={`${k.titel}: ${k.fertig ? 'geschafft' : Math.round(k.fortschritt * 100) + ' % bis geschafft'}`}
                        />
                        <span className="knoten-kreis">
                          <Icon size={k.art === 'boss' ? 30 : 26} />
                        </span>
                        {k.auffrischen && (
                          <span className="knoten-auffrischen" title="Auffrischen">
                            <RotateCcw size={14} />
                          </span>
                        )}
                      </button>
                      <span className="knoten-titel">{k.titel}</span>
                      {hier && <AntjeFigur className={'antje-am-knoten' + (VERSATZ[i % VERSATZ.length] > 0 ? ' links' : '')} pose="neutral" abwechseln={false} />}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        {!abschnitte.length && <p className="muted">Noch keine Aufgaben da. Importiere Aufgaben unter Profil → Material und Import.</p>}
      </div>

      <button className="link" onClick={() => ctx.store.putSettings({ antje: false })}>
        Antje-Modus ausschalten
      </button>

      {wahl && <KnotenBlatt k={wahl} onStart={() => starten(wahl)} onClose={() => setWahl(null)} />}
      {feier && <AntjeOverlay {...feier} onClose={() => setFeier(null)} />}
    </div>
  );
}

function KnotenBlatt({ k, onStart, onClose }) {
  const text = {
    grundlagen: `${k.stand.total} Aufgaben, ${k.stand.seen} gesehen. Eine Runde mit 10 Aufgaben, falsche kommen wieder, bis sie sitzen.`,
    praxis: `Rechnen, Beschriften und schwerere Aufgaben aus dem ganzen Lernfeld. Geschafft ab 60 % richtig.`,
    truhe: k.zustand === 'offen' ? 'Alles davor geschafft. Öffnen gibt 50 Bonus-XP.' : 'Öffnet sich, wenn alle Knoten davor geschafft sind.',
    boss: 'Mini-Prüfung mit 12 Aufgaben aus dem ganzen Lernfeld. Bestanden ab 70 % richtig.',
  }[k.art];
  return (
    <div className="knoten-blatt-bg" onClick={onClose}>
      <div className="knoten-blatt" role="dialog" aria-label={k.titel} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn zu" aria-label="Schließen" onClick={onClose}>
          <X size={20} />
        </button>
        <h2>{k.titel}</h2>
        <p className="muted">{text}</p>
        {k.zustand === 'gesperrt' && <p className="muted">Noch nicht dran. Wenn du das schon kannst, spring einfach rein.</p>}
        {k.zustand === 'fertig' && !k.auffrischen && <p className="okmsg">Geschafft. Der Ring ist voll. Wiederholen schadet nie.</p>}
        {k.auffrischen && <p className="muted">Geschafft, aber schon eine Weile her. Eine kurze Runde frischt es auf, bevor es verblasst.</p>}
        {k.zustand !== 'fertig' && k.art !== 'truhe' && (
          <p className="muted klein">
            Der Ring zeigt, wie weit du bis „geschafft“ bist: {Math.round(k.fortschritt * 100)} %.
            {k.art === 'grundlagen' ? ' Er füllt sich, wenn du Aufgaben siehst und sie sitzen.' : ' Voll wird er, wenn du den Test bestehst.'}
          </p>
        )}
        <button className="primary big" autoFocus disabled={k.art === 'truhe' && k.zustand !== 'offen'} onClick={onStart}>
          {k.art === 'truhe' ? 'Truhe öffnen' : k.art === 'boss' ? 'Boss starten' : 'Los geht’s'}
        </button>
      </div>
    </div>
  );
}
