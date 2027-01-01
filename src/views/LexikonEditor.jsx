import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, Undo2, Upload } from 'lucide-react';
import { NACHSCHLAGEWERK } from '../data/nachschlagewerk.js';
import { lexikonFaecher, fachById } from '../data/faecher.js';
import { FIELDS } from '../data/curriculum.js';
import { safeSvg, slug } from '../importformat.js';
import { useInhalt, speichereInhalt, pruefeNachschlag, ergaenzeNachschlag, holeInhalt } from '../inhalte.js';
import { leseQuellen, schreibeQuellen, linkOk } from '../quellen.js';
import { FELD_NAMEN, wertGleich, standDavor } from '../unterschied.js';
import { Eintrag, useNachschlagewerk } from './Nachschlagen.jsx';
import { Card, useAsync, Status, Eingereicht } from './ui.jsx';
import { VerlaufListe } from './Verlauf.jsx';
import { Reiter, QuellenFeld, MehrfachWahl, SvgFeld, EditorFuss } from './Eingaben.jsx';
import { useZurueck } from '../zurueck.js';

const themenListe = () => [...new Set(FIELDS.flatMap((f) => f.topics))].sort((a, b) => a.localeCompare(b, 'de')).map((t) => [t, t]);
const EINGEBAUT = new Map(NACHSCHLAGEWERK.map((e) => [e.id, e]));
const LEER = { id: '', titel: '', fach: '', themen: [], stichworte: [], text: '', quelle: '' };

// Eingebaute Einträge der App und Fassungen vom Server nebeneinander, auch ausgeblendete
export function lexikonStand(server) {
  const m = new Map([...EINGEBAUT].map(([id, e]) => [id, { id, eingebaut: e, eintrag: e, stand: 'eingebaut' }]));
  for (const e of server || []) {
    const x = EINGEBAUT.get(e.id) || null;
    m.set(e.id, { id: e.id, eingebaut: x, server: e, eintrag: e.aus ? x || e : e, stand: e.aus ? 'aus' : x ? 'geaendert' : 'eigen' });
  }
  return m;
}
const STAND = { eingebaut: 'Eingebaut', geaendert: 'Bearbeitet', eigen: 'Eigener Eintrag', aus: 'Ausgeblendet' };

// Tabelle als Text: je Zeile eine Tabellenzeile, Spalten mit | getrennt, erste Zeile ist der Kopf
export const tabelleAlsText = (t) => (t ? [t.kopf, ...t.zeilen].map((z) => z.join(' | ')).join('\n') : '');
export function textAlsTabelle(s) {
  const zeilen = String(s || '').split('\n').filter((z) => z.trim()).map((z) => z.split('|').map((x) => x.trim()));
  if (!zeilen.length) return null;
  const n = zeilen[0].length;
  return { kopf: zeilen[0], zeilen: zeilen.slice(1).map((z) => Array.from({ length: n }, (_, i) => (i === n - 1 ? z.slice(i).join(' | ') : z[i]) || '')) };
}

const formAus = (e) => ({
  id: e.id || '',
  titel: e.titel || '',
  fach: e.fach || '',
  themen: [...(e.themen || [])],
  stichworte: (e.stichworte || []).join(', '),
  text: e.text || '',
  tabelle: tabelleAlsText(e.tabelle),
  grafik: e.grafik || '',
  bildtext: e.bildtext || '',
  siehe: [...(e.siehe || [])],
  quellen: leseQuellen(e.quelle),
});
function eintragAus(f) {
  const out = { id: f.id, titel: f.titel.trim(), fach: f.fach, themen: f.themen, stichworte: [...new Set(f.stichworte.split(/[,\n]/).map((x) => x.trim()).filter(Boolean))], text: f.text.trim(), quelle: schreibeQuellen(f.quellen) };
  const t = textAlsTabelle(f.tabelle);
  if (t) out.tabelle = t;
  const g = f.grafik.trim() && safeSvg(f.grafik.trim());
  if (g) out.grafik = g;
  if (g && f.bildtext.trim()) out.bildtext = f.bildtext.trim();
  if (f.siehe.length) out.siehe = f.siehe;
  return out;
}

// eintrag: jetzige Fassung oder null (neu). meldung: offener Eintrag im Pool, der hier überarbeitet wird.
export function LexikonEditor({ ctx, eintrag, meldung, onClose }) {
  useZurueck(() => confirm('Schließen? Ungespeicherte Änderungen gehen verloren.') && onClose(), { ebene: 1 });
  const { store } = ctx;
  const neu = !eintrag;
  const server = useInhalt(store, 'nachschlagewerk');
  const alle = useNachschlagewerk(store);
  const stand = useMemo(() => lexikonStand(server && server.eintraege), [server]);
  const vorhanden = eintrag ? stand.get(eintrag.id) : null;
  const basis = useMemo(() => formAus(eintrag || LEER), [eintrag]);
  const vorschlag = meldung && meldung.lexikon && !meldung.lexikon.aus && !meldung.lexikon.loeschen ? meldung.lexikon : null;
  const [f, setF] = useState(() => (vorschlag ? formAus(vorschlag) : basis));
  const [teil, setTeil] = useState('inhalt');
  const [notiz, setNotiz] = useState((meldung && meldung.notiz) || '');
  const [zeigVorschau, setZeigVorschau] = useState(false);
  const a = useAsync();
  useEffect(() => void scrollTo(0, 0), []);
  const set = (k) => (e) => setF({ ...f, [k]: e && e.target ? e.target.value : e });

  const id = neu ? (vorschlag ? vorschlag.id : slug(f.titel).slice(0, 60)) : eintrag.id;
  const entwurf = eintragAus({ ...f, id });
  const vorher = eintragAus({ ...basis, id });
  const felder = [...new Set([...Object.keys(entwurf), ...Object.keys(vorher)])].filter((k) => k !== 'id' && !wertGleich(entwurf[k], vorher[k]));
  const fehler = [
    !entwurf.titel && 'Der Titel fehlt.',
    !entwurf.text && !entwurf.tabelle && !entwurf.grafik && 'Es braucht Text, eine Tabelle oder eine Grafik.',
    f.grafik.trim() && !entwurf.grafik && 'Das SVG ist nicht sauber: keine Skripte, Links, eingebetteten Bilder oder Ereignisse.',
    neu && entwurf.titel && stand.has(id) && `Den Eintrag „${stand.get(id).eintrag.titel}“ gibt es schon. Bearbeite ihn oder nimm einen anderen Titel.`,
    ...f.quellen.filter((q) => !linkOk(q.url)).map((q) => `Der Link „${q.url}“ muss mit https:// oder http:// beginnen.`),
  ].filter(Boolean);
  const schicke = (e) => a.run(async () => (await store.lexikonAendern(e, { notiz: notiz.trim(), meldung: meldung ? meldung.id : undefined }), true)).then((ok) => ok && onClose(true));
  const siehe = useMemo(() => alle.filter((e) => e.id !== id).map((e) => [e.id, e.titel]), [alle, id]);
  const aktion = (e) => ({ type: 'button', disabled: a.busy || felder.length > 0, title: felder.length ? 'Erst die Änderung abschicken oder verwerfen' : '', onClick: () => schicke({ id, titel: eintrag.titel, ...e }) });

  return (
    <Card className="edit">
      <div className="kopf-zeile">
        <h2>
          {neu ? 'Neuer Lexikon-Eintrag' : 'Lexikon-Eintrag bearbeiten'} {id && id !== 'x' && <code className="task-id">{id}</code>}
        </h2>
        <button type="button" className="small nur-schmal" onClick={() => setZeigVorschau(!zeigVorschau)}>
          <Eye size={15} /> {zeigVorschau ? 'Bearbeiten' : 'Vorschau'}
        </button>
      </div>
      <Reiter werte={[['inhalt', 'Inhalt'], ['grafik', 'Tabelle und Grafik'], ['einordnung', 'Quellen und Verweise'], ...(neu ? [] : [['verlauf', 'Verlauf']])]} aktiv={teil} onWahl={setTeil} />
      <div className={'edit-grid' + (zeigVorschau ? ' zeigt-vorschau' : '')}>
        <div className="edit-form">
          {teil === 'inhalt' && (
            <>
              <label>
                Titel
                <input id="lex-titel" value={f.titel} maxLength={120} onChange={set('titel')} />
              </label>
              <label>
                Fach
                <select value={f.fach} onChange={set('fach')}>
                  <option value="">Sonstiges</option>
                  {lexikonFaecher().map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Text
                <textarea id="lex-text" rows={10} value={f.text} onChange={set('text')} />
                <small className="muted">Leerzeile = neuer Absatz. Zeilen mit „- “ am Anfang werden zur Aufzählung, mit „- 1. “ zur nummerierten Liste, „## “ macht eine Zwischenüberschrift.</small>
              </label>
              <label>
                Stichworte, mit Komma getrennt
                <textarea rows={2} value={f.stichworte} onChange={set('stichworte')} />
                <small className="muted">Kommt ein Stichwort in einer Aufgabe vor, steht der Eintrag dort zum Nachschlagen.</small>
              </label>
            </>
          )}
          {teil === 'grafik' && (
            <>
              <label>
                Tabelle
                <textarea className="code" rows={6} value={f.tabelle} onChange={set('tabelle')} placeholder={'Klasse | Stoff | Beispiele\nA | feste Stoffe | Holz, Papier'} />
                <small className="muted">Je Zeile eine Tabellenzeile, Spalten mit | trennen. Die erste Zeile ist die Überschrift.</small>
              </label>
              <SvgFeld label="Schaubild (SVG-Code)" wert={f.grafik} onChange={set('grafik')} />
              <label>
                Text unter dem Schaubild
                <input value={f.bildtext} maxLength={300} onChange={set('bildtext')} />
              </label>
            </>
          )}
          {teil === 'einordnung' && (
            <>
              <div className="feld">
                Quellen
                <QuellenFeld ctx={ctx} werte={f.quellen} onChange={set('quellen')} />
              </div>
              <div className="feld">
                Themen
                <MehrfachWahl werte={f.themen} optionen={themenListe()} onChange={set('themen')} name="Thema" />
              </div>
              <div className="feld">
                Siehe auch
                <MehrfachWahl werte={f.siehe} optionen={siehe} onChange={set('siehe')} name="Eintrag" max={12} />
              </div>
            </>
          )}
          {teil === 'verlauf' && (
            <VerlaufListe
              ziel={'lexikon:' + id}
              onDavor={(z, liste) => {
                // Vor der ersten Änderung auf dem Server galt die eingebaute Fassung
                const alt = standDavor(vorhanden && vorhanden.server ? vorhanden.server : {}, liste, z.id);
                setF(formAus(alt.titel ? alt : (vorhanden && vorhanden.eingebaut) || eintrag));
                setTeil('inhalt');
              }}
            />
          )}
          {teil !== 'verlauf' && (
            <label>
              Notiz für den Verlauf (optional)
              <input value={notiz} onChange={(e) => setNotiz(e.target.value)} />
            </label>
          )}
          {!neu && felder.length > 0 && <p className="muted">Geändert: {felder.map((k) => FELD_NAMEN[k] || k).join(', ')}</p>}
          <EditorFuss a={a} geaendert={felder.length > 0} fehler={fehler} onSave={() => schicke(entwurf)} onClose={onClose}>
            {vorhanden && !meldung && vorhanden.stand !== 'aus' && (
              <button {...aktion({ aus: true })}>
                <EyeOff size={16} /> Ausblenden
              </button>
            )}
            {vorhanden && !meldung && vorhanden.server && (
              <button {...aktion({ loeschen: true })}>
                {vorhanden.eingebaut ? <Undo2 size={16} /> : <Trash2 size={16} />} {vorhanden.eingebaut ? 'Zurück zur eingebauten Fassung' : 'Löschen'}
              </button>
            )}
          </EditorFuss>
        </div>
        <aside className="vorschau" aria-label="Vorschau">
          <p className="vorschau-titel">Vorschau</p>
          <Eintrag e={{ ...entwurf, titel: entwurf.titel || '…' }} eintraege={alle} onOpen={() => {}} />
        </aside>
      </div>
    </Card>
  );
}

function DateiKnopf({ a, onDatei, children }) {
  return (
    <label className="file small">
      {a.busy ? <Loader2 className="spin" size={15} /> : <Upload size={15} />} {children}
      <input
        type="file"
        accept=".json,application/json"
        hidden
        disabled={a.busy}
        onChange={(e) => {
          const f = e.target.files[0];
          e.target.value = '';
          if (f) onDatei(f);
        }}
      />
    </label>
  );
}

// Server-Einstellungen → Lexikon: alle Einträge suchen, bearbeiten, neu anlegen
export function LexikonVerwaltung({ ctx }) {
  const { store } = ctx;
  const server = useInhalt(store, 'nachschlagewerk');
  const [edit, setEdit] = useState(null); // { eintrag } | { eintrag: null } für neu
  const [fertig, setFertig] = useState(false);
  const [q, setQ] = useState('');
  const [wahl, setWahl] = useState('');
  const pos = useRef(0);
  const a = useAsync();
  const liste = useMemo(() => [...lexikonStand(server && server.eintraege).values()].sort((x, y) => x.eintrag.titel.localeCompare(y.eintrag.titel, 'de')), [server]);
  const s = q.trim().toLowerCase();
  const hits = liste.filter((x) => (!wahl || x.stand === wahl) && (!s || [x.id, x.eintrag.titel, x.eintrag.text, ...(x.eintrag.stichworte || [])].some((t) => String(t || '').toLowerCase().includes(s))));
  const oeffne = (eintrag) => {
    pos.current = scrollY;
    setFertig(false);
    setEdit({ eintrag });
  };
  const zu = (ok) => {
    setEdit(null);
    setFertig(ok === true);
    requestAnimationFrame(() => scrollTo(0, ok === true ? 0 : pos.current));
  };
  function export_() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ eintraege: (server && server.eintraege) || [] }, null, 2)], { type: 'application/json' }));
    const el = document.createElement('a');
    el.href = url;
    el.download = 'lexikon.json';
    el.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  const einreichen = (f, ergaenzen) =>
    a.run(async () => {
      const neu = pruefeNachschlag(JSON.parse(await f.text()));
      // Zum Ergänzen die Fassung frisch holen. Antwortet der Server nicht, bricht es ab, statt etwas zu verlieren.
      await speichereInhalt('nachschlagewerk', ergaenzen ? ergaenzeNachschlag(await holeInhalt('nachschlagewerk'), neu) : neu);
      await store.sync();
    }, 'Die Datei liegt in den Meldungen und gilt, sobald sie freigegeben ist.');
  if (edit) return <LexikonEditor key={edit.eintrag ? edit.eintrag.id : 'neu'} ctx={ctx} eintrag={edit.eintrag} onClose={zu} />;
  return (
    <>
      {fertig && <Eingereicht ctx={ctx} />}
      <Card>
        <div className="kopf-zeile">
          <h2>Lexikon</h2>
          <button className="primary small" onClick={() => oeffne(null)}>
            <Plus size={16} /> Neuer Eintrag
          </button>
        </div>
        <p className="muted">{liste.length} Einträge</p>
        <div className="row katalog-filter">
          <input type="search" id="lex-verwaltung-suche" placeholder="Suchen: Titel, Text, Stichwort …" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={wahl} onChange={(e) => setWahl(e.target.value)} aria-label="Herkunft">
            <option value="">alle</option>
            {Object.entries(STAND).map(([k, n]) => (
              <option key={k} value={k}>
                {n} ({liste.filter((x) => x.stand === k).length})
              </option>
            ))}
          </select>
        </div>
        <ul className="admin-list katalog">
          {hits.map((x) => (
            <li key={x.id}>
              <span className="grow">
                <b>{x.eintrag.titel}</b>
                <br />
                <small className="muted">
                  {fachById[x.eintrag.fach] ? fachById[x.eintrag.fach].name : 'Sonstiges'} · {STAND[x.stand]}
                </small>
              </span>
              <button className="small" onClick={() => oeffne(x.eintrag)}>
                <Pencil size={15} /> Bearbeiten
              </button>
            </li>
          ))}
        </ul>
        {!hits.length && <p className="muted">Nichts gefunden.</p>}
        <details>
          <summary>Mehrere Einträge als Datei</summary>
          <p className="muted">„Einträge ergänzen“ nimmt die Einträge aus einer <code>lexikon.json</code> dazu: Gleiche id ersetzt nur diesen Eintrag, alle anderen bleiben, auch die anderer Berufe. „Alle ersetzen“ löscht jede Server-Fassung, die nicht in der Datei steht. Das Format steht im Aufgaben-Format, Abschnitt Lexikon.</p>
          <div className="actions">
            <button className="small" onClick={export_}>
              <Download size={15} /> Server-Fassungen herunterladen
            </button>
            <DateiKnopf a={a} onDatei={(f) => einreichen(f, true)}>
              Einträge ergänzen
            </DateiKnopf>
            <DateiKnopf a={a} onDatei={(f) => einreichen(f, false)}>
              Alle ersetzen
            </DateiKnopf>
          </div>
          <Status a={a} />
        </details>
      </Card>
    </>
  );
}
