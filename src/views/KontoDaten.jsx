import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, Trash2 } from 'lucide-react';
import { api, desktop } from '../server-api.js';
import { ausschalten as mitteilungenAus } from '../mitteilungen.js';
import { abschnitte, zeit } from '../auskunft.js';
import { Card, useAsync, Status } from './ui.jsx';

// Auskunft: was der Server zum eigenen Konto gespeichert hat. Die ganze Auskunft gibt es als Datei.
export function MeineDaten() {
  const [daten, setDaten] = useState(null);
  const [kopiert, setKopiert] = useState(false);
  const a = useAsync();
  const laden = () => a.run(async () => setDaten(await api('GET', '/api/lernen/ich/daten')));
  useEffect(() => {
    laden();
  }, []);
  const text = () => JSON.stringify(daten, null, 1);

  function herunterladen() {
    const url = URL.createObjectURL(new Blob([text()], { type: 'application/json' }));
    const el = document.createElement('a');
    el.href = url;
    el.download = `pruefungsplaner-meine-daten-${new Date().toLocaleDateString('sv-SE')}.json`;
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  const kopieren = () =>
    a.run(async () => {
      await navigator.clipboard.writeText(text());
      setKopiert(true);
      setTimeout(() => setKopiert(false), 2000);
    });

  if (!daten)
    return (
      <Card>
        <h2>Meine Daten</h2>
        {a.busy && (
          <p className="muted">
            <Loader2 size={16} className="spin" /> Wird geladen …
          </p>
        )}
        <Status a={a} />
        {a.err && <button onClick={laden}>Nochmal versuchen</button>}
      </Card>
    );
  return (
    <>
      <Card>
        <h2>Meine Daten</h2>
        <p className="muted">Das hat der Server zu deinem Konto gespeichert, Stand {zeit(daten.stand)}. Jede einzelne Antwort steht in der vollständigen Auskunft.</p>
        <div className="actions">
          {/* Die Android-App kann keine Dateien speichern */}
          {!(desktop && desktop.android) && (
            <button onClick={herunterladen}>
              <Download size={16} /> Alles herunterladen
            </button>
          )}
          <button onClick={kopieren}>
            {kopiert ? <Check size={16} /> : <Copy size={16} />} {kopiert ? 'Kopiert' : 'Alles kopieren'}
          </button>
        </div>
        <Status a={a} />
      </Card>
      {abschnitte(daten).map((s) => (
        <Card key={s.id} className="auskunft">
          <h2>{s.titel}</h2>
          <dl>
            {s.zeilen.map(([name, wert], i) => (
              <div key={i}>
                <dt>{name}</dt>
                <dd>{wert}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </>
  );
}

// Eigenes Konto löschen. Konten ohne eigenes Passwort (Anmeldedienst) bestätigen mit ihrem Namen.
export function KontoLoeschen({ ctx }) {
  const { store } = ctx;
  const mitPasswort = store.selbst.passwort;
  const [wert, setWert] = useState('');
  const a = useAsync();
  const loeschen = (e) => {
    e.preventDefault();
    a.run(async () => {
      await api('DELETE', '/api/lernen/ich', mitPasswort ? { passwort: wert } : { name: wert });
      await mitteilungenAus().catch(() => '');
      await store.kontoGeloescht();
    });
  };
  return (
    <Card>
      <h2>Konto löschen</h2>
      <p>Das löscht sofort und endgültig:</p>
      <ul>
        <li>dein Konto und die Anmeldung auf allen Geräten</li>
        <li>Lernstand, Einstellungen, Punkte und eigene Karten</li>
        <li>Freundschaften, Sterne und die Moodle-Verbindung</li>
      </ul>
      <p className="muted">Deine Meldungen und Änderungen an Aufgaben bleiben, aber ohne deinen Namen. Spiele mit anderen verschwinden spätestens nach 14 Tagen, Kopien in Sicherungen mit deren Ablauf.</p>
      <p className="muted">Ein Konto beim Anmeldedienst bleibt bestehen. Meldest du dich damit wieder an, beginnt ein neues, leeres Konto.</p>
      <p>
        <button className="link" type="button" onClick={() => ctx.go('konto/daten')}>
          Vorher meine Daten ansehen
        </button>
      </p>
      <form className="form" onSubmit={loeschen}>
        {mitPasswort ? (
          <input type="password" aria-label="Passwort" placeholder="Dein Passwort" value={wert} onChange={(e) => setWert(e.target.value)} autoComplete="current-password" required />
        ) : (
          <input aria-label="Name" placeholder={`Zum Bestätigen „${store.konto.name}“ eintippen`} value={wert} onChange={(e) => setWert(e.target.value)} autoComplete="off" autoCapitalize="none" required />
        )}
        <div className="actions">
          <button className="danger" disabled={a.busy || !wert.trim()}>
            {a.busy ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />} Konto endgültig löschen
          </button>
        </div>
      </form>
      <Status a={a} />
    </Card>
  );
}
