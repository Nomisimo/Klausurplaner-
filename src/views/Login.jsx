import React, { useEffect, useState } from 'react';
import { LogIn, Loader2 } from 'lucide-react';
import { desktop, login, sameOrigin, serverUrl, setLocal } from '../server-api.js';

// Anmeldung am Planer-Server. Konten legt der Admin an, es gibt keine Selbstregistrierung.
export function Login({ store }) {
  const fixed = sameOrigin();
  const [url, setUrl] = useState(serverUrl() || '');
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(store.loginNote || '');
  // Android-App: Anmeldung über Zitadel, wenn der Server sie anbietet (Text des Knopfs vom Server)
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
      store.clearCache();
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
      <div className="logo boot-logo">Prüfungsplaner</div>
      <p className="muted">Fachkraft für Veranstaltungstechnik. Melde dich mit dem Konto an, das du vom Admin bekommen hast. Dann hast du am Handy, im Browser und am PC denselben Stand.</p>
      <form onSubmit={submit}>
        {!fixed && (
          <label>
            Server-Adresse
            <input id="login-url" type="url" inputMode="url" placeholder="https://planer.example.de" value={url} onChange={(e) => setUrl(e.target.value)} required autoComplete="url" />
          </label>
        )}
        {zitadel && (
          <>
            <button type="button" className="primary big" onClick={mitZitadel}>
              <LogIn size={18} /> {zitadel}
            </button>
            <p className="muted">oder mit Name und Passwort vom Planer-Server:</p>
          </>
        )}
        <label>
          Name
          <input id="login-name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="username" />
        </label>
        <label>
          Passwort
          <input id="login-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" />
        </label>
        {err && <p className="error">{err}</p>}
        <button className="primary big" disabled={busy}>
          {busy ? <Loader2 className="spin" size={18} /> : <LogIn size={18} />} Anmelden
        </button>
      </form>
      {!fixed && (
        <p>
          <button className="link" onClick={local}>
            Ohne Server nutzen (nur auf diesem Gerät)
          </button>
        </p>
      )}
    </div>
  );
}
