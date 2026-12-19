import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Diagram } from './Diagram.jsx';
import { formulaByKey } from '../data/formulas.js';

// Schaubild der Aufgabe: eigenes oder das der Formel.
export const schaubildVon = (it) => it.diagram || (it.formula && formulaByKey[it.formula] ? formulaByKey[it.formula].diagram : null) || null;

// Läuft im SVG eine Animation (SMIL oder CSS)?
export const istAnimiert = (svg) => /<animate|<animateTransform|<animateMotion|<set[\s>]|@keyframes/i.test(svg || '');

// Grafik einer Aufgabe: eingebautes Schaubild oder eigenes SVG.
// Eigene SVGs laufen als Bild: Animationen spielen, Skripte nicht. „Nochmal abspielen“ lädt das Bild neu.
export function Grafik({ it, diagram }) {
  const [lauf, setLauf] = useState(0);
  const typ = diagram || schaubildVon(it);
  return (
    <>
      {typ && it.dd && <Diagram type={typ} data={it.dd} />}
      {it.bild && (
        <figure className="diagram">
          <img key={lauf} src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(it.bild)} alt="Grafik zur Aufgabe" />
          {istAnimiert(it.bild) && (
            <button type="button" className="small link replay" onClick={() => setLauf((n) => n + 1)}>
              <RotateCcw size={14} /> Nochmal abspielen
            </button>
          )}
        </figure>
      )}
    </>
  );
}
