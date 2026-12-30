// Aufteilung am PC. Unter 900 px gilt die Handy-Ansicht mit Tab-Leiste unten, daran ändert sich hier nichts.
// Ab 900 px gibt es die Seitenleiste, im Antje-Modus ab 1440 px rechts dazu Antje.
// Dieselben Maße stehen in styles.css unter „PC-Ansicht“.
import { useEffect, useState } from 'react';

export const LEISTE_AB = 900;
export const ANTJE_AB = 1440;
const LEISTE = 224;
const ANTJE = 260;
const ZWEISPALTIG_AB = 950;

// leiste: Seitenleiste da? breit: Platz für zwei Spalten im Inhalt?
export function aufteilung(fenster, antje) {
  const leiste = fenster >= LEISTE_AB;
  const inhalt = fenster - LEISTE - (antje && fenster >= ANTJE_AB ? ANTJE : 0);
  return { leiste, breit: leiste && inhalt >= ZWEISPALTIG_AB };
}

export function useAufteilung(antje) {
  const messen = () => aufteilung(typeof innerWidth === 'number' ? innerWidth : 0, antje);
  const [, setStand] = useState('');
  useEffect(() => {
    const on = () => setStand(JSON.stringify(messen()));
    on();
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, [antje]);
  return messen();
}
