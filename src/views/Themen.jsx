import React, { useState, useEffect } from 'react';
import { ChevronLeft, Play, Printer } from 'lucide-react';
import { Arbeitsblatt, BlattEinlesen, Auswertung } from './Arbeitsblatt.jsx';
import { FAECHER, fachById, themenImFach } from '../data/faecher.js';
import { fieldById, fieldLabel } from '../data/curriculum.js';
import { recall } from '../srs.js';
import { Bar, pct, Card } from './ui.jsx';
import { MoodleLinks, MoodleUpload, useMoodle } from './Moodle.jsx';

const sid = (it) => it.stateId || it.id;

// Statistik einer Aufgabenliste: gesehen, fällig, abrufbar (Durchschnitt der Abrufwahrscheinlichkeit)
function stats(items, data, now = new Date()) {
  let seen = 0;
  let due = 0;
  let sum = 0;
  for (const it of items) {
    const st = data.state[sid(it)];
    if (st && st.fsrs) {
      seen++;
      if (new Date(st.fsrs.due) <= now) due++;
    }
    sum += recall(st, now);
  }
  return { total: items.length, seen, due, ready: items.length ? sum / items.length : 0 };
}

// Lernrunde zu einem Thema: fällige und schwache zuerst, dann neue, höchstens 20, gemischt.
export function themenRunde(items, data, n = 20) {
  const now = new Date();
  const score = (it) => {
    const st = data.state[sid(it)];
    if (!st || !st.fsrs) return 0.5 + Math.random() * 0.2;
    return recall(st, now) + (new Date(st.fsrs.due) <= now ? -1 : 0) + Math.random() * 0.1;
  };
  return items
    .filter((it) => !(data.state[sid(it)] || {}).hidden)
    .map((it) => [score(it), it])
    .sort((a, b) => a[0] - b[0])
    .slice(0, n)
    .map((x) => x[1])
    .sort(() => Math.random() - 0.5);
}

export function Themen({ ctx }) {
  const [fach, setFach] = useState(null);
  const moodle = useMoodle(ctx);
  const [blatt, setBlatt] = useState(null);
  const [eingelesen, setEingelesen] = useState(null);
  useEffect(() => {
    scrollTo(0, 0);
  }, [fach]);
  if (eingelesen)
    return (
      <div className="arbeitsblatt-bg">
        <Auswertung ctx={ctx} titel={eingelesen.titel} zeilen={eingelesen.zeilen} onClose={() => setEingelesen(null)} />
      </div>
    );
  if (fach) return <FachDetail ctx={ctx} fach={fachById[fach]} onBack={() => setFach(null)} />;
  return (
    <div className="stack-v">
      <h1 className="page">Themen</h1>
      <p className="muted">Nach Fächern sortiert wie die Kurse in Moodle. Ein Thema kann Aufgaben aus mehreren Lernfeldern haben.</p>
      {blatt && <Arbeitsblatt ctx={ctx} {...blatt} onClose={() => setBlatt(null)} />}
      <div className="actions blatt-aktionen">
        <button id="blatt-stichwort" onClick={() => setBlatt({ titel: 'Eigene Auswahl', items: ctx.items })}>
          <Printer size={18} /> Arbeitsblatt nach Stichwort
        </button>
        <BlattEinlesen ctx={ctx} onGelesen={(zeilen, titel) => setEingelesen({ zeilen, titel })} />
      </div>
      <div className="fields">
        {FAECHER.map((f) => {
          const its = ctx.items.filter((it) => themenImFach(f.id, [it]).length);
          const s = stats(its, ctx.data);
          return (
            <button key={f.id} className="field" onClick={() => setFach(f.id)}>
              <span className="ti">{f.name}</span>
              <span className="meta">
                {((n) => (n === 1 ? '1 Thema' : n + ' Themen'))(themenImFach(f.id, ctx.items).length)} · {s.seen}/{s.total} gesehen
                {s.due ? ` · ${s.due} fällig` : ''}
              </span>
              <Bar value={s.ready} />
            </button>
          );
        })}
      </div>
      <details className="moodle-laden">
        <summary>{moodle ? 'Moodle-Links ersetzen' : 'Moodle-Links laden'}</summary>
        <MoodleUpload ctx={ctx} knapp />
      </details>
    </div>
  );
}

function FachDetail({ ctx, fach, onBack }) {
  const themen = themenImFach(fach.id, ctx.items);
  const alle = themen.flatMap((t) => t.items);
  const [blatt, setBlatt] = useState(null);
  return (
    <div className="stack-v">
      {blatt && <Arbeitsblatt ctx={ctx} {...blatt} onClose={() => setBlatt(null)} />}
      <button className="link back" onClick={onBack}>
        <ChevronLeft size={18} /> Alle Fächer
      </button>
      <h1 className="page">{fach.name}</h1>
      <Card>
        <div className="actions">
          <button className="primary" disabled={!alle.length} onClick={() => ctx.startSession(fach.name, themenRunde(alle, ctx.data))}>
            <Play size={18} /> Ganzes Fach lernen
          </button>
          <button disabled={!alle.length} onClick={() => setBlatt({ titel: fach.name, items: alle, fach: fach.id })}>
            <Printer size={18} /> Arbeitsblatt
          </button>
        </div>
        <MoodleLinks ctx={ctx} fach={fach.id} />
      </Card>
      <Card>
        <h2>Themen</h2>
        <ul className="list themen">
          {themen.map((t) => {
            const s = stats(t.items, ctx.data);
            const f = fieldById[t.lf];
            return (
              <li key={t.lf + t.topic}>
                <div className="thema-row">
                  <span className="grow">
                    <b>{t.topic}</b>
                    <small className="muted">
                      {f ? fieldLabel(f) : t.lf} · {s.total} Aufgaben, {s.seen} gesehen{s.due ? `, ${s.due} fällig` : ''}
                    </small>
                    <Bar value={s.ready} />
                  </span>
                  <span className="num">{pct(s.ready)}</span>
                  <button className="small" aria-label={'Arbeitsblatt ' + t.topic} title="Arbeitsblatt drucken" onClick={() => setBlatt({ titel: t.topic, items: t.items, thema: t.topic })}>
                    <Printer size={15} />
                  </button>
                  <button className="small" onClick={() => ctx.startSession(t.topic, themenRunde(t.items, ctx.data))}>
                    <Play size={15} /> Lernen
                  </button>
                </div>
                <MoodleLinks ctx={ctx} thema={t.topic} kompakt />
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
