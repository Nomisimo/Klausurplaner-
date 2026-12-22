import React, { useMemo, useState } from 'react';
import { ExternalLink, FileText, Play, Search } from 'lucide-react';
import { FAECHER, fachById } from '../data/faecher.js';
import { mitStandard } from '../dynamisch.js';
import { moodleBlaetter, sucheBlaetter } from '../moodle.js';
import { istDatei } from '../moodle-konto.js';
import { useMoodle } from './Moodle.jsx';
import { MoodleDatei, MoodleKontoZeile } from './MoodlePdf.jsx';
import { Card } from './ui.jsx';
import { fx } from './Formel.jsx';

// Lernen → Moodle: Arbeitsblätter nach Fach, Kurs, Thema oder Aufgabe finden, öffnen und die Aufgaben dazu üben.
// Nur für freigeschaltete Konten (Server-Einstellungen → Benutzer verwalten), ohne Server für alle, sobald eine Aufgabe auf Moodle verlinkt.
export const darfMoodle = (store) => store.mode !== 'server' || !!(store.konto && (store.konto.rolle === 'admin' || store.konto.moodle));

// Öffnet ein Dokument in der App (über das verbundene Moodle-Konto), alles andere und ohne Server direkt bei Moodle.
// blatt: { url, titel, kurs, bereich }
export function BlattOeffnen({ ctx, blatt }) {
  const [auf, setAuf] = useState(false);
  if (ctx.store.mode === 'server' && istDatei(blatt.url)) {
    return (
      <>
        <button className="small" onClick={() => setAuf(true)}>
          <FileText size={15} /> Öffnen
        </button>
        {auf && <MoodleDatei url={blatt.url} titel={blatt.titel} onClose={() => setAuf(false)} />}
      </>
    );
  }
  return (
    <a className="knopf-link" href={blatt.url} target="_blank" rel="noopener noreferrer">
      <ExternalLink size={15} /> In Moodle öffnen
    </a>
  );
}

const SEITE = 40;
export function MoodleKatalog({ ctx }) {
  const kurse = useMoodle(ctx);
  const blaetter = useMemo(() => moodleBlaetter(ctx.items), [ctx.items]);
  const [such, setSuch] = useState('');
  const [fach, setFach] = useState('');
  const [kurs, setKurs] = useState('');
  const [mehr, setMehr] = useState(1);
  const hits = sucheBlaetter(blaetter, { such, fach, kurs });
  const kursListe = [...new Set(blaetter.map((b) => b.kurs).filter(Boolean))];
  const faecher = FAECHER.filter((f) => blaetter.some((b) => b.fach === f.id) || ((kurse && kurse.faecher && kurse.faecher[f.id]) || []).length);
  const kursLinks = fach && kurse ? (kurse.faecher || {})[fach] || [] : [];
  const setze = (fn) => (w) => {
    fn(w);
    setMehr(1);
  };
  return (
    <div className="stack-v">
      <h1 className="page">Moodle</h1>
      <p className="muted klein">Arbeitsblätter und Infos aus Moodle mit den Aufgaben dazu.</p>
      {ctx.store.mode === 'server' && <MoodleKontoZeile />}
      <label className="suche">
        <Search size={18} />
        <input type="search" id="moodle-suche" placeholder="Suchen: Titel, Thema, Frage oder Aufgaben-ID" value={such} onChange={(e) => setze(setSuch)(e.target.value)} />
      </label>
      <div className="ab-chips" role="radiogroup" aria-label="Fach">
        {[{ id: '', name: 'Alle Fächer' }, ...faecher]
          .map((f) => ({ ...f, zahl: sucheBlaetter(blaetter, { such, fach: f.id, kurs }).length }))
          .filter((f) => f.zahl || f.id === fach || !such)
          .map((f) => (
            <button key={f.id} role="radio" aria-checked={fach === f.id} className={'chip' + (fach === f.id ? ' an' : '')} onClick={() => setze(setFach)(f.id)}>
              {f.name} <small>{f.zahl}</small>
            </button>
          ))}
      </div>
      {kursListe.length > 1 && (
        <select value={kurs} onChange={(e) => setze(setKurs)(e.target.value)} aria-label="Kurs">
          <option value="">alle Kurse</option>
          {kursListe.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      )}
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
        {!hits.length && <p className="muted">{blaetter.length ? 'Nichts gefunden.' : 'Noch keine Aufgabe verlinkt in ihrer Quelle auf Moodle.'}</p>}
        <ul className="blatt-liste">
          {hits.slice(0, mehr * SEITE).map((b) => (
            <li key={b.url}>
              <b>{b.titel}</b>
              <small className="muted">{[b.kurs, b.bereich || fachById[b.fach].name, b.themen.slice(0, 3).join(', ')].filter(Boolean).join(' · ')}</small>
              <div className="row">
                <BlattOeffnen ctx={ctx} blatt={b} />
                <button className="small" onClick={() => ctx.startSession(b.titel, b.aufgaben)}>
                  <Play size={15} /> {b.aufgaben.length} {b.aufgaben.length === 1 ? 'Aufgabe' : 'Aufgaben'} üben
                </button>
              </div>
              <details>
                <summary>Aufgaben ansehen</summary>
                <ul>
                  {b.aufgaben.map((it) => (
                    <li key={it.id}>{fx(mitStandard(it).q)}</li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
        {hits.length > mehr * SEITE && (
          <button className="small" onClick={() => setMehr(mehr + 1)}>
            Weitere {Math.min(SEITE, hits.length - mehr * SEITE)} zeigen
          </button>
        )}
      </Card>
    </div>
  );
}
