import { FormelBlock, FormelKurz, fx } from './Formel.jsx';
import React, { useState, useEffect, useMemo } from 'react';
import { BookMarked, Calculator, Camera, ChevronDown, Loader2, Play, Search } from 'lucide-react';
import { BOOK, formulaByKey } from '../data/formulas.js';
import { rechenwegByKey } from '../data/rechenwege.js';
import { FORMELSAMMLUNG, FS_GRUPPEN, eigeneSeite, seiteZu, sucheFormeln } from '../data/formelsammlung.js';
import { getSample, readTocPages, aiError } from '../ai.js';
import { shrinkImage } from '../extract.js';
import { genTask } from '../endless.js';
import { Card } from './ui.jsx';
import { svgUrl } from './Grafik.jsx';
import { LexTabelle, NachschlagPanel, useNachschlagewerk } from './Nachschlagen.jsx';
import { RechenwegSeite } from './Rechenwege.jsx';

// Eigene Seitenzahl für einen Eintrag. Leer gelassen gilt die Seite aus der 7. Auflage.
function SeitenFeld({ e, settings, onSeite }) {
  const eigene = eigeneSeite(settings, e.seitenKeys);
  return (
    <label className="pg">
      Seite in deinem Buch
      <input id={'pg-' + e.key} inputMode="numeric" defaultValue={eigene} key={eigene} placeholder={e.seite ? String(e.seite) : ''} onBlur={(ev) => onSeite(e, ev.target.value)} />
    </label>
  );
}

function Inhalt({ e, settings, onSeite, onUeben, onWeg, lex, onLex }) {
  const weg = (e.rw || [])[0];
  return (
    <div className="fs-inhalt">
      {e.g && (
        <figure className="diagram lex-bild">
          <img src={svgUrl(e.g)} alt={'Schaubild: ' + e.name} />
        </figure>
      )}
      <div className="formula">
        <FormelBlock formel={e.f} zeichen={e.z} />
      </div>
      {e.h && <p className="fs-hinweis">{fx(e.h)}</p>}
      {e.tabelle && <LexTabelle tabelle={e.tabelle} />}
      <div className="fs-knoepfe">
        {(e.fk || []).map((k) => (
          <button key={k} type="button" className="small" aria-label={'Üben: ' + formulaByKey[k].name} onClick={() => onUeben(formulaByKey[k])}>
            <Play size={16} /> 5 Aufgaben
          </button>
        ))}
        {weg && (
          <button type="button" className="small" onClick={() => onWeg(weg)}>
            <Calculator size={16} /> Rechenweg
          </button>
        )}
        {lex && (
          <button type="button" className="small" onClick={() => onLex(lex)}>
            <BookMarked size={16} /> Lexikon
          </button>
        )}
        <SeitenFeld e={e} settings={settings} onSeite={onSeite} />
      </div>
    </div>
  );
}

export function FormulaBook({ ctx }) {
  const settings = ctx.data.settings;
  const pages = settings.formulaPages || {};
  const [hasAi, setHasAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [q, setQ] = useState('');
  const [auf, setAuf] = useState(null); // key des aufgeklappten Eintrags
  const [weg, setWeg] = useState(null); // key des Rechenwegs
  const [nach, setNach] = useState(null); // Lexikon-Eintrag
  const lexikon = useNachschlagewerk(ctx.store);
  const lexVon = useMemo(() => new Map(lexikon.map((e) => [e.id, e])), [lexikon]);
  const treffer = useMemo(() => sucheFormeln(q), [q]);
  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);

  function setSeite(e, v) {
    const val = v.trim().slice(0, 12);
    if (eigeneSeite(settings, e.seitenKeys) === val) return;
    const next = { ...pages };
    for (const k of e.seitenKeys) {
      if (val) next[k] = val;
      else delete next[k];
    }
    ctx.store.putSettings({ formulaPages: next });
  }

  async function readToc(files) {
    if (!files.length) return;
    setBusy(true);
    setMsg('');
    try {
      const imgs = [];
      for (const f of [...files].slice(0, 6)) imgs.push(await shrinkImage(f));
      const found = await readTocPages(imgs, FORMELSAMMLUNG.map((e) => ({ key: e.seitenKeys[0], name: e.name, f: e.f })));
      const n = Object.keys(found).length;
      const alle = {};
      for (const e of FORMELSAMMLUNG) if (found[e.seitenKeys[0]]) for (const k of e.seitenKeys) alle[k] = found[e.seitenKeys[0]];
      ctx.store.putSettings({ formulaPages: { ...pages, ...alle } });
      setMsg(n ? `${n} Seitenzahlen erkannt und eingetragen. Prüf sie kurz unten.` : 'Keine passenden Einträge erkannt. Versuch ein schärferes Foto oder das Stichwortverzeichnis.');
    } catch (e) {
      setMsg(aiError(e));
    }
    setBusy(false);
  }

  if (weg) return <RechenwegSeite ctx={ctx} r={rechenwegByKey[weg]} onBack={() => setWeg(null)} />;

  return (
    <Card>
      <h2>Formelsammlung</h2>
      <p className="muted">
        {FORMELSAMMLUNG.length} Einträge. Die Seitenzahlen gehören zu: {BOOK} Hast du eine andere Auflage, trag deine Seite beim Eintrag ein.
      </p>
      <label className="suche">
        <Search size={18} />
        <input type="search" id="fs-suche" aria-label="Formeln durchsuchen" placeholder="Suchen, z. B. Spannungsfall" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {hasAi && (
        <div className="actions">
          <label className="file">
            {busy ? <Loader2 className="spin" size={18} /> : <Camera size={18} />} Seiten aus eigenem Inhaltsverzeichnis lesen (bis 6 Fotos)
            <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => readToc(e.target.files)} />
          </label>
        </div>
      )}
      {msg && <p className="muted">{msg}</p>}
      {!treffer.length && <p className="muted">Keine Formel gefunden. Versuch ein kürzeres Wort.</p>}
      {FS_GRUPPEN.map((g) => {
        const liste = treffer.filter((e) => e.gruppe === g.id);
        if (!liste.length) return null;
        return (
          <section key={g.id} className="fgroup">
            <h3>{g.name}</h3>
            <ul className="list fs-liste">
              {liste.map((e) => {
                const offen = auf === e.key;
                const seite = seiteZu(settings, e.seitenKeys);
                return (
                  <li key={e.key}>
                    <button type="button" className="fs-zeile" aria-expanded={offen} onClick={() => setAuf(offen ? null : e.key)}>
                      <span className="fs-name">
                        <b>{e.name}</b>
                        <FormelKurz formel={e.f} />
                      </span>
                      {seite && <small>S. {seite}</small>}
                      <ChevronDown size={18} className={offen ? 'auf' : ''} />
                    </button>
                    {offen && (
                      <Inhalt
                        e={e}
                        settings={settings}
                        onSeite={setSeite}
                        onUeben={(x) => ctx.startSession(x.name, Array.from({ length: 5 }, () => genTask(x)))}
                        onWeg={(k) => (setWeg(k), scrollTo(0, 0))}
                        lex={lexVon.get(e.lex)}
                        onLex={setNach}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <NachschlagPanel eintrag={nach} ctx={ctx} eintraege={lexikon} onUeben={(t, l) => (setNach(null), ctx.startSession(t, l))} onClose={() => setNach(null)} />
    </Card>
  );
}
