import React, { useState, useEffect } from 'react';
import { BookOpen, ChevronRight, Printer } from 'lucide-react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { FACH_BILD, FACH_ICON, FARBEN } from '../bilder.js';
import { Arbeitsblatt } from './Arbeitsblatt.jsx';
import { faecher, fachById, themenImFach } from '../data/faecher.js';
import { recall, imLernplan } from '../srs.js';
import { Bar, KopfAktion, SeitenKopf, StartLeiste } from './ui.jsx';
import { Lernspalten } from './Lernspalten.jsx';
import { MoodleLinks } from './Moodle.jsx';

const sid = (it) => it.stateId || it.id;

// Statistik einer Aufgabenliste: gesehen, fällig, abrufbar (Durchschnitt der Abrufwahrscheinlichkeit)
export function stats(items, data, now = new Date()) {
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
  const [blatt, setBlatt] = useState(null);
  useEffect(() => {
    scrollTo(0, 0);
  }, [fach]);
  if (ctx.breit)
    return (
      <>
        {blatt && <Arbeitsblatt ctx={ctx} {...blatt} onClose={() => setBlatt(null)} />}
        <KopfAktion>
          <button id="blatt-stichwort" onClick={() => setBlatt({ titel: 'Eigene Auswahl', items: ctx.items })}>
            <Printer size={16} /> Arbeitsblatt
          </button>
        </KopfAktion>
        <Lernspalten
          ctx={ctx}
          seite="themen"
          gruppen={faecher().map((f, i) => {
            const Icon = FACH_ICON[f.id] || BookOpen;
            const themen = themenImFach(f.id, ctx.items);
            return {
              id: f.id,
              name: f.name,
              farbe: FARBEN[i % FARBEN.length],
              bild: <span className="pc-fach">{ctx.data.settings.antje ? <AntjeFigur id={FACH_BILD[f.id]} pose="neutral" abwechseln={false} /> : <Icon size={24} strokeWidth={1.9} />}</span>,
              themen,
              onAlle: () => ctx.startSession(f.name, themenRunde(themen.flatMap((t) => t.items).filter(imLernplan), ctx.data)),
            };
          })}
        />
      </>
    );
  if (fach) return <FachDetail ctx={ctx} fach={fachById[fach]} onBack={() => setFach(null)} />;
  return (
    <div className="stack-v">
      {blatt && <Arbeitsblatt ctx={ctx} {...blatt} onClose={() => setBlatt(null)} />}
      <div className="fach-kacheln">
        {faecher().map((f, i) => {
          const its = ctx.lernItems.filter((it) => themenImFach(f.id, [it]).length);
          const s = stats(its, ctx.data);
          const Icon = FACH_ICON[f.id] || BookOpen;
          return (
            <button key={f.id} className="fach-kachel" style={{ '--farbe': FARBEN[i % FARBEN.length] }} onClick={() => setFach(f.id)}>
              <span className="fk-bild">
                {ctx.data.settings.antje ? <AntjeFigur id={FACH_BILD[f.id]} pose="neutral" abwechseln={false} /> : <Icon size={34} strokeWidth={1.9} />}
              </span>
              {s.due > 0 && <span className="zahl-punkt" aria-label={`${s.due} fällig`}>{s.due}</span>}
              <b>{f.name}</b>
              <Bar value={s.ready} />
            </button>
          );
        })}
      </div>
      <ul className="ios-liste">
        <li>
          <button id="blatt-stichwort" onClick={() => setBlatt({ titel: 'Eigene Auswahl', items: ctx.items })}>
            <span className="ios-icon" style={{ background: '#8e8e93' }}>
              <Printer size={18} />
            </span>
            <b className="grow">Arbeitsblatt erstellen</b>
            <ChevronRight size={18} className="muted" />
          </button>
        </li>
      </ul>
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
      <SeitenKopf ctx={ctx} titel={fach.name} davor="Alle Fächer" onBack={onBack} />
      {ctx.leiste && <h1 className="page">{fach.name}</h1>}
      {ctx.data.settings.antje && !ctx.leiste && (
        <div className="lf-kopf">
          <AntjeFigur id={FACH_BILD[fach.id]} abwechseln={false} />
        </div>
      )}
      <ul className="ios-liste">
        {themen.map((t) => {
          const s = stats(t.items.filter(imLernplan), ctx.data);
          return (
            <li key={t.lf + t.topic}>
              <div className="thema-zeile">
                <button aria-label={t.topic + ' lernen'} onClick={() => ctx.startSession(t.topic, themenRunde(t.items.filter(imLernplan), ctx.data))}>
                  <b className="grow">{t.topic}</b>
                  {s.due > 0 && <span className="zahl-punkt" title="fällig">{s.due}</span>}
                  <Bar value={s.ready} />
                </button>
                <button className="small" aria-label={'Arbeitsblatt ' + t.topic} title="Arbeitsblatt drucken" onClick={() => setBlatt({ titel: t.topic, items: t.items, thema: t.topic })}>
                  <Printer size={17} />
                </button>
              </div>
              <MoodleLinks ctx={ctx} thema={t.topic} kompakt />
            </li>
          );
        })}
      </ul>
      <div className="row">
        <button disabled={!alle.length} onClick={() => setBlatt({ titel: fach.name, items: alle, fach: fach.id })}>
          <Printer size={18} /> Arbeitsblatt
        </button>
        <MoodleLinks ctx={ctx} fach={fach.id} />
      </div>
      <StartLeiste
        titel="Lernen"
        disabled={!alle.length}
        onStart={() => ctx.startSession(fach.name, themenRunde(alle.filter(imLernplan), ctx.data))}
      />
    </div>
  );
}
