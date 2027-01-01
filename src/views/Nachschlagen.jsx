import React, { Fragment, useMemo, useRef, useState, useEffect } from 'react';
import { X, Search, BookMarked, ExternalLink, Play } from 'lucide-react';
import { lexikonGesamt, aufgabenZu, passendeEintraege, eintraegeFuerAufgabe, textBloecke, mitBegriff } from '../lexikon.js';
import { svgUrl } from './Grafik.jsx';
import { useMoodle } from './Moodle.jsx';
import { BlattOeffnen, MoodleVideo } from './MoodleKatalog.jsx';
import { istVideoDatei } from '../moodle-konto.js';
import { materialZu, hatVideo, MAX_MATERIAL } from '../data/lexikon-material.js';
import { NACHSCHLAGEWERK } from '../data/nachschlagewerk.js';
import { fachById, imLexikon, lexikonFaecher } from '../data/faecher.js';
import { BERUF } from '../data/curriculum.js';
import { ZEICHEN, zeichenById, nummer } from '../data/zeichen.js';
import { useInhalt } from '../inhalte.js';
import { kursKurz } from '../moodle.js';
import { fx } from './Formel.jsx';
import { MitLinks, useOhneScrollen } from './ui.jsx';
import { Video } from './Video.jsx';
import { Quellen, QuellenKurz } from './Quellen.jsx';

// Eingebaute Einträge plus die vom Server, die zum Beruf passen. Gleiche id ersetzt, aus: true blendet aus.
export function useNachschlagewerk(store) {
  const srv = useInhalt(store, 'nachschlagewerk');
  return useMemo(() => {
    const m = new Map(NACHSCHLAGEWERK.map((e) => [e.id, e]));
    for (const e of m.values()) m.set(e.id, { ...e, herkunft: 'eingebaut' });
    for (const e of (srv && srv.eintraege) || []) {
      if (e.aus) m.delete(e.id);
      // Die Zeichentafel gehört zur App, der Server kennt sie nicht
      else m.set(e.id, { ...e, ...(m.has(e.id) && m.get(e.id).zeichen ? { zeichen: m.get(e.id).zeichen } : {}), herkunft: 'server' });
    }
    return [...m.values()].filter(imLexikon).sort((a, b) => a.titel.localeCompare(b.titel, 'de'));
  }, [srv, BERUF.id]);
}

export { passendeEintraege };

// Ein einzelnes Zeichen als Eintrag, z. B. aus der Tafel oder der Suche geöffnet
export const zeichenEintrag = (z) => ({
  id: 'zeichen:' + z.id,
  titel: z.name,
  grafik: z.svg,
  bildtext: [nummer(z), z.aussehen].filter(Boolean).join(' · '),
  text: z.info,
  kennung: z.id,
  siehe: [z.gruppe, ...z.aehnlich.map((id) => 'zeichen:' + id)],
});
const findeEintrag = (liste, id) => (id.startsWith('zeichen:') ? zeichenById[id.slice(8)] && zeichenEintrag(zeichenById[id.slice(8)]) : liste.find((x) => x.id === id));

// Tafel mit Zeichen: Bild, Nummer und Name. Zum Üben lassen sich die Namen verdecken.
export function ZeichenTafel({ zeichen, onOpen, abdecken = true }) {
  const [verdeckt, setVerdeckt] = useState(false);
  const [offen, setOffen] = useState(() => new Set());
  // In einer Tafel zuerst der Kern, dann der Rest. In den Suchtreffern ohne Überschriften.
  const teile = abdecken
    ? [['Kern: kommt im Lernplan dran', zeichen.filter((z) => z.kern)], ['Zusatz: freiwillig unter Üben, „Symbole“', zeichen.filter((z) => !z.kern)]].filter(([, l]) => l.length)
    : [['', zeichen]];
  return (
    <>
      {abdecken && (
        <button type="button" className="small zeichen-verdecken" aria-pressed={verdeckt} onClick={() => (setVerdeckt(!verdeckt), setOffen(new Set()))}>
          {verdeckt ? 'Namen zeigen' : 'Namen verdecken und selbst abfragen'}
        </button>
      )}
      {teile.map(([titel, liste]) => (
        <Fragment key={titel}>
          {titel && <h3 className="tafel-teil">{titel}</h3>}
          <div className="zeichen-tafel">
            {liste.map((z) => {
              const zu = verdeckt && !offen.has(z.id);
              return (
                <button key={z.id} type="button" className="zeichen" aria-label={zu ? z.aussehen + ', Name aufdecken' : z.name} onClick={() => (zu ? setOffen(new Set([...offen, z.id])) : onOpen && onOpen(zeichenEintrag(z)))}>
                  <img src={svgUrl(z.svg)} alt="" loading="lazy" />
                  <span>{zu ? '?' : z.name}</span>
                  {!zu && nummer(z) && <small>{nummer(z)}</small>}
                </button>
              );
            })}
          </div>
        </Fragment>
      ))}
    </>
  );
}

export function LexBild({ e }) {
  return (
    <figure className="diagram lex-bild">
      <img src={svgUrl(e.grafik)} alt={e.bildtext || 'Schaubild: ' + e.titel} />
      {e.bildtext && <figcaption>{e.bildtext}</figcaption>}
    </figure>
  );
}

function Punkt({ text }) {
  const [begriff, rest] = mitBegriff(text);
  return (
    <li>
      {begriff && <b>{fx(begriff)}</b>}
      <MitLinks text={rest} />
    </li>
  );
}

// Text eines Eintrags: Zwischenüberschriften, Absätze, Aufzählungen und nummerierte Schritte (siehe textBloecke)
export function Absaetze({ text }) {
  return textBloecke(text).map((b, i) => {
    if (b.art === 'titel') return <h3 key={i}>{b.text}</h3>;
    if (b.art === 'absatz')
      return (
        <p key={i} className="pre">
          <MitLinks text={b.text} />
        </p>
      );
    const Liste = b.art === 'schritte' ? 'ol' : 'ul';
    return (
      <Liste key={i}>
        {b.punkte.map((p, j) => (
          <Punkt key={j} text={p} />
        ))}
      </Liste>
    );
  });
}

// Merkzettel zu einem Thema: Frage fett, Antwort darunter
function Merkfragen({ fragen }) {
  return (
    <>
      <h3>Das Wichtigste aus den Aufgaben</h3>
      <dl className="merkfragen">
        {fragen.map(([f, a], i) => (
          <div key={i}>
            <dt>{fx(f)}</dt>
            <dd>{fx(a)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function LexTabelle({ tabelle }) {
  return (
    <div className="tabelle-wrap">
      <table className="tabelle">
        <thead>
          <tr>
            {tabelle.kopf.map((k, i) => (
              <th key={i}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabelle.zeilen.map((z, i) => (
            <tr key={i}>
              {z.map((c, j) => (
                <td key={j}>{fx(c)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Höchstens drei Links je Eintrag: Videos und Erklärseiten, dann Infoblätter aus der Schul-Moodle (nur für freigeschaltete Konten)
export function useMaterial(ctx, id) {
  const moodle = useMoodle(ctx);
  return [...materialZu(id), ...((moodle && moodle.lexikon && moodle.lexikon[id]) || [])].slice(0, MAX_MATERIAL);
}

// Videos zu einem Eintrag: das erste gleich als Player, weitere als Zeile, damit der Text nicht weit nach unten rutscht.
// Videodateien aus Moodle bleiben eine Zeile, weil sie vor dem Abspielen ganz geladen werden.
export function EintragVideos({ ctx, id, nurErstes = false }) {
  const alle = useMaterial(ctx, id).filter((m) => m.art === 'video' || (!m.art && istVideoDatei(m.url)));
  const videos = nurErstes ? alle.slice(0, 1) : alle;
  if (!videos.length) return null;
  return (
    <div className="eintrag-videos">
      {videos.map((v, i) => (v.art ? <Video key={v.url} url={v.url} titel={v.titel} direkt={i === 0} /> : <MoodleVideo key={v.url} ctx={ctx} blatt={v} />))}
    </div>
  );
}

// Nach der Antwort: ein Video zum Eintrag, der am besten zur Aufgabe passt
export function AufgabenVideo({ ctx, it }) {
  const alle = useNachschlagewerk(ctx.store);
  const e = useMemo(() => eintraegeFuerAufgabe(alle, it, 1)[0], [alle, it]);
  return e ? <EintragVideos key={e.id} ctx={ctx} id={e.id} nurErstes /> : null;
}

function Material({ e, ctx }) {
  const liste = useMaterial(ctx, e.id);
  if (!liste.length) return null;
  return (
    <div className="lex-material">
      <h3>Mehr dazu</h3>
      <ul>
        {liste.map((m) => (
          <li key={m.url} className="lex-blatt">
            {m.art === 'video' ? (
              <Video url={m.url} titel={m.titel} direkt />
            ) : !m.art && istVideoDatei(m.url) ? (
              <MoodleVideo ctx={ctx} blatt={m} />
            ) : m.art ? (
              <a href={m.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={16} aria-hidden="true" /> {m.titel}
              </a>
            ) : (
              <>
                <span>
                  {m.titel} <small className="muted">Moodle{m.kurs ? ' ' + kursKurz(m.kurs) : ''}</small>
                </span>
                <BlattOeffnen ctx={ctx} blatt={m} knapp />
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Eintrag({ e, ctx, onUeben, eintraege, onOpen }) {
  const verwandt = useMemo(() => (!ctx || e.kennung ? [] : aufgabenZu(e, ctx.items, e.zeichen ? 500 : 50)), [e, ctx && ctx.items]);
  const liste = eintraege || NACHSCHLAGEWERK;
  const siehe = (e.siehe || []).map((id) => findeEintrag(liste, id)).filter(Boolean);
  const zeichen = (e.zeichen || []).map((id) => zeichenById[id]).filter(Boolean);
  return (
    <article className="eintrag">
      <h2>{e.titel}</h2>
      {e.fach && fachById[e.fach] && (
        <p className="muted small-text">
          {fachById[e.fach].name}
          {e.themen && e.themen.length && !zeichen.length ? ' · ' + e.themen.join(', ') : ''}
        </p>
      )}
      {e.grafik && <LexBild e={e} />}
      {e.fragen ? <Merkfragen fragen={e.fragen} /> : <Absaetze text={e.text} />}
      {zeichen.length > 0 && <ZeichenTafel key={e.id} zeichen={zeichen} onOpen={onOpen} />}
      {e.kennung && (
        <p className="muted small-text">
          Kennung für Aufgaben: <code>{e.kennung}</code>
        </p>
      )}
      {e.tabelle && <LexTabelle tabelle={e.tabelle} />}
      {ctx && <Material e={e} ctx={ctx} />}
      {siehe.length > 0 && onOpen && (
        <div className="nach-links">
          <BookMarked size={15} /> Siehe auch:
          {siehe.map((x) => (
            <button key={x.id} type="button" className="small link" onClick={() => onOpen(x)}>
              {x.titel}
            </button>
          ))}
        </div>
      )}
      {e.quelle && (
        /https?:\/\//.test(e.quelle) ? (
          <details className="src">
            <summary>
              Quelle: <QuellenKurz text={e.quelle} />
            </summary>
            <Quellen text={e.quelle} />
          </details>
        ) : (
          <p className="src">Quelle: {e.quelle}</p>
        )
      )}
      {verwandt.length > 0 && (
        <div className="eintrag-aufgaben">
          <span className="muted">
            Kommt in {verwandt.length} {verwandt.length === 1 ? 'Aufgabe' : 'Aufgaben'} vor.
          </span>
          {onUeben && (
            <button className="small" onClick={() => onUeben(e.titel, (e.zeichen ? [...verwandt].sort(() => Math.random() - 0.5) : verwandt).slice(0, 12))}>
              <Play size={15} /> Üben
            </button>
          )}
        </div>
      )}
    </article>
  );
}

// Seitenfenster rechts (am Handy über die ganze Breite). Esc schließt. „Siehe auch“ blättert im Fenster weiter.
// fest: Das Fenster steht am PC neben der Liste statt darüber, beide scrollen für sich.
export function NachschlagPanel({ eintrag, onClose, ctx, onUeben, eintraege, fest }) {
  const [weiter, setWeiter] = useState(null);
  const fenster = useRef(null);
  useEffect(() => setWeiter(null), [eintrag]);
  useEffect(() => void (fenster.current && fenster.current.scrollTo(0, 0)), [weiter]);
  useOhneScrollen(!!eintrag && !fest);
  // Ist der Eintrag kürzer als das Fenster, soll das Mausrad darüber nicht die Liste daneben scrollen
  useEffect(() => {
    const el = fenster.current;
    if (!fest || !el) return undefined;
    const rad = (ev) => el.scrollHeight <= el.clientHeight && !ev.ctrlKey && ev.preventDefault();
    el.addEventListener('wheel', rad, { passive: false });
    return () => el.removeEventListener('wheel', rad);
  }, [fest, !!eintrag]);
  useEffect(() => {
    const k = (ev) => ev.key === 'Escape' && !document.querySelector('.moodle-pdf') && onClose(); // erst das Arbeitsblatt schließen
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  if (!eintrag) return null;
  const e = weiter || eintrag;
  return (
    <>
      {!fest && <div className="panel-bg" onClick={onClose} />}
      <aside ref={fenster} className={'nach-panel' + (fest ? ' fest' : '')} role={fest ? 'complementary' : 'dialog'} aria-label={'Nachschlagen: ' + e.titel}>
        <button className="icon-btn panel-zu" aria-label="Schließen" onClick={onClose}>
          <X size={20} />
        </button>
        {weiter && (
          <button type="button" className="small link" onClick={() => setWeiter(null)}>
            ← {eintrag.titel}
          </button>
        )}
        <Eintrag e={e} ctx={ctx} onUeben={onUeben} eintraege={eintraege} onOpen={setWeiter} />
      </aside>
    </>
  );
}

// Knöpfe „Nachschlagen: …“ unter der Erklärung: verlinkte Einträge, passende Stichworte, sonst das Thema
export function NachschlagLinks({ ctx, it, text, onOpen }) {
  const alle = useNachschlagewerk(ctx.store);
  const treffer = it ? eintraegeFuerAufgabe(alle, it) : passendeEintraege(alle, text).slice(0, 4);
  if (!treffer.length) return null;
  return (
    <div className="nach-links">
      <BookMarked size={15} />
      {treffer.map((e) => (
        <button key={e.id} type="button" className="small link" onClick={() => onOpen(e)}>
          {e.titel}
        </button>
      ))}
    </div>
  );
}

const HERKUNFT = [
  ['alle', 'Alle'],
  ['eingebaut', 'Eingebaut'],
  ['server', 'Vom Server'],
  ['aufgaben', 'Aus Aufgaben'],
  ['moodle', 'Moodle'],
];

// Tab „Lexikon“: eingebaute Einträge, Server-Einträge und Begriffe und Themen aus allen Aufgaben
export function Nachschlagen({ ctx }) {
  const kuratiert = useNachschlagewerk(ctx.store);
  const alle = useMemo(() => lexikonGesamt(kuratiert, ctx.items), [kuratiert, ctx.items]);
  const [q, setQ] = useState('');
  const [herkunft, setHerkunft] = useState('alle');
  const [auf, setAuf] = useState(null);
  // Neben dem Eintrag wird die Liste schmaler und bricht um: den gewählten Eintrag im Blick behalten
  useEffect(() => {
    const el = auf && ctx.breit && document.querySelector('.lexikon .field.on');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [auf, ctx.breit]);
  const s = q.trim().toLowerCase();
  const gefiltert = herkunft === 'alle' ? alle : alle.filter((e) => e.herkunft === herkunft);
  const hits = s ? gefiltert.filter((e) => [e.titel, e.text, ...(e.stichworte || [])].some((x) => String(x || '').toLowerCase().includes(s))) : gefiltert;
  const zeichenHits = s.length >= 2 && (herkunft === 'alle' || herkunft === 'eingebaut') ? ZEICHEN.filter((z) => [z.name, z.aussehen, z.info, nummer(z)].some((x) => x.toLowerCase().includes(s))) : [];
  const tafeln = kuratiert.filter((e) => e.zeichen);
  const gruppen = [...lexikonFaecher().map((f) => [f.name, hits.filter((e) => e.fach === f.id && (s || !e.zeichen))]), ['Sonstiges', hits.filter((e) => !fachById[e.fach])]].filter(([, l]) => l.length);
  const zahl = (h) => (h === 'alle' ? alle.length : alle.filter((e) => e.herkunft === h).length);
  return (
    <div className={'stack-v lexikon' + (auf && ctx.breit ? ' mit-eintrag' : '')}>
      <h1 className="page">Lexikon</h1>
      <label className="suche">
        <Search size={18} />
        <input type="search" id="lex-suche" placeholder="Suchen, z. B. Feuerlöscher oder W012" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="ab-chips lex-herkunft" role="radiogroup" aria-label="Herkunft">
        {HERKUNFT.filter(([h]) => h === 'alle' || zahl(h)).map(([h, name]) => (
          <button key={h} role="radio" aria-checked={herkunft === h} className={'chip' + (herkunft === h ? ' an' : '')} onClick={() => setHerkunft(h)}>
            {name} <small>{zahl(h)}</small>
          </button>
        ))}
      </div>
      {!s && (herkunft === 'alle' || herkunft === 'eingebaut') && (
        <section className="card">
          <h2>Symbole und Piktogramme</h2>
          <div className="nach-liste tafel-liste">
            {tafeln.map((e) => (
              <button key={e.id} className={'field' + (auf && auf.id === e.id ? ' on' : '')} onClick={() => setAuf(e)}>
                <span className="tafel-bilder">
                  {e.zeichen.slice(1, 5).map((id) => (
                    <img key={id} src={svgUrl(zeichenById[id].svg)} alt="" loading="lazy" />
                  ))}
                </span>
                <span className="ti">{e.titel}</span>
                <span className="meta">{e.zeichen.length} Zeichen</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {zeichenHits.length > 0 && (
        <section className="card">
          <h2>Zeichen</h2>
          <ZeichenTafel zeichen={zeichenHits} onOpen={setAuf} abdecken={false} />
        </section>
      )}
      {gruppen.map(([name, l]) => (
        <section key={name} className="card">
          <h2>{name}</h2>
          <div className="nach-liste">
            {l.map((e) => (
              <button key={e.id} className={'field' + (e.art === 'thema' ? ' lex-thema' : '') + (auf && auf.id === e.id ? ' on' : '')} onClick={() => setAuf(e)}>
                <span className="ti">
                  {e.art === 'thema' ? 'Thema: ' : ''}
                  {e.titel}
                  {e.grafik || e.zeichen ? ' 🖼' : ''}
                  {hatVideo(e.id) ? ' ▶' : ''}
                </span>
                <span className="meta">
                  {e.herkunft === 'eingebaut' ? 'Eingebaut' : e.herkunft === 'server' ? 'Server' : e.herkunft === 'moodle' ? 'Moodle' : 'Aus Aufgaben'}
                  {e.stichworte && e.stichworte.length > 1 ? ' · ' + e.stichworte.slice(0, 3).join(', ') : ''}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {!hits.length && !zeichenHits.length && <p className="muted">Nichts gefunden.</p>}
      <NachschlagPanel fest={ctx.breit} eintrag={auf} ctx={ctx} eintraege={kuratiert} onUeben={(t, l) => (setAuf(null), ctx.startSession(t, l))} onClose={() => setAuf(null)} />
    </div>
  );
}
