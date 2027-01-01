import React, { useState } from 'react';
import { Check, ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { practiceSet } from '../srs.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { outfitMotiv } from '../truhen.js';
import { useKuerzel } from '../kuerzel.js';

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

function Stepper({ size, setSize }) {
  return (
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
  );
}

export function Practice({ ctx }) {
  return ctx.breit ? <PracticeBreit ctx={ctx} /> : <PracticeSchmal ctx={ctx} />;
}

function PracticeSchmal({ ctx }) {
  const [lf, setLf] = useState('');
  const [type, setType] = useState('');
  const [weak, setWeak] = useState(false);
  const [kind, setKind] = useState('');
  const [size, setSize] = useState(10);
  const set = practiceSet(ctx.items, ctx.data, { lf, type, weak, kind, size: 1000 });
  return (
    <div className="stack-v ueben">
      <div className="form-kompakt">
        <Stepper size={size} setSize={setSize} />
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

// Reihe von Knöpfen, von denen einer gewählt ist
function Chips({ name, werte, wert, onWahl }) {
  return (
    <div role="radiogroup" aria-label={name}>
      <h3>{name}</h3>
      <div className="pc-chips">
        {werte.map(([v, text]) => (
          <button key={v} role="radio" aria-checked={wert === v} className={'chip' + (wert === v ? ' an' : '')} onClick={() => onWahl(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

// Am PC ist alles auf einen Blick da: links die Auswahl, rechts Anzahl und Start. Mehrere Lernfelder gehen zusammen.
function PracticeBreit({ ctx }) {
  const [lfs, setLfs] = useState([]);
  const [type, setType] = useState('');
  const [weak, setWeak] = useState(false);
  const [kind, setKind] = useState('');
  const [size, setSize] = useState(10);
  const items = lfs.length ? ctx.items.filter((it) => lfs.includes(it.lf)) : ctx.items;
  const set = practiceSet(items, ctx.data, { type, weak, kind, size: 1000 });
  const los = () => set.length && ctx.startSession('Übung', practiceSet(items, ctx.data, { type, weak, kind, size }));
  useKuerzel({ Enter: los });
  const felder = lfs.length ? FIELDS.filter((f) => lfs.includes(f.id)).map(fieldLabel).join(', ') : 'Alle Lernfelder';
  return (
    <div className="pc-ueben">
      <section className="pc-karte form-kompakt">
        <div role="group" aria-label="Lernfelder">
          <h3>Lernfelder</h3>
          <div className="pc-felder">
            <button className={lfs.length ? '' : 'an'} aria-pressed={!lfs.length} onClick={() => setLfs([])}>
              <b>
                <Check size={17} />
              </b>
              <span>Alle Lernfelder</span>
            </button>
            {FIELDS.map((f) => (
              <button key={f.id} className={lfs.includes(f.id) ? 'an' : ''} aria-pressed={lfs.includes(f.id)} onClick={() => setLfs(lfs.includes(f.id) ? lfs.filter((x) => x !== f.id) : [...lfs, f.id])}>
                <b>{f.nr || '§'}</b>
                <span>{f.title}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="pc-halb">
          <Chips name="Aufgabentyp" werte={TYPEN} wert={type} onWahl={setType} />
          <Chips name="Art" werte={ARTEN} wert={kind} onWahl={setKind} />
        </div>
      </section>
      <aside className="pc-karte pc-startkarte">
        {ctx.data.settings.antje && <AntjeFigur id={outfitMotiv(ctx.data.settings)} pose="neutral" abwechseln={false} />}
        <Stepper size={size} setSize={setSize} />
        <p className="muted">{[felder, kind && ARTEN.find(([v]) => v === kind)[1], type && TYPEN.find(([v]) => v === type)[1]].filter(Boolean).join(' · ')}</p>
        <label className="schalter-zeile">
          <b>Nur Schwächen</b>
          <input id="p-weak" type="checkbox" className="ios-schalter" role="switch" checked={weak} onChange={(e) => setWeak(e.target.checked)} />
        </label>
        <button className="primary big" disabled={!set.length} onClick={los}>
          {set.length && set.length < size ? `${set.length} ${set.length === 1 ? 'Aufgabe' : 'Aufgaben'} starten` : 'Starten'} <kbd>↵</kbd>
        </button>
        {!set.length && <p className="muted">{weak ? 'Noch keine Schwächen bekannt. Mach zuerst ein paar Runden.' : 'Keine passenden Aufgaben.'}</p>}
      </aside>
    </div>
  );
}
