import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Diagram } from './Diagram.jsx';
import { schaubildVon } from '../schaubild.js';
import { svgMitIndex } from '../formel.js';
import { standbild } from '../standbild.js';
import { zeichenById } from '../data/zeichen.js';

export { schaubildVon };

// Zeichen wie der Blitz stehen in Grafiken als einfarbiges Schriftzeichen, nicht als Emoji (U+FE0E).
const ohneEmoji = (svg) => svg.replace(/(\p{Emoji_Presentation})\uFE0F?/gu, '$1\uFE0E');
export const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ohneEmoji(svgMitIndex(svg)));

// Läuft im SVG eine Animation (SMIL oder CSS)?
export const istAnimiert = (svg) => /<animate|<animateTransform|<animateMotion|<set[\s>]|@keyframes/i.test(svg || '');

// Grafik einer Aufgabe: eingebautes Schaubild oder eigenes SVG.
// Eigene SVGs laufen als Bild: Animationen spielen, Skripte nicht. „Nochmal abspielen“ lädt das Bild neu.
// Mit loesung zeigt sie die Lösungsfassung (grafik.loesung), wenn es eine gibt.
// still: Standbild ohne Animation, fürs Papier
export function Grafik({ it, diagram, loesung, still }) {
  const [lauf, setLauf] = useState(0);
  const typ = diagram || schaubildVon(it);
  const eigenes = loesung && it.bildLoesung ? it.bildLoesung : it.bild;
  const istLoesung = !!eigenes && eigenes === it.bildLoesung;
  const bild = still ? standbild(eigenes) : eigenes;
  if (it.type === 'beschriften' && !(loesung && it.bildLoesung)) return null; // die Grafik zeigt das Beschriften-Feld
  return (
    <>
      {typ === 'zeichen' && it.dd && zeichenById[it.dd.id] && (
        <figure className="diagram zeichen-frage">
          <img src={svgUrl(zeichenById[it.dd.id].svg)} alt={zeichenById[it.dd.id].aussehen} />
        </figure>
      )}
      {typ && it.dd && <Diagram type={typ} data={it.dd} />}
      {bild && (
        <figure className={'diagram' + (istLoesung ? ' loesung' : '')}>
          {istLoesung && <figcaption>Lösung</figcaption>}
          <img key={lauf + (istLoesung ? 'l' : 'f')} src={svgUrl(bild)} alt={istLoesung ? 'Grafik zur Lösung' : 'Grafik zur Aufgabe'} />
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
