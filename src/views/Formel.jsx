// Zeigt Formeln lesbar an. Erkennen und Übersetzen macht ../formel.js, das Setzen KaTeX
// (Schriften stecken über build.mjs in der HTML-Datei, es geht also auch offline).
import React from 'react';
import katex from 'katex';
import { fzText } from '../formelzeichen.js';
import { zerlege, formelZeilen, ersteFormel, ganzeFormel, zeichenListe } from '../formel.js';

const gesetzt = new Map();
function html(tex) {
  let h = gesetzt.get(tex);
  if (h === undefined) {
    h = katex.renderToString(tex, { throwOnError: false, strict: 'ignore' });
    if (gesetzt.size > 3000) gesetzt.clear();
    gesetzt.set(tex, h);
  }
  return h;
}

export const Tex = ({ tex }) => <span className="fx" dangerouslySetInnerHTML={{ __html: html(tex) }} />;

// Kette mit mehreren Schritten, jeder Schritt in eigener Zeile, die Gleichheitszeichen untereinander.
// Eine lange linke Seite („(74,25 + 2 · 37,125) MHz · 10 bit“) bekommt am Handy sonst keinen Platz: eigene Zeile.
function Kette({ teile, links }) {
  const lang = links.length > 14;
  return (
    <span className={'fx-kette' + (lang ? ' lang' : '')}>
      {teile.slice(1).map((t, i) => (
        <React.Fragment key={i}>
          {(!lang || i === 0) && <span className="fx-links">{i === 0 && <Tex tex={teile[0]} />}</span>}
          <Tex tex={t} />
        </React.Fragment>
      ))}
    </span>
  );
}

function setze(segmente, schritte) {
  const aus = [];
  segmente.forEach((s, i) => {
    if (s.art === 'text') {
      aus.push(fzText(s.text));
      return;
    }
    if (schritte && s.ohneSatz.length > 2 && !s.inKlammer && s.ohneSatz.slice(2).every((t) => /^(?:=|\\approx)/.test(t))) {
      aus.push(<Kette key={i} teile={s.ohneSatz} links={s.roh.split(/\s*[=≈≤≥<>≠]/)[0]} />);
      return;
    }
    if (s.teile.length === 2 && s.roh.length <= 16) {
      // „I = 16 A“ nicht am Zeilenende trennen
      aus.push(
        <span key={i} className="fx-kurzform">
          <Tex tex={s.teile[0]} /> <Tex tex={s.teile[1]} />
        </span>,
      );
      return;
    }
    s.teile.forEach((t, k) => {
      if (k) aus.push(' ');
      aus.push(<Tex key={i + '.' + k} tex={t} />);
    });
  });
  return aus;
}

// Text mit Formeln darin. schritte: lange Rechnungen Schritt für Schritt untereinander (Lösungen).
const zerlegt = new Map();
export function fx(text, { schritte = false } = {}) {
  if (text === null || text === undefined || text === '') return text;
  const s = String(text);
  let seg = zerlegt.get(s);
  if (!seg) {
    seg = zerlege(s);
    if (zerlegt.size > 2000) zerlegt.clear();
    zerlegt.set(s, seg);
  }
  if (seg.length === 1 && seg[0].art === 'text') return fzText(s);
  return setze(seg, schritte);
}

// Nur die erste Formel eines Rechenwegs, für Listen
export const FormelKurz = ({ formel }) => <span className="fx-kurz">{setze(ganzeFormel(ersteFormel(formel)))}</span>;

// Formelkarte: eine Formel je Zeile mit Bezeichnung, darunter was die Zeichen bedeuten
export function FormelBlock({ formel, zeichen }) {
  return (
    <div className="fx-block">
      {formelZeilen(formel).map((z, i) => (
        <div key={i} className="fx-zeile">
          {z.label && <small>{z.label}</small>}
          <div className="fx-formel">{setze(z.segmente)}</div>
        </div>
      ))}
      {zeichen && (
        <ul className="fx-legende">
          {zeichenListe(zeichen).map((z, i) => (
            <li key={i}>
              {z.tex && <Tex tex={z.tex} />} {fx(z.text)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Gesuchte Größe über dem Eingabefeld: „R_ges“, „I“ → als Formelzeichen
export const groesse = (g) => setze(ganzeFormel(g));
