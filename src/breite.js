// Aufteilung am PC. Unter 900 px gilt die Handy-Ansicht mit Tab-Leiste unten, daran ändert sich hier nichts.
// Ab 900 px gibt es die Seitenleiste, mit genug Platz daneben stehen Listen, Inhalt und Einzelheiten nebeneinander.
// Dieselben Maße stehen in pc.css.
import { useEffect, useState } from 'react';

export const LEISTE_AB = 900;
const LEISTE = 242;
const SPALTEN_AB = 900;

// leiste: Seitenleiste da? breit: Platz für mehrere Spalten im Inhalt?
export function aufteilung(fenster) {
  const leiste = fenster >= LEISTE_AB;
  return { leiste, breit: leiste && fenster - LEISTE >= SPALTEN_AB };
}

export function useAufteilung() {
  const messen = () => aufteilung(typeof innerWidth === 'number' ? innerWidth : 0);
  const [, setStand] = useState('');
  useEffect(() => {
    const on = () => setStand(JSON.stringify(messen()));
    on();
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  return messen();
}
