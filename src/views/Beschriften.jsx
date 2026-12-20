import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { svgUrl } from './Grafik.jsx';

// Beschriften: Begriffe auf nummerierte Stellen der Grafik ziehen. Ohne Maus: Begriff antippen, dann Stelle antippen.
// it.felder: [{ x, y, a }] in Prozent; it.options: alle Begriffe inkl. Ablenker.
export function Beschriften({ it, fertig, onPruefen, loesungZeigen }) {
  const begriffe = useMemo(() => [...it.options].sort(() => Math.random() - 0.5), [it]);
  const [zu, setZu] = useState(() => (loesungZeigen ? Object.fromEntries(it.felder.map((f, i) => [i, f.a])) : {})); // Feldnummer → Begriff
  const [wahl, setWahl] = useState(null);
  const benutzt = new Set(Object.values(zu));
  const setze = (i, w) => {
    if (fertig || !w) return;
    const neu = { ...zu };
    for (const k of Object.keys(neu)) if (neu[k] === w) delete neu[k];
    neu[i] = w;
    setZu(neu);
    setWahl(null);
  };
  const leeren = (i) => {
    if (fertig) return;
    const neu = { ...zu };
    delete neu[i];
    setZu(neu);
  };
  const pruefen = () => {
    const richtig = it.felder.filter((f, i) => zu[i] === f.a).length;
    onPruefen({ richtig, gesamt: it.felder.length });
  };
  return (
    <div className="beschriften">
      <div className="b-bild">
        <img src={svgUrl(it.bild)} alt="Grafik zum Beschriften" draggable={false} />
        {it.felder.map((f, i) => {
          const ok = fertig && zu[i] === f.a;
          return (
            <button
              key={i}
              type="button"
              className={'b-feld' + (zu[i] ? ' voll' : '') + (wahl ? ' ziel' : '') + (fertig ? (ok ? ' right' : ' wrong') : '')}
              style={{ left: f.x + '%', top: f.y + '%' }}
              aria-label={`Stelle ${i + 1}${zu[i] ? ': ' + zu[i] : ''}`}
              onClick={() => (wahl ? setze(i, wahl) : zu[i] ? leeren(i) : null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                setze(i, e.dataTransfer.getData('text/plain'));
              }}
            >
              <b>{i + 1}</b>
              {zu[i] && <span>{zu[i]}</span>}
              {fertig && !ok && <span className="soll">{f.a}</span>}
            </button>
          );
        })}
      </div>
      {!fertig && (
        <>
          <p className="muted small-text">Ziehe die Begriffe auf die Nummern. Oder tippe erst einen Begriff und dann eine Nummer an. Tippen auf eine belegte Nummer leert sie.</p>
          <div className="b-begriffe">
            {begriffe.map((w) => (
              <button
                key={w}
                type="button"
                draggable
                className={'b-begriff' + (wahl === w ? ' on' : '') + (benutzt.has(w) ? ' benutzt' : '')}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', w)}
                onClick={() => setWahl(wahl === w ? null : w)}
              >
                {w}
              </button>
            ))}
          </div>
          <div className="actions">
            <button className="primary" disabled={!Object.keys(zu).length} onClick={pruefen}>
              <Check size={18} /> Prüfen
            </button>
          </div>
        </>
      )}
    </div>
  );
}
