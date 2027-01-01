import React, { useState } from 'react';
import { Shuffle } from 'lucide-react';
import { fx, groesse } from './Formel.jsx';
import { ergebnisAus, zeigeErgebnis } from '../ergebnis.js';
import { fieldById, fieldLabel } from '../data/curriculum.js';
import { istDynamisch, standardWerte, instanz, ziehe, rechneNeu } from '../dynamisch.js';
import { Grafik } from './Grafik.jsx';
import { OptionInhalt, mcKlasse } from './OptionInhalt.jsx';
import { Beschriften } from './Beschriften.jsx';
import { PaarListe, Verbinden } from './Verbinden.jsx';
import { Quellen } from './Quellen.jsx';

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
          <p className="pre">{fx(it.kontext)}</p>
        </div>
      )}
      <h1 className="q">{it.q || '…'}</h1>
      <Grafik it={it} />
      {it.type === 'beschriften' && it.bild && it.felder && <Beschriften key={JSON.stringify(it.felder)} it={it} fertig loesungZeigen onPruefen={() => {}} />}
      {it.type === 'verbinden' && it.paare && <Verbinden key={JSON.stringify([it.paare, it.options])} it={it} fertig loesungZeigen onPruefen={() => {}} />}
      {it.type === 'mc' && (
        <div className={mcKlasse(it)}>
          {(it.options || []).map((o, i) => (
            <button key={i} disabled className={o === it.a ? 'right' : 'dim'}>
              <span className="key">{i + 1}</span> <OptionInhalt it={it} o={o} geloest />
            </button>
          ))}
        </div>
      )}
      {erg && (
        <div className="ergebnis">
          <label>
            Dein Ergebnis{erg.groesse && <> für {groesse(erg.groesse)}</>}
            {erg.einheit ? ` in ${erg.einheit}` : ''}
          </label>
          <p className="muted">
            Richtig ist {zeigeErgebnis(erg)} (±{Math.round((erg.toleranz ?? 0.02) * 100)} %)
          </p>
        </div>
      )}
      <div className="solution">
        <b>{it.type === 'open' ? 'Musterlösung' : 'Lösung'}</b>
        {it.type === 'verbinden' && it.paare ? <PaarListe paare={it.paare} /> : <p className="pre">{it.a || '…'}</p>}
        {it.bildLoesung && <Grafik it={it} loesung />}
        {it.erkl && <p className="pre muted">{fx(it.erkl)}</p>}
        {it.quelle && (
          <div className="src">
          Quelle
          <Quellen text={it.quelle} />
        </div>
        )}
      </div>
    </aside>
  );
}
