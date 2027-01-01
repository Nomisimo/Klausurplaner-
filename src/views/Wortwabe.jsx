import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Delete, Lightbulb, Shuffle } from 'lucide-react';
import { fx } from './Formel.jsx';
import { Rahmen, Aufhoeren, Ende, useCountdown, verbuchen } from './Spiel.jsx';
import { trefferKlang } from '../components/SpielBuehne.jsx';
import { klang } from '../klang.js';
import { mische, satzZu } from '../spiele.js';
import { wischen } from '../wischen.js';
import { MIN_LAENGE, pruefeWort, summe, zielFuer, stufeBei, plaetze, naechsteWabe, wabeVon, alleBuchstaben, STUFEN } from '../waben.js';

// Spielfeld. Mit sek läuft die Uhr (gegen Freunde), sonst geht es ohne Zeit um die nächste Stufe.
// start: schon gefundene Wörter, onStand: nach jedem neuen Wort, onZu: schließen ohne Abgeben (nur allein)
export function Wabe({ ctx, wabe, sek, start = [], onStand, onFertig, onZu }) {
  const [gefunden, setGefunden] = useState(start); // neueste zuerst
  const [text, zeigeText] = useState('');
  const eingabe = useRef(''); // beim Wischen kommen mehrere Buchstaben, bevor neu gezeichnet wird
  const setText = (t) => {
    eingabe.current = t;
    zeigeText(t);
  };
  const [aussen, setAussen] = useState(wabe.aussen);
  const [meldung, setMeldung] = useState(null); // { nr, ok, text }
  const [tipp, setTipp] = useState(false);
  const [stopp, setStopp] = useState(false);
  const aus = useRef(false);
  const punkte = summe(wabe, gefunden);
  const ziel = useMemo(() => zielFuer(wabe), [wabe]);
  const stufe = stufeBei(punkte, ziel);
  const abgeben = () => {
    if (aus.current) return;
    aus.current = true;
    onFertig({ punkte, woerter: gefunden.length, sek: sek || 0, gefunden });
  };
  const rest = useCountdown(sek, sek ? 0 : null, abgeben);
  const melde = (ok, t) => setMeldung((m) => ({ nr: m ? m.nr + 1 : 0, ok, text: t }));

  const taste = (c) => {
    if (aus.current || stopp) return;
    if (c === 'WEG') return setText(eingabe.current.slice(0, -1));
    if (c !== 'ENTER') {
      setMeldung(null);
      return eingabe.current.length < 20 ? setText(eingabe.current + c) : undefined;
    }
    const wort = eingabe.current;
    if (!wort) return undefined;
    const p = pruefeWort(wabe, wort, gefunden);
    setText('');
    if (!p.ok) {
      melde(false, p.text);
      return klang('falsch', ctx.data.settings);
    }
    const neu = [wort, ...gefunden];
    setGefunden(neu);
    if (onStand) onStand(neu);
    melde(true, `${p.alle ? 'Alle Buchstaben! ' : p.fach ? 'Fachbegriff! ' : ''}+${p.punkte}`);
    return trefferKlang(true, p.alle || p.fach ? 3 : 0, ctx.data.settings);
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
      else if (c === wabe.mitte || wabe.aussen.includes(c)) tasteRef.current(c);
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [wabe]);

  const orte = plaetze(aussen.length);
  const felder = [{ c: wabe.mitte, ort: [0, 0], mitte: true }, ...aussen.map((c, i) => ({ c, ort: orte[i] }))];
  return (
    <Rahmen
      art="waben"
      titel="Wortwabe"
      balken={sek ? rest / sek : undefined}
      rest={sek ? rest : 0}
      onZu={() => (onZu ? onZu() : setStopp(true))}
      rechts={<span className="chip">{punkte} {punkte === 1 ? 'Punkt' : 'Punkte'}</span>}
    >
      <div className="wabe-spiel">
        <div className="wabe-stand">
          {!sek && (
            <div className="wabe-stufe">
              <b>{stufe.name}</b>
              <span className="wabe-stufen" role="img" aria-label={`Stufe ${stufe.nr + 1} von ${STUFEN.length}`}>
                {STUFEN.slice(1).map((s, i) => {
                  const von = Math.ceil(STUFEN[i].ab * ziel);
                  return <i key={s.name} style={{ '--voll': Math.max(0, Math.min(1, (punkte - von) / (Math.ceil(s.ab * ziel) - von))) }} />;
                })}
              </span>
              <small className="muted">{stufe.naechste ? `noch ${stufe.naechste - punkte}` : 'geschafft'}</small>
            </div>
          )}
          <ul className="plain wabe-woerter" aria-label={`${gefunden.length} Wörter gefunden`}>
            {gefunden.map((w) => (
              <li key={w} className={alleBuchstaben(wabe, w) || wabe.fach.has(w) ? 'fach' : ''}>
                {w}
              </li>
            ))}
          </ul>
          {tipp && <p className="tipp wort-satz">{fx(satzZu(wabe.eintrag.text, wabe.wort).replace(new RegExp(wabe.wort, 'gi'), '▁▁▁'))}</p>}
        </div>
        <div className="wabe-eingabe" role="status">
          {text ? (
            <b>{[...text].map((c, i) => <span key={i} className={c === wabe.mitte ? 'mitte' : ''}>{c}</span>)}</b>
          ) : (
            meldung && (
              <em key={meldung.nr} className={meldung.ok ? 'ok' : 'nein'}>
                {meldung.text}
              </em>
            )
          )}
        </div>
        <Felder felder={felder} n={aussen.length} onTipp={taste} onGewischt={() => eingabe.current.length >= MIN_LAENGE && taste('ENTER')} />
        <div className="wabe-knoepfe">
          <button className="rund" aria-label="Tipp zum gesuchten Fachbegriff" aria-pressed={tipp} onClick={() => setTipp(!tipp)}>
            <Lightbulb size={20} />
          </button>
          <button className="rund" aria-label="Buchstaben mischen" onClick={() => setAussen(mische(aussen))}>
            <Shuffle size={20} />
          </button>
          <button className="rund" aria-label="Löschen" disabled={!text} onClick={() => taste('WEG')}>
            <Delete size={20} />
          </button>
          <button className="primary big" disabled={!text} onClick={() => taste('ENTER')}>
            <Check size={20} /> Prüfen
          </button>
        </div>
        {!sek && gefunden.length > 0 && (
          <button className="link wabe-fertig" onClick={abgeben}>
            Wabe abschließen
          </button>
        )}
      </div>
      {stopp && <Aufhoeren text="Was du gefunden hast, zählt." onNein={() => setStopp(false)} onJa={abgeben} />}
    </Rahmen>
  );
}

// Die Wabe zum Tippen und Wischen. onTipp(c): ein Buchstabe, onGewischt: Finger nach dem Wischen losgelassen
function Felder({ felder, n, onTipp, onGewischt }) {
  const box = useRef(null);
  const w = useRef(null); // laufendes Wischen
  const gewischt = useRef(false); // der Klick danach zählt nicht als Tippen
  const [spur, setSpur] = useState(null); // { an: [Feld], punkte: [[x, y]], finger }
  const tun = useRef({});
  tun.current = { onTipp, onGewischt };

  const stopp = () => {
    if (w.current) clearInterval(w.current.takt);
    w.current = null;
    setSpur(null);
  };
  useEffect(() => stopp, []);

  const runter = (e) => {
    if (w.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    gewischt.current = false;
    const r = box.current.getBoundingClientRect();
    // left und top sind bei allen Feldern die Mitte der Wabe, verschoben wird mit translate
    const { offsetLeft: x, offsetTop: y, offsetWidth: breite, offsetHeight: hoehe } = box.current.querySelector('.wabe-feld');
    const orte = felder.map((f) => [x + f.ort[0] * breite, y + f.ort[1] * hoehe]);
    const lauf = { id: e.pointerId, r, an: [], finger: null };
    lauf.w = wischen(orte, hoehe * 0.4, (i) => {
      lauf.an.push(i);
      tun.current.onTipp(felder[i].c);
    });
    lauf.zeigen = () => lauf.w.aktiv() && setSpur({ an: [...lauf.an], punkte: lauf.an.map((i) => orte[i]), finger: lauf.finger });
    lauf.takt = setInterval(() => {
      lauf.w.uhr(performance.now());
      lauf.zeigen();
    }, 50);
    w.current = lauf;
    zieh(e);
  };
  const zieh = (e) => {
    const l = w.current;
    if (!l || e.pointerId !== l.id) return;
    const alle = e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : [];
    for (const p of alle.length ? alle : [e]) {
      l.finger = [p.clientX - l.r.left, p.clientY - l.r.top];
      l.w.punkt(...l.finger, performance.now());
    }
    if (l.w.aktiv() && !gewischt.current) {
      gewischt.current = true;
      box.current.setPointerCapture(l.id); // die Maus darf auch neben die Wabe geraten
    }
    l.zeigen();
  };
  const hoch = (e) => {
    const l = w.current;
    if (!l || e.pointerId !== l.id) return;
    const fertig = e.type === 'pointerup' && l.w.ende();
    stopp();
    if (fertig) tun.current.onGewischt();
  };
  return (
    <div ref={box} className={'wabe n' + n} onPointerDown={runter} onPointerMove={zieh} onPointerUp={hoch} onPointerCancel={hoch}>
      {felder.map((f, i) => (
        <button
          key={i}
          className={'wabe-feld' + (f.mitte ? ' mitte' : '') + (spur && spur.an.includes(i) ? ' an' : '')}
          style={{ '--x': f.ort[0], '--y': f.ort[1] }}
          aria-label={f.mitte ? `${f.c}, Mitte` : f.c}
          onClick={(e) => (e.detail === 0 || !gewischt.current) && onTipp(f.c)}
        >
          {/* gleichseitiges Sechseck mit runden Ecken: so ist der Abstand in jede Richtung gleich */}
          <svg viewBox="0 0 120 104" aria-hidden="true">
            <path d="M109.8 44.2Q114.3 52 109.8 59.8L91.6 91.2Q87.1 99 78.1 99L41.9 99Q32.9 99 28.4 91.2L10.2 59.8Q5.7 52 10.2 44.2L28.4 12.8Q32.9 5 41.9 5L78.1 5Q87.1 5 91.6 12.8z" />
          </svg>
          <b>{f.c}</b>
        </button>
      ))}
      {spur && (
        <svg className="wabe-spur" aria-hidden="true">
          <polyline points={[...spur.punkte, spur.finger].filter(Boolean).map((p) => p.join(',')).join(' ')} />
        </svg>
      )}
    </div>
  );
}

// Allein: ohne Zeit. Die angefangene Wabe bleibt auf dem Gerät liegen, schon gespielte kommen zuletzt wieder.
const schluessel = (store) => 'wortwabe' + (store.konto && store.konto.id ? ':' + store.konto.id : '');
function laden(store) {
  try {
    const s = JSON.parse(localStorage.getItem(schluessel(store))) || {};
    const liste = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string') : []);
    return { wort: s.wort, gefunden: liste(s.gefunden), fertig: liste(s.fertig) };
  } catch (e) {
    return { gefunden: [], fertig: [] };
  }
}
function sichern(store, s) {
  try {
    localStorage.setItem(schluessel(store), JSON.stringify(s));
  } catch (e) {
    /* ohne Speicher gilt es bis zum Schließen */
  }
}

export function WabeAllein({ ctx, onClose }) {
  const [spiel, setSpiel] = useState(() => {
    const s = laden(ctx.store);
    const alt = s.wort && wabeVon(s.wort);
    return alt ? { wabe: alt, gefunden: s.gefunden.filter((w) => alt.woerter.has(w)), fertig: s.fertig } : { wabe: naechsteWabe(s.fertig), gefunden: [], fertig: s.fertig };
  });
  const [ende, setEnde] = useState(null);
  const { wabe, fertig } = spiel;
  if (ende) {
    const da = ende.gefunden.includes(wabe.wort);
    return (
      <Ende
        art="waben"
        antje={{ settings: ctx.data.settings, pose: da ? 'pokal' : 'jubel' }}
        titel={`${stufeBei(ende.punkte, zielFuer(wabe)).name} mit ${ende.punkte} ${ende.punkte === 1 ? 'Punkt' : 'Punkten'}`}
        sieg={da}
        lohn={ende.lohn}
        onClose={onClose}
        nochmal={{
          onKlick: () => {
            setSpiel({ wabe: naechsteWabe(ende.fertig), gefunden: [], fertig: ende.fertig });
            setEnde(null);
          },
        }}
      >
        <div className="card wabe-loesung">
          <small className="muted">{da ? 'Fachbegriff gefunden' : 'Der Fachbegriff war'}</small>
          <b>{wabe.wort}</b>
          <p>{fx(satzZu(wabe.eintrag.text, wabe.wort))}</p>
        </div>
      </Ende>
    );
  }
  return (
    <Wabe
      key={wabe.wort}
      ctx={ctx}
      wabe={wabe}
      start={spiel.gefunden}
      onStand={(gefunden) => sichern(ctx.store, { wort: wabe.wort, gefunden, fertig })}
      onZu={onClose}
      onFertig={(x) => {
        const neu = [...fertig.filter((w) => w !== wabe.wort), wabe.wort];
        sichern(ctx.store, { fertig: neu });
        setEnde({ ...x, fertig: neu, lohn: verbuchen(ctx, 'waben', { richtig: x.woerter }) });
      }}
    />
  );
}
