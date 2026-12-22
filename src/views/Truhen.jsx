import React, { useMemo, useState } from 'react';
import { lernweg } from '../auswahl.js';
import { pfadAbschnitte } from '../pfad.js';
import { spielstand } from '../gamification.js';
import { alleTruhen, belohnungText } from '../truhen.js';
import { TruheBild } from '../components/TruheBild.jsx';
import { TruheDialog } from '../components/Truhe.jsx';

// Sammlung im Profil: je Lernfeld eine Truhe. Geöffnet wird im Lernpfad, hier sieht man nach, was drin war.
export function Truhen({ ctx }) {
  const { data, items } = ctx;
  const [wahl, setWahl] = useState(null);
  const truhen = useMemo(() => {
    const progress = spielstand(data.settings, data.days).pathProgress;
    return alleTruhen(pfadAbschnitte(items, data, { weg: lernweg(items, data), progress }), data.settings);
  }, [items, ctx.store.version]);
  const auf = truhen.filter((t) => t.eintrag).length;
  return (
    <>
      <p className="muted">
        {auf} von {truhen.length} geöffnet. In jedem Lernfeld wartet eine Truhe, sie geht auf, wenn alle Knoten davor geschafft sind.
      </p>
      <ul className="truhen-raster">
        {truhen.map((t) => {
          const bereit = !t.eintrag && t.k.zustand === 'offen';
          const innen = (
            <>
              <TruheBild zustand={t.eintrag ? 'offen' : bereit ? 'bereit' : 'zu'} />
              <b>{t.label}</b>
              <small>{t.titel}</small>
              <small>{t.eintrag ? (t.eintrag.inhalt || []).map((b) => belohnungText(b).titel).join(', ') : bereit ? 'Bereit, im Lernpfad öffnen' : `${t.geschafft} von ${t.gesamt} geschafft`}</small>
            </>
          );
          return (
            <li key={t.k.id} className={bereit ? 'bereit' : ''}>
              {t.eintrag || bereit ? <button onClick={() => (t.eintrag ? setWahl(t) : ctx.go('heute'))}>{innen}</button> : <div className="truhen-zelle">{innen}</div>}
            </li>
          );
        })}
      </ul>
      {wahl && <TruheDialog label={wahl.label} eintrag={wahl.eintrag} settings={data.settings} onClose={() => setWahl(null)} />}
    </>
  );
}
