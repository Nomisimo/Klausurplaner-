import React, { useState, useEffect } from 'react';
import { LogOut, UserPlus, Trash2, KeyRound, Upload, Database, Check, Pencil, EyeOff, Eye, Loader2 } from 'lucide-react';
import { api, logout } from '../server-api.js';
import { BASIS_ITEMS } from '../data/basis.js';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { Card } from './ui.jsx';
import { VersionCard } from './Update.jsx';

// Konto und Verwaltung (nur im Server-Modus).
export function Konto({ ctx }) {
  const { store } = ctx;
  const admin = store.konto && store.konto.rolle === 'admin';
  const [edit, setEdit] = useState(null);
  return (
    <div className="stack-v">
      <h1>Konto</h1>
      <Eigenes store={store} />
      {edit && <Editor store={store} task={edit} onClose={() => setEdit(null)} />}
      <AufgabenVerwaltung store={store} onEdit={setEdit} admin={admin} />
      {admin && <Meldungen store={store} onEdit={setEdit} />}
      {admin && <Konten store={store} />}
      {admin && <Grundbestand store={store} />}
      {admin && <WebApp />}
      <VersionCard />
    </div>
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

function Eigenes({ store }) {
  const [alt, setAlt] = useState('');
  const [neu, setNeu] = useState('');
  const a = useAsync();
  return (
    <Card>
      <h2>{store.konto.name}</h2>
      <p className="muted">
        {store.konto.rolle === 'admin' ? 'Admin' : 'Lernkonto'}. Dein Lernstand liegt auf dem Server, alle deine Geräte sehen denselben Stand.
      </p>
      <form
        className="row"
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
        <button disabled={a.busy}>
          <KeyRound size={16} /> Passwort ändern
        </button>
      </form>
      <Status a={a} />
      <p>
        <button
          onClick={async () => {
            await logout();
            store.clearCache();
            location.reload();
          }}
        >
          <LogOut size={16} /> Abmelden
        </button>
      </p>
    </Card>
  );
}

function AufgabenVerwaltung({ store, onEdit, admin }) {
  const [q, setQ] = useState('');
  const [nurVerborgen, setNurVerborgen] = useState(false);
  const mine = (store.tasks || []).filter((t) => store.darfAendern(t));
  const s = q.trim().toLowerCase();
  const hits = mine
    .filter((t) => !!t.verborgen === nurVerborgen)
    .filter((t) => !s || [t.q, t.a, t.topic, t.autor, t.agent, t.id].some((x) => String(x || '').toLowerCase().includes(s)))
    .slice(0, s || nurVerborgen ? 40 : 0);
  return (
    <Card>
      <h2>{admin ? 'Aufgaben bearbeiten' : 'Meine hochgeladenen Aufgaben'}</h2>
      <p className="muted">
        {admin ? `${mine.length} Aufgaben auf dem Server.` : `${mine.length} Aufgaben von dir.`} Neue Aufgaben kommen über Material → Aufgaben-Datei importieren.
      </p>
      <div className="row">
        <input id="task-search" placeholder="Suchen: Frage, Thema, Autor, Agent …" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="check">
          <input type="checkbox" checked={nurVerborgen} onChange={(e) => setNurVerborgen(e.target.checked)} />
          <span>verborgene zeigen</span>
        </label>
      </div>
      {!s && !nurVerborgen && mine.length > 0 && <p className="muted">Gib einen Suchbegriff ein, um Aufgaben zu finden.</p>}
      <ul className="admin-list">
        {hits.map((t) => (
          <li key={t.id}>
            <span className="grow">
              <b>{t.q.length > 110 ? t.q.slice(0, 110) + ' …' : t.q}</b>
              <br />
              <small className="muted">
                {fieldById[t.lf] ? fieldLabel(fieldById[t.lf]) : t.lf} · {t.topic} · {t.autor || 'ohne Autor'}
                {t.agent ? ` (${t.agent})` : ''} · Version {t.version}
                {t.bewertungen ? ` · ★ ${String(t.sterne).replace('.', ',')} (${t.bewertungen})` : ''}
              </small>
            </span>
            <button className="small" onClick={() => onEdit(t)}>
              <Pencil size={15} /> Bearbeiten
            </button>
          </li>
        ))}
      </ul>
    </Card>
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
  });
  const [notiz, setNotiz] = useState('');
  const [reset, setReset] = useState(true);
  const a = useAsync();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const field = fieldById[f.lf];
  useEffect(() => {
    scrollTo(0, 0);
  }, [task.id]);

  function save() {
    const aufgabe = { q: f.q.trim(), a: f.a.trim(), erkl: f.erkl.trim(), quelle: f.quelle.trim(), lf: f.lf, topic: f.topic };
    if (task.kontext || f.kontext.trim()) aufgabe.kontext = f.kontext.trim();
    if (task.type === 'mc') aufgabe.options = [aufgabe.a, ...f.falsch.split('\n').map((x) => x.trim()).filter(Boolean)];
    a.run(() => store.korrigiere(task.id, aufgabe, { notiz: notiz.trim(), zuruecksetzen: reset }), 'Gespeichert.').then((r) => r !== undefined && onClose());
  }

  const toggle = () =>
    a.run(async () => {
      await api(task.verborgen ? 'POST' : 'DELETE', '/api/lernen/aufgaben/' + encodeURIComponent(task.id) + (task.verborgen ? '/wiederherstellen' : ''));
      await store.sync();
      onClose();
    });

  return (
    <Card className="edit">
      <h2>Aufgabe bearbeiten</h2>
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
        <label className="check">
          <input type="checkbox" checked={reset} onChange={(e) => setReset(e.target.checked)} />
          <span>Inhaltliche Korrektur: Lernstand bei allen auf 0 und Hinweis zeigen (aus bei reinen Tippfehlern)</span>
        </label>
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
    </Card>
  );
}

function Meldungen({ store, onEdit }) {
  const [list, setList] = useState(null);
  const a = useAsync();
  const load = () => api('GET', '/api/lernen/meldungen').then(setList, () => setList([]));
  useEffect(() => {
    load();
  }, []);
  const offen = (list || []).filter((m) => !m.erledigt).reverse();
  return (
    <Card>
      <h2>Meldungen „Stimmt nicht“</h2>
      {list === null && <Loader2 className="spin" size={18} />}
      {list && !offen.length && <p className="muted">Keine offenen Meldungen.</p>}
      <ul className="admin-list">
        {offen.map((m) => {
          const t = (store.tasks || []).find((x) => x.id === m.aufgabe);
          return (
            <li key={m.id}>
              <span className="grow">
                <b>{m.q || m.aufgabe}</b>
                <br />
                <span className="pre">{m.text}</span>
                <br />
                <small className="muted">
                  {m.von}, {new Date(m.zeit).toLocaleString('de-DE')}
                </small>
              </span>
              {t && (
                <button className="small" onClick={() => onEdit(t)}>
                  <Pencil size={15} /> Aufgabe
                </button>
              )}
              <button className="small" onClick={() => a.run(() => api('PUT', '/api/lernen/meldungen/' + m.id, { erledigt: true })).then(load)}>
                <Check size={15} /> Erledigt
              </button>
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
      <h2>Konten</h2>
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
