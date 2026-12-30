import React, { createContext, useContext } from 'react';
import { kursKurz, quellenListe } from '../moodle.js';
import { useMoodle } from './Moodle.jsx';
import { BlattOeffnen } from './MoodleKatalog.jsx';
import { MitLinks, host } from './ui.jsx';

// ctx der App. Quellen stehen tief in Aufgaben, Lexikon und Arbeitsblättern, so muss ihn niemand durchreichen.
export const AppKontext = createContext({ store: { mode: 'local' }, data: null });

// Kurzfassung für die zugeklappte Zeile: „ASR-A1-3 (LS03) und 2 weitere“
export function QuellenKurz({ text }) {
  const liste = quellenListe(text, useMoodle(useContext(AppKontext)));
  if (!liste.length) return null;
  const kurs = liste[0].doc && kursKurz(liste[0].doc.kurs);
  return `${liste[0].titel || host(liste[0].url)}${kurs ? ` (${kurs})` : ''}${liste.length > 1 ? ` und ${liste.length - 1} weitere` : ''}`;
}

// Quellen als Liste: Titel, darunter woher, daneben Knöpfe zum Öffnen. zeile: nur Titel mit Link in einer Zeile, fürs gedruckte Blatt.
export function Quellen({ text, zeile = false }) {
  const ctx = useContext(AppKontext);
  const links = useMoodle(ctx);
  const liste = quellenListe(text, links);
  if (zeile) {
    return liste.map((q, i) => (
      <React.Fragment key={i}>
        {i > 0 && '; '}
        {q.url ? (
          <a href={q.url} target="_blank" rel="noopener noreferrer">
            {q.titel || host(q.url)}
          </a>
        ) : (
          <MitLinks text={q.titel} />
        )}
        {q.doc && q.doc.kurs ? ` (${kursKurz(q.doc.kurs)})` : ''}
      </React.Fragment>
    ));
  }
  return (
    <ul className={'quellen' + (liste.length > 1 ? ' mehrere' : '')}>
      {liste.map((q, i) => (
        <li key={i}>
          <span className="quelle-name">
            {q.url ? q.titel || host(q.url) : <MitLinks text={q.titel} />}
            {q.neben && <small className="muted">{q.neben}</small>}
          </span>
          {q.url && (
            <span className="quelle-knoepfe">
              <BlattOeffnen ctx={ctx} blatt={q.doc || { url: q.url, titel: q.titel }} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
