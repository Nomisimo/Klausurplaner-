import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { pruefeLuecken } from '../luecken.js';

// Lückentext: Wörter antippen (it.auswahl) oder selbst schreiben. Ein Tipp auf eine gefüllte Lücke leert sie.
export function Luecken({ it, fertig, onPruefen }) {
  const { teile, woerter } = it.luecke;
  const [werte, setWerte] = useState(() => woerter.map(() => ''));
  const [ergebnis, setErgebnis] = useState(null);
  const setze = (i, w) => setWerte((x) => x.map((v, j) => (j === i ? w : v)));
  const naechste = werte.indexOf('');
  const pruefen = (e) => {
    e.preventDefault();
    const r = pruefeLuecken(it.luecke, werte);
    setErgebnis(r);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    onPruefen(r);
  };
  const klasse = (i) => (ergebnis ? (ergebnis.ok[i] ? ' right' : ' wrong') : '');
  return (
    <form className="luecken" onSubmit={pruefen}>
      <p className="luecken-text">
        {teile.map((t, i) => (
          <React.Fragment key={i}>
            {t}
            {i < woerter.length &&
              (it.auswahl ? (
                <button
                  type="button"
                  className={'luecke' + (werte[i] ? ' voll' : '') + (!fertig && i === naechste ? ' dran' : '') + klasse(i)}
                  disabled={fertig || !werte[i]}
                  aria-label={`Lücke ${i + 1}${werte[i] ? ': ' + werte[i] + ', leeren' : ', leer'}`}
                  onClick={() => setze(i, '')}
                >
                  {werte[i] || i + 1}
                </button>
              ) : (
                <input
                  className={'luecke' + klasse(i)}
                  aria-label={`Lücke ${i + 1}`}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  disabled={fertig}
                  value={werte[i]}
                  size={Math.max(8, woerter[i].length)}
                  onChange={(e) => setze(i, e.target.value)}
                />
              ))}
          </React.Fragment>
        ))}
      </p>
      {!fertig && it.auswahl && (
        <div className="b-begriffe">
          {it.auswahl.map((w) => (
            <button key={w} type="button" className={'b-begriff' + (werte.includes(w) ? ' benutzt' : '')} disabled={werte.includes(w) || naechste < 0} onClick={() => setze(naechste, w)}>
              {w}
            </button>
          ))}
        </div>
      )}
      {!fertig && (
        <div className="actions">
          <button className="primary" id="luecken-pruefen" disabled={werte.every((w) => !w.trim())}>
            <Check size={18} /> Prüfen
          </button>
        </div>
      )}
    </form>
  );
}
