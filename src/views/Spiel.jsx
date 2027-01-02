import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Check, Lightbulb, Delete, ShieldCheck, Trophy, Radio, Users, Hand, MessageCircle } from 'lucide-react';
import { api } from '../server-api.js';
import { fx } from './Formel.jsx';
import { Grafik } from './Grafik.jsx';
import { mcKlasse, OptionInhalt } from './OptionInhalt.jsx';
import { useAsync, Status } from './ui.jsx';
import { useNachschlagewerk } from './Nachschlagen.jsx';
import { TruheDialog } from '../components/Truhe.jsx';
import { Treppchen } from '../components/Treppchen.jsx';
import { Konfetti, Hochzaehlen } from '../components/AntjeOverlay.jsx';
import { rundenTruhen, jokerStreichen } from '../truhen.js';
import { spielstand } from '../gamification.js';
import { ziehe, instanz, istDynamisch } from '../dynamisch.js';
import { ergebnisAus, pruefe, zeigeErgebnis } from '../ergebnis.js';
import { tipps } from '../hilfe.js';
import { klang } from '../klang.js';
import { imLexikon, gemeinsam } from '../data/faecher.js';
import { waehlbareBerufe } from '../beruf.js';
import { FIELDS, BERUF, fieldById } from '../data/curriculum.js';
import { spielVon, farbeVon, BEREICHE, LIVE_SEK, liveAnzahlen, mitPlatz, spielXp, gutschreiben, fehlerMerken, zufallAus, wortFuer, bewerteWort, mische, TABU, TABU_ART, SPROSSEN } from '../spiele.js';
import { Rangliste, lfName } from './Freunde.jsx';
import { Brettspiel } from './Brettspiel.jsx';
import { Wabe, WabeAllein } from './Wortwabe.jsx';
import { wabeFuer } from '../waben.js';
import { Kulisse, Gegenueber, Auftakt, Treffer, serieAus, trefferKlang, SpielAntje, LeiterTurm, ruhig } from '../components/SpielBuehne.jsx';
import { useZurueck } from '../zurueck.js';

// Punkte und Fehler nach einem Spiel verbuchen: { xp, truhen }
export function verbuchen(ctx, art, { richtig = 0, geschafft, fehler = [] }) {
  const { store } = ctx;
  const { settings, days } = store.data;
  const vorher = spielstand(settings, days).xp;
  const xp = spielXp(art, { richtig, geschafft });
  // In gemischten Spielen kommen auch Fragen aus anderen Berufen vor: Die gehören nicht in die eigene Tagesrunde
  const eigene = fehler.filter((id) => ctx.allItems.some((it) => it.id === id));
  store.putSettings({ ...gutschreiben(settings, days, xp), ...fehlerMerken(settings, eigene) });
  if (!store.data.settings.antje || !xp) return { xp, truhen: [] };
  const auf = rundenTruhen(store.data.settings, store.data.days, { xpVorher: vorher });
  store.putSettings(auf.patch);
  return { xp, truhen: auf.truhen };
}

// Vollbild für alle Spiele. spiel: { art: 'spiel', id } | 'challenge' | 'wort' | 'live' | 'tabu' | 'brett'
export function Spiel({ ctx, spiel, onClose }) {
  const zu = () => {
    ctx.store.sync();
    onClose();
  };
  if (spiel.art === 'brett') return <Brettspiel ctx={ctx} id={spiel.id} onClose={zu} />;
  if (spiel.art === 'waben') return <WabeAllein ctx={ctx} onClose={onClose} />;
  if (spiel.art === 'tabu') return <Tabu ctx={ctx} onClose={onClose} />;
  if (spiel.art === 'live') return <LiveQuiz ctx={ctx} onClose={zu} />;
  if (spiel.art === 'challenge') return <Challenge ctx={ctx} onClose={zu} />;
  if (spiel.art === 'wort') return <WortDesTages ctx={ctx} onClose={zu} />;
  return <GegenFreunde ctx={ctx} id={spiel.id} onClose={zu} />;
}

// Hülle aller Spielbildschirme: Farbe und Kulisse des Spiels
function Buehne({ art, className = '', children }) {
  return (
    <div className={'session spiel ' + className} style={{ '--spiel': farbeVon(art) }}>
      <Kulisse art={art} />
      {children}
    </div>
  );
}

// rest: Sekunden, solange die Uhr läuft. In den letzten fünf zählt sie groß mit.
export function Rahmen({ art, titel, rechts, onZu, balken, rest, children, className }) {
  const eng = rest > 0 && rest <= 5;
  useZurueck(onZu);
  return (
    <Buehne art={art} className={className}>
      <header className="s-top">
        <button className="icon-btn" aria-label="Schließen" onClick={onZu}>
          <X size={24} />
        </button>
        <b className="grow">{titel}</b>
        {eng && (
          <b className="uhr-zahl" key={Math.ceil(rest)} aria-hidden="true">
            {Math.ceil(rest)}
          </b>
        )}
        {rechts}
      </header>
      {balken !== undefined && (
        <div className={'spiel-uhr' + (eng ? ' eng' : '')} role="timer" aria-label="Restzeit">
          <i style={{ width: Math.max(0, Math.min(1, balken)) * 100 + '%' }} className={balken < 0.25 ? 'knapp' : ''} />
        </div>
      )}
      <div className="s-body">{children}</div>
    </Buehne>
  );
}

export function Aufhoeren({ text, onJa, onNein }) {
  useZurueck(onNein, { ebene: 1 });
  return (
    <div className="modal-bg" onClick={onNein}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Aufhören?" onClick={(e) => e.stopPropagation()}>
        <h2>Aufhören?</h2>
        <p>{text}</p>
        <div className="actions">
          <button className="primary" autoFocus onClick={onNein}>
            Weiterspielen
          </button>
          <button onClick={onJa}>Aufhören</button>
        </div>
      </div>
    </div>
  );
}

// Restzeit in Sekunden. Null: Uhr steht. onUm läuft einmal, wenn die Zeit um ist.
export function useCountdown(sek, lauf, onUm) {
  const [rest, setRest] = useState(sek);
  const um = useRef(onUm);
  um.current = onUm;
  useEffect(() => {
    if (!sek || lauf === null) return undefined;
    const ende = Date.now() + sek * 1000;
    setRest(sek);
    const t = setInterval(() => {
      const r = (ende - Date.now()) / 1000;
      setRest(Math.max(0, r));
      if (r <= 0) {
        clearInterval(t);
        um.current();
      }
    }, 100);
    return () => clearInterval(t);
  }, [sek, lauf]);
  return rest;
}

// Die Aufgabe zum Abzug vom Server: Bilder und Schaubilder liegen in der App
const aufgabeZu = (ctx, f) => ctx.allItems.find((it) => it.id === f.id) || (ctx.store.tasks || []).find((it) => it.id === f.id) || null;

// Mehrzeilige Fragen vom Server: oben Ausgangslage oder Aufgabe, in der letzten Zeile das, was gefragt ist
function FrageText({ q }) {
  const zeilen = String(q || '').split('\n');
  const frage = zeilen.pop();
  return (
    <div className="frage-block">
      {zeilen.length > 0 && <p className="muted frage-lage">{fx(zeilen.join('\n'))}</p>}
      <h2 className="frage-text">{fx(frage)}</h2>
    </div>
  );
}

export function Frage({ ctx, f, wahl, loesung, weg = [], onWahl }) {
  const it = useMemo(() => aufgabeZu(ctx, f), [f]);
  const bild = it || { type: 'mc' };
  return (
    <>
      <div className="tags">
        <span className="tag ghost">{f.topic}</span>
      </div>
      <FrageText q={f.q} />
      {it && <Grafik it={it} />}
      <div className={mcKlasse(bild)}>
        {f.optionen.map((o, i) => {
          const klasse = loesung !== undefined ? (o === loesung ? 'right' : o === wahl ? 'wrong' : 'dim') : o === wahl ? 'gewaehlt' : weg.includes(o) ? 'gestrichen' : '';
          return (
            <button key={o} className={klasse} disabled={wahl !== undefined || loesung !== undefined || weg.includes(o)} onClick={() => onWahl(o)}>
              <span className="key">{'ABCDEF'[i]}</span>
              <OptionInhalt it={bild} o={o} geloest={loesung !== undefined} />
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Fragen unter Zeitdruck: Blitzduell, K.-o., Letzter im Rennen, Karriereleiter ----------
function Quizlauf({ ctx, titel, art, fragen, sek, onFertig }) {
  const [nr, setNr] = useState(0);
  const [wahl, setWahl] = useState(undefined); // undefined: offen, null: Zeit um
  const [joker, setJoker] = useState({ halb: true, tipp: true });
  const [weg, setWeg] = useState([]);
  const [tipp, setTipp] = useState('');
  const [stopp, setStopp] = useState(false);
  const lexikon = useNachschlagewerk(ctx.store);
  const lauf = useRef({ antworten: [], zeiten: [], ab: Date.now(), aus: false });
  const f = fragen[nr];
  const einFehler = art === 'rennen' || art === 'leiter';
  const offen = wahl === undefined;
  const rest = useCountdown(sek, offen ? nr : null, () => antwort(null));
  const stand = () => lauf.current.antworten.map((a, i) => a === fragen[i].a);
  const richtig = stand().filter(Boolean).length;

  const ende = () => {
    if (lauf.current.aus) return;
    lauf.current.aus = true;
    clearTimeout(lauf.current.t);
    onFertig({ antworten: lauf.current.antworten, zeiten: lauf.current.zeiten });
  };
  const weiter = () => {
    clearTimeout(lauf.current.t);
    const ok = lauf.current.antworten[nr] === f.a;
    if (nr + 1 >= fragen.length || (einFehler && !ok)) return ende();
    lauf.current.ab = Date.now();
    setNr(nr + 1);
    setWahl(undefined);
    setWeg([]);
    setTipp('');
    return undefined;
  };
  const weiterRef = useRef(weiter);
  weiterRef.current = weiter;
  function antwort(o) {
    const l = lauf.current;
    if (l.aus || l.antworten.length > nr) return;
    l.antworten.push(o);
    l.zeiten.push(Math.min(sek, (Date.now() - l.ab) / 1000));
    setWahl(o);
    trefferKlang(o === f.a, serieAus(stand()), ctx.data.settings);
    l.t = setTimeout(() => weiterRef.current(), o === f.a ? 900 : 2600);
  }
  useEffect(() => () => clearTimeout(lauf.current.t), []);

  const lexTipp = useMemo(() => {
    const it = art === 'leiter' && aufgabeZu(ctx, f);
    const t = it && tipps(it, lexikon).find((x) => x.art === 'lexikon');
    return t ? t.text : '';
  }, [nr, lexikon]);
  return (
    <Rahmen
      art={art}
      titel={titel}
      balken={rest / sek}
      rest={offen ? rest : 0}
      onZu={() => setStopp(true)}
      rechts={<span className="chip">{art === 'rennen' ? <><Check size={14} /> {richtig}</> : `${nr + 1}/${fragen.length}`}</span>}
    >
      <div className={art === 'leiter' ? 'leiter-feld' : 'spiel-feld'}>
        {art === 'leiter' && <LeiterTurm stufe={nr} ok={offen ? undefined : wahl === f.a} settings={ctx.data.settings} />}
        <div className="spiel-feld">
          {art === 'leiter' && (
            <b className="leiter-ziel">
              Sprosse {nr + 1}: {SPROSSEN[nr]}
            </b>
          )}
          <Frage ctx={ctx} f={f} wahl={wahl} loesung={offen ? undefined : f.a} weg={weg} onWahl={antwort} />
          {tipp && <p className="tipp">{fx(tipp)}</p>}
          {art === 'leiter' && offen && (
            <div className="actions leiter-aktionen">
              <button className="small" disabled={!joker.halb || f.optionen.length < 3} onClick={() => (setJoker({ ...joker, halb: false }), setWeg(jokerStreichen(f.optionen, f.a)))}>
                50:50
              </button>
              <button className="small" disabled={!joker.tipp || !lexTipp} onClick={() => (setJoker({ ...joker, tipp: false }), setTipp(lexTipp))}>
                <Lightbulb size={16} /> Lexikon
              </button>
              {nr > 0 && (
                <button className="small" onClick={ende}>
                  Mit {nr} aufhören
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {!offen && <Treffer nr={nr} wert={wahl === f.a ? 1 : 0} serie={serieAus(stand())} />}
      {!offen && (
        <div className={'spiel-feedback ' + (wahl === f.a ? 'ok' : 'nein')} role="status">
          <SpielAntje settings={ctx.data.settings} pose={wahl === f.a ? 'richtig' : 'trost'} />
          <b className="grow">{wahl === f.a ? 'Richtig' : wahl === null ? 'Zeit um' : 'Falsch'}</b>
          <button className="small" onClick={weiter}>
            Weiter
          </button>
        </div>
      )}
      {stopp && <Aufhoeren text={einFehler ? 'Was du geschafft hast, zählt.' : 'Die übrigen Fragen zählen als falsch.'} onNein={() => setStopp(false)} onJa={ende} />}
    </Rahmen>
  );
}

// ---------- Stimmt das? ----------
function Stimmt({ ctx, fragen, sek, onFertig }) {
  const [nr, setNr] = useState(0);
  const [blitz, setBlitz] = useState('');
  const [zug, setZug] = useState(0); // Wischen: rechts stimmt, links stimmt nicht
  const wisch = useRef(0);
  const [stopp, setStopp] = useState(false);
  const l = useRef({ antworten: [], aus: false });
  const ende = () => {
    if (l.current.aus) return;
    l.current.aus = true;
    onFertig({ antworten: l.current.antworten, zeiten: [sek] });
  };
  const rest = useCountdown(sek, 0, ende);
  const f = fragen[nr];
  const it = useMemo(() => aufgabeZu(ctx, f), [nr]);
  const stand = () => l.current.antworten.map((a, i) => a === fragen[i].stimmt);
  const antwort = (a) => {
    if (l.current.aus || l.current.antworten.length > nr) return;
    l.current.antworten.push(a);
    const ok = a === f.stimmt;
    trefferKlang(ok, serieAus(stand()), ctx.data.settings);
    setBlitz(ok ? 'ok' : 'nein');
    if (nr + 1 >= fragen.length) ende();
    else setNr(nr + 1);
  };
  const richtig = stand().filter(Boolean).length;
  return (
    <Rahmen art="stimmt" titel="Stimmt das?" balken={rest / sek} rest={rest} onZu={() => setStopp(true)} rechts={<span className={'chip blitz-' + blitz} key={nr}>{Math.max(0, 2 * richtig - l.current.antworten.length)}</span>}>
      <div
        className="aussage"
        key={nr}
        style={zug ? { transform: `translateX(${zug}px) rotate(${zug / 25}deg)` } : undefined}
        onTouchStart={(e) => (wisch.current = e.touches[0].clientX)}
        onTouchMove={(e) => setZug(e.touches[0].clientX - wisch.current)}
        onTouchCancel={() => setZug(0)}
        onTouchEnd={() => {
          setZug(0);
          if (Math.abs(zug) > 80) antwort(zug > 0);
        }}
      >
        <p className="muted frage-lage">{fx(f.q)}</p>
        {it && <Grafik it={it} />}
        <h2>{fx(f.gezeigt)}</h2>
      </div>
      <div className="stimmt-knoepfe">
        {blitz && <Treffer nr={nr} wert={blitz === 'ok' ? 1 : -1} serie={serieAus(stand())} />}
        <button className="big nein" onClick={() => antwort(false)}>
          <X size={22} /> Stimmt nicht
        </button>
        <button className="big ja" onClick={() => antwort(true)}>
          <Check size={22} /> Stimmt
        </button>
      </div>
      {stopp && <Aufhoeren text="Was du geschafft hast, zählt." onNein={() => setStopp(false)} onJa={ende} />}
    </Rahmen>
  );
}

// ---------- Fachwort raten ----------
const TASTEN = ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNM'];
function Fachwort({ ctx, titel, schluessel, gemischt, versuche = 6, onFertig }) {
  const w = useMemo(() => wortFuer(schluessel, gemischt), [schluessel, gemischt]);
  const n = [...w.wort].length;
  const [reihen, setReihen] = useState([]);
  const [text, setText] = useState('');
  const [stopp, setStopp] = useState(false);
  const ab = useRef(Date.now());
  const wertung = reihen.map((r) => bewerteWort(r, w.wort));
  const geschafft = reihen[reihen.length - 1] === w.wort;
  const fertig = geschafft || reihen.length >= versuche;
  const [dreht, setDreht] = useState(false); // die letzte Reihe deckt sich gerade auf, bis dahin verrät auch die Tastatur nichts
  const wende = useRef(0);
  useEffect(() => () => clearTimeout(wende.current), []);
  const farbe = {};
  reihen.slice(0, dreht ? -1 : undefined).forEach((r, i) => [...r].forEach((c, j) => { if (farbe[c] !== 'da') farbe[c] = wertung[i][j] === 'nein' ? farbe[c] || 'nein' : wertung[i][j]; }));
  const sek = useRef(0);
  const taste = (c) => {
    if (fertig || stopp) return;
    if (c === 'ENTER') {
      if ([...text].length !== n) return;
      sek.current = Math.round((Date.now() - ab.current) / 1000);
      setReihen([...reihen, text]);
      setText('');
      const auf = () => {
        setDreht(false);
        klang(text === w.wort ? 'fertig' : 'tipp', ctx.data.settings);
      };
      clearTimeout(wende.current);
      if (ruhig()) auf();
      else {
        setDreht(true);
        wende.current = setTimeout(auf, n * 180 + 420);
      }
    } else if (c === 'WEG') setText((t) => t.slice(0, -1));
    else if (text.length < n) setText((t) => t + c);
  };
  const tasteRef = useRef(taste);
  tasteRef.current = taste;
  useEffect(() => {
    const on = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const c = e.key.toUpperCase();
      if (c === 'ENTER') {
        if (e.target.closest && e.target.closest('button')) return; // Enter auf einem Knopf drückt den Knopf
        tasteRef.current('ENTER');
      } else if (c === 'BACKSPACE') tasteRef.current('WEG');
      else if (/^[A-ZÄÖÜ]$/.test(c)) tasteRef.current(c);
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, []);
  const abgeben = (g) => onFertig({ geschafft: g, versuche: g ? reihen.length : versuche, sek: sek.current || Math.round((Date.now() - ab.current) / 1000) });
  return (
    <Rahmen art="fachwort" titel={titel} onZu={() => (fertig ? abgeben(geschafft) : setStopp(true))} rechts={<span className="chip">{Math.min(versuche, reihen.length + 1)}/{versuche}</span>}>
      <p className="muted wort-tipp">{w.fach ? `${w.fach}, ` : ''}{n} Buchstaben</p>
      {(!fertig || dreht) && (
        <div className="tipp wort-satz">
          {[w.tipp, w.tipp2].map((t) => <p key={t}>{fx(t)}</p>)}
        </div>
      )}
      <div className="wort-gitter" style={{ '--n': n }} role="img" aria-label={reihen.map((r, i) => `${r}: ${wertung[i].map((x) => ({ da: 'richtig', wo: 'woanders', nein: 'nicht dabei' })[x]).join(', ')}`).join('. ') || 'Noch kein Versuch'}>
        {Array.from({ length: versuche }, (_, i) => {
          const zeile = i < reihen.length ? reihen[i] : i === reihen.length ? text : '';
          return Array.from({ length: n }, (_, j) => (
            <span key={`${i}-${j}`} className={i < reihen.length ? `b-${wertung[i][j]}${dreht && i === reihen.length - 1 ? ' dreht' : ''}` : zeile[j] ? 'voll' : ''} style={{ '--j': j }}>
              {zeile[j] || ''}
            </span>
          ));
        })}
      </div>
      {(!fertig || dreht) && (
        <div className="tastatur">
          {TASTEN.map((r, i) => (
            <div key={r}>
              {[...r].map((c) => (
                <button key={c} className={farbe[c] ? 't-' + farbe[c] : ''} onClick={() => taste(c)}>
                  {c}
                </button>
              ))}
              {i === 2 && (
                <>
                  <button className="breiter" aria-label="Löschen" onClick={() => taste('WEG')}>
                    <Delete size={18} />
                  </button>
                  <button className="breiter ok" aria-label="Raten" disabled={text.length !== n} onClick={() => taste('ENTER')}>
                    <Check size={20} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      {fertig && !dreht && (
        <div className="wort-ende">
          <SpielAntje settings={ctx.data.settings} pose={geschafft ? 'jubel' : 'trost'} gross />
          <h2>{geschafft ? 'Geschafft!' : `Es war ${w.wort}`}</h2>
          <div className="card">
            <b>{w.name}</b>
            <p>{fx(w.tipp)}</p>
            <p className="muted">Im Lexikon: {w.titel}</p>
          </div>
          <button className="primary big" onClick={() => abgeben(geschafft)}>
            Weiter
          </button>
        </div>
      )}
      {stopp && <Aufhoeren text="Dann gilt das Wort als nicht geschafft." onNein={() => setStopp(false)} onJa={() => abgeben(false)} />}
    </Rahmen>
  );
}

// ---------- Ende eines Spiels ----------
// Andere werden oft später fertig: Stand nachladen, solange der Endbildschirm offen ist.
// Erst alle 5 Sekunden, nach zwei Minuten alle 20. Im Hintergrund ruht es, beim Zurückkommen geht es sofort weiter.
export function useNachladen(pfad, aktiv, nimm) {
  const ziel = useRef(nimm);
  ziel.current = nimm;
  useEffect(() => {
    if (!aktiv) return undefined;
    let aus = false;
    let laedt = false;
    let n = 0;
    let t;
    const planen = () => {
      clearTimeout(t);
      if (!aus) t = setTimeout(hole, n++ < 24 ? 5000 : 20000);
    };
    const hole = async () => {
      if (aus || laedt || document.visibilityState !== 'visible') return;
      laedt = true;
      try {
        const x = await api('GET', pfad);
        if (!aus) ziel.current(x);
      } catch (e) {
        if (e.status === 404 || e.status === 403) aus = true; // Spiel gibt es nicht mehr: letzter Stand bleibt stehen
      }
      laedt = false;
      planen();
    };
    planen();
    document.addEventListener('visibilitychange', hole);
    return () => {
      aus = true;
      clearTimeout(t);
      document.removeEventListener('visibilitychange', hole);
    };
  }, [pfad, aktiv]);
}

// antje: Antje oben im Bild, als { settings, pose }. nochmal: { onKlick, busy } für einen zweiten Knopf. treppchen: Eigenschaften für das Siegertreppchen. Titel, Lohn und Liste kommen erst, wenn alle Plätze stehen.
export function Ende({ art, antje, titel, text, lohn, onClose, children, sieg, treppchen, nochmal }) {
  const [warten, setWarten] = useState(!!treppchen);
  const knopf = useRef(null);
  useEffect(() => {
    if (treppchen && !warten) knopf.current.focus({ preventScroll: true }); // eine lange Liste soll nicht nach unten springen
  }, [warten]);
  const [truhen, setTruhen] = useState(lohn.truhen);
  useZurueck(onClose);
  return (
    <Buehne art={art}>
      <div className={'s-body center ende' + (warten ? ' wartet-noch' : '')}>
        {sieg && !treppchen && <Konfetti />}
        {antje && !treppchen && <SpielAntje {...antje} gross />}
        <div role="status">
          <h1 className="ende-titel" key={warten ? 'w' : titel}>
            {warten ? 'Das Siegertreppchen' : titel}
          </h1>
        </div>
        {treppchen && <Treppchen {...treppchen} onFertig={() => setWarten(false)} />}
        {text && <p>{text}</p>}
        {lohn.xp > 0 && (
          <div className="ende-kacheln">
            <div className="ende-kachel gold">
              <small>XP</small>
              <b>
                +<Hochzaehlen key={warten ? 'w' : 'da'} bis={lohn.xp} />
              </b>
            </div>
          </div>
        )}
        {children}
        <div className="actions ende-knoepfe">
          {nochmal && (
            <button className="primary big" disabled={nochmal.busy} onClick={nochmal.onKlick}>
              Nochmal spielen
            </button>
          )}
          <button ref={knopf} className={nochmal ? 'big' : 'primary big'} autoFocus={!treppchen} onClick={onClose}>
            Fertig
          </button>
        </div>
      </div>
      {!warten && truhen.length > 0 && <TruheDialog key={truhen[0].id} {...truhen[0]} neu onClose={() => setTruhen(truhen.slice(1))} />}
    </Buehne>
  );
}

// Abgeben mit neuem Versuch, falls das Netz weg ist: Gespieltes geht nicht verloren
function Abgeben({ art, titel, a, onNochmal, onClose }) {
  useZurueck(() => a.err && onClose()); // solange gesendet wird, bleibt die Seite stehen
  return (
    <Buehne art={art}>
      <div className="s-body center">
        <h1>{titel}</h1>
        {a.err ? (
          <>
            <Status a={a} />
            <button className="primary big" onClick={onNochmal}>
              Nochmal senden
            </button>
            <button className="link" onClick={onClose}>
              Schließen
            </button>
          </>
        ) : (
          <p className="muted">Wird gesendet …</p>
        )}
      </div>
    </Buehne>
  );
}

function GegenFreunde({ ctx, id, onClose }) {
  const [d, setD] = useState(null); // Antwort von /start
  const [los, setLos] = useState(false); // false, 'zaehlt' (Countdown) oder true
  const [offen, setOffen] = useState(null); // noch nicht abgegebene Antworten
  const [fertig, setFertig] = useState(null); // { spiel, lohn }
  const a = useAsync();
  const pfad = `/api/lernen/spiele/${id}/`;
  const laden = () => a.run(async () => setD(await api('POST', pfad + 'start', {})));
  useEffect(() => {
    laden();
  }, [id]);

  const senden = (x) => {
    setOffen(x);
    a.run(async () => {
      const spiel = await api('POST', pfad + 'antworten', x.body);
      setFertig({ spiel, lohn: verbuchen(ctx, spiel.art, x.eigen), eigen: x.eigen });
      setOffen(null);
      setD(null);
      setLos(false);
    });
  };
  const gespielt = ({ antworten, zeiten }) => {
    const { art } = d.spiel;
    const ok = (f, i) => (art === 'stimmt' ? antworten[i] === f.stimmt : antworten[i] === f.a);
    const gefragt = d.fragen.slice(0, antworten.length);
    const eigen = { richtig: gefragt.filter(ok).length, von: gefragt.length, fehler: gefragt.filter((f, i) => !ok(f, i)).map((f) => f.id) };
    senden({ art, eigen, body: { antworten, sek: art === 'blitzduell' ? zeiten : zeiten.reduce((s, x) => s + x, 0) } });
  };

  const settings = ctx.data.settings;
  if (offen) return <Abgeben art={offen.art} titel="Geschafft" a={a} onNochmal={() => senden(offen)} onClose={onClose} />;
  if (fertig) return <SpielErgebnis {...fertig} settings={settings} onClose={onClose} onWeiter={() => (setFertig(null), laden())} />;
  if (!d)
    return (
      <Rahmen art="blitzduell" titel="Spiel" onZu={onClose}>
        {a.err ? <Status a={a} /> : <p className="muted">Lädt …</p>}
      </Rahmen>
    );
  const { spiel } = d;
  const info = spielVon(spiel.art);
  const gegner = spiel.spieler.filter((p) => !p.ich).map((p) => p.name).join(', ');
  if (spiel.tun === 'thema')
    return (
      <Rahmen art={spiel.art} titel={`${spiel.name} gegen ${gegner}`} onZu={onClose} rechts={<span className="chip">Runde {spiel.runden.length + 1}/3</span>}>
        <h2>Such ein Thema aus</h2>
        <div className="mc themen-wahl">
          {spiel.themen.map((lf) => (
            <button key={lf} disabled={a.busy} onClick={() => a.run(async () => { setD(await api('POST', pfad + 'thema', { lf })); setLos('zaehlt'); })}>
              {lfName(lf)}
            </button>
          ))}
        </div>
        <Status a={a} />
      </Rahmen>
    );
  if (los === 'zaehlt')
    return (
      <Rahmen art={spiel.art} titel={spiel.name} onZu={onClose}>
        <Auftakt settings={settings} onFertig={() => setLos(true)}>
          <Gegenueber spieler={spiel.spieler} settings={settings} />
        </Auftakt>
      </Rahmen>
    );
  if (!los)
    return (
      <Rahmen art={spiel.art} titel={spiel.name} onZu={onClose}>
        <div className="spiel-start">
          <h1>{info.name}</h1>
          <Gegenueber spieler={spiel.spieler} settings={settings} />
          {spiel.art === 'blitzduell' && spiel.runden.length > 0 && <h2>{lfName(spiel.runden[spiel.runden.length - 1].lf)}</h2>}
          <p>{info.regel}</p>
          {spiel.gemischt && <p className="muted">{info.gemischt}</p>}
          <button className="primary big breit" autoFocus onClick={() => setLos(spiel.art === 'fachwort' ? true : 'zaehlt')}>
            Los
          </button>
        </div>
      </Rahmen>
    );
  if (spiel.art === 'fachwort')
    return <Fachwort ctx={ctx} titel="Fachwort raten" schluessel={d.wort} gemischt={!!spiel.gemischt} versuche={d.versuche} onFertig={(x) => senden({ art: 'fachwort', eigen: { richtig: x.geschafft ? 1 : 0, von: 1, geschafft: x.geschafft, fehler: [] }, body: x })} />;
  if (spiel.art === 'waben')
    return <Wabe key={d.wort} ctx={ctx} wabe={wabeFuer(d.wort, !!spiel.gemischt)} sek={d.sek} onFertig={(x) => senden({ art: 'waben', eigen: { richtig: x.woerter, fehler: [] }, body: { punkte: x.punkte, woerter: x.woerter } })} />;
  if (spiel.art === 'stimmt') return <Stimmt ctx={ctx} fragen={d.fragen} sek={d.sek} onFertig={gespielt} />;
  return <Quizlauf key={d.runde || 0} ctx={ctx} titel={spiel.name} art={spiel.art} fragen={d.fragen} sek={d.sek} onFertig={gespielt} />;
}

const punkteText = (art) => (p) => (!p.ergebnis ? (p.abgelehnt ? 'nicht dabei' : p.gespielt ? 'fertig' : 'noch offen') : art === 'fachwort' ? (p.ergebnis.geschafft ? `${p.ergebnis.versuche}. Versuch` : 'nicht geschafft') : art === 'leiter' ? (p.ergebnis.punkte ? SPROSSEN[p.ergebnis.punkte - 1] : 'keine Sprosse') : `${p.ergebnis.punkte}`);
function SpielErgebnis({ settings, spiel: anfang, lohn, eigen, onClose, onWeiter }) {
  const [spiel, setSpiel] = useState(anfang);
  useNachladen(`/api/lernen/spiele/${anfang.id}`, spiel.stand === 'laeuft' && !spiel.dran, setSpiel);
  const ich = spiel.spieler.find((p) => p.ich);
  const wert = (p) => (p.ergebnis ? p.ergebnis.punkte * 1000 - (p.ergebnis.sek || 0) : -1);
  const liste = [...spiel.spieler].sort((x, y) => (y.sieger ? 1 : 0) - (x.sieger ? 1 : 0) || wert(y) - wert(x));
  const titel = spiel.stand === 'fertig' ? (ich.sieger ? 'Gewonnen!' : spiel.spieler.some((p) => p.sieger) ? 'Diesmal nicht' : 'Unentschieden') : spiel.art === 'fachwort' ? (eigen.geschafft ? 'Geschafft!' : 'Knapp daneben') : spiel.art === 'waben' ? (eigen.richtig === 1 ? '1 Wort' : `${eigen.richtig} Wörter`) : `${eigen.richtig} von ${eigen.von} richtig`;
  if (spiel.art === 'blitzduell' && anfang.dran)
    return (
      <Rahmen art={spiel.art} titel={spiel.name} onZu={onClose} className="zwischenstand">
        <div className="spiel-start">
          <h1>{titel}</h1>
          <Rangliste bilder liste={liste} wert={punkteText(spiel.art)} />
          <button className="primary big breit" autoFocus onClick={onWeiter}>
            Nächste Runde
          </button>
        </div>
      </Rahmen>
    );
  return (
    <Ende art={spiel.art} antje={{ settings, pose: spiel.stand === 'laeuft' ? 'kaffee' : ich.sieger ? 'pokal' : 'trost' }} titel={titel} sieg={spiel.stand === 'fertig' && ich.sieger} lohn={lohn} onClose={onClose} text={spiel.stand !== 'laeuft' ? '' : spiel.dran ? 'Du bist wieder dran.' : 'Jetzt sind die anderen dran. Der Stand hier aktualisiert sich von selbst.'}>
      <Rangliste bilder liste={liste} wert={punkteText(spiel.art)} />
      {spiel.dran && (
        <button className="primary big" onClick={onWeiter}>
          Nächste Runde
        </button>
      )}
    </Ende>
  );
}

// ---------- Tages-Challenge ----------
function Challenge({ ctx, onClose }) {
  const [c, setC] = useState(null);
  const [nr, setNr] = useState(-1);
  const [wahl, setWahl] = useState(undefined);
  const [eingabe, setEingabe] = useState('');
  const [ende, setEnde] = useState(null);
  const [offen, setOffen] = useState(null);
  const [stopp, setStopp] = useState(false);
  const l = useRef({ antworten: [], sek: 0, ab: 0 });
  const a = useAsync();
  useEffect(() => {
    a.run(async () => setC(await api('GET', '/api/lernen/challenge')));
  }, []);
  // Nur derselbe Tag: Nach Mitternacht gibt es neue Aufgaben, das eigene Ergebnis soll stehen bleiben
  useNachladen('/api/lernen/challenge', !!ende, (x) => x.tag === ende.c.tag && x.ich && setEnde({ ...ende, c: x }));
  const f = c && nr >= 0 && nr < c.fragen.length ? c.fragen[nr] : null;
  // Rechenaufgabe: Startzahl vom Server, damit alle dieselben Werte haben
  const it = useMemo(() => {
    if (!f) return null;
    const roh = aufgabeZu(ctx, f);
    return roh && f.rechnen && istDynamisch(roh) ? instanz(roh, ziehe(roh, zufallAus(f.seed))) : roh;
  }, [f]);
  const erg = f && f.rechnen ? ergebnisAus(it) : null;
  const beantwortet = wahl !== undefined;
  const ok = (i) => (c.fragen[i].rechnen ? l.current.antworten[i] === true : l.current.antworten[i] === c.fragen[i].a);

  const antwort = (x, zeigen = x) => {
    if (beantwortet) return;
    l.current.sek += (Date.now() - l.current.ab) / 1000;
    l.current.antworten.push(x);
    setWahl(zeigen);
    trefferKlang(ok(nr), serieAus(l.current.antworten.map((_, i) => ok(i))), ctx.data.settings);
  };
  const senden = (x) => {
    setOffen(x);
    a.run(async () => {
      const neu = await api('POST', '/api/lernen/challenge', x);
      const richtig = neu.ich.punkte;
      setEnde({ c: neu, lohn: verbuchen(ctx, 'challenge', { richtig, fehler: c.fragen.filter((_, i) => !ok(i)).map((y) => y.id) }) });
      setOffen(null);
    });
  };
  const abgeben = () => senden({ tag: c.tag, antworten: l.current.antworten, sek: Math.round(l.current.sek) });
  const weiter = () => {
    if (nr + 1 >= c.fragen.length) return abgeben();
    setNr(nr + 1);
    setWahl(undefined);
    setEingabe('');
    l.current.ab = Date.now();
    return undefined;
  };

  if (offen) return <Abgeben art="challenge" titel="Tages-Challenge" a={a} onNochmal={() => senden(offen)} onClose={onClose} />;
  if (ende)
    return (
      <Ende art="challenge" antje={{ settings: ctx.data.settings, pose: ende.c.ich.punkte === ende.c.fragen.length ? 'pokal' : 'statistik' }} titel={`${ende.c.ich.punkte} von ${ende.c.fragen.length} richtig`} sieg={ende.c.ich.punkte === ende.c.fragen.length} lohn={ende.lohn} onClose={onClose} text={ende.c.liste.length > 1 ? '' : 'Von deinen Freunden hat heute noch niemand mitgemacht.'}>
        {ende.c.liste.length > 1 && <Rangliste liste={ende.c.liste} wert={(x) => `${x.punkte} · ${x.sek} s`} />}
      </Ende>
    );
  if (!c || nr < 0)
    return (
      <Rahmen art="challenge" titel="Tages-Challenge" onZu={onClose}>
        {!c && (a.err ? <Status a={a} /> : <p className="muted">Lädt …</p>)}
        {c && (
          <div className="spiel-start">
            <h1>Tages-Challenge</h1>
            <p>{c.fragen.length} Aufgaben, heute für alle dieselben. Du hast einen Versuch. Bei Gleichstand zählt die Zeit.</p>
            {c.fragen.some((x) => x.rechnen) && <p className="muted">Eine Rechenaufgabe ist dabei. Leg den Taschenrechner bereit.</p>}
            <button className="primary big breit" autoFocus onClick={weiter}>
              Los
            </button>
          </div>
        )}
      </Rahmen>
    );
  return (
    <Rahmen art="challenge" titel="Tages-Challenge" onZu={() => setStopp(true)} rechts={<span className="chip">{nr + 1}/{c.fragen.length}</span>}>
      {!f.rechnen && <Frage key={f.id} ctx={ctx} f={f} wahl={wahl} loesung={beantwortet ? f.a : undefined} onWahl={(o) => antwort(o)} />}
      {f.rechnen && (
        <>
          <div className="tags">
            <span className="tag ghost">{f.topic}</span>
          </div>
          <h2 className="frage-text">{fx((it && it.q) || f.q)}</h2>
          {it && <Grafik it={it} />}
          {erg && !beantwortet && (
            <form
              className="ergebnis"
              onSubmit={(e) => {
                e.preventDefault();
                const p = pruefe(eingabe, erg);
                if (!p.leer) antwort(p.ok, eingabe);
              }}
            >
              <input autoFocus inputMode="text" autoComplete="off" aria-label="Ergebnis" placeholder={erg.einheit ? `Ergebnis in ${erg.einheit}` : 'Ergebnis'} value={eingabe} onChange={(e) => setEingabe(e.target.value)} />
              <button className="primary" disabled={!eingabe.trim()}>
                Prüfen
              </button>
            </form>
          )}
          {!erg && !beantwortet && (
            <button onClick={() => antwort(false, '')}>Diese Aufgabe kennt deine App noch nicht. Weiter</button>
          )}
        </>
      )}
      {beantwortet && (
        <>
          <Treffer nr={nr} wert={ok(nr) ? 1 : 0} serie={serieAus(l.current.antworten.map((_, i) => ok(i)))} />
          <div className={'spiel-feedback ' + (ok(nr) ? 'ok' : 'nein')} role="status">
            <SpielAntje settings={ctx.data.settings} pose={ok(nr) ? 'richtig' : 'trost'} />
            <b className="grow">{ok(nr) ? 'Richtig' : f.rechnen && erg ? `Falsch, es sind ${zeigeErgebnis(erg)}` : 'Falsch'}</b>
            <button className="primary" autoFocus onClick={weiter}>
              Weiter
            </button>
          </div>
          {it && it.erkl && <p className="muted">{fx(it.erkl)}</p>}
        </>
      )}
      {stopp && <Aufhoeren text="Das war dein Versuch für heute. Die übrigen Aufgaben zählen als falsch." onNein={() => setStopp(false)} onJa={() => (setStopp(false), abgeben())} />}
    </Rahmen>
  );
}

function WortDesTages({ ctx, onClose }) {
  const [c, setC] = useState(null);
  const [offen, setOffen] = useState(null);
  const [ende, setEnde] = useState(null);
  const a = useAsync();
  useEffect(() => {
    a.run(async () => setC(await api('GET', '/api/lernen/challenge')));
  }, []);
  useNachladen('/api/lernen/challenge', !!ende, (x) => x.tag === ende.c.tag && x.wort.ich && setEnde({ ...ende, c: x }));
  const senden = (x) => {
    setOffen(x);
    a.run(async () => {
      const neu = await api('POST', '/api/lernen/challenge/wort', { ...x, tag: c.tag });
      setEnde({ c: neu, lohn: verbuchen(ctx, 'fachwort', { geschafft: x.geschafft }) });
      setOffen(null);
    });
  };
  if (offen) return <Abgeben art="fachwort" titel="Wort des Tages" a={a} onNochmal={() => senden(offen)} onClose={onClose} />;
  if (ende) {
    const { ich, liste } = ende.c.wort;
    return (
      <Ende art="fachwort" antje={{ settings: ctx.data.settings, pose: ich.geschafft ? 'pokal' : 'trost' }} titel={ich.geschafft ? `Geschafft im ${ich.versuche}. Versuch` : 'Morgen kommt ein neues Wort'} sieg={ich.geschafft} lohn={ende.lohn} onClose={onClose}>
        {liste.length > 1 && <Rangliste liste={liste} wert={(x) => (x.geschafft ? `${x.versuche}. Versuch` : 'nicht geschafft')} />}
      </Ende>
    );
  }
  if (!c)
    return (
      <Rahmen art="fachwort" titel="Wort des Tages" onZu={onClose}>
        {a.err ? <Status a={a} /> : <p className="muted">Lädt …</p>}
      </Rahmen>
    );
  return <Fachwort ctx={ctx} titel="Wort des Tages" schluessel={'tag:' + c.tag} onFertig={senden} />;
}

// ---------- Live-Quiz ----------
function LiveQuiz({ ctx, onClose }) {
  const [q, setQ] = useState(null);
  const [code, setCode] = useState('');
  const [lf, setLf] = useState('');
  const [jetzt, setJetzt] = useState(Date.now());
  const [wahl, setWahl] = useState(null); // { nr, o }
  const [stopp, setStopp] = useState(false);
  const [lohn, setLohn] = useState(null);
  const [weg, setWeg] = useState('');
  const [warnung, setWarnung] = useState(''); // Lernfeld aus einem anderen Beruf: erst fragen, dann beitreten
  useZurueck(() => setWarnung(''), { aktiv: !!warnung, ebene: 1 });
  const versatz = useRef(0); // Uhr des Servers minus eigene
  const a = useAsync();
  const nimm = (x) => {
    versatz.current = x.jetzt - Date.now();
    setQ(x);
  };
  const [info, setInfo] = useState(null); // { anzahl, fragen } vom Server ab 0.21.0, false: Server ist älter, null: noch unbekannt
  const [wunsch, setWunsch] = useState(10);
  useEffect(() => {
    api('GET', '/api/lernen/live').then(setInfo, (e) => e.status === 404 && setInfo(false));
  }, []);
  const lfs = useMemo(
    () => FIELDS.filter((f) => (info ? info.fragen[f.id] >= info.anzahl.min : ctx.allItems.filter((it) => it.lf === f.id && it.type === 'mc').length >= 15)),
    [ctx.allItems, info],
  );
  const fremde = info ? waehlbareBerufe(ctx.store).filter((b) => b.id !== BERUF.id).map((b) => ({ ...b, lfs: b.fields.filter((f) => info.fragen[f.id] >= info.anzahl.min) })).filter((b) => b.lfs.length) : [];
  const fremd = (id) => !!fieldById[id] && fieldById[id].beruf !== BERUF.id;
  const anzahlen = info ? liveAnzahlen(info.anzahl, info.fragen[lf] || 0) : [];
  const anzahl = anzahlen.filter((n) => n <= wunsch).pop() || anzahlen[0];
  const [mehrere, setMehrere] = useState(false); // Kann dieser Server verschiedene Berufe zusammen spielen lassen (ab 0.19.0)?
  useEffect(() => {
    if (waehlbareBerufe(ctx.store).length > 1) api('GET', '/api/lernen/freunde').then((f) => setMehrere(!!f.gemischt), () => {});
  }, []);
  const phase = q && q.phase;
  const ende = phase === 'ende'; // dann nur noch nachsehen, ob jemand eine neue Runde aufgemacht hat
  const aktiv = !!q && (!ende || !!info);
  useEffect(() => {
    if (!aktiv) return undefined;
    let aus = false;
    let fehler = 0;
    let t;
    const hole = async () => {
      try {
        const x = await api('GET', `/api/lernen/live/${q.code}`);
        if (!aus) nimm(x);
        fehler = 0;
      } catch (e) {
        if (e.status === 404 || e.status === 403) {
          if (ende) return;
          if (!aus) {
            setWeg('Das Quiz ist vorbei.');
            setQ(null);
          }
          return;
        }
        fehler++;
      }
      if (!aus) t = setTimeout(hole, fehler || ende ? 3000 : 1000);
    };
    t = setTimeout(hole, 1000);
    const u = ende ? 0 : setInterval(() => setJetzt(Date.now()), 100);
    return () => {
      aus = true;
      clearTimeout(t);
      clearInterval(u);
    };
  }, [aktiv, ende, q && q.code]);
  // Punkte einmal am Ende gutschreiben
  useEffect(() => {
    if (phase !== 'ende' || lohn) return;
    const ich = q.spieler.find((p) => p.ich);
    setLohn(verbuchen(ctx, 'live', { richtig: ich ? ich.richtig : 0, fehler: q.fehler || [] }));
  }, [phase]);
  useEffect(() => {
    if (phase === 'loesung' && q.antwort) klang(q.antwort.ok ? 'richtig' : 'falsch', ctx.data.settings);
  }, [phase, q && q.nr]);

  const verlassen = () => {
    if (q) api('POST', `/api/lernen/live/${q.code}/verlassen`, {}).catch(() => {});
    onClose();
  };
  const beitreten = (trotzdem) => {
    setWeg('');
    setWarnung('');
    a.run(async () => {
      try {
        nimm(await api('POST', `/api/lernen/live/${code}/beitreten`, trotzdem ? { trotzdem } : {}));
      } catch (e) {
        if (!/^beruf:/.test(e.grund || '')) throw e;
        setWarnung(e.grund.slice(6));
      }
    });
  };
  const nochmal = () =>
    a.run(async () => {
      const x = await api('POST', `/api/lernen/live/${q.code}/nochmal`, {});
      setLohn(null);
      setWahl(null);
      nimm(x);
    });
  const zeit = jetzt + versatz.current;

  if (!q)
    return (
      <Rahmen art="live" titel="Live-Quiz" onZu={onClose}>
        {weg && <p className="warn">{weg}</p>}
        <form
          className="card live-code"
          onSubmit={(e) => {
            e.preventDefault();
            beitreten();
          }}
        >
          <h2>Mitspielen</h2>
          <input inputMode="numeric" autoComplete="off" maxLength={5} aria-label="Code" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <button className="primary big" disabled={code.length !== 5 || a.busy}>
            Beitreten
          </button>
        </form>
        <div className="card live-code">
          <h2>Neues Quiz</h2>
          <p className="muted">{info ? '' : '10 Fragen. '}Alle antworten gleichzeitig, schnelle Antworten bringen mehr Punkte.</p>
          <select aria-label="Themen" value={lf} onChange={(e) => setLf(e.target.value)}>
            <option value="">Alle Themen</option>
            {mehrere && (
              <optgroup label="Für verschiedene Berufe">
                {BEREICHE.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </optgroup>
            )}
            <optgroup label={fremde.length ? 'Dein Beruf' : mehrere ? 'Nur für deinen Beruf' : 'Lernfelder'}>
              {lfs.map((f) => (
                <option key={f.id} value={f.id}>
                  {lfName(f.id)}
                </option>
              ))}
            </optgroup>
            {fremde.map((b) => (
              <optgroup key={b.id} label={`Anderer Beruf: ${b.kurz}`}>
                {b.lfs.map((f) => (
                  <option key={f.id} value={f.id}>
                    {lfName(f.id)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {fremd(lf) && <p className="wartet">Dieses Lernfeld gehört nicht zu deinem Beruf. Du kannst es spielen, aber vieles hast du vielleicht nie gelernt.</p>}
          {mehrere && !lf && <p className="muted small-text">Spielen verschiedene Berufe mit, kommen nur Fragen aus Technik, die beide lernen.</p>}
          {anzahl && (
            <>
              <div className="wahl-chips" role="radiogroup" aria-label="Anzahl der Fragen">
                {anzahlen.map((n) => (
                  <button key={n} role="radio" aria-checked={n === anzahl} className={'chip' + (n === anzahl ? ' an' : '')} onClick={() => setWunsch(n)}>
                    {n === info.fragen[lf] ? `Alle ${n}` : n}
                  </button>
                ))}
              </div>
              <p className="muted small-text">{anzahl} Fragen, höchstens {Math.ceil((anzahl * LIVE_SEK) / 60)} Minuten</p>
            </>
          )}
          {info === false && <p className="muted small-text">Mehr als 10 Fragen gehen ab Planer-Server 0.21.0.</p>}
          <button className="big" disabled={a.busy} onClick={() => (setWeg(''), a.run(async () => nimm(await api('POST', '/api/lernen/live', { ...(lf ? { lf } : {}), ...(anzahl ? { anzahl } : {}) }))))}>
            Quiz erstellen
          </button>
        </div>
        <Status a={a} />
        {warnung && (
          <div className="modal-bg" onClick={() => setWarnung('')}>
            <div className="modal" role="dialog" aria-modal="true" aria-label="Anderer Beruf" onClick={(e) => e.stopPropagation()}>
              <h2>Nicht dein Beruf</h2>
              <p>
                In diesem Quiz geht es um {lfName(warnung)}. Du kannst mitspielen, aber vieles hast du vielleicht nie gelernt.
              </p>
              <div className="actions">
                <button className="primary" autoFocus onClick={() => beitreten(true)}>
                  Trotzdem mitspielen
                </button>
                <button onClick={() => setWarnung('')}>Abbrechen</button>
              </div>
            </div>
          </div>
        )}
      </Rahmen>
    );

  if (phase === 'warten')
    return (
      <Rahmen art="live" titel="Live-Quiz" onZu={verlassen}>
        <div className="live-warten">
          <small className="muted">Code</small>
          <div className="live-zahl">{q.code}</div>
          <p className="muted">{q.runde > 1 ? 'Die anderen tippen auf „Nochmal spielen“ oder geben den Code ein.' : 'Die anderen öffnen Live-Quiz und geben den Code ein.'}</p>
          {q.lf && <p>{lfName(q.lf)}</p>}
          <h2>
            <Users size={18} /> {q.spieler.length} dabei
          </h2>
          <div className="wahl-chips">
            {q.spieler.map((p, i) => (
              <span key={i} className="chip">
                {p.ich ? 'Du' : p.name}
              </span>
            ))}
          </div>
          <p className="muted">
            {q.von} Fragen{q.anzahl > q.von ? '. Mehr gibt es dazu gerade nicht.' : ''}
          </p>
          {q.gemischt && <p className="muted">{spielVon('live').gemischt}</p>}
          {q.chef ? (
            <button className="primary big breit" disabled={q.spieler.length < 2 || a.busy} onClick={() => a.run(async () => nimm(await api('POST', `/api/lernen/live/${q.code}/starten`, {})))}>
              Starten
            </button>
          ) : (
            <p>
              <Radio size={16} /> Gleich geht es los.
            </p>
          )}
          <Status a={a} />
        </div>
      </Rahmen>
    );

  if (phase === 'ende') {
    const liste = mitPlatz(q.spieler);
    const { platz } = liste.find((p) => p.ich);
    const punkte = (p) => p.punkte.toLocaleString('de-DE');
    const gewertet = liste[0].punkte > 0; // ohne einen einzigen Punkt gewinnt niemand
    const sieg = gewertet && platz === 1;
    return lohn ? (
      <Ende
        art="live"
        antje={{ settings: ctx.data.settings, pose: sieg ? 'pokal' : 'trost' }}
        titel={sieg ? 'Gewonnen!' : gewertet ? `Platz ${platz} von ${liste.length}` : 'Diesmal ohne Punkte'}
        sieg={sieg}
        lohn={lohn}
        onClose={onClose}
        nochmal={info ? { onKlick: nochmal, busy: a.busy } : null}
        treppchen={gewertet && liste.length > 1 ? { liste, wert: punkte, settings: ctx.data.settings } : null}
      >
        <Rangliste liste={liste} wert={punkte} />
        {q.nochmal && (
          <p className="live-wartet" role="status">
            <Radio size={16} /> {q.nochmal.von} wartet auf die nächste Runde
          </p>
        )}
        <Status a={a} />
      </Ende>
    ) : null;
  }

  const bereit = phase === 'frage' && zeit < q.ab;
  const meine = q.antwort ? q.antwort.a : wahl && wahl.nr === q.nr ? wahl.o : undefined;
  const ich = q.spieler.find((p) => p.ich);
  return (
    <Rahmen art="live" rest={phase === 'frage' && !bereit && meine === undefined ? (q.bis - zeit) / 1000 : 0} titel={`Frage ${q.nr + 1} von ${q.von}`} onZu={() => setStopp(true)} balken={phase === 'frage' ? (bereit ? 1 : (q.bis - zeit) / 1000 / q.sek) : 0} rechts={<span className="chip">{ich.punkte.toLocaleString('de-DE')}</span>}>
      {bereit ? (
        <div className="live-bereit" key={q.nr}>
          <Trophy size={36} />
          <h2>{lfName(q.frage.lf)}</h2>
          <b key={Math.ceil((q.ab - zeit) / 1000)}>{Math.max(1, Math.ceil((q.ab - zeit) / 1000))}</b>
        </div>
      ) : (
        <Frage
          key={q.frage.id}
          ctx={ctx}
          f={q.frage}
          wahl={meine}
          loesung={phase === 'loesung' ? q.frage.a : undefined}
          onWahl={(o) => {
            setWahl({ nr: q.nr, o });
            klang('tipp', ctx.data.settings);
            api('POST', `/api/lernen/live/${q.code}/antwort`, { nr: q.nr, antwort: o }).then(nimm, () => setWahl(null));
          }}
        />
      )}
      {phase === 'frage' && !bereit && (
        <p className="muted" role="status">
          {q.spieler.filter((p) => p.geantwortet).length} von {q.spieler.length} haben geantwortet
        </p>
      )}
      {phase === 'loesung' && (
        <>
          <div className="live-ergebnis">
            <SpielAntje settings={ctx.data.settings} pose={q.antwort && q.antwort.ok ? 'richtig' : 'trost'} />
            <p className={'live-plus ' + (q.antwort && q.antwort.ok ? 'ok' : 'nein')} role="status">
              {q.antwort ? (q.antwort.ok ? `+${q.antwort.punkte}` : 'Falsch') : 'Keine Antwort'}
            </p>
          </div>
          {q.nr + 1 < q.von ? (
            <Rangliste liste={q.spieler.slice(0, 5)} wert={(p) => p.punkte.toLocaleString('de-DE')} />
          ) : (
            <p className="muted">Gleich kommt das Ergebnis.</p>
          )}
        </>
      )}
      {stopp && <Aufhoeren text="Du kannst danach nicht wieder einsteigen." onNein={() => setStopp(false)} onJa={verlassen} />}
    </Rahmen>
  );
}

// ---------- Tabu: ein Handy, zu zweit gemeinsam oder zwei Teams ----------
const TABU_SEK = 60;
const TABU_RUNDEN = 3;
function TabuArt({ art }) {
  const Symbol = art === 'pantomime' ? Hand : MessageCircle;
  return (
    <b className={`tabu-art ${art}`}>
      <Symbol size={18} aria-hidden="true" /> {TABU_ART[art].name}
    </b>
  );
}
function Tabu({ ctx, onClose }) {
  const mehrere = waehlbareBerufe(ctx.store).length > 1;
  const [gemischt, setGemischt] = useState(false); // nur Begriffe, die alle Berufe kennen
  const stapel = (g) => mische(TABU.filter(g ? gemeinsam : imLexikon));
  const [teams, setTeams] = useState(0); // 0: noch nicht gewählt, 1: gemeinsam, 2: zwei Teams
  const [zug, setZug] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [punkte, setPunkte] = useState([0, 0]);
  const [karten, setKarten] = useState(() => stapel(false));
  const [stopp, setStopp] = useState(false);
  const rest = useCountdown(TABU_SEK, laeuft ? zug : null, () => {
    setLaeuft(false);
    setZug((z) => z + 1);
    klang('fertig');
  });
  const team = teams === 2 ? zug % 2 : 0;
  const zuege = TABU_RUNDEN * teams;
  const karte = karten[0];
  const naechste = (n) => {
    setPunkte((p) => p.map((x, i) => (i === team ? x + n : x)));
    setKarten((k) => (k.length > 1 ? k.slice(1) : stapel(gemischt)));
  };
  const name = (i) => (teams === 2 ? `Team ${i + 1}` : 'Ihr');
  if (!teams)
    return (
      <Rahmen art="tabu" titel="Tabu" onZu={onClose}>
        <div className="spiel-start">
          <h1>Tabu</h1>
          <p>Eine Person erklärt Begriffe, die anderen raten. Jede Runde dauert {TABU_SEK} Sekunden. Auf jeder Karte steht, wie erklärt wird:</p>
          <ul className="tabu-arten">
            <li>
              <TabuArt art="pantomime" /> Nur zeigen, nicht sprechen.
            </li>
            <li>
              <TabuArt art="synonym" /> Mit anderen Worten erklären, ohne den Begriff oder die Wörter darunter zu sagen.
            </li>
          </ul>
          {mehrere && (
            <label className="schalter-zeile">
              <span>Nur Technik, die beide Berufe lernen</span>
              <input type="checkbox" className="ios-schalter" role="switch" checked={gemischt} onChange={(e) => (setGemischt(e.target.checked), setKarten(stapel(e.target.checked)))} />
            </label>
          )}
          <button className="primary big breit" onClick={() => setTeams(1)}>
            Zu zweit gemeinsam
          </button>
          <button className="big breit" onClick={() => setTeams(2)}>
            Zwei Teams, ab vier Personen
          </button>
        </div>
      </Rahmen>
    );
  if (zug >= zuege) {
    const gleich = punkte[0] === punkte[1];
    return (
      <Ende art="tabu" antje={{ settings: ctx.data.settings, pose: 'jubel' }} titel={teams === 1 ? `${punkte[0]} Punkte zusammen` : gleich ? 'Unentschieden' : `Team ${punkte[0] > punkte[1] ? 1 : 2} gewinnt!`} sieg lohn={{ xp: 0, truhen: [] }} onClose={onClose}>
        {teams === 2 && <Rangliste liste={[0, 1].map((i) => ({ name: name(i), p: punkte[i] })).sort((x, y) => y.p - x.p)} wert={(x) => x.p} />}
      </Ende>
    );
  }
  if (!laeuft)
    return (
      <Rahmen art="tabu" titel="Tabu" onZu={() => (zug ? setStopp(true) : onClose())} rechts={<span className="chip">{teams === 2 ? `${punkte[0]}:${punkte[1]}` : punkte[0]}</span>}>
        <div className="spiel-start">
          <h1>{teams === 2 ? `${name(team)} ist dran` : zug % 2 ? 'Jetzt erklärt die andere Person' : 'Wer erklärt?'}</h1>
          <p className="muted">
            Runde {Math.floor(zug / teams) + 1} von {TABU_RUNDEN}. Nur wer erklärt, schaut aufs Handy und sagt bei jeder Karte zuerst „Pantomime“ oder „Synonym“.
          </p>
          <button className="primary big breit" autoFocus onClick={() => setLaeuft(true)}>
            Los
          </button>
        </div>
        {stopp && <Aufhoeren text="Der Punktestand geht verloren." onNein={() => setStopp(false)} onJa={onClose} />}
      </Rahmen>
    );
  return (
    <Rahmen art="tabu" titel={name(team)} balken={rest / TABU_SEK} rest={rest} onZu={() => setStopp(true)} rechts={<span className="chip">{punkte[team]}</span>}>
      <div className="tabu-karte" key={karte.id}>
        <TabuArt art={karte.art} />
        <h1 lang="de">{karte.begriff}</h1>
        <p>{TABU_ART[karte.art].regel}</p>
        {karte.verboten.length > 0 && (
          <ul>
            {karte.verboten.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="stimmt-knoepfe drei">
        <button className="big nein" onClick={() => naechste(-1)}>
          Tabu
        </button>
        <button className="big" onClick={() => naechste(0)}>
          Weiter
        </button>
        <button className="big ja" onClick={() => naechste(1)}>
          <Check size={22} /> Erraten
        </button>
      </div>
      {stopp && <Aufhoeren text="Der Punktestand geht verloren." onNein={() => setStopp(false)} onJa={onClose} />}
    </Rahmen>
  );
}
