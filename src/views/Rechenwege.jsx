// Rechenwege: je Rechenweg Mini-Lektion, geführte Schritte, freies Üben und gemischtes Üben,
// bei dem man erst erkennen muss, welcher Rechenweg passt.
import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Play, Shuffle, Check, X, BookOpen, Footprints, Calculator, Lightbulb, AlertTriangle, FileText } from 'lucide-react';
import { fx, FormelKurz, FormelBlock, groesse } from './Formel.jsx';
import { GRUPPEN } from '../data/rechenwege.js';
import {
  RECHENWEGE,
  rechenwegByKey,
  fortschritt,
  stufeVon,
  anteil,
  faellig,
  STUFEN,
  GEFUEHRT_NOETIG,
  SICHER_TAGE,
  sichereTage,
  lektionGelesen,
  gefuehrtGeschafft,
  freiGerechnet,
  erkannt,
  freieRunde,
  aufgabenZu,
  gemischteAufgabe,
  gemischteAuswahl,
  formelStufe,
  seiteVon,
} from '../rechenwege.js';
import { Diagram } from './Diagram.jsx';
import { Grafik } from './Grafik.jsx';
import { pruefe, ergebnisAus, zeigeErgebnis } from '../ergebnis.js';
import { instanz, mitStandard } from '../dynamisch.js';
import { Bar } from './ui.jsx';
import { useTastatur } from '../tastatur.js';

// Feste Zufallsquelle für das Beispiel in der Lektion (bleibt beim erneuten Öffnen gleich)
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function StufenChip({ p }) {
  const s = stufeVon(p);
  const text = s === 'frei' ? `Frei ${Math.min(SICHER_TAGE, sichereTage(p))}/${SICHER_TAGE}` : s === 'gefuehrt' ? `Geführt ${p.gefuehrt || 0}/${GEFUEHRT_NOETIG}` : STUFEN[s].name;
  return <span className={'rw-chip rw-' + s}>{s === 'sicher' ? <Check size={13} /> : null} {text}</span>;
}

export function Rechenwege({ ctx }) {
  useTastatur();
  const [offen, setOffen] = useState(null); // key
  const [gemischt, setGemischt] = useState(false);
  const s = ctx.data.settings;
  if (gemischt) return <Gemischt ctx={ctx} onBack={() => setGemischt(false)} />;
  if (offen) return <RechenwegSeite ctx={ctx} r={rechenwegByKey[offen]} onBack={() => setOffen(null)} />;

  const sicher = RECHENWEGE.filter((r) => stufeVon(fortschritt(s, r.key)) === 'sicher').length;
  const { da, faell } = gemischteAuswahl(s);
  return (
    <div className="stack-v rechenwege">
      <h1 className="page">Rechenwege</h1>
      <p className="muted">
        Alle Rechnungen aus allen Lernfeldern Schritt für Schritt: erst eine kurze Lektion, dann geführt in Schritten, dann frei mit neuen Zahlen. Sicher ist ein Rechenweg, wenn du ihn an {SICHER_TAGE} Tagen frei und ohne Formel-Hilfe gelöst hast.
      </p>
      <div className="card rw-kopf">
        <div>
          <b>
            {sicher} von {RECHENWEGE.length}
          </b>{' '}
          Rechenwegen sicher
          <Bar value={sicher / RECHENWEGE.length} />
        </div>
        <button className="primary" id="rw-gemischt" disabled={da.length < 2} onClick={() => setGemischt(true)}>
          <Shuffle size={18} /> Gemischt üben{faell.length ? ` (${faell.length} fällig)` : ''}
        </button>
        {da.length < 2 && <small className="muted">Gemischt üben geht, sobald du zwei Rechenwege geführt geschafft hast. Dann musst du selbst erkennen, welcher passt.</small>}
      </div>
      {GRUPPEN.map((g) => (
        <section key={g.id}>
          <h2 className="rw-gruppe">{g.name}</h2>
          <ul className="list card rw-liste">
            {RECHENWEGE.filter((r) => r.gruppe === g.id).map((r) => {
              const p = fortschritt(s, r.key);
              return (
                <li key={r.key}>
                  <button className="rw-zeile" id={'rw-' + r.key} onClick={() => setOffen(r.key)}>
                    <span className="rw-name">
                      <b>{r.name}</b>
                      <FormelKurz formel={r.formel} />
                      <Bar value={anteil(p)} />
                    </span>
                    <span className="rw-rechts">
                      {faellig(p) ? <span className="rw-chip rw-faellig">wieder fällig</span> : <StufenChip p={p} />}
                      <ChevronRight size={18} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function FormelBox({ r, settings, mitZeichen = true }) {
  const seite = seiteVon(settings, r);
  return (
    <div className="formula rw-formel">
      <FormelBlock formel={r.formel} zeichen={mitZeichen && r.zeichen} />
      <span className="page">{seite ? `Formelsammlung S. ${seite}` : 'Seite in der Formelsammlung: Profil → Meine Einstellungen → Formelsammlung'}</span>
    </div>
  );
}

function RechenwegSeite({ ctx, r, onBack }) {
  const s = ctx.data.settings;
  const p = fortschritt(s, r.key);
  const stufe = stufeVon(p);
  const [modus, setModus] = useState(stufe === 'lektion' ? 'lektion' : 'start'); // start | lektion | gefuehrt
  const blaetter = useMemo(() => aufgabenZu(ctx.items, r.key), [ctx.items, r.key]);
  const beispiel = useMemo(() => r.gen(seeded(r.key.length * 7919 + 17)), [r.key]);

  if (modus === 'gefuehrt') return <Gefuehrt ctx={ctx} r={r} onBack={() => setModus('start')} />;

  const frei = () => ctx.startSession(`Rechenweg: ${r.name}`, freieRunde(ctx.items, r, 5));
  return (
    <div className="stack-v rechenweg">
      <button className="link zurueck" onClick={onBack}>
        <ChevronLeft size={18} /> Alle Rechenwege
      </button>
      <h1 className="page">{r.name}</h1>
      <div className="rw-stufen" aria-label="Stufen">
        {['lektion', 'gefuehrt', 'frei', 'sicher'].map((x) => (
          <span key={x} className={'rw-stufe' + (STUFEN[x].nr < STUFEN[stufe].nr || stufe === 'sicher' ? ' fertig' : x === stufe ? ' jetzt' : '')}>
            {STUFEN[x].nr}. {STUFEN[x].name}
          </span>
        ))}
      </div>

      {modus === 'lektion' || stufe === 'lektion' ? (
        <div className="card lektion">
          <h2>
            <BookOpen size={18} /> Worum geht es?
          </h2>
          <p>{r.idee}</p>
          {r.diagram && <Diagram type={r.diagram} data={{}} />}
          <h3>Formel</h3>
          <FormelBox r={r} settings={s} />
          <h3>So gehst du vor</h3>
          <ol className="rw-vorgehen">
            {r.vorgehen.map((v, i) => (
              <li key={i}>{fx(v)}</li>
            ))}
          </ol>
          <h3>Beispiel</h3>
          <div className="rw-beispiel">
            <p>{fx(beispiel.q)}</p>
            <ol>
              {beispiel.schritte.map((st, i) => (
                <li key={i}>
                  <span className="muted">{fx(st.t)}:</span> {fx(st.art === 'wahl' ? st.optionen[0] : st.loesung, { schritte: true })}
                </li>
              ))}
            </ol>
          </div>
          <h3>
            <AlertTriangle size={16} /> Typische Fehler
          </h3>
          <ul className="rw-fehler">
            {r.fehler.map((f, i) => (
              <li key={i}>{fx(f)}</li>
            ))}
          </ul>
          {r.merke && (
            <p className="rw-merke">
              <Lightbulb size={16} /> {fx(r.merke)}
            </p>
          )}
          <button
            className="primary big breit"
            id="rw-verstanden"
            onClick={() => {
              lektionGelesen(ctx.store, r.key);
              setModus('gefuehrt');
            }}
          >
            <Footprints size={18} /> Verstanden, jetzt geführt üben
          </button>
        </div>
      ) : (
        <>
          <FormelBox r={r} settings={s} />
          <div className="card rw-aktionen">
            <button className={stufe === 'gefuehrt' ? 'primary' : ''} id="rw-gefuehrt" onClick={() => setModus('gefuehrt')}>
              <Footprints size={18} /> Geführt in Schritten {stufe === 'gefuehrt' ? `(${p.gefuehrt || 0}/${GEFUEHRT_NOETIG})` : ''}
            </button>
            <button className={stufe === 'frei' || stufe === 'sicher' ? 'primary' : ''} id="rw-frei" disabled={stufe === 'gefuehrt'} onClick={frei}>
              <Calculator size={18} /> Frei rechnen, 5 Aufgaben
            </button>
            {stufe === 'gefuehrt' && <small className="muted">Frei rechnen geht nach {GEFUEHRT_NOETIG} geführten Aufgaben ohne Fehler.</small>}
            {stufe === 'frei' && (
              <small className="muted">
                Sicher an {Math.min(SICHER_TAGE, sichereTage(p))} von {SICHER_TAGE} Tagen. Zählt nur ohne „Formel zeigen“.
              </small>
            )}
            <button className="link" onClick={() => setModus('lektion')}>
              <BookOpen size={16} /> Lektion nochmal ansehen
            </button>
          </div>
        </>
      )}

      {blaetter.length > 0 && (
        <div className="card">
          <h2>
            <FileText size={18} /> Aus den Arbeitsblättern ({blaetter.length})
          </h2>
          <p className="muted klein">Diese Aufgaben kommen beim freien Rechnen dran, mit wechselnden Zahlen.</p>
          <ul className="rw-blaetter">
            {blaetter.map((it) => (
              <li key={it.id}>
                <span>{fx(mitStandard(it).q.slice(0, 110))}…</span>
                {it.quelle && <small className="muted">{it.quelle}</small>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// Eine Zahl prüfen: zwei Versuche, dann die Lösung
function ZahlSchritt({ st, onFertig }) {
  const [eingabe, setEingabe] = useState('');
  const [versuche, setVersuche] = useState(0);
  const [hinweis, setHinweis] = useState('');
  function pruefen(e) {
    e.preventDefault();
    const r = pruefe(eingabe, { wert: st.wert, einheit: st.einheit || '', toleranz: 0.02 });
    if (r.leer) return;
    if (r.ok) return onFertig(true, eingabe);
    if (versuche >= 1) return onFertig(false, eingabe);
    setVersuche(1);
    setHinweis(r.hinweis || 'Stimmt noch nicht. Prüf Formel, Einheiten und Komma, dann versuch es nochmal.');
  }
  return (
    <form className="ergebnis rw-fuss" onSubmit={pruefen}>
      <label htmlFor="rw-in">
        {fx(st.t)}
        {st.einheit && !st.t.includes(` in ${st.einheit}`) ? ` (in ${st.einheit})` : ''}
      </label>
      <div className="row">
        <input id="rw-in" autoFocus inputMode="decimal" autoComplete="off" value={eingabe} placeholder={st.einheit ? `z. B. 12,5 ${st.einheit}` : 'z. B. 1,5'} onChange={(e) => setEingabe(e.target.value)} />
        <button className="primary" type="submit">
          Prüfen
        </button>
      </div>
      {hinweis && <p className="error">{hinweis}</p>}
    </form>
  );
}

function Gefuehrt({ ctx, r, onBack }) {
  const [g, setG] = useState(() => r.gen());
  const [i, setI] = useState(0);
  const [erg, setErg] = useState([]); // { ok, eingabe }
  const s = ctx.data.settings;
  const p = fortschritt(s, r.key);
  const fertig = i >= g.schritte.length;
  const fehlerfrei = erg.every((e) => e.ok);
  const st = g.schritte[i];

  function weiter(ok, eingabe) {
    const neu = [...erg, { ok, eingabe }];
    setErg(neu);
    setI(i + 1);
    if (i + 1 >= g.schritte.length && neu.every((e) => e.ok)) gefuehrtGeschafft(ctx.store, r.key);
  }
  function neueAufgabe() {
    setG(r.gen());
    setI(0);
    setErg([]);
  }
  const jetzt = (p.gefuehrt || 0) + 0;
  return (
    <div className={'stack-v rechenweg gefuehrt' + (!fertig && st.art === 'zahl' ? ' mit-fuss' : '')}>
      <button className="link zurueck" onClick={onBack}>
        <ChevronLeft size={18} /> {r.name}
      </button>
      <h1 className="page">Geführt: {r.name}</h1>
      <div className="card">
        <p className="q-klein">{fx(g.q)}</p>
        {r.diagram && <Diagram type={r.diagram} data={g.d} />}
        <div className="rw-gegeben">
          <div>
            <b>Gegeben</b>
            {g.gegeben.map(([k, v]) => (
              <span key={k}>
                {fx(k)} = {fx(v)}
              </span>
            ))}
          </div>
          <div>
            <b>Gesucht</b>
            <span>{fx(g.gesucht)}</span>
          </div>
        </div>
        <FormelBox r={r} settings={s} mitZeichen={false} />
      </div>
      <ol className="rw-schritte">
        {g.schritte.slice(0, i).map((x, k) => (
          <li key={k} className={erg[k].ok ? 'ok' : 'falsch'}>
            <span className="rw-schritt-titel">
              {erg[k].ok ? <Check size={15} /> : <X size={15} />} {fx(x.t)}
            </span>
            <span>{fx(x.art === 'wahl' ? x.optionen[0] : x.loesung, { schritte: true })}</span>
            {x.art === 'wahl' && <small className="muted">{fx(x.loesung)}</small>}
            {!erg[k].ok && x.art === 'zahl' && <small className="muted">Deine Eingabe: {erg[k].eingabe}</small>}
          </li>
        ))}
        {!fertig && (
          <li className="aktiv" key={'a' + i}>
            <span className="rw-schritt-titel">
              Schritt {i + 1} von {g.schritte.length}
            </span>
            {st.art === 'wahl' ? <WahlSchritt st={st} onFertig={weiter} /> : <ZahlSchritt key={i} st={st} onFertig={weiter} />}
          </li>
        )}
      </ol>
      {fertig && (
        <div className={'card rw-ende ' + (fehlerfrei ? 'gut' : '')}>
          {fehlerfrei ? (
            <p>
              <b>Alle Schritte richtig.</b> {jetzt >= GEFUEHRT_NOETIG ? 'Jetzt kannst du frei rechnen.' : `Noch ${GEFUEHRT_NOETIG - jetzt} geführte Aufgabe${GEFUEHRT_NOETIG - jetzt > 1 ? 'n' : ''} ohne Fehler, dann geht es frei weiter.`}
            </p>
          ) : (
            <p>
              <b>Fast.</b> Schau dir die rot markierten Schritte an und versuch eine neue Aufgabe. Zählt nur, wenn alle Schritte stimmen.
            </p>
          )}
          <p className="muted">Lösung: {fx(g.a, { schritte: true })}</p>
          <div className="actions">
            <button className="primary" id="rw-neu" onClick={neueAufgabe}>
              <Play size={18} /> Nächste Aufgabe
            </button>
            <button onClick={onBack}>Fertig</button>
          </div>
        </div>
      )}
    </div>
  );
}

function WahlSchritt({ st, onFertig }) {
  const opts = useMemo(() => [...st.optionen].sort(() => Math.random() - 0.5), [st]);
  const [gewaehlt, setGewaehlt] = useState(null);
  return (
    <div className="mc">
      <p>{fx(st.t)}</p>
      {opts.map((o) => (
        <button
          key={o}
          disabled={!!gewaehlt}
          className={!gewaehlt ? '' : o === st.optionen[0] ? 'right' : o === gewaehlt ? 'wrong' : 'dim'}
          onClick={() => {
            setGewaehlt(o);
            setTimeout(() => onFertig(o === st.optionen[0], o), o === st.optionen[0] ? 500 : 1400);
          }}
        >
          {fx(o)}
        </button>
      ))}
    </div>
  );
}

// Gemischt: erst den Rechenweg erkennen, dann ausrechnen. Formel je nach Lernstand.
function Gemischt({ ctx, onBack }) {
  const s = ctx.data.settings;
  const neu = () => {
    const x = gemischteAufgabe(ctx.items, s);
    if (!x) return null;
    const it = instanz(x.it);
    return { ...x, it, erg: it.ergebnis && Number.isFinite(Number(it.ergebnis.wert)) ? { ...it.ergebnis, wert: Number(it.ergebnis.wert) } : ergebnisAus(it) };
  };
  const [a, setA] = useState(neu);
  const [wahl, setWahl] = useState(null);
  const [formel, setFormel] = useState(false);
  const [eingabe, setEingabe] = useState('');
  const [check, setCheck] = useState(null);
  const [zahl, setZahl] = useState({ n: 0, ok: 0 });
  if (!a) return null;
  const { r, it, optionen, erg } = a;
  const p = fortschritt(s, r.key);
  const fs = formelStufe(p);
  const seite = seiteVon(s, r);

  function waehle(x) {
    setWahl(x.key);
    erkannt(ctx.store, r.key, x.key === r.key);
  }
  function pruefen(e) {
    e.preventDefault();
    const c = pruefe(eingabe, erg);
    if (c.leer) return;
    setCheck(c);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    freiGerechnet(ctx.store, r.key, c.ok, formel);
    setZahl((z) => ({ n: z.n + 1, ok: z.ok + (c.ok && wahl === r.key ? 1 : 0) }));
  }
  function weiter() {
    setA(neu());
    setWahl(null);
    setFormel(false);
    setEingabe('');
    setCheck(null);
  }
  return (
    <div className={'stack-v rechenweg gemischt' + (erg && wahl && !check ? ' mit-fuss' : '')}>
      <button className="link zurueck" onClick={onBack}>
        <ChevronLeft size={18} /> Alle Rechenwege
      </button>
      <h1 className="page">Gemischt üben</h1>
      <p className="muted klein">
        {zahl.n ? `${zahl.ok} von ${zahl.n} richtig erkannt und gerechnet. ` : ''}Wie in der Prüfung: Erst erkennen, welcher Rechenweg passt.
      </p>
      <div className="card">
        {it.kontext && <p className="pre">{fx(it.kontext)}</p>}
        <p className="q-klein">{fx(it.q)}</p>
        <Grafik it={it} loesung={!!check} />
        {it.quelle && <small className="muted">{it.quelle}</small>}
      </div>
      <div className="mc">
        <p>
          <b>1.</b> Welcher Rechenweg passt?
        </p>
        {optionen.map((x) => (
          <button key={x.key} disabled={!!wahl} className={!wahl ? '' : x.key === r.key ? 'right' : x.key === wahl ? 'wrong' : 'dim'} onClick={() => waehle(x)}>
            {x.name}
          </button>
        ))}
      </div>
      {wahl && (
        <>
          {fs === 'zeigen' || formel ? (
            <FormelBox r={r} settings={s} mitZeichen={false} />
          ) : (
            <div className="formula rw-formel-zu">
              {fs === 'seite' && <span className="page">{seite ? `Formel in der Formelsammlung S. ${seite}` : `Formel: ${r.name} in deiner Formelsammlung`}</span>}
              {!check && (
                <button className="small" id="rw-formel-zeigen" onClick={() => setFormel(true)}>
                  Formel zeigen
                </button>
              )}
              <small className="muted">Ohne Hilfe zählt es für „sicher“.</small>
            </div>
          )}
          {erg && (
            <form className={'ergebnis' + (check ? '' : ' rw-fuss')} onSubmit={pruefen}>
              <label htmlFor="rw-erg">
                <b>2.</b> Dein Ergebnis{erg.groesse && <> für {groesse(erg.groesse)}</>}
                {erg.einheit ? ` in ${erg.einheit}` : ''}
              </label>
              <div className="row">
                <input id="rw-erg" inputMode="decimal" autoComplete="off" value={eingabe} disabled={!!check} onChange={(e) => setEingabe(e.target.value)} />
                {!check && (
                  <button className="primary" type="submit">
                    Prüfen
                  </button>
                )}
              </div>
            </form>
          )}
        </>
      )}
      {check && (
        <div className="solution">
          {check.ok ? <p className="ok-text">Richtig.</p> : <p className="error">Richtig ist {zeigeErgebnis(erg)}. {check.hinweis}</p>}
          <p>{fx(it.a, { schritte: true })}</p>
          <button className="primary" id="rw-weiter" onClick={weiter}>
            Nächste Aufgabe
          </button>
        </div>
      )}
      {!erg && wahl && (
        <div className="solution">
          <p>{fx(it.a, { schritte: true })}</p>
          <button className="primary" onClick={weiter}>
            Nächste Aufgabe
          </button>
        </div>
      )}
    </div>
  );
}

