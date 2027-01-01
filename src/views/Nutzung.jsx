import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Monitor, Smartphone, Loader2, Bell } from 'lucide-react';
import { ProfilBild } from '../components/ProfilBild.jsx';
import { Kalender } from '../components/Fortschritt.jsx';
import { fieldById, fieldLabel } from '../data/curriculum.js';
import { level } from '../gamification.js';
import { api } from '../server-api.js';
import { ZEITRAEUME, SORTIERUNG, zahl, zeitText, anteile, quote, wannText, geraetInfo, rolleText, nutzerListe } from '../nutzung.js';
import { Card } from './ui.jsx';
import { useZurueck } from '../zurueck.js';

// Nur für Super-Admins. Der Server prüft das bei jeder Abfrage selbst.

function useLaden(pfad) {
  const [stand, setStand] = useState({});
  const [versuch, setVersuch] = useState(0);
  useEffect(() => {
    let aktiv = true;
    setStand((s) => ({ ...s, laedt: true, fehler: '' }));
    api('GET', pfad).then(
      (daten) => aktiv && setStand({ daten }),
      (e) => aktiv && setStand({ fehler: e.message }),
    );
    return () => {
      aktiv = false;
    };
  }, [pfad, versuch]);
  return { ...stand, nochmal: () => setVersuch(versuch + 1) };
}

const Fehler = ({ l }) => (
  <Card>
    <p className="error">{l.fehler}</p>
    <button onClick={l.nochmal}>Noch mal versuchen</button>
  </Card>
);

function Kachel({ titel, wert, info }) {
  return (
    <div className="nz-kachel">
      <small>{titel}</small>
      <b>{wert}</b>
      {info && <small>{info}</small>}
    </div>
  );
}

// Richtig, nicht richtig und „Weiß ich nicht“ als ein Balken mit Zahlen darunter
function Erfolg({ werte }) {
  const a = anteile(werte);
  if (!a) return <p className="muted">Noch keine Aufgaben in dieser Zeit.</p>;
  const teile = [
    ['richtig', 'Richtig', a.richtig],
    ['falsch', 'Nicht richtig', a.falsch],
    ['passe', '„Weiß ich nicht“', a.passe],
  ];
  return (
    <div className="nz-erfolg">
      <div className="nz-balken" aria-hidden="true">
        {teile.map(([id, , t]) => (t.n ? <i key={id} className={id} style={{ flexGrow: t.n }} /> : null))}
      </div>
      <ul>
        {teile.map(([id, titel, t]) => (
          <li key={id}>
            <i className={id} aria-hidden="true" />
            <b>{t.p} %</b>
            <span>{titel}</span>
            <small className="muted">{zahl(t.n)}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Ein Balken je Tag. Antippen zeigt Datum und Wert. Tage mit zu wenigen Personen sind schraffiert.
function Tage({ titel, tage, feld, text }) {
  const [tag, setTag] = useState(null);
  const top = Math.max(1, ...tage.map((t) => t[feld] || 0));
  const w = tage.find((t) => t.tag === tag) || tage[tage.length - 1];
  const d = (t, opt) => new Date(t.tag + 'T12:00').toLocaleDateString('de-DE', opt);
  const lang = (t) => `${d(t, { weekday: 'short', day: 'numeric', month: 'long' })}: ${t.verdeckt ? 'zu wenige Personen für eine Zahl' : text(t[feld], t)}`;
  const viele = tage.length > 10;
  return (
    <div>
      <h3>{titel}</h3>
      <div className="tage-balken nz-tage" role="group" aria-label={titel} style={{ gridTemplateColumns: `repeat(${tage.length}, minmax(0, 1fr))` }}>
        {tage.map((t, i) => (
          <button key={t.tag} className={t === w ? 'gewaehlt' : ''} aria-pressed={t === w} aria-label={lang(t)} title={lang(t)} onClick={() => setTag(t.tag)}>
            <span className="tb-flaeche">{t.verdeckt ? <i className="verdeckt" /> : t[feld] > 0 && <i style={{ height: `${(t[feld] / top) * 100}%` }} />}</span>
            {viele ? <small>{(tage.length - 1 - i) % 7 === 0 ? d(t, { day: 'numeric', month: 'numeric' }) : '\u00a0'}</small> : <small>{d(t, { weekday: 'short' }).replace('.', '')}</small>}
          </button>
        ))}
      </div>
      <p className="ablesen" aria-live="polite">
        {lang(w)}
      </p>
    </div>
  );
}

const aufgabenText = (n) => `${zahl(n)} ${n === 1 ? 'Aufgabe' : 'Aufgaben'}`;

export function Nutzung() {
  const [zeitraum, setZeitraum] = useState('heute');
  const l = useLaden(`/api/lernen/nutzung?zeitraum=${zeitraum}`);
  const d = l.daten;
  const z = ZEITRAEUME.find((x) => x.id === (d ? d.zeitraum : zeitraum));
  return (
    <>
      <div className="nz-kopf">
        <h2>Nutzung der App</h2>
        <p className="muted">Alle zusammen, ohne Namen.</p>
      </div>
      <div className="nz-wahl" role="group" aria-label="Zeitraum">
        {ZEITRAEUME.map((x) => (
          <button key={x.id} className={x.id === zeitraum ? 'on' : ''} aria-pressed={x.id === zeitraum} onClick={() => setZeitraum(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      {l.fehler ? (
        <Fehler l={l} />
      ) : !d ? (
        <p className="muted">Wird geladen …</p>
      ) : (
        <div className="stack-v" style={l.laedt ? { opacity: 0.5 } : undefined} aria-busy={!!l.laedt}>
          <Zahlen d={d} z={z} />
        </div>
      )}
    </>
  );
}

function Zahlen({ d, z }) {
  const datum = (t) => new Date(t + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
  const spanne = d.von === d.bis ? datum(d.bis) : `${datum(d.von)} bis ${datum(d.bis)}`;
  if (d.zuWenige)
    return (
      <Card>
        <p>
          <b>{spanne}</b>
        </p>
        <p className="muted">
          Hier haben weniger als {d.min} Personen gelernt. Damit niemand zu erkennen ist, gibt es Zahlen erst ab {d.min} Personen. Einzelne Konten stehen unter „Alle Nutzer“.
        </p>
      </Card>
    );
  const g = d.gesamt;
  const v = d.vorher;
  const w = d.gewichtet;
  const davor = (text) => (v ? `${text} ${z.davor}` : 'kein Vergleich möglich');
  const vq = v && anteile(v);
  return (
    <>
      <p className="muted nz-spanne">{spanne}</p>
      <div className="nz-kacheln">
        <Kachel titel="Gelernt" wert={g.sek ? zeitText(g.sek) : '–'} info={!g.sek ? 'noch nicht gemessen' : g.zeitAnteil < 0.95 ? `gemessen bei ${Math.round(g.zeitAnteil * 100)} % der Aufgaben` : v && v.zeitAnteil >= 0.95 ? davor(zeitText(v.sek)) : 'im Zeitraum'} />
        <Kachel titel="Aufgaben" wert={zahl(g.n + g.passe)} info={davor(zahl(v && v.n + v.passe))} />
        <Kachel titel="Personen" wert={zahl(g.personen)} info={davor(zahl(v && v.personen))} />
        <Kachel titel="Neu gewichtet" wert={zahl(w.aufgaben)} info={w.seit > d.von ? `gezählt seit ${datum(w.seit)}` : v && v.gewichtet !== null ? davor(zahl(v.gewichtet)) : 'Aufgaben'} />
      </div>
      <Card>
        <h2>Erfolg bei den Aufgaben</h2>
        <Erfolg werte={g} />
        {vq && (
          <p className="muted nz-fuss">
            Richtig {z.davor}: {vq.richtig.p} %
          </p>
        )}
      </Card>
      {d.verlauf.length > 0 && (
        <Card className="nz-verlauf">
          <h2>Verlauf</h2>
          <Tage titel="Aufgaben pro Tag" tage={d.verlauf.map((t) => ({ ...t, alle: t.n + t.passe }))} feld="alle" text={aufgabenText} />
          {g.sek > 0 && <Tage titel="Lernzeit pro Tag" tage={d.verlauf} feld="sek" text={(sek, t) => (!sek && t.n + t.passe ? 'nicht gemessen' : zeitText(sek))} />}
          {d.verlauf.some((t) => t.verdeckt) && <p className="muted">Schraffiert: zu wenige Personen, um eine Zahl zu zeigen.</p>}
        </Card>
      )}
      <Card>
        <h2>Lernfelder, schwächste zuerst</h2>
        {d.lernfelder.length ? (
          <>
            <p className="muted">Wie oft die letzte Antwort zu einer Aufgabe richtig war.</p>
            <ul className="nz-felder">
              {d.lernfelder.map((f) => {
                const feld = fieldById[f.lf];
                const p = Math.round((f.ok / f.n) * 100);
                return (
                  <li key={f.lf}>
                    <span>{feld ? (feld.nr ? `${fieldLabel(feld)} ${feld.title}` : feld.title) : f.lf}</span>
                    <b>{p} %</b>
                    <div className="bar" aria-hidden="true">
                      <i style={{ width: p + '%' }} />
                    </div>
                    <small className="muted">{aufgabenText(f.n)}</small>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="muted">Noch kein Lernfeld mit mindestens {d.min} Personen.</p>
        )}
      </Card>
      <Card>
        <h2>Neu gewichtete Aufgaben</h2>
        {w.aufgaben ? (
          <p>
            {aufgabenText(w.aufgaben)}, davon <b>{zahl(w.schwerer)}</b> schwerer und <b>{zahl(w.leichter)}</b> leichter als vorher.
          </p>
        ) : (
          <p>Keine in dieser Zeit.</p>
        )}
        <p className="muted">Der Server passt die Schwierigkeit an, wenn jemand antwortet. Das zählt nur bei Personen, die im Lernmodell „Anonym helfen“ eingeschaltet haben.</p>
      </Card>
    </>
  );
}

export function Nutzer() {
  const l = useLaden('/api/lernen/nutzer');
  const [suche, setSuche] = useState('');
  const [sortierung, setSortierung] = useState('aktiv');
  const [offen, setOffen] = useState(null);
  const oeffne = (id) => {
    setOffen(id);
    scrollTo(0, 0);
  };
  if (l.fehler) return <Fehler l={l} />;
  if (!l.daten)
    return (
      <p className="muted">
        <Loader2 size={16} className="spin" /> Wird geladen …
      </p>
    );
  const alle = l.daten.nutzer;
  const k = offen && alle.find((x) => x.id === offen);
  if (k) return <Person k={k} zurueck={() => oeffne(null)} />;
  const liste = nutzerListe(alle, { suche, sortierung });
  return (
    <>
      <div className="nz-kopf">
        <h2>Alle Nutzer</h2>
        <p className="muted">
          {alle.length} {alle.length === 1 ? 'Konto' : 'Konten'}, {alle.filter((x) => x.woche.n + x.woche.passe > 0).length} haben in den letzten 7 Tagen gelernt.
        </p>
      </div>
      <div className="nz-filter">
        <input type="search" placeholder="Name suchen" aria-label="Name suchen" value={suche} onChange={(e) => setSuche(e.target.value)} />
        <select aria-label="Sortieren" value={sortierung} onChange={(e) => setSortierung(e.target.value)}>
          {Object.entries(SORTIERUNG).map(([id, s]) => (
            <option key={id} value={id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      {!liste.length && <p className="muted">Niemand gefunden.</p>}
      <ul className="ios-liste nz-nutzer">
        {liste.map((x) => (
          <li key={x.id}>
            <button onClick={() => oeffne(x.id)}>
              <ProfilBild avatar={x.avatar} groesse={40} />
              <span className="grow">
                <b>{x.name}</b>
                <small className="muted">
                  {x.zuletztGelernt ? `Gelernt: ${wannText(x.zuletztGelernt)}` : 'Noch nicht gelernt'} · {x.geraete.length} {x.geraete.length === 1 ? 'Gerät' : 'Geräte'}
                </small>
              </span>
              <span className="nz-rechts">
                <b>{zahl(x.monat.n + x.monat.passe)}</b>
                <small className="muted">in 30 Tagen</small>
              </span>
              <ChevronRight size={18} className="muted" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Person({ k, zurueck }) {
  useZurueck(zurueck);
  const zeilen = [
    ['Heute', k.heute],
    ['7 Tage', k.woche],
    ['30 Tage', k.monat],
    ['Gesamt', k.gesamt],
  ];
  return (
    <>
      <button className="link back" onClick={zurueck}>
        <ChevronLeft size={18} /> Alle Nutzer
      </button>
      <div className="profil-kopf">
        <ProfilBild avatar={k.avatar} groesse={72} />
        <div>
          <h2>{k.name}</h2>
          <p className="muted">
            {rolleText(k)} · dabei seit {wannText(k.erstellt)}
          </p>
        </div>
      </div>
      <div className="nz-kacheln">
        <Kachel titel="Serie" wert={`${k.serie} ${k.serie === 1 ? 'Tag' : 'Tage'}`} />
        <Kachel titel="Level" wert={level(k.xp).level} info={`${zahl(k.xp)} XP`} />
        <Kachel titel="Geübt" wert={zahl(k.geuebt)} info="verschiedene Aufgaben" />
        <Kachel titel="Sterne vergeben" wert={zahl(k.sterne.anzahl)} info={k.sterne.anzahl ? `im Schnitt ${String(k.sterne.schnitt).replace('.', ',')}` : ''} />
      </div>
      <Card>
        <h2>Statistik</h2>
        <table className="nz-tabelle">
          <thead>
            <tr>
              <th scope="col">Zeit</th>
              <th scope="col">Aufgaben</th>
              <th scope="col">Richtig</th>
              <th scope="col">Lernzeit</th>
            </tr>
          </thead>
          <tbody>
            {zeilen.map(([titel, w]) => (
              <tr key={titel}>
                <th scope="row">{titel}</th>
                <td>{zahl(w.n + w.passe)}</td>
                <td>{quote(w)}</td>
                <td>{w.sek ? zeitText(w.sek) : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {k.gesamt.n > 0 && !k.gesamt.sek && <p className="muted nz-fuss">Lernzeit wird erst gemessen, wenn diese Person die neue App-Version nutzt.</p>}
      </Card>
      <Card>
        <h2>Lerntage</h2>
        <Kalender days={k.tage} wochen={10} />
      </Card>
      <Card>
        <h2>Geräte</h2>
        {k.geraete.length ? (
          <ul className="nz-geraete">
            {k.geraete.map((g, i) => {
              const Icon = /iPhone|iPad|Android/.test(g.name) ? Smartphone : Monitor;
              return (
                <li key={i}>
                  <Icon size={20} className="muted" />
                  <span className="grow">
                    <b>{g.name}</b>
                    <small className="muted">{geraetInfo(g)}</small>
                  </span>
                  <small className="muted">{g.zuletzt ? `aktiv: ${wannText(g.zuletzt)}` : ''}</small>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">Auf keinem Gerät angemeldet.</p>
        )}
        {k.mitteilungen.length > 0 && (
          <p className="muted nz-fuss">
            <Bell size={14} /> Mitteilungen an: {k.mitteilungen.map((g) => g.name).join(' · ')}
          </p>
        )}
      </Card>
    </>
  );
}
