import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, Upload, X } from 'lucide-react';
import { faecher as faecherVon } from '../data/faecher.js';
import { BERUF, FIELDS } from '../data/curriculum.js';
import { linkOk } from '../quellen.js';
import { appLink, istMoodle } from '../moodle.js';
import { inMoodleApp } from '../moodle-konto.js';
import { istHandy } from '../local-ai.js';
import { Card, useAsync, Status } from './ui.jsx';
import { SERVER_ALT } from '../store.js';
import { useInhalt, speichereInhalt, pruefeMoodle } from '../inhalte.js';

// Moodle-Links: vom Server (für alle, Admin pflegt sie) oder, falls der Server sie nicht kennt,
// in den eigenen Einstellungen (nur für dieses Konto, wird mit dem Lernstand synchronisiert).
// Jeder Beruf hat eigene Links: „moodle“ (Veranstaltungstechnik) und „moodle-but“. In den eigenen Einstellungen nur der erste.
const inhaltName = () => (BERUF.id === 'vt' ? 'moodle' : `moodle-${BERUF.id}`);
export function useMoodle(ctx) {
  const srv = useInhalt(ctx.store, inhaltName());
  if (BERUF.id !== 'vt') return srv;
  return srv || (ctx.data && ctx.data.settings && ctx.data.settings.moodleLinks) || null;
}

export const zahlLinks = (o) => Object.values(o || {}).reduce((n, l) => n + l.length, 0);

// Knopf zu Moodle: im Browser, am Handy auf Wunsch in der Moodle-App
export function MoodleKnopf({ url, app = url, icon, children }) {
  const inApp = inMoodleApp() && istHandy() && istMoodle(app);
  return (
    <a className="knopf-link" href={inApp ? appLink(app) : url} {...(inApp ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
      {icon} {children}
    </a>
  );
}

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
        <MoodleKnopf key={l.url} url={l.url} icon={<ExternalLink size={14} />}>
          {l.titel}
        </MoodleKnopf>
      ))}
    </div>
  );
}

// Datei mit Moodle-Links speichern. Admins reichen sie für alle ein (Freigabe unter Meldungen).
// Ohne Server landen die Links in den eigenen Einstellungen.
export async function moodleSpeichern(ctx, text, alt) {
  let roh;
  try {
    roh = JSON.parse(text);
  } catch (e) {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  // Teile, die in der Datei fehlen (etwa das Verzeichnis der Dokumente), bleiben, wie sie sind
  const { faecher, themen, ...bestand } = alt || {};
  const links = { ...bestand, ...pruefeMoodle(roh) };
  const n = zahlLinks(links.faecher) + zahlLinks(links.themen) + zahlLinks(links.lexikon) + (links.dokumente || []).length;
  const { store } = ctx;
  const admin = store.mode === 'server' && store.konto && store.konto.rolle === 'admin';
  if (admin) {
    if (!store.freigabe) throw new Error(SERVER_ALT);
    await speichereInhalt(inhaltName(), links);
    if (BERUF.id === 'vt' && ctx.data.settings.moodleLinks) await store.putSettings({ moodleLinks: null });
    await store.sync();
    return `${n} Moodle-Links liegen in den Meldungen. Nach der Freigabe sehen sie alle Konten.`;
  }
  if (BERUF.id !== 'vt') throw new Error('Moodle-Links für diesen Beruf kann nur ein Admin hochladen.');
  await store.putSettings({ moodleLinks: links });
  return `${n} Moodle-Links für dein Konto gespeichert.`;
}

export function MoodleUpload({ ctx, knapp }) {
  const m = useMoodle(ctx);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const eigene = !useInhalt(ctx.store, inhaltName()) && BERUF.id === 'vt' && ctx.data.settings.moodleLinks;
  return (
    <div className="moodle-upload">
      {!knapp && (
        <p className="muted">
          JSON mit faecher (Fach-ID → Liste aus titel und url) und themen (Thema → Liste), dazu kurse und dokumente für die Suche. Fach-IDs: {faecherVon().map((f) => f.id).join(', ')}. Die
          Links kommen nicht ins öffentliche Repo.
        </p>
      )}
      <p>
        {m ? `Gespeichert: ${zahlLinks(m.faecher)} Links zu Fächern, ${zahlLinks(m.themen)} zu Themen, ${zahlLinks(m.lexikon)} zu Lexikon-Einträgen${m.dokumente ? `, ${m.dokumente.length} Dokumente für die Suche` : ''}${eigene ? ' (nur für dein Konto)' : ''}.` : 'Noch keine Moodle-Links gespeichert.'}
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
              setMsg(await moodleSpeichern(ctx, await f.text(), m));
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

const themenListe = () => [...new Set(FIELDS.flatMap((f) => f.topics))].sort((a, b) => a.localeCompare(b, 'de'));
const alsZeilen = (m) => ['faecher', 'themen'].flatMap((teil) => Object.entries((m && m[teil]) || {}).flatMap(([k, l]) => l.map((x) => ({ ziel: `${teil}:${k}`, titel: x.titel, url: x.url }))));
function ausZeilen(zeilen) {
  const out = { faecher: {}, themen: {} };
  for (const z of zeilen) {
    if (!z.url.trim()) continue;
    const [teil, ...k] = z.ziel.split(':');
    (out[teil][k.join(':')] ||= []).push({ titel: z.titel.trim() || z.url.trim(), url: z.url.trim() });
  }
  return out;
}

// Links zu ganzen Kursen, je Fach oder Thema. Gespeichert wird in den Meldungen-Pool.
export function KursLinks({ ctx }) {
  const m = useMoodle(ctx);
  const start = useMemo(() => alsZeilen(m), [m]);
  const [eigene, setEigene] = useState(null); // null: nichts geändert
  const zeilen = eigene || start;
  const a = useAsync();
  const setze = (i, patch) => setEigene(zeilen.map((z, j) => (j === i ? { ...z, ...patch } : z)));
  const themen = [...new Set([...themenListe(), ...zeilen.filter((z) => z.ziel.startsWith('themen:')).map((z) => z.ziel.slice(7))])];
  const kaputt = zeilen.some((z) => !linkOk(z.url) || (z.titel.trim() && !z.url.trim()));
  return (
    <Card>
      <h2>Links zu ganzen Kursen</h2>
      {zeilen.map((z, i) => (
        <div key={i} className="kurs-zeile">
          <select value={z.ziel} aria-label={`Fach oder Thema ${i + 1}`} onChange={(e) => setze(i, { ziel: e.target.value })}>
            <optgroup label="Fächer">
              {faecherVon().map((f) => (
                <option key={f.id} value={'faecher:' + f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Themen">
              {themen.map((t) => (
                <option key={t} value={'themen:' + t}>
                  {t}
                </option>
              ))}
            </optgroup>
          </select>
          <input value={z.titel} aria-label={`Titel ${i + 1}`} placeholder="Titel" onChange={(e) => setze(i, { titel: e.target.value })} />
          <input type="url" className={linkOk(z.url) ? '' : 'falsch'} value={z.url} aria-label={`Link ${i + 1}`} placeholder="https://…" onChange={(e) => setze(i, { url: e.target.value })} />
          <button className="icon-btn" aria-label={`Link ${i + 1} entfernen`} onClick={() => setEigene(zeilen.filter((_, j) => j !== i))}>
            <X size={16} />
          </button>
        </div>
      ))}
      <div className="actions">
        <button className="small" onClick={() => setEigene([...zeilen, { ziel: 'faecher:' + faecherVon()[0].id, titel: '', url: '' }])}>
          <Plus size={15} /> Kurs-Link
        </button>
        <button className="primary small" disabled={!eigene || a.busy || kaputt || !zeilen.some((z) => z.url.trim())} onClick={() => a.run(() => moodleSpeichern(ctx, JSON.stringify(ausZeilen(zeilen)), m), (t) => t).then((r) => r && setEigene(null))}>
          Zur Freigabe schicken
        </button>
        {eigene && (
          <button className="link small" onClick={() => setEigene(null)}>
            Verwerfen
          </button>
        )}
      </div>
      <Status a={a} />
      <details>
        <summary>Als Datei hochladen</summary>
        <MoodleUpload ctx={ctx} />
      </details>
    </Card>
  );
}
