import React, { useState, useEffect } from 'react';
import { ChevronRight, Play, Sparkles, Loader2, Trash2 } from 'lucide-react';
import { BERUF, FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { BASIS_LESSON_LIST, KNOWN_ERRORS } from '../data/basis.js';
import { fieldStats, topicCoverage, recall, imLernplan } from '../srs.js';
import { getSample, lessonForGap, applyCheck, aiError } from '../ai.js';
import { newId } from '../store.js';
import { Bar, pct, Card, SeitenKopf, StartLeiste } from './ui.jsx';
import { Ring } from '../components/Fortschritt.jsx';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { themenRunde } from './Themen.jsx';
import { Lernspalten } from './Lernspalten.jsx';
import { fachVon } from '../data/faecher.js';
import { FACH_BILD, FARBEN, FELD_BILD } from '../bilder.js';
import { mitStandard } from '../dynamisch.js';
import { fx } from './Formel.jsx';

export function Fields({ ctx }) {
  const [open, setOpen] = useState(() => ctx.sprungZu('lernfelder'));
  const [lesson, setLesson] = useState(null);
  useEffect(() => {
    scrollTo(0, 0);
  }, [open, lesson]);
  if (lesson) return <Lesson ctx={ctx} lesson={lesson} onBack={() => setLesson(null)} />;
  const fs = fieldStats(ctx.lernItems, ctx.data);
  if (ctx.breit) return <FelderBreit ctx={ctx} fs={fs} start={open} onLesson={setLesson} />;
  if (open) return <FieldDetail ctx={ctx} field={fieldById[open]} onBack={() => setOpen(null)} onLesson={setLesson} />;
  return (
    <div className="stack-v">
      <ul className="ios-liste lf-liste">
        {FIELDS.map((f, i) => {
          const s = fs[f.id];
          return (
            <li key={f.id}>
              <button onClick={() => setOpen(f.id)}>
                <Ring wert={s.ready} groesse={38} dicke={4} farbe={FARBEN[i % FARBEN.length]} label={`${fieldLabel(f)}: ${pct(s.ready)}`}>
                  <b>{f.nr || '§'}</b>
                </Ring>
                <b className="grow">{f.title}</b>
                {s.due > 0 && <span className="zahl-punkt" aria-label={`${s.due} fällig`}>{s.due}</span>}
                <ChevronRight size={18} className="muted" />
              </button>
            </li>
          );
        })}
      </ul>
      <HaeufigeFehler />
    </div>
  );
}

function HaeufigeFehler() {
  if (BERUF.id !== 'vt') return null;
  return (
    <Card>
      <details>
      <summary>Häufige Fehler in Lernzetteln</summary>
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
      </details>
    </Card>
  );
}

// Lücken füllen: Claude schreibt auf Wunsch eine Lektion mit Karten (nur, wo Claude erreichbar ist)
function useLektion(ctx) {
  const { store } = ctx;
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [hasAi, setHasAi] = useState(false);
  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);
  async function fillGap(field, topic) {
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
  return { busy, err, hasAi, fillGap };
}

function Lektionen({ lessons, onLesson }) {
  return (
    <Card>
      <h2>Lektionen</h2>
      <ul className="list">
        {lessons.map((l) => (
          <li key={l.id}>
            <button className="rowbtn" onClick={() => onLesson(l)}>
              <span>
                <b>{l.title}</b>
                {l.src !== 'basis' && <small className="muted"> · {l.src === 'ki' ? 'von Claude, prüfen' : 'aus deinem Material'}</small>}
              </span>
              <ChevronRight size={18} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const lektionenZu = (data, lf) => [...BASIS_LESSON_LIST.filter((l) => l.lf === lf), ...Object.values(data.lessons).filter((l) => l.lf === lf)];

// Lernfelder am PC: Liste, Themen und Thema nebeneinander
function FelderBreit({ ctx, fs, start, onLesson }) {
  const { data, items } = ctx;
  const { busy, err, hasAi, fillGap } = useLektion(ctx);
  return (
    <Lernspalten
      ctx={ctx}
      seite="lernfelder"
      start={start}
      gruppen={FIELDS.map((f, i) => {
        const its = items.filter((it) => it.lf === f.id);
        return {
          id: f.id,
          name: f.title,
          farbe: FARBEN[i % FARBEN.length],
          bild: (
            <Ring wert={fs[f.id].ready} groesse={34} dicke={4} farbe={FARBEN[i % FARBEN.length]} label={`${fieldLabel(f)}: ${pct(fs[f.id].ready)}`}>
              <b>{f.nr || '§'}</b>
            </Ring>
          ),
          themen: f.topics.map((topic) => ({ lf: f.id, topic, items: its.filter((it) => it.topic === topic) })),
          onAlle: () => ctx.startSession(fieldLabel(f), [...its].sort(() => Math.random() - 0.5).slice(0, 20)),
        };
      })}
      links={<HaeufigeFehler />}
      unten={(g) => {
        const l = lektionenZu(data, g.id);
        return l.length ? <Lektionen lessons={l} onLesson={onLesson} /> : null;
      }}
      zusatz={(g, t) =>
        hasAi ? (
          <div>
            {err && <p className="error">{err}</p>}
            <button disabled={!!busy} onClick={() => fillGap(fieldById[g.id], t.topic)}>
              {busy === t.topic ? <Loader2 className="spin" size={16} /> : <Sparkles size={16} />} Lektion erzeugen
            </button>
          </div>
        ) : null
      }
    />
  );
}

function FieldDetail({ ctx, field, onBack, onLesson }) {
  const { data, items, store } = ctx;
  const { busy, err, hasAi, fillGap } = useLektion(ctx);
  const fs = fieldStats(ctx.lernItems, data)[field.id];
  const cov = topicCoverage(field.id, items, data);
  const lessons = lektionenZu(data, field.id);
  const fItems = items.filter((it) => it.lf === field.id);

  return (
    <div className="stack-v">
      <SeitenKopf ctx={ctx} titel={fieldLabel(field)} davor="Alle Lernfelder" onBack={onBack} />
      <div className="lf-kopf">
        {data.settings.antje ? (
          <AntjeFigur id={FELD_BILD[field.id] || FACH_BILD[fachVon(field.id, field.topics[0])]} pose="neutral" abwechseln={false} />
        ) : (
          <Ring wert={fs.ready} groesse={120} dicke={10} farbe="var(--lf)">
            <b>{pct(fs.ready)}</b>
          </Ring>
        )}
        <h1>{field.title}</h1>
        {data.settings.antje && <p>{pct(fs.ready)}</p>}
      </div>
      {err && <p className="error">{err}</p>}
      <ul className="ios-liste">
        {cov.map((c) => {
          const its = fItems.filter((it) => it.topic === c.topic);
          const gap = c.own === 0 && c.items < 3;
          return (
            <li key={c.topic} className="thema-zeile">
              <button disabled={!its.length} onClick={() => ctx.startSession(c.topic, themenRunde(its.some(imLernplan) ? its.filter(imLernplan) : its, data))}>
                <b className="grow">{c.topic}</b>
                {gap ? <span className="tag gap">Lücke</span> : <Bar value={its.length ? its.reduce((n, it) => n + recall(data.state[it.stateId || it.id]), 0) / its.length : 0} />}
                <ChevronRight size={18} className="muted" />
              </button>
              {hasAi && (
                <button className="small" aria-label={`Lektion zu ${c.topic} erzeugen`} title="Lektion erzeugen" disabled={!!busy} onClick={() => fillGap(field, c.topic)}>
                  {busy === c.topic ? <Loader2 className="spin" size={16} /> : <Sparkles size={16} />}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {lessons.length > 0 && <Lektionen lessons={lessons} onLesson={onLesson} />}

      <StartLeiste
        titel="Üben"
        info={fs.due ? `${fs.due} fällig` : ''}
        bild={data.settings.antje ? <AntjeFigur pose="begruessung" abwechseln={false} /> : null}
        disabled={!fItems.length}
        onStart={() => ctx.startSession(fieldLabel(field), [...fItems].sort(() => Math.random() - 0.5).slice(0, 20))}
      />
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
      <SeitenKopf ctx={ctx} titel="Lektion" davor={fieldLabel(fieldById[lesson.lf])} onBack={onBack} />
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
