import React, { useState } from 'react';
import { Play, Settings, AlertTriangle, TrainFront, Infinity as Endless, Bookmark, X, Compass } from 'lucide-react';
import { instanz } from '../dynamisch.js';
import { Antje, antjeAn } from './Antje.jsx';
import { serie, punkte } from '../antje/sprueche.js';
import { makeEndless } from '../endless.js';
import { fieldStats, areaStats, daysUntil, localDay, parseDay } from '../srs.js';
import { planeRunde, neuProTag, naechsterBlock, empfehlungen, kompetenzen } from '../auswahl.js';
import { modellAus } from '../lernmodell.js';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { Bar, pct, Card } from './ui.jsx';

export function Today({ ctx }) {
  const { data, items, examDay } = ctx;
  const [showSettings, setShowSettings] = useState(false);
  const days = daysUntil(examDay);
  const onTheGo = !!data.settings.onTheGo;
  const max = Math.max(10, Math.min(80, (data.settings.minuten || 20) * 2));
  const plan = planeRunde(items, data, { examDay, max, noCalc: onTheGo });
  const neu = neuProTag(items, data, examDay);
  const tipps = empfehlungen(items, data).slice(0, 3);
  const komp = kompetenzen(data);
  const mod = modellAus(data.settings);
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
      <EinstufungErinnerung ctx={ctx} />
      <Card className="hero">
        <div className="count">
          <b>{days > 0 ? days : 0}</b>
          <span>Tage bis zur schriftlichen Prüfung am {examDate}</span>
        </div>
        <button className="icon-btn" aria-label="Einstellungen" onClick={() => setShowSettings((v) => !v)}>
          <Settings size={20} />
        </button>
        {showSettings && <SettingsBox ctx={ctx} neu={neu} mod={mod} />}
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
            <p className="muted plan">
              {neu.offen
                ? `Noch ${neu.offen} Aufgaben nie gesehen. Mit ${neu.anzahl} neuen pro Tag ${neu.anzahl >= neu.auto ? 'hast du alle bis ' + neu.zielTag.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }) + ' einmal gesehen' : 'reicht es nicht bis ' + neu.zielTag.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }) + ' (nötig: ' + neu.auto + ')'}, danach nur noch Wiederholung.`
                : 'Alle Aufgaben hast du schon gesehen. Jetzt zählt Wiederholen.'}
            </p>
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

      <AntjeKarte ctx={ctx} />
      <Markiert ctx={ctx} />

      {(tipps.length > 0 || Object.keys(mod.theta).length > 0) && (
        <Card>
          <h2>
            <Compass size={18} /> Empfehlungen
          </h2>
          {tipps.length ? (
            <ul className="plain empf">
              {tipps.map((t) => (
                <li key={t.art + t.lf + t.topic}>
                  <div>
                    <b>{t.text}</b>
                    <small className="muted">{t.info}</small>
                  </div>
                  <button
                    className="small"
                    onClick={() => {
                      const list = items.filter((it) => it.lf === t.lf && it.topic === t.topic);
                      ctx.startSession(t.topic, naechsterBlock(list, data, { groesse: 10 }));
                    }}
                  >
                    <Play size={16} /> Üben
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Gerade nichts Dringendes. Die Tagesrunde passt sich deinem Stand an.</p>
          )}
          <h3>Dein Stand je Lernfeld</h3>
          <p className="muted">Chance auf eine mittelschwere Prüfungsaufgabe, aus deinen Antworten geschätzt.</p>
          <div className="rows">
            {komp.map((k) => (
              <div className="row" key={k.id}>
                <span className="lbl">{fieldLabel(FIELDS.find((f) => f.id === k.id))}</span>
                <Bar value={k.niveau} />
                <span className="num">{pct(k.niveau)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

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

function SettingsBox({ ctx, neu, mod }) {
  const s = ctx.data.settings;
  return (
    <div className="settings">
      <label>
        Prüfungstag
        <input type="date" id="set-exam" value={ctx.examDay} onChange={(e) => e.target.value && ctx.store.putSettings({ examDay: e.target.value })} />
      </label>
      <label>
        Lernzeit pro Tag in Minuten (bestimmt die Länge der Tagesrunde)
        <input
          type="number"
          id="set-min"
          min="5"
          max="120"
          value={s.minuten || 20}
          onChange={(e) => ctx.store.putSettings({ minuten: Math.max(5, Math.min(120, Number(e.target.value) || 20)) })}
        />
      </label>
      <AntjeSchalter ctx={ctx} />
      <label className="check">
        <input type="checkbox" id="set-auto" checked={!Number.isFinite(s.newPerDay)} onChange={(e) => ctx.store.putSettings({ newPerDay: e.target.checked ? null : neu.auto })} />
        <span>Neue Aufgaben pro Tag automatisch ({neu.auto}), damit alles bis drei Wochen vor der Prüfung einmal dran war</span>
      </label>
      {Number.isFinite(s.newPerDay) && (
        <label>
          Neue Aufgaben pro Tag
          <input
            type="number"
            id="set-new"
            min="0"
            max="60"
            value={s.newPerDay}
            onChange={(e) => ctx.store.putSettings({ newPerDay: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
          />
        </label>
      )}
      {ctx.store.mode === 'server' && (
        <label className="check">
          <input type="checkbox" id="set-teilen" checked={!!mod.teilen} onChange={(e) => ctx.store.putSettings({ modell: { ...mod, teilen: e.target.checked } })} />
          <span>Anonym helfen, die Schwierigkeit der Aufgaben zu messen (Aufgaben-ID, richtig/falsch, Zeit, ohne Konto)</span>
        </label>
      )}
      <EinstufungKarte ctx={ctx} mod={mod} />
      <p className="muted">Schriftlich in Hamburg: 11./12. Mai 2027. Anmeldeschluss 1. Februar 2027.</p>
    </div>
  );
}

// Markierte Aufgaben, nach Thema sortiert
function Markiert({ ctx }) {
  const { data, items, store } = ctx;
  const sid = (it) => it.stateId || it.id;
  const marked = items.filter((it) => (data.state[sid(it)] || {}).markiert);
  if (!marked.length) return null;
  const themen = new Map();
  for (const it of marked) {
    const k = it.topic || 'Ohne Thema';
    if (!themen.has(k)) themen.set(k, { lf: it.lf, items: [] });
    themen.get(k).items.push(it);
  }
  const liste = [...themen].sort((a, b) => a[1].lf.localeCompare(b[1].lf, 'de', { numeric: true }) || a[0].localeCompare(b[0], 'de'));
  const fragetext = (it) => {
    const q = String(instanz(it).q || '');
    return q.length > 110 ? q.slice(0, 108) + ' …' : q;
  };
  const weg = (it) => store.put('state', sid(it), { ...(data.state[sid(it)] || {}), markiert: undefined });
  return (
    <Card className="markiert">
      <div className="markiert-kopf">
        <h2>
          <Bookmark size={18} /> Markiert <small className="muted">({marked.length})</small>
        </h2>
        <button className="primary" onClick={() => ctx.startSession('Markierte Aufgaben', [...marked].sort(() => Math.random() - 0.5))}>
          <Play size={18} /> Markierte lernen
        </button>
      </div>
      {liste.map(([topic, t]) => (
        <details key={topic}>
          <summary>
            <b>{topic}</b> <span className="muted">· {fieldLabel(FIELDS.find((f) => f.id === t.lf) || { id: t.lf })} · {t.items.length}</span>
            <button className="small" onClick={(e) => (e.preventDefault(), ctx.startSession(topic, t.items))}>
              <Play size={14} /> Lernen
            </button>
          </summary>
          <ul className="plain">
            {t.items.map((it) => (
              <li key={it.id} className="markiert-item">
                <span>{fragetext(it)}</span>
                <button className="icon-btn" aria-label="Markierung entfernen" title="Markierung entfernen" onClick={() => weg(it)}>
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </Card>
  );
}

// Antje auf der Startseite: Begrüßung, Lerntage am Stück, Punkte. Wer die Einrichtung schon
// vor dem Antje-Modus gemacht hat, wird hier einmal gefragt.
function AntjeKarte({ ctx }) {
  const { data, store } = ctx;
  const gefragt = data.settings.antje !== undefined;
  if (!gefragt)
    return (
      <Card className="antje-frage">
        <Antje anlass="start" werte={{ name: store.konto ? store.konto.name : '', thema: 'die Prüfung' }} klein />
        <p>Neu und freiwillig: Antje begleitet dich mit Sprüchen, zählt deine Lerntage am Stück und deine Punkte. Mitnehmen?</p>
        <div className="actions">
          <button className="primary" onClick={() => store.putSettings({ antje: true })}>
            Ja, mit Antje
          </button>
          <button onClick={() => store.putSettings({ antje: false })}>Nein danke</button>
        </div>
      </Card>
    );
  if (!antjeAn(ctx)) return null;
  const tage = serie(data.days);
  const heute = data.days[localDay()] || {};
  const woche = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    woche.push(punkte(data.days[localDay(d)]));
  }
  const anlass = !heute.n ? 'pause' : tage >= 2 ? 'streak' : 'start';
  return (
    <Card className="antje-karte">
      <Antje anlass={anlass} werte={{ n: tage, name: store.konto ? store.konto.name : '', thema: 'die Prüfung' }} />
      <div className="antje-stand">
        <span>
          <b>{tage}</b> Lerntage am Stück
        </span>
        <span>
          <b>{punkte(heute)}</b> Punkte heute
        </span>
        <span>
          <b>{woche.reduce((a, b) => a + b, 0)}</b> Punkte in 7 Tagen
        </span>
      </div>
    </Card>
  );
}

// Großer Schalter für den Antje-Modus. XP, Serie und Meilensteine zählen auch ausgeschaltet weiter.
export function AntjeSchalter({ ctx }) {
  const an = !!ctx.data.settings.antje;
  return (
    <div className={'antje-schalter' + (an ? ' an' : '')}>
      <label className="check">
        <input type="checkbox" role="switch" id="set-antje" checked={an} onChange={(e) => ctx.store.putSettings({ antje: e.target.checked })} />
        <span>
          <b>Antje-Modus</b> {an ? 'an' : 'aus'}
          <small className="muted">Lernpfad als Startseite, Walross Antje, XP, Combos und Lerntage am Stück. Punkte zählen auch ausgeschaltet weiter.</small>
        </span>
      </label>
    </div>
  );
}

// Einstufungstest: jetzt wiederholen oder später daran erinnern
export function EinstufungKarte({ ctx, mod }) {
  const e = (mod && mod.einstieg) || {};
  const setze = (extra) => ctx.store.putSettings({ modell: { ...mod, einstieg: { ...e, ...extra } } });
  return (
    <div className="einstufung-karte">
      <b>Einstufungstest</b>
      <small className="muted">
        {e.uebersprungen ? 'Noch nicht gemacht.' : e.zeit ? `Zuletzt am ${new Date(e.zeit).toLocaleDateString('de-DE')} mit ${e.fragen || 0} Fragen.` : 'Noch nicht gemacht.'} Wiederholen setzt nur die
        Startschätzung neu, dein Lernstand bleibt.
      </small>
      <div className="actions">
        <button className="small" id="einstufung-jetzt" onClick={ctx.zeigeEinstieg}>
          Jetzt wiederholen
        </button>
        {!e.spaeter && (
          <button className="small" id="einstufung-spaeter" onClick={() => setze({ spaeter: true })}>
            Später erinnern
          </button>
        )}
      </div>
    </div>
  );
}

// Erinnerung an den Einstufungstest, wenn er auf später gelegt wurde
export function EinstufungErinnerung({ ctx }) {
  const mod = ctx.data.settings.modell || {};
  const e = mod.einstieg || {};
  if (!e.spaeter) return null;
  return (
    <Card className="einstufung-erinnerung">
      <div className="row-flex">
        <Compass size={20} />
        <span className="grow">
          <b>Einstufungstest steht noch aus.</b> Drei Minuten, dann passen die Aufgaben besser zu dir.
        </span>
      </div>
      <div className="actions">
        <button className="primary small" onClick={ctx.zeigeEinstieg}>
          Jetzt machen
        </button>
        <button className="small" onClick={() => ctx.store.putSettings({ modell: { ...mod, einstieg: { ...e, spaeter: false } } })}>
          Nicht mehr erinnern
        </button>
      </div>
    </Card>
  );
}
