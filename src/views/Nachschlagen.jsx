import React, { useMemo, useState, useEffect } from 'react';
import { X, Search, BookMarked, Play } from 'lucide-react';
import { lexikonGesamt, aufgabenZu, passendeEintraege, eintraegeFuerAufgabe } from '../lexikon.js';
import { svgUrl } from './Grafik.jsx';
import { MoodleLinks } from './Moodle.jsx';
import { NACHSCHLAGEWERK } from '../data/nachschlagewerk.js';
import { FAECHER, fachById } from '../data/faecher.js';
import { useInhalt } from '../inhalte.js';
import { MitLinks } from './ui.jsx';

// Eingebaute Einträge plus die vom Server. Gleiche id ersetzt, aus: true blendet aus.
export function useNachschlagewerk(store) {
  const srv = useInhalt(store, 'nachschlagewerk');
  return useMemo(() => {
    const m = new Map(NACHSCHLAGEWERK.map((e) => [e.id, e]));
    for (const e of m.values()) m.set(e.id, { ...e, herkunft: 'eingebaut' });
    for (const e of (srv && srv.eintraege) || []) {
      if (e.aus) m.delete(e.id);
      else m.set(e.id, { ...e, herkunft: 'server' });
    }
    return [...m.values()].sort((a, b) => a.titel.localeCompare(b.titel, 'de'));
  }, [srv]);
}

export { passendeEintraege };

export function Eintrag({ e, ctx, onUeben, eintraege, onOpen }) {
  const verwandt = useMemo(() => (ctx ? aufgabenZu(e, ctx.items) : []), [e, ctx && ctx.items]);
  const absaetze = String(e.text || '').split(/\n\s*\n/);
  const liste = eintraege || NACHSCHLAGEWERK;
  const siehe = (e.siehe || []).map((id) => liste.find((x) => x.id === id)).filter(Boolean);
  return (
    <article className="eintrag">
      <h2>{e.titel}</h2>
      {e.fach && fachById[e.fach] && (
        <p className="muted small-text">
          {fachById[e.fach].name}
          {e.themen && e.themen.length ? ' · ' + e.themen.join(', ') : ''}
        </p>
      )}
      {e.grafik && (
        <figure className="diagram lex-bild">
          <img src={svgUrl(e.grafik)} alt={e.bildtext || 'Schaubild: ' + e.titel} />
          {e.bildtext && <figcaption>{e.bildtext}</figcaption>}
        </figure>
      )}
      {absaetze.map((a, i) => {
        const zeilen = a.split('\n');
        if (zeilen.every((z) => /^\s*- /.test(z)))
          return (
            <ul key={i}>
              {zeilen.map((z, j) => (
                <li key={j}>
                  <MitLinks text={z.replace(/^\s*- /, '')} />
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="pre">
            <MitLinks text={a} />
          </p>
        );
      })}
      {e.tabelle && (
        <div className="tabelle-wrap">
          <table className="tabelle">
            <thead>
              <tr>
                {e.tabelle.kopf.map((k, i) => (
                  <th key={i}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {e.tabelle.zeilen.map((z, i) => (
                <tr key={i}>
                  {z.map((c, j) => (
                    <td key={j}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {siehe.length > 0 && onOpen && (
        <div className="nach-links">
          <BookMarked size={15} /> Siehe auch:
          {siehe.map((x) => (
            <button key={x.id} type="button" className="small link" onClick={() => onOpen(x)}>
              {x.titel}
            </button>
          ))}
        </div>
      )}
      {e.quelle && (
        <p className="src">
          Quelle: <MitLinks text={e.quelle} />
        </p>
      )}
      {verwandt.length > 0 && (
        <div className="eintrag-aufgaben">
          <span className="muted">
            Kommt in {verwandt.length} {verwandt.length === 1 ? 'Aufgabe' : 'Aufgaben'} vor.
          </span>
          {onUeben && (
            <button className="small" onClick={() => onUeben(e.titel, verwandt.slice(0, 12))}>
              <Play size={15} /> Üben
            </button>
          )}
        </div>
      )}
      {ctx && e.fach && <MoodleLinks ctx={ctx} fach={e.fach} />}
    </article>
  );
}

// Seitenfenster rechts (am Handy über die ganze Breite). Esc schließt. „Siehe auch“ blättert im Fenster weiter.
export function NachschlagPanel({ eintrag, onClose, ctx, onUeben, eintraege }) {
  const [weiter, setWeiter] = useState(null);
  useEffect(() => setWeiter(null), [eintrag]);
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  if (!eintrag) return null;
  const e = weiter || eintrag;
  return (
    <>
      <div className="panel-bg" onClick={onClose} />
      <aside className="nach-panel" role="dialog" aria-label={'Nachschlagen: ' + e.titel}>
        <button className="icon-btn panel-zu" aria-label="Schließen" onClick={onClose}>
          <X size={20} />
        </button>
        {weiter && (
          <button type="button" className="small link" onClick={() => setWeiter(null)}>
            ← {eintrag.titel}
          </button>
        )}
        <Eintrag e={e} ctx={ctx} onUeben={onUeben} eintraege={eintraege} onOpen={setWeiter} />
      </aside>
    </>
  );
}

// Knöpfe „Nachschlagen: …“ unter der Erklärung: verlinkte Einträge, passende Stichworte, sonst das Thema
export function NachschlagLinks({ ctx, it, text, onOpen }) {
  const alle = useNachschlagewerk(ctx.store);
  const treffer = it ? eintraegeFuerAufgabe(alle, it) : passendeEintraege(alle, text).slice(0, 4);
  if (!treffer.length) return null;
  return (
    <div className="nach-links">
      <BookMarked size={15} />
      {treffer.map((e) => (
        <button key={e.id} type="button" className="small link" onClick={() => onOpen(e)}>
          {e.titel}
        </button>
      ))}
    </div>
  );
}

const HERKUNFT = [
  ['alle', 'Alle'],
  ['eingebaut', 'Eingebaut'],
  ['server', 'Vom Server'],
  ['aufgaben', 'Aus Aufgaben'],
  ['moodle', 'Moodle'],
];

// Tab „Lexikon“: eingebaute Einträge, Server-Einträge und Begriffe und Themen aus allen Aufgaben
export function Nachschlagen({ ctx }) {
  const kuratiert = useNachschlagewerk(ctx.store);
  const alle = useMemo(() => lexikonGesamt(kuratiert, ctx.items), [kuratiert, ctx.items]);
  const [q, setQ] = useState('');
  const [herkunft, setHerkunft] = useState('alle');
  const [auf, setAuf] = useState(null);
  const s = q.trim().toLowerCase();
  const gefiltert = herkunft === 'alle' ? alle : alle.filter((e) => e.herkunft === herkunft);
  const hits = s ? gefiltert.filter((e) => [e.titel, e.text, ...(e.stichworte || [])].some((x) => String(x || '').toLowerCase().includes(s))) : gefiltert;
  const gruppen = [...FAECHER.map((f) => [f.name, hits.filter((e) => e.fach === f.id)]), ['Sonstiges', hits.filter((e) => !fachById[e.fach])]].filter(([, l]) => l.length);
  const zahl = (h) => (h === 'alle' ? alle.length : alle.filter((e) => e.herkunft === h).length);
  return (
    <div className="stack-v">
      <h1 className="page">Lexikon</h1>
      <p className="muted">
        Zum schnellen Nachlesen: feste Einträge wie Brandklassen oder IP-Schutzarten, dazu Begriffe und Merkzettel je Thema aus allen deinen Aufgaben. Beim Lernen stehen passende
        Einträge unter der Erklärung.
      </p>
      <label className="suche">
        <Search size={18} />
        <input type="search" id="lex-suche" placeholder="Suchen, z. B. Feuerlöscher" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="ab-chips lex-herkunft" role="radiogroup" aria-label="Herkunft">
        {HERKUNFT.filter(([h]) => h === 'alle' || zahl(h)).map(([h, name]) => (
          <button key={h} role="radio" aria-checked={herkunft === h} className={'chip' + (herkunft === h ? ' an' : '')} onClick={() => setHerkunft(h)}>
            {name} <small>{zahl(h)}</small>
          </button>
        ))}
      </div>
      {gruppen.map(([name, l]) => (
        <section key={name} className="card">
          <h2>{name}</h2>
          <div className="nach-liste">
            {l.map((e) => (
              <button key={e.id} className={'field' + (e.art === 'thema' ? ' lex-thema' : '')} onClick={() => setAuf(e)}>
                <span className="ti">
                  {e.art === 'thema' ? 'Thema: ' : ''}
                  {e.titel}
                  {e.grafik ? ' 🖼' : ''}
                </span>
                <span className="meta">
                  {e.herkunft === 'eingebaut' ? 'Eingebaut' : e.herkunft === 'server' ? 'Server' : e.herkunft === 'moodle' ? 'Moodle' : 'Aus Aufgaben'}
                  {e.stichworte && e.stichworte.length > 1 ? ' · ' + e.stichworte.slice(0, 3).join(', ') : ''}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {!hits.length && <p className="muted">Nichts gefunden.</p>}
      <NachschlagPanel eintrag={auf} ctx={ctx} eintraege={kuratiert} onUeben={(t, l) => (setAuf(null), ctx.startSession(t, l))} onClose={() => setAuf(null)} />
    </div>
  );
}
