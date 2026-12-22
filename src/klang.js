// Kurze Töne und Vibration beim Antworten, ohne Audiodateien (Web Audio).
// Aus mit settings.toene === false. iOS spielt Töne nur nach einer Berührung, das passt hier immer.
let ac = null;
function kontext() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ac) ac = new AC();
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}

function ton(c, frequenz, start, dauer, { typ = 'sine', laut = 0.12 } = {}) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = typ;
  o.frequency.setValueAtTime(frequenz, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(laut, c.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dauer);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dauer + 0.02);
}

const MUSTER = {
  richtig: [[784, 0, 0.12], [1175, 0.09, 0.22]],
  falsch: [[220, 0, 0.18, 'triangle'], [185, 0.12, 0.25, 'triangle']],
  combo: [[784, 0, 0.1], [988, 0.08, 0.1], [1319, 0.16, 0.26]],
  fertig: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.4]],
  truhe: [[196, 0, 0.09, 'triangle'], [220, 0.28, 0.09, 'triangle'], [247, 0.56, 0.09, 'triangle'], [294, 0.84, 0.16, 'triangle']],
  tipp: [[660, 0, 0.05]],
};
const VIBRATION = { richtig: 15, falsch: [30, 40, 30], combo: [10, 30, 10, 30, 20], fertig: [20, 40, 60], truhe: [25, 250, 25, 250, 40] };

export function klang(art, settings = {}) {
  if (settings.toene === false) return;
  try {
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches && art !== 'richtig' && art !== 'falsch') return;
    const c = kontext();
    if (c) for (const [f, s, d, typ] of MUSTER[art] || []) ton(c, f, s, d, { typ });
    if (navigator.vibrate && VIBRATION[art]) navigator.vibrate(VIBRATION[art]);
  } catch (e) {
    /* ohne Ton */
  }
}
