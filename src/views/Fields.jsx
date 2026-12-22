import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Sparkles, Loader2, Trash2 } from 'lucide-react';
import { FIELDS, fieldById, fieldLabel, areaById } from '../data/curriculum.js';
import { BASIS_LESSON_LIST, KNOWN_ERRORS } from '../data/basis.js';
import { fieldStats, topicCoverage, recall } from '../srs.js';
import { getSample, lessonForGap, applyCheck, aiError } from '../ai.js';
import { newId } from '../store.js';
import { Bar, pct, Card } from './ui.jsx';
import { FORMULAS } from '../data/formulas.js';
import { mitStandard } from '../dynamisch.js';
import { fx } from './Formel.jsx';

export function Fields({ ctx }) {
  const [open, setOpen] = useState(null);
  const [lesson, setLesson] = useState(null);
  useEffect(() => {
    scrollTo(0, 0);
  }, [open, lesson]);
  if (lesson) return <Lesson ctx={ctx} lesson={lesson} onBack={() => setLesson(null)} />;
  if (open) return <FieldDetail ctx={ctx} field={fieldById[open]} onBack={() => setOpen(null)} onLesson={setLesson} />;
  const fs = fieldStats(ctx.lernItems, ctx.data);
  return (
    <div className="stack-v">
      <h1 className="page">Lernfelder</h1>
      <TaskCount ctx={ctx} />
      <div className="fields">
        {FIELDS.map((f) => {
          const s = fs[f.id];
          return (
            <button key={f.id} className="field" onClick={() => setOpen(f.id)}>
              <span className="nr">{fieldLabel(f)}</span>
              <span className="ti">{f.title}</span>
              <span className="meta">
                {f.areas.map((a) => areaById[a].short).join(', ')} · {s.seen}/{s.total} gesehen
                {s.due ? ` · ${s.due} fällig` : ''}
              </span>
              <Bar value={s.ready} tone={f.areas.includes('energie') ? 'hot' : ''} />
            </button>
          );
        })}
      </div>
      <Card>
        <h2>Häufige Fehler in Lernzetteln</h2>
        <table className="stack">
          <thead>
            <tr>
              <th>Im Zettel</th>
              <th>Richtig</th>
            </tr>
          </thead>
          <tbody>
            {KNOWN_ERRORS.map(([w, r]) => (
              <tr key={w}>
                <td>{w}</td>
                <td>{r}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function FieldDetail({ ctx, field, onBack, onLesson }) {
  const { data, items, store } = ctx;
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [hasAi, setHasAi] = useState(false);
  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);
  const fs = fieldStats(ctx.lernItems, data)[field.id];
  const cov = topicCoverage(field.id, items, data);
  const lessons = [...BASIS_LESSON_LIST.filter((l) => l.lf === field.id), ...Object.values(data.lessons).filter((l) => l.lf === field.id)];
  const fItems = items.filter((it) => it.lf === field.id);

  async function fillGap(topic) {
    setBusy(topic);
    setErr('');
    try {
      const r = await lessonForGap(field, topic);
      const checked = await applyCheck(r.items);
      const lid = newId('l');
      await store.put('lessons', lid, { lf: field.id, topic, title: r.titel, points: r.punkte, sources: r.quellen, src: 'ki', created: new Date().toISOString() });
      for (const it of checked) {
        await store.put('cards', newId('c'), { ...it, lf: field.id, topic, src: 'ki', lessonId: lid, created: new Date().toISOString() });
      }
    } catch (e) {
      setErr(aiError(e));
    }
    setBusy('');
  }

  return (
    <div className="stack-v">
      <button className="link back" onClick={onBack}>
        <ChevronLeft size={18} /> Alle Lernfelder
      </button>
      <h1 className="page">
        {fieldLabel(field)} {field.title}
      </h1>
      <Card>
        <div className="row">
          <span className="lbl">Abrufbar</span>
          <Bar value={fs.ready} />
          <span className="num">{pct(fs.ready)}</span>
        </div>
        <p className="muted">
          {fs.total} Aufgaben, {fs.seen} gesehen, {fs.due} fällig. {field.hours ? `${field.hours} Unterrichtsstunden laut Rahmenlehrplan.` : ''}
        </p>
        <div className="actions">
          <button className="primary" disabled={!fItems.length} onClick={() => ctx.startSession(fieldLabel(field), [...fItems].sort(() => Math.random() - 0.5).slice(0, 20))}>
            <Play size={18} /> Lernfeld üben
          </button>
        </div>
      </Card>

      <Card>
        <h2>Lektionen</h2>
        <ul className="list">
          {lessons.map((l) => (
            <li key={l.id}>
              <button className="rowbtn" onClick={() => onLesson(l)}>
                <span>
                  <b>{l.title}</b>
                  <small className="muted">
                    {' '}
                    · {l.topic} · {l.src === 'basis' ? 'Grundbestand' : l.src === 'ki' ? 'von Claude, prüfen' : 'aus deinem Material'}
                  </small>
                </span>
                <ChevronRight size={18} />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2>Themen laut Lehrplan</h2>
        <p className="muted">Lücke heißt: weder eigenes Material noch genug Aufgaben. Lade Material hoch oder lass Claude eine Lektion aus amtlichen Regeln schreiben.</p>
        {err && <p className="error">{err}</p>}
        <ul className="list">
          {cov.map((c) => {
            const gap = c.own === 0 && c.items < 3;
            return (
              <li key={c.topic} className="topic">
                <span>
                  {c.topic} <small className="muted">· {c.items} Aufgaben{c.own ? ` · ${c.own} eigene Quellen` : ''}</small>
                  {gap && <span className="tag gap">Lücke</span>}
                </span>
                {hasAi && (
                  <button className="small" disabled={!!busy} onClick={() => fillGap(c.topic)}>
                    {busy === c.topic ? <Loader2 className="spin" size={16} /> : <Sparkles size={16} />} Lektion erzeugen
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

function Lesson({ ctx, lesson, onBack }) {
  const { items, data, store } = ctx;
  const cards = items.filter((it) => (lesson.src === 'basis' ? it.lf === lesson.lf && it.src === 'basis' : it.lessonId === lesson.id));
  const mat = lesson.materialId ? data.materials[lesson.materialId] : null;

  async function remove() {
    for (const c of cards) if (c.src !== 'basis') await store.del('cards', c.id);
    await store.del('lessons', lesson.id);
    onBack();
  }

  return (
    <div className="stack-v">
      <button className="link back" onClick={onBack}>
        <ChevronLeft size={18} /> {fieldLabel(fieldById[lesson.lf])}
      </button>
      <h1 className="page">{lesson.title}</h1>
      <p className="muted">
        {lesson.topic} ·{' '}
        {lesson.src === 'basis' ? 'Grundbestand, mit deinem Tabellenbuch abgleichen' : lesson.src === 'ki' ? 'Von Claude aus amtlichen Regeln geschrieben, bitte gegenprüfen' : `Aus deinem Material${mat ? ': ' + mat.name : ''}`}
      </p>
      <Card>
        <ul className="points">
          {(lesson.points || []).map((p, i) => (
            <li key={i}>{fx(p)}</li>
          ))}
        </ul>
        {lesson.sources && lesson.sources.length > 0 && <p className="src">Quellen: {lesson.sources.join(', ')}</p>}
      </Card>
      {lesson.zweifel && lesson.zweifel.length > 0 && (
        <Card className="warn">
          <h2>Im Zettel stimmt vermutlich etwas nicht</h2>
          <ul>
            {lesson.zweifel.map((z, i) => (
              <li key={i}>
                <b>{z.stelle}</b>: {z.korrektur}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="actions">
        <button className="primary" disabled={!cards.length} onClick={() => ctx.startSession(lesson.title, cards)}>
          <Play size={18} /> {cards.length} Aufgaben üben
        </button>
        {lesson.src !== 'basis' && (
          <button onClick={remove}>
            <Trash2 size={18} /> Lektion löschen
          </button>
        )}
      </div>
      <Card>
        <h2>Aufgaben</h2>
        <ul className="list">
          {cards.map((c) => (
            <li key={c.id} className="qa">
              <b>{fx(mitStandard(c).q)}</b>
              <span className="muted">{fx(mitStandard(c).a)}</span>
              <small>{Math.round(recall(data.state[c.id]) * 100)} % abrufbar</small>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function TaskCount({ ctx }) {
  const { items } = ctx;
  const by = (f) => items.filter(f).length;
  const own = by((it) => it.src === 'material');
  const ki = by((it) => it.src === 'ki');
  return (
    <p className="muted">
      {items.length} Aufgaben: {by((it) => it.type === 'mc')} Auswahl, {by((it) => it.type === 'card')} Karten, {by((it) => it.type === 'open')} offene Fragen
      {own ? `, davon ${own} aus deinem Material` : ''}
      {ki ? `, ${ki} von Claude` : ''}. Dazu Rechenaufgaben mit Zufallszahlen aus {FORMULAS.length} Formeln, ohne Ende.
    </p>
  );
}
