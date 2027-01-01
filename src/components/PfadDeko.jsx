import React, { memo, useMemo } from 'react';
import { DEKO, motiveFuer, motiveImBeruf } from '../deko-motive.js';
import { dekoPlaetze, dekoRand, wuerfel } from '../pfadlinie.js';

const svgBild = (inhalt, box, b, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${b}" height="${h}">${inhalt}</svg>`)}`;

export const DekoMotiv = ({ name }) => <img className="deko-motiv" alt="" src={svgBild(DEKO[name], '0 0 64 64', 64, 64)} />;

const UEBERSTAND = 4;
const FUNKEN = [
  (g) => `M0 ${-g}Q0 0 ${g} 0Q0 0 0 ${g}Q0 0 ${-g} 0Q0 0 0 ${-g}Z`,
  (g) => `M${-g * 0.4} 0a${g * 0.4} ${g * 0.4} 0 1 0 ${g * 0.8} 0a${g * 0.4} ${g * 0.4} 0 1 0 ${-g * 0.8} 0Z`,
];

// Deko eines Abschnitts: gewellter Rand, Motive passend zum Lernfeld und kleine Funken dazwischen.
// antje: wo sie gerade steht, dort bleibt Platz.
// Alle Motive eines Abschnitts sind zusammen ein Bild. Einzeln in der Seite gezeichnet ruckelt das Scrollen auf langsamen Geräten.
export const PfadDeko = memo(function PfadDeko({ form, lf, halb, breit, antje }) {
  const { rand, motive, funken } = useMemo(() => {
    const art = { halb, breit, kern: lf };
    const { motive, funken } = dekoPlaetze(form, art);
    // Reihum, aber je Lernfeld anders gemischt: Erst wenn alle dran waren, kommt ein Motiv wieder.
    const z = wuerfel('motiv' + lf);
    const mischen = (l) => l.map((m) => [z(), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const eigene = motiveFuer(lf);
    const folge = mischen([...eigene, ...mischen(motiveImBeruf(lf).filter((m) => !eigene.includes(m))).slice(0, 6)]);
    return { rand: dekoRand(form.hoehe, art), motive: motive.map((m, i) => ({ ...m, name: folge[i % folge.length] })), funken: [0, 1].map((a) => funken.filter((f) => f.n % 2 === a).map((f) => verschoben(FUNKEN[a](f.g / 2), f)).join('')) };
  }, [form, lf, halb, breit]);
  const bild = useMemo(() => {
    const da = motive.filter((m) => !antje || Math.max(Math.abs(m.x - antje.x), Math.abs(m.y - antje.y)) > m.g / 2 + 26);
    const inhalt = da.map((m) => `<g transform="translate(${m.x} ${m.y}) rotate(${m.w}) scale(${(m.g / 64).toFixed(3)}) translate(-32 -32)">${DEKO[m.name]}</g>`).join('');
    const b = 2 * (halb + UEBERSTAND);
    return svgBild(inhalt, `${-halb - UEBERSTAND} 0 ${b} ${form.hoehe}`, b, form.hoehe);
  }, [motive, antje]);
  return (
    <g className="deko">
      <path className="deko-rand" d={rand} />
      <path className="deko-funken" d={funken[0]} />
      <path className="deko-punkte" d={funken[1]} />
      <image href={bild} x={-halb - UEBERSTAND} y="0" width={2 * (halb + UEBERSTAND)} height={form.hoehe} />
    </g>
  );
});

// Die Formen sind um 0 gezeichnet: absolute Angaben verschieben, der Kreisbogen (klein geschrieben) zählt ab dem Startpunkt.
function verschoben(d, { x, y }) {
  const n = (v) => Math.round(v * 10) / 10;
  return d.replace(/([MQ])([^MQaZ]+)/g, (_, b, zahlen) => b + zahlen.trim().split(/\s+/).map((v, i) => n(+v + (i % 2 ? y : x))).join(' '));
}
