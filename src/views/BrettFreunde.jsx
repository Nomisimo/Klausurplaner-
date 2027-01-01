import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../server-api.js';
import { useAsync, Status } from './ui.jsx';
import { Rahmen, Ende, verbuchen, useNachladen } from './Spiel.jsx';
import { Rangliste } from './Freunde.jsx';
import { TITEL, useFiguren, Spielstand, Dran, FrageFeld, Ereignis } from './Brettspiel.jsx';
import { Brett, FigurBild, Wuerfel, FIGUR_IDS, warte } from '../components/Brett.jsx';
import { TruheDialog } from '../components/Truhe.jsx';
import { ruhig, trefferKlang } from '../components/SpielBuehne.jsx';
import { klang } from '../klang.js';
import { restzeit } from '../spiele.js';
import { ZIEL, PANNEN, platzierung, anfang, naechsterZug } from '../brettspiel.js';

// Welche Züge dieses Gerät schon gezeigt hat: { Spiel: Nummer }
const GESEHEN = 'brettspiel-gesehen';
function gesehen() {
  try {
    return JSON.parse(localStorage.getItem(GESEHEN)) || {};
  } catch (e) {
    return {};
  }
}
function merken(id, nr) {
  try {
    const { [id]: alt, ...rest } = gesehen();
    localStorage.setItem(GESEHEN, JSON.stringify(Object.fromEntries([...Object.entries(rest).slice(-29), [id, nr]])));
  } catch (e) {
    /* ohne Speicher werden die Züge seit dem eigenen letzten noch mal gezeigt */
  }
}

// Brettspiel gegen Freunde, jede Person am eigenen Gerät. Der Server würfelt und wertet, hier werden die Züge gezeigt.
export function BrettFreunde({ ctx, id, onClose }) {
  const [spiel, setSpiel] = useState(null);
  const a = useAsync();
  const laden = () => a.run(async () => setSpiel(await api('GET', `/api/lernen/spiele/${id}`)));
  useEffect(() => {
    laden();
  }, []);
  if (!spiel)
    return (
      <Rahmen art="brett" titel={TITEL} onZu={onClose}>
        {a.err ? (
          <>
            <Status a={a} />
            <button onClick={laden}>Nochmal versuchen</button>
          </>
        ) : (
          <p className="muted">Lädt …</p>
        )}
      </Rahmen>
    );
  return <Partie ctx={ctx} spiel={spiel} setSpiel={setSpiel} onClose={onClose} />;
}

// Ein Satz dazu, was bei den anderen passiert
function satz(z, name) {
  if (z.art === 'leiter') return `Abkürzung! ${name} klettert auf Feld ${z.nach}.`;
  if (z.art === 'kabel') return `Kabelsalat! ${name} rutscht auf Feld ${z.nach} zurück.`;
  if (z.art === 'pause') return `Kaffeepause: ${name} setzt eine Runde aus.`;
  if (z.art === 'panne') return `${PANNEN[z.karte].titel}! Es geht auf Feld ${z.nach}.`;
  if (z.art === 'frage') return z.ok ? `Frage richtig: ${name} zieht zwei Felder vor.` : z.ok === false ? `Frage falsch: ${name} bleibt stehen.` : '';
  if (z.art === 'verpasst') return `${name} hat nicht rechtzeitig gespielt.`;
  if (z.art === 'raus') return `${name} spielt nicht mehr mit.`;
  return '';
}

function Partie({ ctx, spiel, setSpiel, onClose }) {
  const { settings } = ctx.data;
  const { brett } = spiel;
  const ich = spiel.spieler.findIndex((p) => p.ich);
  const pfad = `/api/lernen/spiele/${spiel.id}`;
  const [start] = useState(() => anfang(brett, ich, gesehen()[spiel.id]));
  const gezeigt = useRef(start.gezeigt);
  const { orte, sprung, zeigeWeg, lebt } = useFiguren(start.felder, settings);
  const [frei, setFrei] = useState(null);
  const [zug, setZug] = useState(null); // wird gerade gezeigt: { wer, augen, nr, rollt, ring, text }
  const [karte, setKarte] = useState(null); // eigenes Ereignis oder Lösung, bis zum Tippen: { z, frage, weiter }
  const [lohn, setLohn] = useState({ xp: 0, truhen: [] });
  const [steigtAus, setSteigtAus] = useState(false);
  const live = useRef(new Set()); // eigene Züge aus dieser Sitzung: Die spielt man Schritt für Schritt
  const laeuft = useRef(false);
  const eilig = useRef(false); // Züge der anderen überspringen
  const neuester = useRef(spiel);
  neuester.current = spiel;
  const a = useAsync();
  const spieler = spiel.spieler.map((p, i) => ({ ...brett.spieler[i], name: p.ich ? 'Du' : p.name, ich: p.ich, raus: p.abgelehnt }));
  const name = (i) => spiel.spieler[i].name;

  const pause = (ms) => (eilig.current ? undefined : warte(ms));
  async function zeige(z) {
    const eigen = live.current.has(z.nr);
    const { wer } = z;
    if (!eigen && eilig.current && z.nach !== undefined) return zeigeWeg(wer, z.von, z.nach, 'sprung');
    if (z.augen && !gezeigt.current.teil) {
      setZug({ wer, augen: z.augen, nr: z.nr, rollt: true });
      klang('tipp', settings);
      await pause(ruhig() ? 700 : 1350);
      if (!lebt.current) return undefined;
      setZug({ wer, augen: z.augen, nr: z.nr, rollt: false, ring: z.auf });
      await pause(ruhig() ? 0 : 500);
      await zeigeWeg(wer, z.von, z.auf);
      await pause(ruhig() ? 0 : 250);
    }
    if (!lebt.current || z.nach === undefined) return undefined;
    if (eigen && !['frei', 'ziel'].includes(z.art)) {
      const { frage } = neuester.current.brett;
      setZug(null);
      await new Promise((weiter) => setKarte({ z, frage: frage && frage.nr === z.nr ? frage : null, weiter }));
      if (!lebt.current) return undefined;
      setKarte(null);
      setZug({ wer });
    } else if (satz(z, name(wer))) {
      setZug({ wer, text: satz(z, name(wer)) });
      await pause(1800);
    }
    if (!lebt.current) return undefined;
    await zeigeWeg(wer, z.auf, z.nach, z.art);
    await pause(ruhig() ? 0 : 450);
    return undefined;
  }
  // Alles zeigen, was seit dem letzten Mal passiert ist
  async function aufholen() {
    if (laeuft.current) return;
    laeuft.current = true;
    for (;;) {
      const z = naechsterZug(neuester.current.brett, gezeigt.current);
      if (!z) break;
      await zeige(z);
      if (!lebt.current) return;
      gezeigt.current = z.nach === undefined ? { nr: z.nr - 1, teil: true } : { nr: z.nr, teil: false };
      if (z.nach !== undefined) merken(spiel.id, z.nr);
    }
    laeuft.current = false;
    eilig.current = false;
    setZug(null);
  }
  // Vor dem Zeichnen, damit die Leiste nicht kurz etwas anderes zeigt
  useLayoutEffect(() => {
    aufholen();
  }, [spiel]);

  const offen = naechsterZug(brett, gezeigt.current);
  const ruhe = !zug && !karte && !offen;
  useNachladen(pfad, ruhe && spiel.stand === 'laeuft' && !spiel.dran, setSpiel);

  // Klappt ein Zug nicht, steht danach der Stand vom Server da
  const senden = (weg, body, danach) =>
    a.run(async () => {
      let s;
      try {
        s = await api('POST', `${pfad}/${weg}`, body);
      } catch (e) {
        if (e.status === 409) setSpiel(await api('GET', pfad));
        throw e;
      }
      if (danach) danach(s);
      setSpiel(s);
    });
  const wurf = () => senden('wuerfeln', { nr: brett.nr + 1 }, () => live.current.add(brett.nr + 1));
  const antwort = (o) =>
    senden('antworten', { nr: brett.frage.nr, antwort: o }, (s) => {
      const f = s.brett.frage;
      if (!f || f.nr !== brett.frage.nr) return;
      const ok = f.wahl === f.a;
      live.current.add(f.nr);
      trefferKlang(ok, 0, settings);
      const neu = verbuchen(ctx, 'brett', { richtig: ok ? 1 : 0, fehler: ok ? [] : [f.id] });
      setLohn((l) => ({ xp: l.xp + neu.xp, truhen: [...l.truhen, ...neu.truhen] }));
    });
  const andereFigur = () => {
    const ab = FIGUR_IDS.indexOf(spieler[ich].figur);
    const figur = FIGUR_IDS.map((_, k) => FIGUR_IDS[(ab + k + 1) % FIGUR_IDS.length]).find((f) => !spieler.some((p) => p.figur === f));
    if (figur) senden('figur', { figur });
  };
  const aussteigen = () =>
    a.run(async () => {
      await api('POST', `${pfad}/ablehnen`, {});
      onClose();
    });

  if (ruhe && spiel.stand !== 'laeuft') {
    const nr = spiel.spieler.findIndex((p) => p.sieger);
    const sieg = nr === ich;
    const text = nr < 0 ? 'Es haben zu wenige weitergespielt.' : spieler[nr].feld < ZIEL ? 'Die anderen spielen nicht mehr mit.' : sieg ? 'Du stehst als Erstes auf der Bühne.' : `${name(nr)} steht als Erstes auf der Bühne.`;
    return (
      <Ende art="brett" antje={{ settings, pose: sieg ? 'jubel' : 'trost' }} titel={nr < 0 ? 'Abgelaufen' : sieg ? 'Showtime!' : 'Diesmal nicht'} text={text} sieg={sieg} lohn={lohn} onClose={onClose}>
        <Rangliste liste={platzierung({ spieler })} wert={(p) => (p.feld === ZIEL ? 'Bühne' : `Feld ${p.feld}`)} />
      </Ende>
    );
  }

  const wer = zug ? zug.wer : karte ? ich : brett.dran;
  const p = spieler[wer];
  const meineFrage = ruhe && brett.fragt && brett.frage && spiel.dran;
  const letzter = brett.zuege[brett.zuege.length - 1];
  const ausgesetzt = ((letzter && letzter.ausgesetzt) || []).map((i) => spieler[i].name);
  const figurWahl = ruhe && !spieler[ich].wuerfe && (
    <button className="brett-figurknopf" disabled={a.busy} onClick={andereFigur}>
      <FigurBild id={spieler[ich].figur} groesse={32} /> Andere Figur <RefreshCw size={16} />
    </button>
  );
  const frageFeld = (f, mehr) => {
    const it = [...ctx.allItems, ...(ctx.store.tasks || [])].find((x) => x.id === f.id) || {};
    return <FrageFeld key={f.nr} ctx={ctx} p={{ ...spieler[ich], feld: mehr.feld }} it={{ ...it, id: f.id, topic: f.topic, q: f.q, a: f.a }} e={{ optionen: f.optionen, wahl: f.wahl, ok: f.wahl !== undefined && f.wahl === f.a }} {...mehr} />;
  };
  let leiste;
  if (karte && karte.frage) leiste = frageFeld(karte.frage, { feld: karte.z.auf, onWeiter: karte.weiter });
  else if (karte) leiste = <Ereignis p={{ ...p, feld: karte.z.auf }} du e={{ art: karte.z.art, karte: karte.z.karte, nach: karte.z.nach }} onWeiter={karte.weiter} />;
  else if (meineFrage) leiste = frageFeld(brett.frage, { feld: letzter.auf, onWahl: a.busy ? () => {} : antwort, hinweis: a.err ? <Status a={a} /> : null });
  else if (ruhe && spiel.dran)
    leiste = (
      <Dran p={p} titel="Du bist dran" zug={a.busy ? {} : null} ausgesetzt={ausgesetzt} onWurf={wurf}>
        <Status a={a} />
        {figurWahl}
      </Dran>
    );
  else {
    const eigen = zug && live.current.has(zug.nr);
    const titel = wer === ich ? (zug && !zug.text ? 'Du ziehst' : 'Dein letzter Zug') : `${name(wer)} ${zug ? 'spielt' : 'ist dran'}`;
    leiste = (
      <div className="brett-leiste">
        <div className="brett-zeile">
          <FigurBild id={p.figur} groesse={54} />
          <div role="status">
            <b>{titel}</b>
            <small className="muted">{zug ? zug.text || (zug.augen && !zug.rollt ? `${zug.augen} gewürfelt` : ' ') : brett.fragt ? 'Überlegt an einer Frage' : ausgesetzt.length ? `${ausgesetzt.join(', ')}: Kaffeepause` : `Feld ${p.feld}, ${restzeit(spiel.bis)}`}</small>
          </div>
        </div>
        {zug && !eigen && offen && (
          <button className="big breit" onClick={() => (eilig.current = true)}>
            Überspringen
          </button>
        )}
        {ruhe && (
          <>
            <p className="muted">Du kannst zumachen und später weiterspielen.</p>
            {figurWahl}
            <Status a={a} />
            {steigtAus ? (
              <div className="brett-aussteigen">
                <span>Wirklich aussteigen? Die anderen spielen ohne dich weiter.</span>
                <button disabled={a.busy} onClick={() => setSteigtAus(false)}>
                  Bleiben
                </button>
                <button className="danger" disabled={a.busy} onClick={aussteigen}>
                  Aussteigen
                </button>
              </div>
            ) : (
              <button className="link" onClick={() => setSteigtAus(true)}>
                Aussteigen
              </button>
            )}
          </>
        )}
      </div>
    );
  }
  return (
    <Rahmen art="brett" titel={TITEL} onZu={onClose} className="brettspiel">
      <Brett frei={frei} spieler={spieler} orte={orte} dran={wer} sprung={sprung} kamera={(zug && !zug.rollt) || karte || meineFrage ? orte[wer] : 'alles'} ring={zug && zug.ring !== undefined ? zug.ring : null} />
      <Spielstand spieler={spieler} orte={orte} dran={wer} />
      <div className="brett-frei" ref={setFrei}>
        {zug && zug.augen && <Wuerfel augen={zug.augen} nr={zug.nr} liegt={!zug.rollt} />}
      </div>
      {leiste}
      {ruhe && lohn.truhen.length > 0 && <TruheDialog key={lohn.truhen[0].id} {...lohn.truhen[0]} neu onClose={() => setLohn((l) => ({ ...l, truhen: l.truhen.slice(1) }))} />}
    </Rahmen>
  );
}
