import React, { useEffect, useState } from 'react';
import { Loader2, Undo2 } from 'lucide-react';
import { api } from '../server-api.js';
import { FELD_NAMEN, GRAFIK_FELDER, alsText, wortVergleich, wertGleich } from '../unterschied.js';
import { safeSvg } from '../importformat.js';
import { svgUrl } from './Grafik.jsx';

export const zeitText = (z) => (z ? new Date(z).toLocaleString('de-DE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');

// Ein Feld im Vergleich: Grafiken nebeneinander, Texte Wort für Wort
export function FeldDiff({ feld, alt, neu }) {
  if (GRAFIK_FELDER.includes(feld)) {
    const Bild = ({ svg, name }) => (
      <figure>
        <figcaption>{name}</figcaption>
        {svg ? safeSvg(svg) ? <img src={svgUrl(svg)} alt={`${FELD_NAMEN[feld]} ${name.toLowerCase()}`} /> : <p className="error">Kein sauberes SVG</p> : <p className="muted">keine</p>}
      </figure>
    );
    return (
      <div className="diff">
        <small className="muted">{FELD_NAMEN[feld]}</small>
        <div className="diff-bilder">
          <Bild svg={alt} name="Vorher" />
          <Bild svg={neu} name="Nachher" />
        </div>
      </div>
    );
  }
  return (
    <div className="diff">
      <small className="muted">{FELD_NAMEN[feld] || feld}</small>
      <p className="pre">
        {wortVergleich(alsText(feld, alt), alsText(feld, neu)).map((t, i) => (t.art === 'weg' ? <del key={i}>{t.text}</del> : t.art === 'neu' ? <ins key={i}>{t.text}</ins> : <span key={i}>{t.text}</span>))}
      </p>
    </div>
  );
}

// felder: { feld: { alt, neu } }
export function Unterschiede({ felder }) {
  const liste = Object.entries(felder || {}).filter(([, w]) => !wertGleich(w.alt, w.neu));
  if (!liste.length) return <p className="muted">Kein Unterschied zum jetzigen Stand.</p>;
  return (
    <div className="vorschlag">
      {liste.map(([f, w]) => (
        <FeldDiff key={f} feld={f} alt={w.alt} neu={w.neu} />
      ))}
    </div>
  );
}

const ART = { neu: 'Neu angelegt', aendern: 'Geändert', verbergen: 'Verborgen', zeigen: 'Wieder gezeigt', loeschen: 'Server-Fassung entfernt' };
export const verlaufTitel = (z) => ART[z.art] || z.art;
export const pfadZuZiel = (ziel) => ziel.split(':').map(encodeURIComponent).join('/');

export function VerlaufKopf({ z }) {
  return (
    <>
      <b>
        {verlaufTitel(z)}
        {z.version ? `, Version ${z.version}` : ''}
      </b>
      <br />
      <small className="muted">
        {zeitText(z.zeit)} · von {z.von}
        {z.bearbeitet ? `, überarbeitet von ${z.bearbeitet}` : ''}
        {z.freigabe ? ` · freigegeben von ${z.freigabe}` : ''}
        {z.zurueckgesetzt ? ' · Lernstand zurückgesetzt' : ''}
      </small>
      {z.notiz && <p className="pre notiz">{z.notiz}</p>}
    </>
  );
}

// Verlauf eines Inhalts mit allen Unterschieden. onDavor lädt den Stand vor einer Änderung in den Editor.
export function VerlaufListe({ ziel, onDavor }) {
  const [liste, setListe] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api('GET', '/api/lernen/verlauf/' + pfadZuZiel(ziel)).then(setListe, (e) => setErr(e.message));
  }, [ziel]);
  if (err) return <p className="error">{err}</p>;
  if (!liste) return <Loader2 className="spin" size={18} />;
  if (!liste.length) return <p className="muted">Noch keine Änderungen.</p>;
  return (
    <ul className="verlauf-liste">
      {liste.map((z) => (
        <li key={z.id}>
          <VerlaufKopf z={z} />
          {z.frueher && <p className="muted">Aus der Zeit vor dem Verlauf, die alten Werte sind nicht gespeichert.</p>}
          {z.art === 'aendern' && !z.frueher && <Unterschiede felder={z.felder} />}
          {onDavor && z.art === 'aendern' && !z.frueher && (
            <button type="button" className="small" onClick={() => onDavor(z, liste)}>
              <Undo2 size={15} /> Stand davor laden
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
