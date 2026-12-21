import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Loader2, Pencil, RotateCcw, X } from 'lucide-react';
import { api } from '../server-api.js';
import { mitStandard } from '../dynamisch.js';
import { useInhalt } from '../inhalte.js';
import { wertGleich, istInhaltlich, leer } from '../unterschied.js';
import { Card, useAsync, Status, Eingereicht } from './ui.jsx';
import { Vorschau } from './Vorschau.jsx';
import { Unterschiede, VerlaufKopf, VerlaufListe, zeitText } from './Verlauf.jsx';
import { LexikonEditor, lexikonStand } from './LexikonEditor.jsx';

// Meldungen-Pool: Hinweise von allen und jede eingereichte Änderung an Aufgaben, Lexikon und Moodle-Links.
// Nichts davon gilt, bevor ein Admin es freigibt.

const ART = { meldung: 'Hinweis', aufgabe: 'Aufgabe geändert', neu: 'Neue Aufgabe', verbergen: 'Aufgabe verbergen', zeigen: 'Aufgabe wieder zeigen', import: 'Aufgaben-Datei', lexikon: 'Lexikon', inhalt: 'Datei für alle' };
const GRUPPE = { meldung: 'hinweise', aufgabe: 'aufgaben', neu: 'aufgaben', verbergen: 'aufgaben', zeigen: 'aufgaben', import: 'dateien', lexikon: 'lexikon', inhalt: 'dateien' };
const FILTER = [['', 'Alle'], ['hinweise', 'Hinweise'], ['aufgaben', 'Aufgaben'], ['lexikon', 'Lexikon'], ['dateien', 'Dateien']];
const STATUS = { offen: 'offen', frei: 'freigegeben', abgelehnt: 'abgelehnt', erledigt: 'erledigt' };
const artVon = (m) => m.art || 'meldung';
const statusVon = (m) => m.status || (m.erledigt ? 'erledigt' : 'offen');

// Meldungen von vor dem Pool haben nur einen Vorschlag { q, a, options, erkl, quelle }
export function aenderungVon(m, t) {
  if (m.aenderung) return m.aenderung;
  if (!m.vorschlag || !t) return null;
  const v = { ...m.vorschlag };
  if (t.type === 'mc' && v.a && !v.options) v.options = [v.a, ...t.options.filter((o) => o !== t.a)];
  if (t.type !== 'mc') delete v.options;
  const out = Object.fromEntries(Object.entries(v).filter(([f, w]) => !wertGleich(w, t[f])));
  return Object.keys(out).length ? out : null;
}
export const ueberholt = (m, t) => (m.basis ? Object.entries(m.basis).some(([f, w]) => !wertGleich(w, t[f])) : m.version !== undefined && m.version !== t.version);
const felderVon = (aenderung, t) => Object.fromEntries(Object.entries(aenderung).map(([f, neu]) => [f, { alt: leer(t[f]), neu }]));

export function Pool({ ctx, onEdit }) {
  const { store } = ctx;
  const [list, setList] = useState(null);
  const [fehler, setFehler] = useState('');
  const [filter, setFilter] = useState('');
  const [fertig, setFertig] = useState(false);
  const [lex, setLex] = useState(null); // Lexikon-Eintrag aus dem Pool im Editor
  const load = () => api('GET', '/api/lernen/meldungen').then((l) => (setList(l), setFehler('')), (e) => setFehler(e.message));
  useEffect(() => {
    load();
  }, [store.offen, store.version]);
  const server = useInhalt(store, 'nachschlagewerk');
  const lexikon = useMemo(() => lexikonStand(server && server.eintraege), [server]);
  const offen = (list || []).filter((m) => !m.erledigt).reverse();
  const zu = (list || []).filter((m) => m.erledigt).sort((a, b) => String((b.entschieden || b).zeit).localeCompare(String((a.entschieden || a).zeit)));
  const passt = (m) => !filter || GRUPPE[artVon(m)] === filter;
  const zahl = (g) => offen.filter((m) => !g || GRUPPE[artVon(m)] === g).length;
  if (lex) {
    const x = lexikon.get(lex.eintrag);
    return (
      <LexikonEditor
        ctx={ctx}
        eintrag={x ? x.eintrag : null}
        meldung={lex}
        onClose={(ok) => {
          setLex(null);
          setFertig(ok === true);
          load();
        }}
      />
    );
  }
  return (
    <>
      {fertig && <Eingereicht ctx={ctx} />}
      <Card>
        <h2>Meldungen und Freigaben</h2>
        <p className="muted">Hinweise von allen und jede Änderung an Aufgaben, Lexikon und Moodle-Links. Erst mit der Freigabe gilt eine Änderung für alle.</p>
        <div className="ab-chips" role="radiogroup" aria-label="Art">
          {FILTER.map(([id, name]) => (
            <button key={id} role="radio" aria-checked={filter === id} className={'chip' + (filter === id ? ' an' : '')} onClick={() => setFilter(id)}>
              {name} <small>{zahl(id)}</small>
            </button>
          ))}
        </div>
        {fehler && <p className="error">{fehler}</p>}
        {!list && !fehler && <Loader2 className="spin" size={18} />}
        {list && !offen.filter(passt).length && <p className="muted">Nichts offen.</p>}
      </Card>
      {offen.filter(passt).map((m) => (
        <PoolEintrag key={m.id} m={m} store={store} lexikon={lexikon} onEdit={onEdit} onLexikon={setLex} load={load} />
      ))}
      {zu.length > 0 && (
        <Card>
          <details>
            <summary>Abgeschlossen ({zu.length})</summary>
            <Abgeschlossen liste={zu.filter(passt).slice(0, 50)} load={load} store={store} />
          </details>
        </Card>
      )}
    </>
  );
}

function PoolEintrag({ m, store, lexikon, onEdit, onLexikon, load }) {
  const art = artVon(m);
  const t = m.aufgabe ? (store.tasks || []).find((x) => x.id === m.aufgabe) : null;
  const aenderung = ['meldung', 'aufgabe'].includes(art) ? t && aenderungVon(m, t) : null;
  const alsPaket = art === 'import' || art === 'inhalt';
  const lexJetzt = art === 'lexikon' ? lexikon.get(m.eintrag) : null;
  const konflikt = aenderung ? ueberholt(m, t) : art === 'lexikon' ? !wertGleich((lexJetzt && lexJetzt.server) || null, m.basis) : false;
  const inhaltlich = !!aenderung && istInhaltlich(aenderung);
  const [reset, setReset] = useState(m.zuruecksetzen !== false);
  const [ablehnen, setAblehnen] = useState(false);
  const [grund, setGrund] = useState('');
  const [paket, setPaket] = useState(null);
  const [wahl, setWahl] = useState(null); // gewählte Aufgaben eines Pakets
  const a = useAsync();
  const neuLaden = () => load();

  const oeffnePaket = () =>
    !paket &&
    a.run(async () => {
      const p = await api('GET', '/api/lernen/meldungen/' + m.id);
      setPaket(p);
      if (p.aufgaben) setWahl(new Set(p.aufgaben.filter((x) => !x.konflikt && x.art !== 'gleich').map((x) => x.id)));
    });
  const paketKonflikt = art === 'inhalt' && a.err.startsWith('Der Inhalt wurde seit');
  const freigeben = () =>
    a
      .run(() =>
        store.freigeben(m.id, {
          ...(konflikt || paketKonflikt ? { trotzdem: true } : {}),
          ...(inhaltlich ? { zuruecksetzen: reset } : {}),
          ...(wahl ? { auswahl: [...wahl] } : {}),
        }),
      )
      .then((r) => r && neuLaden());
  const kannFrei = art === 'neu' || art === 'lexikon' || alsPaket || !!aenderung || ((art === 'verbergen' || art === 'zeigen') && !!t);
  const bearbeiten = art === 'neu' ? () => onEdit(null, m) : art === 'lexikon' ? (m.lexikon.aus || m.lexikon.loeschen ? null : () => onLexikon(m)) : ['meldung', 'aufgabe'].includes(art) && t ? () => onEdit(t, { ...m, aenderung: aenderung || undefined }) : null;
  const nurHinweis = art === 'meldung' && !aenderung;

  return (
    <Card className="pool-eintrag">
      <div className="kopf-zeile">
        <span className={'pool-art ' + GRUPPE[art]}>{ART[art]}</span>
        <small className="muted">
          {m.von}
          {m.bearbeitet ? `, überarbeitet von ${m.bearbeitet}` : ''} · {zeitText(m.zeit)}
        </small>
      </div>
      <p className="pool-titel">
        {(m.aufgabe || m.eintrag) && <code className="task-id">{m.aufgabe || m.eintrag}</code>} <b>{t ? mitStandard(t).q : m.q || 'Aufgabe gibt es nicht mehr'}</b>
      </p>
      {m.text && m.text !== 'Korrekturvorschlag' && <p className="melde-zitat pre">{m.text}</p>}
      {m.notiz && <p className="pre notiz">Notiz: {m.notiz}</p>}
      {m.aufgabe && !t && art !== 'neu' && <p className="error">Diese Aufgabe gibt es auf dem Server nicht.</p>}

      {konflikt && (
        <p className="konflikt">
          <AlertTriangle size={16} /> Der Inhalt wurde seit dem Einreichen geändert. Verglichen wird mit dem jetzigen Stand.
        </p>
      )}
      {aenderung && <Unterschiede felder={felderVon(aenderung, t)} />}
      {art === 'neu' && <Vorschau it={m.neu} />}
      {art === 'lexikon' && <LexikonDiff m={m} jetzt={lexJetzt} />}
      {art === 'import' && (
        <p>
          {[m.zahlen.neu && `${m.zahlen.neu} neu`, m.zahlen.aktualisiert && `${m.zahlen.aktualisiert} inhaltlich geändert (Lernstand beginnt neu)`, m.zahlen.grafik && `${m.zahlen.grafik} nur Grafik, Quelle oder Verweise geändert (Lernstand bleibt)`].filter(Boolean).join(', ')}
        </p>
      )}
      {alsPaket && (
        <details onToggle={(e) => e.currentTarget.open && oeffnePaket()}>
          <summary>Ansehen{art === 'import' ? ' und auswählen' : ''}</summary>
          {!paket && a.busy && <Loader2 className="spin" size={18} />}
          {paket && paket.aufgaben && <PaketListe liste={paket.aufgaben} wahl={wahl} setWahl={setWahl} />}
          {paket && art === 'inhalt' && <InhaltDiff p={paket} />}
        </details>
      )}

      {inhaltlich && (
        <label className="check">
          <input type="checkbox" checked={reset} onChange={(e) => setReset(e.target.checked)} />
          <span>Lernstand bei allen auf 0 und Hinweis zeigen (aus bei reinen Tippfehlern)</span>
        </label>
      )}
      <Status a={a} />
      {ablehnen ? (
        <div className="row">
          <input className="grow" value={grund} onChange={(e) => setGrund(e.target.value)} placeholder={`Grund für ${m.von} (optional)`} aria-label="Grund" />
          <button className="danger small" disabled={a.busy} onClick={() => a.run(() => store.ablehnen(m.id, grund.trim())).then((r) => r && neuLaden())}>
            {nurHinweis ? 'Schließen' : 'Ablehnen'}
          </button>
          <button className="link small" onClick={() => setAblehnen(false)}>
            Abbrechen
          </button>
        </div>
      ) : (
        <div className="row">
          {kannFrei && (
            <button className="small primary" disabled={a.busy || (wahl && !wahl.size)} onClick={freigeben}>
              <Check size={15} /> {konflikt || paketKonflikt ? 'Trotzdem freigeben' : wahl ? `${wahl.size} freigeben` : 'Freigeben'}
            </button>
          )}
          {bearbeiten && (
            <button className="small" disabled={a.busy} onClick={bearbeiten}>
              <Pencil size={15} /> Bearbeiten
            </button>
          )}
          <button className="small" disabled={a.busy} onClick={() => setAblehnen(true)}>
            {nurHinweis ? <Check size={15} /> : <X size={15} />} {nurHinweis ? 'Erledigt' : 'Ablehnen'}
          </button>
        </div>
      )}
      {wahl && <small className="muted">Nicht gewählte Aufgaben werden verworfen.</small>}
    </Card>
  );
}

const LEX_FELDER = ['titel', 'fach', 'themen', 'stichworte', 'text', 'tabelle', 'grafik', 'bildtext', 'siehe', 'quelle'];
function LexikonDiff({ m, jetzt }) {
  const l = m.lexikon;
  if (l.loeschen) return <p>{jetzt && jetzt.eingebaut ? 'Zurück zur eingebauten Fassung.' : 'Eintrag löschen.'}</p>;
  if (l.aus) return <p>Eintrag für alle ausblenden.</p>;
  const alt = jetzt ? jetzt.eintrag : {};
  return <Unterschiede felder={Object.fromEntries(LEX_FELDER.map((f) => [f, { alt: leer(alt[f]), neu: leer(l[f]) }]))} />;
}

function InhaltDiff({ p }) {
  if (p.name === 'moodle') return <Unterschiede felder={{ moodle: { alt: p.bisher, neu: p.inhalt } }} />;
  const alt = new Map(((p.bisher && p.bisher.eintraege) || []).map((e) => [e.id, e]));
  const neu = new Map((p.inhalt.eintraege || []).map((e) => [e.id, e]));
  const zeilen = [...new Set([...alt.keys(), ...neu.keys()])].filter((id) => !wertGleich(alt.get(id), neu.get(id)));
  if (!zeilen.length) return <p className="muted">Kein Unterschied zum jetzigen Stand.</p>;
  return zeilen.map((id) => (
    <details key={id}>
      <summary>
        {(neu.get(id) || alt.get(id)).titel || id} <small className="muted">{!alt.has(id) ? 'neu' : !neu.has(id) ? 'fällt weg' : 'geändert'}</small>
      </summary>
      <Unterschiede felder={Object.fromEntries([...LEX_FELDER, 'aus'].map((f) => [f, { alt: leer((alt.get(id) || {})[f]), neu: leer((neu.get(id) || {})[f]) }]))} />
    </details>
  ));
}

const PAKET_ART = { neu: 'neu', aendern: 'inhaltlich geändert', grafik: 'Lernstand bleibt', gleich: 'schon so auf dem Server' };
const SEITE = 30;
function PaketListe({ liste, wahl, setWahl }) {
  const [mehr, setMehr] = useState(1);
  const [such, setSuch] = useState('');
  const moeglich = liste.filter((x) => x.art !== 'gleich');
  const s = such.trim().toLowerCase();
  const hits = s ? moeglich.filter((x) => [x.id, x.q, x.neu && x.neu.q].some((w) => String(w || '').toLowerCase().includes(s))) : moeglich;
  const setze = (ids, an) => {
    const n = new Set(wahl);
    ids.forEach((id) => (an ? n.add(id) : n.delete(id)));
    setWahl(n);
  };
  const konflikte = moeglich.filter((x) => x.konflikt).length;
  return (
    <>
      {konflikte > 0 && (
        <p className="konflikt">
          <AlertTriangle size={16} /> {konflikte} {konflikte === 1 ? 'Aufgabe wurde' : 'Aufgaben wurden'} seit dem Hochladen geändert und sind deshalb nicht angehakt.
        </p>
      )}
      <div className="row">
        <input type="search" className="grow" placeholder="Suchen: ID oder Frage" value={such} onChange={(e) => setSuch(e.target.value)} />
        <button className="small" onClick={() => setze(hits.map((x) => x.id), true)}>
          Alle
        </button>
        <button className="small" onClick={() => setze(hits.map((x) => x.id), false)}>
          Keine
        </button>
      </div>
      <ul className="paket-liste">
        {hits.slice(0, mehr * SEITE).map((x) => (
          <li key={x.id}>
            <input type="checkbox" checked={wahl.has(x.id)} onChange={(e) => setze([x.id], e.target.checked)} aria-label={`${x.id} freigeben`} />
            <details>
              <summary>
                {x.neu ? x.neu.q : x.q}{' '}
                <small className="muted">
                  {x.id} · {PAKET_ART[x.art]}
                  {x.konflikt ? ' · seitdem geändert' : ''}
                </small>
              </summary>
              {x.neu ? <Vorschau it={x.neu} /> : <Unterschiede felder={Object.fromEntries(Object.entries(x.aenderung).map(([f, neu]) => [f, { alt: x.basis[f], neu }]))} />}
            </details>
          </li>
        ))}
      </ul>
      {hits.length > mehr * SEITE && (
        <button className="small" onClick={() => setMehr(mehr + 1)}>
          Weitere {Math.min(SEITE, hits.length - mehr * SEITE)} von {hits.length} zeigen
        </button>
      )}
    </>
  );
}

function Abgeschlossen({ liste, load, store }) {
  const a = useAsync();
  return (
    <>
      <Status a={a} />
      <ul className="admin-list meldungen">
        {liste.map((m) => (
          <li key={m.id}>
            <span className="grow">
              <b>
                {ART[artVon(m)]}, {STATUS[statusVon(m)]}
              </b>{' '}
              {m.q}
              <br />
              <small className="muted">
                von {m.von}, {zeitText(m.zeit)}
                {m.entschieden ? ` · ${m.entschieden.von}, ${zeitText(m.entschieden.zeit)}` : ''}
              </small>
              {m.entschieden && m.entschieden.grund && <p className="pre notiz">{m.entschieden.grund}</p>}
            </span>
            {statusVon(m) !== 'frei' && !['import', 'inhalt'].includes(artVon(m)) && (
              <button className="small" disabled={a.busy} onClick={() => a.run(() => store.einreichen('PUT', 'meldungen/' + m.id, { erledigt: false })).then(load)}>
                <RotateCcw size={15} /> Wieder öffnen
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

// Profil → Konto → Meine Meldungen: was aus den eigenen Hinweisen wurde
export function MeineMeldungen({ store }) {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api('GET', '/api/lernen/meldungen').then(setList, (e) => setErr(e.message));
  }, []);
  // Admins bekommen vom Server alle, hier zählen nur die eigenen Hinweise
  const meine = (list || []).filter((m) => artVon(m) === 'meldung' || store.konto.rolle !== 'admin').filter((m) => (m.vonId ? m.vonId === store.konto.id : m.von === store.konto.name)).reverse();
  return (
    <Card>
      <h2>Meine Meldungen</h2>
      <p className="muted">Fehler meldest du beim Lernen direkt an der Aufgabe. Admins prüfen den Hinweis und geben die Korrektur frei.</p>
      {err && <p className="error">{err}</p>}
      {!list && !err && <Loader2 className="spin" size={18} />}
      {list && !meine.length && <p className="muted">Noch nichts gemeldet.</p>}
      <ul className="admin-list meldungen">
        {meine.map((m) => (
          <li key={m.id}>
            <span className="grow">
              <b>{m.q || m.aufgabe}</b>
              {m.text && m.text !== 'Korrekturvorschlag' && <p className="pre notiz">{m.text}</p>}
              <small className="muted">{zeitText(m.zeit)}</small>
              {m.entschieden && m.entschieden.grund && <p className="pre notiz">Antwort: {m.entschieden.grund}</p>}
            </span>
            <span className={'pool-status ' + statusVon(m)}>{statusVon(m) === 'frei' ? 'übernommen' : STATUS[statusVon(m)]}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// Server-Einstellungen → Verlauf: die letzten Änderungen über alle Inhalte
export function VerlaufSeite() {
  const [liste, setListe] = useState(null);
  const [err, setErr] = useState('');
  const [auf, setAuf] = useState(null);
  const [such, setSuch] = useState('');
  useEffect(() => {
    api('GET', '/api/lernen/verlauf?limit=500').then(setListe, (e) => setErr(e.message));
  }, []);
  const s = such.trim().toLowerCase();
  const hits = (liste || []).filter((z) => !s || [z.ziel, z.titel, z.von, z.freigabe, z.notiz].some((x) => String(x || '').toLowerCase().includes(s))).slice(0, 200);
  return (
    <Card>
      <h2>Verlauf</h2>
      <p className="muted">Die letzten freigegebenen Änderungen. Im Editor lädst du unter Verlauf einen alten Stand zurück.</p>
      <input type="search" placeholder="Suchen: ID, Titel, Person, Notiz" value={such} onChange={(e) => setSuch(e.target.value)} />
      {err && <p className="error">{err}</p>}
      {!liste && !err && <Loader2 className="spin" size={18} />}
      {liste && !hits.length && <p className="muted">{s ? 'Nichts gefunden.' : 'Noch keine Änderungen.'}</p>}
      <ul className="verlauf-liste">
        {hits.map((z) => (
          <li key={z.id}>
            <p className="pool-titel">
              <code className="task-id">{z.ziel.split(':').slice(1).join(':') || z.ziel}</code> <b>{z.titel}</b>
            </p>
            <VerlaufKopf z={z} />
            <div>
              <button className="link small" aria-expanded={auf === z.id} onClick={() => setAuf(auf === z.id ? null : z.id)}>
                {auf === z.id ? 'Schließen' : 'Ganzen Verlauf dieses Inhalts zeigen'}
              </button>
            </div>
            {auf === z.id && <VerlaufListe ziel={z.ziel} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}
