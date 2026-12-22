import React, { useState, useMemo } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { modellAus, ausVerlauf } from '../lernmodell.js';
import { EINSTIEG, neuerTest, naechsteFrage, antwort, stand, ergebnis, uebernehmen } from '../einstufung.js';
import { review, Rating } from '../srs.js';
import { pct } from './ui.jsx';
import { Antje } from './Antje.jsx';
import { LokaleKiEinstellung } from '../components/LokaleKi.jsx';
import { fx } from './Formel.jsx';

const MINUTEN = [10, 20, 30, 45, 60];
const KUERZLICH = 30 * 86400000; // so lange kommt eine beantwortete Aufgabe nicht im Test

// Ersteinrichtung: Prüfungstag, Lernzeit, Antje, Töne, Daten teilen, lokales Sprachmodell,
// dann der Einstufungstest (keine Selbsteinschätzung mehr). Gibt dem Lernmodell Startwerte, damit die ersten Runden passen.
export function Einstieg({ ctx, onDone }) {
  const { store, data, lernItems: items, examDay } = ctx;
  const [schritt, setSchritt] = useState('start'); // start | test | fertig
  const [minuten, setMinuten] = useState(data.settings.minuten || 20);
  const [tag, setTag] = useState(examDay);
  const vorher = modellAus(data.settings);
  const [test, setTest] = useState(null);
  const [bis, setBis] = useState(0); // „Genauer messen“: weiter bis zu dieser Anzahl
  const [frage, setFrage] = useState(null);
  const [gewaehlt, setGewaehlt] = useState(null);
  const [teilen, setTeilen] = useState(vorher.teilen ?? false);
  const [antje, setAntje] = useState(data.settings.antje ?? true);
  const [toene, setToene] = useState(data.settings.toene !== false);
  // Startmodell: das bisherige, sonst aus schon beantworteten Aufgaben (Lernstand älter als das Modell).
  const basis = useMemo(() => (Object.keys(vorher.n).length ? vorher : ausVerlauf(items, data.state, vorher).modell), []);
  // Kürzlich beantwortete Aufgaben meiden, sonst misst der Test nur das Kurzzeitgedächtnis.
  const meiden = useMemo(() => {
    const grenze = Date.now() - KUERZLICH;
    return new Set(items.filter((it) => new Date(data.state[it.stateId || it.id]?.last || 0).getTime() > grenze).map((it) => it.id));
  }, []);

  const n = test ? test.antworten.length : 0;
  const richtigN = test ? test.antworten.filter((a) => a.richtig).length : 0;
  const rest = useMemo(() => (test ? stand(test, bis).rest : 0), [test, bis]);
  const werte = useMemo(() => (test && schritt === 'fertig' ? ergebnis(test) : []), [test, schritt]);
  const optionen = useMemo(() => (frage ? [...frage.options].sort(() => Math.random() - 0.5) : []), [frage]);

  // Nächste Frage zeigen oder, wenn es genau genug ist oder keine Frage mehr gibt, das Ergebnis.
  function frageOderErgebnis(t, ende) {
    const f = stand(t, ende).fertig ? null : naechsteFrage(items, t, { meiden });
    setGewaehlt(null);
    setFrage(f);
    setSchritt(f ? 'test' : 'fertig');
  }

  function testStarten() {
    const t = neuerTest(basis);
    setTest(t);
    frageOderErgebnis(t, bis);
  }

  function antworten(o) {
    setGewaehlt(o);
    const richtig = o === frage.a;
    setTest((t) => antwort(t, frage, richtig));
    const sid = frage.stateId || frage.id;
    store.put('state', sid, review(data.state[sid], richtig ? Rating.Good : Rating.Again, tag));
  }

  function genauer() {
    const ende = n + EINSTIEG.mehr;
    setBis(ende);
    frageOderErgebnis(test, ende);
  }

  function speichern(mod, zusatz = {}) {
    store.putSettings({
      examDay: tag,
      minuten,
      antje,
      toene,
      modell: { ...mod, teilen, einstieg: { zeit: new Date().toISOString(), fragen: n, ...zusatz } },
    });
    onDone();
  }

  const ueberspringen = () => speichern(basis, { uebersprungen: true });
  const spaeter = () => speichern(basis, { uebersprungen: true, spaeter: true });

  return (
    <div className="session einstieg">
      <header className="s-top">
        <b>Einrichten</b>
        <div className="s-prog">
          <i style={{ width: { start: 10, test: 15 + (n / Math.max(1, n + rest)) * 80, fertig: 100 }[schritt] + '%' }} />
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
              einmal gesehen und oft genug wiederholt hast. Dafür macht sie mit dir einen kurzen Test, der sich deinen Antworten anpasst: etwa 24 bis 30 Fragen, sechs bis zehn Minuten. Wenn du etwas nicht weißt, tippe auf „Weiß ich nicht“ statt zu raten, dann wird das Ergebnis genauer.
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
                Frage {n + (gewaehlt === null ? 1 : 0)}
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
                  <button className="primary" autoFocus onClick={() => frageOderErgebnis(test, bis)}>
                    Weiter <ArrowRight size={18} />
                  </button>
                  {n >= 8 && (
                    <button className="link" onClick={() => setSchritt('fertig')}>
                      Reicht für jetzt
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {schritt === 'fertig' && test && (
          <>
            <h1>
              <Sparkles size={22} /> Dein Startpunkt
            </h1>
            {n > 0 && (
              <p>
                Du hattest {richtigN} von {n} richtig. Der Test wird schwerer, wenn du viel weißt, deshalb zählt nicht nur die Anzahl.
              </p>
            )}
            <p className="muted">
              Chance auf eine mittelschwere Prüfungsaufgabe je Lernfeld. Der helle Bereich zeigt, wie sicher die Schätzung ist: je schmaler, desto genauer.
              Sie passt sich mit jeder Antwort beim Lernen an.
            </p>
            <div className="rows einstufung-werte">
              {werte.map((w) => (
                <div className="row" key={w.id}>
                  <span className="lbl">{fieldLabel(FIELDS.find((f) => f.id === w.id))}</span>
                  <div className="spanne" role="img" aria-label={`${pct(w.niveau)}, vermutlich zwischen ${pct(w.von)} und ${pct(w.bis)}`}>
                    <i style={{ left: w.von * 100 + '%', width: (w.bis - w.von) * 100 + '%' }} />
                    <b style={{ left: w.niveau * 100 + '%' }} />
                  </div>
                  <span className="num">{pct(w.niveau)}</span>
                </div>
              ))}
            </div>
            <div className="actions">
              <button className="primary big" onClick={() => speichern(uebernehmen(basis, test))}>
                <Check size={18} /> Los geht’s
              </button>
              {n > 0 && (
                <button id="ein-genauer" onClick={genauer}>
                  Genauer messen ({EINSTIEG.mehr} Fragen mehr)
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
