import React, { useEffect, useState } from 'react';
import { ArrowRight, Download, Share } from 'lucide-react';
import { BERUF } from '../data/curriculum.js';
import { desktop, serverUrl } from '../server-api.js';
import { geraetArt } from '../mitteilungen.js';
import { neuesteVersion, apkVon, RELEASES_URL } from '../update.js';
import { neuLadenFuerSymbol, schrittMerken } from '../symbol.js';

// Womit sich die App auf diesem Gerät installieren lässt: 'ios' (Home-Bildschirm), 'android' (APK) oder null.
// Nur in der Web-App vom Server, im Browser. Wer sie schon installiert hat, sieht nichts.
export function installierbar(store, nav = navigator, mm = typeof matchMedia !== 'undefined' ? matchMedia : null) {
  if (store.mode !== 'server' || desktop) return null;
  const { ios, homescreen } = geraetArt(nav, mm);
  if (homescreen) return null;
  return ios ? 'ios' : /Android/.test(nav.userAgent) ? 'android' : null;
}

// Letzter Schritt der Ersteinrichtung, wenn der Beruf feststeht: App auf den Home-Bildschirm (iPhone) oder APK laden (Android)
export function Installieren({ ctx, art, onDone }) {
  const [apk, setApk] = useState(RELEASES_URL + '/latest'); // bis die Adresse der Datei da ist: Seite mit allen Dateien
  const symbol = document.querySelector('link[rel="apple-touch-icon"]');
  useEffect(() => {
    schrittMerken(true); // bleibt nach dem Neuladen stehen
    if (art === 'ios') neuLadenFuerSymbol(ctx.store, BERUF.id);
    else
      fetch('https://api.github.com/repos/Nomisimo/Klausurplaner-/releases?per_page=20')
        .then((r) => (r.ok ? r.json() : []))
        .then((l) => apkVon(neuesteVersion(l.filter(apkVon))))
        .then((url) => url && setApk(url))
        .catch(() => {});
  }, []);
  const weiter = () => {
    schrittMerken(false);
    onDone();
  };
  return (
    <div className="session einstieg">
      <header className="s-top">
        <b>Einrichten</b>
        <div className="s-prog">
          <i style={{ width: '100%' }} />
        </div>
      </header>
      <div className="s-body installieren">
        {symbol && <img src={symbol.href} alt={`App-Symbol für ${BERUF.kurz}`} width="96" height="96" />}
        <h1>{art === 'ios' ? 'Auf den Home-Bildschirm' : 'Als Android-App'}</h1>
        {art === 'ios' ? (
          <>
            <p>So startet der Planer im Vollbild, mit dem Symbol für {BERUF.kurz}, und kann dich ans Lernen erinnern.</p>
            <ol className="rundgang-home">
              <li>
                In Safari auf Teilen tippen <Share size={15} aria-label="Teilen" />. Siehst du es nicht, steckt es hinter den drei Punkten neben der Adresse.
              </li>
              <li>Nach unten scrollen und „Zum Home-Bildschirm“ wählen</li>
              <li>„Hinzufügen“ antippen und die App vom Home-Bildschirm öffnen</li>
              <li>Dort noch einmal anmelden. Deine Einstellungen und dein Lernstand sind dann da.</li>
            </ol>
          </>
        ) : (
          <>
            <p>Die App für Android 8 oder neuer hat ein Symbol passend zu deinem Beruf und meldet sich, wenn es eine neue Version gibt.</p>
            <ol className="rundgang-home">
              <li>APK laden und antippen</li>
              <li>Fragt Android, ob der Browser Apps installieren darf: erlauben</li>
              <li>
                App öffnen und anmelden. Server-Adresse: <b className="adresse">{serverUrl() || location.origin}</b>
              </li>
            </ol>
          </>
        )}
        <div className="actions">
          {art === 'android' && (
            <button className="primary big" id="inst-apk" onClick={() => window.open(apk, '_blank', 'noopener')}>
              <Download size={18} /> APK laden
            </button>
          )}
          <button id="inst-weiter" onClick={weiter}>
            Im Browser weiter <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
