import React, { useEffect, useState } from 'react';
import { ProfilBild } from '../components/ProfilBild.jsx';
import { Kalender } from '../components/Fortschritt.jsx';
import { berufById } from '../data/curriculum.js';
import { level } from '../gamification.js';
import { api } from '../server-api.js';
import { Card } from './ui.jsx';
import { Icon } from '../components/Icon.jsx';

// Profil einer befreundeten Person (GET /api/lernen/freunde/<id>): Bild, Serie, XP und Lerntage
export function FreundProfil({ id, breit }) {
  const [p, setP] = useState(null);
  const [fehler, setFehler] = useState('');
  const [versuch, setVersuch] = useState(0);
  useEffect(() => {
    let aktiv = true;
    setP(null);
    setFehler('');
    api('GET', `/api/lernen/freunde/${encodeURIComponent(id)}`).then(
      (x) => aktiv && setP(x),
      (e) => aktiv && setFehler(e.status !== 404 ? e.message : e.message === 'Not found' ? 'Profile brauchen Planer-Server 0.16.0 oder neuer.' : 'Dieses Profil sehen nur Freunde.'),
    );
    return () => {
      aktiv = false;
    };
  }, [id, versuch]);
  if (fehler)
    return (
      <Card>
        <p>{fehler}</p>
        <button onClick={() => setVersuch(versuch + 1)}>Noch mal versuchen</button>
      </Card>
    );
  if (!p) return <p className="muted">Profil wird geladen …</p>;
  return (
    <div className={breit ? 'spalten gleich' : 'stack-v'}>
      <div className="stack-v">
      <div className="profil-kopf">
        <ProfilBild avatar={p.avatar} groesse={120} />
        <div>
          <h1 className="page">{p.name}</h1>
          <p className="muted">
            Level {level(p.xp).level}
            {berufById[p.beruf] ? ` · ${berufById[p.beruf].name}` : ''}
          </p>
        </div>
      </div>
      <div className="profil-kacheln">
        <div className={'kachel' + (p.serie ? ' heiss' : '')}>
          <span className="kachel-icon flamme"><Icon name="flamme" /></span>
          <b>{p.serie}</b>
          <small>{p.serie === 1 ? 'Tag Serie' : 'Tage Serie'}</small>
        </div>
        <div className="kachel">
          <span className="kachel-icon"><Icon name="stern" /></span>
          <b>{p.xp.toLocaleString('de-DE')}</b>
          <small>XP gesamt</small>
        </div>
        <div className="kachel">
          <span className="kachel-icon"><Icon name="pokal" /></span>
          <b>{p.siege}</b>
          <small>{p.siege === 1 ? 'Spiel gewonnen' : 'Spiele gewonnen'}</small>
        </div>
      </div>
      </div>
      <Card className="woche-karte">
        <h2>Lerntage</h2>
        <Kalender days={p.tage} wochen={10} />
      </Card>
    </div>
  );
}
