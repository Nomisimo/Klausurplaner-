import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Star, Dumbbell, Crown, Lock, Check, Play, X, RotateCcw } from 'lucide-react';
import * as auswahl from '../auswahl.js';
import { tagesaufgaben } from '../tagesplan.js';
import { pfadAbschnitte, naechsterKnoten, knotenRunde } from '../pfad.js';
import { spielstand, aktuelleSerie, heuteXp, TAGES_XP } from '../gamification.js';
import { daysUntil, localDay } from '../srs.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { spruch } from '../antje/sprueche.js';
import { TruheBild } from '../components/TruheBild.jsx';
import { TruheDialog } from '../components/Truhe.jsx';
import { truheOeffnen, geoeffnet, outfitMotiv } from '../truhen.js';
import { TageszielRing, LevelRing, Ring } from '../components/Fortschritt.jsx';
import { EinstufungErinnerung, KorrekturHinweis, tagesrundeStarten } from './Today.jsx';
import { SerieKarte } from './Profil.jsx';
import { Bar } from './ui.jsx';

const FARBEN = ['#3fa7d6', '#59cd90', '#f2b632', '#e5533d', '#a77de8', '#ff8fab', '#2ec4b6', '#f79256'];
const ICON = { grundlagen: Star, praxis: Dumbbell, boss: Crown };
const TRUHE_BILD = { fertig: 'offen', offen: 'bereit', zu: 'zu' };
const VERSATZ = [0, 56, 84, 56, 0, -56, -84, -56]; // Schlangenlinie

// Startseite im Antje-Modus: Antje mit Tagesziel, darunter der Lernpfad. Statistik liegt im Profil.
// Am PC schwingt der Pfad in weiten Kurven über die Breite, alle Knoten in festem Abstand auf einer gezeichneten Linie.
const BREIT = { zeile: 104, oben: 60, weite: 330 };
const breitX = (i) => Math.round(Math.sin((i * Math.PI) / 4) * BREIT.weite);
function PfadLinie({ anzahl }) {
  const p = Array.from({ length: anzahl }, (_, i) => [breitX(i), BREIT.oben + i * BREIT.zeile]);
  const d = p.slice(1).map(([x, y], i) => {
    const [x0, y0] = p[i];
    const [vx] = p[i - 1] || p[i];
    const [nx] = p[i + 2] || [x];
    const h = BREIT.zeile / 3;
    return `C ${x0 + (x - vx) / 6} ${y0 + h} ${x - (nx - x0) / 6} ${y - h} ${x} ${y}`;
  });
  const b = BREIT.weite + 20;
  return (
    <svg className="pfad-linie" viewBox={`${-b} 0 ${2 * b} ${BREIT.oben + anzahl * BREIT.zeile}`} width={2 * b} height={BREIT.oben + anzahl * BREIT.zeile} aria-hidden="true">
      <path d={`M ${p[0][0]} ${p[0][1]} ${d.join(' ')}`} />
    </svg>
  );
}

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
  const [truhe, setTruhe] = useState(null); // { titel, eintrag, neu }
  const plan = useMemo(() => tagesaufgaben(items, data, { examDay }), [items, ctx.store.version, examDay]);
  const geuebt = !!(data.days[localDay()] || {}).n || plan.angefangen;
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
    if (!geuebt) return spruch('pause');
    if (serie > 1) return spruch('streak', { n: serie });
    return spruch('start', { name: ctx.store.konto ? ctx.store.konto.name : '', thema: naechster ? naechster.titel : '' });
  }, [geuebt, serie]);

  function starten(k) {
    if (k.art === 'truhe') {
      const { label } = abschnitte.find((a) => a.lf === k.lf);
      const alt = geoeffnet(ctx.store.data.settings, k.id);
      const auf = alt ? null : truheOeffnen(k, ctx.store.data.settings, ctx.store.data.days);
      setWahl(null);
      if (auf) ctx.store.putSettings(auf.patch);
      if (alt || auf) setTruhe({ groesse: 'gross', titel: `Truhe ${label}`, eintrag: alt || auf.eintrag, neu: !alt });
      return;
    }
    const titel = k.art === 'boss' ? `Boss-Level ${k.lf.toUpperCase()}` : k.art === 'praxis' ? `Praxis-Check ${k.lf.toUpperCase()}` : k.titel;
    ctx.startSession(titel, knotenRunde(k, data), undefined, { knoten: k.id, art: k.art });
  }

  const outfit = outfitMotiv(data.settings);
  return (
    <div className="stack-v pfad-seite">
      <KorrekturHinweis ctx={ctx} />
      <div className="pfad-oben">
      <div className="antje-kopf-karte">
        <AntjeFigur className="antje-kopf-bild" id={outfit} pose={geuebt ? 'richtig' : 'pause'} sprechen={1600} />
        <div className="antje-kopf-text">
          <p className="antje-blase gross">{gruss}</p>
          <div className="tagesziel-balken" title={plan.fertig ? undefined : 'XP für die Serie'} data-rundgang={plan.fertig ? 'tagesrunde' : undefined}>
            <div className="balken">
              <i style={{ width: (plan.fertig ? 100 : Math.min(100, (heuteXp(g) / TAGES_XP) * 100)) + '%' }} />
            </div>
            <small>
              {plan.fertig ? 'Tagesziel geschafft 🔥' : heuteXp(g) >= TAGES_XP ? 'Serie gesichert 🔥' : `${heuteXp(g)}/${TAGES_XP} XP`} · 🎯 {tage} Tage
            </small>
          </div>
        </div>
        <div className="antje-kopf-ringe">
          {!plan.fertig && <TageszielRing erledigt={plan.erledigt} ziel={plan.gesamt} groesse={96} />}
          <LevelRing xp={g.xp} groesse={72} />
        </div>
        <div className="antje-kopf-aktionen">
          {!plan.fertig && (
            <button className="primary big" data-rundgang="tagesrunde" disabled={!plan.round.length} onClick={() => tagesrundeStarten(ctx, plan)}>
              <Play size={18} /> {plan.zurueckgestellt && !plan.round.length ? `Noch ${plan.zurueckgestellt} Rechenaufgaben, „Unterwegs“ ist an` : `${plan.angefangen ? 'Noch' : 'Tagesrunde'} ${plan.angefangen ? `${plan.round.length} Tagesaufgabe${plan.round.length === 1 ? '' : 'n'}` : `(${plan.round.length})`}${data.settings.doppelAktiv ? ' ✨ 2×' : ''}`}
            </button>
          )}
          {naechster && naechster.art !== 'truhe' && (
            <button className="big weiter-btn" onClick={() => starten(naechster)}>
              Weiter: {naechster.titel}
            </button>
          )}
        </div>
      </div>
      <SerieKarte ctx={ctx} />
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
                {ctx.breit && a.knoten.length > 0 && (
                  <li className="linie" aria-hidden="true">
                    <PfadLinie anzahl={a.knoten.length} />
                  </li>
                )}
                {a.knoten.map((k, i) => {
                  const Icon = k.zustand === 'zu' ? Lock : k.zustand === 'fertig' && k.art !== 'boss' ? Check : ICON[k.art];
                  const hier = naechster && naechster.id === k.id;
                  const x = ctx.breit ? breitX(i) : VERSATZ[i % VERSATZ.length];
                  return (
                    <li key={k.id} className={ctx.breit && x > 0 ? 'rechts' : undefined} style={{ '--x': x + 'px' }} ref={hier ? hinRef : undefined}>
                      <button
                        className={`knoten art-${k.art} z-${k.zustand}`}
                        aria-label={`${k.titel}, ${{ fertig: 'geschafft', offen: 'als Nächstes dran', gesperrt: 'noch nicht dran, trotzdem startbar', zu: 'öffnet sich, wenn alles davor geschafft ist' }[k.zustand]}`}
                        onClick={() => (k.art === 'truhe' && (k.fertig || k.zustand === 'offen') ? starten(k) : setWahl(k))}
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
                          {k.art === 'truhe' ? <TruheBild zustand={TRUHE_BILD[k.zustand]} /> : <Icon size={k.art === 'boss' ? 30 : 26} />}
                        </span>
                        {k.auffrischen && (
                          <span className="knoten-auffrischen" title="Auffrischen">
                            <RotateCcw size={14} />
                          </span>
                        )}
                      </button>
                      <span className="knoten-titel">{k.titel}</span>
                      {hier && <AntjeFigur className={'antje-am-knoten' + ((ctx.breit ? x <= 0 : x > 0) ? ' links' : '')} id={outfit} pose="neutral" abwechseln={false} />}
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

      {wahl && <KnotenBlatt k={wahl} davor={abschnitte.find((a) => a.lf === wahl.lf).knoten} onStart={() => starten(wahl)} onClose={() => setWahl(null)} />}
      {truhe && <TruheDialog {...truhe} settings={data.settings} onClose={() => setTruhe(null)} />}
    </div>
  );
}

function KnotenBlatt({ k, davor, onStart, onClose }) {
  const fehlt = k.art === 'truhe' ? davor.slice(0, davor.findIndex((x) => x.id === k.id)).filter((x) => !x.fertig) : [];
  const text = {
    grundlagen: `${k.stand.seen}/${k.stand.total} Aufgaben gesehen`,
    praxis: 'Geschafft ab 60 % richtig',
    boss: '12 Aufgaben, bestanden ab 70 % richtig',
  }[k.art];
  return (
    <div className="knoten-blatt-bg" onClick={onClose}>
      <div className="knoten-blatt" role="dialog" aria-label={k.titel} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn zu" aria-label="Schließen" onClick={onClose}>
          <X size={20} />
        </button>
        {k.art === 'truhe' && <TruheBild zustand={TRUHE_BILD[k.zustand]} className="im-blatt" />}
        <h2>{k.titel}</h2>
        {text && <p className="muted">{text}</p>}
        {fehlt.length > 0 && (
          <ul className="truhe-fehlt">
            {fehlt.map((x) => (
              <li key={x.id}>
                {x.titel} <small className="muted">{Math.round(x.fortschritt * 100)} %</small>
              </li>
            ))}
          </ul>
        )}
        {k.zustand === 'fertig' && !k.auffrischen && <p className="okmsg">✓ Geschafft</p>}
        {k.auffrischen && <p className="muted">✓ Geschafft, Zeit zum Auffrischen</p>}
        {k.zustand !== 'fertig' && k.art !== 'truhe' && (
          <Bar value={k.fortschritt} />
        )}
        {k.art !== 'truhe' && (
          <button className="primary big" autoFocus onClick={onStart}>
            {k.art === 'boss' ? 'Boss starten' : 'Los geht’s'}
          </button>
        )}
      </div>
    </div>
  );
}
