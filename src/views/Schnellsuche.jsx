import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, CornerDownLeft, Layers, Play, Search } from 'lucide-react';
import { FIELDS, fieldById, fieldLabel } from '../data/curriculum.js';
import { imLernplan } from '../srs.js';
import { suche } from '../suche.js';
import { useZurueck } from '../zurueck.js';
import { useNachschlagewerk } from './Nachschlagen.jsx';
import { themenRunde } from './Themen.jsx';

// Suche über alles am PC (Strg K). Ein Thema startet die Runde, der Rest öffnet die Seite.
// seiten: [{ id, ziel?, label, icon }]
export function Schnellsuche({ ctx, seiten, onClose }) {
  const [q, setQ] = useState('');
  const [nr, setNr] = useState(0);
  const liste = useRef(null);
  const lexikon = useNachschlagewerk(ctx.store);
  useZurueck(onClose, { ebene: 1 });
  const gruppen = useMemo(() => {
    const themen = new Map();
    for (const it of ctx.items.filter(imLernplan)) {
      const k = it.lf + '|' + it.topic;
      if (it.topic && !themen.has(k)) themen.set(k, { lf: it.lf, topic: it.topic, items: [] });
      if (it.topic) themen.get(k).items.push(it);
    }
    return [
      { name: 'Seiten', max: 4, eintraege: seiten.map((s) => ({ titel: s.label, icon: s.icon, tun: () => ctx.go(s.ziel || s.id) })) },
      { name: 'Thema lernen', max: 6, eintraege: [...themen.values()].map((t) => ({ titel: t.topic, info: fieldById[t.lf] ? fieldLabel(fieldById[t.lf]) : '', icon: Play, tun: () => ctx.startSession(t.topic, themenRunde(t.items, ctx.data)) })) },
      { name: 'Lexikon', max: 7, eintraege: lexikon.map((e) => ({ titel: e.titel, extra: e.stichworte, icon: BookMarked, tun: () => ctx.oeffne('lexikon', e.id) })) },
      { name: 'Lernfelder', max: 4, eintraege: FIELDS.map((f) => ({ titel: f.title, extra: [fieldLabel(f)], info: fieldLabel(f), icon: Layers, tun: () => ctx.oeffne('lernfelder', f.id) })) },
    ];
  }, [ctx.items, lexikon, seiten]);
  const zeigt = q.trim() ? suche(gruppen, q) : [{ ...gruppen[0], eintraege: gruppen[0].eintraege }];
  const alle = zeigt.flatMap((g) => g.eintraege);
  const wahl = Math.min(nr, alle.length - 1);
  useEffect(() => {
    const el = liste.current && liste.current.querySelector('.on');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [wahl]);
  const los = (e) => {
    onClose();
    e.tun();
  };
  const tasten = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (alle.length) setNr((wahl + (e.key === 'ArrowDown' ? 1 : alle.length - 1)) % alle.length);
    } else if (e.key === 'Enter' && alle[wahl]) {
      e.preventDefault();
      los(alle[wahl]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };
  let i = -1;
  return (
    <div className="ps-bg" onMouseDown={onClose}>
      <div className="ps" role="dialog" aria-modal="true" aria-label="Suchen" onMouseDown={(e) => e.stopPropagation()} onKeyDown={tasten}>
        <label className="ps-feld">
          <Search size={20} />
          <input autoFocus type="text" autoComplete="off" spellCheck="false" placeholder="Thema, Begriff oder Seite" role="combobox" aria-expanded="true" aria-controls="ps-liste" aria-activedescendant={wahl >= 0 ? 'ps-' + wahl : undefined} value={q} onChange={(e) => (setQ(e.target.value), setNr(0))} />
          <kbd>Esc</kbd>
        </label>
        <div className="ps-liste" id="ps-liste" role="listbox" ref={liste}>
          {zeigt.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <h3>{g.name}</h3>
              {g.eintraege.map((e) => {
                const n = ++i;
                return (
                  <button key={n} id={'ps-' + n} tabIndex={-1} role="option" aria-selected={n === wahl} className={n === wahl ? 'on' : ''} onMouseMove={() => n !== wahl && setNr(n)} onClick={() => los(e)}>
                    <e.icon size={17} />
                    <span>{e.titel}</span>
                    {e.info && <small>{e.info}</small>}
                    {n === wahl && <CornerDownLeft size={15} />}
                  </button>
                );
              })}
            </div>
          ))}
          {!alle.length && <p className="muted">Nichts gefunden.</p>}
        </div>
      </div>
    </div>
  );
}
