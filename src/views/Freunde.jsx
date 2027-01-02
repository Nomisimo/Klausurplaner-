import React, { useEffect, useRef, useState } from 'react';
import { Swords, Trophy, Flag, HelpCircle, TrendingUp, SpellCheck2, Radio, MessageCircleOff, Dices, Hexagon, UserPlus, Check, X, Search, ChevronDown, ChevronLeft, Play, Users } from 'lucide-react';
import { api } from '../server-api.js';
import { Card, KopfAktion, useAsync, Status } from './ui.jsx';
import { Segmente } from '../App.jsx';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { ProfilBild } from '../components/ProfilBild.jsx';
import { TruheDialog } from '../components/Truhe.jsx';
import { outfitVon } from '../data/sammelkarten.js';
import { BERUF, berufById, fieldById, fieldLabel } from '../data/curriculum.js';
import { SPIELE, spielVon, restzeit, turnierPreis, SERVER_ALT_SPIELE } from '../spiele.js';
import { Icon } from '../components/Icon.jsx';
import { useZurueck } from '../zurueck.js';
import { auffrischen } from '../auffrischen.js';

export const SPIEL_ICON = { blitzduell: Swords, ko: Trophy, rennen: Flag, stimmt: HelpCircle, leiter: TrendingUp, fachwort: SpellCheck2, live: Radio, tabu: MessageCircleOff, brett: Dices, waben: Hexagon };
export const FREUNDE_SEITEN = ['spiele', 'freunde', 'scoreboard'];
const SEITEN = [
  { id: 'spiele', label: 'Spiele' },
  { id: 'freunde', label: 'Freunde' },
  { id: 'scoreboard', label: 'Bestenliste' },
];
export const lfName = (lf) => (fieldById[lf] ? `${fieldLabel(fieldById[lf])} ${fieldById[lf].title}` : lf);

// Kann dieser Server Freunde und Spiele? Ohne Konto oder mit altem Server bleibt alles ausgeblendet.
export const spieleDa = (store) => store.mode === 'server' && store.spiele !== undefined;

// Daten vom Server, die sich durch andere ändern: beim Öffnen laden und dann von selbst auffrischen.
// Spiele, Einladungen und Freundschaftsanfragen kommen schnell, der Rest gemächlicher.
// Nur der Abschnitt mit diesen Daten zeichnet sich neu, daten bleibt dasselbe Objekt, solange sich nichts geändert hat.
const TAKT = { spiele: 5000, freunde: 5000 };
function useDaten(pfad) {
  const [daten, setDaten] = useState(null);
  const [fehler, setFehler] = useState('');
  const [, setRunde] = useState(0); // Restzeiten laufen auch ohne neue Daten weiter
  const nr = useRef(0);
  const da = useRef(false);
  const setze = (d) => {
    nr.current++; // ein Abruf von vorher ist jetzt veraltet
    da.current = true;
    setDaten((alt) => (JSON.stringify(alt) === JSON.stringify(d) ? alt : d));
    setRunde((n) => n + 1);
    setFehler('');
  };
  const laden = () => {
    const n = ++nr.current;
    return api('GET', '/api/lernen/' + pfad).then(
      (d) => n === nr.current && setze(d),
      // Ein kurzer Aussetzer beim Auffrischen lässt den letzten Stand stehen
      (e) => n === nr.current && !da.current && setFehler(e.status === 404 ? SERVER_ALT_SPIELE : e.message),
    );
  };
  useEffect(() => {
    da.current = false;
    setDaten(null);
    const stopp = auffrischen(laden, TAKT[pfad] || 20000);
    return () => {
      stopp();
      nr.current++;
    };
  }, [pfad]);
  return { daten, setDaten: setze, fehler, laden };
}
// Hat sich bei den Spielen oder Anfragen etwas getan, stimmt auch der Punkt am Tab gleich
function usePunkt(store, daten) {
  useEffect(() => {
    if (daten) store.sync();
  }, [daten]);
}

const Laden = ({ d }) => (d.fehler ? <p className="error">{d.fehler}</p> : <p className="muted">Lädt …</p>);

export function FreundeSeite({ ctx, seite }) {
  if (ctx.store.mode !== 'server')
    return (
      <div className="stack-v">
        <h1 className="page">Freunde und Spiele</h1>
        <p className="muted">Dafür brauchst du ein Konto auf einem Planer-Server.</p>
      </div>
    );
  const Seite = { spiele: SpieleSeite, freunde: FreundeListe, scoreboard: Scoreboard }[seite];
  return (
    <div className="stack-v freunde-seite">
      {ctx.breit ? (
        // Am PC stehen Spiele, Freunde und Bestenliste auf einer Seite, die übrigen Seiten zeigen alles dazu
        seite === 'spiele' ? (
          <KopfAktion>
            <button onClick={() => ctx.go('freunde')}>
              <UserPlus size={16} /> Freunde verwalten
            </button>
          </KopfAktion>
        ) : (
          <button className="link back" onClick={() => ctx.go('spiele')}>
            <ChevronLeft size={18} /> Übersicht
          </button>
        )
      ) : (
        <Segmente className="freunde-segmente" werte={SEITEN} aktiv={seite} onWahl={(t) => ctx.go(t)} />
      )}
      <Seite ctx={ctx} />
    </div>
  );
}

// ---------- Spiele ----------
const oeffne = (ctx, s) => ctx.startSpiel({ art: s.art === 'brett' ? 'brett' : 'spiel', id: s.id });
// Brettspiel auch öffnen, wenn andere dran sind oder es vorbei ist: So sieht man ihre Züge
const Ansehen = ({ ctx, s }) =>
  s.art === 'brett' && s.stand !== 'abgelaufen' ? (
    <button className="small" aria-label={`${s.name} ansehen`} onClick={() => oeffne(ctx, s)}>
      Ansehen
    </button>
  ) : null;
function SpieleSeite({ ctx }) {
  const ch = useDaten('challenge');
  const sp = useDaten('spiele');
  const [neu, setNeu] = useState(null);
  const [truhe, setTruhe] = useState(null);
  const a = useAsync();
  const { store } = ctx;
  usePunkt(store, sp.daten);

  // Gewonnene K.-o.-Runde: Preis einmal abholen
  useEffect(() => {
    if (!sp.daten || truhe) return;
    const t = sp.daten.turniere.find((x) => x.gewonnen && turnierPreis(store.data.settings, store.data.days, x.id));
    if (!t) return;
    const p = turnierPreis(store.data.settings, store.data.days, t.id);
    store.putSettings(p.patch);
    if (store.data.settings.antje) setTruhe({ groesse: 'mittel', titel: 'K.-o.-Runde gewonnen!', eintrag: p.eintrag, neu: true });
  }, [sp.daten]);

  const tun = (pfad) =>
    a.run(async () => {
      await api('POST', '/api/lernen/' + pfad, {});
      await sp.laden();
      store.sync();
    });
  const d = sp.daten;
  const liste = d ? d.spiele : [];
  const dran = liste.filter((s) => s.dran);
  const offen = liste.filter((s) => !s.dran && s.stand === 'laeuft');
  const vorbei = liste.filter((s) => s.stand !== 'laeuft').slice(0, 8);
  const turniere = d ? d.turniere : [];
  const aktiv = turniere.filter((t) => t.stand !== 'fertig');
  const challenge = (
    <>
      {ch.daten ? <ChallengeKarte ctx={ctx} c={ch.daten} /> : <Laden d={ch} />}
    </>
  );
  const amZug = (
    <>
      {(dran.length > 0 || aktiv.length > 0) && (
        <Card>
          <h2>{dran.length ? 'Du bist dran' : 'K.-o.-Runden'}</h2>
          <ul className="plain spiel-liste">
            {dran.map((s) => (
              <SpielZeile key={s.id} s={s}>
                {!s.vonMir && !s.turnier && !s.spieler.find((p) => p.ich).gespielt && (
                  <button className="small" aria-label={`${s.name} ablehnen`} disabled={a.busy} onClick={() => tun(`spiele/${s.id}/ablehnen`)}>
                    <X size={16} />
                  </button>
                )}
                <button className="small primary" onClick={() => oeffne(ctx, s)}>
                  <Play size={16} /> Los
                </button>
              </SpielZeile>
            ))}
          </ul>
          {aktiv.map((t) => (
            <Turnier key={t.id} t={t} tun={tun} busy={a.busy} />
          ))}
        </Card>
      )}
    </>
  );
  const neues = (
    <>
      <section>
        <div className="spiel-raster">
          {SPIELE.map((s) => {
            const Icon = SPIEL_ICON[s.id];
            return (
              <button key={s.id} className="spiel-kachel" style={{ '--spiel': s.farbe }} onClick={() => (s.max ? setNeu(s) : ctx.startSpiel({ art: s.id }))}>
                <span className="spiel-symbol">
                  <Icon size={24} />
                </span>
                <b>{s.name}</b>
                <small className="personen" aria-label={s.personen + ' Personen'}>
                  <Users size={13} /> {s.personen}
                </small>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
  const wartet = (
    <>
      {offen.length > 0 && (
        <Card>
          <h2>Wartet auf andere</h2>
          <ul className="plain spiel-liste">
            {offen.map((s) => (
              <SpielZeile key={s.id} s={s}>
                <Ansehen ctx={ctx} s={s} />
              </SpielZeile>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
  const zuletzt = (
    <>
      {(vorbei.length > 0 || turniere.some((t) => t.stand === 'fertig')) && (
        <Card>
          <h2>Zuletzt</h2>
          <ul className="plain spiel-liste">
            {vorbei.map((s) => (
              <SpielZeile key={s.id} s={s}>
                <Ansehen ctx={ctx} s={s} />
              </SpielZeile>
            ))}
          </ul>
          {turniere
            .filter((t) => t.stand === 'fertig' && !t.abgesagt)
            .slice(0, 3)
            .map((t) => (
              <Turnier key={t.id} t={t} tun={tun} busy={a.busy} />
            ))}
        </Card>
      )}
    </>
  );
  return (
    <>
      {ctx.breit ? (
        <div className="pc-freunde">
          <div className="stack-v">
            <Status a={a} />
            {amZug}
            {challenge}
            {neues}
            {wartet}
            {zuletzt}
          </div>
          <div className="stack-v">
            <FreundeKurz ctx={ctx} onDuell={(id) => setNeu({ ...spielVon('blitzduell'), mit: id })} />
            <BesteKurz ctx={ctx} />
          </div>
        </div>
      ) : (
        <>
          {challenge}
          <Status a={a} />
          {amZug}
          {neues}
          {wartet}
          {zuletzt}
        </>
      )}
      {sp.fehler && !ch.fehler && <p className="error">{sp.fehler}</p>}
      {neu && (
        <NeuesSpiel
          ctx={ctx}
          spiel={neu}
          mit={neu.mit}
          onClose={() => setNeu(null)}
          onFertig={(s) => {
            setNeu(null);
            sp.laden();
            store.sync();
            if (s && s.dran) oeffne(ctx, s);
          }}
        />
      )}
      {truhe && <TruheDialog {...truhe} onClose={() => setTruhe(null)} />}
    </>
  );
}

// Freunde am PC: alle auf einen Blick, offene Anfragen gleich dabei
function FreundeKurz({ ctx, onDuell }) {
  const f = useDaten('freunde');
  usePunkt(ctx.store, f.daten);
  const a = useAsync();
  const annehmen = (id) =>
    a.run(async () => {
      f.setDaten(await api('POST', `/api/lernen/freunde/anfragen/${id}`, { annehmen: true }));
      ctx.store.sync();
    });
  return (
    <section className="pc-karte">
      <h3>Deine Freunde</h3>
      {!f.daten && <Laden d={f} />}
      <Status a={a} />
      {f.daten && (
        <ul className="pc-liste">
          {f.daten.anfragen.rein.map((x) => (
            <li key={x.id}>
              <span className="grow">
                <b>{x.name}</b>
                <small className="muted">möchte dein Freund sein</small>
              </span>
              <button className="small primary" disabled={a.busy} onClick={() => annehmen(x.id)}>
                Annehmen
              </button>
            </li>
          ))}
          {f.daten.freunde.map((x) => (
            <li key={x.id}>
              <button className="person-knopf grow" onClick={() => ctx.go('person/' + x.id)}>
                <FreundBild p={x} groesse={32} />
                <b>{x.name}</b>
              </button>
              <span className={'pc-serie' + (x.serie ? ' heiss' : '')} title={`${x.serie} Tage am Stück`}>
                <Icon name="flamme" /> {x.serie}
              </span>
              <button className="small" aria-label={`${x.name} zum Blitzduell fordern`} onClick={() => onDuell(x.id)}>
                Duell
              </button>
            </li>
          ))}
        </ul>
      )}
      {f.daten && !f.daten.freunde.length && (
        <button onClick={() => ctx.go('freunde')}>
          <UserPlus size={16} /> Freunde finden
        </button>
      )}
    </section>
  );
}

// Die ersten Plätze der Woche am PC, dazu der eigene
function BesteKurz({ ctx }) {
  const s = useDaten('freunde/scoreboard?art=freunde');
  const liste = s.daten ? [...s.daten.liste].sort((x, y) => y.woche - x.woche).map((x, i) => ({ ...x, platz: i + 1 })) : [];
  if (liste.length < 2) return null;
  return (
    <section className="pc-karte pc-beste">
      <div className="pc-zeile">
        <h3>Bestenliste der Woche</h3>
        <button className="link" onClick={() => ctx.go('scoreboard')}>
          Alle
        </button>
      </div>
      <Rangliste liste={liste.filter((x) => x.platz <= 6 || x.ich)} wert={WERTE[0].text} bilder onPerson={(x) => ctx.go(x.ich ? 'profil' : 'person/' + x.id)} />
    </section>
  );
}

// Startseite am PC: Spiele, bei denen du am Zug bist. Ohne Server oder ohne offene Spiele bleibt sie weg.
export function DuBistDran({ ctx }) {
  return spieleDa(ctx.store) ? <Dran ctx={ctx} /> : null;
}
function Dran({ ctx }) {
  const sp = useDaten('spiele');
  const ch = useDaten('challenge');
  usePunkt(ctx.store, sp.daten);
  const dran = sp.daten ? sp.daten.spiele.filter((s) => s.dran) : [];
  const challenge = ch.daten && !ch.daten.ich && ch.daten.fragen.length > 0;
  if (!dran.length && !challenge) return null;
  const zeile = (key, titel, info, los) => (
    <li key={key}>
      <span className="grow">
        <b>{titel}</b>
        <small className="muted">{info}</small>
      </span>
      <button className="small" aria-label={`${titel} spielen`} onClick={los}>
        Los
      </button>
    </li>
  );
  return (
    <section className="pc-karte">
      <h3>Du bist dran</h3>
      <ul className="pc-liste">
        {dran.slice(0, 4).map((s) => zeile(s.id, s.name, 'gegen ' + s.spieler.filter((p) => !p.ich).map((p) => p.name).join(', '), () => oeffne(ctx, s)))}
        {challenge && zeile('challenge', 'Tages-Challenge', 'heute für alle', () => ctx.startSpiel({ art: 'challenge' }))}
      </ul>
    </section>
  );
}

function ChallengeKarte({ ctx, c }) {
  const freunde = (n) => (n ? `${n} ${n === 1 ? 'Freund' : 'Freunde'} fertig` : '');
  return (
    <Card className="challenge-karte">
      <div className="challenge-held">
        <div>
          <small>Heute</small>
          <b>Tages-Challenge</b>
          <small className="muted">{c.ich ? `${c.ich.punkte} von ${c.fragen.length} richtig in ${c.ich.sek} s` : freunde(c.freundeFertig)}</small>
        </div>
        {!c.ich && (
          <button className="weiss" disabled={!c.fragen.length} onClick={() => ctx.startSpiel({ art: 'challenge' })}>
            Los
          </button>
        )}
        {ctx.data.settings.antje ? <AntjeFigur id="antje_011_goldener_pokal" pose="jubel" abwechseln={false} /> : <Trophy className="held-symbol" size={92} strokeWidth={1.4} aria-hidden="true" />}
      </div>
      {c.ich && c.liste.length > 1 && <Rangliste liste={c.liste} wert={(x) => `${x.punkte}/${c.fragen.length} · ${x.sek} s`} />}
      <div className="challenge-zeile">
        <div>
          <b>Wort des Tages</b>
          <small className="muted">{c.wort.ich ? (c.wort.ich.geschafft ? `Geschafft im ${c.wort.ich.versuche}. Versuch` : 'Nicht geschafft') : freunde(c.wort.freundeFertig)}</small>
        </div>
        {!c.wort.ich && (
          <button className="weiss" onClick={() => ctx.startSpiel({ art: 'wort', tag: c.tag })}>
            Los
          </button>
        )}
      </div>
      {c.wort.ich && c.wort.liste.length > 1 && <Rangliste liste={c.wort.liste} wert={(x) => (x.geschafft ? `${x.versuche}. Versuch` : 'nicht geschafft')} />}
    </Card>
  );
}

// Rundes Bild links vom Namen: selbst gestaltete Antje, sonst Antje im Outfit der Person
export function FreundBild({ p, groesse = 36 }) {
  const o = p.outfit && outfitVon(p.outfit);
  if (p.avatar || !o) return <ProfilBild avatar={p.avatar} groesse={groesse} />;
  return <AntjeFigur className="freund-figur" style={{ width: groesse, height: groesse }} id={o.motiv} pose="begruessung" abwechseln={false} />;
}

// onPerson: Tippen öffnet das Profil. Fremde im Scoreboard für alle kommen ohne id und bleiben reiner Text.
export function Rangliste({ liste, wert, bilder, onPerson }) {
  return (
    <ol className="rangliste">
      {liste.map((x, i) => (
        <li key={i} className={x.ich ? 'ich' : ''}>
          <span className={'platz p' + (x.platz || i + 1)}>{x.platz || i + 1}</span>
          {onPerson && x.id ? (
            <button className="person-knopf" onClick={() => onPerson(x)}>
              <FreundBild p={x} />
              <b>{x.ich ? 'Du' : x.name}</b>
            </button>
          ) : (
            <>
              {bilder && <FreundBild p={x} />}
              <b className="grow">{x.ich ? 'Du' : x.name}</b>
            </>
          )}
          <span>{wert(x)}</span>
        </li>
      ))}
    </ol>
  );
}

const ergebnisText = (s) => {
  if (s.stand === 'abgelaufen') return 'abgelaufen';
  const ich = s.spieler.find((p) => p.ich);
  if (s.stand === 'fertig') return ich.sieger ? 'gewonnen' : s.spieler.some((p) => p.sieger) ? 'verloren' : 'unentschieden';
  return '';
};
function SpielZeile({ s, children }) {
  const Icon = SPIEL_ICON[s.art] || Swords;
  const andere = s.spieler.filter((p) => !p.ich);
  const ich = s.spieler.find((p) => p.ich);
  const erg = ergebnisText(s);
  const stand =
    s.art === 'blitzduell' && s.runden.length
      ? `${ich.ergebnis.punkte}:${andere[0].ergebnis.punkte}`
      : s.art === 'brett'
        ? `Feld ${ich.ergebnis.punkte}`
        : ich.ergebnis && s.art !== 'blitzduell'
          ? s.art === 'fachwort'
            ? ich.ergebnis.geschafft
              ? `${ich.ergebnis.versuche}. Versuch`
              : 'nicht geschafft'
            : `${ich.ergebnis.punkte} ${ich.ergebnis.punkte === 1 ? 'Punkt' : 'Punkte'}`
          : '';
  return (
    <li>
      <Icon size={20} />
      <div className="grow">
        <b>{s.name}</b>
        <small className="muted">
          {[`gegen ${andere.map((p) => p.name).join(', ')}`, stand, s.stand === 'laeuft' ? restzeit(s.bis) : ''].filter(Boolean).join(' · ')}
        </small>
      </div>
      {erg && <span className={'chip erg-' + erg}>{erg}</span>}
      {children}
    </li>
  );
}

const RUNDE = (n, i) => (n - i === 1 ? 'Finale' : n - i === 2 ? 'Halbfinale' : 'Viertelfinale');
function Turnier({ t, tun, busy }) {
  const runden = t.baum.length ? Math.ceil(Math.log2(t.baum[0].length)) + 1 : 0;
  return (
    <div className="turnier">
      <div className="turnier-kopf">
        <Trophy size={18} />
        <b className="grow">K.-o.-Runde von {t.vonMir ? 'dir' : t.von}</b>
        <small className="muted">{t.stand === 'anmeldung' ? restzeit(t.bis) : t.stand === 'fertig' ? (t.gewonnen ? 'Du hast gewonnen!' : t.sieger ? `${t.sieger} hat gewonnen` : 'ohne Sieger') : ''}</small>
      </div>
      {t.stand === 'anmeldung' && (
        <>
          <p className="muted small-text">
            {t.eingeladen.map((p) => `${p.ich ? 'Du' : p.name} ${{ dabei: 'dabei', nein: 'nicht dabei', offen: 'noch offen' }[p.status]}`).join(', ')}. Es geht los, sobald alle geantwortet haben.
          </p>
          <div className="actions">
            {t.ich === 'offen' && (
              <>
                <button className="small primary" disabled={busy} onClick={() => tun(`turniere/${t.id}/annehmen`)}>
                  <Check size={16} /> Mitmachen
                </button>
                <button className="small" disabled={busy} onClick={() => tun(`turniere/${t.id}/ablehnen`)}>
                  Nein danke
                </button>
              </>
            )}
            {t.vonMir && (
              <>
                <button className="small primary" disabled={busy || t.eingeladen.filter((p) => p.status === 'dabei').length < 2} onClick={() => tun(`turniere/${t.id}/starten`)}>
                  Jetzt starten
                </button>
                <button className="small" disabled={busy} onClick={() => tun(`turniere/${t.id}/ablehnen`)}>
                  Absagen
                </button>
              </>
            )}
          </div>
        </>
      )}
      {t.baum.map((r, i) => (
        <div key={i} className="turnier-runde">
          <small className="muted">{RUNDE(runden, i)}</small>
          {r
            .filter((m) => m.a || m.b)
            .map((m, j) => (
              <div key={j} className="paarung">
                {[m.a, m.b].map((s, x) => (
                  <span key={x} className={(s && s.sieger ? 'sieger' : '') + (s && s.ich ? ' ich' : '')}>
                    {s ? (s.ich ? 'Du' : s.name) : 'Freilos'}
                    {s && s.punkte !== undefined && <b>{s.punkte}</b>}
                  </span>
                ))}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

// Freunde auswählen und losspielen
function NeuesSpiel({ ctx, spiel, mit, onClose, onFertig }) {
  useZurueck(onClose, { ebene: 1 });
  const f = useDaten('freunde');
  const [wahl, setWahl] = useState(mit ? [mit] : []);
  const a = useAsync();
  const eins = spiel.max === 1;
  const brett = spiel.id === 'brett';
  const wabe = spiel.id === 'waben';
  // Ältere Server kennen das Spiel noch nicht: Dann geht es nur an einem Handy oder allein
  const zuAlt = (brett || wabe) && !!f.daten && !f.daten[spiel.id];
  // Zwischen Berufen spielen geht ab Server 0.19.0 (gemischt), davor nur im selben Beruf
  const fremd = (x) => x.beruf !== f.daten.ich.beruf;
  const freunde = f.daten && !zuAlt ? f.daten.freunde.filter((x) => f.daten.gemischt || !fremd(x)) : [];
  const andere = f.daten && !zuAlt ? f.daten.freunde.filter((x) => !freunde.includes(x)) : [];
  const umschalten = (id) => setWahl((w) => (eins ? [id] : w.includes(id) ? w.filter((x) => x !== id) : w.length < spiel.max ? [...w, id] : w));
  const los = () =>
    a.run(async () => {
      const s = spiel.id === 'ko' ? await api('POST', '/api/lernen/turniere', { gegner: wahl }) : await api('POST', '/api/lernen/spiele', { art: spiel.id, gegner: wahl });
      onFertig(spiel.id === 'ko' ? null : s);
    });
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="neu-h" onClick={(e) => e.stopPropagation()}>
        <h2 id="neu-h">{spiel.name}</h2>
        <p className="muted">{spiel.regel}</p>
        {!f.daten && <Laden d={f} />}
        {zuAlt && <p className="muted">Gegen Freunde geht es ab Planer-Server {wabe ? '0.23.0' : '0.21.0'}.</p>}
        {f.daten && !zuAlt && !f.daten.freunde.length && (
          <>
            <p>Du hast hier noch keine Freunde.</p>
            <button className="primary" onClick={() => ctx.go('freunde')}>
              <UserPlus size={18} /> Freunde finden
            </button>
          </>
        )}
        {andere.length > 0 && (
          <p className="muted">
            Mit Freunden aus anderen Berufen spielst du erst ab Planer-Server 0.19.0. {andere.map((x) => x.name).join(', ')} {andere.length === 1 ? 'lernt' : 'lernen'} für einen anderen.
          </p>
        )}
        {freunde.length > 0 && (
          <>
            <div className="wahl-chips" role="group" aria-label="Wer spielt mit?">
              {freunde.map((x) => (
                <button key={x.id} className={'chip' + (wahl.includes(x.id) ? ' an' : '')} aria-pressed={wahl.includes(x.id)} onClick={() => umschalten(x.id)}>
                  {x.name}
                  {fremd(x) && berufById[x.beruf] && <small> · {berufById[x.beruf].kurz}</small>}
                </button>
              ))}
            </div>
            {freunde.some((x) => fremd(x) && wahl.includes(x.id)) && <p className="muted">{spiel.gemischt}</p>}
            <Status a={a} />
            <button className="primary blatt-knopf" disabled={!wahl.length || a.busy} onClick={los}>
              {spiel.id === 'ko' ? 'Einladen' : 'Herausfordern'}
            </button>
          </>
        )}
        {brett && (
          <button className="blatt-knopf" onClick={() => ctx.startSpiel({ art: 'brett' })}>
            Zusammen an einem Handy
          </button>
        )}
        {wabe && (
          <button className="blatt-knopf" onClick={() => ctx.startSpiel({ art: 'waben' })}>
            Allein spielen
          </button>
        )}
      </div>
    </div>
  );
}

// ---------- Freunde ----------
function FreundeListe({ ctx }) {
  const f = useDaten('freunde');
  usePunkt(ctx.store, f.daten);
  const a = useAsync();
  const [weg, setWeg] = useState(null); // Rückfrage vor dem Entfernen
  const [bearbeiten, setBearbeiten] = useState(false);
  const [duell, setDuell] = useState(null); // id der Person
  const tun = (method, pfad, body) =>
    a.run(async () => {
      f.setDaten(await api(method, '/api/lernen/freunde/' + pfad, body));
      ctx.store.sync();
    });
  if (!f.daten) return <Laden d={f} />;
  const { freunde, anfragen, einstellungen: e } = f.daten;
  const stellen = (patch) => a.run(async () => f.setDaten({ ...f.daten, einstellungen: await api('PUT', '/api/lernen/freunde/einstellungen', patch) }));
  return (
    <div className={ctx.breit ? 'spalten' : 'stack-v'}>
      <div className="stack-v">
      <Suche onNeu={f.laden} stand={f.daten} />
      <Status a={a} />
      {anfragen.rein.length + anfragen.raus.length > 0 && (
        <Card>
          <h2>Anfragen</h2>
          <ul className="plain spiel-liste">
            {anfragen.rein.map((x) => (
              <li key={x.id}>
                <b className="grow">{x.name}</b>
                <button className="small" aria-label={`${x.name} ablehnen`} disabled={a.busy} onClick={() => tun('POST', `anfragen/${x.id}`, { annehmen: false })}>
                  <X size={16} />
                </button>
                <button className="small primary" disabled={a.busy} onClick={() => tun('POST', `anfragen/${x.id}`, { annehmen: true })}>
                  <Check size={16} /> Annehmen
                </button>
              </li>
            ))}
            {anfragen.raus.map((x) => (
              <li key={x.id}>
                <span className="grow">
                  {x.name} <small className="muted">wartet auf Antwort</small>
                </span>
                <button className="small" disabled={a.busy} onClick={() => tun('DELETE', `anfragen/${x.id}`)}>
                  Zurückziehen
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {freunde.length > 0 ? (
        <>
          <ul className="freunde-reihe">
            {freunde.map((x) => (
              <li key={x.id}>
                <button onClick={() => ctx.go('person/' + x.id)}>
                  <FreundBild p={x} groesse={64} />
                  <b>{x.name}</b>
                  <small className={x.serie ? 'heiss' : ''} aria-label={`${x.serie} Tage am Stück`}>
                    <Icon name="flamme" className="flamme" /> {x.serie}
                  </small>
                </button>
              </li>
            ))}
          </ul>
          <section>
            <h2 className="liste-gruppe mit-knopf">
              Herausfordern
              <button className="link" onClick={() => (setBearbeiten(!bearbeiten), setWeg(null))}>
                {bearbeiten ? 'Fertig' : 'Bearbeiten'}
              </button>
            </h2>
            <ul className="ios-liste">
              {freunde.map((x) => (
                <li key={x.id} className="freund-zeile">
                  <span className="grow">
                    <b>{x.name}</b>
                    <small className="muted">
                      <Icon name="flamme" /> {x.serie} · <Icon name="stern" /> {x.woche}
                      {x.turniere ? <> · <Icon name="pokal" /> {x.turniere}</> : null}
                      {x.ziel ? <> · <Icon name="haken" /> heute</> : null}
                      {x.beruf && x.beruf !== BERUF.id && berufById[x.beruf] ? ` · ${berufById[x.beruf].kurz}` : ''}
                    </small>
                  </span>
                  {!bearbeiten ? (
                    <button className="small" aria-label={`${x.name} zum Blitzduell fordern`} onClick={() => setDuell(x.id)}>
                      Duell
                    </button>
                  ) : weg === x.id ? (
                    <button className="small danger" disabled={a.busy} onClick={() => tun('DELETE', x.id).then(() => setWeg(null))}>
                      Entfernen?
                    </button>
                  ) : (
                    <button className="icon-btn" aria-label={`${x.name} entfernen`} onClick={() => setWeg(x.id)}>
                      <X size={18} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <p className="muted leer-text">Noch keine Freunde. Such oben nach einem Namen.</p>
      )}
      </div>
      <Card className="einstellungen privat-karte">
        <details open={ctx.breit || undefined}>
          <summary>
            <b className="grow">Privatsphäre</b>
            <ChevronDown size={18} className="muted" />
          </summary>
          <div className="einstellungen">
            <Schalter id="fr-suchbar" text="Über den Namen auffindbar" an={e.suchbar} onWahl={(x) => stellen({ suchbar: x })} />
            <Schalter id="fr-global" text="In der Bestenliste für alle" an={e.global} onWahl={(x) => stellen({ global: x })} />
            <Schalter id="fr-zeigen" text="Freunden melden, wenn ich lerne" an={e.zeigen} onWahl={(x) => stellen({ zeigen: x })} />
            <small className="muted">Freunde sehen Profilbild, Level, XP, Lerntage, Serie, Wochenpunkte, Tagesziel und Spielergebnisse, aber nicht deine Prüfungsreife und Fehler.</small>
          </div>
        </details>
      </Card>
      {duell && (
        <NeuesSpiel
          ctx={ctx}
          spiel={spielVon('blitzduell')}
          mit={duell}
          onClose={() => setDuell(null)}
          onFertig={(s) => {
            setDuell(null);
            ctx.store.sync();
            if (s && s.dran) ctx.startSpiel({ art: 'spiel', id: s.id });
          }}
        />
      )}
    </div>
  );
}

// Schaltet sofort um. Lehnt der Server ab, springt er zurück.
function Schalter({ id, text, an, onWahl }) {
  const [wert, setWert] = useState(null);
  return (
    <label className="schalter-zeile">
      <span>{text}</span>
      <input
        type="checkbox"
        className="ios-schalter"
        role="switch"
        id={id}
        checked={wert === null ? an : wert}
        onChange={(e) => {
          setWert(e.target.checked);
          onWahl(e.target.checked).finally(() => setWert(null));
        }}
      />
    </label>
  );
}

function Suche({ onNeu, stand }) {
  const [q, setQ] = useState('');
  const [treffer, setTreffer] = useState(null);
  const a = useAsync();
  const nr = useRef(0);
  const text = q.trim();
  useEffect(() => {
    if (text.length < 3) {
      setTreffer(null);
      return undefined;
    }
    const n = ++nr.current;
    const t = setTimeout(() => a.run(async () => {
      const l = await api('GET', '/api/lernen/freunde/suche?q=' + encodeURIComponent(text));
      if (n === nr.current) setTreffer(l);
    }), 300);
    return () => clearTimeout(t);
  }, [text, stand]);
  return (
    <Card className="freund-suche">
      <label className="suchfeld">
        <Search size={18} />
        <input type="search" aria-label="Freunde suchen" placeholder="Name suchen" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <Status a={a} />
      {treffer && text.length >= 3 && (
        <ul className="plain spiel-liste">
          {!treffer.length && <li className="muted">Niemand gefunden.</li>}
          {treffer.map((x) => (
            <li key={x.id}>
              <b className="grow">{x.name}</b>
              {x.status === 'freund' ? (
                <small className="muted">befreundet</small>
              ) : x.status === 'angefragt' ? (
                <small className="muted">angefragt</small>
              ) : (
                <button
                  className="small primary"
                  disabled={a.busy}
                  onClick={() =>
                    a.run(async () => {
                      const r = await api('POST', '/api/lernen/freunde/anfragen', { konto: x.id });
                      setTreffer((l) => l.map((y) => (y.id === x.id ? { ...y, status: r.status } : y)));
                      onNeu();
                    })
                  }
                >
                  <UserPlus size={16} /> {x.status === 'anfrage' ? 'Annehmen' : 'Anfragen'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ---------- Scoreboard ----------
const WERTE = [
  { id: 'woche', label: 'Woche', text: (x) => <><Icon name="stern" /> {x.woche}</> },
  { id: 'serie', label: 'Serie', text: (x) => <><Icon name="flamme" /> {x.serie} {x.serie === 1 ? 'Tag' : 'Tage'}</> },
  { id: 'siege', label: 'Siege', text: (x) => <>{x.siege} {x.siege === 1 ? 'Sieg' : 'Siege'}{x.turniere ? <> · <Icon name="pokal" /> {x.turniere}</> : null}</> },
];
function Scoreboard({ ctx }) {
  const [art, setArt] = useState('freunde');
  const [nach, setNach] = useState('woche');
  const s = useDaten('freunde/scoreboard?art=' + art);
  const a = useAsync();
  const w = WERTE.find((x) => x.id === nach);
  const liste = s.daten ? [...s.daten.liste].sort((x, y) => y[nach] - x[nach] || y.woche - x.woche) : [];
  const podest = liste.length > 1 ? liste.slice(0, 3) : [];
  const rest = liste.map((x, i) => ({ ...x, platz: i + 1 })).slice(podest.length);
  const person = (x) => ctx.go(x.ich ? 'profil' : 'person/' + x.id);
  const zustimmen = (global) =>
    a.run(async () => {
      await api('PUT', '/api/lernen/freunde/einstellungen', { global });
      await s.laden();
    });
  return (
    <div className="stack-v scoreboard">
      <Segmente className="sb-wahl" werte={[{ id: 'freunde', label: 'Freunde' }, { id: 'global', label: 'Alle' }]} aktiv={art} onWahl={setArt} />
      <Status a={a} />
      {!s.daten && <Laden d={s} />}
      {s.daten && !liste.length && <p className="muted">Hier steht noch niemand.</p>}
      {podest.length > 1 && (
        <ol className={'treppchen fest' + (podest.length === 2 ? ' zwei' : '')}>
          {podest.map((p, i) => (
            <li key={i} className={`stufe da s${i + 1} h${i + 1}`}>
              <button className="stufe-wer" disabled={!p.ich && !p.id} onClick={() => person(p)}>
                <FreundBild p={p} groesse={null} />
                <b>{p.ich ? 'Du' : p.name}</b>
                <small>{w.text(p)}</small>
              </button>
              <div className="stufe-block">{i + 1}</div>
            </li>
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <Card>
          <Rangliste liste={rest} wert={w.text} bilder onPerson={person} />
        </Card>
      )}
      <Segmente werte={WERTE} aktiv={nach} onWahl={setNach} />
      {s.daten && art === 'freunde' && liste.length === 1 && (
        <button className="primary big" onClick={() => ctx.go('freunde')}>
          <UserPlus size={18} /> Freunde finden
        </button>
      )}
      {art === 'global' && s.daten && (
        <Card className="einstellungen">
          <Schalter id="sb-global" text="Ich möchte hier stehen" an={s.daten.dabei} onWahl={zustimmen} />
          <small className="muted">Alle sehen dann Name, Punkte, Serie und Siege.</small>
        </Card>
      )}
    </div>
  );
}
