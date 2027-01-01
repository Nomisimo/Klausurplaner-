// Zurück-Geste und Zurück-Taste (Android-App): Was gerade offen ist, meldet hier an, wie es zugeht.
// Zurück schließt dann das Oberste: erst Fenster (ebene 1), dann Runden und Unterseiten (ebene 0),
// zuletzt springt die App zum Start (ebene -1). Ist nichts mehr offen, legt Android sie in den Hintergrund.
import { useEffect, useRef } from 'react';

const stapel = [];
let hoerer = null;
const melde = () => hoerer && hoerer(stapel.length > 0);

export function anmelden(fn, ebene = 0) {
  const e = { fn, ebene };
  stapel.push(e);
  melde();
  return () => {
    const i = stapel.indexOf(e);
    if (i >= 0) stapel.splice(i, 1);
    melde();
  };
}

// Schließt das Oberste. false: Es war nichts offen.
export function zurueck() {
  const oben = stapel.reduce((a, b) => (a && a.ebene > b.ebene ? a : b), null);
  if (!oben) return false;
  oben.fn();
  return true;
}

// fn(true|false), sofort und immer wenn sich etwas an- oder abmeldet
export function beobachte(fn) {
  hoerer = fn;
  melde();
}

export function useZurueck(fn, { aktiv = true, ebene = 0 } = {}) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => (aktiv ? anmelden(() => ref.current(), ebene) : undefined), [aktiv, ebene]);
}
