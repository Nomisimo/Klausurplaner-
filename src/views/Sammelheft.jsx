import React, { useState } from 'react';
import { KARTEN, OUTFITS } from '../data/sammelkarten.js';
import { STICKER } from '../data/sticker.js';
import { VORRAT, REGELN, TRUHEN, vorratVon } from '../truhen.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { KarteDialog, KarteKlein } from '../components/HoloKarte.jsx';
import { Truhen } from './Truhen.jsx';

function Bereich({ titel, art, liste, hat, children, an, onWahl, hinweis }) {
  return (
    <section>
      <h2>
        {titel} <small className="muted">{liste.filter((x) => hat[`${art}:${x.id}`]).length} von {liste.length}</small>
      </h2>
      {hinweis && <p className="muted">{hinweis}</p>}
      <ul className="heft-raster">
        {liste.map((x) =>
          hat[`${art}:${x.id}`] ? (
            <li key={x.id} className={an === x.id ? 'an' : ''}>
              <button aria-pressed={an === undefined ? undefined : an === x.id} onClick={onWahl && (() => onWahl(x))}>
                {x.bild ? <img src={x.bild} alt="" /> : <AntjeFigur id={x.motiv} />}
                {x.titel || x.name}
              </button>
            </li>
          ) : (
            <li key={x.id}>
              <div className="leer">
                <span className="frage">?</span>
                Fehlt noch
              </div>
            </li>
          ),
        )}
      </ul>
      {children}
    </section>
  );
}

export function Sammelheft({ ctx }) {
  const { settings } = ctx.data;
  const hat = settings.sammlung || {};
  const [karte, setKarte] = useState(null);
  return (
    <>
      <section>
        <h2>
          Sammelkarten <small className="muted">{KARTEN.filter((k) => hat[`karte:${k.id}`]).length} von {KARTEN.length}</small>
        </h2>
        <p className="muted">Antippen, hin und her kippen und umdrehen. Hinten steht der Merkspruch.</p>
        <ul className="karten-raster">
          {KARTEN.map((k, i) => (
            <li key={k.id}>
              {hat[`karte:${k.id}`] ? (
                <KarteKlein karte={k} n={i} onClick={() => setKarte(k)} />
              ) : (
                <div className="fehlt">
                  <span>?</span>
                  {k.selten ? '★ Holo' : 'Fehlt noch'}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      <Bereich
        titel="Outfits"
        art="outfit"
        liste={OUTFITS}
        hat={hat}
        an={settings.outfit || ''}
        onWahl={(o) => ctx.store.putSettings({ outfit: settings.outfit === o.id ? '' : o.id })}
        hinweis="Antippen zieht Antje um, noch einmal antippen zieht es wieder aus."
      />
      {STICKER.length > 0 && <Bereich titel="Sticker" art="sticker" liste={STICKER} hat={hat} />}
      <section className="heft-vorrat">
        <h2>Vorrat</h2>
        <ul className="belohnungen">
          {Object.entries(VORRAT).map(([art, v]) => (
            <li key={art}>
              <span className="belohnung-symbol" aria-hidden="true">
                {v.symbol}
              </span>
              <span>
                <b>
                  {vorratVon(settings, art)} × {v.titel}
                </b>
                <small>
                  {v.text} Höchstens {REGELN.maxVorrat[art]}.
                </small>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Große Truhen</h2>
        <Truhen ctx={ctx} />
        <p className="muted klein">
          Dazu gibt es eine {TRUHEN.klein.name} für jedes geschaffte Tagesziel und eine {TRUHEN.mittel.name} alle {REGELN.serieAlle} Tage Serie.
        </p>
      </section>
      {karte && <KarteDialog karte={karte} onClose={() => setKarte(null)} />}
    </>
  );
}
