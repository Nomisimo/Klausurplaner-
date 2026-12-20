import React, { useState, useMemo } from 'react';
import { ArrowRight, Check, X, Sparkles } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { SELBST, START, modellAus, selbstStart, ausVerlauf, einstiegFrage, einstiegAntwort, niveau } from '../lernmodell.js';
import { review, Rating } from '../srs.js';
import { Bar, pct } from './ui.jsx';
import { Antje } from './Antje.jsx';

const FRAGEN = 10;
const MINUTEN = [10, 20, 30, 45, 60];

// Ersteinrichtung: Prüfungstag und Lernzeit, Selbsteinschätzung je Lernfeld, kurzer
// Einstufungstest. Gibt dem Lernmodell Startwerte, damit die ersten Runden passen.
export function Einstieg({ ctx, onDone }) {
  const { store, data, items, examDay } = ctx;
  const [schritt, setSchritt] = useState('start'); // start | selbst | test | fertig
  const [minuten, setMinuten] = useState(data.settings.minuten || 20);
  const [tag, setTag] = useState(examDay);
  const vorher = modellAus(data.settings);
  const [selbst, setSelbst] = useState(vorher.selbst || {});
  const [m, setM] = useState(null); // Modell während des Tests
  const [gefragt, setGefragt] = useState(() => new Set());
  const [frage, setFrage] = useState(null);
  const [gewaehlt, setGewaehlt] = useState(null);
  const [richtigN, setRichtigN] = useState(0);
  const [teilen, setTeilen] = useState(vorher.teilen ?? false);
  const [antje, setAntje] = useState(data.settings.antje ?? true);
  const verlaufN = useMemo(() => Object.values(data.state).filter((s) => s && s.lastRating).length, []);

  const optionen = useMemo(() => (frage ? [...frage.options].sort(() => Math.random() - 0.5) : []), [frage]);

  // Startmodell aus Selbsteinschätzung, darauf die bisherigen Antworten.
  function startModell() {
    const theta = { ...selbstStart(selbst) };
    const base = { ...vorher, theta: { ...vorher.theta, ...theta }, n: { ...vorher.n }, selbst };
    return verlaufN ? ausVerlauf(items, data.state, base).modell : base;
  }

  function testStarten() {
    const sm = startModell();
    setM(sm);
    const f = einstiegFrage(items, sm, new Set());
    if (!f) return fertig(sm);
    setFrage(f);
    setSchritt('test');
  }

  function antworten(o) {
    setGewaehlt(o);
    const richtig = o === frage.a;
    if (richtig) setRichtigN((n) => n + 1);
    setM((x) => einstiegAntwort(x, frage, richtig));
    const sid = frage.stateId || frage.id;
    store.put('state', sid, review(data.state[sid], richtig ? Rating.Good : Rating.Again, tag));
  }

  function weiter() {
    const g = new Set(gefragt).add(frage.id);
    setGefragt(g);
    setGewaehlt(null);
    const f = g.size < FRAGEN ? einstiegFrage(items, m, g) : null;
    if (!f) return fertig(m);
    setFrage(f);
  }

  function fertig(mod) {
    setM(mod);
    setSchritt('fertig');
  }

  function speichern(mod, extra = {}) {
    store.putSettings({
      examDay: tag,
      minuten,
      antje,
      modell: { ...mod, teilen, einstieg: { zeit: new Date().toISOString(), fragen: gefragt.size + (gewaehlt !== null ? 1 : 0), ...extra } },
    });
    onDone();
  }

  const ueberspringen = () => speichern(verlaufN ? ausVerlauf(items, data.state, vorher).modell : vorher, { uebersprungen: true });
  const spaeter = () => speichern(verlaufN ? ausVerlauf(items, data.state, vorher).modell : vorher, { uebersprungen: true, spaeter: true });

  return (
    <div className="session einstieg">
      <header className="s-top">
        <b>Einrichten</b>
        <div className="s-prog">
          <i style={{ width: { start: 10, selbst: 35, test: 40 + (gefragt.size / FRAGEN) * 50, fertig: 100 }[schritt] + '%' }} />
        </div>
        {schritt !== 'fertig' && (
          <>
            <button className="link" id="ein-spaeter" onClick={spaeter} title="Später fragen: auf der Startseite erscheint eine Erinnerung">
              Später
            </button>
            <button className="link" onClick={ueberspringen}>
              Überspringen
            </button>
          </>
        )}
      </header>
      <div className="s-body">
        {schritt === 'start' && (
          <>
            <h1>Willkommen</h1>
            <p>
              Die App schlägt dir Aufgaben vor, die zu deinem Stand passen: nicht zu leicht, nicht zu schwer, und so verteilt, dass du bis zur Prüfung alles
              einmal gesehen und oft genug wiederholt hast. Dafür braucht sie ein paar Startwerte. Das dauert etwa drei Minuten.
            </p>
            <div className="form">
              <label>
                Tag der schriftlichen Prüfung
                <input type="date" id="ein-tag" value={tag} onChange={(e) => e.target.value && setTag(e.target.value)} />
              </label>
              <div>
                <div className="muted">Wie viel Zeit hast du an einem normalen Tag?</div>
                <div className="skala" role="radiogroup" aria-label="Lernzeit pro Tag">
                  {MINUTEN.map((x) => (
                    <button key={x} role="radio" aria-checked={minuten === x} className={minuten === x ? 'on' : ''} onClick={() => setMinuten(x)}>
                      {x} Min.
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="antje-wahl">
              <label className="check">
                <input type="checkbox" id="ein-antje" checked={antje} onChange={(e) => setAntje(e.target.checked)} />
                <span>
                  <b>Mit Antje lernen</b> (optional): Das Walross Antje begleitet dich mit Sprüchen, zählt deine Lerntage am Stück und deine Punkte. Lässt sich
                  jederzeit in den Einstellungen abschalten.
                </span>
              </label>
              {antje && <Antje anlass="einstieg" klein />}
            </div>
            <div className="actions">
              <button className="primary big" onClick={() => setSchritt('selbst')}>
                Weiter <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {schritt === 'selbst' && (
          <>
            <h1>Wie schätzt du dich ein?</h1>
            <p className="muted">
              Ein Tipp je Lernfeld reicht. Was du nicht einschätzen kannst, lässt du leer.
              {verlaufN > 0 && ` Deine bisherigen ${verlaufN} Antworten rechnet die App zusätzlich ein.`}
            </p>
            <div className="selbst">
              {FIELDS.map((f) => (
                <div className="selbst-row" key={f.id}>
                  <span className="lbl">
                    <b>{fieldLabel(f)}</b> {f.title}
                  </span>
                  <div className="skala" role="radiogroup" aria-label={`${fieldLabel(f)} ${f.title}`}>
                    {SELBST.map((s) => (
                      <button
                        key={s.wert}
                        role="radio"
                        aria-checked={selbst[f.id] === s.wert}
                        className={selbst[f.id] === s.wert ? 'on' : ''}
                        title={s.text}
                        onClick={() => setSelbst((x) => ({ ...x, [f.id]: x[f.id] === s.wert ? undefined : s.wert }))}
                      >
                        {s.text}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="actions">
              <button className="primary big" onClick={testStarten}>
                Kurztest mit {FRAGEN} Fragen <ArrowRight size={18} />
              </button>
              <button onClick={() => fertig(startModell())}>Ohne Test weiter</button>
            </div>
          </>
        )}

        {schritt === 'test' && frage && (
          <>
            <div className="ctx">
              <span className="ctx-lf">
                Frage {gefragt.size + 1} von {FRAGEN} · {fieldLabel(FIELDS.find((f) => f.id === frage.lf))}
              </span>
              <span className="ctx-topic">Thema: {frage.topic}</span>
            </div>
            <h1 className="q">{frage.q}</h1>
            <div className="mc">
              {optionen.map((o, i) => (
                <button
                  key={o}
                  disabled={gewaehlt !== null}
                  className={gewaehlt === null ? '' : o === frage.a ? 'right' : o === gewaehlt ? 'wrong' : 'dim'}
                  onClick={() => antworten(o)}
                >
                  <span className="key">{i + 1}</span> {o}
                </button>
              ))}
            </div>
            <div className="actions">
              {gewaehlt === null ? (
                <button onClick={() => antworten('')}>Weiß ich nicht</button>
              ) : (
                <>
                  <span className={gewaehlt === frage.a ? 'okmsg' : 'error'}>{gewaehlt === frage.a ? 'Richtig.' : 'Nicht ganz.'}</span>
                  <button className="primary" autoFocus onClick={weiter}>
                    Weiter <ArrowRight size={18} />
                  </button>
                </>
              )}
            </div>
          </>
        )}

        {schritt === 'fertig' && m && (
          <>
            <h1>
              <Sparkles size={22} /> Dein Startpunkt
            </h1>
            {gefragt.size + (gewaehlt !== null ? 1 : 0) > 0 && (
              <p>
                Im Kurztest hattest du {richtigN} von {gefragt.size + (gewaehlt !== null ? 1 : 0)} richtig.
              </p>
            )}
            <p className="muted">Chance auf eine mittelschwere Prüfungsaufgabe je Lernfeld. Das passt sich mit jeder Antwort an.</p>
            <div className="rows">
              {FIELDS.map((f) => {
                const t = m.theta[f.id] ?? START;
                return (
                  <div className="row" key={f.id}>
                    <span className="lbl">{fieldLabel(f)}</span>
                    <Bar value={niveau(t)} />
                    <span className="num">{pct(niveau(t))}</span>
                  </div>
                );
              })}
            </div>
            {store.mode === 'server' && (
              <label className="check">
                <input type="checkbox" checked={teilen} onChange={(e) => setTeilen(e.target.checked)} />
                <span>
                  Anonym helfen, die Schwierigkeit der Aufgaben zu messen: Die App schickt je Antwort nur Aufgaben-ID, richtig oder falsch, Zeit und
                  ungefähren Stand, ohne Namen oder Konto. Jederzeit unter Heute → Einstellungen abschaltbar.
                </span>
              </label>
            )}
            <div className="actions">
              <button className="primary big" onClick={() => speichern(m)}>
                <Check size={18} /> Los geht’s
              </button>
              <button className="link" onClick={() => setSchritt('selbst')}>
                <X size={16} /> Einschätzung ändern
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
