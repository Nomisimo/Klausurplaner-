import React, { useMemo } from 'react';
import { avatarSvg } from '../antje/designer.js';

// Rundes Profilbild mit selbst gestalteter Antje. Ohne avatar: Standard-Antje.
// name nur angeben, wenn der Name nicht daneben steht (sonst liest ein Screenreader ihn doppelt).
export function ProfilBild({ avatar, name, groesse = 40, className = '' }) {
  const schluessel = JSON.stringify(avatar || null);
  const svg = useMemo(() => avatarSvg(JSON.parse(schluessel)), [schluessel]);
  const a11y = name ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true };
  return <span className={'profilbild ' + className} style={groesse ? { width: groesse, height: groesse } : undefined} {...a11y} dangerouslySetInnerHTML={{ __html: svg }} />;
}
