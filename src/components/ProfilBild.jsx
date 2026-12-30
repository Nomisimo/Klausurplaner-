import React, { useEffect, useState } from 'react';
import { BAUKASTEN } from '../antje/baukasten.js';
import { ladeMotiv } from '../antje/figur.js';
import { avatarNormal, avatarSvg } from '../antje/designer.js';

// Fertige Bilder als Adresse merken. Als <img> statt eingebettet, weil ein Bild viele Pfade hat
// und in Listen und im Designer viele Bilder gleichzeitig zu sehen sind.
const HOECHSTENS = 150;
const bilder = new Map();
let teile;
const ladeTeile = () => (teile ||= ladeMotiv('baukasten', { baukasten: BAUKASTEN }).then(JSON.parse));
const bauen = async (schluessel) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatarSvg(JSON.parse(schluessel), await ladeTeile()));
function bildFuer(schluessel) {
  if (!bilder.has(schluessel)) {
    if (bilder.size >= HOECHSTENS) bilder.delete(bilder.keys().next().value);
    const e = { url: '' };
    e.fertig = bauen(schluessel).then((url) => (e.url = url));
    bilder.set(schluessel, e);
  }
  return bilder.get(schluessel);
}

// Rundes Profilbild mit selbst gestalteter Antje. Ohne avatar: Standard-Antje.
// name nur angeben, wenn der Name nicht daneben steht (sonst liest ein Screenreader ihn doppelt).
export function ProfilBild({ avatar, name, groesse = 40, className = '' }) {
  const schluessel = JSON.stringify(avatarNormal(avatar));
  const [url, setUrl] = useState(() => bildFuer(schluessel).url);
  useEffect(() => {
    let aktiv = true;
    const e = bildFuer(schluessel);
    if (e.url) setUrl(e.url);
    else e.fertig.then((u) => aktiv && setUrl(u)); // bis dahin bleibt das vorige Bild stehen
    return () => {
      aktiv = false;
    };
  }, [schluessel]);
  return (
    <span className={'profilbild ' + className} style={groesse ? { width: groesse, height: groesse } : undefined}>
      {url && <img src={url} alt={name || ''} draggable={false} />}
    </span>
  );
}
