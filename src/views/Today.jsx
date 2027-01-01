import React, { useState, useMemo } from 'react';
import { setzeVideosImmer, videosImmer } from '../video.js';
import { Play, CheckCircle2, TrainFront, Infinity as Endless, Bookmark, X, Compass, ChevronRight } from 'lucide-react';
import { instanz } from '../dynamisch.js';
import { Antje, antjeAn } from './Antje.jsx';
import { makeEndless } from '../endless.js';
import { fieldStats, areaStats, daysUntil, localDay, parseDay } from '../srs.js';
import { neuProTag, naechsterBlock, empfehlungen } from '../auswahl.js';
import { modellAus } from '../lernmodell.js';
import { tagesaufgaben, festhalten } from '../tagesplan.js';
import { spielstand, xpHeute, TAGES_XP } from '../gamification.js';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { Bar, pct, Card } from './ui.jsx';
import { Kalender, TageBalken, Verlauf } from '../components/Fortschritt.jsx';
import { LokaleKiEinstellung } from '../components/LokaleKi.jsx';
import { SerieKarte } from './Profil.jsx';
import { fx } from './Formel.jsx';

// Startet die übrigen Tagesaufgaben. Beim ersten Mal am Tag wird die Auswahl festgehalten.
export function tagesrundeStarten(ctx, plan) {
  const patch = festhalten(ctx.store.data.settings, plan.round);
  if (patch) ctx.store.putSettings(patch);
  ctx.startSession('Tagesrunde', plan.round);
}

export function Today({ ctx }) {
  const { data, lernItems: items, examDay } = ctx;
  const days = daysUntil(examDay);
  const onTheGo = !!data.settings.onTheGo;
  // Nur neu planen, wenn sich etwas geändert hat, sonst springt die Zahl bei jedem Zeichnen
  // Fällige Rechenwege kommen dazu, auch unterwegs (dann höchstens zwei)
  const plan = useMemo(() => tagesaufgaben(items, data, { examDay, rechenwege: onTheGo ? 2 : 3 }), [items, ctx.store.version, examDay]);
  const tipps = empfehlungen(items, data).slice(0, ctx.breit ? 4 : 2);
  const today = data.days[localDay()] || {};
  const tag = xpHeute(spielstand(data.settings, data.days));
  const examDate = parseDay(examDay).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

  const endlos = (
    <button className="ghost-btn" data-rundgang="endlos" onClick={() => ctx.startSession('Einfach lernen', [], makeEndless(ctx, { noCalc: onTheGo }))}>
      <Endless size={20} /> Einfach lernen
    </button>
  );

  // Am Handy passt die Startseite auf einen Bildschirm: Countdown, Tagesrunde, zwei Tipps.
  // Statistik und Einstellungen liegen im Profil.
  const held = (
    <Card className="hero">
      <div className="count">
        <b>{days > 0 ? days : 0}</b>
        <span>Tage bis zum {examDate}</span>
      </div>
      {plan.fertig ? (
        <div className="ziel-geschafft" data-rundgang="tagesrunde">
          {tag.ziel ? (
            <b>
              <CheckCircle2 size={20} /> Tagesziel geschafft
            </b>
          ) : (
            <span>Keine Tagesaufgaben übrig. Noch {TAGES_XP - tag.xp} XP bis zum Tagesziel.</span>
          )}
          {endlos}
        </div>
      ) : (
        <div className="round">
          <div>
            <h2>{plan.angefangen ? `Noch ${plan.round.length || plan.zurueckgestellt} von ${plan.gesamt}` : 'Heutige Runde'}</h2>
            <p>
              {plan.round.length
                ? `${plan.angefangen ? '' : `${plan.round.length} ${plan.round.length === 1 ? 'Aufgabe' : 'Aufgaben'}, `}${plan.neu ? `${plan.neu} neu, ` : ''}etwa ${Math.max(1, Math.round(plan.sekunden / 60))} Min.`
                : plan.zurueckgestellt
                  ? 'Nur noch Rechenaufgaben. Schalte „Unterwegs“ aus, um sie zu machen.'
                  : 'Noch keine Aufgaben da.'}
            </p>
            {today.n ? <p className="muted">Heute {today.ok || 0}/{today.n} richtig</p> : null}
          </div>
          <div className="round-btns">
            <button className="primary big" data-rundgang="tagesrunde" disabled={!plan.round.length} onClick={() => tagesrundeStarten(ctx, plan)}>
              <Play size={20} /> {plan.angefangen ? 'Weiter' : 'Tagesrunde'}
            </button>
            {endlos}
          </div>
          <UnterwegsSchalter ctx={ctx} />
        </div>
      )}
    </Card>
  );
  const naechstes = tipps.length > 0 && (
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
      );
  // Am PC zwei Spalten: links die Runde, rechts Serie und Lerntage
  if (ctx.breit)
    return (
      <div className="stack-v heute">
        <KorrekturHinweis ctx={ctx} />
        <EinstufungErinnerung ctx={ctx} />
        <div className="spalten">
          <div className="stack-v">
            {held}
            {naechstes}
          </div>
          <div className="stack-v">
            <SerieKarte ctx={ctx} />
            <Card className="lerntage">
              <h2>Lerntage</h2>
              <Kalender days={data.days} wochen={16} />
              <button className="link" onClick={() => ctx.go('statistik')}>
                Statistik <ChevronRight size={16} />
              </button>
            </Card>
            <AntjeKarte ctx={ctx} />
            <MarkiertZeile ctx={ctx} />
          </div>
        </div>
      </div>
    );
  return (
    <div className="stack-v heute">
      <KorrekturHinweis ctx={ctx} />
      <EinstufungErinnerung ctx={ctx} />
      {held}

      <SerieKarte ctx={ctx} />
      <AntjeKarte ctx={ctx} />
      <MarkiertZeile ctx={ctx} />

      {naechstes}
      <button className="link mehr-link" onClick={() => ctx.go('statistik')}>
        Statistik <ChevronRight size={16} />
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
        <TrainFront size={16} /> Unterwegs, ohne Rechnen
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
        <p className="muted">Dein Lernstand dazu fängt wieder bei 0 an.</p>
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

// Eine Zeile der Statistik: Name, Balken, Prozent, darunter was die Zahl heißt
function StandZeile({ titel, info, wert, children }) {
  return (
    <li className="stand-zeile">
      <div className="stand-kopf">
        <b>{titel}</b>
        <span>{pct(wert)}</span>
      </div>
      <Bar value={wert} />
      <div className="stand-fuss">
        <small className="muted">{info}</small>
        {children}
      </div>
    </li>
  );
}

const zahl = (n) => n.toLocaleString('de-DE');
const geuebtText = (s) => `${zahl(s.seen)} von ${zahl(s.total)} Aufgaben geübt`;

// Statistik im Profil: Lerntage, Stand je Prüfungsbereich, Lernfelder zum Üben
export function Statistik({ ctx }) {
  const { data, lernItems: items, examDay } = ctx;
  const [alle, setAlle] = useState(false);
  const fstats = fieldStats(items, data);
  const areas = areaStats(fstats);
  const felder = FIELDS.filter((f) => fstats[f.id].total);
  const schwach = felder
    .filter((f) => fstats[f.id].seen > 0)
    .sort((a, b) => fstats[a.id].ready - fstats[b.id].ready)
    .slice(0, 3);
  const tage = daysUntil(examDay);
  return (
    <div className="stack-v statistik">
      <Card className="lerntage">
        <h2>Lerntage</h2>
        <div className="lt-balken">
          <h3>Aufgaben pro Tag, letzte 2 Wochen</h3>
          <TageBalken days={data.days} />
        </div>
        <div className="lt-kalender">
          <h3>{ctx.breit ? 'Letztes halbes Jahr' : 'Letzte 14 Wochen'}</h3>
          <Kalender days={data.days} wochen={ctx.breit ? 26 : 14} />
          <p className="muted kal-legende">Je kräftiger das Grün, desto mehr Aufgaben an dem Tag.</p>
        </div>
      </Card>
      <Card>
        <h2>Wie viel sitzt für die Prüfung?</h2>
        <p className="muted">
          100 % heißt: Du hast alle Aufgaben des Bereichs geübt und weißt sie noch.{tage > 0 ? ` Noch ${tage} ${tage === 1 ? 'Tag' : 'Tage'} bis zur Prüfung.` : ''}
        </p>
        <ul className="stand">
          {areas.map((a) => (
            <StandZeile key={a.id} titel={a.name} wert={a.ready} info={`${geuebtText(a)} · zählt ${a.weight} % der Note`} />
          ))}
        </ul>
        <h3 className="weg-titel">Dein Weg bis zur Prüfung</h3>
        <Verlauf
          punkte={Object.entries(spielstand(data.settings, data.days).reifeTage || {})
            .sort()
            .slice(-60)
            .map(([tag, wert]) => ({ tag, wert }))}
          ziel={{ tag: examDay, wert: 0.85 }}
          label="Wie viel vom ganzen Stoff sitzt, mit Ziellinie bis zur Prüfung"
        />
        <p className="muted kal-legende">Grün: so viel vom ganzen Stoff sitzt. Gelb: der gerade Weg zu 85 % am Prüfungstag.</p>
      </Card>
      <Card>
        <h2>{alle ? 'Alle Lernfelder' : 'Hier lohnt sich Üben'}</h2>
        {!alle && <p className="muted">{schwach.length ? 'Von den Lernfeldern, die du schon geübt hast, sitzen diese am wenigsten.' : 'Zeigt sich nach den ersten Runden.'}</p>}
        <ul className="stand">
          {(alle ? felder : schwach).map((f) => (
            <StandZeile key={f.id} titel={f.nr ? `${fieldLabel(f)} ${f.title}` : f.title} wert={fstats[f.id].ready} info={geuebtText(fstats[f.id])}>
              <button className="small" aria-label={`${fieldLabel(f)} üben`} onClick={() => ctx.startSession(fieldLabel(f), naechsterBlock(items.filter((it) => it.lf === f.id), data, { groesse: 10 }))}>
                <Play size={16} /> Üben
              </button>
            </StandZeile>
          ))}
        </ul>
        <button className="link" aria-expanded={alle} onClick={() => setAlle(!alle)}>
          {alle ? 'Nur die schwächsten zeigen' : 'Alle Lernfelder zeigen'}
        </button>
      </Card>
    </div>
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
        Lernzeit pro Tag in Minuten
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
        <span>Neue Aufgaben pro Tag automatisch ({neu.auto})</span>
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
      <label className="schalter-zeile">
        <span>Kurze Einführung vor neuen Themen</span>
        <input type="checkbox" className="ios-schalter" role="switch" id="set-einfuehrungen" checked={!!s.einfuehrungen} onChange={(e) => ctx.store.putSettings({ einfuehrungen: e.target.checked })} />
      </label>
      <VideoSchalter />
      <p className="muted">Hamburg: 11./12. Mai 2027, Anmeldeschluss 1. Februar 2027</p>
    </div>
  );
}

// Gilt je Gerät. Am PC stehen Videos ohnehin gleich als Player da.
function VideoSchalter() {
  const [an, setAn] = useState(videosImmer);
  return (
    <>
      <label className="schalter-zeile">
        <span>Videos immer gleich laden, auch mit mobilen Daten</span>
        <input
          type="checkbox"
          className="ios-schalter"
          role="switch"
          id="set-videos"
          checked={an}
          onChange={(e) => {
            setzeVideosImmer(e.target.checked);
            setAn(e.target.checked);
          }}
        />
      </label>
      <p className="muted">Gilt für dieses Gerät. iPhone und iPad verraten der App nicht, ob du im WLAN bist. Dort laden Videos sonst erst beim Antippen.</p>
    </>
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
        <span>Aufgaben selbst einstufen (Nochmal, Schwer, Gut, Leicht)</span>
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
            <b>{topic}</b> <span className="muted">· {fieldLabel(fieldById[t.lf] || { id: t.lf })} · {t.items.length}</span>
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
        <p>Mit Antje, Serie und Punkten lernen?</p>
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
          <small className="muted">Lernpfad, Sprüche, XP und Serie</small>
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
        {e.zeit && !e.uebersprungen ? `Zuletzt am ${new Date(e.zeit).toLocaleDateString('de-DE')}. Dein Lernstand bleibt beim Wiederholen.` : 'Noch nicht gemacht.'}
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
          <b>Einstufungstest</b> · 6 bis 10 Minuten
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
