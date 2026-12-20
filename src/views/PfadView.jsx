import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Star, Dumbbell, Gift, Crown, Lock, Check, Play, LayoutDashboard, Route, X } from 'lucide-react';
import * as auswahl from '../auswahl.js';
import { planeRunde } from '../auswahl.js';
import { pfadAbschnitte, naechsterKnoten, knotenRunde } from '../pfad.js';
import { spielstand, aktuelleSerie, heuteXp, TAGES_XP } from '../gamification.js';
import { daysUntil, localDay } from '../srs.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { spruch } from '../antje/sprueche.js';
import { AntjeOverlay } from '../components/AntjeOverlay.jsx';
import { TageszielRing, LevelRing, Ring } from '../components/Fortschritt.jsx';
import { Today, EinstufungErinnerung } from './Today.jsx';

const FARBEN = ['#3fa7d6', '#59cd90', '#f2b632', '#e5533d', '#a77de8', '#ff8fab', '#2ec4b6', '#f79256'];
const ICON = { grundlagen: Star, praxis: Dumbbell, truhe: Gift, boss: Crown };
const VERSATZ = [0, 56, 84, 56, 0, -56, -84, -56]; // Schlangenlinie

// Startseite im Antje-Modus: Antje statt rotem Kopf, darunter der Lernpfad.
export function PfadView({ ctx }) {
  const [ansicht, setAnsicht] = useState('pfad');
  if (ansicht === 'uebersicht')
    return (
      <div className="stack-v">
        <AnsichtWahl ansicht={ansicht} setAnsicht={setAnsicht} />
        <Today ctx={ctx} />
      </div>
    );
  return <Pfad ctx={ctx} ansicht={ansicht} setAnsicht={setAnsicht} />;
}

function AnsichtWahl({ ansicht, setAnsicht }) {
  return (
    <div className="ansicht-wahl" role="tablist">
      <button role="tab" aria-selected={ansicht === 'pfad'} className={ansicht === 'pfad' ? 'on' : ''} onClick={() => setAnsicht('pfad')}>
        <Route size={16} /> Pfad
      </button>
      <button role="tab" aria-selected={ansicht === 'uebersicht'} className={ansicht === 'uebersicht' ? 'on' : ''} onClick={() => setAnsicht('uebersicht')}>
        <LayoutDashboard size={16} /> Übersicht
      </button>
    </div>
  );
}

function Pfad({ ctx, ansicht, setAnsicht }) {
  const { data, items, examDay } = ctx;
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

  useEffect(() => {
    if (hinRef.current) hinRef.current.scrollIntoView({ block: 'center' });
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
      <AnsichtWahl ansicht={ansicht} setAnsicht={setAnsicht} />
      <div className="antje-kopf-karte">
        <AntjeFigur className="antje-kopf-bild" pose={heute.n ? 'richtig' : 'pause'} sprechen={1600} />
        <div className="antje-kopf-text">
          <p className="antje-blase gross">{gruss}</p>
          <div className="antje-werte">
            <span className="serie-chip" title="Lerntage am Stück">
              🔥 <b>{serie}</b> {serie === 1 ? 'Tag' : 'Tage'}
            </span>
            <span title="Punkte heute">
              ⭐ <b>{heuteXp(g)}</b>/{TAGES_XP} XP heute
            </span>
            <span title="Tage bis zur Prüfung">
              🎯 <b>{tage}</b> Tage bis zur Prüfung
            </span>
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
          {naechster && (
            <button className="big" onClick={() => starten(naechster)}>
              Weiter auf dem Pfad: {naechster.titel}
            </button>
          )}
        </div>
      </div>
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
                        <Ring wert={k.art === 'truhe' ? (k.fertig ? 1 : 0) : k.stand.ready} groesse={84} dicke={6} farbe="var(--farbe)" spur="transparent" label={k.titel} />
                        <span className="knoten-kreis">
                          <Icon size={k.art === 'boss' ? 30 : 26} />
                        </span>
                      </button>
                      <span className="knoten-titel">{k.titel}</span>
                      {hier && <AntjeFigur className="antje-am-knoten" pose="neutral" abwechseln={false} />}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        {!abschnitte.length && <p className="muted">Noch keine Aufgaben da. Importiere Aufgaben unter Material.</p>}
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
        {k.zustand === 'fertig' && <p className="okmsg">Geschafft. Wiederholen schadet nie.</p>}
        <button className="primary big" autoFocus disabled={k.art === 'truhe' && k.zustand !== 'offen'} onClick={onStart}>
          {k.art === 'truhe' ? 'Truhe öffnen' : k.art === 'boss' ? 'Boss starten' : 'Los geht’s'}
        </button>
      </div>
    </div>
  );
}
