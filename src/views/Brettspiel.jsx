import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Plus, X } from 'lucide-react';
import { fx } from './Formel.jsx';
import { Rahmen, Frage, Ende, verbuchen } from './Spiel.jsx';
import { Rangliste } from './Freunde.jsx';
import { BrettFreunde } from './BrettFreunde.jsx';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { Brett, FigurBild, Wuerfel, FIGUR_IDS, warte, useLebt } from '../components/Brett.jsx';
import { ruhig, trefferKlang } from '../components/SpielBuehne.jsx';
import { BUEHNE, KABELWEG, PUNKTE } from '../brett/punkte.js';
import { klang } from '../klang.js';
import { waehlbareBerufe } from '../beruf.js';
import { BERUF, berufVonLf } from '../data/curriculum.js';
import { ZIEL, FRAGE_PLUS, MIN_SPIELER, MAX_SPIELER, PANNEN, MERKEN, bereichVon, passt, neuesSpiel, wuerfeln, ziehen, antworten, weiter, schritte, platzierung, brauchbar } from '../brettspiel.js';

export const TITEL = 'Der Weg zur Show';

// Ein angefangenes Spiel bleibt auf diesem Gerät liegen, bis es zu Ende ist
const schluessel = (store) => 'brettspiel' + (store.konto && store.konto.id ? ':' + store.konto.id : '');
function laden(store) {
  try {
    const s = JSON.parse(localStorage.getItem(schluessel(store)));
    return brauchbar(s) ? s : null;
  } catch (e) {
    return null;
  }
}
// Zuletzt gestellte Fragen, auch über das Ende eines Spiels hinaus
const gestellt = (store) => {
  try {
    const l = JSON.parse(localStorage.getItem(schluessel(store) + ':fragen'));
    return Array.isArray(l) ? l : [];
  } catch (e) {
    return [];
  }
};
function sichern(store, s) {
  try {
    if (s && s.benutzt) localStorage.setItem(schluessel(store) + ':fragen', JSON.stringify(s.benutzt.slice(-MERKEN)));
    if (s && s.sieger === null) localStorage.setItem(schluessel(store), JSON.stringify(s));
    else localStorage.removeItem(schluessel(store));
  } catch (e) {
    /* ohne Speicher gilt es bis zum Schließen */
  }
}

// id: Partie gegen Freunde auf dem Server, sonst an einem Handy
export const Brettspiel = ({ id, ...rest }) => (id ? <BrettFreunde key={id} id={id} {...rest} /> : <EinHandy {...rest} />);

// Brettspiel an einem Handy, 2 bis 6 Personen reihum
function EinHandy({ ctx, onClose }) {
  const [spiel, setSpiel] = useState(null);
  const [lohn, setLohn] = useState(null);
  const [nr, setNr] = useState(0);
  const start = (s) => {
    sichern(ctx.store, s);
    setLohn(null);
    setNr(nr + 1);
    setSpiel(s);
  };
  if (!spiel) return <Start ctx={ctx} onStart={start} onClose={onClose} />;
  if (lohn) {
    const l = platzierung(spiel);
    return (
      <Ende
        art="brett"
        antje={{ settings: ctx.data.settings, pose: 'jubel' }}
        titel="Showtime!"
        text={`${spiel.spieler[spiel.sieger].name} steht als Erstes auf der Bühne.`}
        sieg
        lohn={lohn}
        onClose={onClose}
        nochmal={{ onKlick: () => start(neuesSpiel(spiel.spieler, spiel.benutzt)) }}
      >
        <Rangliste liste={l} wert={(p) => (p.feld === ZIEL ? 'Bühne' : `Feld ${p.feld}`)} />
      </Ende>
    );
  }
  return (
    <Partie
      key={nr}
      ctx={ctx}
      spiel={spiel}
      setSpiel={(s) => {
        sichern(ctx.store, s);
        setSpiel(s);
      }}
      onFertig={(s) => setLohn(verbuchen(ctx, 'brett', s.spieler[0]))}
      onClose={onClose}
    />
  );
}

// Aufgaben je Beruf. Der eigene kommt wie überall aus ctx, die anderen liegen mit im Bestand vom Server.
const aufgabenFuer = (ctx, beruf) => (!beruf || beruf === BERUF.id ? ctx.allItems : (ctx.store.tasks || []).filter((it) => berufVonLf(it.lf) === beruf && !it.verborgen));

// ---------- Start: wer spielt mit? ----------
function Start({ ctx, onStart, onClose }) {
  const [frei, setFrei] = useState(null);
  const alt = useMemo(() => laden(ctx.store), []);
  const berufe = useMemo(() => waehlbareBerufe(ctx.store).filter((b) => b.id === BERUF.id || aufgabenFuer(ctx, b.id).some(passt)), []);
  const neu = (i, figur) => ({ name: '', platzhalter: `Person ${i + 1}`, figur, beruf: BERUF.id });
  const [liste, setListe] = useState(() => [neu(0, FIGUR_IDS[0]), neu(1, FIGUR_IDS[1])]);
  const aendern = (i, mehr) => setListe(liste.map((p, k) => (k === i ? { ...p, ...mehr } : p)));
  const freieFigur = (ab) => {
    for (let k = 1; k <= FIGUR_IDS.length; k++) {
      const id = FIGUR_IDS[(ab + k + FIGUR_IDS.length) % FIGUR_IDS.length];
      if (!liste.some((p) => p.figur === id)) return id;
    }
    return null;
  };
  const los = () => onStart(neuesSpiel(liste.map((p, i) => ({ ...p, name: p.name.trim() || `Person ${i + 1}` })), gestellt(ctx.store)));
  return (
    <Rahmen art="brett" titel={TITEL} onZu={onClose} className="brettspiel">
      <Brett frei={frei} spieler={[]} orte={[]} kamera="start" />
      <div className="brett-frei" ref={setFrei} />
      <div className="brett-leiste voll">
        {alt && (
          <div className="brett-weiter">
            <span>
              <b>Angefangenes Spiel</b>
              <small className="muted">{alt.spieler.map((p) => p.name).join(', ')}</small>
            </span>
            <button className="primary" onClick={() => onStart(alt)}>
              Weiterspielen
            </button>
          </div>
        )}
        <h2>Wer spielt mit?</h2>
        <ul className="plain brett-personen">
          {liste.map((p, i) => (
            <li key={i}>
              <button className="brett-figurwahl" aria-label={`Andere Figur für ${p.name || `Person ${i + 1}`}`} onClick={() => aendern(i, { figur: freieFigur(FIGUR_IDS.indexOf(p.figur)) || p.figur })}>
                <FigurBild id={p.figur} />
              </button>
              <input aria-label={`Name von Person ${i + 1}`} placeholder={`Person ${i + 1}`} maxLength={14} value={p.name} onChange={(e) => aendern(i, { name: e.target.value })} />
              {berufe.length > 1 && (
                <select aria-label={`Beruf von ${p.name || `Person ${i + 1}`}`} value={p.beruf} onChange={(e) => aendern(i, { beruf: e.target.value })}>
                  {berufe.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id === 'vt' ? 'VT' : b.kurz}
                    </option>
                  ))}
                </select>
              )}
              {liste.length > MIN_SPIELER && i > 0 && (
                <button className="icon-btn" aria-label={`${p.name || `Person ${i + 1}`} entfernen`} onClick={() => setListe(liste.filter((_, k) => k !== i))}>
                  <X size={20} />
                </button>
              )}
            </li>
          ))}
        </ul>
        {liste.length < MAX_SPIELER && (
          <button className="breit" onClick={() => setListe([...liste, neu(liste.length, freieFigur(-1))])}>
            <Plus size={18} /> Person dazu
          </button>
        )}
        <p className="muted">Reicht das Handy nach jedem Zug weiter. Person 1 bist du: Für deine richtigen Antworten gibt es XP.</p>
        <button className={(alt ? '' : 'primary ') + 'big breit'} onClick={los}>
          {alt ? 'Neues Spiel' : 'Los geht’s'}
        </button>
      </div>
    </Rahmen>
  );
}

// ---------- Figuren bewegen ----------
// felder: wo sie am Anfang stehen
export function useFiguren(felder, settings) {
  const lebt = useLebt();
  const [orte, setOrte] = useState(() => felder.map((f) => ({ f })));
  const [sprung, setSprung] = useState(0);
  const rueck = (i, o) => setOrte((l) => l.map((x, k) => (k === i ? o : x)));
  // Figur Punkt für Punkt bewegen
  async function gehe(i, punkte, ms, huepfen) {
    if (ruhig()) return rueck(i, punkte[punkte.length - 1]);
    for (const o of punkte) {
      if (!lebt.current) return undefined;
      rueck(i, o);
      if (huepfen) {
        setSprung((n) => n + 1);
        klang('tipp', settings);
      }
      await warte(ms);
    }
    setSprung(0);
    return undefined;
  }
  // Person i von Feld a nach Feld b
  async function zeigeWeg(i, a, b, art) {
    if (a === b) return;
    if (art === 'sprung') await gehe(i, [{ f: b }], 120);
    else if (art === 'kabel') await gehe(i, [...KABELWEG[a].map((q) => ({ p: q })), { f: b }], 90);
    else if (art === 'leiter') await gehe(i, [1, 2, 3, 4, 5].map((k) => ({ p: PUNKTE[a].map((v, n) => v + ((PUNKTE[b][n] - v) * k) / 6) })).concat({ f: b }), 190, true);
    else await gehe(i, schritte(a, b).map((f) => ({ f })), 300, true);
    if (b === ZIEL && lebt.current) {
      await gehe(i, [{ p: BUEHNE }], 420, true);
      klang('fertig', settings);
      if (!ruhig()) await warte(900);
    }
  }
  return { orte, sprung, zeigeWeg, lebt };
}

// ---------- Die Partie ----------
function Partie({ ctx, spiel, setSpiel, onFertig, onClose }) {
  const [frei, setFrei] = useState(null);
  const { settings } = ctx.data;
  const { orte, sprung, zeigeWeg, lebt } = useFiguren(spiel.spieler.map((p) => p.feld), settings);
  const [zug, setZug] = useState(null); // läuft gerade: { augen, nr, rollt }
  const nr = useRef(0);
  const laeuft = useRef(false);
  const { dran, ereignis } = spiel;
  const p = spiel.spieler[dran];
  const it = useMemo(() => (ereignis && ereignis.art === 'frage' ? [...ctx.allItems, ...(ctx.store.tasks || [])].find((x) => x.id === ereignis.id) : null), [ereignis && ereignis.id]);

  async function einzeln(fn) {
    if (laeuft.current) return;
    laeuft.current = true;
    try {
      await fn();
    } finally {
      laeuft.current = false;
    }
  }
  const schluss = (s) => {
    if (!lebt.current) return;
    setZug(null);
    setSpiel(s);
    if (s.sieger !== null) onFertig(s);
  };

  const wurf = () =>
    einzeln(async () => {
      const augen = wuerfeln();
      const neu = ziehen(spiel, augen, aufgabenFuer(ctx, p.beruf));
      const danach = neu.ereignis && neu.ereignis.art === 'frei' ? weiter(neu) : neu;
      setZug({ augen, nr: ++nr.current, rollt: true });
      klang('tipp', settings);
      await warte(ruhig() ? 700 : 1350);
      if (!lebt.current) return;
      setZug({ augen, nr: nr.current, rollt: false, ring: neu.spieler[dran].feld });
      await warte(ruhig() ? 0 : 500);
      await zeigeWeg(dran, p.feld, neu.spieler[dran].feld);
      if (!ruhig()) await warte(danach === neu ? 250 : 650);
      schluss(danach);
    });
  const ausfuehren = () =>
    einzeln(async () => {
      const neu = weiter(spiel);
      setZug({ still: true });
      await zeigeWeg(dran, p.feld, neu.spieler[dran].feld, ereignis.art);
      if (!ruhig()) await warte(450);
      schluss(neu);
    });
  const antwort = (o) => {
    trefferKlang(o === it.a, 0, settings);
    setSpiel(antworten(spiel, o, it.a));
  };
  // Aufgabe inzwischen gelöscht: Feld ohne Frage weiterspielen
  useEffect(() => {
    if (ereignis && ereignis.art === 'frage' && !it) setSpiel(weiter({ ...spiel, ereignis: { art: 'frei' } }));
  }, [ereignis, it]);

  const kamera = (zug && !zug.rollt) || ereignis ? orte[dran] : 'alles';
  const ring = zug && zug.ring !== undefined ? zug.ring : null;
  let leiste;
  if (zug || !ereignis) leiste = <Dran p={p} zug={zug} ausgesetzt={spiel.ausgesetzt.map((i) => spiel.spieler[i].name)} onWurf={wurf} />;
  else if (ereignis.art === 'frage') leiste = it && <FrageFeld ctx={ctx} p={p} e={ereignis} it={it} onWahl={antwort} onWeiter={ausfuehren} />;
  else leiste = <Ereignis p={p} e={ereignis} onWeiter={ausfuehren} />;
  return (
    <Rahmen art="brett" titel={TITEL} onZu={onClose} className="brettspiel">
      <Brett frei={frei} spieler={spiel.spieler} orte={orte} dran={dran} sprung={sprung} kamera={kamera} ring={ring} />
      <Spielstand spieler={spiel.spieler} orte={orte} dran={dran} />
      <div className="brett-frei" ref={setFrei}>
        {zug && zug.augen && <Wuerfel augen={zug.augen} nr={zug.nr} liegt={!zug.rollt} />}
      </div>
      <p className="nur-vorlesen" role="status">
        {zug && zug.augen && !zug.rollt ? `${p.name} hat eine ${zug.augen} gewürfelt` : ''}
      </p>
      {leiste}
    </Rahmen>
  );
}

export const Spielstand = ({ spieler, orte, dran }) => (
  <ul className={'plain brett-stand' + (spieler.length > 4 ? ' viele' : '')} aria-label="Spielstand">
    {spieler.map((x, i) => (
      <li key={i} className={(i === dran ? 'an' : '') + (x.raus ? ' raus' : '')} aria-current={i === dran || undefined}>
        <FigurBild id={x.figur} groesse={null} />
        <b aria-label={`${x.name}: Feld ${x.feld}`}>{orte[i].f ?? x.feld}</b>
      </li>
    ))}
  </ul>
);

// Wer ist dran? Solange der Würfel rollt oder die Figur läuft, bleibt die Leiste gleich hoch stehen.
export function Dran({ p, zug, ausgesetzt, onWurf, titel = `${p.name} ist dran`, children }) {
  return (
    <div className="brett-leiste">
      <div className="brett-zeile">
        <FigurBild id={p.figur} groesse={54} />
        <div>
          <b>{titel}</b>
          <small className="muted">{ausgesetzt.length && !zug ? `${ausgesetzt.join(', ')}: Kaffeepause` : p.feld ? `Feld ${p.feld}, noch ${ZIEL - p.feld} bis zur Show` : 'Am Start'}</small>
        </div>
      </div>
      <button className="primary big breit" disabled={!!zug} onClick={onWurf}>
        <Dices size={24} /> Würfeln
      </button>
      {children}
    </div>
  );
}

export function FrageFeld({ ctx, p, e, it, onWahl, onWeiter, hinweis }) {
  const bereich = bereichVon(p.feld);
  const offen = e.wahl === undefined;
  const leiste = useRef(null);
  useEffect(() => {
    const l = leiste.current;
    if (!offen && l) l.scrollTo({ top: l.scrollHeight, behavior: ruhig() ? 'auto' : 'smooth' });
  }, [offen]);
  return (
    <div className="brett-leiste voll" ref={leiste}>
      <div className="brett-zeile klein">
        <FigurBild id={p.figur} groesse={32} />
        <b className="grow">{p.name}</b>
        <span className="brett-bereich" style={{ background: bereich.farbe }}>
          {bereich.name}
        </span>
      </div>
      <Frage ctx={ctx} f={{ id: it.id, topic: it.topic, q: it.q, a: it.a, optionen: e.optionen }} wahl={e.wahl} loesung={offen ? undefined : it.a} onWahl={onWahl} />
      {offen ? (
        hinweis || <p className="muted mitte">Richtig: {FRAGE_PLUS} Felder vor</p>
      ) : (
        <div className="brett-loesung">
          <p role="status" className={e.ok ? 'ok' : 'nein'}>
            <b>{e.ok ? 'Richtig!' : 'Leider falsch'}</b>
            <span>{e.ok ? `${FRAGE_PLUS} Felder vor` : 'Du bleibst stehen'}</span>
          </p>
          {it.erkl && <p className="muted">{fx(it.erkl)}</p>}
          <button className="primary big breit" ref={(b) => b && b.focus({ preventScroll: true })} onClick={onWeiter}>
            Weiter
          </button>
        </div>
      )}
    </div>
  );
}

const felder = (n) => (Math.abs(n) === 1 ? 'Ein Feld' : `${['', '', 'Zwei', 'Drei'][Math.abs(n)]} Felder`) + (n < 0 ? ' zurück.' : ' vor.');
// du: gegen Freunde spielt man selbst, an einem Handy steht der Name da
export function Ereignis({ p, e, onWeiter, du }) {
  const karte = e.art === 'panne' ? PANNEN[e.karte] : null;
  const x = {
    leiter: { bild: 'antje_087_vt_truss_schraubenschluessel', titel: 'Abkürzung!', text: `${du ? 'Du kletterst' : `${p.name} klettert`} von Feld ${p.feld} auf Feld ${e.nach}.`, knopf: 'Hochklettern' },
    kabel: { bild: 'antje_141_fehler_kabel_knaeuel', titel: 'Kabelsalat!', text: `${du ? 'Du rutschst' : `${p.name} rutscht`} am Kabel zurück, von Feld ${p.feld} auf Feld ${e.nach}.`, knopf: 'Zurückrutschen' },
    pause: { bild: 'antje_159_kaffeepause_case_fisch', titel: 'Kaffeepause', text: `${du ? 'Du setzt' : `${p.name} setzt`} eine Runde aus.`, knopf: 'Weiter' },
    panne: karte && { bild: karte.um > 0 ? 'antje_027_doppelter_daumen_hoch' : 'antje_028_sanfter_facepalm', titel: karte.titel, text: `${karte.text} ${felder(karte.um)}`, knopf: 'Weiter' },
  }[e.art];
  return (
    <div className="brett-leiste voll brett-ereignis">
      <AntjeFigur id={x.bild} />
      <h1>{x.titel}</h1>
      <p>{x.text}</p>
      <button className="primary big breit" autoFocus onClick={onWeiter}>
        {x.knopf}
      </button>
    </div>
  );
}
