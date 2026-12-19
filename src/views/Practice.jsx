import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { practiceSet } from '../srs.js';
import { Card } from './ui.jsx';

export function Practice({ ctx }) {
  const [lf, setLf] = useState('');
  const [type, setType] = useState('');
  const [weak, setWeak] = useState(false);
  const [kind, setKind] = useState('');
  const [size, setSize] = useState(15);
  const set = practiceSet(ctx.items, ctx.data, { lf, type, weak, kind, size: 1000 });
  return (
    <div className="stack-v">
      <h1 className="page">Üben</h1>
      <Card>
        <p className="muted">Freies Üben zählt mit: Bewertungen fließen in deine Wiederholungen ein.</p>
        <div className="form">
          <label>
            Lernfeld
            <select id="p-lf" value={lf} onChange={(e) => setLf(e.target.value)}>
              <option value="">Alle gemischt</option>
              {FIELDS.map((f) => (
                <option key={f.id} value={f.id}>
                  {fieldLabel(f)} {f.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Aufgabentyp
            <select id="p-type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Alle</option>
              <option value="mc">Multiple Choice</option>
              <option value="card">Karteikarten</option>
              <option value="open">Offene Fragen</option>
            </select>
          </label>
          <label>
            Wissen oder Rechnen
            <select id="p-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="">Beides</option>
              <option value="wissen">Nur Wissen (unterwegs, ohne Stift)</option>
              <option value="rechnen">Nur Rechnen</option>
            </select>
          </label>
          <label>
            Anzahl
            <input id="p-size" type="number" min="1" max="100" value={size} onChange={(e) => setSize(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} />
          </label>
          <label className="check">
            <input id="p-weak" type="checkbox" checked={weak} onChange={(e) => setWeak(e.target.checked)} /> Nur meine Schwächen
          </label>
        </div>
        <div className="actions">
          <button
            className="primary big"
            disabled={!set.length}
            onClick={() => ctx.startSession('Übung', practiceSet(ctx.items, ctx.data, { lf, type, weak, kind, size }))}
          >
            <Play size={20} /> {Math.min(size, set.length)} Aufgaben starten
          </button>
        </div>
        {!set.length && <p className="muted">{weak ? 'Noch keine Schwächen bekannt. Mach zuerst ein paar Runden.' : 'Keine passenden Aufgaben.'}</p>}
      </Card>
    </div>
  );
}
