import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { Store } from './store.js';
import { desktop } from './server-api.js';
import { androidStart } from './android.js';

androidStart(desktop);
const store = new Store();
store.start();
createRoot(document.getElementById('root')).render(<App store={store} />);

// Kopfzeile am Handy: erst wenn Inhalt darunter liegt, bekommt sie ihr Glas (oberflaeche.css)
const gescrollt = () => document.documentElement.classList.toggle('gescrollt', scrollY > 6);
addEventListener('scroll', gescrollt, { passive: true });

// Web-App vom Planer-Server: Service Worker merkt sich die App, damit sie auch ohne Netz startet.
// Den Lernstand hält die App ohnehin zwischengespeichert und schickt Änderungen nach.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && /^\/lernen\/?$/.test(location.pathname) && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const anmelden = () => navigator.serviceWorker.register('/lernen/sw.js', { scope: '/lernen' }).catch(() => {});
  // Die App startet erst nach dem Startbild, „load“ kann dann schon vorbei sein
  if (document.readyState === 'complete') anmelden();
  else addEventListener('load', anmelden);
}
