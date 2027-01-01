import React, { useState } from 'react';
import { karten, outfitsZeigen } from '../data/sammelkarten.js';
import { STICKER } from '../data/sticker.js';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { KarteDialog, KarteKlein } from '../components/HoloKarte.jsx';
import { Icon } from '../components/Icon.jsx';

function Bereich({ titel, art, liste, hat, children, an, onWahl }) {
  return (
    <section>
      <h2 className="liste-gruppe mit-knopf">
        {titel} <small className="muted">{liste.filter((x) => hat[`${art}:${x.id}`]).length}/{liste.length}</small>
      </h2>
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
  const liste = karten(); // nur die des gewählten Berufs, gesammelte aus dem anderen bleiben gespeichert
  const [karte, setKarte] = useState(null);
  return (
    <>
      <section>
        <h2 className="liste-gruppe mit-knopf">
          Karten <small className="muted">{liste.filter((k) => hat[`karte:${k.id}`]).length}/{liste.length}</small>
        </h2>
        <ul className="karten-raster">
          {liste.map((k, i) => (
            <li key={k.id}>
              {hat[`karte:${k.id}`] ? (
                <KarteKlein karte={k} n={i} onClick={() => setKarte(k)} />
              ) : (
                <div className="fehlt">
                  <span>?</span>
                  {k.selten && <Icon name="stern" label="selten" />}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      <Bereich
        titel="Outfits"
        art="outfit"
        liste={outfitsZeigen(hat)}
        hat={hat}
        an={settings.outfit || ''}
        onWahl={(o) => ctx.store.putSettings({ outfit: settings.outfit === o.id ? '' : o.id })}
      />
      {STICKER.length > 0 && <Bereich titel="Sticker" art="sticker" liste={STICKER} hat={hat} />}
      {karte && <KarteDialog karte={karte} onClose={() => setKarte(null)} />}
    </>
  );
}
