import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { practiceSet } from '../srs.js';
import { Antje, antjeAn } from './Antje.jsx';

const TYPEN = [
  ['', 'Alle'],
  ['mc', 'Auswahl'],
  ['card', 'Karten'],
  ['open', 'Offen'],
];
const ARTEN = [
  ['', 'Beides'],
  ['wissen', 'Wissen'],
  ['rechnen', 'Rechnen'],
];
const GROESSEN = [5, 10, 15, 25];

// Auswahl als Chips statt Klapplisten: passt am Handy auf einen Bildschirm.
function Chips({ werte, wert, onWahl, label }) {
  return (
    <div className="wahl-chips" role="radiogroup" aria-label={label}>
      {werte.map(([v, name]) => (
        <button key={String(v)} role="radio" aria-checked={wert === v} className={'chip' + (wert === v ? ' an' : '')} onClick={() => onWahl(v)}>
          {name}
        </button>
      ))}
    </div>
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
      <h1 className="page">Üben</h1>
      {antjeAn(ctx) && <Antje klein anlass="ueben" />}
      <div className="card form-kompakt">
        <label className="feld">
          <span>Lernfeld</span>
          <select id="p-lf" value={lf} onChange={(e) => setLf(e.target.value)}>
            <option value="">Alle gemischt</option>
            {FIELDS.map((f) => (
              <option key={f.id} value={f.id}>
                {fieldLabel(f)} {f.title}
              </option>
            ))}
          </select>
        </label>
        <div className="feld">
          <span>Aufgabentyp</span>
          <Chips label="Aufgabentyp" werte={TYPEN} wert={type} onWahl={setType} />
        </div>
        <div className="feld">
          <span>Wissen oder Rechnen</span>
          <Chips label="Wissen oder Rechnen" werte={ARTEN} wert={kind} onWahl={setKind} />
        </div>
        <div className="feld">
          <span>Anzahl</span>
          <Chips label="Anzahl" werte={GROESSEN.map((g) => [g, String(g)])} wert={size} onWahl={setSize} />
        </div>
        <label className="schalter-zeile">
          <span>Nur meine Schwächen</span>
          <input id="p-weak" type="checkbox" className="ios-schalter" role="switch" checked={weak} onChange={(e) => setWeak(e.target.checked)} />
        </label>
      </div>
      <div className="fuss-aktion">
        <button
          className="primary big breit"
          disabled={!set.length}
          onClick={() => ctx.startSession('Übung', practiceSet(ctx.items, ctx.data, { lf, type, weak, kind, size }))}
        >
          <Play size={20} /> {Math.min(size, set.length)} Aufgaben starten
        </button>
        {!set.length && <p className="muted">{weak ? 'Noch keine Schwächen bekannt. Mach zuerst ein paar Runden.' : 'Keine passenden Aufgaben.'}</p>}
        <p className="muted klein">Freies Üben zählt mit: Bewertungen fließen in deine Wiederholungen ein.</p>
      </div>
    </div>
  );
}
