import { fx } from './Formel.jsx';
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { ersterAbsatz, textBloecke } from '../lexikon.js';
import { createPortal } from 'react-dom';
import { Printer, X, Shuffle, FileDown, PencilLine, Upload, Check, Search, Loader2, RotateCcw, Download, SlidersHorizontal, ChevronLeft, ChevronRight, Smartphone } from 'lucide-react';
import { Antje, antjeAn } from './Antje.jsx';
import { instanz } from '../dynamisch.js';
import { BERUF, fieldById, fieldLabel } from '../data/curriculum.js';
import { Grafik, svgUrl } from './Grafik.jsx';
import { OptionInhalt, mcKlasse } from './OptionInhalt.jsx';
import { optionBilder, svgZu } from '../zeichenbild.js';
import { standbild } from '../standbild.js';
import { MoodleLinks } from './Moodle.jsx';
import { Quellen } from './Quellen.jsx';
import { FormelVerweis } from './FormelEintrag.jsx';
import { formelEintrag, seiteVonEintrag } from '../formelverweis.js';
import { useNachschlagewerk, passendeEintraege } from './Nachschlagen.jsx';
import { baueBlatt, nachStufen, sucheBlatt, unterthemen, bewerte, eintragen, blattDaten, stufeVon } from '../arbeitsblatt.js';
import { bewerteAntwort } from '../bewerten.js';
import { punkteUrteil } from '../punkte.js';
import { ModellFortschritt } from '../components/LokaleKi.jsx';
import { Icon } from '../components/Icon.jsx';
import { useZurueck } from '../zurueck.js';

const ERGEBNIS_TEXT = { richtig: 'Richtig', teilweise: 'Teilweise', falsch: 'Falsch', leer: 'Nicht bearbeitet', offen: 'Noch nicht bewertet' };

// Arbeitsblatt: nach Fach, Thema oder Stichwort, aufbauend in Stufen. Drucken, als ausfüllbares PDF
// speichern oder direkt in der App ausfüllen. Ergebnisse zählen wie eine Lernrunde.
export function Arbeitsblatt({ ctx, titel, items, fach, thema, onClose }) {
  const [n, setN] = useState(Math.min(12, items.length));
  const [loes, setLoes] = useState(true);
  const [runde, setRunde] = useState(0);
  const [suche, setSuche] = useState('');
  const [modus, setModus] = useState('blatt'); // blatt | ausfuellen | auswertung
  const [antworten, setAntworten] = useState({});
  const [auswertung, setAuswertung] = useState(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const schmal = useSchmal();
  const [optionenAuf, setOptionenAuf] = useState(false);
  const [karte, setKarte] = useState(null); // Schritt-für-Schritt: Nummer der Aufgabe
  const artikel = useRef(null);
  const lexikon = useNachschlagewerk(ctx.store);

  const gefiltert = useMemo(() => sucheBlatt(items, suche), [items, suche]);
  const chips = useMemo(() => unterthemen(items), [items]);
  const liste = useMemo(() => baueBlatt(gefiltert, ctx.data, n).map((it) => instanz(it)), [gefiltert, n, runde]);
  const optionen = useMemo(() => Object.fromEntries(liste.filter((it) => it.type === 'mc').map((it) => [it.id, [...it.options].sort(() => Math.random() - 0.5)])), [liste]);
  const merk = useMemo(() => passendeEintraege(lexikon, [titel, suche, ...liste.slice(0, 6).map((it) => it.q)].join(' ')).slice(0, 2), [lexikon, liste]);
  const index = new Map(liste.map((it, i) => [it, i]));
  const blattTitel = titel + (suche.trim() ? ` – ${suche.trim()}` : '');

  useEffect(() => {
    document.body.classList.add('druck-aktiv');
    return () => document.body.classList.remove('druck-aktiv');
  }, []);
  useEffect(() => {
    setAntworten({});
    setAuswertung(null);
    setModus((m) => (m === 'auswertung' ? 'blatt' : m));
  }, [liste]);

  const ausgefuellt = Object.values(antworten).some((x) => (Array.isArray(x) ? x.some(Boolean) : x));
  useZurueck(() => (!ausgefuellt || confirm('Arbeitsblatt schließen? Deine Antworten gehen verloren.')) && onClose(), { ebene: 1 });

  const datum = new Date().toLocaleDateString('de-DE');
  const setze = (i, v) => setAntworten((a) => ({ ...a, [i]: v }));

  function abgeben() {
    setAuswertung(liste.map((it, i) => ({ it, ant: antworten[i], ...bewerte(it, antworten[i]) })));
    setModus('auswertung');
    scrollTo(0, 0);
  }

  async function pdfSpeichern() {
    setPdfBusy(true);
    setMsg('');
    let setzer;
    try {
      const { erzeugePdf } = await import('../pdfblatt.js');
      const { formelSetzer } = await import('../formelbild.js');
      setzer = formelSetzer();
      const blatt = blattDaten({ titel: blattTitel, liste, optionen, settings: ctx.data.settings });
      const bilder = await grafikenAlsPng(artikel.current, liste);
      const optionsBilder = await antwortenAlsPng(liste);
      const bytes = await erzeugePdf(blatt, { bilder, optionsBilder, loesungen: loes, setzer });
      laden(bytes, `Arbeitsblatt ${blattTitel}.pdf`.replace(/[\\/:*?"<>|]/g, '-'));
      setMsg('PDF gespeichert. Ausfüllen, speichern und hier mit „Ausgefülltes PDF einlesen“ zurückholen.');
    } catch (e) {
      setMsg('PDF ging nicht: ' + (e.message || e));
    } finally {
      if (setzer) setzer.ende();
      setPdfBusy(false);
    }
  }

  if (modus === 'auswertung' && auswertung)
    return (
      <div className="arbeitsblatt-bg">
        <Auswertung ctx={ctx} titel={blattTitel} zeilen={auswertung} onZurueck={() => setModus('ausfuellen')} onClose={onClose} />
      </div>
    );

  if (karte !== null && liste.length)
    return (
      <BlattKarten
        ctx={ctx}
        titel={blattTitel}
        liste={liste}
        optionen={optionen}
        antworten={antworten}
        setze={setze}
        i={Math.min(karte, liste.length - 1)}
        setI={setKarte}
        onAbgeben={() => (setKarte(null), abgeben())}
        onClose={() => setKarte(null)}
      />
    );

  const zeigeOptionen = !schmal || optionenAuf;
  return (
    <div className="arbeitsblatt-bg">
      <div className={'ab-steuerung' + (schmal ? ' schmal' : '')}>
        <button className="icon-btn" aria-label="Schließen" onClick={onClose}>
          <X size={22} />
        </button>
        {schmal && (
          <>
            <b className="ab-titel">{blattTitel}</b>
            <button className="icon-btn" aria-label="Optionen" aria-expanded={optionenAuf} onClick={() => setOptionenAuf((v) => !v)}>
              <SlidersHorizontal size={20} />
            </button>
            <button className="primary ab-handy" id="ab-karten" disabled={!liste.length} onClick={() => setKarte(0)}>
              <Smartphone size={18} /> Am Handy lösen, Schritt für Schritt
            </button>
          </>
        )}
        {zeigeOptionen && (
          <>
        <label>
          Aufgaben
          <select value={n} onChange={(e) => setN(Number(e.target.value))}>
            {[5, 8, 10, 12, 15, 20, 30].filter((x) => x <= Math.max(5, items.length)).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="ab-suche">
          <Search size={15} />
          <input id="ab-suche" type="search" placeholder="Nur zu … (z. B. Hebel, Flaschenzug)" value={suche} onChange={(e) => setSuche(e.target.value)} />
          <small>{gefiltert.length} passend</small>
        </label>
        <label className="check">
          <input type="checkbox" checked={loes} onChange={(e) => setLoes(e.target.checked)} />
          <span>Lösungen anhängen</span>
        </label>
        <button className="small" onClick={() => setRunde(runde + 1)}>
          <Shuffle size={15} /> Andere Auswahl
        </button>
        {chips.length > 0 && (
          <div className="ab-chips">
            {chips.map((c) => (
              <button key={c} className={'chip' + (suche.toLowerCase() === c.toLowerCase() ? ' an' : '')} onClick={() => setSuche(suche.toLowerCase() === c.toLowerCase() ? '' : c)}>
                {c}
              </button>
            ))}
          </div>
        )}
        <div className="ab-aktionen">
          {!schmal && (
            <button id="ab-karten-breit" disabled={!liste.length} onClick={() => setKarte(0)}>
              <Smartphone size={18} /> Schritt für Schritt
            </button>
          )}
          {modus === 'blatt' ? (
            <button className={schmal ? '' : 'primary'} id="ab-online" disabled={!liste.length} onClick={() => setModus('ausfuellen')}>
              <PencilLine size={18} /> Online ausfüllen
            </button>
          ) : (
            <button className="primary" id="ab-abgeben" onClick={abgeben}>
              <Check size={18} /> Abgeben und auswerten
            </button>
          )}
          <button id="ab-pdf" disabled={pdfBusy || !liste.length} onClick={pdfSpeichern}>
            {pdfBusy ? <Loader2 className="spin" size={18} /> : <FileDown size={18} />} Ausfüllbares PDF
          </button>
          <button onClick={() => print()}>
            <Printer size={18} /> Drucken
          </button>
          <BlattEinlesen ctx={ctx} onGelesen={(z, t) => (setAuswertung(z), setModus('auswertung'))} />
        </div>
          </>
        )}
        {msg && <p className="ab-msg">{msg}</p>}
      </div>
      <article className={'arbeitsblatt' + (modus === 'ausfuellen' ? ' ausfuellen' : '')} ref={artikel}>
        <header>
          <h1>Arbeitsblatt: {blattTitel}</h1>
          <p>
            {BERUF.name} · {datum} · Name: ______________________
          </p>
        </header>
        {!liste.length && <p>Zu dieser Suche gibt es keine Aufgaben.</p>}
        {merk.length > 0 && (
          <aside className="ab-merk">
            <b>Zum Nachschlagen</b>
            {merk.map((e) => (
              <div key={e.id}>
                <i>{e.titel}:</i> {(ersterAbsatz(e.text) || textBloecke(e.text).flatMap((b) => b.punkte || []).join('; ')).slice(0, 400)}
              </div>
            ))}
          </aside>
        )}
        {nachStufen(liste).map((s) => (
          <section key={s.id} className="ab-stufe">
            <h2>
              {s.titel} <small>{s.text}</small>
            </h2>
            <ol className="ab-aufgaben" start={liste.indexOf(s.items[0]) + 1}>
              {s.items.map((it) => {
                const i = index.get(it);
                return (
                  <li key={it.id + i} data-ab={i}>
                    <div className="ab-kopf">
                      {fieldById[it.lf] ? fieldLabel(fieldById[it.lf]) : it.lf} · {it.topic}
                    </div>
                    {it.kontext && <p className="pre ab-kontext">{fx(it.kontext)}</p>}
                    <p className="ab-frage pre">{fx(it.q)}</p>
                    <FormelVerweis eintrag={formelEintrag(it)} settings={ctx.data.settings} />
                    {it.type === 'beschriften' ? (
                      <div className="ab-beschriften">
                        <div className="b-bild ab-grafik">
                          <img src={svgUrl(standbild(it.bild))} alt="" />
                          {it.felder.map((f, k) => (
                            <span key={k} className="b-feld" style={{ left: f.x + '%', top: f.y + '%' }}>
                              <b>{k + 1}</b>
                            </span>
                          ))}
                        </div>
                        <p className="ab-begriffe">Begriffe: {[...it.options].sort().join(' · ')}</p>
                        <div className="ab-zeilen">
                          {it.felder.map((f, k) =>
                            modus === 'ausfuellen' ? (
                              <label key={k}>
                                {k + 1}:{' '}
                                <select value={(antworten[i] || [])[k] || ''} onChange={(e) => setze(i, Object.assign([...(antworten[i] || it.felder.map(() => ''))], { [k]: e.target.value }))}>
                                  <option value="">–</option>
                                  {[...it.options].sort().map((o) => (
                                    <option key={o}>{o}</option>
                                  ))}
                                </select>
                              </label>
                            ) : (
                              <div key={k}>{k + 1}: ________________________</div>
                            ),
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="ab-grafik">
                        <Grafik it={it} still />
                      </div>
                    )}
                    {it.type === 'mc' &&
                      (modus === 'ausfuellen' ? (
                        <div className={'ab-optionen online' + (optionBilder(it) ? ' mit-bildern' : '')} role="radiogroup">
                          {optionen[it.id].map((o) => (
                            <label key={o} className="check">
                              <input type="radio" name={'ab' + i} checked={antworten[i] === o} onChange={() => setze(i, o)} />
                              <OptionInhalt it={it} o={o} />
                            </label>
                          ))}
                        </div>
                      ) : (
                        <ul className={'ab-optionen' + (optionBilder(it) ? ' mit-bildern' : '')}>
                          {optionen[it.id].map((o) => (
                            <li key={o}><Icon name="kaestchen" /> <OptionInhalt it={it} o={o} /></li>
                          ))}
                        </ul>
                      ))}
                    {it.type !== 'mc' && it.type !== 'beschriften' && modus === 'ausfuellen' && stufeVon(it) === 2 && (
                      <label className="ab-ergebnis-ein">
                        Ergebnis <input value={antworten[i] || ''} onChange={(e) => setze(i, e.target.value)} placeholder={it.ergebnis && it.ergebnis.einheit ? 'z. B. 12,5 ' + it.ergebnis.einheit : 'Zahl mit Einheit'} />
                      </label>
                    )}
                    {it.type !== 'mc' && it.type !== 'beschriften' && modus === 'ausfuellen' && stufeVon(it) !== 2 && (
                      <textarea className="ab-text-ein" rows={it.type === 'open' ? 5 : 3} value={antworten[i] || ''} onChange={(e) => setze(i, e.target.value)} placeholder="Deine Antwort" />
                    )}
                    {it.type !== 'mc' && it.type !== 'beschriften' && modus !== 'ausfuellen' && <div className={'ab-platz' + (it.type === 'open' || it.calc ? ' gross' : '')} />}
                    {it.ergebnis && modus !== 'ausfuellen' && <p>Ergebnis: ______________ {it.ergebnis.einheit}</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        <footer className="ab-moodle">
          {fach && <MoodleLinks ctx={ctx} fach={fach} />}
          {thema && <MoodleLinks ctx={ctx} thema={thema} />}
        </footer>
        {loes && modus !== 'ausfuellen' && (
          <section className="ab-loesungen">
            <h2>Lösungen</h2>
            <ol>
              {nachStufen(liste)
                .flatMap((s) => s.items)
                .map((it, k) => (
                  <li key={it.id + k}>
                    <h3>Aufgabe {k + 1}</h3>
                    <p className="pre">{fx(it.a, { schritte: true })}</p>
                    {optionBilder(it) && <img className="ab-loesung-zeichen" src={svgUrl(svgZu(it.optionBilder[it.a]))} alt="" />}
                    {it.bildLoesung && <img className="ab-loesung-bild" src={svgUrl(standbild(it.bildLoesung))} alt="" />}
                    <LoesungFormel it={it} settings={ctx.data.settings} />
                    {it.quelle && <small>Quelle: <Quellen text={it.quelle} zeile /></small>}
                  </li>
                ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  );
}

// Bei der Lösung steht auch der Name der Formel
function LoesungFormel({ it, settings }) {
  const e = formelEintrag(it);
  if (!e) return null;
  return (
    <p className="ab-loesung-formel">
      Formel: {e.name}{seiteVonEintrag(settings, e) && ','} <FormelVerweis eintrag={e} settings={settings} />
    </p>
  );
}

// Datei-Knopf: ausgefülltes PDF einlesen und auswerten
export function BlattEinlesen({ ctx, onGelesen }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <>
      <label className={'file small' + (busy ? ' busy' : '')}>
        {busy ? <Loader2 className="spin" size={15} /> : <Upload size={15} />} Ausgefülltes PDF einlesen
        <input
          type="file"
          id="ab-einlesen"
          accept="application/pdf,.pdf"
          hidden
          onChange={async (e) => {
            const f = e.target.files[0];
            e.target.value = '';
            if (!f) return;
            setBusy(true);
            setErr('');
            try {
              const { lesePdf } = await import('../pdfblatt.js');
              const { blatt, antworten } = await lesePdf(new Uint8Array(await f.arrayBuffer()));
              onGelesen(
                blatt.aufgaben.map((it, i) => ({ it, ant: antworten[i], ...(antworten[i] === '__mehrere__' ? { ergebnis: 'falsch', hinweis: 'Mehrere Kästchen angekreuzt.', loesung: it.a } : bewerte(it, antworten[i])) })),
                blatt.titel,
              );
            } catch (x) {
              setErr(x.message || String(x));
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {err && <p className="error ab-msg">{err}</p>}
    </>
  );
}

// Auswertung, dann ins Lernen übernehmen. Freitext bewertet das Sprachmodell, eine Aufgabe nach der anderen.
// Was sich nicht bewerten lässt, bleibt als „Noch nicht bewertet“ stehen und zählt nicht.
export function Auswertung({ ctx, titel, zeilen, onZurueck, onClose }) {
  useZurueck(onZurueck || onClose, { ebene: 1 });
  const [urteile, setUrteile] = useState(() => zeilen.map((z) => ({ ergebnis: z.ergebnis })));
  const [laeuft, setLaeuft] = useState(false);
  const [problem, setProblem] = useState(null); // { grund, text }
  const da = useRef(true);
  const wahl = urteile.map((u) => u.ergebnis);

  async function freitextBewerten({ laden = false } = {}) {
    setLaeuft(true);
    setProblem(null);
    if (laden) ctx.store.putSettings({ lokaleKi: true });
    let fehler = null;
    for (let i = 0; i < zeilen.length && da.current; i++) {
      if (urteile[i].ergebnis !== 'offen') continue;
      try {
        const g = await bewerteAntwort(String(zeilen[i].ant), zeilen[i].it, ctx.store.data.settings, laden ? { wartenMs: 15 * 60000 } : {});
        if (da.current) setUrteile((u) => Object.assign([...u], { [i]: { ergebnis: punkteUrteil(g.punkte), grade: g } }));
      } catch (e) {
        fehler = { grund: e.grund, text: e.message || String(e) };
        // Kurze Antworten gehen auch ohne Modell, also weiter. Ein kaputtes Modell nicht für jede Aufgabe neu versuchen.
        if (e.grund !== 'modell-fehlt') break;
      }
    }
    if (!da.current) return;
    setProblem(fehler);
    setLaeuft(false);
  }
  useEffect(() => {
    da.current = true;
    if (wahl.includes('offen')) freitextBewerten();
    return () => {
      da.current = false;
    };
  }, []);

  const [fertig, setFertig] = useState(null);
  const zaehl = (e) => wahl.filter((w) => w === e).length;
  const offen = zaehl('offen');
  return (
    <div className="ab-auswertung">
      <div className="ab-auswertung-kopf">
        <h1>Auswertung: {titel}</h1>
        <p>
          <b className="ok">{zaehl('richtig')} richtig</b> · <b className="teil">{zaehl('teilweise')} teilweise</b> · <b className="falsch">{zaehl('falsch')} falsch</b>
          {zaehl('leer') ? ` · ${zaehl('leer')} leer` : ''}
          {offen ? ` · ${offen} noch nicht bewertet` : ''}
        </p>
        {laeuft && (
          <>
            <p className="muted" role="status">
              <Loader2 className="spin" size={16} /> Deine Antworten werden bewertet …
            </p>
            <ModellFortschritt />
          </>
        )}
        {problem && offen > 0 && (
          <>
            <p className="error" role="alert">
              {problem.text}
            </p>
            <button id="ab-bewerten" onClick={() => freitextBewerten({ laden: true })}>
              {problem.grund === 'modell-fehlt' ? <><Download size={16} /> Laden und bewerten</> : <><RotateCcw size={16} /> Nochmal versuchen</>}
            </button>
          </>
        )}
      </div>
      <ol className="ab-auswertung-liste">
        {zeilen.map((z, i) => (
          <li key={i} className={'ae-' + wahl[i]}>
            <p className="ab-frage">{fx(z.it.q)}</p>
            {z.ant !== undefined && z.ant !== '' && (
              <p>
                <small>Deine Antwort:</small> {Array.isArray(z.ant) ? z.ant.map((x, k) => `${k + 1}: ${x || '–'}`).join(', ') : z.ant}
              </p>
            )}
            <p className="pre">
              <small>Lösung:</small> {fx(z.loesung || z.it.a, { schritte: true })}
            </p>
            <LoesungFormel it={z.it} settings={ctx.data.settings} />
            {z.hinweis && <p className="muted">{z.hinweis}</p>}
            {urteile[i].grade && (
              <p className="muted">
                {urteile[i].grade.punkte}/10 Punkte. {urteile[i].grade.begruendung} {urteile[i].grade.fehlt.join(' ')}
              </p>
            )}
            <p className="ab-urteil">
              <b className={wahl[i]}>{ERGEBNIS_TEXT[wahl[i]]}</b>
            </p>
          </li>
        ))}
      </ol>
      <div className="ab-auswertung-fuss">
        {fertig !== null ? (
          <>
            <p className="okmsg">
              {fertig} Aufgaben ins Lernen übernommen. Was nicht saß, kommt bald wieder dran.{offen ? ` ${offen} ohne Bewertung ${offen === 1 ? 'zählt' : 'zählen'} nicht.` : ''}
            </p>
            <button className="primary big" onClick={onClose}>
              Fertig
            </button>
          </>
        ) : (
          <>
            <button
              className="primary big"
              id="ab-uebernehmen"
              disabled={laeuft}
              onClick={() => setFertig(eintragen(ctx.store, ctx.examDay, zeilen.map((z, i) => ({ it: z.it, ergebnis: wahl[i] }))))}
            >
              Ins Lernen übernehmen
            </button>
            {onZurueck && <button onClick={onZurueck}>Zurück zum Blatt</button>}
            <button onClick={onClose}>Verwerfen</button>
          </>
        )}
      </div>
    </div>
  );
}

function laden(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// Grafiken des Blatts als PNG für das PDF: SVG aus der Seite (mit aufgelösten Farben) oder Bild
async function grafikenAlsPng(artikel, liste) {
  const out = {};
  if (!artikel) return out;
  const stil = getComputedStyle(artikel);
  const farben = (s) => s.replace(/var\((--[\w-]+)\)/g, (_, v) => stil.getPropertyValue(v).trim() || '#000');
  for (let i = 0; i < liste.length; i++) {
    const box = artikel.querySelector(`li[data-ab="${i}"] .ab-grafik`);
    if (!box) continue;
    const svg = box.querySelector('svg');
    const img = box.querySelector('img');
    let src;
    let w;
    let h;
    if (svg && !img) {
      const r = svg.getBoundingClientRect();
      if (!r.width) continue;
      const kopie = svg.cloneNode(true);
      kopie.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      kopie.setAttribute('width', r.width);
      kopie.setAttribute('height', r.height);
      // Texte und Linien übernehmen die berechneten Farben
      const orig = svg.querySelectorAll('*');
      kopie.querySelectorAll('*').forEach((el, k) => {
        const cs = getComputedStyle(orig[k]);
        if (cs.fill && cs.fill !== 'none') el.setAttribute('fill', cs.fill);
        if (cs.stroke && cs.stroke !== 'none') el.setAttribute('stroke', cs.stroke);
        el.setAttribute('font-family', 'Helvetica, Arial, sans-serif');
      });
      src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(farben(new XMLSerializer().serializeToString(kopie)));
      w = r.width;
      h = r.height;
    } else if (img) {
      src = img.src;
      const r = img.getBoundingClientRect();
      w = r.width || img.naturalWidth;
      h = r.height || img.naturalHeight;
    } else continue;
    try {
      const bild = await new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = src;
      });
      const c = document.createElement('canvas');
      c.width = Math.round(w * 2);
      c.height = Math.round(h * 2);
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(bild, 0, 0, c.width, c.height);
      out[i] = { png: c.toDataURL('image/png'), w: Math.min(w, 400), h };
    } catch (e) {
      /* Grafik fehlt dann im PDF */
    }
  }
  return out;
}

// Bilder als Antworten fürs PDF: { [index]: { [Antwort]: PNG } }
async function antwortenAlsPng(liste) {
  const out = {};
  for (const [i, it] of liste.entries()) {
    const refs = optionBilder(it);
    if (!refs) continue;
    try {
      const png = {};
      for (const o of it.options) {
        const im = new Image();
        await new Promise((res, rej) => Object.assign(im, { onload: res, onerror: rej, src: svgUrl(standbild(svgZu(refs[o]))) }));
        const c = document.createElement('canvas');
        c.width = c.height = 240;
        const g = c.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, 240, 240);
        const [b, h] = [im.naturalWidth || 1, im.naturalHeight || 1];
        const k = 240 / Math.max(b, h);
        g.drawImage(im, (240 - b * k) / 2, (240 - h * k) / 2, b * k, h * k);
        png[o] = c.toDataURL('image/png');
      }
      out[i] = png;
    } catch (e) {
      /* dann stehen im PDF die Beschreibungen */
    }
  }
  return out;
}

// Schmaler Bildschirm (Handy)?
function useSchmal(grenze = 700) {
  const q = typeof matchMedia === 'function' ? matchMedia(`(max-width: ${grenze}px)`) : null;
  const [schmal, setSchmal] = useState(q ? q.matches : false);
  useEffect(() => {
    if (!q) return undefined;
    const on = () => setSchmal(q.matches);
    q.addEventListener ? q.addEventListener('change', on) : q.addListener(on);
    return () => (q.removeEventListener ? q.removeEventListener('change', on) : q.removeListener(on));
  }, []);
  return schmal;
}

// Arbeitsblatt am Handy: eine Aufgabe pro Bildschirm, große Knöpfe, unten Zurück und Weiter.
// Die Antworten landen in denselben Feldern wie beim Ausfüllen am Blatt, am Ende kommt die Auswertung.
function BlattKarten({ ctx, titel, liste, optionen, antworten, setze, i, setI, onAbgeben, onClose }) {
  useZurueck(onClose, { ebene: 1 });
  const it = liste[i];
  const letzte = i === liste.length - 1;
  const ant = antworten[i];
  const beantwortet = liste.filter((_, k) => {
    const a = antworten[k];
    return Array.isArray(a) ? a.some(Boolean) : a !== undefined && String(a).trim() !== '';
  }).length;
  const [richtung, setRichtung] = useState('von-rechts');
  const gehe = (k) => {
    setRichtung(k > i ? 'von-rechts' : 'von-links');
    setI(k);
    const bg = document.querySelector('.blatt-karten-bg');
    if (bg) bg.scrollTo(0, 0);
  };
  // Über ein Portal direkt in body, damit weder Kopf noch Tab-Leiste darüber liegen
  // und der feste Fuß mit Weiter immer sichtbar bleibt.
  return createPortal(
    <div className="arbeitsblatt-bg blatt-karten-bg">
    <div className="session blatt-karten">
      <header className="s-top">
        <button className="icon-btn" aria-label="Zurück zum Blatt" onClick={onClose}>
          <X size={22} />
        </button>
        <div className="s-prog">
          <i style={{ width: ((i + 1) / liste.length) * 100 + '%' }} />
        </div>
        <span className="muted">
          {i + 1}/{liste.length}
        </span>
      </header>
      <div className={'s-body rein ' + richtung} key={i}>
        {antjeAn(ctx) && i === 0 && <Antje klein anlass="arbeitsblatt" />}
        <div className="ctx">
          <span className="ctx-lf">{titel}</span>
          <span className="ctx-topic">
            {fieldById[it.lf] ? fieldLabel(fieldById[it.lf]) : it.lf} · {it.topic}
          </span>
        </div>
        {it.kontext && (
          <div className="kontext">
            <b>Ausgangslage</b>
            <p className="pre">{fx(it.kontext)}</p>
          </div>
        )}
        <h1 className="q pre">{fx(it.q)}</h1>
        <FormelVerweis eintrag={formelEintrag(it)} settings={ctx.data.settings} />
        {it.type === 'beschriften' ? (
          <div className="beschriften">
            <div className="b-bild">
              <img src={svgUrl(it.bild)} alt="" />
              {it.felder.map((f, k) => (
                <span key={k} className={'b-feld' + ((ant || [])[k] ? ' voll' : '')} style={{ left: f.x + '%', top: f.y + '%' }}>
                  <b>{k + 1}</b>
                </span>
              ))}
            </div>
            <div className="karten-felder">
              {it.felder.map((f, k) => (
                <label key={k} className="feld-zeile">
                  <span className="feld-nr">{k + 1}</span>
                  <select value={(ant || [])[k] || ''} onChange={(e) => setze(i, Object.assign([...(ant || it.felder.map(() => ''))], { [k]: e.target.value }))}>
                    <option value="">Begriff wählen …</option>
                    {[...it.options].sort().map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <Grafik it={it} />
        )}
        {it.type === 'mc' && (
          <div className={mcKlasse(it)} role="radiogroup">
            {optionen[it.id].map((o, k) => (
              <button key={o} role="radio" aria-checked={ant === o} className={ant === o ? 'gewaehlt' : ''} onClick={() => setze(i, ant === o ? undefined : o)}>
                <span className="key">{k + 1}</span> <OptionInhalt it={it} o={o} />
              </button>
            ))}
          </div>
        )}
        {it.type !== 'mc' && it.type !== 'beschriften' && stufeVon(it) === 2 && (
          <label className="ergebnis">
            <span className="muted">Ergebnis{it.ergebnis && it.ergebnis.einheit ? ` in ${it.ergebnis.einheit}` : ''}</span>
            <input inputMode="decimal" autoComplete="off" value={ant || ''} onChange={(e) => setze(i, e.target.value)} placeholder={it.ergebnis && it.ergebnis.einheit ? 'z. B. 12,5 ' + it.ergebnis.einheit : 'Zahl mit Einheit'} />
          </label>
        )}
        {it.type !== 'mc' && it.type !== 'beschriften' && stufeVon(it) !== 2 && (
          <textarea className="answer" rows={it.type === 'open' ? 6 : 4} value={ant || ''} onChange={(e) => setze(i, e.target.value)} placeholder="Deine Antwort" />
        )}
        <p className="muted klein">
          {beantwortet}/{liste.length} beantwortet
        </p>
      </div>
      <div className="s-fuss">
        <div className="s-fuss-innen zwei">
          <button className="big" disabled={i === 0} onClick={() => gehe(i - 1)}>
            <ChevronLeft size={18} /> Zurück
          </button>
          {letzte ? (
            <button className="primary big" id="ab-karten-abgeben" onClick={onAbgeben}>
              <Check size={18} /> Abgeben
            </button>
          ) : (
            <button className="primary big" onClick={() => gehe(i + 1)}>
              Weiter <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
    </div>,
    document.body
  );
}
