import React from 'react';
import { ChevronDown } from 'lucide-react';
import { AREAS, BERUF } from '../data/curriculum.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { daysUntil, parseDay } from '../srs.js';

// Zeile, die beim Antippen aufgeht
function Klappe({ titel, wert, children }) {
  return (
    <li>
      <details>
        <summary>
          <b className="grow">{titel}</b>
          {wert && <span className="wert">{wert}</span>}
          <ChevronDown size={18} className="muted" />
        </summary>
        {children}
      </details>
    </li>
  );
}

export function Exam({ ctx }) {
  const { praktisch, stand, bestanden, hilfsmittel } = BERUF.pruefung;
  const tage = Math.max(0, daysUntil(ctx.examDay));
  return (
    <div className="stack-v klausur">
      {ctx.leiste && <h1 className="page">Klausur</h1>}
      <div className="countdown">
        {ctx.data.settings.antje && <AntjeFigur id="antje_105_vt_ihk_pruefungsboegen" pose="neutral" abwechseln={false} />}
        <b>{tage}</b>
        <span>
          {tage === 1 ? 'Tag' : 'Tage'} bis zum {parseDay(ctx.examDay).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}
        </span>
      </div>
      <div className="stack-v">
        <ul className="ios-liste">
          {[...AREAS, ...praktisch].map((a) => (
            <Klappe key={a.name} titel={a.name} wert={`${a.weight} %`}>
              <p>
                {a.time}
                <br />
                {a.tasks}
              </p>
            </Klappe>
          ))}
        </ul>
        <ul className="ios-liste">
          <Klappe titel="Bestehensregeln">
            <ul>
              {bestanden.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </Klappe>
          <Klappe titel="Hilfsmittel">
            <p>{hilfsmittel}</p>
          </Klappe>
        </ul>
        <p className="src">{stand} Testklausuren kommen noch.</p>
      </div>
    </div>
  );
}
