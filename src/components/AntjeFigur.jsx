import React, { useEffect, useMemo, useState } from 'react';
import { ANTJE_CSS, MOTIVE } from '../antje/motive.js';
import { motivFuer, ladeMotiv } from '../antje/figur.js';

// Gemeinsames CSS der Antje-SVGs einmal in den Kopf der Seite hängen
function stilEinbauen() {
  if (typeof document === 'undefined' || document.getElementById('antje-svg-css')) return;
  const s = document.createElement('style');
  s.id = 'antje-svg-css';
  s.textContent = ANTJE_CSS;
  document.head.appendChild(s);
}

const ZUSTAENDE = ['ist-still', 'ist-sprechend', 'ist-blinzelnd', 'ist-froh', 'ist-traurig', 'ist-staunend'];

// Antje als eingebettete, animierte SVG.
// pose: Pose oder Anlass (siehe posen.js), id: festes Motiv, zustand: z. B. 'ist-froh',
// sprechen: Millisekunden, die Antje nach dem Erscheinen „spricht“.
export function AntjeFigur({ pose, id, zustand, sprechen = 0, abwechseln = true, className = '', ...rest }) {
  stilEinbauen();
  const motiv = useMemo(() => (id && MOTIVE[id] ? id : motivFuer(pose, { abwechseln })), [pose, id, abwechseln]);
  const [spricht, setSpricht] = useState(sprechen > 0);
  useEffect(() => {
    if (!sprechen) return undefined;
    setSpricht(true);
    const t = setTimeout(() => setSpricht(false), sprechen);
    return () => clearTimeout(t);
  }, [motiv, sprechen, rest['data-text']]);
  const [roh, setRoh] = useState('');
  useEffect(() => {
    let aktiv = true;
    ladeMotiv(motiv, MOTIVE).then((s) => aktiv && setRoh(s));
    return () => {
      aktiv = false;
    };
  }, [motiv]);
  const svg = useMemo(() => {
    const klassen = ['antje-svg', zustand && ZUSTAENDE.includes(zustand) ? zustand : '', spricht ? 'ist-sprechend' : ''].filter(Boolean).join(' ');
    return roh.replace('class="antje-svg"', `class="${klassen}"`);
  }, [roh, zustand, spricht]);
  return <span className={'antje-figur ' + className} data-motiv={motiv} aria-hidden="true" {...rest} dangerouslySetInnerHTML={{ __html: svg }} />;
}
