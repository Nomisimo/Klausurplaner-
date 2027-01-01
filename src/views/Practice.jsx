import React, { useState } from 'react';
import { ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { practiceSet } from '../srs.js';

const TYPEN = [
  ['', 'Alle'],
  ['mc', 'Auswahl'],
  ['card', 'Karten'],
  ['open', 'Offen'],
  ['verbinden', 'Verbinden'],
  ['zeichen', 'Symbole'],
];
const ARTEN = [
  ['', 'Beides'],
  ['wissen', 'Wissen'],
  ['rechnen', 'Rechnen'],
];
const SCHRITT = 5;
const MAX = 50;

// Zeile mit Klappliste: links der Name, rechts die Wahl
function Wahl({ id, name, werte, wert, onWahl }) {
  return (
    <li>
      <label className="wahl-zeile">
        <b>{name}</b>
        <select id={id} value={wert} onChange={(e) => onWahl(e.target.value)}>
          {werte.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
        <ChevronsUpDown size={16} className="muted wahl-pfeil" />
      </label>
    </li>
  );
}

export function Practice({ ctx }) {
  const [lf, setLf] = useState('');
  const [type, setType] = useState('');
  const [weak, setWeak] = useState(false);
  const [kind, setKind] = useState('');
  const [size, setSize] = useState(10);
  const set = practiceSet(ctx.items, ctx.data, { lf, type, weak, kind, size: 1000 });
  return (
    <div className="stack-v ueben">
      {ctx.leiste && <h1 className="page">Üben</h1>}
      <div className="form-kompakt">
        <div className="stepper" role="group" aria-label="Anzahl der Aufgaben">
          <button className="rund" aria-label="Weniger" disabled={size <= SCHRITT} onClick={() => setSize(size - SCHRITT)}>
            <Minus size={22} />
          </button>
          <span aria-live="polite">
            <b>{size}</b>
            <small>Aufgaben</small>
          </span>
          <button className="rund" aria-label="Mehr" disabled={size >= MAX} onClick={() => setSize(size + SCHRITT)}>
            <Plus size={22} />
          </button>
        </div>
        <ul className="ios-liste">
          <Wahl id="p-lf" name="Lernfeld" werte={[['', 'Alle'], ...FIELDS.map((f) => [f.id, `${fieldLabel(f)} ${f.title}`])]} wert={lf} onWahl={setLf} />
          <Wahl id="p-typ" name="Aufgabentyp" werte={TYPEN} wert={type} onWahl={setType} />
          <Wahl id="p-art" name="Art" werte={ARTEN} wert={kind} onWahl={setKind} />
          <li>
            <label className="schalter-zeile">
              <b>Nur Schwächen</b>
              <input id="p-weak" type="checkbox" className="ios-schalter" role="switch" checked={weak} onChange={(e) => setWeak(e.target.checked)} />
            </label>
          </li>
        </ul>
      </div>
      <div className="fuss-aktion">
        <button
          className="primary big breit"
          disabled={!set.length}
          onClick={() => ctx.startSession('Übung', practiceSet(ctx.items, ctx.data, { lf, type, weak, kind, size }))}
        >
          {set.length && set.length < size ? `${set.length} ${set.length === 1 ? 'Aufgabe' : 'Aufgaben'} starten` : 'Starten'}
        </button>
        {!set.length && <p className="muted">{weak ? 'Noch keine Schwächen bekannt. Mach zuerst ein paar Runden.' : 'Keine passenden Aufgaben.'}</p>}
      </div>
    </div>
  );
}
