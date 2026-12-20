import { fz } from '../formelzeichen.js';
import React, { useState, useEffect } from 'react';
import { Camera, Loader2, Play } from 'lucide-react';
import { FORMULAS, BOOK } from '../data/formulas.js';
import { RECHENWEGE, seitenKey } from '../data/rechenwege.js';
import { FIELDS, fieldLabel } from '../data/curriculum.js';
import { getSample, readTocPages, aiError } from '../ai.js';
import { shrinkImage } from '../extract.js';
import { genTask } from '../endless.js';
import { Card } from './ui.jsx';

export function FormulaBook({ ctx }) {
  const pages = ctx.data.settings.formulaPages || {};
  const [hasAi, setHasAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    getSample().then((s) => setHasAi(!!s));
  }, []);

  function setPage(key, v) {
    const val = v.trim().slice(0, 12);
    if ((pages[key] || '') === val) return;
    const next = { ...pages, [key]: val };
    if (!val) delete next[key];
    ctx.store.putSettings({ formulaPages: next });
  }

  async function readToc(files) {
    if (!files.length) return;
    setBusy(true);
    setMsg('');
    try {
      const imgs = [];
      for (const f of [...files].slice(0, 6)) imgs.push(await shrinkImage(f));
      const found = await readTocPages(imgs, [...FORMULAS, ...RECHENWEGE.map((r) => ({ key: seitenKey(r), name: r.name, f: r.formel }))]);
      const n = Object.keys(found).length;
      ctx.store.putSettings({ formulaPages: { ...pages, ...found } });
      setMsg(n ? `${n} Seitenzahlen erkannt und eingetragen. Prüf sie kurz unten.` : 'Keine passenden Einträge erkannt. Versuch ein schärferes Foto oder das Stichwortverzeichnis.');
    } catch (e) {
      setMsg(aiError(e));
    }
    setBusy(false);
  }

  const count = Object.keys(pages).length;
  return (
    <Card>
      <h2>Formelsammlung</h2>
      <p className="muted">
        {BOOK}. Trag ein, auf welcher Seite jede Formel steht. Die Seite erscheint dann bei jeder Rechenaufgabe. {count} von {FORMULAS.length + RECHENWEGE.length} eingetragen.
      </p>
      {hasAi && (
        <div className="actions">
          <label className="file">
            {busy ? <Loader2 className="spin" size={18} /> : <Camera size={18} />} Inhaltsverzeichnis fotografieren (bis 6 Fotos)
            <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => readToc(e.target.files)} />
          </label>
        </div>
      )}
      {msg && <p className="muted">{msg}</p>}
      {FIELDS.filter((f) => FORMULAS.some((x) => x.lf === f.id)).map((f) => (
        <div key={f.id} className="fgroup">
          <h3>
            {fieldLabel(f)} · {f.title}
          </h3>
          <ul className="list">
            {FORMULAS.filter((x) => x.lf === f.id).map((x) => (
              <li key={x.key} className="frow">
                <span>
                  <b>{x.name}</b>
                  <code>{fz(x.f)}</code>
                </span>
                <label className="pg">
                  S.
                  <input
                    id={'pg-' + x.key}
                    inputMode="numeric"
                    defaultValue={pages[x.key] || ''}
                    key={pages[x.key] || ''}
                    onBlur={(e) => setPage(x.key, e.target.value)}
                  />
                </label>
                <button className="small" aria-label={'Üben: ' + x.name} onClick={() => ctx.startSession(x.name, Array.from({ length: 5 }, () => genTask(x)))}>
                  <Play size={16} /> 5 Aufgaben
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="fgroup">
        <h3>Rechenwege Montagetechnik</h3>
        <ul className="list">
          {RECHENWEGE.map((r) => (
            <li key={r.key} className="frow">
              <span>
                <b>{r.name}</b>
                <code>{fz(r.formel.split('   ')[0])}</code>
              </span>
              <label className="pg">
                S.
                <input
                  id={'pg-' + seitenKey(r)}
                  inputMode="numeric"
                  defaultValue={pages[seitenKey(r)] || ''}
                  key={pages[seitenKey(r)] || ''}
                  onBlur={(e) => setPage(seitenKey(r), e.target.value)}
                />
              </label>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
