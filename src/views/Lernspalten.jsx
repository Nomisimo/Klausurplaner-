import React, { useEffect, useRef, useState } from 'react';
import { BookMarked, ChevronRight, Play, Printer } from 'lucide-react';
import { eintraegeZumThema } from '../lexikon.js';
import { fieldById, fieldLabel } from '../data/curriculum.js';
import { useKuerzel } from '../kuerzel.js';
import { imLernplan } from '../srs.js';
import { Arbeitsblatt } from './Arbeitsblatt.jsx';
import { MoodleLinks } from './Moodle.jsx';
import { LexBild, useNachschlagewerk } from './Nachschlagen.jsx';
import { stats, themenRunde } from './Themen.jsx';
import { Bar, pct } from './ui.jsx';

const gemerkt = {}; // zuletzt offene Gruppe und Thema je Seite, solange die App läuft

// Themen und Lernfelder am PC: links die Fächer oder Lernfelder, in der Mitte ihre Themen, rechts das gewählte Thema.
// gruppen: [{ id, name, farbe, bild, themen: [{ lf, topic, items }], onAlle }]
// unten(gruppe): steht unter den Themen, zusatz(gruppe, thema): steht beim Thema, links: steht unter der linken Liste
export function Lernspalten({ ctx, seite, gruppen, start, unten, zusatz, links }) {
  const merke = gemerkt[seite] || {};
  const [gid, setGid] = useState(start || merke.gid || gruppen[0].id);
  const [topic, setTopic] = useState(start ? null : merke.topic);
  const [blatt, setBlatt] = useState(null);
  const lexikon = useNachschlagewerk(ctx.store);
  const mitte = useRef(null);
  const g = gruppen.find((x) => x.id === gid) || gruppen[0];
  const themen = g.themen.map((t) => ({ ...t, plan: t.items.filter(imLernplan) })).map((t) => ({ ...t, s: stats(t.plan, ctx.data) }));
  const t = themen.find((x) => x.topic === topic) || themen[0];
  gemerkt[seite] = { gid: g.id, topic: t && t.topic };
  const lernen = (x) => x.plan.length && ctx.startSession(x.topic, themenRunde(x.plan, ctx.data));
  const schritt = (n) => {
    const i = themen.indexOf(t) + n;
    if (themen[i]) setTopic(themen[i].topic);
  };
  useEffect(() => {
    const el = mitte.current && mitte.current.querySelector('tr.an');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [topic, gid]);
  useKuerzel({ ArrowDown: () => schritt(1), ArrowUp: () => schritt(-1), Enter: () => t && lernen(t) }, !blatt);

  const eintraege = t ? eintraegeZumThema(lexikon, t.topic) : [];
  const bild = eintraege.find((e) => e.grafik);
  return (
    <div className="pc-drei pc-voll">
      {blatt && <Arbeitsblatt ctx={ctx} {...blatt} onClose={() => setBlatt(null)} />}
      <section className="pc-karte pc-spalte">
        <ul className="pc-wahl">
          {gruppen.map((x) => {
            const s = stats(x.themen.flatMap((y) => y.items.filter(imLernplan)), ctx.data);
            return (
              <li key={x.id}>
                <button className={x === g ? 'on' : ''} aria-current={x === g ? 'true' : undefined} style={{ '--lf': x.farbe }} onClick={() => (setGid(x.id), setTopic(null))}>
                  {x.bild}
                  <span className="grow">
                    <b>{x.name}</b>
                    <Bar value={s.ready} />
                  </span>
                  {s.due > 0 && <span className="zahl-punkt" aria-label={`${s.due} fällig`}>{s.due}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {links}
      </section>
      <section className="pc-karte pc-spalte" ref={mitte} style={{ '--lf': g.farbe }}>
        <div className="pc-zeile">
          <h2>{g.name}</h2>
          <button className="small" disabled={!g.themen.some((x) => x.items.length)} onClick={g.onAlle}>
            <Play size={14} /> Alle mischen
          </button>
        </div>
        <table className="pc-tabelle">
          <thead>
            <tr>
              <th>Thema</th>
              <th>Sitzt</th>
              <th>Fällig</th>
            </tr>
          </thead>
          <tbody>
            {themen.map((x) => (
              <tr key={x.lf + x.topic} className={x === t ? 'an' : ''} onClick={() => setTopic(x.topic)} onDoubleClick={() => lernen(x)}>
                <td>
                  <button className="pc-thema" aria-pressed={x === t} onClick={() => setTopic(x.topic)}>
                    {x.topic}
                  </button>
                </td>
                <td>
                  {x.items.length ? (
                    <span className="pc-stand">
                      <Bar value={x.s.ready} /> {pct(x.s.ready)}
                    </span>
                  ) : (
                    <span className="tag gap">Lücke</span>
                  )}
                </td>
                <td>{x.s.due > 0 ? <span className="zahl-punkt">{x.s.due}</span> : <span className="muted">0</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {unten && unten(g)}
      </section>
      {t && (
        <section className="pc-karte pc-spalte pc-detail" key={g.id + t.topic}>
          <div>
            <small className="muted">{fieldById[t.lf] ? `${fieldLabel(fieldById[t.lf])} ${fieldById[t.lf].title}` : ''}</small>
            <h2>{t.topic}</h2>
          </div>
          {bild && <LexBild e={bild} />}
          <button className="primary big" disabled={!t.plan.length} onClick={() => lernen(t)}>
            {t.plan.length ? 'Lernen' : 'Noch keine Aufgaben'} {t.plan.length > 0 && <kbd>↵</kbd>}
          </button>
          <div className="pc-werte">
            <div>
              <b>{t.s.due}</b>
              <small>fällig</small>
            </div>
            <div>
              <b>{pct(t.s.ready)}</b>
              <small>sitzt</small>
            </div>
            <div>
              <b>{t.items.length}</b>
              <small>{t.items.length === 1 ? 'Aufgabe' : 'Aufgaben'}</small>
            </div>
          </div>
          {zusatz && zusatz(g, t)}
          {eintraege.length > 0 && (
            <div>
              <h3>Im Lexikon</h3>
              <ul className="pc-liste">
                {eintraege.slice(0, 5).map((e) => (
                  <li key={e.id}>
                    <button onClick={() => ctx.oeffne('lexikon', e.id)}>
                      <BookMarked size={16} />
                      <span className="grow">{e.titel}</span>
                      <ChevronRight size={15} className="muted" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3>Material</h3>
            <ul className="pc-liste">
              <li>
                <button disabled={!t.items.length} onClick={() => setBlatt({ titel: t.topic, items: t.items, thema: t.topic })}>
                  <Printer size={16} />
                  <span className="grow">Arbeitsblatt drucken</span>
                  <ChevronRight size={15} className="muted" />
                </button>
              </li>
            </ul>
            <MoodleLinks ctx={ctx} thema={t.topic} kompakt />
          </div>
        </section>
      )}
    </div>
  );
}
