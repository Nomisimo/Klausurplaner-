import React, { useEffect, useState } from 'react';
import { KeyRound, Loader2, LogIn, Server, UserRound } from 'lucide-react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { DATENSCHUTZ_URL } from '../datenschutz.js';
import { desktop, login, sameOrigin, serverUrl, setLocal } from '../server-api.js';

// Anmeldung am Planer-Server. Konten legt der Admin an, es gibt keine Selbstregistrierung.
export function Login({ store }) {
  const fixed = sameOrigin();
  const [url, setUrl] = useState(serverUrl() || '');
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(store.loginNote || '');
  // PC- und Android-App: Anmeldung über Zitadel, wenn der Server sie anbietet (Text des Knopfs vom Server)
  const [zitadel, setZitadel] = useState(null);
  const kannZitadel = !fixed && desktop && desktop.zitadelInfo;
  useEffect(() => {
    if (!kannZitadel) return undefined;
    let aus = false;
    const t = setTimeout(() => desktop.zitadelInfo(url).then((k) => !aus && setZitadel(k)), 500);
    return () => {
      aus = true;
      clearTimeout(t);
    };
  }, [url]);

  async function mitZitadel() {
    setErr('');
    try {
      await desktop.zitadelAnmelden(url);
    } catch (e2) {
      setErr(`Anmeldung konnte nicht starten (${e2.message || e2}).`);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await login(url, name.trim(), pw);
      store.loginNote = '';
      await store.clearCache();
      await store.startServer();
    } catch (e2) {
      setErr(e2.status === 0 ? `${e2.message}. Stimmt die Adresse?` : e2.message);
      setBusy(false);
    }
  }

  function local() {
    setLocal(true);
    store.startLocal('Ohne Server: Dein Stand liegt nur auf diesem Gerät. Unter Profil → Konto kannst du dich später mit einem Server verbinden.');
  }

  return (
    <div className="login">
      <AntjeFigur className="login-antje" pose="begruessung" abwechseln={false} />
      <h1>Prüfungsplaner</h1>
      <form onSubmit={submit}>
        {zitadel && (
          <>
            <button type="button" className="primary big" onClick={mitZitadel}>
              <LogIn size={18} /> {zitadel}
            </button>
            <p className="muted">oder mit Name und Passwort</p>
          </>
        )}
        <div className="login-felder">
          {!fixed && (
            <label>
              <Server size={19} aria-hidden="true" />
              <input id="login-url" type="url" inputMode="url" aria-label="Server-Adresse" placeholder="https://planer.example.de" value={url} onChange={(e) => setUrl(e.target.value)} required autoComplete="url" />
            </label>
          )}
          <label>
            <UserRound size={19} aria-hidden="true" />
            <input id="login-name" aria-label="Name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="username" />
          </label>
          <label>
            <KeyRound size={19} aria-hidden="true" />
            <input id="login-pw" type="password" aria-label="Passwort" placeholder="Passwort" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" />
          </label>
        </div>
        {err && <p className="error">{err}</p>}
        <button className="primary big" disabled={busy}>
          {busy && <Loader2 className="spin" size={18} />} Anmelden
        </button>
      </form>
      {!fixed && (
        <button className="link" onClick={local}>
          Ohne Konto nutzen
        </button>
      )}
      <p className="muted small-text">Dein Konto bekommst du vom Admin.</p>
      <p className="muted small-text">
        <a href={DATENSCHUTZ_URL} target="_blank" rel="noopener noreferrer">
          Datenschutz
        </a>
      </p>
    </div>
  );
}
