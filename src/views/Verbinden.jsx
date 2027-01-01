import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { fx } from './Formel.jsx';
import { mehrfach, verbinde, werteAus } from '../verbinden.js';

const FARBEN = ['#4cc2ff', '#ffb340', '#7ddf64', '#ff8fb8', '#b79bff', '#3fd6c2', '#e6c229', '#ff8a65']; // je Zeile links eine

// Verbinden: links antippen, dann rechts (oder umgekehrt). Oder vom einen zum anderen ziehen.
// Striche und gleiche Nummern auf beiden Seiten zeigen, was verbunden ist.
export function Verbinden({ it, fertig, onPruefen, loesungZeigen }) {
  const { paare } = it;
  const mehrere = mehrfach(paare);
  const mische = (l) => [...l].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const links = useMemo(() => mische(paare.map((_, i) => i)), [it]);
  const rechts = useMemo(() => mische(it.options), [it]);
  const [zu, setZu] = useState(() => (loesungZeigen ? Object.fromEntries(paare.map((p, i) => [i, p.r])) : {})); // Nummer links → Text rechts
  const [wahl, setWahl] = useState(null); // { seite: 'l' | 'r', wert }
  const [zug, setZug] = useState(null); // laufender Strich beim Ziehen
  const [punkte, setPunkte] = useState(null);
  const feld = useRef(null);
  const start = useRef(null);
  const gezogen = useRef(false);

  const messen = () => {
    const el = feld.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const p = { l: {}, r: {}, w: b.width, h: b.height };
    for (const k of el.querySelectorAll('[data-seite]')) {
      const q = k.getBoundingClientRect();
      const s = k.dataset.seite;
      p[s][k.dataset.nr] = { x: (s === 'l' ? q.right : q.left) - b.left, y: q.top + q.height / 2 - b.top };
    }
    setPunkte(p);
  };
  useLayoutEffect(() => {
    messen();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const o = new ResizeObserver(messen);
    o.observe(feld.current);
    for (const k of feld.current.querySelectorAll('[data-seite]')) o.observe(k);
    return () => o.disconnect();
  }, [it, fertig]);

  // Am Handy: kurz drücken oder zur Seite ziehen zieht den Strich, schnelles Wischen nach oben oder unten scrollt.
  useEffect(() => {
    const el = feld.current;
    if (fertig) return undefined;
    let t = null;
    const ab = (e) => {
      const p = e.touches[0];
      t = e.touches.length === 1 && e.target.closest('[data-seite]') ? { x: p.clientX, y: p.clientY, zeit: e.timeStamp, zieht: null } : null;
    };
    const zieh = (e) => {
      if (!t) return;
      const p = e.touches[0];
      if (t.zieht === null) t.zieht = e.timeStamp - t.zeit > 150 || Math.abs(p.clientX - t.x) * 2 > Math.abs(p.clientY - t.y);
      if (t.zieht && e.cancelable) e.preventDefault();
    };
    el.addEventListener('touchstart', ab, { passive: true });
    el.addEventListener('touchmove', zieh, { passive: false });
    return () => {
      el.removeEventListener('touchstart', ab);
      el.removeEventListener('touchmove', zieh);
    };
  }, [it, fertig]);

  const setze = (a, b) => {
    if (fertig || !a || !b || a.seite === b.seite) return;
    const [l, r] = a.seite === 'l' ? [a, b] : [b, a];
    setZu((alt) => verbinde(alt, l.wert, rechts[r.wert], mehrere));
    setWahl(null);
  };
  const tippe = (seite, wert) => {
    if (fertig) return;
    if (gezogen.current) return;
    if (wahl && wahl.seite !== seite) setze(wahl, { seite, wert });
    else setWahl(wahl && wahl.wert === wert ? null : { seite, wert });
  };
  const ziel = (e) => {
    const k = document.elementFromPoint(e.clientX, e.clientY);
    const t = k && k.closest('[data-seite]');
    return t && feld.current.contains(t) ? { seite: t.dataset.seite, wert: Number(t.dataset.nr) } : null;
  };
  const ziehen = (seite, wert) =>
    fertig
      ? {}
      : {
          onPointerDown: (e) => {
            gezogen.current = false;
            if (e.button) return;
            start.current = { seite, wert, x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          },
          onPointerMove: (e) => {
            const s = start.current;
            if (!s || (!gezogen.current && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 10)) return;
            gezogen.current = true;
            const b = feld.current.getBoundingClientRect();
            setZug({ seite, wert, x: e.clientX - b.left, y: e.clientY - b.top, ueber: ziel(e) });
          },
          onPointerUp: (e) => {
            if (gezogen.current) setze(start.current, ziel(e));
            setTimeout(() => (gezogen.current = false)); // der Klick nach dem Ziehen zählt nicht als Antippen
            start.current = null;
            setZug(null);
          },
          onPointerCancel: () => {
            start.current = null;
            gezogen.current = false;
            setZug(null);
          },
        };

  // Nummer eines Strichs: Reihenfolge links von oben nach unten
  const nr = (i) => links.indexOf(i) + 1;
  const farbe = (i) => (fertig ? undefined : { '--paar': FARBEN[nr(i) - 1] });
  const bogen = (a, b) => `M${a.x},${a.y} C${a.x + (b.x - a.x) * 0.5},${a.y} ${a.x + (b.x - a.x) * 0.5},${b.y} ${b.x},${b.y}`;
  const strich = (i, text, klasse) => {
    const a = punkte && punkte.l[i];
    const b = punkte && punkte.r[rechts.indexOf(text)];
    return a && b ? <path key={klasse + i} className={'v-strich ' + klasse} style={farbe(i)} d={bogen(a, b)} /> : null;
  };
  const istZiel = (seite, wert) => {
    if (zug) return !!zug.ueber && zug.seite !== seite && zug.ueber.seite === seite && zug.ueber.wert === wert;
    return !!wahl && wahl.seite !== seite;
  };
  const gewaehlt = (seite, wert) => !!((zug && zug.seite === seite && zug.wert === wert) || (wahl && wahl.seite === seite && wahl.wert === wert));
  const offen = paare.length - Object.keys(zu).length;

  return (
    <div className="verbinden">
      {!fertig && <p className="muted small-text">Ziehen oder nacheinander antippen.{mehrere ? ' Rechts passt manches mehrmals.' : ''}</p>}
      <div className="v-feld" ref={feld}>
        <ul className="v-seite">
          {links.map((i) => {
            const ok = zu[i] === paare[i].r;
            return (
              <li key={i}>
                <button
                  type="button"
                  data-seite="l"
                  data-nr={i}
                  disabled={fertig}
                  aria-pressed={gewaehlt('l', i)}
                  aria-label={`${paare[i].l}${zu[i] ? `, verbunden mit ${zu[i]}` : ', noch nicht verbunden'}${fertig ? (ok ? ', richtig' : `, richtig ist ${paare[i].r}`) : ''}`}
                  className={'v-teil' + (zu[i] ? ' voll' : '') + (gewaehlt('l', i) ? ' on' : '') + (istZiel('l', i) ? ' ziel' : '') + (fertig && zu[i] ? (ok ? ' right' : ' wrong') : '')}
                  style={farbe(i)}
                  onClick={() => tippe('l', i)}
                  {...ziehen('l', i)}
                >
                  <span className="v-nr">{fertig && zu[i] ? ok ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} /> : nr(i)}</span>
                  <span>{fx(paare[i].l)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="v-seite">
          {rechts.map((t, r) => {
            const nummern = links.filter((i) => (fertig ? paare[i].r : zu[i]) === t);
            return (
              <li key={t}>
                <button
                  type="button"
                  data-seite="r"
                  data-nr={r}
                  disabled={fertig}
                  aria-pressed={gewaehlt('r', r)}
                  className={'v-teil' + (nummern.length ? ' voll' : '') + (gewaehlt('r', r) ? ' on' : '') + (istZiel('r', r) ? ' ziel' : '') + (fertig && !nummern.length ? ' dim' : '')}
                  style={nummern.length ? farbe(nummern[0]) : undefined}
                  onClick={() => tippe('r', r)}
                  {...ziehen('r', r)}
                >
                  {!fertig && nummern.length > 0 && <span className="v-nr">{nummern.map(nr).join(' ')}</span>}
                  <span>{fx(t)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {punkte && (
          <svg className="v-linien" viewBox={`0 0 ${punkte.w} ${punkte.h}`} aria-hidden="true">
            {links.map((i) => zu[i] && strich(i, zu[i], fertig ? (zu[i] === paare[i].r ? 'right' : 'wrong') : ''))}
            {fertig && links.map((i) => zu[i] !== paare[i].r && strich(i, paare[i].r, 'soll'))}
            {zug && punkte[zug.seite][zug.wert] && <path className="v-strich zug" d={bogen(punkte[zug.seite][zug.wert], zug)} />}
          </svg>
        )}
      </div>
      {!fertig && (
        <div className="actions">
          <button className="primary" id="verbinden-pruefen" disabled={offen > 0} onClick={() => onPruefen(werteAus(paare, zu))}>
            <Check size={18} /> {offen > 0 ? `Noch ${offen}` : 'Prüfen'}
          </button>
        </div>
      )}
    </div>
  );
}

// Die Lösung als Liste: links fett, rechts das Gegenstück
export function PaarListe({ paare }) {
  return (
    <ul className="v-loesung">
      {paare.map((p) => (
        <li key={p.l}>
          <b>{fx(p.l)}</b> <span>{fx(p.r)}</span>
        </li>
      ))}
    </ul>
  );
}
