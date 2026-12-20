import React, { useMemo, useState, useEffect } from 'react';
import { Printer, X, Shuffle } from 'lucide-react';
import { instanz } from '../dynamisch.js';
import { fieldById, fieldLabel } from '../data/curriculum.js';
import { Grafik, svgUrl } from './Grafik.jsx';
import { MoodleLinks } from './Moodle.jsx';
import { themenRunde } from './Themen.jsx';

// Arbeitsblatt zum Drucken: Aufgaben zu einem Fach oder Thema, auf Wunsch mit Lösungsteil und Moodle-Links.
export function Arbeitsblatt({ ctx, titel, items, fach, thema, onClose }) {
  const [n, setN] = useState(Math.min(12, items.length));
  const [loes, setLoes] = useState(true);
  const [runde, setRunde] = useState(0);
  const liste = useMemo(() => themenRunde(items, ctx.data, n).map((it) => instanz(it)), [items, n, runde]);
  useEffect(() => {
    document.body.classList.add('druck-aktiv');
    return () => document.body.classList.remove('druck-aktiv');
  }, []);
  const datum = new Date().toLocaleDateString('de-DE');
  return (
    <div className="arbeitsblatt-bg">
      <div className="ab-steuerung">
        <button className="icon-btn" aria-label="Schließen" onClick={onClose}>
          <X size={22} />
        </button>
        <label>
          Aufgaben
          <select value={n} onChange={(e) => setN(Number(e.target.value))}>
            {[5, 8, 10, 12, 15, 20, 30].filter((x) => x <= Math.max(5, items.length)).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={loes} onChange={(e) => setLoes(e.target.checked)} />
          <span>Lösungen anhängen</span>
        </label>
        <button className="small" onClick={() => setRunde(runde + 1)}>
          <Shuffle size={15} /> Andere Auswahl
        </button>
        <button className="primary" onClick={() => print()}>
          <Printer size={18} /> Drucken / PDF
        </button>
      </div>
      <article className="arbeitsblatt">
        <header>
          <h1>Arbeitsblatt: {titel}</h1>
          <p>
            Fachkraft für Veranstaltungstechnik · {datum} · Name: ______________________
          </p>
        </header>
        <ol className="ab-aufgaben">
          {liste.map((it) => (
            <li key={it.id}>
              <div className="ab-kopf">
                {fieldById[it.lf] ? fieldLabel(fieldById[it.lf]) : it.lf} · {it.topic}
              </div>
              {it.kontext && <p className="pre ab-kontext">{it.kontext}</p>}
              <p className="ab-frage pre">{it.q}</p>
              {it.type === 'beschriften' ? (
                <div className="ab-beschriften">
                  <div className="b-bild">
                    <img src={svgUrl(it.bild)} alt="" />
                    {it.felder.map((f, i) => (
                      <span key={i} className="b-feld" style={{ left: f.x + '%', top: f.y + '%' }}>
                        <b>{i + 1}</b>
                      </span>
                    ))}
                  </div>
                  <p className="ab-begriffe">Begriffe: {[...it.options].sort().join(' · ')}</p>
                  <div className="ab-zeilen">
                    {it.felder.map((f, i) => (
                      <div key={i}>{i + 1}: ________________________</div>
                    ))}
                  </div>
                </div>
              ) : (
                <Grafik it={it} />
              )}
              {it.type === 'mc' && (
                <ul className="ab-optionen">
                  {[...it.options].sort(() => Math.random() - 0.5).map((o) => (
                    <li key={o}>☐ {o}</li>
                  ))}
                </ul>
              )}
              {it.type !== 'mc' && it.type !== 'beschriften' && <div className={'ab-platz' + (it.type === 'open' || it.calc ? ' gross' : '')} />}
              {it.ergebnis && <p>Ergebnis: ______________ {it.ergebnis.einheit}</p>}
            </li>
          ))}
        </ol>
        <footer className="ab-moodle">
          {fach && <MoodleLinks ctx={ctx} fach={fach} />}
          {thema && <MoodleLinks ctx={ctx} thema={thema} />}
        </footer>
        {loes && (
          <section className="ab-loesungen">
            <h2>Lösungen</h2>
            <ol>
              {liste.map((it) => (
                <li key={it.id}>
                  <p className="pre">{it.a}</p>
                  {it.bildLoesung && <img className="ab-loesung-bild" src={svgUrl(it.bildLoesung)} alt="" />}
                  {it.quelle && <small>Quelle: {it.quelle}</small>}
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  );
}
