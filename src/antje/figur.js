import POSEN from './posen.js';
import { POSE } from './sprueche.js';

// Welche Motiv-ID zeigt Antje für eine Pose oder einen Anlass?
// Reihenfolge: Anlass direkt (richtig, falsch …), dann die Pose aus sprueche.js, dann neutral.
// thema: 'thema.licht' usw. Das erste Motiv der Liste ist das Hauptmotiv, die anderen sind Abwechslung.
export function motivListe(schluessel) {
  if (!schluessel) return POSEN.neutral;
  if (schluessel.startsWith('thema.')) return (POSEN.thema || {})[schluessel.slice(6)] || POSEN.neutral;
  const l = POSEN[schluessel];
  if (Array.isArray(l) && l.length) return l;
  const p = POSE[schluessel];
  if (p && Array.isArray(POSEN[p]) && POSEN[p].length) return POSEN[p];
  return POSEN.neutral;
}

// abwechseln: false nimmt immer das Hauptmotiv
export function motivFuer(schluessel, { abwechseln = true, zufall = Math.random } = {}) {
  const l = motivListe(schluessel);
  if (!abwechseln || l.length < 2) return l[0];
  // Hauptmotiv in der Hälfte der Fälle, sonst eine Alternative
  const r = zufall();
  return r < 0.5 ? l[0] : l[1 + Math.floor(((r - 0.5) / 0.5) * (l.length - 1))] || l[0];
}

// Motive liegen gepackt (deflate + base64) in motive.js und werden beim ersten Zeigen entpackt.
const entpackt = new Map();
export function ladeMotiv(id, motive) {
  if (!entpackt.has(id)) {
    const b64 = motive[id];
    if (!b64) return Promise.resolve('');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const p = new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')))
      .text()
      .catch(() => '');
    entpackt.set(id, p);
  }
  return entpackt.get(id);
}
