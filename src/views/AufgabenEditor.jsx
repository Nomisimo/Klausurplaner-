import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Plus, X } from 'lucide-react';
import { FIELDS, berufById, berufVonLf, fieldById, fieldLabel } from '../data/curriculum.js';
import { RECHENWEGE } from '../data/rechenwege.js';
import { DIAGRAMME, safeSvg } from '../importformat.js';
import { ARTEN, formAus, aufgabeAus, aenderungen, mitErgebnis } from '../editor-form.js';
import { MAX_PAARE } from '../verbinden.js';
import { FELD_NAMEN, istInhaltlich, standDavor } from '../unterschied.js';
import { svgUrl, istAnimiert } from './Grafik.jsx';
import { useNachschlagewerk } from './Nachschlagen.jsx';
import { Card, useAsync } from './ui.jsx';
import { Vorschau } from './Vorschau.jsx';
import { VerlaufListe } from './Verlauf.jsx';
import { Reiter, ListenFeld, QuellenFeld, MehrfachWahl, SvgFeld, EditorFuss } from './Eingaben.jsx';
import { useZurueck } from '../zurueck.js';

const RECHENWEG_WAHL = [...RECHENWEGE].sort((a, b) => a.name.localeCompare(b.name, 'de'));

// Aufgabe bearbeiten oder neu anlegen. Gespeichert wird in den Meldungen-Pool.
// task: Aufgabe vom Server oder null (neu). meldung: offener Eintrag im Pool, der hier überarbeitet wird.
export function AufgabenEditor({ ctx, task, meldung, onClose }) {
  useZurueck(() => confirm('Schließen? Ungespeicherte Änderungen gehen verloren.') && onClose(), { ebene: 1 });
  const { store } = ctx;
  const neu = !task;
  const basis = useMemo(() => task || { type: 'card', lf: FIELDS[0].id, topic: FIELDS[0].topics[0] }, [task]);
  const start = useMemo(() => formAus({ ...basis, ...((meldung && (meldung.neu || meldung.aenderung)) || {}) }), [basis, meldung]);
  const [f, setF] = useState(start);
  const [teil, setTeil] = useState('inhalt');
  const [notiz, setNotiz] = useState((meldung && meldung.notiz) || '');
  const [reset, setReset] = useState(!meldung || meldung.zuruecksetzen !== false);
  const [zeigVorschau, setZeigVorschau] = useState(false);
  const a = useAsync();
  useEffect(() => void scrollTo(0, 0), []);

  const set = (k) => (e) => setF({ ...f, [k]: e && e.target ? e.target.value : e });
  const { aufgabe, fehler } = useMemo(() => aufgabeAus(f, basis), [f, basis]);
  const patch = useMemo(() => {
    if (neu) return aufgabe;
    // Felder aus der Meldung, die das Formular nicht kennt, bleiben in der Änderung
    const rest = Object.entries((meldung && meldung.aenderung) || {}).filter(([k]) => !(k in aufgabe));
    return { ...Object.fromEntries(rest), ...aenderungen(f, task) };
  }, [f, aufgabe]);
  const felder = Object.keys(patch);
  const beruehrt = JSON.stringify(f) !== JSON.stringify(start);
  const geaendert = neu ? beruehrt || !!meldung : felder.length > 0;
  const inhaltlich = !neu && istInhaltlich(patch);
  const entwurf = { ...basis, ...aufgabe };
  const themen = useMemo(
    () => [...new Set([f.topic, ...(fieldById[f.lf] ? fieldById[f.lf].topics : []), ...(store.tasks || []).filter((t) => t.lf === f.lf).map((t) => t.topic)])].filter(Boolean),
    [f.lf, f.topic, store.tasks],
  );

  function save() {
    const opts = { notiz: notiz.trim(), meldung: meldung ? meldung.id : undefined };
    a.run(async () => {
      if (neu) await store.neueAufgabe({ ...((meldung && meldung.neu) || { autor: store.konto.name, agent: 'Mensch', src: 'import' }), ...aufgabe }, opts);
      else await store.korrigiere(task.id, patch, { ...opts, zuruecksetzen: reset && inhaltlich });
      return true;
    }).then((ok) => ok && onClose(true));
  }

  const reiter = [['inhalt', 'Inhalt'], ['grafik', 'Grafik'], ['werte', 'Wechselnde Werte'], ['einordnung', 'Quellen und Verweise'], ...(neu ? [] : [['verlauf', 'Verlauf']])];
  return (
    <Card className="edit">
      <div className="kopf-zeile">
        <h2>
          {neu ? 'Neue Aufgabe' : 'Aufgabe bearbeiten'} {!neu && <code className="task-id">{task.id}</code>}
        </h2>
        <button type="button" className="small nur-schmal" onClick={() => setZeigVorschau(!zeigVorschau)}>
          <Eye size={15} /> {zeigVorschau ? 'Bearbeiten' : 'Vorschau'}
        </button>
      </div>
      {meldung && meldung.text && (
        <p className="melde-zitat">
          <b>{meldung.von}:</b> {meldung.text}
        </p>
      )}
      <Reiter werte={reiter} aktiv={teil} onWahl={setTeil} fehler={new Set(geaendert ? fehler.map((x) => x.teil) : [])} />
      <div className={'edit-grid' + (zeigVorschau ? ' zeigt-vorschau' : '')}>
        <div className="edit-form">
          {teil === 'inhalt' && <Inhalt f={f} setF={setF} set={set} neu={neu} basis={basis} themen={themen} />}
          {teil === 'grafik' && <GrafikTeil f={f} setF={setF} set={set} />}
          {teil === 'werte' && <Werte f={f} set={set} />}
          {teil === 'einordnung' && <Einordnung ctx={ctx} f={f} set={set} />}
          {teil === 'verlauf' && (
            <VerlaufListe
              ziel={'aufgabe:' + task.id}
              onDavor={(z, liste) => {
                setF(formAus(standDavor(task, liste, z.id)));
                setNotiz(`Zurück auf den Stand vor dem ${new Date(z.zeit).toLocaleDateString('de-DE')}`);
                setTeil('inhalt');
              }}
            />
          )}
          {teil !== 'verlauf' && (
            <>
              <label>
                Notiz (optional){!neu && ', erscheint im Hinweis an alle und im Verlauf'}
                <input id="editor-notiz" value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder="z. B. Grenzwert nach DGUV V 17 korrigiert" />
              </label>
              {inhaltlich && (
                <label className="check">
                  <input type="checkbox" checked={reset} onChange={(e) => setReset(e.target.checked)} />
                  <span>Inhaltliche Korrektur: Lernstand bei allen auf 0 und Hinweis zeigen (aus bei reinen Tippfehlern)</span>
                </label>
              )}
              {!neu && geaendert && (
                <p className="muted">
                  Geändert: {felder.map((k) => FELD_NAMEN[k] || k).join(', ')}
                  {!inhaltlich && '. Der Lernstand bleibt.'}
                </p>
              )}
            </>
          )}
          <EditorFuss a={a} geaendert={geaendert} fehler={fehler.map((x) => x.text)} onSave={save} onClose={onClose}>
            {!neu && !meldung && (
              <button type="button" disabled={a.busy || geaendert} title={geaendert ? 'Erst die Änderung abschicken oder verwerfen' : ''} onClick={() => a.run(async () => (await store.verbergen(task), true)).then((ok) => ok && onClose(true))}>
                {task.verborgen ? <Eye size={16} /> : <EyeOff size={16} />} {task.verborgen ? 'Wieder zeigen' : 'Für alle verbergen'}
              </button>
            )}
          </EditorFuss>
        </div>
        <Vorschau it={entwurf} />
      </div>
    </Card>
  );
}

function Inhalt({ f, setF, set, neu, basis, themen }) {
  return (
    <>
      {neu && (
        <div className="feld">
          Art der Aufgabe
          <div className="ab-chips" role="radiogroup" aria-label="Art der Aufgabe">
            {ARTEN.map(([id, name]) => (
              <button key={id} type="button" role="radio" aria-checked={f.art === id} className={'chip' + (f.art === id ? ' an' : '')} onClick={() => setF({ ...f, art: id, ...(id === 'beschriften' ? { gArt: 'svg' } : {}) })}>
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="zwei">
        <label>
          Lernfeld
          <select value={f.lf} onChange={(e) => setF({ ...f, lf: e.target.value, topic: fieldById[e.target.value].topics[0] })}>
            {berufById[berufVonLf(f.lf)].fields.map((x) => (
              <option key={x.id} value={x.id}>
                {fieldLabel(x)} {x.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Thema
          <select value={f.topic} onChange={set('topic')}>
            {themen.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Frage
        <textarea id="editor-frage" rows={3} value={f.q} onChange={set('q')} />
      </label>
      {f.art === 'verbinden' ? (
        <PaareFeld f={f} setF={setF} set={set} />
      ) : f.art === 'beschriften' ? (
        <div className="feld">
          Falsche Begriffe zum Ablenken (optional)
          <ListenFeld werte={f.ablenker} onChange={set('ablenker')} name="Begriff" max={6} />
          <small className="muted">Die richtigen Begriffe setzt du unter Grafik auf das Bild.</small>
        </div>
      ) : (
        <label>
          {f.art === 'open' ? 'Musterlösung' : 'Richtige Antwort'}
          <textarea id="editor-antwort" rows={f.art === 'open' ? 6 : 3} value={f.a} onChange={set('a')} />
        </label>
      )}
      {f.art === 'mc' && (
        <div className="feld">
          Falsche Antworten
          <ListenFeld werte={f.falsch} onChange={set('falsch')} name="Falsche Antwort" max={8} />
        </div>
      )}
      {f.art === 'mc' && (
        <label>
          Bilder statt Text (optional): je Antwort eine Zeile, zuerst die richtige
          <textarea className="code" id="editor-bilder" rows={f.bilder ? 4 : 1} value={f.bilder} onChange={set('bilder')} spellCheck={false} placeholder="sk2" />
          <small className="muted">Die Kennung steht im Lexikon bei jedem Zeichen. Der Antworttext beschreibt dann, wie das Bild aussieht.</small>
        </label>
      )}
      {mitErgebnis(f, basis) && (
        <div className="zwei">
          <label>
            Ergebnis für das Eingabefeld
            <input value={f.ergWert} onChange={set('ergWert')} placeholder="z. B. 7,25 (leer: aus der Antwort lesen)" />
          </label>
          <label>
            Einheit
            <input value={f.ergEinheit} onChange={set('ergEinheit')} placeholder="z. B. A" />
          </label>
        </div>
      )}
      <label>
        Erklärung
        <textarea rows={3} value={f.erkl} onChange={set('erkl')} />
      </label>
      <label>
        Ausgangslage (optional, steht über der Frage)
        <textarea rows={f.kontext ? 4 : 1} value={f.kontext} onChange={set('kontext')} />
      </label>
    </>
  );
}

// Verbinden: je Zeile links ein Begriff, rechts sein Gegenstück
function PaareFeld({ f, setF, set }) {
  const setze = (i, k) => (e) => setF({ ...f, paare: f.paare.map((p, j) => (j === i ? { ...p, [k]: e.target.value } : p)) });
  return (
    <>
      <div className="feld">
        Paare: links der Begriff, rechts sein Gegenstück
        <div className="listen-feld">
          {f.paare.map((p, i) => (
            <div key={i} className="listen-zeile">
              <textarea rows={1} aria-label={`Paar ${i + 1} links`} value={p.l} onChange={setze(i, 'l')} />
              <textarea rows={1} aria-label={`Paar ${i + 1} rechts`} value={p.r} onChange={setze(i, 'r')} />
              <button type="button" className="icon-btn" aria-label={`Paar ${i + 1} entfernen`} onClick={() => setF({ ...f, paare: f.paare.filter((_, j) => j !== i) })}>
                <X size={16} />
              </button>
            </div>
          ))}
          {f.paare.length < MAX_PAARE && (
            <button type="button" className="small" onClick={() => setF({ ...f, paare: [...f.paare, { l: '', r: '' }] })}>
              <Plus size={15} /> Paar
            </button>
          )}
        </div>
      </div>
      <div className="feld">
        Falsche Gegenstücke zum Ablenken (optional)
        <ListenFeld werte={f.ablenker} onChange={set('ablenker')} name="Gegenstück" max={4} />
      </div>
    </>
  );
}

function GrafikTeil({ f, setF, set }) {
  return (
    <>
      <div className="ab-chips" role="radiogroup" aria-label="Art der Grafik">
        {[['', 'Keine Grafik'], ['schaubild', 'Eingebautes Schaubild'], ['svg', 'Eigenes SVG']].map(([id, name]) => (
          <button key={id} type="button" role="radio" aria-checked={f.gArt === id} className={'chip' + (f.gArt === id ? ' an' : '')} onClick={() => setF({ ...f, gArt: id })}>
            {name}
          </button>
        ))}
      </div>
      {f.gArt === 'schaubild' && (
        <>
          <label>
            Schaubild
            <select value={f.gTyp} onChange={set('gTyp')}>
              {Object.keys(DIAGRAMME).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <div className="row werte">
            {DIAGRAMME[f.gTyp].map((k) => (
              <label key={k}>
                {k}
                <input value={f.gWerte[k] || ''} onChange={(e) => setF({ ...f, gWerte: { ...f.gWerte, [k]: e.target.value } })} placeholder="leer = nicht zeigen" />
              </label>
            ))}
          </div>
        </>
      )}
      {f.gArt === 'svg' && (
        <>
          {f.art === 'beschriften' && <Stellen svg={safeSvg(f.svg.trim())} werte={f.felder} onChange={set('felder')} />}
          <SvgFeld label="Grafik zur Frage (SVG-Code)" wert={f.svg} onChange={set('svg')} />
          {istAnimiert(f.svg) && <p className="muted">Animiert. In der Vorschau läuft die Animation.</p>}
          <SvgFeld label="Grafik zur Lösung (optional, erscheint nach dem Aufdecken)" wert={f.svgLoesung} onChange={set('svgLoesung')} zeilen={3} />
        </>
      )}
      {f.gArt && <p className="muted">Zeig in der Grafik zur Frage nur Werte aus der Frage, nie das Ergebnis.</p>}
    </>
  );
}

// Beschriften: Stellen auf der Grafik setzen. Tippen aufs Bild legt eine neue Stelle an oder verschiebt die gewählte.
function Stellen({ svg, werte, onChange }) {
  const [wahl, setWahl] = useState(null);
  if (!svg) return <p className="muted">Füge zuerst ein SVG ein, dann setzt du die Stellen auf dem Bild.</p>;
  const setzen = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = (v) => Math.round(Math.max(0, Math.min(100, v * 100)) * 10) / 10;
    const x = p((e.clientX - r.left) / r.width);
    const y = p((e.clientY - r.top) / r.height);
    if (wahl !== null && werte[wahl]) {
      onChange(werte.map((w, i) => (i === wahl ? { ...w, x, y } : w)));
      setWahl(null);
    } else if (werte.length < 12) onChange([...werte, { x, y, a: '' }]);
  };
  return (
    <div className="feld">
      Stellen im Bild
      <div className="b-bild stellen" onClick={setzen}>
        <img src={svgUrl(svg)} alt="Grafik zum Beschriften" draggable={false} />
        {werte.map((w, i) => (
          <button
            key={i}
            type="button"
            className={'b-feld' + (wahl === i ? ' ziel' : '')}
            style={{ left: w.x + '%', top: w.y + '%' }}
            aria-label={`Stelle ${i + 1} verschieben`}
            onClick={(e) => {
              e.stopPropagation();
              setWahl(wahl === i ? null : i);
            }}
          >
            <b>{i + 1}</b>
          </button>
        ))}
      </div>
      <small className="muted">{wahl !== null ? `Tippe auf die neue Position für Stelle ${wahl + 1}.` : 'Tippe aufs Bild für eine neue Stelle. Tippe auf eine Nummer, um sie zu verschieben.'}</small>
      <div className="listen-feld">
        {werte.map((w, i) => (
          <div key={i} className="listen-zeile">
            <b>{i + 1}</b>
            <input aria-label={`Begriff für Stelle ${i + 1}`} value={w.a} maxLength={60} placeholder="Begriff" onChange={(e) => onChange(werte.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} />
            <button
              type="button"
              className="icon-btn"
              aria-label={`Stelle ${i + 1} entfernen`}
              onClick={() => {
                setWahl(null);
                onChange(werte.filter((_, j) => j !== i));
              }}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Werte({ f, set }) {
  return (
    <>
      <p className="muted">
        Damit bekommt die Aufgabe jedes Mal andere Zahlen. In Frage, Antwort, Ergebnis und Grafik setzt {'{{F}}'} den Wert ein, im SVG für Längen {'{{F:zahl}}'}.
      </p>
      <label>
        Variablen und Formeln (JSON)
        <textarea
          className="code"
          rows={f.dyn ? 10 : 4}
          value={f.dyn}
          onChange={set('dyn')}
          spellCheck={false}
          placeholder={'{ "variablen": { "F": { "min": 100, "max": 800, "schritt": 50 } },\n  "berechnet": { "M": { "formel": "F * 2", "runden": 1 } } }'}
        />
      </label>
      <label>
        Andere Formulierungen derselben Frage (JSON, optional)
        <textarea className="code" rows={f.varianten ? 6 : 2} value={f.varianten} onChange={set('varianten')} spellCheck={false} placeholder={'[{ "q": "Wie rechnet man das Moment?", "a": "F · a" }]'} />
      </label>
    </>
  );
}

function Einordnung({ ctx, f, set }) {
  const lexikon = useNachschlagewerk(ctx.store);
  const optionen = useMemo(() => lexikon.map((e) => [e.id, e.titel]), [lexikon]);
  return (
    <>
      <div className="feld">
        Quellen
        <QuellenFeld ctx={ctx} werte={f.quellen} onChange={set('quellen')} />
      </div>
      <div className="feld">
        Einträge im Lexikon
        <MehrfachWahl werte={f.lexikon} optionen={optionen} onChange={set('lexikon')} name="Eintrag" max={6} />
        <small className="muted">Stehen unter der Lösung zum Nachschlagen. Ohne Auswahl sucht die App passende Einträge selbst.</small>
      </div>
      <div className="zwei">
        <label>
          Rechenweg
          <select value={f.rechenweg} onChange={set('rechenweg')}>
            <option value="">keiner</option>
            {RECHENWEG_WAHL.map((r) => (
              <option key={r.key} value={r.key}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Lernplan
          <select value={f.zusatz ? 'ja' : ''} onChange={(e) => set('zusatz')(e.target.value === 'ja')}>
            <option value="">kommt im Lernplan dran</option>
            <option value="ja">freiwillig</option>
          </select>
        </label>
        <label>
          Niveau
          <select value={f.niveau} onChange={set('niveau')}>
            <option value="">nicht festgelegt</option>
            {['1', '2', '3', '4'].map((n) => (
              <option key={n} value={n}>
                {n} {['Fakten', 'Verstehen', 'Anwenden', 'Transfer'][n - 1]}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}
