import React, { useState } from 'react';
import { FileJson, Upload, Copy, Download, Check, Filter } from 'lucide-react';
import { parseImport, gruppen } from '../importformat.js';
import FORMAT_DOC from '../../docs/AUFGABEN-FORMAT.md';
import { jeBerufGezaehlt, waehlbareBerufe } from '../beruf.js';
import { Card } from './ui.jsx';

const PROMPT = (FORMAT_DOC.match(/## Prompt für deinen Agenten[\s\S]*?```text\n([\s\S]*?)```/) || [])[1] || '';

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return false;
  }
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Aufgaben-Dateien im Standardformat (docs/AUFGABEN-FORMAT.md) einlesen.
export function ImportCard({ ctx }) {
  const { store } = ctx;
  const server = store.mode === 'server';
  const mehrereBerufe = waehlbareBerufe(store).length > 1;
  const [res, setRes] = useState(null); // [{ name, ...parseImport }]
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('');

  async function readFiles(list) {
    setMsg('');
    setErr('');
    const out = [];
    for (const f of [...list].slice(0, 20)) out.push({ name: f.name, ...parseImport(await f.text()) });
    setRes(out);
  }

  const items = (res || []).flatMap((r) => r.items);
  const ids = (art) => [...new Set((res || []).flatMap((r) => r[art] || []))];
  const verbergen = ids('verbergen');
  const zeigen = ids('zeigen');
  const schalten = verbergen.length + zeigen.length;

  async function take() {
    setBusy(true);
    setErr('');
    try {
      if (server) {
        const r = await store.importieren(items, '', { ...(verbergen.length ? { verbergen } : {}), ...(zeigen.length ? { zeigen } : {}) });
        const altServer = schalten > 0 && r.verbergen === undefined;
        setMsg(
          [
            `${r.neu} neu`,
            r.aktualisiert ? `${r.aktualisiert} geändert (gelten als korrigiert)` : '',
            r.grafik ? `${r.grafik} mit neuer Grafik, Quelle oder Verweisen (Lernstand bleibt)` : '',
            r.verbergen ? `${r.verbergen} werden verborgen` : '',
            r.zeigen ? `${r.zeigen} werden wieder gezeigt` : '',
            r.unbekannt && r.unbekannt.length ? `${r.unbekannt.length} zum Verbergen oder Zeigen gibt es hier nicht` : '',
            r.unveraendert ? `${r.unveraendert} unverändert` : '',
            r.fehlerhaft.length ? `${r.fehlerhaft.length} fehlerhaft` : '',
          ]
            .filter(Boolean)
            .join(', ') + (r.meldung ? '. Die Datei liegt in den Meldungen und gilt, sobald sie freigegeben ist.' : '. Nichts einzureichen.'),
        );
        if (altServer) setErr('Verbergen und Wiederzeigen per Datei braucht Planer-Server 0.14.0. Diese ids wurden nicht eingereicht.');
      } else {
        for (const it of items) await store.put('cards', it.id, it);
        setMsg(`${items.length} Aufgaben übernommen. Sie liegen bei deinen eigenen Aufgaben.`);
      }
      setRes(null);
      setText('');
    } catch (e) {
      setErr(e.message || String(e));
    }
    setBusy(false);
  }

  return (
    <Card>
      <h2>
        <FileJson size={18} /> Aufgaben-Datei importieren
      </h2>
      <p className="muted">
        Gib deinem Agenten Prompt, Anleitung und Material. Die fertige .json-Datei lädst du hier hoch.
        {server ? ' Danach unter Meldungen freigeben.' : ''}
      </p>
      <div className="row">
        <button className="small" onClick={async () => setCopied((await copy(PROMPT)) ? 'prompt' : 'fail')}>
          {copied === 'prompt' ? <Check size={15} /> : <Copy size={15} />} Prompt kopieren
        </button>
        <button className="small" onClick={() => download('AUFGABEN-FORMAT.md', FORMAT_DOC, 'text/markdown')}>
          <Download size={15} /> Anleitung herunterladen
        </button>
        <button className="small" onClick={async () => setCopied((await copy(FORMAT_DOC)) ? 'doc' : 'fail')}>
          {copied === 'doc' ? <Check size={15} /> : <Copy size={15} />} Anleitung kopieren
        </button>
      </div>
      {copied === 'fail' && <p className="error">Kopieren hat nicht geklappt. Nimm „Anleitung herunterladen“.</p>}
      <label className="file">
        <Upload size={18} /> .json-Dateien wählen
        <input id="imp-file" type="file" accept=".json,application/json,text/plain" multiple onChange={(e) => (readFiles(e.target.files), (e.target.value = ''))} />
      </label>
      <details>
        <summary>oder JSON einfügen</summary>
        <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder='{ "format": "pruefungsplaner-aufgaben", … }' />
        <button className="small" disabled={!text.trim()} onClick={() => setRes([{ name: 'eingefügt', ...parseImport(text) }])}>
          Prüfen
        </button>
      </details>
      {res &&
        res.map((r, i) => (
          <div key={i} className="import-res">
            <b>{r.name}</b>
            {r.autor && (
              <span className="muted">
                {' '}
                · Autor {r.autor} ({r.agent}){r.titel ? ` · ${r.titel}` : ''}
              </span>
            )}
            <p>
              {r.items.length} Aufgaben lesbar.
              {r.verbergen ? ` ${r.verbergen.length} sollen verborgen werden.` : ''}
              {r.zeigen ? ` ${r.zeigen.length} sollen wieder erscheinen.` : ''}
              {!server && (r.verbergen || r.zeigen) ? ' Verbergen und Wiederzeigen geht nur mit Server.' : ''}
            </p>
            {r.items.length > 0 && (mehrereBerufe || jeBerufGezaehlt(r.items).some((b, j) => j && b.n)) && (
              <p className="je-beruf">
                Davon für{' '}
                {jeBerufGezaehlt(r.items).map((b, j) => (
                  <React.Fragment key={b.id}>
                    {j ? ', ' : ''}
                    {b.kurz}: <b>{b.n}</b>
                  </React.Fragment>
                ))}
              </p>
            )}
            {r.fehler.length > 0 && (
              <details open>
                <summary className="error">{r.fehler.length} Fehler (diese Aufgaben werden nicht übernommen)</summary>
                <ul>
                  {r.fehler.slice(0, 30).map((f, j) => (
                    <li key={j}>{f}</li>
                  ))}
                </ul>
              </details>
            )}
            {r.hinweise.length > 0 && (
              <details>
                <summary>{r.hinweise.length} Hinweise</summary>
                <ul>
                  {r.hinweise.slice(0, 30).map((f, j) => (
                    <li key={j}>{f}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        ))}
      {items.length + (server ? schalten : 0) > 0 && (
        <button className="primary" disabled={busy} onClick={take}>
          <Upload size={16} /> {items.length + (server ? schalten : 0)} Aufgaben {server ? 'einreichen' : 'übernehmen'}
        </button>
      )}
      {msg && <p className="okmsg">{msg}</p>}
      {err && <p className="error">{err}</p>}
    </Card>
  );
}

// Welche Aufgaben nutze ich? Nach Autor und nach Agent abwählbar.
export function TaskChoice({ ctx }) {
  const { store, data, allItems, items } = ctx;
  const [such, setSuch] = useState('');
  const aus = data.settings.aus || [];
  const g = gruppen(allItems);
  if (g.autoren.length + g.agenten.length + g.quellen.length < 2) return null;
  const toggle = (key, on) => store.putSettings({ aus: on ? aus.filter((k) => k !== key) : [...aus, key] });
  const Box = ({ x }) => (
    <label className="check">
      <input type="checkbox" checked={!aus.includes(x.key)} onChange={(e) => toggle(x.key, e.target.checked)} />
      <span>
        {x.name} <small className="muted">({x.n})</small>
      </span>
    </label>
  );
  const s = such.trim().toLowerCase();
  const quellen = s ? g.quellen.filter((x) => x.name.toLowerCase().includes(s)) : g.quellen;
  const quellenAus = g.quellen.filter((x) => aus.includes(x.key)).length;
  const alle = (an) => {
    const keys = new Set(quellen.map((x) => x.key));
    store.putSettings({ aus: an ? aus.filter((k) => !keys.has(k)) : [...new Set([...aus, ...keys])] });
  };
  return (
    <Card>
      <h2>
        <Filter size={18} /> Welche Aufgaben nutzen?
      </h2>
      <p className="muted">
        {items.length} von {allItems.length} Aufgaben an. Dein Lernstand bleibt auch bei abgewählten erhalten.
      </p>
      {g.autoren.length > 0 && <h3>Autor</h3>}
      <div className="filter-list">
        {g.autoren.map((x) => (
          <Box key={x.key} x={x} />
        ))}
      </div>
      {g.agenten.length > 0 && <h3>Agent</h3>}
      <div className="filter-list">
        {g.agenten.map((x) => (
          <Box key={x.key} x={x} />
        ))}
      </div>
      {g.quellen.length > 0 && (
        <details className="quellen-filter">
          <summary>
            Quellen ({g.quellen.length}
            {quellenAus ? `, ${quellenAus} abgewählt` : ''})
          </summary>
          <p className="muted">Eine Aufgabe fällt erst weg, wenn alle ihre Quellen abgewählt sind.</p>
          <div className="actions">
            <input type="search" placeholder="Quelle suchen, z. B. DIN oder DGUV" value={such} onChange={(e) => setSuch(e.target.value)} />
            <button className="small" onClick={() => alle(true)}>
              {s ? 'Treffer an' : 'Alle an'}
            </button>
            <button className="small" onClick={() => alle(false)}>
              {s ? 'Treffer aus' : 'Alle aus'}
            </button>
          </div>
          <div className="filter-list">
            {quellen.map((x) => (
              <Box key={x.key} x={x} />
            ))}
          </div>
        </details>
      )}
    </Card>
  );
}
