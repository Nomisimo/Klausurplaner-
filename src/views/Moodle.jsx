import React, { useState } from 'react';
import { ExternalLink, Upload } from 'lucide-react';
import { useInhalt, speichereInhalt, pruefeMoodle } from '../inhalte.js';

// Moodle-Links: vom Server (für alle, Admin pflegt sie) oder, falls der Server sie nicht kennt,
// in den eigenen Einstellungen (nur für dieses Konto, wird mit dem Lernstand synchronisiert).
export function useMoodle(ctx) {
  const srv = useInhalt(ctx.store, 'moodle');
  return srv || (ctx.data && ctx.data.settings && ctx.data.settings.moodleLinks) || null;
}

export const zahlLinks = (o) => Object.values(o || {}).reduce((n, l) => n + l.length, 0);

// Links zu den Moodle-Kursen eines Fachs oder Themas.
export function MoodleLinks({ ctx, fach, thema, kompakt }) {
  const m = useMoodle(ctx);
  if (!m) return null;
  const links = (fach ? (m.faecher || {})[fach] : (m.themen || {})[thema]) || [];
  if (!links.length) return null;
  return (
    <div className={'moodle' + (kompakt ? ' kompakt' : '')}>
      {!kompakt && <h3>In Moodle</h3>}
      {links.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={14} /> {l.titel}
        </a>
      ))}
    </div>
  );
}

// Datei mit Moodle-Links speichern. Admins im Server-Modus speichern für alle;
// kennt der Server die Schnittstelle noch nicht (vor 0.5.0) oder läuft die App lokal,
// landen die Links in den eigenen Einstellungen.
export async function moodleSpeichern(ctx, text) {
  let roh;
  try {
    roh = JSON.parse(text);
  } catch (e) {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  const links = pruefeMoodle(roh);
  const n = zahlLinks(links.faecher) + zahlLinks(links.themen);
  const { store } = ctx;
  const admin = store.mode === 'server' && store.konto && store.konto.rolle === 'admin';
  if (admin) {
    try {
      await speichereInhalt('moodle', links);
      if (ctx.data.settings.moodleLinks) await store.putSettings({ moodleLinks: null });
      return `${n} Moodle-Links auf dem Server gespeichert, alle Konten sehen sie.`;
    } catch (e) {
      if (e.status !== 404 && e.status !== 405) throw e;
      await store.putSettings({ moodleLinks: links });
      return `Dein Server kennt Moodle-Links noch nicht (ältere Version als 0.5.0). Die ${n} Links sind deshalb erst einmal nur für dein Konto gespeichert. Nach dem Server-Update bitte noch einmal hochladen, dann sehen sie alle.`;
    }
  }
  await store.putSettings({ moodleLinks: links });
  return `${n} Moodle-Links für dein Konto gespeichert.`;
}

export function MoodleUpload({ ctx, knapp }) {
  const m = useMoodle(ctx);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const eigene = !useInhalt(ctx.store, 'moodle') && ctx.data.settings.moodleLinks;
  return (
    <div className="moodle-upload">
      {!knapp && (
        <p className="muted">
          JSON mit faecher (Fach-ID → Liste aus titel und url) und themen (Thema → Liste). Fach-IDs: elektro, licht, medien, netzwerk, ton, montage, planorg, wirtschaft. Die
          Links kommen nicht ins öffentliche Repo.
        </p>
      )}
      <p>
        {m ? `Gespeichert: ${zahlLinks(m.faecher)} Links zu Fächern, ${zahlLinks(m.themen)} zu Themen${eigene ? ' (nur für dein Konto)' : ''}.` : 'Noch keine Moodle-Links gespeichert.'}
      </p>
      <label className="file">
        <Upload size={16} /> moodle-links.json wählen
        <input
          type="file"
          accept=".json,application/json"
          id="moodle-file"
          hidden
          disabled={busy}
          onChange={async (e) => {
            const f = e.target.files[0];
            e.target.value = '';
            if (!f) return;
            setBusy(true);
            setErr('');
            setMsg('');
            try {
              setMsg(await moodleSpeichern(ctx, await f.text()));
            } catch (x) {
              setErr(x.message || String(x));
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {err && <p className="error">{err}</p>}
      {msg && <p className="okmsg">{msg}</p>}
    </div>
  );
}
