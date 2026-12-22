import React, { useState, useEffect } from 'react';
import { Upload, Sparkles, Loader2, Trash2, Check, FileText } from 'lucide-react';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { getSample, analyzeMaterial, applyCheck, aiError } from '../ai.js';
import { extract, chunkText, fileKind } from '../extract.js';
import { newId } from '../store.js';
import { Card } from './ui.jsx';
import { setLocal } from '../server-api.js';
import { mitStandard } from '../dynamisch.js';
import { MoodleUpload, useMoodle } from './Moodle.jsx';
import { BlattEinlesen, Auswertung } from './Arbeitsblatt.jsx';
import { fx } from './Formel.jsx';

const MAX_TEXT = 100000;
const MAX_CHUNKS = 8;
const MAX_FILES = 25;

// Material und Import ist im Profil in Unterseiten geteilt (siehe Profil.jsx). Hier stehen die Teile,
// die nicht schon eine eigene Karte in Aufgaben.jsx, FormulaBook.jsx oder Moodle.jsx haben.

// Moodle-Links laden und ein Arbeitsblatt einlesen
export function MoodleBlaetter({ ctx }) {
  const { store } = ctx;
  const moodle = useMoodle(ctx);
  const [eingelesen, setEingelesen] = useState(null);
  return (
    <>
      <Card>
        <h2>{store.mode === 'server' ? 'Arbeitsblatt einlesen' : 'Moodle und Arbeitsblätter'}</h2>
        {store.mode !== 'server' && (
          <details className="moodle-laden">
            <summary>{moodle ? 'Moodle-Links ersetzen' : 'Moodle-Links laden'}</summary>
            <MoodleUpload ctx={ctx} knapp />
          </details>
        )}
        <div className="actions">
          <BlattEinlesen ctx={ctx} onGelesen={(zeilen, titel) => setEingelesen({ zeilen, titel })} />
        </div>
      </Card>
      {eingelesen && (
        <div className="arbeitsblatt-bg">
          <Auswertung ctx={ctx} titel={eingelesen.titel} zeilen={eingelesen.zeilen} onClose={() => setEingelesen(null)} />
        </div>
      )}
    </>
  );
}

// Ohne Server: hier anmelden, damit alle Geräte denselben Stand haben
export function MitServerVerbinden({ ctx }) {
  const { store } = ctx;
  return (
    <Card>
      <h2>Mit Server verbinden</h2>
      <p className="muted">Mit einem Konto auf dem Planer-Server hast du am Handy, im Browser und am PC denselben Stand und die gemeinsamen Aufgaben.</p>
      <button
        className="primary"
        onClick={() => {
          setLocal(false);
          store.mode = 'login';
          store.emit();
        }}
      >
        Anmelden
      </button>
    </Card>
  );
}

// Lernzettel mit Claude auswerten, prüfen, speichern, und die Liste des eigenen Materials
export function Lernzettel({ ctx }) {
  const { data, store } = ctx;
  const [hasAi, setHasAi] = useState(null);
  const [files, setFiles] = useState([]);
  const [paste, setPaste] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');
  const [drafts, setDrafts] = useState(null);
  const [sources, setSources] = useState([]); // [{ name, kind, text, file }]

  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);

  async function run() {
    setErr('');
    setDrafts(null);
    const list = files.length ? files.slice(0, MAX_FILES) : [null];
    const srcs = [];
    const all = [];
    const problems = [];
    for (let fi = 0; fi < list.length; fi++) {
      const file = list[fi];
      const tag = list.length > 1 ? `Datei ${fi + 1} von ${list.length}: ` : '';
      try {
        let text = paste.trim();
        let images = [];
        let kind = 'text';
        const nm = (list.length === 1 && name.trim()) || (file ? file.name.replace(/\.[^.]+$/, '') : 'Eingefügter Text');
        if (file) {
          setStatus(tag + 'Datei wird gelesen …');
          const r = await extract(file, (m) => setStatus(tag + m));
          text = r.text.trim();
          images = r.images;
          kind = r.kind;
        }
        if (!text && !images.length) throw new Error('kein Text gefunden (bei gescannten PDFs bitte Fotos der Seiten hochladen)');
        const out = [];
        if (images.length) {
          setStatus(tag + 'Claude liest das Foto …');
          out.push(await analyzeMaterial({ images, name: nm }));
          text = out[0].text;
        } else {
          const parts = chunkText(text).slice(0, MAX_CHUNKS);
          for (let i = 0; i < parts.length; i++) {
            setStatus(`${tag}Claude wertet Teil ${i + 1} von ${parts.length} aus …`);
            out.push(await analyzeMaterial({ text: parts[i], name: nm }));
          }
        }
        setStatus(tag + 'Zweite Prüfung der Aufgaben …');
        for (const d of out) {
          d.items = (await applyCheck(d.items)).map((it) => ({ ...it, keep: true }));
          if (!d.thema) d.thema = fieldById[d.lf].topics[0];
          d.src = srcs.length;
          all.push(d);
        }
        srcs.push({ name: nm, kind, text, file });
      } catch (e) {
        problems.push(`${file ? file.name : 'Text'}: ${aiError(e)}`);
        if (e && (e.code === 'rate_limited' || e.code === 'not_granted')) break;
      }
    }
    if (problems.length) setErr('Nicht ausgewertet: ' + problems.join(' · '));
    if (all.length) {
      setSources(srcs);
      setDrafts(all);
    }
    setStatus('');
  }

  async function save() {
    setStatus('Wird gespeichert …');
    try {
      const assets = await window.claude?.use?.('assets');
      const now = new Date().toISOString();
      for (let si = 0; si < sources.length; si++) {
        const source = sources[si];
        const mine = drafts.filter((d) => d.src === si);
        if (!mine.length) continue;
        setStatus(`Wird gespeichert: ${source.name} …`);
        let assetId = null;
        if (assets && source.file && source.kind !== 'text') {
          try {
            assetId = (await assets.upload(source.file)).id;
          } catch (e) {
            console.warn('Original nicht hochgeladen', e);
          }
        }
        const mid = newId('m');
        await store.put('materials', mid, {
          name: source.name,
          kind: source.kind,
          lf: mine[0].lf,
          topic: mine[0].thema,
          text: source.text.slice(0, MAX_TEXT),
          truncated: source.text.length > MAX_TEXT,
          assetId,
          created: now,
        });
        for (const d of mine) {
          const lid = newId('l');
          await store.put('lessons', lid, { lf: d.lf, topic: d.thema, title: d.titel, points: d.punkte, zweifel: d.zweifel, src: 'material', materialId: mid, created: now });
          for (const it of d.items.filter((x) => x.keep)) {
            const { keep, ...rest } = it;
            await store.put('cards', newId('c'), { ...rest, lf: d.lf, topic: d.thema, src: 'material', materialId: mid, lessonId: lid, created: now });
          }
        }
      }
      setDrafts(null);
      setSources([]);
      setFiles([]);
      setPaste('');
      setName('');
      const input = document.getElementById('m-file');
      if (input) input.value = '';
    } catch (e) {
      setErr(aiError(e));
    }
    setStatus('');
  }

  async function removeMaterial(m) {
    const cards = Object.values(data.cards).filter((c) => c.materialId === m.id);
    const lessons = Object.values(data.lessons).filter((l) => l.materialId === m.id);
    for (const c of cards) await store.del('cards', c.id);
    for (const l of lessons) await store.del('lessons', l.id);
    if (m.assetId) {
      const assets = await window.claude?.use?.('assets');
      if (assets) await assets.delete(m.assetId).catch(() => {});
    }
    await store.del('materials', m.id);
  }

  const mats = Object.values(data.materials).sort((a, b) => (b.created || '').localeCompare(a.created || ''));
  const busy = !!status;

  return (
    <div className="stack-v">
      <Card>
        <h2>Lernzettel mit Claude auswerten</h2>
        <p className="muted">
          Fotos, PDFs, Word-Dateien oder Text, auch viele auf einmal (z. B. alle Arbeitsblätter aus Moodle). Claude ordnet es einem Lernfeld zu, macht eine Lektion und Aufgaben daraus und prüft sie ein zweites Mal. Du bestätigst vor dem Speichern. Alles bleibt in deinem privaten Speicher dieser Seite.
        </p>
        {hasAi === false && (
          <p className="error">
            Das geht nur, wenn die App als Claude-Seite geöffnet ist. Sonst: Gib deine Lernzettel mit dem Prompt unter „Aufgaben-Datei importieren“ deinem eigenen Agenten und lade die Datei dort hoch.
          </p>
        )}
        <div className="form">
          <label className="file">
            <Upload size={18} /> {files.length > 1 ? `${files.length} Dateien gewählt` : files.length ? files[0].name : 'Dateien wählen (auch mehrere)'}
            <input id="m-file" type="file" multiple accept="image/*,.pdf,.docx,.txt,.md" onChange={(e) => setFiles([...e.target.files])} />
          </label>
          <label>
            oder Text einfügen
            <textarea id="m-paste" rows={5} value={paste} onChange={(e) => setPaste(e.target.value)} disabled={files.length > 0} placeholder="Text aus Notion, Google Docs …" />
          </label>
          <label>
            Name (optional)
            <input id="m-name" value={name} disabled={files.length > 1} onChange={(e) => setName(e.target.value)} placeholder={files.length > 1 ? 'Dateiname wird verwendet' : 'z. B. Block 2, LS05'} />
          </label>
        </div>
        <div className="actions">
          <button className="primary" disabled={busy || !hasAi || (!files.length && !paste.trim())} onClick={run}>
            <Sparkles size={18} /> Auswerten
          </button>
          {files.length > 0 && (
            <button
              className="link"
              onClick={() => {
                setFiles([]);
                document.getElementById('m-file').value = '';
              }}
            >
              Auswahl leeren
            </button>
          )}
        </div>
        {status && (
          <p className="muted">
            <Loader2 className="spin" size={18} /> {status}
          </p>
        )}
        {err && <p className="error">{err}</p>}
      </Card>

      {drafts && <Review drafts={drafts} sources={sources} setDrafts={setDrafts} onSave={save} onCancel={() => setDrafts(null)} busy={busy} />}

      <Card>
        <h2>Dein Material</h2>
        {mats.length === 0 ? (
          <p className="muted">Noch nichts importiert.</p>
        ) : (
          <ul className="list">
            {mats.map((m) => {
              const n = Object.values(data.cards).filter((c) => c.materialId === m.id).length;
              return (
                <li key={m.id} className="topic">
                  <span>
                    <FileText size={16} /> <b>{m.name}</b>{' '}
                    <small className="muted">
                      · {fieldLabel(fieldById[m.lf] || FIELDS[0])} · {n} Aufgaben · {new Date(m.created).toLocaleDateString('de-DE')}
                    </small>
                    {m.assetId && (
                      <>
                        {' '}
                        <a href={'/_blob/' + encodeURIComponent(m.assetId)} target="_blank" rel="noreferrer">
                          Original
                        </a>
                      </>
                    )}
                  </span>
                  <DeleteButton onConfirm={() => removeMaterial(m)} />
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

function DeleteButton({ onConfirm }) {
  const [ask, setAsk] = useState(false);
  if (ask)
    return (
      <span className="actions">
        <button className="small danger" onClick={onConfirm}>
          Mit Aufgaben löschen
        </button>
        <button className="small link" onClick={() => setAsk(false)}>
          Abbrechen
        </button>
      </span>
    );
  return (
    <button className="small" aria-label="Löschen" onClick={() => setAsk(true)}>
      <Trash2 size={16} />
    </button>
  );
}

function Review({ drafts, sources, setDrafts, onSave, onCancel, busy }) {
  const upd = (i, patch) => setDrafts(drafts.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const total = drafts.reduce((n, d) => n + d.items.filter((x) => x.keep).length, 0);
  return (
    <Card className="review">
      <h2>Vorschlag prüfen</h2>
      {drafts.map((d, i) => (
        <div key={i} className="draft">
          {sources.length > 1 && <p className="src">Aus: {sources[d.src] && sources[d.src].name}</p>}
          <div className="form">
            <label>
              Titel
              <input id={'d-title-' + i} value={d.titel} onChange={(e) => upd(i, { titel: e.target.value })} />
            </label>
            <label>
              Lernfeld
              <select id={'d-lf-' + i} value={d.lf} onChange={(e) => upd(i, { lf: e.target.value })}>
                {FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {fieldLabel(f)} {f.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Thema
              <input id={'d-topic-' + i} list={'topics-' + i} value={d.thema} onChange={(e) => upd(i, { thema: e.target.value })} />
              <datalist id={'topics-' + i}>
                {fieldById[d.lf].topics.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </label>
          </div>
          {d.punkte.length > 0 && (
            <ul className="points">
              {d.punkte.map((p, k) => (
                <li key={k}>{fx(p)}</li>
              ))}
            </ul>
          )}
          {d.zweifel.length > 0 && (
            <div className="warn card">
              <b>Im Zettel stimmt vermutlich etwas nicht:</b>
              <ul>
                {d.zweifel.map((z, k) => (
                  <li key={k}>
                    {z.stelle}: {z.korrektur}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul className="list">
            {d.items.map((it, k) => (
              <li key={k} className="qa pick">
                <label className="check">
                  <input
                    type="checkbox"
                    checked={it.keep}
                    onChange={(e) => upd(i, { items: d.items.map((x, j) => (j === k ? { ...x, keep: e.target.checked } : x)) })}
                  />
                  <span>
                    <b>
                      {it.type === 'open' ? 'Offen: ' : it.type === 'mc' ? 'Auswahl: ' : ''}
                      {it.calc ? '(Rechnen) ' : ''}
                      {fx(mitStandard(it).q)}
                    </b>
                    <span className="muted">
                      {fx(mitStandard(it).a)}
                      {it.options ? ` (falsch: ${it.options.slice(1).join(' | ')})` : ''}
                    </span>
                    {it.erkl && <small className="muted">{fx(mitStandard(it).erkl)}</small>}
                    {it.quelle && <small className="muted">Stelle: {it.quelle}</small>}
                    {it.checkNote && <small className="fix">Korrigiert: {it.checkNote}</small>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="actions">
        <button className="primary" disabled={busy} onClick={onSave}>
          <Check size={18} /> {total} Aufgaben speichern
        </button>
        <button className="link" onClick={onCancel}>
          Verwerfen
        </button>
      </div>
    </Card>
  );
}
