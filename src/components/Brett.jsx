import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PUNKTE, BUEHNE, SEITEN, FIGUREN } from '../brett/punkte.js';
import brett from '../brett/brett.webp';
import antje from '../brett/figur-antje.webp';
import fisch from '../brett/figur-fisch.webp';
import helm from '../brett/figur-helm.webp';
import funk from '../brett/figur-funk.webp';
import angel from '../brett/figur-angel.webp';
import mikro from '../brett/figur-mikro.webp';

// Das Spielbrett „Der Weg zur Show“: Brettbild, Figuren, Kamera und Würfel. Regeln stehen in brettspiel.js.
const BILD = { antje, fisch, helm, funk, angel, mikro };
export const FIGUR_IDS = Object.keys(FIGUREN);
export const farbeFigur = (id) => (FIGUREN[id] || FIGUREN.antje).farbe;

// Kopf der Figur im runden Rahmen
export const FigurBild = ({ id, groesse = 44 }) => (
  <span className="brett-kopf" style={{ '--c': farbeFigur(id), width: groesse, height: groesse }} aria-hidden="true">
    <img src={BILD[id] || antje} alt="" />
  </span>
);

const BREITE = 760; // So breit liegt das Brett im Layout. Die Kamera verkleinert nur, damit es auf dem Handy scharf bleibt.
const HOEHE = BREITE / SEITEN;

// ort: je Figur { f: Feld } oder { p: [x, y] } unterwegs
const punktVon = (o) => o.p || PUNKTE[o.f];
// Mehrere Figuren auf einem Feld rücken auseinander
function versatz(orte, i) {
  if (orte[i].p) return [0, 0];
  const gleich = orte.map((o, k) => k).filter((k) => !orte[k].p && orte[k].f === orte[i].f);
  if (gleich.length < 2) return [0, 0];
  const w = (gleich.indexOf(i) / gleich.length) * 2 * Math.PI + Math.PI;
  return [Math.cos(w) * 3.4, Math.sin(w) * 1.5];
}

// frei: Element, das den sichtbaren Platz auf dem Bildschirm absteckt
// kamera: 'alles' | 'start' | { f } | { p }
export function Brett({ frei, spieler, orte, dran, sprung, kamera, ring }) {
  const rahmen = useRef(null);
  const [mass, setMass] = useState(null);
  useLayoutEffect(() => {
    if (!frei) return undefined;
    const messen = () => {
      const r = rahmen.current.getBoundingClientRect();
      const f = frei.getBoundingClientRect();
      const m = { w: r.width, h: r.height, x: f.left - r.left, y: f.top - r.top, fw: f.width, fh: f.height };
      setMass((alt) => (alt && Object.keys(m).every((k) => Math.abs(alt[k] - m[k]) < 1) ? alt : m));
    };
    messen();
    const o = new ResizeObserver(messen);
    o.observe(rahmen.current);
    o.observe(frei);
    return () => o.disconnect();
  }, [frei]);

  let stil = { opacity: 0 };
  if (mass) {
    const { w, x, y, fw, fh } = mass;
    let s; // Maßstab
    let tx;
    let ty;
    if (kamera === 'alles') {
      // Unter dem Startfeld ist nur noch Boden: Das darf hinter der Leiste verschwinden
      s = Math.min(fh / (HOEHE * 0.92), fw / BREITE, 1);
      tx = x + (fw - BREITE * s) / 2;
      ty = y + Math.max(0, (fh - HOEHE * 0.92 * s) / 2);
    } else {
      const [px, py] = kamera === 'start' ? [BUEHNE[0], 15] : punktVon(kamera);
      s = Math.min(1, Math.max((fw * 1.75) / BREITE, 0.62));
      if (kamera === 'start') s = Math.min(1, Math.max(fw / (BREITE * 0.82), 0.5));
      const bb = BREITE * s;
      const mitte = x + fw / 2;
      tx = mitte - (px / 100) * bb;
      // Nicht weiter als bis zum Brettrand fahren
      if (bb > fw) tx = Math.min(x + 12, Math.max(x + fw - bb - 12, tx));
      ty = y + fh * (kamera === 'start' ? 0.5 : fh < 260 ? 0.85 : 0.62) - (py / 100) * HOEHE * s;
    }
    stil = { transform: `translate(${tx}px, ${ty}px) scale(${s})` };
  }
  return (
    <div className="brett-rahmen" ref={rahmen} aria-hidden="true">
      <div className="brett" style={{ width: BREITE, height: HOEHE, ...stil }}>
        <img className="brett-bild" src={brett} alt="" draggable="false" />
        {ring !== null && ring !== undefined && <i className="brett-ring" key={ring} style={{ left: PUNKTE[ring][0] + '%', top: PUNKTE[ring][1] + '%' }} />}
        {spieler.map((p, i) => {
          const f = FIGUREN[p.figur] || FIGUREN.antje;
          const [a, b] = punktVon(orte[i]);
          const [dx, dy] = versatz(orte, i);
          const zieht = i === dran && sprung > 0;
          return (
            <span key={i} className={'brett-figur' + (i === dran ? ' dran' : '')} style={{ left: a + dx + '%', top: b + dy + '%', width: f.breite + '%', aspectRatio: f.seiten, zIndex: Math.round((b + dy) * 10) + (i === dran ? 30 : 0), translate: `${-f.x}% ${-f.y}%` }}>
              <img key={zieht ? sprung : 0} className={zieht ? 'huepft' : ''} src={BILD[p.figur] || antje} alt="" draggable="false" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Würfel ----------
const AUGEN = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
// So muss der Würfel stehen, damit die Zahl vorn liegt. Das Stylesheet kippt sie danach nach oben.
const DREHUNG = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
export function Wuerfel({ augen, nr, liegt }) {
  const [x, y] = DREHUNG[augen];
  return (
    <div className={'wuerfel-ort' + (liegt ? ' liegt' : '')} key={nr} aria-hidden="true">
      {liegt && <b className="wuerfel-zahl">{augen}</b>}
      <div className="wuerfel-platz">
        <div className="wuerfel" style={{ '--wx': x + 'deg', '--wy': y + 'deg' }}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span key={n} className={'seite s' + n}>
              {AUGEN[n].map((k) => (
                <i key={k} style={{ gridArea: `${Math.ceil(k / 3)} / ${((k - 1) % 3) + 1}` }} />
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
export function useLebt() {
  const lebt = useRef(true);
  useEffect(() => {
    lebt.current = true;
    return () => {
      lebt.current = false;
    };
  }, []);
  return lebt;
}
