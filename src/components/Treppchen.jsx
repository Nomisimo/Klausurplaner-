import React, { useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import { FreundBild } from '../views/Freunde.jsx';
import { klang } from '../klang.js';
import { Konfetti } from './AntjeOverlay.jsx';

const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAUSE = [1000, 1700, 1900]; // vor Platz 3, 2 und 1
const DANACH = 1500; // so lange steht das Treppchen allein, bevor die Rangliste kommt

// Siegertreppchen: Platz 3, 2 und 1 kommen nacheinander, Tippen überspringt.
// liste: sortiert, mit platz (siehe mitPlatz in spiele.js). onFertig läuft einmal, wenn alles zu sehen ist.
export function Treppchen({ liste, wert, settings, onFertig }) {
  const oben = liste.slice(0, 3);
  const n = oben.length;
  const [da, setDa] = useState(() => (ruhig() ? n : 0)); // so viele stehen schon, von hinten
  const [aus, setAus] = useState(ruhig);
  const fertig = useRef(onFertig);
  fertig.current = onFertig;
  useEffect(() => {
    if (aus) {
      fertig.current();
      return undefined;
    }
    const t = setTimeout(() => {
      if (da === n) return setAus(true);
      klang(da + 1 === n ? 'fertig' : 'tipp', settings);
      return setDa(da + 1);
    }, da === n ? DANACH : PAUSE[3 - n + da]);
    return () => clearTimeout(t);
  }, [da, aus]);
  const zuletzt = da > 0 ? oben[n - da] : null;
  return (
    <div className="treppchen-rahmen" onClick={() => !aus && (setDa(n), setAus(true))}>
      {da === n && <Konfetti />}
      <ol className={'treppchen' + (n === 2 ? ' zwei' : '')}>
        {oben.map((p, i) => (
          <li key={i} className={`stufe s${i + 1} h${Math.min(3, p.platz)}${i >= n - da ? ' da' : ''}`} aria-hidden={i < n - da}>
            <div className="stufe-wer">
              {p.platz === 1 && <Trophy size={24} className="stufe-pokal" aria-hidden="true" />}
              <FreundBild p={p} groesse={null} />
              <b>{p.ich ? 'Du' : p.name}</b>
              <small>{wert(p)}</small>
            </div>
            <div className="stufe-block">{p.platz}</div>
          </li>
        ))}
      </ol>
      {!aus && (
        <>
          <p className="nur-vorlesen" role="status">
            {zuletzt ? `Platz ${zuletzt.platz}: ${zuletzt.ich ? 'Du' : zuletzt.name}, ${wert(zuletzt)} Punkte` : ''}
          </p>
          <button className="link treppchen-weiter">Überspringen</button>
        </>
      )}
    </div>
  );
}
