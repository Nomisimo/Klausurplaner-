import React, { useState, useEffect } from 'react';
import { Upload, Sparkles, Loader2, Trash2, Check, FileText } from 'lucide-react';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { getSample, analyzeMaterial, applyCheck, aiError } from '../ai.js';
import { extract, chunkText, fileKind } from '../extract.js';
import { newId } from '../store.js';
import { Card } from './ui.jsx';
import { FormulaBook } from './FormulaBook.jsx';

const MAX_TEXT = 100000;
const MAX_CHUNKS = 8;

export function Material({ ctx }) {
  const { data, store } = ctx;
  const [hasAi, setHasAi] = useState(null);
  const [file, setFile] = useState(null);
  const [paste, setPaste] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');
  const [drafts, setDrafts] = useState(null);
  const [source, setSource] = useState(null); // { name, kind, text, file }

  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);

  async function run() {
    setErr('');
    setDrafts(null);
    try {
      let text = paste.trim();
      let images = [];
      let kind = 'text';
      const nm = name.trim() || (file ? file.name : 'Eingefügter Text');
      if (file) {
        setStatus('Datei wird gelesen …');
        const r = await extract(file, setStatus);
        text = r.text.trim();
        images = r.images;
        kind = r.kind;
      }
      if (!text && !images.length) throw new Error('Kein Text gefunden. Bei gescannten PDFs bitte Fotos der Seiten hochladen.');
      const out = [];
      if (images.length) {
        setStatus('Claude liest das Foto …');
        out.push(await analyzeMaterial({ images, name: nm }));
        text = out[0].text;
      } else {
        const parts = chunkText(text).slice(0, MAX_CHUNKS);
        for (let i = 0; i < parts.length; i++) {
          setStatus(`Claude wertet Teil ${i + 1} von ${parts.length} aus …`);
          out.push(await analyzeMaterial({ text: parts[i], name: nm }));
        }
      }
      setStatus('Zweite Prüfung der Aufgaben …');
      for (const d of out) {
        d.items = (await applyCheck(d.items)).map((it) => ({ ...it, keep: true }));
        if (!fieldById[d.lf].topics.includes(d.thema) && !d.thema) d.thema = fieldById[d.lf].topics[0];
      }
      setSource({ name: nm, kind, text, file });
      setDrafts(out);
    } catch (e) {
      setErr(aiError(e));
    }
    setStatus('');
  }

  async function save() {
    setStatus('Wird gespeichert …');
    try {
      let assetId = null;
      if (source.file && source.kind !== 'text') {
        const assets = await window.claude?.use?.('assets');
        if (assets) {
          try {
            assetId = (await assets.upload(source.file)).id;
          } catch (e) {
            console.warn('Original nicht hochgeladen', e);
          }
        }
      }
      const mid = newId('m');
      const now = new Date().toISOString();
      const first = drafts[0];
      await store.put('materials', mid, {
        name: source.name,
        kind: source.kind,
        lf: first.lf,
        topic: first.thema,
        text: source.text.slice(0, MAX_TEXT),
        truncated: source.text.length > MAX_TEXT,
        assetId,
        created: now,
      });
      for (const d of drafts) {
        const lid = newId('l');
        await store.put('lessons', lid, { lf: d.lf, topic: d.thema, title: d.titel, points: d.punkte, zweifel: d.zweifel, src: 'material', materialId: mid, created: now });
        for (const it of d.items.filter((x) => x.keep)) {
          const { keep, ...rest } = it;
          await store.put('cards', newId('c'), { ...rest, lf: d.lf, topic: d.thema, src: 'material', materialId: mid, lessonId: lid, created: now });
        }
      }
      setDrafts(null);
      setSource(null);
      setFile(null);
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
      <h1 className="page">Material</h1>
      <Card>
        <h2>Lernzettel importieren</h2>
        <p className="muted">
          Foto, PDF, Word oder Text. Claude ordnet es einem Lernfeld zu, macht eine Lektion und Aufgaben daraus und prüft sie ein zweites Mal. Du bestätigst vor dem Speichern. Alles bleibt in deinem privaten Speicher dieser Seite.
        </p>
        {hasAi === false && <p className="error">Claude ist hier nicht verfügbar. Import funktioniert nur, wenn die App als Claude-Seite geöffnet ist.</p>}
        <div className="form">
          <label className="file">
            <Upload size={18} /> {file ? file.name : 'Datei wählen'}
            <input id="m-file" type="file" accept="image/*,.pdf,.docx,.txt,.md" onChange={(e) => setFile(e.target.files[0] || null)} />
          </label>
          <label>
            oder Text einfügen
            <textarea id="m-paste" rows={5} value={paste} onChange={(e) => setPaste(e.target.value)} disabled={!!file} placeholder="Text aus Notion, Google Docs …" />
          </label>
          <label>
            Name (optional)
            <input id="m-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Block 2, LS05" />
          </label>
        </div>
        <div className="actions">
          <button className="primary" disabled={busy || !hasAi || (!file && !paste.trim())} onClick={run}>
            <Sparkles size={18} /> Auswerten
          </button>
          {file && (
            <button
              className="link"
              onClick={() => {
                setFile(null);
                document.getElementById('m-file').value = '';
              }}
            >
              Datei entfernen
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

      <FormulaBook ctx={ctx} />

      {drafts && <Review drafts={drafts} setDrafts={setDrafts} onSave={save} onCancel={() => setDrafts(null)} busy={busy} />}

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

function Review({ drafts, setDrafts, onSave, onCancel, busy }) {
  const upd = (i, patch) => setDrafts(drafts.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const total = drafts.reduce((n, d) => n + d.items.filter((x) => x.keep).length, 0);
  return (
    <Card className="review">
      <h2>Vorschlag prüfen</h2>
      {drafts.map((d, i) => (
        <div key={i} className="draft">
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
                <li key={k}>{p}</li>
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
                      {it.q}
                    </b>
                    <span className="muted">
                      {it.a}
                      {it.options ? ` (falsch: ${it.options.slice(1).join(' | ')})` : ''}
                    </span>
                    {it.erkl && <small className="muted">{it.erkl}</small>}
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
