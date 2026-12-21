import React, { useState } from 'react';
import { Inbox } from 'lucide-react';
import { fz } from '../formelzeichen.js';
import { leseQuellen } from '../quellen.js';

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
      fz(t)
    ),
  );
}

const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];

// Quellen eines Textes: Steht am Ende einer Quelle ein Link, wird ihr Titel zum Link.
export function Quellen({ text }) {
  return leseQuellen(text).map((q, i) => (
    <React.Fragment key={i}>
      {i > 0 && '; '}
      {q.url ? (
        <a href={q.url} target="_blank" rel="noopener noreferrer">
          {q.titel || host(q.url)}
        </a>
      ) : (
        <MitLinks text={q.titel} />
      )}
    </React.Fragment>
  ));
}
export const quellenKurz = (text) => leseQuellen(text).map((q) => q.titel.replace(/https?:\/\/\S+/g, host) || host(q.url)).join('; ');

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
      <span className="grow">Deine Änderung liegt in den Meldungen und gilt, sobald sie freigegeben ist.</span>
      {location.hash !== '#verwaltung/meldungen' && (
        <button className="small" onClick={() => ctx.go('verwaltung/meldungen')}>
          Zu den Meldungen
        </button>
      )}
    </Card>
  );
}
