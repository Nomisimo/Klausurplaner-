// Eintrag der Formelsammlung: Inhalt, Fenster dazu und der Verweis „S. 134 · Formel zeigen“ an Rechenaufgaben.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, X } from 'lucide-react';
import { BOOK } from '../data/formulas.js';
import { eigeneSeite } from '../data/formelsammlung.js';
import { seiteVonEintrag } from '../formelverweis.js';
import { FormelBlock, fx } from './Formel.jsx';
import { svgUrl } from './Grafik.jsx';
import { LexTabelle } from './Nachschlagen.jsx';
import { useOhneScrollen } from './ui.jsx';
import { useZurueck } from '../zurueck.js';

// Schaubild, Formel mit Legende, Hinweis und Tabelle
export function EintragInhalt({ e }) {
  return (
    <>
      {e.g && (
        <figure className="diagram lex-bild">
          <img src={svgUrl(e.g)} alt={'Schaubild: ' + e.name} />
        </figure>
      )}
      <div className="formula">
        <FormelBlock formel={e.f} zeichen={e.z} />
      </div>
      {e.h && <p className="fs-hinweis">{fx(e.h)}</p>}
      {e.tabelle && <LexTabelle tabelle={e.tabelle} />}
    </>
  );
}

function FormelPanel({ e, seite, eigene, onClose }) {
  useZurueck(onClose, { ebene: 1 });
  useOhneScrollen();
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  // Direkt in body, damit das Fenster auch über Arbeitsblättern liegt
  return createPortal(
    <div className="formel-panel">
      <div className="panel-bg" onClick={onClose} />
      <aside className="nach-panel" role="dialog" aria-modal="true" aria-label={'Formelsammlung: ' + e.name}>
        <button className="icon-btn panel-zu" aria-label="Schließen" autoFocus onClick={onClose}>
          <X size={20} />
        </button>
        <h2>{e.name}</h2>
        <div className="fs-inhalt">
          <EintragInhalt e={e} />
          {seite && (
            <p className="muted">
              Seite {seite} in {eigene ? 'deinem Buch' : BOOK}
            </p>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

// onAuf: wird beim Öffnen gemeldet, z. B. weil die Aufgabe dann als „mit Hilfe“ zählt
export function FormelVerweis({ eintrag, settings, onAuf }) {
  const [auf, setAuf] = useState(false);
  if (!eintrag) return null;
  const seite = seiteVonEintrag(settings, eintrag);
  return (
    <span className="formel-verweis">
      {seite && <span className="page">Formelsammlung S. {seite}</span>}
      <button type="button" className="small formel-zeigen" onClick={() => (setAuf(true), onAuf && onAuf())}>
        <BookOpen size={15} /> Formel zeigen
      </button>
      {auf && <FormelPanel e={eintrag} seite={seite} eigene={!!eigeneSeite(settings, eintrag.seitenKeys)} onClose={() => setAuf(false)} />}
    </span>
  );
}
