import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Diagram } from './Diagram.jsx';
import { formulaByKey } from '../data/formulas.js';

// Schaubild der Aufgabe: eigenes oder das der Formel.
export const schaubildVon = (it) => it.diagram || (it.formula && formulaByKey[it.formula] ? formulaByKey[it.formula].diagram : null) || null;

export const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

// Läuft im SVG eine Animation (SMIL oder CSS)?
export const istAnimiert = (svg) => /<animate|<animateTransform|<animateMotion|<set[\s>]|@keyframes/i.test(svg || '');

// Grafik einer Aufgabe: eingebautes Schaubild oder eigenes SVG.
// Eigene SVGs laufen als Bild: Animationen spielen, Skripte nicht. „Nochmal abspielen“ lädt das Bild neu.
// Mit loesung zeigt sie die Lösungsfassung (grafik.loesung), wenn es eine gibt.
export function Grafik({ it, diagram, loesung }) {
  const [lauf, setLauf] = useState(0);
  const typ = diagram || schaubildVon(it);
  const bild = loesung && it.bildLoesung ? it.bildLoesung : it.bild;
  if (it.type === 'beschriften' && !(loesung && it.bildLoesung)) return null; // die Grafik zeigt das Beschriften-Feld
  return (
    <>
      {typ && it.dd && <Diagram type={typ} data={it.dd} />}
      {bild && (
        <figure className={'diagram' + (bild === it.bildLoesung ? ' loesung' : '')}>
          {bild === it.bildLoesung && <figcaption>Lösung</figcaption>}
          <img key={lauf + (bild === it.bildLoesung ? 'l' : 'f')} src={svgUrl(bild)} alt={bild === it.bildLoesung ? 'Grafik zur Lösung' : 'Grafik zur Aufgabe'} />
          {istAnimiert(bild) && (
            <button type="button" className="small link replay" onClick={() => setLauf((n) => n + 1)}>
              <RotateCcw size={14} /> Nochmal abspielen
            </button>
          )}
        </figure>
      )}
    </>
  );
}
