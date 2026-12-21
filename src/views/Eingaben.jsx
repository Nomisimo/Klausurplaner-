import React, { useMemo, useState } from 'react';
import { Plus, X, ExternalLink } from 'lucide-react';
import { leseQuellen, linkOk } from '../quellen.js';
import { useMoodle } from './Moodle.jsx';

// Eingabefelder, die sich Aufgaben- und Lexikon-Editor teilen.

const ersetze = (liste, i, w) => liste.map((x, j) => (j === i ? w : x));
const ohne = (liste, i) => liste.filter((_, j) => j !== i);

// Reiter über dem Formular. fehler: Reiter mit einem Problem bekommen einen Punkt.
export function Reiter({ werte, aktiv, onWahl, fehler = new Set() }) {
  return (
    <div className="ab-chips edit-reiter" role="tablist">
      {werte.map(([id, name]) => (
        <button key={id} type="button" role="tab" aria-selected={aktiv === id} className={'chip' + (aktiv === id ? ' an' : '')} onClick={() => onWahl(id)}>
          {name}
          {fehler.has(id) && <span className="fehler-punkt" aria-label="unvollständig" />}
        </button>
      ))}
    </div>
  );
}

// Liste kurzer Texte, je Zeile ein Feld
export function ListenFeld({ werte, onChange, name, platzhalter = '', max = 12 }) {
  return (
    <div className="listen-feld">
      {werte.map((w, i) => (
        <div key={i} className="listen-zeile">
          <textarea rows={1} aria-label={`${name} ${i + 1}`} value={w} placeholder={platzhalter} onChange={(e) => onChange(ersetze(werte, i, e.target.value))} />
          <button type="button" className="icon-btn" aria-label={`${name} ${i + 1} entfernen`} onClick={() => onChange(ohne(werte, i))}>
            <X size={16} />
          </button>
        </div>
      ))}
      {werte.length < max && (
        <button type="button" className="small" onClick={() => onChange([...werte, ''])}>
          <Plus size={15} /> {name}
        </button>
      )}
    </div>
  );
}

// Quellen: je Zeile Titel und Link. Bekannte Quellen aus anderen Aufgaben füllen den Link gleich mit aus.
export function QuellenFeld({ ctx, werte, onChange }) {
  const moodle = useMoodle(ctx);
  const bekannt = useMemo(() => {
    const m = new Map();
    for (const t of ctx.store.tasks || []) for (const q of leseQuellen(t.quelle)) if (q.titel && !m.get(q.titel)) m.set(q.titel, q.url);
    for (const teil of ['faecher', 'themen']) for (const l of Object.values((moodle && moodle[teil]) || {})) for (const x of l) if (!m.get('Moodle: ' + x.titel)) m.set('Moodle: ' + x.titel, x.url);
    return m;
  }, [ctx.store.tasks, moodle]);
  const titel = (i, t) => onChange(ersetze(werte, i, { titel: t, url: werte[i].url || bekannt.get(t) || '' }));
  return (
    <div className="listen-feld">
      <datalist id="bekannte-quellen">
        {[...bekannt.keys()].sort((a, b) => a.localeCompare(b, 'de')).map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      {werte.map((q, i) => (
        <div key={i} className="quelle-zeile">
          <input list="bekannte-quellen" aria-label={`Quelle ${i + 1}`} value={q.titel} placeholder="z. B. DGUV Vorschrift 17 § 5 oder Moodle LS02: AB 4" onChange={(e) => titel(i, e.target.value)} />
          <input type="url" aria-label={`Link zu Quelle ${i + 1}`} className={linkOk(q.url) ? '' : 'falsch'} value={q.url} placeholder="Link (optional), https://…" onChange={(e) => onChange(ersetze(werte, i, { ...q, url: e.target.value }))} />
          {q.url && linkOk(q.url) && (
            <a className="icon-btn" href={q.url} target="_blank" rel="noopener noreferrer" aria-label="Link öffnen">
              <ExternalLink size={16} />
            </a>
          )}
          <button type="button" className="icon-btn" aria-label={`Quelle ${i + 1} entfernen`} onClick={() => onChange(ohne(werte, i))}>
            <X size={16} />
          </button>
        </div>
      ))}
      <button type="button" className="small" onClick={() => onChange([...werte, { titel: '', url: '' }])}>
        <Plus size={15} /> Quelle
      </button>
    </div>
  );
}

// Mehrere Werte aus einer Liste wählen: gewählte als Chips, darunter eine Suche.
export function MehrfachWahl({ werte, optionen, onChange, name, max = 20 }) {
  const [such, setSuch] = useState('');
  const namen = useMemo(() => new Map(optionen), [optionen]);
  const s = such.trim().toLowerCase();
  const treffer = s ? optionen.filter(([id, n]) => !werte.includes(id) && (n.toLowerCase().includes(s) || id.toLowerCase().includes(s))).slice(0, 8) : [];
  return (
    <div className="mehrfach">
      {werte.length > 0 && (
        <div className="ab-chips">
          {werte.map((id) => (
            <button key={id} type="button" className="chip" aria-label={`${namen.get(id) || id} entfernen`} onClick={() => onChange(werte.filter((x) => x !== id))}>
              {namen.get(id) || id} <X size={13} />
            </button>
          ))}
        </div>
      )}
      {werte.length < max && <input type="search" aria-label={`${name} suchen`} placeholder={`${name} suchen und hinzufügen`} value={such} onChange={(e) => setSuch(e.target.value)} />}
      {treffer.length > 0 && (
        <div className="ab-chips">
          {treffer.map(([id, n]) => (
            <button
              key={id}
              type="button"
              className="chip"
              onClick={() => {
                onChange([...werte, id]);
                setSuch('');
              }}
            >
              <Plus size={13} /> {n}
            </button>
          ))}
        </div>
      )}
      {s && !treffer.length && <small className="muted">Nichts gefunden.</small>}
    </div>
  );
}

// SVG einfügen oder als Datei laden
export function SvgFeld({ label, wert, onChange, zeilen = 5 }) {
  return (
    <>
      <label>
        {label}
        <textarea className="code" rows={zeilen} value={wert} onChange={(e) => onChange(e.target.value)} spellCheck={false} placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150">…</svg>'} />
      </label>
      <label className="file small">
        <Plus size={15} /> SVG-Datei laden
        <input
          type="file"
          accept=".svg,image/svg+xml"
          hidden
          onChange={(e) => {
            const f = e.target.files[0];
            e.target.value = '';
            if (f) f.text().then((t) => onChange(t.trim()));
          }}
        />
      </label>
    </>
  );
}

// Fuß beider Editoren: Notiz, Fehler, Abschicken, Abbrechen mit Rückfrage bei ungespeicherten Änderungen
export function EditorFuss({ a, geaendert, fehler, onSave, onClose, children }) {
  const [frage, setFrage] = useState(false);
  return (
    <div className="edit-fuss">
      {geaendert && fehler.length > 0 && (
        <ul className="error">
          {fehler.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      {a.err && <p className="error">{a.err}</p>}
      {frage ? (
        <div className="row">
          <span>Änderungen verwerfen?</span>
          <button type="button" className="danger small" onClick={() => onClose()}>
            Verwerfen
          </button>
          <button type="button" className="small" onClick={() => setFrage(false)}>
            Weiter bearbeiten
          </button>
        </div>
      ) : (
        <div className="row">
          <button type="button" className="primary" id="editor-senden" disabled={a.busy || !geaendert || fehler.length > 0} onClick={onSave}>
            Zur Freigabe schicken
          </button>
          {children}
          <button type="button" className="link" onClick={() => (geaendert ? setFrage(true) : onClose())}>
            Abbrechen
          </button>
        </div>
      )}
    </div>
  );
}
