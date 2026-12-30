import React, { useEffect, useRef, useState } from 'react';
import { Dices, Lock } from 'lucide-react';
import { TEILE, avatarNormal, teilFrei, zufallsAvatar } from '../antje/designer.js';
import { ProfilBild } from '../components/ProfilBild.jsx';
import { outfitVon } from '../data/sammelkarten.js';

const REITER = [
  { id: 'fell', titel: 'Fell', felder: ['fell'] },
  { id: 'gesicht', titel: 'Gesicht', felder: ['augen', 'mund', 'detail'] },
  { id: 'kopf', titel: 'Kopf', felder: ['kopf', 'kopfFarbe', 'brille'] },
  { id: 'kleidung', titel: 'Kleidung', felder: ['oberteil', 'oberteilFarbe', 'haende'] },
  { id: 'grund', titel: 'Hintergrund', felder: ['grund'] },
];
// Farben nur zeigen, wenn das passende Teil an ist
const FARBE_ZU = { kopfFarbe: 'kopf', oberteilFarbe: 'oberteil' };

function Feld({ feld, avatar, sammlung, onWahl, onZu }) {
  const t = TEILE[feld];
  const zu = FARBE_ZU[feld];
  if (zu && TEILE[zu].teile[avatar[zu]].farbe !== feld) return null;
  const farben = Object.values(t.teile)[0].farbfeld;
  return (
    <section>
      <h2>{t.titel}</h2>
      <div className={farben ? 'designer-farben' : 'designer-teile'} role="group" aria-label={t.titel}>
        {Object.entries(t.teile).map(([id, x]) => {
          const frei = teilFrei(feld, id, sammlung);
          const an = avatar[feld] === id;
          if (farben) return <button key={id} className="designer-farbe" style={{ background: x.farbfeld }} aria-pressed={an} aria-label={x.titel} title={x.titel} onClick={() => onWahl(feld, id)} />;
          return (
            <button key={id} className={'designer-teil' + (frei ? '' : ' zu')} aria-pressed={an} aria-label={frei ? x.titel : `${x.titel}, noch nicht gefunden`} onClick={() => (frei ? onWahl(feld, id) : onZu(x))}>
              <ProfilBild avatar={{ ...avatar, [feld]: id }} groesse={0} />
              <small>{x.titel}</small>
              {!frei && <Lock className="designer-schloss" size={18} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Eigene Antje als Profilbild. Kleidung mit Schloss kommt aus den Truhen (sammlung['outfit:…']).
export function AntjeDesigner({ ctx }) {
  const { settings } = ctx.data;
  const sammlung = settings.sammlung || {};
  const [avatar, setAvatar] = useState(() => avatarNormal(settings.avatar));
  const [reiter, setReiter] = useState('fell');
  const [hinweis, setHinweis] = useState('');
  const geaendert = JSON.stringify(avatar) !== JSON.stringify(avatarNormal(settings.avatar));

  // Verlassen speichert auch, damit keine Gestaltung verloren geht
  const offen = useRef(null);
  offen.current = geaendert ? avatar : null;
  useEffect(
    () => () => {
      if (offen.current) ctx.store.putSettings({ avatar: offen.current });
    },
    [],
  );

  const waehlen = (feld, id) => {
    setHinweis('');
    setAvatar((a) => ({ ...a, [feld]: id }));
  };
  return (
    <div className="designer">
      <div className="designer-buehne">
        <ProfilBild avatar={avatar} name="Deine Antje" groesse={0} className="designer-bild" />
        <div className="designer-knoepfe">
          <button onClick={() => (setHinweis(''), setAvatar(zufallsAvatar(sammlung)))}>
            <Dices size={18} /> Zufall
          </button>
          <button className="primary" onClick={() => (ctx.store.putSettings({ avatar }), ctx.go('profil'))}>
            Fertig
          </button>
        </div>
        <p className="designer-hinweis" role="status">
          {hinweis}
        </p>
      </div>
      <div>
        <div className="designer-reiter" role="group" aria-label="Was möchtest du ändern?">
          {REITER.map((r) => (
            <button key={r.id} aria-pressed={reiter === r.id} onClick={() => (setHinweis(''), setReiter(r.id))}>
              {r.titel}
            </button>
          ))}
        </div>
        {REITER.find((r) => r.id === reiter).felder.map((f) => (
          <Feld key={f} feld={f} avatar={avatar} sammlung={sammlung} onWahl={waehlen} onZu={(x) => setHinweis(`🔒 ${x.titel}: Finde „${outfitVon(x.truhe).titel}“ in einer Truhe.`)} />
        ))}
      </div>
    </div>
  );
}
