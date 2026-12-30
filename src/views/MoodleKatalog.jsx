import React, { useDeferredValue, useMemo, useState } from 'react';
import { ExternalLink, FileText, FolderOpen, Play, Search } from 'lucide-react';
import { FAECHER, fachById } from '../data/faecher.js';
import { mitStandard } from '../dynamisch.js';
import { ARTEN, findeBlaetter, istMoodle, kursUrl, moodleBlaetter, passtFilter } from '../moodle.js';
import { istDatei } from '../moodle-konto.js';
import { useMoodle } from './Moodle.jsx';
import { MoodleDatei, MoodleKontoZeile } from './MoodlePdf.jsx';
import { Card } from './ui.jsx';
import { fx } from './Formel.jsx';

// Lernen → Moodle: Arbeitsblätter nach Fach, Kurs, Thema oder Aufgabe finden, öffnen und die Aufgaben dazu üben.
// Nur für freigeschaltete Konten (Server-Einstellungen → Benutzer verwalten), ohne Server für alle, sobald eine Aufgabe auf Moodle verlinkt.
export const darfMoodle = (store) => store.mode !== 'server' || !!(store.konto && (store.konto.rolle === 'admin' || store.konto.moodle));

// Öffnet ein Dokument in der App (über das verbundene Moodle-Konto), alles andere und ohne Server direkt im Browser.
// Daneben geht es zum Kurs. blatt: { url, titel, kurs, bereich, kursUrl? }
export function BlattOeffnen({ ctx, blatt }) {
  const [auf, setAuf] = useState(false);
  const links = useMoodle(ctx);
  const kurs = blatt.kursUrl || kursUrl(blatt.kurs, links);
  return (
    <>
      {ctx.store.mode === 'server' && istDatei(blatt.url) ? (
        <button className="small" onClick={() => setAuf(true)}>
          <FileText size={15} /> Öffnen
        </button>
      ) : (
        <a className="knopf-link" href={blatt.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={15} /> {istMoodle(blatt.url) ? 'In Moodle öffnen' : 'Öffnen'}
        </a>
      )}
      {kurs && (
        <a className="knopf-link" href={kurs} target="_blank" rel="noopener noreferrer">
          <FolderOpen size={15} /> Kurs öffnen
        </a>
      )}
      {auf && <MoodleDatei url={blatt.url} titel={blatt.titel} kursUrl={kurs} onClose={() => setAuf(false)} />}
    </>
  );
}

const artName = Object.fromEntries(ARTEN.map((a) => [a.id, a.eins]));

// Reihe von Filtern, von denen einer gilt. Zeigt je Filter, wie viele Dokumente übrig bleiben.
function Filter({ name, werte, wert, onWahl, zahl }) {
  return (
    <div className="ab-chips" role="radiogroup" aria-label={name}>
      {werte
        .map((f) => ({ ...f, zahl: zahl(f.id) }))
        .filter((f) => f.zahl || f.id === wert || !f.id)
        .map((f) => (
          <button key={f.id} role="radio" aria-checked={wert === f.id} className={'chip' + (wert === f.id ? ' an' : '')} onClick={() => onWahl(f.id)}>
            {f.name} <small>{f.zahl}</small>
          </button>
        ))}
    </div>
  );
}

function Blatt({ ctx, b, treffer }) {
  const n = b.aufgaben.length;
  return (
    <li>
      <b>{b.titel}</b>
      <small className="muted">{[artName[b.art], b.kurs, b.bereich || (fachById[b.fach] || {}).name, b.themen.slice(0, 3).join(', ')].filter(Boolean).join(' · ')}</small>
      {treffer && treffer.aufgabe && <small className="muted">Gefunden in einer Aufgabe dazu: {fx(mitStandard(treffer.aufgabe).q)}</small>}
      {treffer && treffer.inhalt && <small className="muted">Steht im Text des Dokuments.</small>}
      <div className="row">
        <BlattOeffnen ctx={ctx} blatt={b} />
        {n > 0 && (
          <button className="small" onClick={() => ctx.startSession(b.titel, b.aufgaben)}>
            <Play size={15} /> {n} {n === 1 ? 'Aufgabe' : 'Aufgaben'} üben
          </button>
        )}
      </div>
      {n > 0 && (
        <details>
          <summary>Aufgaben ansehen</summary>
          <ul>
            {b.aufgaben.map((it) => (
              <li key={it.id}>{fx(mitStandard(it).q)}</li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}

const SEITE = 40;
const LEER = { fach: '', kurs: '', bereich: '', art: '', mitAufgaben: false };
export function MoodleKatalog({ ctx }) {
  const links = useMoodle(ctx);
  const blaetter = useMemo(() => moodleBlaetter(ctx.items, links), [ctx.items, links]);
  const [such, setSuch] = useState('');
  const [filter, setFilter] = useState(LEER);
  const [mehr, setMehr] = useState(1);
  const spaeter = useDeferredValue(such);
  const gefunden = useMemo(() => findeBlaetter(blaetter, spaeter), [blaetter, spaeter]);
  const { fach, kurs, bereich, art, mitAufgaben } = filter;
  const hits = gefunden.filter((x) => passtFilter(x.blatt, filter));
  const zahl = (patch) => gefunden.filter((x) => passtFilter(x.blatt, { ...filter, ...patch })).length;
  const setze = (patch) => {
    setFilter({ ...filter, ...patch });
    setMehr(1);
  };
  const kursListe = [...new Set(blaetter.map((b) => b.kurs).filter(Boolean))];
  const bereiche = kurs ? [...new Set(blaetter.filter((b) => b.kurs === kurs).map((b) => b.bereich).filter(Boolean))] : [];
  const faecher = FAECHER.filter((f) => blaetter.some((b) => b.fach === f.id) || ((links && links.faecher && links.faecher[f.id]) || []).length);
  const kursLinks = fach && links ? (links.faecher || {})[fach] || [] : [];
  // Ohne Suche nach Kurs und Bereich gegliedert, mit Suche steht das Beste oben
  const gruppen = [];
  for (const x of hits.slice(0, mehr * SEITE)) {
    const name = spaeter.trim() ? '' : [x.blatt.kurs, x.blatt.bereich].filter(Boolean).join(' · ');
    if (!gruppen.length || gruppen[gruppen.length - 1].name !== name) gruppen.push({ name, liste: [] });
    gruppen[gruppen.length - 1].liste.push(x);
  }
  return (
    <div className="stack-v">
      <h1 className="page">Moodle</h1>
      {ctx.store.mode === 'server' && <MoodleKontoZeile />}
      <label className="suche">
        <Search size={18} />
        <input
          type="search"
          id="moodle-suche"
          placeholder="Suchen: Titel, Kurs, Thema, Frage oder Aufgaben-ID"
          value={such}
          onChange={(e) => {
            setSuch(e.target.value);
            setMehr(1);
          }}
        />
      </label>
      <Filter name="Art" werte={[{ id: '', name: 'Alles' }, ...ARTEN]} wert={art} onWahl={(w) => setze({ art: w })} zahl={(w) => zahl({ art: w })} />
      <div className="moodle-filter">
        <select value={fach} onChange={(e) => setze({ fach: e.target.value })} aria-label="Fach">
          <option value="">alle Fächer</option>
          {faecher.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} ({zahl({ fach: f.id })})
            </option>
          ))}
        </select>
        {kursListe.length > 1 && (
          <select value={kurs} onChange={(e) => setze({ kurs: e.target.value, bereich: '' })} aria-label="Kurs">
            <option value="">alle Kurse</option>
            {kursListe.map((k) => (
              <option key={k} value={k}>
                {k} ({zahl({ kurs: k, bereich: '' })})
              </option>
            ))}
          </select>
        )}
        {bereiche.length > 1 && (
          <select value={bereich} onChange={(e) => setze({ bereich: e.target.value })} aria-label="Bereich im Kurs">
            <option value="">alle Bereiche</option>
            {bereiche.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
        <label className="check">
          <input type="checkbox" checked={mitAufgaben} onChange={(e) => setze({ mitAufgaben: e.target.checked })} /> nur mit Aufgaben
        </label>
      </div>
      {kursLinks.length > 0 && (
        <Card>
          <h2>Kurse in Moodle: {fachById[fach].name}</h2>
          <div className="moodle">
            {kursLinks.map((l) => (
              <a key={l.titel + l.url} href={l.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={14} /> {l.titel}
              </a>
            ))}
          </div>
        </Card>
      )}
      <Card>
        <h2>
          {hits.length} {hits.length === 1 ? 'Dokument' : 'Dokumente'}
        </h2>
        {!hits.length && (
          <p className="muted">
            {blaetter.length ? 'Nichts gefunden.' : 'Noch keine Aufgabe verlinkt in ihrer Quelle auf Moodle.'}{' '}
            {gefunden.length > 0 && (
              <button className="link" onClick={() => setze(LEER)}>
                Ohne Filter sind es {gefunden.length}
              </button>
            )}
          </p>
        )}
        {gruppen.map((g) => (
          <React.Fragment key={g.name + g.liste[0].blatt.url}>
            {g.name && <h3 className="blatt-gruppe">{g.name}</h3>}
            <ul className="blatt-liste">
              {g.liste.map((x) => (
                <Blatt key={x.blatt.url} ctx={ctx} b={x.blatt} treffer={x.treffer} />
              ))}
            </ul>
          </React.Fragment>
        ))}
        {hits.length > mehr * SEITE && (
          <button className="small" onClick={() => setMehr(mehr + 1)}>
            Weitere {Math.min(SEITE, hits.length - mehr * SEITE)} zeigen
          </button>
        )}
      </Card>
    </div>
  );
}
