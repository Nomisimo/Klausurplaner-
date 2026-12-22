import React, { useState } from 'react';
import { Play, TrainFront, Infinity as Endless, Bookmark, X, Compass, ChevronRight } from 'lucide-react';
import { instanz } from '../dynamisch.js';
import { Antje, antjeAn } from './Antje.jsx';
import { makeEndless } from '../endless.js';
import { fieldStats, areaStats, daysUntil, localDay, parseDay } from '../srs.js';
import { planeRunde, neuProTag, naechsterBlock, empfehlungen, kompetenzen } from '../auswahl.js';
import { modellAus } from '../lernmodell.js';
import { heuteDran, rechenwegAufgaben, einstreuen } from '../rechenwege.js';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { Bar, pct, Card } from './ui.jsx';
import { RingRaster, Verlauf, Kalender } from '../components/Fortschritt.jsx';
import { spielstand } from '../gamification.js';
import { LokaleKiEinstellung } from '../components/LokaleKi.jsx';
import { SerieKarte } from './Profil.jsx';
import { fx } from './Formel.jsx';

export function Today({ ctx }) {
  const { data, lernItems: items, examDay } = ctx;
  const days = daysUntil(examDay);
  const onTheGo = !!data.settings.onTheGo;
  const max = Math.max(10, Math.min(80, (data.settings.minuten || 20) * 2));
  const plan = planeRunde(items, data, { examDay, max, noCalc: onTheGo });
  // Fällige Rechenwege kommen dazu, auch unterwegs (dann höchstens zwei)
  const rwMax = onTheGo ? 2 : 3;
  const rwAnzahl = Math.min(rwMax, heuteDran(data.settings).length);
  const tagesrunde = () => einstreuen(plan.round, rechenwegAufgaben(items, data.settings, rwMax));
  const tipps = empfehlungen(items, data).slice(0, 2);
  const today = data.days[localDay()] || {};
  const examDate = parseDay(examDay).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

  // Am Handy passt die Startseite auf einen Bildschirm: Countdown, Tagesrunde, zwei Tipps.
  // Statistik und Einstellungen liegen im Profil.
  return (
    <div className="stack-v heute">
      <KorrekturHinweis ctx={ctx} />
      <EinstufungErinnerung ctx={ctx} />
      <Card className="hero">
        <div className="count">
          <b>{days > 0 ? days : 0}</b>
          <span>Tage bis zur Prüfung am {examDate}</span>
        </div>
        <div className="round">
          <div>
            <h2>Heutige Runde</h2>
            <p>
              {plan.round.length || rwAnzahl
                ? `${plan.round.length + rwAnzahl} Aufgaben: ${Math.min(plan.dueCount, plan.round.length - plan.newCount)} Wiederholungen, ${plan.newCount} neue${rwAnzahl ? `, ${rwAnzahl} Rechenweg${rwAnzahl > 1 ? 'e' : ''}` : ''}`
                : 'Für heute ist alles erledigt. Mit „Einfach lernen“ geht es trotzdem weiter.'}
            </p>
            {today.n ? <p className="muted">Heute schon {today.n} beantwortet, {today.ok || 0} richtig.</p> : null}
          </div>
          <div className="round-btns">
            <button className="primary big" disabled={!plan.round.length && !rwAnzahl} onClick={() => ctx.startSession('Tagesrunde', tagesrunde())}>
              <Play size={20} /> Tagesrunde
            </button>
            <button className="ghost-btn" onClick={() => ctx.startSession('Einfach lernen', [], makeEndless(ctx, { noCalc: onTheGo }))}>
              <Endless size={20} /> Einfach lernen
            </button>
          </div>
          <UnterwegsSchalter ctx={ctx} />
        </div>
      </Card>

      <SerieKarte ctx={ctx} />
      <AntjeKarte ctx={ctx} />
      <MarkiertZeile ctx={ctx} />

      {tipps.length > 0 && (
        <Card className="tipps">
          <h2>
            <Compass size={18} /> Als Nächstes
          </h2>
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
        </Card>
      )}
      <button className="link mehr-link" onClick={() => ctx.go('statistik')}>
        Statistik und Prüfungsreife <ChevronRight size={16} />
      </button>
    </div>
  );
}

// Schalter „Unterwegs“: nur Wissensfragen, keine Rechenaufgaben
export function UnterwegsSchalter({ ctx }) {
  const an = !!ctx.data.settings.onTheGo;
  return (
    <label className="schalter-zeile">
      <span>
        <TrainFront size={16} /> Unterwegs: ohne Rechenaufgaben
      </span>
      <input type="checkbox" className="ios-schalter" role="switch" id="go" checked={an} onChange={(e) => ctx.store.putSettings({ onTheGo: e.target.checked })} />
    </label>
  );
}

// Hinweis, wenn Aufgaben zentral korrigiert wurden
export function KorrekturHinweis({ ctx }) {
  const korrigiert = ctx.data.settings.korrigiert || [];
  if (!korrigiert.length) return null;
  return (
    <div className="modal-bg">
      <div className="modal" role="dialog" aria-labelledby="korr-h">
        <h2 id="korr-h">{korrigiert.length === 1 ? 'Eine Aufgabe wurde korrigiert' : `${korrigiert.length} Aufgaben wurden korrigiert`}</h2>
        <p className="muted">Dein Lernstand dazu fängt wieder bei 0 an, damit du die richtige Fassung lernst.</p>
        <ul>
          {korrigiert.map((k, i) => (
            <li key={i}>
              <b>{fx(k.q)}</b>
              {k.notiz && <div className="muted">{k.notiz}</div>}
              <small className="muted">
                {k.von ? k.von + ', ' : ''}
                {new Date(k.zeit).toLocaleDateString('de-DE')}
              </small>
            </li>
          ))}
        </ul>
        <button className="primary blatt-knopf" autoFocus onClick={() => ctx.store.putSettings({ korrigiert: [] })}>
          Verstanden
        </button>
      </div>
    </div>
  );
}

// Eine Zeile auf der Startseite statt der ganzen Liste
function MarkiertZeile({ ctx }) {
  const { data, items } = ctx;
  const marked = items.filter((it) => (data.state[it.stateId || it.id] || {}).markiert);
  if (!marked.length) return null;
  return (
    <div className="zeile-karte">
      <Bookmark size={18} />
      <button className="grow link-zeile" onClick={() => ctx.go('markiert')}>
        <b>{marked.length} markiert</b> <small className="muted">ansehen</small>
      </button>
      <button className="small primary" onClick={() => ctx.startSession('Markierte Aufgaben', [...marked].sort(() => Math.random() - 0.5))}>
        <Play size={14} /> Lernen
      </button>
    </div>
  );
}

// Statistik im Profil: Stand je Lernfeld, Prüfungsreife, Verlauf, Lerntage
export function Statistik({ ctx }) {
  const { data, lernItems: items, examDay } = ctx;
  const komp = kompetenzen(data);
  const fstats = fieldStats(items, data);
  const areas = areaStats(fstats);
  const hist = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = localDay(d);
    hist.push({ k, n: (data.days[k] || {}).n || 0 });
  }
  const maxN = Math.max(10, ...hist.map((h) => h.n));
  const weakest = FIELDS.filter((f) => fstats[f.id].seen > 0)
    .sort((a, b) => fstats[a.id].ready - fstats[b.id].ready)
    .slice(0, 3);
  return (
    <>
      <Card>
        <h2>Prüfungsreife</h2>
        <p className="muted">Anteil des Stoffs, den du gerade sicher abrufen kannst. Energieversorgung muss allein bestanden werden und kommt deshalb öfter dran.</p>
        <RingRaster groesse={84} eintraege={areas.map((a) => ({ id: a.id, wert: a.ready, label: `${a.short} (${a.weight} %)`, kurz: a.short }))} />
        <h3>Je Lernfeld</h3>
        <RingRaster
          groesse={60}
          eintraege={FIELDS.filter((f) => fstats[f.id].total).map((f) => ({ id: f.id, wert: fstats[f.id].ready, label: `${fieldLabel(f)} ${f.title}`, kurz: fieldLabel(f) }))}
        />
        <h3>Verlauf bis zur Prüfung</h3>
        <Verlauf
          punkte={Object.entries(spielstand(data.settings, data.days).reifeTage || {})
            .sort()
            .slice(-60)
            .map(([tag, wert]) => ({ tag, wert }))}
          ziel={{ tag: examDay, wert: 0.85 }}
          label="Prüfungsreife der letzten Tage mit Ziellinie bis zur Prüfung"
        />
      </Card>
      {komp.length > 0 && (
        <Card>
          <h2>Dein Stand je Lernfeld</h2>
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
      <div className="grid2">
        <Card>
          <h2>Lerntage</h2>
          <Kalender days={data.days} wochen={14} />
          <div className="hist" aria-label="Beantwortete Aufgaben je Tag, letzte 14 Tage">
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
    </>
  );
}

// Einstellungen im Profil, in drei Unterseiten geteilt (siehe Profil.jsx)

// Lernplan: Prüfungstag, Lernzeit, neue Aufgaben pro Tag
export function EinstellungenLernplan({ ctx }) {
  const s = ctx.data.settings;
  const neu = neuProTag(ctx.lernItems, ctx.data, ctx.examDay);
  return (
    <div className="card einstellungen">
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
      <p className="muted">Schriftlich in Hamburg: 11./12. Mai 2027. Anmeldeschluss 1. Februar 2027.</p>
    </div>
  );
}

// Antje, Unterwegs-Modus, Töne
export function EinstellungenAntje({ ctx }) {
  const s = ctx.data.settings;
  return (
    <div className="card einstellungen">
      <AntjeSchalter ctx={ctx} />
      <UnterwegsSchalter ctx={ctx} />
      <label className="schalter-zeile">
        <span>Töne und Vibration beim Antworten</span>
        <input type="checkbox" className="ios-schalter" role="switch" id="set-toene" checked={s.toene !== false} onChange={(e) => ctx.store.putSettings({ toene: e.target.checked })} />
      </label>
    </div>
  );
}

// Lernmodell: Selbsteinstufung, Einstufungstest, anonyme Schwierigkeit
export function EinstellungenLernmodell({ ctx }) {
  const s = ctx.data.settings;
  const mod = modellAus(s);
  return (
    <div className="card einstellungen">
      <label className="schalter-zeile">
        <span>Nach jeder Aufgabe selbst einstufen (Nochmal, Schwer, Gut, Leicht) statt automatisch</span>
        <input type="checkbox" className="ios-schalter" role="switch" id="set-bewertung4" checked={!!s.bewertung4} onChange={(e) => ctx.store.putSettings({ bewertung4: e.target.checked })} />
      </label>
      {ctx.store.mode === 'server' && (
        <label className="check">
          <input type="checkbox" id="set-teilen" checked={!!mod.teilen} onChange={(e) => ctx.store.putSettings({ modell: { ...mod, teilen: e.target.checked } })} />
          <span>Anonym helfen, die Schwierigkeit der Aufgaben zu messen (Aufgaben-ID, richtig/falsch, Zeit, ohne Konto)</span>
        </label>
      )}
      <EinstufungKarte ctx={ctx} mod={mod} />
    </div>
  );
}

// Antworten auf dem Gerät prüfen
export function EinstellungenSprachmodell({ ctx }) {
  return (
    <div className="card einstellungen">
      <LokaleKiEinstellung ctx={ctx} />
    </div>
  );
}

// Markierte Aufgaben, nach Thema sortiert
export function Markiert({ ctx }) {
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
  // Im Antje-Modus zeigt der Pfad Antje, Serie und XP.
  return null;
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
          <b>Einstufungstest steht noch aus.</b> Sechs bis zehn Minuten, dann passen die Aufgaben besser zu dir.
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
