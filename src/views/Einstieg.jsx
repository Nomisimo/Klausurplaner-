import React, { useState, useMemo } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { START, modellAus, ausVerlauf, einstiegFrage, einstiegAntwort, einstiegRest, niveau } from '../lernmodell.js';
import { review, Rating } from '../srs.js';
import { Bar, pct } from './ui.jsx';
import { Antje } from './Antje.jsx';
import { LokaleKiEinstellung } from '../components/LokaleKi.jsx';
import { fx } from './Formel.jsx';

const MINUTEN = [10, 20, 30, 45, 60];

// Ersteinrichtung: Prüfungstag, Lernzeit, Antje, Töne, Daten teilen, lokales Sprachmodell,
// dann der Einstufungstest (keine Selbsteinschätzung mehr). Gibt dem Lernmodell Startwerte, damit die ersten Runden passen.
export function Einstieg({ ctx, onDone }) {
  const { store, data, items, examDay } = ctx;
  const [schritt, setSchritt] = useState('start'); // start | test | fertig
  const [minuten, setMinuten] = useState(data.settings.minuten || 20);
  const [tag, setTag] = useState(examDay);
  const vorher = modellAus(data.settings);
  const [m, setM] = useState(null); // Modell während des Tests
  const [gefragt, setGefragt] = useState(() => new Set());
  const [frage, setFrage] = useState(null);
  const [gewaehlt, setGewaehlt] = useState(null);
  const [richtigN, setRichtigN] = useState(0);
  const [teilen, setTeilen] = useState(vorher.teilen ?? false);
  const [antje, setAntje] = useState(data.settings.antje ?? true);
  const [toene, setToene] = useState(data.settings.toene !== false);
  const verlaufN = useMemo(() => Object.values(data.state).filter((s) => s && s.lastRating).length, []);

  const rest = m ? einstiegRest(items, m, gefragt.size + (gewaehlt !== null ? 1 : 0)).rest : 0;
  const optionen = useMemo(() => (frage ? [...frage.options].sort(() => Math.random() - 0.5) : []), [frage]);

  // Startmodell: bisherige Antworten, falls es welche gibt. Unsicherheit je Lernfeld neu.
  function startModell() {
    const base = { ...vorher, theta: { ...vorher.theta }, n: { ...vorher.n }, sigma: {} };
    return verlaufN ? ausVerlauf(items, data.state, base).modell : base;
  }

  function testStarten() {
    const sm = startModell();
    setM(sm);
    setGefragt(new Set());
    setRichtigN(0);
    setGewaehlt(null);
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
    const f = einstiegRest(items, m, g.size).fertig ? null : einstiegFrage(items, m, g);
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
      toene,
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
          <i style={{ width: { start: 10, test: 15 + (gefragt.size / Math.max(1, gefragt.size + rest)) * 80, fertig: 100 }[schritt] + '%' }} />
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
              einmal gesehen und oft genug wiederholt hast. Dafür macht sie mit dir einen kurzen Test, der sich deinen Antworten anpasst: 12 bis 24 Fragen, etwa fünf Minuten.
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
            <div className="card einstellungen einstieg-optionen">
              <label className="schalter-zeile">
                <span>Töne und Vibration beim Antworten</span>
                <input type="checkbox" className="ios-schalter" role="switch" id="ein-toene" checked={toene} onChange={(e) => setToene(e.target.checked)} />
              </label>
              {store.mode === 'server' && (
                <label className="schalter-zeile">
                  <span>
                    Anonym helfen, die Schwierigkeit der Aufgaben zu messen
                    <small className="muted"> (nur Aufgaben-ID, richtig oder falsch, Zeit, ohne Namen oder Konto)</small>
                  </span>
                  <input type="checkbox" className="ios-schalter" role="switch" id="ein-teilen" checked={teilen} onChange={(e) => setTeilen(e.target.checked)} />
                </label>
              )}
              <LokaleKiEinstellung ctx={ctx} />
              <small className="muted">Alles lässt sich später unter Profil → Meine Einstellungen ändern.</small>
            </div>
            <div className="actions">
              <button className="primary big" onClick={testStarten}>
                Einstufungstest starten <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {schritt === 'test' && frage && (
          <>
            <div className="ctx">
              <span className="ctx-lf">
                Frage {gefragt.size + 1}
                {rest > 0 ? ` · noch etwa ${rest}` : ''} · {fieldLabel(FIELDS.find((f) => f.id === frage.lf))}
              </span>
              <span className="ctx-topic">Thema: {frage.topic}</span>
            </div>
            <h1 className="q">{fx(frage.q)}</h1>
            <div className="mc">
              {optionen.map((o, i) => (
                <button
                  key={o}
                  disabled={gewaehlt !== null}
                  className={gewaehlt === null ? '' : o === frage.a ? 'right' : o === gewaehlt ? 'wrong' : 'dim'}
                  onClick={() => antworten(o)}
                >
                  <span className="key">{i + 1}</span> <span>{fx(o)}</span>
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
                  {gefragt.size >= 7 && (
                    <button className="link" onClick={() => fertig(m)}>
                      Reicht für jetzt
                    </button>
                  )}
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
            <div className="actions">
              <button className="primary big" onClick={() => speichern(m)}>
                <Check size={18} /> Los geht’s
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
