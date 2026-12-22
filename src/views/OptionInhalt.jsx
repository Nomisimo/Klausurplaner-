import React from 'react';
import { svgUrl } from './Grafik.jsx';
import { fx } from './Formel.jsx';
import { optionBilder, optionName, svgZu } from '../zeichenbild.js';

// Klasse der Antwortliste: Bilder stehen als Kacheln in zwei Spalten
export const mcKlasse = (it) => 'mc' + (optionBilder(it) ? ' mit-bildern' : '');

// Eine Antwort bei Multiple Choice: Text oder Bild. Der Alternativtext beschreibt nur das Aussehen,
// der Name erscheint erst mit der Lösung.
export function OptionInhalt({ it, o, geloest }) {
  const bilder = optionBilder(it);
  if (!bilder) return <span>{fx(o)}</span>;
  return (
    <span className="opt-bild">
      <img src={svgUrl(svgZu(bilder[o]))} alt={o} />
      {geloest && <small>{optionName(it, o)}</small>}
    </span>
  );
}
