import React, { useMemo, useState, useEffect } from 'react';
import { X, Search, BookMarked } from 'lucide-react';
import { NACHSCHLAGEWERK } from '../data/nachschlagewerk.js';
import { FAECHER, fachById } from '../data/faecher.js';
import { useInhalt } from '../inhalte.js';
import { MitLinks } from './ui.jsx';

// Eingebaute Einträge plus die vom Server. Gleiche id ersetzt, aus: true blendet aus.
export function useNachschlagewerk(store) {
  const srv = useInhalt(store, 'nachschlagewerk');
  return useMemo(() => {
    const m = new Map(NACHSCHLAGEWERK.map((e) => [e.id, e]));
    for (const e of (srv && srv.eintraege) || []) {
      if (e.aus) m.delete(e.id);
      else m.set(e.id, e);
    }
    return [...m.values()].sort((a, b) => a.titel.localeCompare(b.titel, 'de'));
  }, [srv]);
}

const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Einträge, deren Stichworte im Text vorkommen (ganze Wörter, Groß-/Kleinschreibung egal)
export function passendeEintraege(eintraege, text) {
  const t = String(text || '');
  if (!t) return [];
  return eintraege.filter((e) => [e.titel, ...(e.stichworte || [])].some((w) => w && new RegExp(`(^|[^\\p{L}])${esc(w)}($|[^\\p{L}])`, 'iu').test(t)));
}

export function Eintrag({ e }) {
  const absaetze = String(e.text || '').split(/\n\s*\n/);
  return (
    <article className="eintrag">
      <h2>{e.titel}</h2>
      {e.fach && fachById[e.fach] && <p className="muted small-text">{fachById[e.fach].name}</p>}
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
      {e.quelle && (
        <p className="src">
          Quelle: <MitLinks text={e.quelle} />
        </p>
      )}
    </article>
  );
}

// Seitenfenster rechts (am Handy über die ganze Breite). Esc schließt.
export function NachschlagPanel({ eintrag, onClose }) {
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  if (!eintrag) return null;
  return (
    <>
      <div className="panel-bg" onClick={onClose} />
      <aside className="nach-panel" role="dialog" aria-label={'Nachschlagen: ' + eintrag.titel}>
        <button className="icon-btn panel-zu" aria-label="Schließen" onClick={onClose}>
          <X size={20} />
        </button>
        <Eintrag e={eintrag} />
      </aside>
    </>
  );
}

// Knöpfe „Nachschlagen: …“ unter der Erklärung
export function NachschlagLinks({ ctx, text, onOpen }) {
  const alle = useNachschlagewerk(ctx.store);
  const treffer = passendeEintraege(alle, text).slice(0, 4);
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

// Tab „Lexikon“
export function Nachschlagen({ ctx }) {
  const alle = useNachschlagewerk(ctx.store);
  const [q, setQ] = useState('');
  const [auf, setAuf] = useState(null);
  const s = q.trim().toLowerCase();
  const hits = s ? alle.filter((e) => [e.titel, e.text, ...(e.stichworte || [])].some((x) => String(x || '').toLowerCase().includes(s))) : alle;
  const gruppen = [...FAECHER.map((f) => [f.name, hits.filter((e) => e.fach === f.id)]), ['Sonstiges', hits.filter((e) => !fachById[e.fach])]].filter(([, l]) => l.length);
  return (
    <div className="stack-v">
      <h1 className="page">Lexikon</h1>
      <p className="muted">Zum schnellen Nachlesen, etwa Brandklassen oder IP-Schutzarten. Beim Lernen stehen passende Einträge unter der Erklärung.</p>
      <label className="suche">
        <Search size={18} />
        <input type="search" placeholder="Suchen, z. B. Feuerlöscher" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {gruppen.map(([name, l]) => (
        <section key={name} className="card">
          <h2>{name}</h2>
          <div className="nach-liste">
            {l.map((e) => (
              <button key={e.id} className="field" onClick={() => setAuf(e)}>
                <span className="ti">{e.titel}</span>
                {e.stichworte && e.stichworte.length > 0 && <span className="meta">{e.stichworte.slice(0, 4).join(', ')}</span>}
              </button>
            ))}
          </div>
        </section>
      ))}
      {!hits.length && <p className="muted">Nichts gefunden.</p>}
      <NachschlagPanel eintrag={auf} onClose={() => setAuf(null)} />
    </div>
  );
}
