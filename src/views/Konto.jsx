import React, { useState, useEffect, useRef } from 'react';
import { Download, LogOut, UserPlus, Trash2, KeyRound, Upload, Database, Check, Pencil, Loader2, Flag, ChevronLeft, ChevronRight, ArrowRightLeft, Plus } from 'lucide-react';
import { Grafik, istAnimiert, schaubildVon } from './Grafik.jsx';
import { api, logout, serverUrl, token } from '../server-api.js';
import { ausschalten as mitteilungenAus } from '../mitteilungen.js';
import { zusammenfassung, zusammenfassungText, dateiname, zielAnmelden, pruefen, einspielen, startZuordnung, zuordnungCheck, sicherungHolen, ohnePasswort, zuordnungSenden, lernstandMitnehmen } from '../sicherung.js';
import { fuerBeruf } from '../beruf.js';
import { BASIS_ITEMS } from '../data/basis.js';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { Card, useAsync, Status, Eingereicht } from './ui.jsx';
import { mitStandard, istDynamisch } from '../dynamisch.js';
import { SERVER_ALT } from '../store.js';
import { rolleText } from '../nutzung.js';
import { KursLinks } from './Moodle.jsx';
import { AufgabenEditor } from './AufgabenEditor.jsx';
import { Pool, MeineMeldungen, VerlaufSeite } from './Pool.jsx';
import { LexikonVerwaltung } from './LexikonEditor.jsx';
import { ImportCard } from './Aufgaben.jsx';
import { WebAppKarte } from './WebAppUpdate.jsx';
import { STERNE_FILTER, passtSterne, nachSternen, feedbackExport } from '../feedback.js';
import { Icon } from '../components/Icon.jsx';

// Konto und Verwaltung (nur im Server-Modus). Jeder Teil ist eine eigene Unterseite im Profil
// (siehe Profil.jsx), damit nichts mehr lang gescrollt werden muss.
export const istAdmin = (store) => !!(store.konto && store.konto.rolle === 'admin');
export const istSuper = (store) => istAdmin(store) && !!store.konto.super;
// Sicherungen und eigene App-Fassungen: Ältere Server kennen keine Super-Admins, dort dürfen es alle Admins
export const darfSichern = (store) => istAdmin(store) && (istSuper(store) || !store.superAdmin);

// Aufgaben bearbeiten: Der Editor ersetzt die Liste, solange er offen ist. Suche, Filter und Position bleiben.
// onEdit(task | null, meldung?): null legt eine neue Aufgabe an, meldung überarbeitet einen Eintrag im Pool.
function MitEditor({ ctx, children }) {
  const [edit, setEdit] = useState(null);
  const [fertig, setFertig] = useState(false);
  const pos = useRef(0);
  const oeffne = (task, meldung) => {
    pos.current = scrollY;
    setFertig(false);
    setEdit({ task, meldung });
  };
  const zu = (gespeichert) => {
    setEdit(null);
    setFertig(gespeichert === true);
    requestAnimationFrame(() => scrollTo(0, gespeichert === true ? 0 : pos.current));
  };
  return (
    <>
      {edit && <AufgabenEditor key={(edit.task ? edit.task.id : 'neu') + (edit.meldung ? edit.meldung.id : '')} ctx={ctx} {...edit} onClose={zu} />}
      {fertig && <Eingereicht ctx={ctx} />}
      <div className="stack-v" hidden={!!edit}>
        {children(oeffne, fertig)}
      </div>
    </>
  );
}

// Freigabe, Verlauf und Editoren brauchen den passenden Server
const MitFreigabe = ({ ctx, children }) =>
  ctx.store.freigabe ? (
    children
  ) : (
    <Card className="warn">
      <p>{SERVER_ALT}</p>
    </Card>
  );

export const KontoMeldungen = ({ ctx }) => <MeineMeldungen store={ctx.store} />;
export const AufgabenAnsehen = ({ ctx }) => <Katalog ctx={ctx} store={ctx.store} />;
export const VerwaltungMeldungen = ({ ctx }) => (
  <MitFreigabe ctx={ctx}>
    <MitEditor ctx={ctx}>{(onEdit) => <Pool ctx={ctx} onEdit={onEdit} />}</MitEditor>
  </MitFreigabe>
);
export const VerwaltungVerlauf = ({ ctx }) => (
  <MitFreigabe ctx={ctx}>
    <VerlaufSeite ctx={ctx} />
  </MitFreigabe>
);
export const VerwaltungAufgaben = ({ ctx }) => (
  <MitFreigabe ctx={ctx}>
    <MitEditor ctx={ctx}>{(onEdit) => <Katalog ctx={ctx} store={ctx.store} onEdit={onEdit} admin />}</MitEditor>
  </MitFreigabe>
);
export const VerwaltungGrafiken = ({ ctx }) => (
  <MitFreigabe ctx={ctx}>
    <MitEditor ctx={ctx}>{(onEdit) => <GrafikKatalog store={ctx.store} onEdit={onEdit} />}</MitEditor>
  </MitFreigabe>
);
export const VerwaltungImport = ({ ctx }) => (
  <MitFreigabe ctx={ctx}>
    <ImportCard ctx={ctx} />
  </MitFreigabe>
);
export const VerwaltungLexikon = ({ ctx }) => (
  <MitFreigabe ctx={ctx}>
    <LexikonVerwaltung ctx={ctx} />
  </MitFreigabe>
);
export const KontoPasswort = ({ ctx }) => <Passwort store={ctx.store} />;
export const KontoMitnehmen = () => <LernstandMitnehmen />;
export const VerwaltungKonten = ({ ctx }) => <Konten store={ctx.store} />;
export const VerwaltungGrundbestand = ({ ctx }) => <Grundbestand store={ctx.store} />;
export const VerwaltungMoodle = ({ ctx }) => <MoodleVerwaltung ctx={ctx} />;
export const VerwaltungWebApp = ({ ctx }) => <WebAppKarte hochladen={darfSichern(ctx.store)} />;
export const VerwaltungUmzug = ({ ctx }) => <Umzug store={ctx.store} />;

// Kopf der Konto-Seite: wer angemeldet ist, und Abmelden.
export function KontoKopf({ store }) {
  return (
    <Card className="konto-kopf">
      <div className="grow">
        <h2>{store.konto.name}</h2>
        <p className="muted">
          {rolleText(store.konto)}
        </p>
        {store.superAdmin && <p className="muted">Super-Admins sehen Lernstatistik und Geräte aller Konten, aber keine einzelnen Antworten.</p>}
      </div>
      <button
        onClick={async () => {
          // Erst dieses Gerät bei den Mitteilungen abmelden (Server und Browser), dann das Token löschen
          const geraet = await mitteilungenAus().catch(() => '');
          await logout(geraet ? { geraet } : undefined);
          await store.clearCache();
          location.reload();
        }}
      >
        <LogOut size={16} /> Abmelden
      </button>
    </Card>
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
  if (t.type === 'verbinden') return 'Verbinden';
  if (t.kontext) return 'Szenario';
  if (t.bild || t.diagram) return 'Grafik';
  if (t.calc) return 'Rechnung';
  return t.type === 'mc' ? 'Auswahl' : t.type === 'open' ? 'Offen' : 'Karte';
}

// Aufgabenkatalog: alle Aufgaben auf dem Server mit fester ID. Admins bearbeiten, alle anderen melden Fehler.
function Katalog({ ctx, store, onEdit, admin }) {
  const [q, setQ] = useState('');
  const [lf, setLf] = useState('');
  const [typ, setTyp] = useState('');
  const [nurVerborgen, setNurVerborgen] = useState(false);
  const [seite, setSeite] = useState(0);
  const [melde, setMelde] = useState(null);
  const [sterne, setSterne] = useState('');
  const [meldungen, setMeldungen] = useState([]);
  const [exportMsg, setExportMsg] = useState('');
  useEffect(() => {
    if (admin) api('GET', '/api/lernen/meldungen').then((l) => setMeldungen(Array.isArray(l) ? l : []), () => {});
  }, [store.offen]);
  const meldungenJe = new Map();
  const wartet = new Set(); // Aufgaben mit einer Änderung, die noch auf die Freigabe wartet
  for (const m of meldungen) {
    if (m.erledigt || !m.aufgabe) continue;
    if (m.art && m.art !== 'meldung') wartet.add(m.aufgabe);
    else meldungenJe.set(m.aufgabe, (meldungenJe.get(m.aufgabe) || 0) + 1);
  }
  const alle = fuerBeruf(store.tasks || []);
  const s = q.trim().toLowerCase();
  const hits = alle
    .filter((t) => !!t.verborgen === nurVerborgen)
    .filter((t) => !lf || t.lf === lf)
    .filter((t) => !typ || typName(t) === typ)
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
      <div className="kopf-zeile">
        <h2>{admin ? 'Aufgaben' : 'Alle Aufgaben'}</h2>
        {admin && (
          <button className="primary small" onClick={() => onEdit(null)}>
            <Plus size={16} /> Neue Aufgabe
          </button>
        )}
      </div>
      <p className="muted">
        {alle.length} Aufgaben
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
          {['Auswahl', 'Karte', 'Offen', 'Rechnung', 'Szenario', 'Grafik', 'Beschriften', 'Verbinden'].map((x) => (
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
        {admin && (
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
                {t.bewertungen ? <> · <Icon name="stern" label="Sterne" /> {String(t.sterne).replace('.', ',')} ({t.bewertungen})</> : null}
                {wartet.has(t.id) && <b className="wartet"> · wartet auf Freigabe</b>}
                {meldungenJe.get(t.id) ? ` · ${meldungenJe.get(t.id)} ${meldungenJe.get(t.id) === 1 ? 'Meldung' : 'Meldungen'} offen` : ''}
              </small>
              {melde === t.id && <MeldeForm store={store} task={t} onClose={() => setMelde(null)} />}
            </span>
            {admin ? (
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
      <p className="muted">{mitGrafik.length} Aufgaben mit Grafik</p>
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
          <button className="primary small" disabled={a.busy || (!text.trim() && !vorschlag)} onClick={() => a.run(() => store.melden(task, text.trim() || 'Korrekturvorschlag', vorschlag), 'Danke, die Meldung ist bei den Admins. Was daraus wird, siehst du unter Profil → Konto → Meine Meldungen.')}>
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

// Super-Admin ist ein Zusatz zur Rolle Admin. super schickt die App nur mit, wenn man selbst Super-Admin ist.
const ROLLEN = { lernen: { rolle: 'lernen' }, admin: { rolle: 'admin' }, super: { rolle: 'admin', super: true } };
const rolleVon = (k) => (k.rolle !== 'admin' ? 'lernen' : k.super ? 'super' : 'admin');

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
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          a.run(() => api('POST', '/api/lernen/konten', { name: name.trim(), passwort: pw, ...ROLLEN[rolle] }), `Konto „${name.trim()}“ angelegt.`).then((r) => {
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
          {istSuper(store) && <option value="super">Super-Admin</option>}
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
              <b>{k.name}</b> <small className="muted">{rolleText(k)}</small>
            </span>
            <label className="check" title="Bereich „Moodle“ unter Lernen und Links zu den Kursen">
              <input
                type="checkbox"
                checked={k.rolle === 'admin' || !!k.moodle}
                disabled={a.busy || k.rolle === 'admin' || !store.freigabe}
                onChange={(e) => {
                  const an = e.target.checked;
                  a.run(() => api('PUT', '/api/lernen/konten/' + k.id, { moodle: an }), `Moodle für ${k.name} ${an ? 'freigeschaltet' : 'abgeschaltet'}.`).then(load);
                }}
              />
              <span>Moodle</span>
            </label>
            {(!k.super || istSuper(store)) && <PwReset k={k} a={a} />}
            {k.id !== store.konto.id && istSuper(store) && (
              <select
                aria-label={`Rolle von ${k.name}`}
                value={rolleVon(k)}
                disabled={a.busy}
                onChange={(e) => {
                  const neu = e.target.value;
                  a.run(() => api('PUT', '/api/lernen/konten/' + k.id, { ...ROLLEN[neu], ...(neu === 'admin' ? { super: false } : {}) }), 'Rolle geändert.').then(load);
                }}
              >
                <option value="lernen">Lernkonto</option>
                <option value="admin">Admin</option>
                <option value="super">Super-Admin</option>
              </select>
            )}
            {k.id !== store.konto.id && !istSuper(store) && !k.super && (
              <button
                className="small"
                onClick={() => a.run(() => api('PUT', '/api/lernen/konten/' + k.id, { rolle: k.rolle === 'admin' ? 'lernen' : 'admin' }), 'Rolle geändert.').then(load)}
              >
                {k.rolle === 'admin' ? 'Zu Lernkonto' : 'Zu Admin'}
              </button>
            )}
            {k.id !== store.konto.id && (!k.super || istSuper(store)) && <DeleteButton k={k} a={a} load={load} />}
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
        {missing.length ? `${missing.length} von ${BASIS_ITEMS.length} eingebauten Aufgaben fehlen noch auf dem Server` : `Alle ${BASIS_ITEMS.length} eingebauten Aufgaben liegen auf dem Server`}
      </p>
      <button
        className="primary"
        disabled={a.busy || !missing.length}
        onClick={() =>
          a.run(
            () => store.importieren(missing.map((t) => ({ ...t, autor: 'Grundbestand', agent: 'Claude' }))),
            (r) => `${r.neu} Aufgaben liegen als Paket in den Meldungen und warten auf die Freigabe${r.fehlerhaft.length ? `, ${r.fehlerhaft.length} fehlerhaft` : ''}.`,
          )
        }
      >
        <Upload size={16} /> Grundbestand einreichen
      </button>
      <Status a={a} />
    </Card>
  );
}

function MoodleVerwaltung({ ctx }) {
  return (
    <>
      <Card>
        <h2>Moodle-Katalog</h2>
        <div className="actions">
          <button className="small" onClick={() => ctx.go('moodle')}>
            Katalog ansehen
          </button>
          <button className="small" onClick={() => ctx.go('verwaltung/konten')}>
            Benutzer freischalten
          </button>
        </div>
      </Card>
      <KursLinks ctx={ctx} />
    </>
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
        Bringt Lernstand und Sterne zu deinem Konto auf einem anderen Server. Was du dort schon geübt hast, bleibt; je Aufgabe gilt der zuletzt geübte Stand.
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
                onClick={async () => {
                  await store.clearCache();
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
