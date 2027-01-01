import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Bell, Check, Share } from 'lucide-react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { schritte, erledigt, kartenPlatz, TASTEN } from '../rundfuehrung.js';
import { status, einschalten } from '../mitteilungen.js';
import { useZurueck } from '../zurueck.js';

const POLSTER = 8;

// Sichtbarer Ausschnitt des Ziels mit etwas Rand, null wenn es nicht (mehr) da ist
function rechteck(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const top = Math.max(4, r.top - POLSTER);
  const left = Math.max(4, r.left - POLSTER);
  return { top, left, width: Math.min(innerWidth - 4, r.right + POLSTER) - left, height: Math.min(innerHeight - 4, r.bottom + POLSTER) - top };
}

// Geführte Tour über der echten Oberfläche: wechselt die Seiten, hebt ein Element hervor und erklärt es kurz.
// Die App darunter ist solange gesperrt.
export function Rundfuehrung({ ctx, art, manuell, onClose }) {
  const { store, data } = ctx;
  const s = data.settings;
  const antje = !!s.antje;
  const server = store.mode === 'server';
  const [mitt, setMitt] = useState('');
  // Beim Start festhalten, damit sich die Schritte nicht ändern, wenn die Frage beantwortet ist
  const [gefragt] = useState(s.einfuehrungen !== undefined);
  const liste = useMemo(() => schritte(art, { antje, server, mitteilungen: mitt, gefragt, manuell }), [art, antje, server, mitt]);
  const [id, setId] = useState('start');
  const i = Math.max(0, liste.findIndex((x) => x.id === id));
  const schritt = liste[i];
  const [platz, setPlatz] = useState(null); // { r, left, top }
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState('');
  const karte = useRef(null);

  // Lädt auch den Schlüssel vor: Das iPhone erlaubt die Nachfrage nur direkt nach dem Tippen
  useEffect(() => {
    if (art !== 'handy' || !server) return undefined;
    let aktiv = true;
    status().then((st) => {
      if (!aktiv) return;
      if (st.zustand === 'ios-home') setMitt('ios-home');
      else if (st.zustand === 'ok' && !st.an && st.erlaubnis !== 'denied') setMitt('ok');
    });
    return () => {
      aktiv = false;
    };
  }, []);

  // App dahinter sperren, auch für Tastatur und Vorlesen
  useEffect(() => {
    const root = document.getElementById('root');
    const vorher = document.activeElement;
    root.inert = true;
    return () => {
      root.inert = false;
      if (vorher && vorher.focus) vorher.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (ctx.tab !== schritt.tab) ctx.go(schritt.tab);
    setFehler('');
    if (!schritt.ziel) scrollTo(0, 0);
  }, [schritt.id]);

  // Dem Ziel folgen: Die Seite gleitet beim Wechsel herein, und das Fenster kann sich ändern
  useEffect(() => {
    let raf;
    let gescrollt = 0;
    let alt = '';
    const folge = (t) => {
      const el = schritt.ziel ? [...document.querySelectorAll(schritt.ziel)].find((x) => x.offsetWidth) : null;
      if (el && t - gescrollt > 600) {
        const b = el.getBoundingClientRect();
        const kopf = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kopf-h')) || 0;
        const zuHoch = b.height > innerHeight * 0.5;
        const passt = zuHoch ? b.top > -1 && b.top < innerHeight * 0.4 : b.top >= Math.min(kopf, 100) && b.bottom <= innerHeight - 80;
        const fest = !!el.closest('.tabs, .top, .seitenleiste');
        if (b.height && !passt && !fest) {
          gescrollt = t;
          if (zuHoch) scrollBy({ top: b.top - 100, behavior: 'instant' });
          else el.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
      const k = karte.current;
      if (k) {
        const r = rechteck(el);
        const cs = getComputedStyle(k);
        const p = kartenPlatz(r, { w: k.offsetWidth, h: k.offsetHeight }, { w: innerWidth, h: innerHeight, oben: parseFloat(cs.getPropertyValue('scroll-margin-top')) || 0, unten: parseFloat(cs.getPropertyValue('scroll-margin-bottom')) || 0 });
        const neu = JSON.stringify([r, p]);
        if (neu !== alt) {
          alt = neu;
          setPlatz({ r, ...p });
        }
      }
      raf = requestAnimationFrame(folge);
    };
    raf = requestAnimationFrame(folge);
    return () => cancelAnimationFrame(raf);
  }, [schritt.id]);

  // Nach jedem Schritt auf den Hauptknopf, damit Enter weitergeht
  useEffect(() => {
    const b = karte.current && karte.current.querySelector('button.primary');
    if (b) b.focus({ preventScroll: true });
  }, [schritt.id, !platz]); // vor dem ersten Platzieren ist die Karte unsichtbar und nimmt keinen Fokus an

  function ende() {
    store.putSettings(erledigt(store.data.settings, art));
    onClose();
    ctx.go('heute');
  }
  const letzter = i === liste.length - 1;
  const weiter = () => (letzter ? ende() : setId(liste[i + 1].id));
  const zurueck = () => i > 0 && setId(liste[i - 1].id);
  useZurueck(() => (i > 0 ? zurueck() : ende()), { ebene: 1 });

  useEffect(() => {
    const on = (e) => {
      if (e.key === 'Escape') ende();
      else if (e.key === 'ArrowLeft') zurueck();
      // Fragen beantwortet man mit einem Knopf, nicht aus Versehen mit der Pfeiltaste
      else if (e.key === 'ArrowRight' && !schritt.art && !letzter) weiter();
      else if (e.key === 'Tab') {
        const alle = [...karte.current.querySelectorAll('button:not(:disabled)')];
        const pos = alle.indexOf(document.activeElement);
        e.preventDefault();
        alle[(pos + (e.shiftKey ? alle.length - 1 : 1) + (pos < 0 && e.shiftKey ? 1 : 0)) % alle.length].focus();
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  });

  const antworte = (an) => {
    store.putSettings({ einfuehrungen: an });
    weiter();
  };
  const erinnern = async () => {
    setLaeuft(true);
    setFehler('');
    const r = await einschalten();
    setLaeuft(false);
    if (r.ok) weiter();
    else setFehler(r.text);
  };

  let knoepfe;
  if (schritt.id === 'start')
    knoepfe = (
      <>
        <button className="primary" onClick={weiter}>
          Zeig’s mir <ArrowRight size={18} />
        </button>
        <button id="rund-ueberspringen" onClick={ende}>
          Überspringen
        </button>
      </>
    );
  else if (schritt.art === 'frage')
    knoepfe = (
      <>
        <button className="primary" id="rund-einf-ja" onClick={() => antworte(true)}>
          {s.einfuehrungen === true && <Check size={18} />} Ja, gern
        </button>
        <button id="rund-einf-nein" onClick={() => antworte(false)}>
          {s.einfuehrungen === false && <Check size={18} />} Nein, direkt los
        </button>
      </>
    );
  else if (schritt.art === 'mitteilungen')
    knoepfe = fehler ? (
      <button className="primary" onClick={weiter}>
        Weiter <ArrowRight size={18} />
      </button>
    ) : (
      <>
        <button className="primary" id="rund-mitt" disabled={laeuft} onClick={erinnern}>
          <Bell size={18} /> Einschalten
        </button>
        <button disabled={laeuft} onClick={weiter}>
          Nicht jetzt
        </button>
      </>
    );
  else
    knoepfe = (
      <button className="primary" onClick={weiter}>
        {letzter ? 'Loslegen' : 'Weiter'} <ArrowRight size={18} />
      </button>
    );

  const r = platz && platz.r;
  return createPortal(
    <div className={'rundgang ' + art}>
      <div className={'rundgang-licht' + (r ? '' : ' aus')} style={r ? { top: r.top, left: r.left, width: r.width, height: r.height } : undefined} />
      <div
        ref={karte}
        className="rundgang-karte"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rund-h"
        aria-describedby="rund-t"
        style={platz ? { left: platz.left, top: platz.top } : { visibility: 'hidden' }}
      >
        {antje && schritt.pose && <AntjeFigur key={schritt.id} className="rundgang-antje" pose={schritt.pose} sprechen={1400} />}
        <div aria-live="polite">
          <h2 id="rund-h">{schritt.titel}</h2>
          <p id="rund-t">{(!antje && schritt.textOhneAntje) || schritt.text}</p>
        </div>
        {schritt.tasten && (
          <dl className="rundgang-tasten">
            {TASTEN.map(([taste, was]) => (
              <div key={taste}>
                <dt>
                  <kbd>{taste}</kbd>
                </dt>
                <dd>{was}</dd>
              </div>
            ))}
          </dl>
        )}
        {schritt.art === 'home' && (
          <ol className="rundgang-home">
            <li>
              In Safari auf Teilen tippen <Share size={15} aria-label="Teilen" />
            </li>
            <li>„Zum Home-Bildschirm“ wählen</li>
            <li>Dort öffnen, dann unter Profil → Einstellungen → Mitteilungen einschalten</li>
          </ol>
        )}
        {fehler && (
          <p className="muted" role="status">
            {fehler}
          </p>
        )}
        <div className="rundgang-knoepfe">{knoepfe}</div>
        {i > 0 && (
          <div className="rundgang-fuss">
            <button className="link" onClick={zurueck}>
              <ArrowLeft size={16} /> Zurück
            </button>
            <small className="muted">
              {i} von {liste.length - 1}
            </small>
            {letzter ? <span /> : (
              <button className="link" onClick={ende}>
                Beenden
              </button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
