import React, { useEffect, useSyncExternalStore } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { desktop } from '../server-api.js';
import { sucheErgebnis, apkVon, RELEASES_URL } from '../update.js';
import { DATENSCHUTZ_URL } from '../datenschutz.js';
import { Card } from './ui.jsx';

// Updates der PC-App wie in der Planer-Familie: beim Start auf GitHub nachsehen,
// Windows lädt und installiert selbst, am Mac wird das DMG geladen und geöffnet.
// Ein gemeinsamer Zustand für Hinweisleiste und Versionskarte.
let state = { version: '', update: null, status: '', auto: false, mac: false };
const subs = new Set();
const set = (fn) => {
  state = fn(state);
  for (const f of subs) f();
};

async function check(manuell) {
  const version = await desktop.version();
  set((c) => ({ ...c, version }));
  if (!version || version === 'dev') return manuell && set((c) => ({ ...c, status: 'Entwicklungsversion: keine Updates.' }));
  if (manuell) set((c) => ({ ...c, status: 'Suche …' }));
  const list = await desktop.fetchReleases();
  if (!list) return manuell && set((c) => ({ ...c, status: navigator.onLine === false ? 'Kein Internet.' : 'GitHub antwortet gerade nicht. Versuch es später noch mal.' }));
  const { neu: n, ohneApk } = sucheErgebnis(list, version, !!desktop.android);
  if (n) {
    set((c) => ({ ...c, update: { ...(c.update || {}), tag: n.tag_name.replace(/^v/, ''), url: n.html_url || RELEASES_URL, apk: apkVon(n) }, status: /geladen|bereit/.test(c.status) ? c.status : `Neue Version ${n.tag_name} verfügbar.` }));
  } else if (manuell && ohneApk) set((c) => ({ ...c, status: `Version ${ohneApk.tag_name.replace(/^v/, '')} gibt es noch nicht als Android-App.` }));
  else if (manuell) set((c) => ({ ...c, status: `Du nutzt die neueste Version (${version}).` }));
  if (manuell) desktop.checkForUpdates();
}

let started = false;
function start() {
  if (started) return;
  started = true;
  check(false);
  desktop.checkForUpdates().then((r) => set((c) => ({ ...c, auto: !!(r && r.auto), mac: !!(r && r.mac) })));
  desktop.onUpdateStatus((m) => {
    if (m.type === 'available') set((c) => ({ ...c, update: { url: RELEASES_URL, ...(c.update || {}), tag: m.version }, status: `Version ${m.version} wird geladen …` }));
    else if (m.type === 'downloading') set((c) => ({ ...c, status: `Update wird geladen … ${m.percent} %` }));
    else if (m.type === 'installing-after-download') set((c) => ({ ...c, status: 'Update wird geladen und danach installiert …' }));
    else if (m.type === 'downloaded') set((c) => ({ ...c, update: { url: RELEASES_URL, ...(c.update || {}), bereit: true }, status: 'Update ist bereit. „Neu starten“ installiert es.' }));
    else if (m.type === 'mac-dmg-offen') set((c) => ({ ...c, update: { ...(c.update || {}), macOffen: true }, status: `Version ${m.version} ist geöffnet. Prüfungsplaner beenden, im Finder-Fenster auf „Programme“ ziehen, „Ersetzen“ wählen und neu starten.` }));
    else if (m.type === 'up-to-date') set((c) => (c.status === 'Suche …' ? { ...c, status: 'Du nutzt die neueste Version.' } : c));
    else if (m.type === 'error') set((c) => ({ ...c, status: /verfügbar/.test(c.status) ? c.status : 'Automatisches Update nicht möglich. Download-Seite nutzen.' }));
  });
}

function install() {
  if (state.mac && state.update && state.update.tag) {
    if (!state.update.macOffen) desktop.macUpdateLaden(state.update.tag).then((r) => !(r && r.ok) && set((c) => ({ ...c, status: 'Download läuft schon oder ist nicht möglich. Download-Seite nutzen.' })));
    return;
  }
  desktop.installUpdate(state.update && state.update.apk);
}

function useUpdate() {
  const s = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
  );
  useEffect(start, []);
  return { ...s, check, install };
}

export function UpdateBanner() {
  if (!desktop || !desktop.version || desktop.play) return null;
  return <Banner />;
}

function Banner() {
  const u = useUpdate();
  if (!u.update) return null;
  return (
    <div className="banner update">
      <span>{u.status || `Neue Version ${u.update.tag} verfügbar.`}</span>
      {!u.update.macOffen && (
        <button className="small" onClick={u.install}>
          <Download size={15} /> {u.update.bereit ? 'Neu starten' : u.mac ? 'Laden' : u.auto ? 'Installieren' : desktop.android ? 'Laden' : 'Download-Seite'}
        </button>
      )}
    </div>
  );
}

// Version der Web-App, beim Bauen aus package.json eingesetzt.
export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

export function Datenschutz({ ctx }) {
  const selbst = ctx.store.mode === 'server' && ctx.store.selbst;
  return (
    <Card>
      <h2>Datenschutz</h2>
      <p className="muted">Welche Daten App und Server speichern, wer sie sieht und wie du sie löschst.</p>
      <p>
        <a href={DATENSCHUTZ_URL} target="_blank" rel="noopener noreferrer">
          Datenschutzerklärung öffnen
        </a>
      </p>
      {selbst && (
        <div className="actions">
          <button onClick={() => ctx.go('konto/daten')}>Meine Daten ansehen</button>
          <button onClick={() => ctx.go('konto/loeschen')}>Konto löschen</button>
        </div>
      )}
    </Card>
  );
}

export function VersionCard() {
  if (!desktop || !desktop.version)
    return (
      <Card>
        <h2>App-Version</h2>
        <p className="muted">Prüfungsplaner {APP_VERSION}</p>
      </Card>
    );
  // Aus dem Play Store: Updates kommen nur von dort
  if (desktop.play)
    return (
      <Card>
        <h2>Android-App</h2>
        <p className="muted">Version {APP_VERSION}. Updates kommen über Google Play.</p>
      </Card>
    );
  return <VersionInner />;
}

function VersionInner() {
  const u = useUpdate();
  return (
    <Card>
      <h2>{desktop.android ? 'Android-App' : 'PC-App'}</h2>
      <p className="muted">
        Version {u.version || '…'}
        {desktop.android ? '. „Laden“ holt die neue APK, danach antippen und installieren.' : ''}
      </p>
      <button className="small" onClick={() => u.check(true)}>
        <RefreshCw size={15} /> Nach Updates suchen
      </button>
      {u.status && <p>{u.status}</p>}
    </Card>
  );
}
