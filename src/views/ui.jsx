import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, Inbox, Play } from 'lucide-react';
import { NavKopf } from '../components/AntjeKopf.jsx';
import { fx } from './Formel.jsx';
import { useZurueck } from '../zurueck.js';

export function Bar({ value, tone }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={'bar ' + (tone || '')} role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: pct + '%' }} />
    </div>
  );
}

export function pct(v) {
  return Math.round(v * 100) + ' %';
}

export function Card({ children, className = '' }) {
  return <section className={'card ' + className}>{children}</section>;
}

// URLs in einem Text als Links, alles andere als Text
export function MitLinks({ text }) {
  const teile = String(text || '').split(/(https?:\/\/[^\s<>"]+)/g);
  return teile.map((t, i) =>
    i % 2 ? (
      <a key={i} href={t.replace(/[.,;:)]+$/, '')} target="_blank" rel="noopener noreferrer">
        {t.replace(/^https?:\/\/(www\.)?/, '').replace(/[.,;:)]+$/, '')}
      </a>
    ) : (
      fx(t)
    ),
  );
}

export const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];


// Solange aktiv, scrollt die Seite hinter einem Fenster nicht mit. Die Stelle auf der Seite bleibt erhalten.
export function useOhneScrollen(aktiv = true) {
  useEffect(() => {
    if (!aktiv) return undefined;
    const el = [document.documentElement, document.body];
    const alt = el.map((e) => e.style.overflow);
    const rand = document.body.style.paddingRight;
    const leiste = innerWidth - document.documentElement.clientWidth; // Platz der Scrollleiste halten, sonst springt die Seite
    el.forEach((e) => (e.style.overflow = 'hidden'));
    if (leiste > 0) document.body.style.paddingRight = leiste + 'px';
    return () => {
      el.forEach((e, i) => (e.style.overflow = alt[i]));
      document.body.style.paddingRight = rand;
    };
  }, [aktiv]);
}

// Eine Aktion mit Warten, Fehler und Erfolgsmeldung
export function useAsync() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const run = async (fn, ok) => {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const r = await fn();
      if (ok) setMsg(typeof ok === 'function' ? ok(r) : ok);
      return r;
    } catch (e) {
      setErr(e.message || String(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, msg, err, run };
}

export function Status({ a }) {
  return (
    <>
      {a.err && <p className="error">{a.err}</p>}
      {a.msg && <p className="okmsg">{a.msg}</p>}
    </>
  );
}

// Hinweis nach dem Speichern: Die Änderung wartet noch auf die Freigabe
export function Eingereicht({ ctx }) {
  return (
    <Card className="eingereicht">
      <Inbox size={20} />
      <span className="grow">Eingereicht, wartet auf Freigabe.</span>
      {location.hash !== '#verwaltung/meldungen' && (
        <button className="small" onClick={() => ctx.go('verwaltung/meldungen')}>
          Zu den Meldungen
        </button>
      )}
    </Card>
  );
}

// Zurück aus einer Seite, die keine eigene Adresse hat: am Handy Pfeil und Titel in der Kopfzeile, am PC ein Link
export function SeitenKopf({ ctx, titel, davor, onBack }) {
  useZurueck(onBack);
  if (!ctx.leiste) return <NavKopf className="detail" titel={titel} onBack={onBack} />;
  return (
    <button className="link back" onClick={onBack}>
      <ChevronLeft size={18} /> {davor}
    </button>
  );
}

// Leiste unten über den Tabs: was als Nächstes zu tun ist, rechts der Startknopf
export function StartLeiste({ titel, info, bild, disabled, onStart, id }) {
  return (
    <div className="start-leiste">
      <button id={id} disabled={disabled} onClick={onStart}>
        {bild}
        <span className="grow">
          <b>{titel}</b>
          {info && <small>{info}</small>}
        </span>
        <span className="sl-los">
          <Play size={18} fill="currentColor" />
        </span>
      </button>
    </div>
  );
}

// Knopf der Seite oben rechts im Kopf am PC
export function KopfAktion({ children }) {
  const [platz, setPlatz] = useState(null);
  useEffect(() => setPlatz(document.getElementById('pc-aktion')), []);
  return platz ? createPortal(children, platz) : null;
}
