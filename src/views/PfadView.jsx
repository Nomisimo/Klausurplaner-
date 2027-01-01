import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Star, Dumbbell, Crown, Lock, Check, X, RotateCcw } from 'lucide-react';
import * as auswahl from '../auswahl.js';
import { tagesaufgaben } from '../tagesplan.js';
import { pfadAbschnitte, naechsterKnoten, knotenRunde } from '../pfad.js';
import { pfadForm, pfadHandy } from '../pfadlinie.js';
import { PfadSzene } from '../components/PfadSzene.jsx';
import { PFAD_SZENEN } from '../bilder.js';
import { spielstand, aktuelleSerie, xpHeute } from '../gamification.js';
import { daysUntil, localDay } from '../srs.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { TruheBild } from '../components/TruheBild.jsx';
import { TruheDialog } from '../components/Truhe.jsx';
import { truheOeffnen, geoeffnet, outfitMotiv } from '../truhen.js';
import { Ring } from '../components/Fortschritt.jsx';
import { EinstufungErinnerung, KorrekturHinweis, Schwaechen, tagesrundeStarten } from './Today.jsx';
import { DuBistDran } from './Freunde.jsx';
import { WochenStreifen } from '../components/AntjeOverlay.jsx';
import { useKuerzel } from '../kuerzel.js';
import { SerieKarte } from './Profil.jsx';
import { Bar } from './ui.jsx';
import { Icon } from '../components/Icon.jsx';
import { useZurueck } from '../zurueck.js';

const FARBEN = ['#3fa7d6', '#59cd90', '#f2b632', '#e5533d', '#a77de8', '#ff8fab', '#2ec4b6', '#f79256'];
const ICON = { grundlagen: Star, praxis: Dumbbell, boss: Crown };
const TRUHE_BILD = { fertig: 'offen', offen: 'bereit', zu: 'zu' };

// Startseite im Antje-Modus: Antje mit Tagesziel, darunter der Lernpfad. Statistik liegt im Profil.
export function PfadView({ ctx }) {
  return <Pfad ctx={ctx} />;
}

function Pfad({ ctx }) {
  const { data, lernItems: items, examDay } = ctx;
  const g = spielstand(data.settings, data.days);
  const weg = useMemo(() => (typeof auswahl.lernweg === 'function' ? auswahl.lernweg(items, data) : null), [items, ctx.store.version]);
  const abschnitte = useMemo(() => pfadAbschnitte(items, data, { weg, progress: g.pathProgress }), [items, weg, ctx.store.version]);
  // Eine Linie durch alle Lernfelder: Jedes setzt dort an, wo das davor endet, und verläuft anders als die übrigen.
  const schluessel = abschnitte.map((a) => a.lf + a.knoten.length).join();
  const formen = useMemo(() => {
    const l = [];
    abschnitte.forEach((a, i) => l.push((ctx.breit ? pfadForm : pfadHandy)(a.knoten.length, l[i - 1]?.ende, i < abschnitte.length - 1, a.lf)));
    return l;
  }, [schluessel, ctx.breit]);
  const naechster = naechsterKnoten(abschnitte);
  const [wahl, setWahl] = useState(null);
  const [truhe, setTruhe] = useState(null); // { titel, eintrag, neu }
  const plan = useMemo(() => tagesaufgaben(items, data, { examDay }), [items, ctx.store.version, examDay]);
  const geuebt = !!(data.days[localDay()] || {}).n || plan.angefangen;
  const serie = aktuelleSerie(g);
  const heute = xpHeute(g);
  const tage = Math.max(0, daysUntil(examDay));
  const hinRef = useRef(null);

  // Zum aktuellen Knoten rutschen, aber nur, wenn er nicht schon zu sehen ist
  useEffect(() => {
    const el = hinRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * 1.1) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);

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
  const tagLos = () => (!plan.fertig ? plan.round.length && tagesrundeStarten(ctx, plan) : naechster && naechster.art !== 'truhe' && starten(naechster));
  useKuerzel({ Enter: tagLos }, ctx.breit && !wahl && !truhe);
  // Am PC füllt der Pfad die Breite seiner Karte: Er wird als Ganzes größer oder kleiner
  const rahmen = useRef(null);
  useLayoutEffect(() => {
    const el = rahmen.current;
    if (!el || !ctx.breit || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => el.style.setProperty('--zoom', Math.max(0.6, Math.min(1.15, el.clientWidth / 920)).toFixed(3)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ctx.breit]);
  const tagesKarte = (
      <section className="card tages-karte">
        <div className="tk-text">
          <h2>{plan.fertig ? (heute.ziel ? 'Geschafft' : 'Runde fertig') : `${plan.angefangen ? 'Noch ' : ''}${plan.round.length || plan.zurueckgestellt} ${(plan.round.length || plan.zurueckgestellt) === 1 ? 'Aufgabe' : 'Aufgaben'}`}</h2>
          <p>
            <span className={serie ? 'heiss' : ''}>
              <Icon name="flamme" className="flamme" /> {serie} {serie === 1 ? 'Tag' : 'Tage'}
            </span>
            <span><Icon name="ziel" /> noch {tage}</span>
          </p>
        </div>
        <AntjeFigur className="tk-antje" id={outfit} pose={geuebt ? 'richtig' : 'begruessung'} />
        <div className="balken" role="img" aria-label={heute.label} title={heute.label} data-rundgang={plan.fertig ? 'tagesrunde' : undefined}>
          <i style={{ width: heute.anteil * 100 + '%' }} />
        </div>
        {!plan.fertig ? (
          <button className="primary big" data-rundgang="tagesrunde" disabled={!plan.round.length} onClick={() => tagesrundeStarten(ctx, plan)}>
            {plan.zurueckgestellt && !plan.round.length ? '„Ohne Rechnen“ ist an' : <>{plan.angefangen ? 'Weiter' : 'Tagesrunde starten'}{data.settings.doppelAktiv ? <> <Icon name="funkeln" /> 2×</> : null}</>}
            {ctx.breit && plan.round.length > 0 && <kbd>↵</kbd>}
          </button>
        ) : naechster && naechster.art !== 'truhe' ? (
          <button className="primary big" onClick={() => starten(naechster)}>
            {naechster.titel}
          </button>
        ) : null}
        {ctx.breit && (
          <div className="pc-woche" data-rundgang="serie">
            <WochenStreifen ctx={ctx} g={g} />
            <p>
              <span>Tagesziel</span> <b>{heute.label}</b>
            </p>
          </div>
        )}
      </section>
  );
  const pfad = (
      <div className="pfad">
        {abschnitte.map((a, ai) => {
          const farbe = FARBEN[ai % FARBEN.length];
          const form = formen[ai];
          return (
            <section key={a.lf} className={'pfad-abschnitt' + (a.fertig ? ' fertig' : '')} style={{ '--farbe': farbe }}>
              <header className="pfad-kopf">
                <div>
                  <small>{a.label}</small>
                  <h2>{a.titel}</h2>
                </div>
                <Ring wert={a.fertig ? 1 : a.stand.ready} groesse={56} dicke={5} farbe="var(--farbe)" label={a.fertig ? 'geschafft' : undefined}>
                  {a.fertig ? <Icon name="haken" /> : <b>{Math.round(a.stand.ready * 100)} %</b>}
                </Ring>
              </header>
              <ol className="pfad-knoten" style={{ height: form.hoehe }}>
                <li className="linie" aria-hidden="true">
                  <svg width="2" height="2">
                    <path d={form.d} />
                  </svg>
                </li>
                {form.szenen.map((z, i) => (
                  <PfadSzene key={'szene' + i} motiv={(PFAD_SZENEN[a.lf] || PFAD_SZENEN.lf4)[i]} {...z} />
                ))}
                {a.knoten.map((k, i) => {
                  const Zeichen = k.zustand === 'zu' ? Lock : k.zustand === 'fertig' && k.art !== 'boss' ? Check : ICON[k.art];
                  const hier = naechster && naechster.id === k.id;
                  const p = form.punkte[i];
                  return (
                    <li key={k.id} className={'titel-' + p.titel} style={{ '--x': p.x + 'px', '--aussen': Math.abs(p.x) + 'px', top: p.y - 42 }} ref={hier ? hinRef : undefined}>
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
                          {k.art === 'truhe' ? <TruheBild zustand={TRUHE_BILD[k.zustand]} /> : <Zeichen size={k.art === 'boss' ? 30 : 26} />}
                        </span>
                        {k.auffrischen && (
                          <span className="knoten-auffrischen" title="Auffrischen">
                            <RotateCcw size={14} />
                          </span>
                        )}
                      </button>
                      <span className="knoten-titel">{k.titel}</span>
                      {hier && <AntjeFigur className="antje-am-knoten" id={outfit} pose="neutral" abwechseln={false} />}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        {!abschnitte.length && <p className="muted">Noch keine Aufgaben da. Importiere Aufgaben unter Profil → Material und Import.</p>}
      </div>

  );
  const fenster = (
    <>
      {wahl && <KnotenBlatt k={wahl} davor={abschnitte.find((a) => a.lf === wahl.lf).knoten} onStart={() => starten(wahl)} onClose={() => setWahl(null)} />}
      {truhe && <TruheDialog {...truhe} settings={data.settings} onClose={() => setTruhe(null)} />}
    </>
  );
  // Am PC: links der Pfad in seiner eigenen Karte, rechts der Tag, offene Spiele und Schwächen
  if (ctx.breit)
    return (
      <div className="pc-start pc-voll">
        <KorrekturHinweis ctx={ctx} />
        <section className="pc-pfad" ref={rahmen} aria-label="Lernpfad" tabIndex={-1}>
          {pfad}
        </section>
        <aside className="pc-spalte">
          {tagesKarte}
          <EinstufungErinnerung ctx={ctx} />
          <DuBistDran ctx={ctx} />
          <Schwaechen ctx={ctx} />
        </aside>
        {fenster}
      </div>
    );
  return (
    <div className="stack-v pfad-seite">
      <KorrekturHinweis ctx={ctx} />
      <div className="pfad-oben">
        {tagesKarte}
        <SerieKarte ctx={ctx} />
      </div>
      <EinstufungErinnerung ctx={ctx} />
      {pfad}
      {fenster}
    </div>
  );
}

function KnotenBlatt({ k, davor, onStart, onClose }) {
  useZurueck(onClose, { ebene: 1 });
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
        {k.zustand === 'fertig' && !k.auffrischen && <p className="okmsg"><Icon name="haken" /> Geschafft</p>}
        {k.auffrischen && <p className="muted"><Icon name="haken" /> Geschafft, Zeit zum Auffrischen</p>}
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
