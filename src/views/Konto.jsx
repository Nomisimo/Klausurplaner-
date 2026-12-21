import { fz } from '../formelzeichen.js';
import React, { useState, useEffect } from 'react';
import { Download, LogOut, UserPlus, Trash2, KeyRound, Upload, Database, Check, Pencil, EyeOff, Eye, Loader2, Flag, ChevronLeft, ChevronRight, GitPullRequestArrow, Shuffle, ArrowRightLeft } from 'lucide-react';
import { parseZahl, ergebnisAus, zeigeErgebnis } from '../ergebnis.js';
import { DIAGRAMME, safeSvg } from '../importformat.js';
import { Grafik, istAnimiert, schaubildVon } from './Grafik.jsx';
import { Beschriften } from './Beschriften.jsx';
import { api, logout, serverUrl, token } from '../server-api.js';
import { zusammenfassung, zusammenfassungText, dateiname, zielAnmelden, pruefen, einspielen, startZuordnung, zuordnungCheck, sicherungHolen, ohnePasswort, zuordnungSenden, lernstandMitnehmen } from '../sicherung.js';
import { BASIS_ITEMS } from '../data/basis.js';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { Card } from './ui.jsx';
import { mitStandard, istDynamisch, standardWerte, instanz, ziehe, leseDynamik, fremdePlatzhalter, rechneNeu } from '../dynamisch.js';
import { useInhalt, speichereInhalt, pruefeNachschlag } from '../inhalte.js';
import { MoodleUpload } from './Moodle.jsx';
import { STERNE_FILTER, passtSterne, nachSternen, feedbackExport } from '../feedback.js';

// Konto und Verwaltung (nur im Server-Modus). Jeder Teil ist eine eigene Unterseite im Profil
// (siehe Profil.jsx), damit nichts mehr lang gescrollt werden muss.
export const istAdmin = (store) => !!(store.konto && store.konto.rolle === 'admin');

// Aufgaben bearbeiten: Der Editor erscheint über der Liste, aus der man ihn geöffnet hat.
function MitEditor({ store, children }) {
  const [edit, setEdit] = useState(null);
  return (
    <>
      {edit && <Editor store={store} task={edit} onClose={() => setEdit(null)} />}
      {children(setEdit)}
    </>
  );
}

export const KontoMeldungen = ({ ctx }) => (
  <MitEditor store={ctx.store}>{(onEdit) => <Meldungen store={ctx.store} onEdit={onEdit} admin={istAdmin(ctx.store)} immer />}</MitEditor>
);
export const KontoKatalog = ({ ctx }) => <MitEditor store={ctx.store}>{(onEdit) => <Katalog store={ctx.store} onEdit={onEdit} admin={istAdmin(ctx.store)} />}</MitEditor>;
export const KontoGrafiken = ({ ctx }) => <MitEditor store={ctx.store}>{(onEdit) => <GrafikKatalog store={ctx.store} onEdit={onEdit} />}</MitEditor>;
export const KontoPasswort = ({ ctx }) => <Passwort store={ctx.store} />;
export const KontoMitnehmen = () => <LernstandMitnehmen />;
export const VerwaltungKonten = ({ ctx }) => <Konten store={ctx.store} />;
export const VerwaltungGrundbestand = ({ ctx }) => <Grundbestand store={ctx.store} />;
export const VerwaltungMoodle = ({ ctx }) => <MoodleVerwaltung ctx={ctx} />;
export const VerwaltungLexikon = ({ ctx }) => <NachschlagVerwaltung store={ctx.store} />;
export const VerwaltungWebApp = () => <WebApp />;
export const VerwaltungUmzug = ({ ctx }) => <Umzug store={ctx.store} />;

// Kopf der Konto-Seite: wer angemeldet ist, und Abmelden.
export function KontoKopf({ store }) {
  return (
    <Card className="konto-kopf">
      <div className="grow">
        <h2>{store.konto.name}</h2>
        <p className="muted">
          {store.konto.rolle === 'admin' ? 'Admin' : 'Lernkonto'}. Dein Lernstand liegt auf dem Server, alle deine Geräte sehen denselben Stand.
        </p>
      </div>
      <button
        onClick={async () => {
          await logout();
          store.clearCache();
          location.reload();
        }}
      >
        <LogOut size={16} /> Abmelden
      </button>
    </Card>
  );
}

function useAsync() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const run = async (fn, ok) => {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const r = await fn();
      if (ok) setMsg(typeof ok === 'function' ? ok(r) : ok);
      return r;
    } catch (e) {
      setErr(e.message || String(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, msg, err, run };
}

function Status({ a }) {
  return (
    <>
      {a.err && <p className="error">{a.err}</p>}
      {a.msg && <p className="okmsg">{a.msg}</p>}
    </>
  );
}

function Passwort({ store }) {
  const [alt, setAlt] = useState('');
  const [neu, setNeu] = useState('');
  const a = useAsync();
  return (
    <Card>
      <h2>
        <KeyRound size={18} /> Passwort ändern
      </h2>
      <p className="muted">Für das Konto {store.konto.name}.</p>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          a.run(() => api('POST', '/api/lernen/passwort', { alt, neu }), 'Passwort geändert.').then(() => {
            setAlt('');
            setNeu('');
          });
        }}
      >
        <input type="password" placeholder="altes Passwort" value={alt} onChange={(e) => setAlt(e.target.value)} autoComplete="current-password" required />
        <input type="password" placeholder="neues Passwort (mind. 8 Zeichen)" minLength={8} value={neu} onChange={(e) => setNeu(e.target.value)} autoComplete="new-password" required />
        <div className="actions">
          <button className="primary" disabled={a.busy}>
            <KeyRound size={16} /> Passwort ändern
          </button>
        </div>
      </form>
      <Status a={a} />
    </Card>
  );
}

const SEITE = 30;
const kurz = (q) => (q.length > 140 ? q.slice(0, 140) + ' …' : q);

export function typName(t) {
  if (t.type === 'beschriften') return 'Beschriften';
  if (t.kontext) return 'Szenario';
  if (t.bild || t.diagram) return 'Grafik';
  if (t.calc) return 'Rechnung';
  return t.type === 'mc' ? 'Auswahl' : t.type === 'open' ? 'Offen' : 'Karte';
}

// Aufgabenkatalog: alle Aufgaben auf dem Server mit fester ID. Admins und Uploader bearbeiten, alle anderen melden Fehler.
function Katalog({ store, onEdit, admin }) {
  const [q, setQ] = useState('');
  const [lf, setLf] = useState('');
  const [typ, setTyp] = useState('');
  const [nurMeine, setNurMeine] = useState(false);
  const [nurVerborgen, setNurVerborgen] = useState(false);
  const [seite, setSeite] = useState(0);
  const [melde, setMelde] = useState(null);
  const [sterne, setSterne] = useState('');
  const [meldungen, setMeldungen] = useState([]);
  const [exportMsg, setExportMsg] = useState('');
  useEffect(() => {
    api('GET', '/api/lernen/meldungen').then((l) => setMeldungen(Array.isArray(l) ? l : []), () => {});
  }, []);
  const meldungenJe = new Map();
  for (const m of meldungen) if (!m.erledigt) meldungenJe.set(m.aufgabe, (meldungenJe.get(m.aufgabe) || 0) + 1);
  const alle = store.tasks || [];
  const s = q.trim().toLowerCase();
  const hits = alle
    .filter((t) => !!t.verborgen === nurVerborgen)
    .filter((t) => !lf || t.lf === lf)
    .filter((t) => !typ || typName(t) === typ)
    .filter((t) => !nurMeine || store.darfAendern(t))
    .filter((t) => passtSterne(t, sterne, meldungenJe))
    .filter((t) => !s || t.id.toLowerCase() === s || [t.q, t.a, t.topic, t.autor, t.agent, t.id].some((x) => String(x || '').toLowerCase().includes(s)))
    .sort((a, b) => (a.id.toLowerCase() === s ? -1 : b.id.toLowerCase() === s ? 1 : 0) || (sterne && sterne !== 'unbewertet' ? nachSternen(a, b) : 0) || String(a.lf).localeCompare(String(b.lf), 'de', { numeric: true }) || a.id.localeCompare(b.id, 'de', { numeric: true }));
  const seiten = Math.max(1, Math.ceil(hits.length / SEITE));
  const p = Math.min(seite, seiten - 1);
  const zeige = hits.slice(p * SEITE, p * SEITE + SEITE);
  const filter = (fn) => (e) => {
    fn(e.target.type === 'checkbox' ? e.target.checked : e.target.value);
    setSeite(0);
  };
  const eigene = alle.filter((t) => store.darfAendern(t)).length;
  // Treffer mit Sternen und Meldungen als Datei, zum Überarbeiten (selbst oder mit einem Agenten)
  function exportieren() {
    const ids = new Set(hits.map((t) => t.id));
    const daten = feedbackExport(
      hits.map((t) => mitStandard(t)),
      meldungen.filter((m) => ids.has(m.aufgabe)),
      { filter: (STERNE_FILTER.find(([k]) => k === sterne) || [])[1] || '', suche: q.trim() },
    );
    const url = URL.createObjectURL(new Blob([JSON.stringify(daten, null, 2)], { type: 'application/json' }));
    const el = document.createElement('a');
    el.href = url;
    el.download = `aufgaben-feedback-${new Date().toLocaleDateString('sv-SE')}.json`;
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setExportMsg(`${daten.anzahl} Aufgaben exportiert, ${daten.zusammenfassung.schlecht} schlecht bewertet, ${daten.zusammenfassung.mitMeldung} mit offener Meldung. Die Datei enthält oben einen Hinweis für den Agenten, der sie überarbeitet.`);
  }
  return (
    <Card>
      <h2>Aufgabenkatalog</h2>
      <p className="muted">
        {alle.length} Aufgaben, jede mit fester ID. Die ID steht auch unter jeder Aufgabe beim Lernen.{' '}
        {admin ? 'Du kannst jede Aufgabe bearbeiten oder verbergen.' : eigene ? `${eigene} davon hast du hochgeladen und kannst sie bearbeiten. Bei den anderen meldest du Fehler mit einem Vorschlag.` : 'Findest du einen Fehler, melde ihn mit einem Vorschlag. Admins sehen ihn und übernehmen ihn.'}
      </p>
      <div className="row katalog-filter">
        <input id="task-search" placeholder="Suchen: ID, Frage, Thema, Autor …" value={q} onChange={filter(setQ)} />
        <select value={lf} onChange={filter(setLf)} aria-label="Lernfeld">
          <option value="">alle Lernfelder</option>
          {FIELDS.map((x) => (
            <option key={x.id} value={x.id}>
              {fieldLabel(x)} {x.title}
            </option>
          ))}
        </select>
        <select value={typ} onChange={filter(setTyp)} aria-label="Typ">
          <option value="">alle Typen</option>
          {['Auswahl', 'Karte', 'Offen', 'Rechnung', 'Szenario', 'Grafik', 'Beschriften'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select id="task-sterne" value={sterne} onChange={filter(setSterne)} aria-label="Sterne-Bewertung">
          {STERNE_FILTER.map(([k, name]) => (
            <option key={k} value={k}>
              {name}
            </option>
          ))}
        </select>
        {!admin && eigene > 0 && (
          <label className="check">
            <input type="checkbox" checked={nurMeine} onChange={filter(setNurMeine)} />
            <span>nur meine</span>
          </label>
        )}
        {(admin || eigene > 0) && (
          <label className="check">
            <input type="checkbox" checked={nurVerborgen} onChange={filter(setNurVerborgen)} />
            <span>verborgene</span>
          </label>
        )}
      </div>
      <div className="row werte-zeile">
        <p className="muted">
          {hits.length} Treffer
          {seiten > 1 && `, Seite ${p + 1} von ${seiten}`}
          {sterne && sterne !== 'unbewertet' ? ', schlechteste zuerst' : ''}
        </p>
        <button className="small" id="task-export" disabled={!hits.length} onClick={exportieren} title="Treffer mit Sternen und Meldungen als JSON-Datei, zum Überarbeiten">
          <Download size={15} /> Feedback exportieren
        </button>
      </div>
      {exportMsg && <p className="okmsg">{exportMsg}</p>}
      <ul className="admin-list katalog">
        {zeige.map((t) => (
          <li key={t.id}>
            <span className="grow">
              <code className="task-id">{t.id}</code> <b>{kurz(mitStandard(t).q)}</b>
              <br />
              <small className="muted">
                {fieldById[t.lf] ? fieldLabel(fieldById[t.lf]) : t.lf} · {t.topic} · {typName(t)} · {t.autor || 'ohne Autor'}
                {t.agent ? ` (${t.agent})` : ''} · Version {t.version}
                {t.bewertungen ? ` · ★ ${String(t.sterne).replace('.', ',')} (${t.bewertungen})` : ''}
                {meldungenJe.get(t.id) ? ` · ${meldungenJe.get(t.id)} ${meldungenJe.get(t.id) === 1 ? 'Meldung' : 'Meldungen'} offen` : ''}
              </small>
              {melde === t.id && <MeldeForm store={store} task={t} onClose={() => setMelde(null)} />}
            </span>
            {store.darfAendern(t) ? (
              <button className="small" onClick={() => onEdit(t)}>
                <Pencil size={15} /> Bearbeiten
              </button>
            ) : (
              melde !== t.id && (
                <button className="small" onClick={() => setMelde(t.id)}>
                  <Flag size={15} /> Fehler melden
                </button>
              )
            )}
          </li>
        ))}
      </ul>
      {seiten > 1 && (
        <div className="row pager">
          <button className="small" disabled={p === 0} onClick={() => setSeite(p - 1)}>
            <ChevronLeft size={15} /> zurück
          </button>
          <button className="small" disabled={p >= seiten - 1} onClick={() => setSeite(p + 1)}>
            weiter <ChevronRight size={15} />
          </button>
        </div>
      )}
    </Card>
  );
}

// Grafik-Katalog: alle Aufgaben mit Grafik als Kacheln, zum Wiederfinden und Prüfen.
function GrafikKatalog({ store, onEdit }) {
  const [art, setArt] = useState('');
  const [q, setQ] = useState('');
  const [mehr, setMehr] = useState(1);
  const [offen, setOffen] = useState(false);
  const mitGrafik = (store.tasks || []).filter((t) => !t.verborgen && (t.bild || (t.dd && schaubildVon(t))));
  const ARTEN = {
    svg: ['eigenes SVG', (t) => !!t.bild],
    schaubild: ['eingebautes Schaubild', (t) => !t.bild],
    loesung: ['mit Lösungsfassung', (t) => !!t.bildLoesung],
    animiert: ['animiert', (t) => istAnimiert(t.bild) || istAnimiert(t.bildLoesung)],
    beschriften: ['Beschriften', (t) => t.type === 'beschriften'],
    dynamisch: ['wechselnde Werte', (t) => istDynamisch(t)],
  };
  const s = q.trim().toLowerCase();
  const hits = mitGrafik.filter((t) => !art || ARTEN[art][1](t)).filter((t) => !s || [t.id, t.q, t.topic].some((x) => String(x || '').toLowerCase().includes(s)));
  const zeige = hits.slice(0, mehr * 24);
  return (
    <Card>
      <h2>Grafik-Katalog</h2>
      <p className="muted">{mitGrafik.length} Aufgaben mit Grafik. Dynamische Aufgaben zeigen die Standardwerte.</p>
      {!offen ? (
        <button className="small" onClick={() => setOffen(true)}>
          Grafiken anzeigen
        </button>
      ) : (
        <>
          <div className="row katalog-filter">
            <input type="search" placeholder="ID, Frage oder Thema" value={q} onChange={(e) => (setQ(e.target.value), setMehr(1))} aria-label="Grafiken suchen" />
            <select value={art} onChange={(e) => (setArt(e.target.value), setMehr(1))} aria-label="Art der Grafik">
              <option value="">alle Arten</option>
              {Object.entries(ARTEN).map(([k, [name, fn]]) => (
                <option key={k} value={k}>
                  {name} ({mitGrafik.filter(fn).length})
                </option>
              ))}
            </select>
          </div>
          <div className="grafik-kacheln">
            {zeige.map((t) => {
              let it = t;
              try {
                if (istDynamisch(t)) it = instanz(t, standardWerte(t));
              } catch (e) {
                it = t;
              }
              return (
                <figure key={t.id} className="grafik-kachel">
                  <Grafik it={{ ...it, type: 'card' }} />
                  {t.bildLoesung && (
                    <details>
                      <summary>Lösungsfassung</summary>
                      <Grafik it={{ ...it, type: 'card' }} loesung />
                    </details>
                  )}
                  <figcaption>
                    <code>{t.id}</code> · {t.topic}
                    <br />
                    <small className="muted">{kurz(String(it.q || ''))}</small>
                  </figcaption>
                  {store.darfAendern(t) && (
                    <button className="small" onClick={() => onEdit(t)}>
                      <Pencil size={15} /> Bearbeiten
                    </button>
                  )}
                </figure>
              );
            })}
          </div>
          {hits.length > zeige.length && (
            <button className="small" onClick={() => setMehr(mehr + 1)}>
              Weitere {Math.min(24, hits.length - zeige.length)} zeigen
            </button>
          )}
        </>
      )}
    </Card>
  );
}

// Fehler zu einer fremden Aufgabe melden, optional mit Korrektur als Vorschlag.
function MeldeForm({ store, task, onClose }) {
  const [text, setText] = useState('');
  const [q, setQ] = useState(task.q);
  const [aw, setAw] = useState(task.a);
  const [mitVorschlag, setMitVorschlag] = useState(false);
  const a = useAsync();
  const vorschlag = mitVorschlag && (q.trim() !== task.q || aw.trim() !== task.a) ? { q: q.trim(), a: aw.trim(), ...(task.type === 'mc' ? { options: [aw.trim(), ...task.options.filter((o) => o !== task.a)] } : {}) } : undefined;
  return (
    <div className="melde-form">
      <label>
        Was stimmt nicht?
        <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="z. B. Der Grenzwert ist seit 2023 ein anderer, siehe …" />
      </label>
      <label className="check">
        <input type="checkbox" checked={mitVorschlag} onChange={(e) => setMitVorschlag(e.target.checked)} />
        <span>Korrektur vorschlagen</span>
      </label>
      {mitVorschlag && (
        <>
          <label>
            Frage
            <textarea rows={2} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label>
            Antwort
            <textarea rows={3} value={aw} onChange={(e) => setAw(e.target.value)} />
          </label>
        </>
      )}
      <Status a={a} />
      {!a.msg && (
        <div className="row">
          <button className="primary small" disabled={a.busy || (!text.trim() && !vorschlag)} onClick={() => a.run(() => store.melden(task, text.trim() || 'Korrekturvorschlag', vorschlag), 'Danke, die Meldung ist beim Admin.')}>
            <Flag size={15} /> Melden
          </button>
          <button className="link small" onClick={onClose}>
            Abbrechen
          </button>
        </div>
      )}
    </div>
  );
}

function Editor({ store, task, onClose }) {
  const [f, setF] = useState({
    q: task.q,
    a: task.a,
    falsch: (task.options || []).slice(1).join('\n'),
    erkl: task.erkl || '',
    quelle: task.quelle || '',
    kontext: task.kontext || '',
    lf: task.lf,
    topic: task.topic,
    ergWert: task.ergebnis ? String(task.ergebnis.wert).replace('.', ',') : '',
    ergEinheit: task.ergebnis ? task.ergebnis.einheit || '' : '',
    gArt: task.bild ? 'svg' : task.dd && schaubildVon(task) ? 'schaubild' : '',
    gTyp: schaubildVon(task) || 'kreis',
    gWerte: { ...(task.dd || {}) },
    svg: task.bild || '',
    svgLoesung: task.bildLoesung || '',
    dyn: istDynamisch(task) ? JSON.stringify({ variablen: task.variablen, ...(task.berechnet ? { berechnet: task.berechnet } : {}), ...(task.bedingung ? { bedingung: task.bedingung } : {}) }, null, 1) : '',
  });
  const [notiz, setNotiz] = useState('');
  const [reset, setReset] = useState(true);
  const a = useAsync();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const field = fieldById[f.lf];
  useEffect(() => {
    scrollTo(0, 0);
  }, [task.id]);

  const loesungOk = f.gArt !== 'svg' || !f.svgLoesung.trim() || !!safeSvg(f.svgLoesung.trim());
  const svgOk = (f.gArt !== 'svg' || !!safeSvg(f.svg.trim())) && loesungOk;
  const grafikFelder = () =>
    f.gArt === 'svg'
      ? { bild: safeSvg(f.svg.trim()), bildLoesung: f.svgLoesung.trim() ? safeSvg(f.svgLoesung.trim()) : null, diagram: null, dd: null }
      : f.gArt === 'schaubild'
        ? { bild: null, bildLoesung: null, diagram: f.gTyp, dd: Object.fromEntries(DIAGRAMME[f.gTyp].map((k) => [k, (f.gWerte[k] || '').trim()]).filter(([, v]) => v)) }
        : { bild: null, bildLoesung: null, diagram: null, dd: null };
  // Dynamik: JSON mit variablen, berechnet, bedingung
  let dynFelder = { variablen: null, berechnet: null, bedingung: null };
  let dynFehler = '';
  if (f.dyn.trim()) {
    try {
      const d = leseDynamik(JSON.parse(f.dyn), () => {});
      if (!d) throw new Error('variablen fehlen');
      dynFelder = { variablen: d.variablen, berechnet: d.berechnet || null, bedingung: d.bedingung || null };
    } catch (e) {
      dynFehler = e.message;
    }
  }
  const namen = new Set([...Object.keys(dynFelder.variablen || {}), ...Object.keys(dynFelder.berechnet || {})]);
  const ergPlatz = /^\{\{\s*[A-Za-z][A-Za-z0-9_]*\s*\}\}$/.test(f.ergWert.trim());
  const fremd = dynFehler
    ? []
    : [...new Set([f.q, f.a, f.erkl, f.kontext, f.falsch, f.gArt === 'svg' ? f.svg : '', ...Object.values(f.gWerte), f.ergWert].flatMap((t) => fremdePlatzhalter(t, namen)))];
  const dynOk = !dynFehler && !fremd.length;
  // Die Aufgabe so, wie sie nach dem Speichern aussähe, für die Vorschau
  const entwurf = {
    ...task,
    q: f.q,
    a: f.a,
    erkl: f.erkl,
    quelle: f.quelle,
    kontext: f.kontext,
    lf: f.lf,
    topic: f.topic,
    options: task.type === 'mc' ? [f.a, ...f.falsch.split('\n').map((x) => x.trim()).filter(Boolean)] : task.options,
    ergebnis:
      ergPlatz && namen.size
        ? { ...(task.ergebnis || {}), wert: f.ergWert.trim(), einheit: f.ergEinheit.trim() }
        : f.ergWert.trim() && Number.isFinite(parseZahl(f.ergWert))
          ? { ...(task.ergebnis || {}), wert: parseZahl(f.ergWert), einheit: f.ergEinheit.trim() }
          : task.calc
            ? undefined
            : task.ergebnis,
    ...(svgOk ? grafikFelder() : { bild: task.bild || null, bildLoesung: task.bildLoesung || null, diagram: task.diagram || null, dd: task.dd || null }),
    ...(dynOk ? dynFelder : { variablen: null, berechnet: null, bedingung: null }),
  };
  // Nur die Grafik geändert? Dann ist es keine Korrektur, der Lernstand bleibt.
  const INHALT = ['q', 'a', 'erkl', 'quelle', 'kontext', 'lf', 'topic', 'options', 'ergebnis', 'variablen', 'berechnet', 'bedingung'];
  const norm = (x) => (x === undefined || x === null || x === '' ? null : x);
  const inhaltlich = INHALT.some((k) => JSON.stringify(norm(entwurf[k])) !== JSON.stringify(norm(task[k])));

  function svgLaden(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) file.text().then((t) => setF((x) => ({ ...x, gArt: 'svg', svg: t.trim() })));
  }

  function save() {
    if (!svgOk)
      return a.run(async () => {
        throw new Error('Das SVG ist nicht sauber: keine Skripte, Links, eingebetteten Bilder oder Ereignisse.');
      });
    if (!dynOk)
      return a.run(async () => {
        throw new Error(dynFehler ? 'Dynamik: ' + dynFehler : `Platzhalter ohne Wert: ${fremd.map((n) => '{{' + n + '}}').join(', ')}`);
      });
    const aufgabe = { q: f.q.trim(), a: f.a.trim(), erkl: f.erkl.trim(), quelle: f.quelle.trim(), lf: f.lf, topic: f.topic, ...grafikFelder(), ...dynFelder };
    if (task.kontext || f.kontext.trim()) aufgabe.kontext = f.kontext.trim();
    if (task.type === 'mc') aufgabe.options = [aufgabe.a, ...f.falsch.split('\n').map((x) => x.trim()).filter(Boolean)];
    if (task.calc && ergPlatz && namen.size) aufgabe.ergebnis = { ...(task.ergebnis || {}), wert: f.ergWert.trim(), einheit: f.ergEinheit.trim() };
    else if (task.calc) {
      const wert = parseZahl(f.ergWert);
      if (f.ergWert.trim() && !Number.isFinite(wert)) return a.run(async () => {
        throw new Error('Ergebnis muss eine Zahl sein, z. B. 7,25');
      });
      aufgabe.ergebnis = f.ergWert.trim() ? { ...(task.ergebnis || {}), wert, einheit: f.ergEinheit.trim() } : null;
    }
    a.run(() => store.korrigiere(task.id, aufgabe, { notiz: notiz.trim(), zuruecksetzen: reset && inhaltlich }), 'Gespeichert.').then((r) => r !== undefined && onClose());
  }

  const toggle = () =>
    a.run(async () => {
      await api(task.verborgen ? 'POST' : 'DELETE', '/api/lernen/aufgaben/' + encodeURIComponent(task.id) + (task.verborgen ? '/wiederherstellen' : ''));
      await store.sync();
      onClose();
    });

  return (
    <Card className="edit">
      <h2>
        Aufgabe bearbeiten <code className="task-id">{task.id}</code>
      </h2>
      <div className="edit-grid">
        <div className="edit-form">
        <div className="row">
          <label>
            Lernfeld
            <select value={f.lf} onChange={(e) => setF({ ...f, lf: e.target.value, topic: fieldById[e.target.value].topics[0] })}>
              {FIELDS.map((x) => (
                <option key={x.id} value={x.id}>
                  {fieldLabel(x)} {x.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Thema
            <select value={f.topic} onChange={set('topic')}>
              {[...new Set([f.topic, ...(field ? field.topics : [])])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        {(task.kontext || f.kontext) && (
          <label>
            Ausgangslage (Szenario)
            <textarea rows={3} value={f.kontext} onChange={set('kontext')} />
          </label>
        )}
        <label>
          Frage
          <textarea rows={3} value={f.q} onChange={set('q')} />
        </label>
        <label>
          {task.type === 'open' ? 'Musterlösung' : 'Richtige Antwort'}
          <textarea rows={3} value={f.a} onChange={set('a')} />
        </label>
        {task.type === 'mc' && (
          <label>
            Falsche Antworten (eine pro Zeile, mindestens eine)
            <textarea rows={3} value={f.falsch} onChange={set('falsch')} />
          </label>
        )}
        {task.calc && (
          <div className="row">
            <label>
              Ergebnis für das Eingabefeld
              <input value={f.ergWert} onChange={set('ergWert')} placeholder="z. B. 7,25 (leer: aus der Lösung lesen)" inputMode="decimal" />
            </label>
            <label>
              Einheit
              <input value={f.ergEinheit} onChange={set('ergEinheit')} placeholder="z. B. A" />
            </label>
          </div>
        )}
        <fieldset className="grafik-edit">
          <legend>Grafik</legend>
          <div className="row">
            <select value={f.gArt} onChange={set('gArt')} aria-label="Art der Grafik">
              <option value="">keine Grafik</option>
              <option value="schaubild">eingebautes Schaubild</option>
              <option value="svg">eigenes SVG (auch animiert)</option>
            </select>
            {f.gArt === 'schaubild' && (
              <select value={f.gTyp} onChange={set('gTyp')} aria-label="Schaubild">
                {Object.keys(DIAGRAMME).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            )}
          </div>
          {f.gArt === 'schaubild' && (
            <div className="row werte">
              {DIAGRAMME[f.gTyp].map((k) => (
                <label key={k}>
                  {k}
                  <input value={f.gWerte[k] || ''} onChange={(e) => setF({ ...f, gWerte: { ...f.gWerte, [k]: e.target.value } })} placeholder="leer = nicht zeigen" />
                </label>
              ))}
            </div>
          )}
          {f.gArt === 'svg' && (
            <>
              <label>
                SVG-Code
                <textarea className="code" rows={6} value={f.svg} onChange={set('svg')} spellCheck={false} placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150">…</svg>'} />
              </label>
              <label className="file small">
                <Upload size={15} /> SVG-Datei laden
                <input type="file" accept=".svg,image/svg+xml" hidden onChange={svgLaden} />
              </label>
              {f.svg.trim() && !svgOk && <p className="error">Das SVG ist nicht sauber: keine Skripte, Links, eingebetteten Bilder oder Ereignisse.</p>}
              {svgOk && istAnimiert(f.svg) && <p className="muted">Animiert. In der Vorschau läuft die Animation.</p>}
              <label>
                Lösungsfassung (optional): erscheint nach dem Aufdecken statt der Grafik oben
                <textarea className="code" rows={3} value={f.svgLoesung} onChange={set('svgLoesung')} spellCheck={false} placeholder="leer = keine eigene Lösungsgrafik" />
              </label>
              {!loesungOk && <p className="error">Die Lösungsfassung ist kein sauberes SVG.</p>}
            </>
          )}
          <p className="muted">Nur Werte aus der Frage zeigen, nie das Ergebnis.</p>
        </fieldset>
        <fieldset className="grafik-edit">
          <legend>Wechselnde Werte (dynamische Aufgabe)</legend>
          <textarea
            className="code"
            rows={f.dyn ? 7 : 2}
            value={f.dyn}
            onChange={set('dyn')}
            spellCheck={false}
            placeholder={'{ "variablen": { "F": { "min": 100, "max": 800, "schritt": 50 } }, "berechnet": { "M": { "formel": "F * 2", "runden": 1 } } }'}
          />
          {dynFehler && <p className="error">{dynFehler}</p>}
          {!dynFehler && fremd.length > 0 && <p className="error">Platzhalter ohne Wert: {fremd.map((n) => '{{' + n + '}}').join(', ')}</p>}
          <p className="muted">
            In Frage, Antwort, Ergebnis und Grafik setzt {'{{F}}'} den Wert ein, im SVG für Längen {'{{F:zahl}}'}. Format: Aufgaben-Format, Abschnitt „Dynamische Aufgaben“.
          </p>
        </fieldset>
        <label>
          Erklärung
          <textarea rows={2} value={f.erkl} onChange={set('erkl')} />
        </label>
        <label>
          Quelle
          <input value={f.quelle} onChange={set('quelle')} />
        </label>
        <label>
          Notiz für den Hinweis an alle (optional)
          <input value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder="z. B. Grenzwert nach DGUV V 17 korrigiert" />
        </label>
        {inhaltlich ? (
          <label className="check">
            <input type="checkbox" checked={reset} onChange={(e) => setReset(e.target.checked)} />
            <span>Inhaltliche Korrektur: Lernstand bei allen auf 0 und Hinweis zeigen (aus bei reinen Tippfehlern)</span>
          </label>
        ) : (
          <p className="muted">Nur die Grafik ist geändert: alle sehen sie neu, der Lernstand bleibt.</p>
        )}
        <Status a={a} />
        <div className="row">
          <button className="primary" disabled={a.busy || !f.q.trim() || !f.a.trim()} onClick={save}>
            <Check size={16} /> Speichern
          </button>
          <button disabled={a.busy} onClick={toggle}>
            {task.verborgen ? <Eye size={16} /> : <EyeOff size={16} />} {task.verborgen ? 'Wieder zeigen' : 'Für alle verbergen'}
          </button>
          <button className="link" onClick={onClose}>
            Abbrechen
          </button>
        </div>
        </div>
        <Vorschau it={entwurf} />
      </div>
    </Card>
  );
}

// So sieht die Aufgabe beim Lernen aus: Frage mit Grafik, darunter die aufgedeckte Lösung.
export function Vorschau({ it: vorlage }) {
  const [env, setEnv] = useState(null);
  const dyn = istDynamisch(vorlage);
  let it = vorlage;
  if (dyn) {
    try {
      const passt = env && Object.keys(vorlage.variablen).every((k) => k in env);
      it = instanz(vorlage, passt ? { ...env, ...rechneNeu(vorlage, env) } : standardWerte(vorlage));
    } catch (e) {
      it = vorlage;
    }
  }
  const field = fieldById[it.lf];
  const erg = it.type === 'card' ? ergebnisAus(it) : null;
  return (
    <aside className="vorschau" aria-label="Vorschau">
      <p className="vorschau-titel">Vorschau</p>
      {dyn && it.werte && (
        <div className="row werte-zeile">
          <small className="muted">
            Werte: {Object.keys(vorlage.variablen).map((k) => `${k} = ${String(Math.round(it.werte[k] * 1000) / 1000).replace('.', ',')}`).join(' · ')}
          </small>
          <button type="button" className="small" onClick={() => setEnv(ziehe(vorlage))}>
            <Shuffle size={14} /> Neue Werte
          </button>
        </div>
      )}
      <div className="ctx">
        <span className="ctx-lf">{field ? `${fieldLabel(field)} · ${field.title}` : it.lf}</span>
        <span className="ctx-topic">Thema: {it.topic}</span>
      </div>
      {it.kontext && (
        <div className="kontext">
          <b>Ausgangslage</b>
          <p className="pre">{fz(it.kontext)}</p>
        </div>
      )}
      <h1 className="q">{it.q || '…'}</h1>
      <Grafik it={it} />
      {it.type === 'beschriften' && it.bild && it.felder && <Beschriften key={JSON.stringify(it.felder)} it={it} fertig loesungZeigen onPruefen={() => {}} />}
      {it.type === 'mc' && (
        <div className="mc">
          {(it.options || []).map((o, i) => (
            <button key={i} disabled className={o === it.a ? 'right' : 'dim'}>
              <span className="key">{i + 1}</span> {fz(o)}
            </button>
          ))}
        </div>
      )}
      {erg && (
        <div className="ergebnis">
          <label>
            Dein Ergebnis{erg.groesse ? ` für ${erg.groesse}` : ''}
            {erg.einheit ? ` in ${erg.einheit}` : ''}
          </label>
          <p className="muted">
            Richtig ist {zeigeErgebnis(erg)} (±{Math.round((erg.toleranz ?? 0.02) * 100)} %)
          </p>
        </div>
      )}
      <div className="solution">
        <b>{it.type === 'open' ? 'Musterlösung' : 'Lösung'}</b>
        <p className="pre">{it.a || '…'}</p>
        {it.bildLoesung && <Grafik it={it} loesung />}
        {it.erkl && <p className="pre muted">{fz(it.erkl)}</p>}
        {it.quelle && <p className="src">Quelle: {it.quelle}</p>}
      </div>
    </aside>
  );
}

// Meldungen „Stimmt nicht“. Admins sehen alle, wer Aufgaben hochgeladen hat, die zu den eigenen.
// Ein Korrekturvorschlag lässt sich mit einem Klick übernehmen: Lernstand bei allen auf 0 und Hinweis.
function Meldungen({ store, onEdit, admin, immer }) {
  const [list, setList] = useState(null);
  const a = useAsync();
  const load = () => api('GET', '/api/lernen/meldungen').then(setList, () => setList([]));
  useEffect(() => {
    load();
  }, []);
  const offen = (list || []).filter((m) => !m.erledigt).reverse();
  if (!admin && !immer && !offen.length) return null;
  const erledigt = (m) => api('PUT', '/api/lernen/meldungen/' + m.id, { erledigt: true });
  const uebernehmen = (m, t) =>
    a.run(async () => {
      const v = m.vorschlag;
      const patch = {};
      for (const f of ['q', 'a', 'erkl', 'quelle']) if (v[f]) patch[f] = v[f];
      if (t.type === 'mc') patch.options = v.options && v.options.length > 1 ? v.options : [patch.a || t.a, ...t.options.filter((o) => o !== t.a)];
      await store.korrigiere(t.id, patch, { notiz: `Vorschlag von ${m.von}` + (m.text && m.text !== 'Korrekturvorschlag' ? `: ${m.text}` : ''), zuruecksetzen: true });
      await erledigt(m);
      await load();
    }, 'Vorschlag übernommen. Alle fangen bei dieser Aufgabe wieder bei 0 an und sehen einen Hinweis.');
  return (
    <Card>
      <h2>{admin ? 'Meldungen und Vorschläge' : 'Meldungen zu deinen Aufgaben'}</h2>
      {list === null && <Loader2 className="spin" size={18} />}
      {list && !offen.length && <p className="muted">Keine offenen Meldungen.</p>}
      <ul className="admin-list meldungen">
        {offen.map((m) => {
          const t = (store.tasks || []).find((x) => x.id === m.aufgabe);
          const v = m.vorschlag;
          const darf = t && store.darfAendern(t);
          return (
            <li key={m.id}>
              <span className="grow">
                <code className="task-id">{m.aufgabe}</code> <b>{t ? mitStandard(t).q : m.q || 'Aufgabe gibt es nicht mehr'}</b>
                <br />
                {m.text && m.text !== 'Korrekturvorschlag' && <span className="pre">{m.text}</span>}
                {v && (
                  <span className="vorschlag">
                    <b>Vorschlag:</b>
                    {[
                      ['Frage', 'q'],
                      ['Antwort', 'a'],
                      ['Erklärung', 'erkl'],
                      ['Quelle', 'quelle'],
                    ]
                      .filter(([, f]) => v[f] && (!t || v[f] !== t[f]))
                      .map(([name, f]) => (
                        <span key={f} className="diff">
                          <small className="muted">{name}</small>
                          {t && t[f] && <del>{t[f]}</del>}
                          <ins>{v[f]}</ins>
                        </span>
                      ))}
                  </span>
                )}
                <small className="muted">
                  {m.von}, {new Date(m.zeit).toLocaleString('de-DE')}
                  {t && m.version && t.version !== m.version && ' · Die Aufgabe wurde seit der Meldung schon geändert.'}
                </small>
              </span>
              <span className="stack-btn">
                {darf && v && (
                  <button className="small primary" disabled={a.busy} onClick={() => uebernehmen(m, t)}>
                    <GitPullRequestArrow size={15} /> Vorschlag übernehmen
                  </button>
                )}
                {darf && (
                  <button className="small" onClick={() => onEdit(t)}>
                    <Pencil size={15} /> Selbst bearbeiten
                  </button>
                )}
                <button className="small" disabled={a.busy} onClick={() => a.run(() => erledigt(m)).then(load)}>
                  <Check size={15} /> {v ? 'Ablehnen' : 'Erledigt'}
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <Status a={a} />
    </Card>
  );
}

function Konten({ store }) {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [rolle, setRolle] = useState('lernen');
  const a = useAsync();
  const load = () => api('GET', '/api/lernen/konten').then(setList, () => {});
  useEffect(() => {
    load();
  }, []);
  return (
    <Card>
      <h2>Benutzer verwalten</h2>
      <p className="muted">Nur du als Admin legst Konten an. Gib Name und Passwort persönlich weiter; die Person kann das Passwort danach selbst ändern.</p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          a.run(() => api('POST', '/api/lernen/konten', { name: name.trim(), passwort: pw, rolle }), `Konto „${name.trim()}“ angelegt.`).then((r) => {
            if (r !== undefined) {
              setName('');
              setPw('');
              load();
            }
          });
        }}
      >
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="off" />
        <input placeholder="Start-Passwort (mind. 8 Zeichen)" minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="new-password" />
        <select value={rolle} onChange={(e) => setRolle(e.target.value)}>
          <option value="lernen">Lernkonto</option>
          <option value="admin">Admin</option>
        </select>
        <button className="primary" disabled={a.busy}>
          <UserPlus size={16} /> Anlegen
        </button>
      </form>
      <Status a={a} />
      <ul className="admin-list">
        {list.map((k) => (
          <li key={k.id}>
            <span className="grow">
              <b>{k.name}</b> <small className="muted">{k.rolle === 'admin' ? 'Admin' : 'Lernkonto'}</small>
            </span>
            <PwReset k={k} a={a} />
            {k.id !== store.konto.id && (
              <button
                className="small"
                onClick={() => a.run(() => api('PUT', '/api/lernen/konten/' + k.id, { rolle: k.rolle === 'admin' ? 'lernen' : 'admin' }), 'Rolle geändert.').then(load)}
              >
                {k.rolle === 'admin' ? 'Zu Lernkonto' : 'Zu Admin'}
              </button>
            )}
            {k.id !== store.konto.id && <DeleteButton k={k} a={a} load={load} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}

// Neues Passwort für ein Konto setzen (meldet die Person auf allen Geräten ab).
function PwReset({ k, a }) {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState('');
  if (!open)
    return (
      <button className="small" onClick={() => setOpen(true)}>
        <KeyRound size={15} /> Passwort
      </button>
    );
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault();
        a.run(() => api('PUT', '/api/lernen/konten/' + k.id, { passwort: pw }), `Neues Passwort für ${k.name} gesetzt.`).then(() => setOpen(false));
      }}
    >
      <input placeholder="neues Passwort" minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="new-password" />
      <button className="small primary">Setzen</button>
      <button type="button" className="link" onClick={() => setOpen(false)}>
        Abbrechen
      </button>
    </form>
  );
}

function DeleteButton({ k, a, load }) {
  const [sure, setSure] = useState(false);
  if (!sure)
    return (
      <button className="small" onClick={() => setSure(true)}>
        <Trash2 size={15} /> Löschen
      </button>
    );
  return (
    <span className="row">
      <small>Konto und Lernstand von {k.name} löschen?</small>
      <button className="small danger" onClick={() => a.run(() => api('DELETE', '/api/lernen/konten/' + k.id), `${k.name} gelöscht.`).then(load)}>
        Ja, löschen
      </button>
      <button className="link" onClick={() => setSure(false)}>
        Nein
      </button>
    </span>
  );
}

// Den eingebauten Grundbestand einmal auf den Server bringen. Vorhandene Aufgaben bleiben unverändert.
function Grundbestand({ store }) {
  const a = useAsync();
  const onServer = new Set((store.tasks || []).map((t) => t.id));
  const missing = BASIS_ITEMS.filter((t) => !onServer.has(t.id));
  return (
    <Card>
      <h2>
        <Database size={18} /> Grundbestand
      </h2>
      <p className="muted">
        {BASIS_ITEMS.length} Aufgaben sind in die App eingebaut, {missing.length ? `${missing.length} davon fehlen noch auf dem Server` : 'alle liegen auf dem Server'}. Danach korrigierst du sie hier zentral.
      </p>
      <button
        className="primary"
        disabled={a.busy || !missing.length}
        onClick={() =>
          a.run(
            () => store.importieren(missing.map((t) => ({ ...t, autor: 'Grundbestand', agent: 'Claude' }))),
            (r) => `${r.neu} Aufgaben eingespielt${r.fehlerhaft.length ? `, ${r.fehlerhaft.length} fehlerhaft` : ''}.`,
          )
        }
      >
        <Upload size={16} /> Grundbestand einspielen
      </button>
      <Status a={a} />
    </Card>
  );
}

// Neue App-Version für die Web-App unter /lernen hochladen.
function MoodleVerwaltung({ ctx }) {
  return (
    <Card>
      <h2>Moodle-Links</h2>
      <MoodleUpload ctx={ctx} />
    </Card>
  );
}

function NachschlagVerwaltung({ store }) {
  const a = useAsync();
  const n = useInhalt(store, 'nachschlagewerk');
  return (
    <Card>
      <h2>Lexikon ergänzen</h2>
      <p className="muted">
        Eigene Einträge als JSON: {'{ "eintraege": [{ "id", "titel", "fach", "stichworte": [...], "text", "tabelle": { "kopf": [...], "zeilen": [[...]] }, "quelle" }] }'}. Gleiche id ersetzt einen
        eingebauten Eintrag, {'"aus": true'} blendet ihn aus. Eine neue Datei ersetzt die alte.
      </p>
      <p>{n && n.eintraege ? `Gespeichert: ${n.eintraege.length} Einträge.` : 'Noch keine eigenen Einträge.'}</p>
      <input
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const f = e.target.files[0];
          e.target.value = '';
          if (f) a.run(async () => speichereInhalt('nachschlagewerk', pruefeNachschlag(JSON.parse(await f.text()))), () => 'Lexikon gespeichert.');
        }}
      />
      <Status a={a} />
    </Card>
  );
}

function WebApp() {
  const a = useAsync();
  return (
    <Card>
      <h2>Web-App auf dem Server</h2>
      <p className="muted">Lade die gebaute Datei pruefungsplaner.html hoch. Danach ist genau diese Version unter /lernen erreichbar, am Handy auch als Symbol auf dem Startbildschirm.</p>
      <input
        type="file"
        accept=".html,text/html"
        onChange={(e) => {
          const f = e.target.files[0];
          e.target.value = '';
          if (f) a.run(async () => api('PUT', '/api/lernen/app', { html: await f.text() }), (r) => `Hochgeladen (${Math.round(r.bytes / 1024)} KB).`);
        }}
      />
      <Status a={a} />
    </Card>
  );
}

const TEIL_HINWEIS =
  'Dieser Server ist älter als Planer-Server 0.8.0, deshalb ist das eine Teil-Sicherung: Konten ohne Passwörter, alle Aufgaben, Meldungen, Moodle-Links, Lexikon und nur dein eigener Lernstand. Neue Konten bekommen beim Einspielen ein Start-Passwort. Ihren Lernstand und ihre Sterne nehmen alle selbst mit: unter Profil → Konto → Lernstand mitnehmen.';

// Jede Person: eigenen Lernstand und eigene Sterne zum eigenen Konto auf einem anderen Server bringen.
function LernstandMitnehmen() {
  const a = useAsync();
  const [ziel, setZiel] = useState({ url: '', name: '', passwort: '' });
  return (
    <Card>
      <h2>
        <ArrowRightLeft size={18} /> Lernstand mitnehmen
      </h2>
      <p className="muted">
        Zieht der Prüfungsplaner auf einen anderen Server um, bringst du hier deinen Lernstand und deine Sterne zu deinem Konto dort. Was du dort schon geübt hast, bleibt; je Aufgabe gilt der zuletzt geübte
        Stand.
      </p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          a.run(() => lernstandMitnehmen((p) => api('GET', p), { ...ziel, eigeneUrl: serverUrl() }), (r) => `Übertragen nach ${r.ziel}: ${r.eintraege} Einträge, ${r.sterne} Sterne.`).then((r) => {
            if (r) setZiel({ ...ziel, passwort: '' });
          });
        }}
      >
        <input placeholder="Adresse des neuen Servers" value={ziel.url} onChange={(e) => setZiel({ ...ziel, url: e.target.value })} required autoComplete="off" />
        <input placeholder="Dein Name dort" value={ziel.name} onChange={(e) => setZiel({ ...ziel, name: e.target.value })} required autoComplete="off" />
        <input type="password" placeholder="Dein Passwort dort" value={ziel.passwort} onChange={(e) => setZiel({ ...ziel, passwort: e.target.value })} required autoComplete="off" />
        <button className="primary" disabled={a.busy}>
          {a.busy ? <Loader2 size={16} className="spin" /> : <Upload size={16} />} Mitnehmen
        </button>
      </form>
      <Status a={a} />
    </Card>
  );
}

// Daten von einem Server auf einen anderen bringen, als Datei oder direkt. Nur für Admins.
// Vor dem Einspielen ordnet der Admin jedes Konto der Sicherung zu: einem Konto auf dem Ziel, neu oder auslassen.
function Umzug({ store }) {
  const raus = useAsync();
  const lauf = useAsync();
  const [ziel, setZiel] = useState({ url: '', name: '', passwort: '' });
  const [check, setCheck] = useState(null); // { sicherung, ziel, z, konten, hier, bericht, zuordnung, inhalte }
  const [fertig, setFertig] = useState(null);
  const holen = () => sicherungHolen((p, o) => api('GET', p, undefined, o));

  function herunterladen() {
    raus.run(async () => {
      const s = await holen();
      const url = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }));
      const el = document.createElement('a');
      el.href = url;
      el.download = dateiname();
      document.body.appendChild(el);
      el.click();
      el.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      return { z: zusammenfassung(s), teilweise: s.teilweise };
    }, (r) => `Heruntergeladen: ${zusammenfassungText(r.z)}.${r.teilweise ? ' ' + TEIL_HINWEIS : ''}`);
  }

  async function starten(sicherung, zielServer) {
    const z = zusammenfassung(sicherung);
    const c = await pruefen(zielServer, sicherung);
    setFertig(null);
    setCheck({ sicherung, ziel: zielServer, z, konten: c.konten, hier: c.hier, bericht: c.bericht, zuordnung: startZuordnung(c.konten), startPw: {}, inhalte: false });
  }

  function zumAnderenServer(e) {
    e.preventDefault();
    lauf.run(async () => {
      const zs = await zielAnmelden({ ...ziel, eigeneUrl: serverUrl() });
      try {
        await starten(await holen(), zs);
      } catch (err) {
        zs.abmelden();
        throw err;
      }
      setZiel({ ...ziel, passwort: '' });
    });
  }

  function dateiWaehlen(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    lauf.run(async () => {
      let s;
      try {
        s = JSON.parse(await f.text());
      } catch (err) {
        throw new Error('Die Datei ist kein JSON.');
      }
      await starten(s, { base: serverUrl(), tok: token(), fremd: false });
    });
  }

  function abbrechen() {
    if (check && check.ziel.abmelden) check.ziel.abmelden();
    setCheck(null);
  }

  function zusammenfuehren() {
    lauf
      .run(() => einspielen(check.ziel, check.sicherung, zuordnungSenden(check.sicherung, check.zuordnung, check.startPw), check.inhalte))
      .then((r) => {
        if (!r) return;
        if (check.ziel.abmelden) check.ziel.abmelden();
        setFertig({ ...r, ziel: check.ziel.fremd ? check.ziel.base : '' });
        setCheck(null);
      });
  }

  const pruef = check && zuordnungCheck(check.konten, check.hier, check.zuordnung);
  // Konten ohne Passwort (Teil-Sicherung von einem älteren Server) brauchen zum Neuanlegen ein Start-Passwort
  const brauchtPw = (k) => check.zuordnung[k.id] === 'neu' && ohnePasswort(check.sicherung, k.id);
  if (check) for (const k of check.konten) if (brauchtPw(k) && (check.startPw[k.id] || '').length < 8) pruef.fehler.push(`Start-Passwort für „${k.name}“ fehlt (mindestens 8 Zeichen).`);
  const b = check && check.bericht;

  return (
    <Card>
      <h2>
        <ArrowRightLeft size={18} /> Daten übertragen
      </h2>
      <p className="muted">
        Konten mit ihren Passwörtern, Aufgaben, Lernstände, Sterne, Meldungen, Moodle-Links und Lexikon von einem Server auf einen anderen. Vor dem Einspielen ordnest du jedes Konto zu, der Server
        legt vorher eine Kopie seines Stands an. Die Datei enthält die Passwort-Hashes aller Konten, gib sie nicht weiter.
      </p>
      <p>
        <button disabled={raus.busy} onClick={herunterladen}>
          {raus.busy ? <Loader2 size={16} className="spin" /> : <Download size={16} />} Sicherung herunterladen
        </button>
      </p>
      <Status a={raus} />

      {!check && (
        <>
          <h3>Direkt an einen anderen Server senden</h3>
          <p className="muted">Mit einem Admin-Konto des Zielservers anmelden. Danach siehst du erst den Check, eingespielt wird noch nichts.</p>
          <form className="row" onSubmit={zumAnderenServer}>
            <input placeholder="Adresse, z. B. planer.example.de" value={ziel.url} onChange={(e) => setZiel({ ...ziel, url: e.target.value })} required autoComplete="off" />
            <input placeholder="Admin-Name dort" value={ziel.name} onChange={(e) => setZiel({ ...ziel, name: e.target.value })} required autoComplete="off" />
            <input type="password" placeholder="Passwort dort" value={ziel.passwort} onChange={(e) => setZiel({ ...ziel, passwort: e.target.value })} required autoComplete="off" />
            <button className="primary" disabled={lauf.busy}>
              {lauf.busy ? <Loader2 size={16} className="spin" /> : <ArrowRightLeft size={16} />} Weiter zum Check
            </button>
          </form>

          <h3>Sicherung hier einspielen</h3>
          <p className="muted">Eine heruntergeladene Sicherung von einem anderen Server mit diesem zusammenführen.</p>
          <input type="file" accept=".json,application/json" onChange={dateiWaehlen} disabled={lauf.busy} />
        </>
      )}

      {check && (
        <div className="umzug-check">
          <h3>Check vor dem Zusammenführen</h3>
          <p>
            <b>Sicherung:</b> {zusammenfassungText(check.z)}.
            <br />
            <b>Ziel:</b> {check.ziel.fremd ? check.ziel.base : 'dieser Server'} mit {check.hier.length} Konten.
          </p>
          {check.sicherung.teilweise && <p className="muted">{TEIL_HINWEIS}</p>}
          <p className="muted">Gleiche Namen sind schon zugeordnet. Prüfe jede Zeile: zu einem vorhandenen Konto (Lernstand wird zusammengeführt, Passwort dort bleibt), neu anlegen (altes Passwort gilt) oder nicht übernehmen.</p>
          <ul className="admin-list">
            {check.konten.map((k) => (
              <li key={k.id}>
                <span className="grow">
                  <b>{k.name}</b> <small className="muted">{k.rolle === 'admin' ? 'Admin' : 'Lernkonto'}{k.lernstand ? ', mit Lernstand' : ''}</small>
                </span>
                <select value={check.zuordnung[k.id]} onChange={(e) => setCheck({ ...check, zuordnung: { ...check.zuordnung, [k.id]: e.target.value } })}>
                  <option value="neu">Neu anlegen</option>
                  <option value="aus">Nicht übernehmen</option>
                  <optgroup label="Zusammenführen mit">
                    {check.hier.map((h) => (
                      <option key={h.id} value={h.id}>
                        Mit {h.name}
                        {h.rolle === 'admin' ? ' (Admin)' : ''} zusammenführen
                      </option>
                    ))}
                  </optgroup>
                </select>
                {brauchtPw(k) && (
                  <input
                    placeholder="Start-Passwort (mind. 8 Zeichen)"
                    minLength={8}
                    value={check.startPw[k.id] || ''}
                    onChange={(e) => setCheck({ ...check, startPw: { ...check.startPw, [k.id]: e.target.value } })}
                    autoComplete="new-password"
                  />
                )}
              </li>
            ))}
          </ul>
          <p>
            {pruef.zusammen} zusammenführen, {pruef.neu} neu, {pruef.aus} nicht übernehmen. Aufgaben: {b.aufgaben.neu} neu, {b.aufgaben.aktualisiert} mit neuerer Fassung, {b.aufgaben.vorhanden} schon da
            {b.fehlerhaft.length ? `, ${b.fehlerhaft.length} fehlerhaft (werden übersprungen)` : ''}. {b.meldungen} neue Meldungen.
          </p>
          {pruef.fehler.map((f) => (
            <p key={f} className="error">
              {f}
            </p>
          ))}
          {pruef.doppelt.map((f) => (
            <p key={f} className="muted">
              Hinweis: {f}
            </p>
          ))}
          <label className="check">
            <input type="checkbox" checked={check.inhalte} onChange={(e) => setCheck({ ...check, inhalte: e.target.checked })} />
            <span>Moodle-Links und Lexikon aus der Sicherung übernehmen (ersetzt die auf dem Ziel; ohne Haken nur, wenn dort noch keine sind)</span>
          </label>
          <p className="row">
            <button className="primary" disabled={lauf.busy || pruef.fehler.length > 0} onClick={zusammenfuehren}>
              {lauf.busy ? <Loader2 size={16} className="spin" /> : <Upload size={16} />} Zusammenführen
            </button>
            <button className="link" disabled={lauf.busy} onClick={abbrechen}>
              Abbrechen
            </button>
          </p>
        </div>
      )}
      <Status a={lauf} />

      {fertig && (
        <>
          <p className="okmsg">
            Fertig{fertig.ziel ? ` auf ${fertig.ziel}` : ''}: {fertig.konten.zusammengefuehrt} Konten zusammengeführt, {fertig.konten.neu} neu, {fertig.aufgaben.neu + fertig.aufgaben.aktualisiert} Aufgaben
            übernommen, {fertig.lernstaende} Lernstände{fertig.inhalte.length ? `, ${fertig.inhalte.join(' und ')}` : ''}. Der alte Stand liegt dort in {fertig.alterStand}.
          </p>
          {!fertig.ziel && (
            <p>
              <button
                className="primary"
                onClick={() => {
                  store.clearCache();
                  location.reload();
                }}
              >
                App neu laden
              </button>
            </p>
          )}
        </>
      )}
    </Card>
  );
}
