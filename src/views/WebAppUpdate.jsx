import React, { useEffect, useSyncExternalStore } from 'react';
import { Download, Loader2, RefreshCw } from 'lucide-react';
import { api, sameOrigin } from '../server-api.js';
import { abonniere, zustand, suchen, aktualisieren, SERVER_BEFEHL } from '../webapp-update.js';
import { Card, useAsync, Status } from './ui.jsx';

const useWebAppUpdate = () => useSyncExternalStore(abonniere, zustand);

function UpdateKnopf({ u, klein }) {
  const laedt = u.laeuft === 'laden';
  if (u.fertig && sameOrigin())
    return (
      <button className={klein ? 'small' : 'primary'} onClick={() => location.reload()}>
        <RefreshCw size={15} /> Neu laden
      </button>
    );
  if (!u.stand || !u.stand.app.neu) return null;
  return (
    <button className={klein ? 'small' : 'primary'} disabled={!!u.laeuft} onClick={aktualisieren}>
      {laedt ? <Loader2 size={15} className="spin" /> : <Download size={15} />} {laedt ? 'Wird geladen …' : `Auf ${u.stand.app.neueste} aktualisieren`}
    </button>
  );
}

// Der Service Worker startet die gespeicherte App und holt eine neue Fassung im Hintergrund.
// Beim nächsten Öffnen gilt sie von selbst, hier geht es auch gleich.
export function NeueFassung() {
  const neu = useSyncExternalStore(abonniere, () => zustand().bereit);
  if (!neu) return null;
  return (
    <div className="banner update">
      <span>Eine neue Version ist da.</span>
      <button className="small" onClick={() => location.reload()}>
        <RefreshCw size={15} /> Neu laden
      </button>
    </div>
  );
}

// Hinweisleiste für Admins in der Web-App. Die PC- und Android-App zeigen dort ihr eigenes Update.
export function WebAppBanner() {
  const u = useWebAppUpdate();
  useEffect(() => {
    suchen({ still: true });
  }, []);
  const neu = u.stand && u.stand.app.neu;
  if (!neu && !(u.fertig && sameOrigin())) return null;
  return (
    <div className="banner update">
      <span>{u.fehler || (u.fertig ? u.meldung || `Version ${u.fertig} ist auf dem Server.` : `Neue Version ${u.stand.app.neueste} für die Web-App.`)}</span>
      <UpdateKnopf u={u} klein />
    </div>
  );
}

export function WebAppKarte({ hochladen = true }) {
  const u = useWebAppUpdate();
  const a = useAsync();
  useEffect(() => {
    suchen();
  }, []);
  const { app, server } = u.stand || {};
  return (
    <>
      <Card>
        <h2>Web-App auf dem Server</h2>
        {u.alt && <p className="muted">Der Update-Knopf braucht Planer-Server 0.13.0 oder neuer. Bis dahin die Datei unten hochladen.</p>}
        {app && (
          <p className="muted">
            {app.installiert === null ? 'Noch nicht auf dem Server' : `Installiert: ${app.installiert || 'unbekannt'}`} · Neueste:{' '}
            <a href={app.url} target="_blank" rel="noreferrer">
              {app.neueste}
            </a>
          </p>
        )}
        {!u.alt && (
          <div className="actions">
            <UpdateKnopf u={u} />
            <button className="small" disabled={!!u.laeuft} onClick={() => suchen({ frisch: true })}>
              {u.laeuft === 'suchen' ? <Loader2 size={15} className="spin" /> : <RefreshCw size={15} />} Nach Updates suchen
            </button>
          </div>
        )}
        <Status a={{ err: u.fehler, msg: u.meldung }} />
        {hochladen && <details>
          <summary>Datei von Hand hochladen</summary>
          <p className="muted">pruefungsplaner.html wählen. Die Version gilt danach für alle unter /lernen.</p>
          <input
            type="file"
            accept=".html,text/html"
            onChange={(e) => {
              const f = e.target.files[0];
              e.target.value = '';
              if (f)
                a.run(async () => api('PUT', '/api/lernen/app', { html: await f.text() }), (r) => `Hochgeladen (${Math.round(r.bytes / 1024)} KB).`).then((r) => r && !u.alt && suchen());
            }}
          />
          <Status a={a} />
        </details>}
      </Card>
      {server && (
        <Card>
          <h2>Planer-Server</h2>
          <p className="muted">
            Installiert: {server.installiert}
            {server.neueste && (
              <>
                {' · Neueste: '}
                <a href={server.url} target="_blank" rel="noreferrer">
                  {server.neueste}
                </a>
              </>
            )}
          </p>
          {server.neu && (
            <>
              <p>Es gibt eine neue Version. Auf dem Server im Ordner von Planer-Server ausführen:</p>
              <pre className="befehl">{SERVER_BEFEHL}</pre>
            </>
          )}
        </Card>
      )}
    </>
  );
}
