import React, { useState } from 'react';
import { Play, Settings, AlertTriangle, TrainFront, Infinity as Endless } from 'lucide-react';
import { makeEndless } from '../endless.js';
import { planRound, fieldStats, areaStats, daysUntil, localDay, parseDay } from '../srs.js';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { Bar, pct, Card } from './ui.jsx';

export function Today({ ctx }) {
  const { data, items, examDay, newPerDay } = ctx;
  const [showSettings, setShowSettings] = useState(false);
  const days = daysUntil(examDay);
  const onTheGo = !!data.settings.onTheGo;
  const plan = planRound(items, data, { newPerDay, noCalc: onTheGo });
  const fstats = fieldStats(items, data);
  const areas = areaStats(fstats);
  const today = data.days[localDay()] || {};

  // Letzte 14 Tage
  const hist = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = localDay(d);
    hist.push({ k, n: (data.days[k] || {}).n || 0 });
  }
  const maxN = Math.max(10, ...hist.map((h) => h.n));
  const examDate = parseDay(examDay).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  const weakest = FIELDS.filter((f) => fstats[f.id].seen > 0)
    .sort((a, b) => fstats[a.id].ready - fstats[b.id].ready)
    .slice(0, 3);

  const korrigiert = data.settings.korrigiert || [];

  return (
    <div className="stack-v">
      {korrigiert.length > 0 && (
        <div className="modal-bg">
          <div className="modal" role="dialog" aria-labelledby="korr-h">
            <h2 id="korr-h">
              {korrigiert.length === 1 ? 'Eine Aufgabe wurde korrigiert' : `${korrigiert.length} Aufgaben wurden korrigiert`}
            </h2>
            <p className="muted">Dein Lernstand dazu fängt wieder bei 0 an, damit du die richtige Fassung lernst.</p>
            <ul>
              {korrigiert.map((k, i) => (
                <li key={i}>
                  <b>{k.q}</b>
                  {k.notiz && <div className="muted">{k.notiz}</div>}
                  <small className="muted">
                    {k.von ? k.von + ', ' : ''}
                    {new Date(k.zeit).toLocaleDateString('de-DE')}
                  </small>
                </li>
              ))}
            </ul>
            <button className="primary" autoFocus onClick={() => ctx.store.putSettings({ korrigiert: [] })}>
              Verstanden
            </button>
          </div>
        </div>
      )}
      <Card className="hero">
        <div className="count">
          <b>{days > 0 ? days : 0}</b>
          <span>Tage bis zur schriftlichen Prüfung am {examDate}</span>
        </div>
        <button className="icon-btn" aria-label="Einstellungen" onClick={() => setShowSettings((v) => !v)}>
          <Settings size={20} />
        </button>
        {showSettings && <SettingsBox ctx={ctx} />}
        <div className="round">
          <div>
            <h2>Heutige Runde</h2>
            <p>
              {plan.round.length
                ? `${plan.round.length} Aufgaben: ${Math.min(plan.dueCount, plan.round.length - plan.newCount)} Wiederholungen, ${plan.newCount} neue`
                : 'Für heute ist alles erledigt. Mit „Einfach lernen“ geht es trotzdem weiter.'}
            </p>
            <label className="check go">
              <input type="checkbox" id="go" checked={onTheGo} onChange={(e) => ctx.store.putSettings({ onTheGo: e.target.checked })} />
              <span>
                <TrainFront size={16} /> Unterwegs: nur Wissensfragen, keine Rechenaufgaben
              </span>
            </label>
            {today.n ? <p className="muted">Heute schon {today.n} beantwortet, {today.ok || 0} richtig.</p> : null}
          </div>
          <div className="round-btns">
            <button className="primary big" disabled={!plan.round.length} onClick={() => ctx.startSession('Tagesrunde', plan.round)}>
              <Play size={20} /> Tagesrunde
            </button>
            <button className="ghost-btn" onClick={() => ctx.startSession('Einfach lernen', [], makeEndless(ctx, { noCalc: onTheGo }))}>
              <Endless size={20} /> Einfach lernen
            </button>
          </div>
        </div>
      </Card>

      <Card>
        <h2>Prüfungsreife</h2>
        <p className="muted">Anteil des Stoffs, den du gerade sicher abrufen kannst. Energieversorgung muss allein bestanden werden und kommt deshalb öfter dran.</p>
        <div className="rows">
          {areas.map((a) => (
            <div className="row" key={a.id}>
              <span className="lbl">
                {a.short} <small>{a.weight} %</small>
              </span>
              <Bar value={a.ready} tone={a.id === 'energie' ? 'hot' : ''} />
              <span className="num">{pct(a.ready)}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid2">
        <Card>
          <h2>Letzte 14 Tage</h2>
          <div className="hist" aria-label="Beantwortete Aufgaben je Tag">
            {hist.map((h) => (
              <div key={h.k} title={`${h.k}: ${h.n}`}>
                <i style={{ height: (h.n / maxN) * 100 + '%' }} />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2>Schwächste Lernfelder</h2>
          {weakest.length ? (
            <ul className="plain">
              {weakest.map((f) => (
                <li key={f.id}>
                  <b>{fieldLabel(f)}</b> {f.title} <span className="muted">{pct(fstats[f.id].ready)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Zeigt sich nach den ersten Runden.</p>
          )}
        </Card>
      </div>

      {ctx.store.mode === 'local' && (
        <Card className="warn">
          <AlertTriangle size={18} /> Dein Stand liegt nur in diesem Browser. Öffne die App als Claude-Seite, damit Handy und PC denselben Stand haben.
        </Card>
      )}
    </div>
  );
}

function SettingsBox({ ctx }) {
  const s = ctx.data.settings;
  return (
    <div className="settings">
      <label>
        Prüfungstag
        <input type="date" id="set-exam" value={ctx.examDay} onChange={(e) => e.target.value && ctx.store.putSettings({ examDay: e.target.value })} />
      </label>
      <label>
        Neue Aufgaben pro Tag
        <input
          type="number"
          id="set-new"
          min="0"
          max="60"
          value={s.newPerDay ?? 12}
          onChange={(e) => ctx.store.putSettings({ newPerDay: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
        />
      </label>
      <p className="muted">Schriftlich in Hamburg: 11./12. Mai 2027. Anmeldeschluss 1. Februar 2027.</p>
    </div>
  );
}
