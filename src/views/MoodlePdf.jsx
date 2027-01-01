import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, ExternalLink, Link2, Printer, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ladePdfjs } from '../extract.js';
import { dateiArt, dateiName, videoTyp, moodleDatei, moodleKonto, moodleTrennen, moodleVerbinden, unverschluesselt } from '../moodle-konto.js';
import { Card, Status, useAsync } from './ui.jsx';
import { useZurueck } from '../zurueck.js';

// Anmeldung bei Moodle. Danach holt der Server Dateien mit dem eigenen Zugang.
export function MoodleAnmeldung({ onFertig }) {
  const [host, setHost] = useState('');
  const [name, setName] = useState('');
  const [passwort, setPasswort] = useState('');
  const a = useAsync();
  useEffect(() => {
    moodleKonto().then((k) => setHost(k.url.replace(/^https?:\/\//, '')), () => {});
  }, []);
  return (
    <form
      className="moodle-anmeldung"
      onSubmit={async (e) => {
        e.preventDefault();
        const k = await a.run(() => moodleVerbinden(name, passwort));
        if (!k) return;
        setPasswort('');
        onFertig(k);
      }}
    >
      <h2>Moodle-Konto verbinden</h2>
      <p className="muted">
        Einmal mit deinem Moodle-Konto{host && <> bei <b>{host}</b></>} anmelden, dann öffnen sich Arbeitsblätter direkt hier. Dein Passwort wird nicht gespeichert, nur ein Zugangsschlüssel auf dem
        Planer-Server. Du siehst dieselben Dateien wie in Moodle.
      </p>
      {unverschluesselt() && <p className="error">Dein Planer-Server läuft ohne https. Dein Moodle-Passwort ginge unverschlüsselt durchs Netz. Verbinde dich nur in einem Netz, dem du vertraust.</p>}
      <label>
        Moodle-Name
        <input id="moodle-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
      </label>
      <label>
        Moodle-Passwort
        <input id="moodle-passwort" type="password" value={passwort} onChange={(e) => setPasswort(e.target.value)} autoComplete="off" required />
      </label>
      <Status a={a} />
      <button className="primary" disabled={a.busy}>
        {a.busy ? 'Verbinde …' : 'Verbinden'}
      </button>
    </form>
  );
}

// Zeile im Moodle-Bereich: verbinden oder trennen. Kennt der Server das noch nicht, bleibt sie weg.
export function MoodleKontoZeile() {
  const [konto, setKonto] = useState(null);
  const [offen, setOffen] = useState(false);
  const a = useAsync();
  useEffect(() => {
    moodleKonto().then(setKonto, () => {});
  }, []);
  if (!konto) return null;
  if (offen && !konto.verbunden) {
    return (
      <Card>
        <MoodleAnmeldung
          onFertig={(k) => {
            setKonto(k);
            setOffen(false);
          }}
        />
        <button className="link" onClick={() => setOffen(false)}>
          Abbrechen
        </button>
      </Card>
    );
  }
  return (
    <div className="row moodle-konto">
      {konto.verbunden ? (
        <>
          <span className="muted">
            Mit Moodle verbunden als <b>{konto.name}</b>
          </span>
          <button className="small" disabled={a.busy} onClick={async () => setKonto((await a.run(moodleTrennen)) || konto)}>
            Trennen
          </button>
        </>
      ) : (
        <button className="small" id="moodle-verbinden" onClick={() => setOffen(true)}>
          <Link2 size={15} /> Moodle-Konto verbinden
        </button>
      )}
      <Status a={a} />
    </div>
  );
}

// Eine PDF-Seite. Gezeichnet wird erst, wenn sie in die Nähe des Bildschirms kommt, danach wieder freigegeben.
function Seite({ doc, nr, breite, format }) {
  const ref = useRef(null);
  const [nah, setNah] = useState(false);
  const [err, setErr] = useState('');
  const [mass, setMass] = useState(format);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setNah(e.isIntersecting), { root: ref.current.closest('.mp-inhalt'), rootMargin: '800px 0px' });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!nah) return undefined;
    let task;
    let weg = false;
    const canvas = document.createElement('canvas');
    (async () => {
      const page = await doc.getPage(nr);
      if (weg) return;
      const v1 = page.getViewport({ scale: 1 });
      setMass(v1.height / v1.width);
      // iOS zeichnet Flächen über rund 16 Millionen Pixel nicht mehr
      const dichte = Math.min(window.devicePixelRatio || 1, Math.sqrt(16e6 / (breite * breite * (v1.height / v1.width))));
      const viewport = page.getViewport({ scale: (breite / v1.width) * dichte });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      task = page.render({ canvasContext: canvas.getContext('2d'), viewport });
      await task.promise;
      if (!weg && ref.current) ref.current.replaceChildren(canvas);
    })().catch((e) => !weg && setErr(e.message || String(e)));
    return () => {
      weg = true;
      if (task) task.cancel();
      canvas.remove();
      canvas.width = 0;
    };
  }, [doc, nr, breite, nah]);
  return (
    <div className="mp-seite" style={{ width: breite, height: breite * mass }} aria-label={`Seite ${nr}`} role="img">
      <div ref={ref} className="mp-flaeche" />
      {err && <p className="error">Seite {nr} lässt sich nicht zeichnen: {err}</p>}
    </div>
  );
}

function Pdf({ doc, zoom }) {
  const box = useRef(null);
  const [platz, setPlatz] = useState(0);
  const [format, setFormat] = useState(1.414);
  useEffect(() => {
    const messen = () => box.current && setPlatz(box.current.clientWidth);
    const o = new ResizeObserver(messen);
    o.observe(box.current);
    doc.getPage(1).then((p) => {
      const v = p.getViewport({ scale: 1 });
      setFormat(v.height / v.width);
    }, () => {});
    return () => o.disconnect();
  }, [doc]);
  const breite = Math.floor(Math.min(platz, 900) * zoom);
  return (
    <div className="mp-seiten" ref={box}>
      {platz > 0 && Array.from({ length: doc.numPages }, (_, i) => <Seite key={i} doc={doc} nr={i + 1} breite={breite} format={format} />)}
    </div>
  );
}

// Druckbilder liegen neben der App im body, beim Drucken ist nur dieser Teil sichtbar (styles.css).
// Sie bleiben bis zum Schließen stehen, weil window.print() auf dem Handy nicht auf das Drucken wartet.
function druckAufraeumen() {
  document.querySelectorAll('.druck-seiten').forEach((d) => {
    d.querySelectorAll('img').forEach((i) => URL.revokeObjectURL(i.src));
    d.remove();
  });
  document.body.classList.remove('moodle-druck');
}

async function drucken(datei, onSeite) {
  druckAufraeumen();
  const d = document.createElement('div');
  d.className = 'druck-seiten';
  let quer = false;
  const dazu = async (blob) => {
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    d.append(img);
    await img.decode();
    return img;
  };
  if (datei.art === 'bild') {
    const img = await dazu(datei.blob);
    quer = img.naturalWidth > img.naturalHeight;
  } else {
    for (let nr = 1; nr <= datei.doc.numPages; nr++) {
      onSeite(nr);
      const page = await datei.doc.getPage(nr);
      const viewport = page.getViewport({ scale: 2.5 }); // 180 dpi
      if (nr === 1) quer = viewport.width > viewport.height;
      const c = document.createElement('canvas');
      c.width = Math.floor(viewport.width);
      c.height = Math.floor(viewport.height);
      await page.render({ canvasContext: c.getContext('2d'), viewport, intent: 'print' }).promise;
      const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
      c.width = 0;
      if (!blob) throw new Error(`Seite ${nr} ist zu groß zum Drucken. Bitte speichern und dort drucken.`);
      await dazu(blob);
    }
  }
  const stil = document.createElement('style');
  stil.textContent = `@page { margin: 0; size: ${quer ? 'landscape' : 'portrait'}; }`;
  d.append(stil);
  document.body.append(d);
  document.body.classList.add('moodle-druck');
  window.print();
}

async function herunterladen({ blob, name }) {
  // Als App auf dem iPhone gibt es keinen Download: dort über „Teilen“ sichern
  if (navigator.standalone && navigator.canShare) {
    const f = new File([blob], name, { type: blob.type });
    if (navigator.canShare({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
      } catch (e) {
        if (e.name !== 'AbortError') throw e;
      }
      return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// Kennt der Browser nur die Tonspur, meldet er keinen Fehler, sondern spielt ohne Bild.
function Film({ src, titel, onFehler }) {
  const [ohneBild, setOhneBild] = useState(false);
  const pruefen = (e) => setOhneBild(!e.currentTarget.videoWidth);
  return (
    <>
      <video className="mp-video" src={src} controls playsInline aria-label={titel} onLoadedMetadata={pruefen} onResize={pruefen} onPlaying={pruefen} onError={onFehler} />
      {ohneBild && <p className="mp-hinweis">Dein Gerät zeigt bei diesem Video kein Bild, nur den Ton. Über „Speichern“ kannst du es in einer anderen App ansehen.</p>}
    </>
  );
}

// Datei aus Moodle bildschirmfüllend: ansehen oder abspielen, herunterladen, drucken
export function MoodleDatei({ url, titel, kurs, onClose }) {
  const [stand, setStand] = useState({ art: 'laden' });
  const [versuch, setVersuch] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [anteil, setAnteil] = useState(0);
  const [druckSeite, setDruckSeite] = useState(0);
  const a = useAsync();
  const name = dateiName(url);

  useEffect(() => {
    let weg = false;
    let doc;
    let bild;
    setStand({ art: 'laden' });
    setAnteil(0);
    (async () => {
      const { bytes, typ } = await moodleDatei(url, (x) => !weg && setAnteil(Math.round(x * 100)));
      const art = dateiArt(name, typ);
      const blob = new Blob([bytes], { type: art === 'pdf' ? 'application/pdf' : art === 'video' ? videoTyp(name, typ) : typ });
      if (weg) return;
      if (art === 'bild' || art === 'video') {
        bild = URL.createObjectURL(blob);
        return setStand({ art, blob, name, bild });
      }
      if (art !== 'pdf') return setStand({ art, blob, name });
      try {
        const lib = await ladePdfjs();
        // Ohne eval: ein präpariertes PDF könnte sonst Code in der App ausführen (CVE-2024-4367)
        doc = await lib.getDocument({ data: new Uint8Array(bytes.slice(0)), isEvalSupported: false }).promise;
      } catch (e) {
        if (!weg) setStand({ art: 'andere', blob, name, grund: 'Dieses PDF lässt sich hier nicht anzeigen: ' + (e.message || e) });
        return;
      }
      if (weg) doc.destroy();
      else setStand({ art, blob, name, doc });
    })().catch((e) => {
      if (weg) return;
      if (e.grund === 'moodle-verbinden') setStand({ art: 'verbinden', text: e.message });
      else setStand({ art: 'fehler', text: e.status === 404 && !e.grund && e.message === 'Not found' ? 'Dein Planer-Server kann das noch nicht. Er braucht Version 0.10.0.' : e.message || String(e) });
    });
    return () => {
      weg = true;
      if (doc) doc.destroy();
      if (bild) URL.revokeObjectURL(bild);
    };
  }, [url, versuch]);

  useZurueck(onClose, { ebene: 1 });
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    const vorher = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', k);
      document.body.style.overflow = vorher;
      druckAufraeumen();
    };
  }, []);

  const da = !!stand.blob;
  const zeigbar = stand.art === 'pdf' || stand.art === 'bild';
  return createPortal(
    <div className="moodle-pdf" role="dialog" aria-modal="true" aria-label={titel} onClick={(e) => e.stopPropagation()}>
      <header className="mp-kopf">
        <b title={titel}>{titel}</b>
        <button className="icon-btn" aria-label="Schließen" onClick={onClose} autoFocus>
          <X size={22} />
        </button>
        <div className="row">
          <button className="small" id="mp-laden" disabled={!da || a.busy} onClick={() => a.run(() => herunterladen(stand))}>
            <Download size={16} /> Speichern
          </button>
          {stand.art !== 'video' && (
            <button className="small" id="mp-drucken" disabled={!zeigbar || a.busy} onClick={() => a.run(() => drucken(stand, setDruckSeite)).then(() => setDruckSeite(0))}>
              <Printer size={16} /> {druckSeite ? `Seite ${druckSeite} von ${stand.doc.numPages}` : 'Drucken'}
            </button>
          )}
          {zeigbar && (
            <>
              <button className="small" aria-label="Kleiner" disabled={zoom <= 0.5} onClick={() => setZoom(zoom / 1.25)}>
                <ZoomOut size={16} />
              </button>
              <button className="small" aria-label="Größer" disabled={zoom >= 3} onClick={() => setZoom(zoom * 1.25)}>
                <ZoomIn size={16} />
              </button>
            </>
          )}
          <a className="knopf-link" href={url} target="_blank" rel="noopener noreferrer" aria-label="In Moodle öffnen">
            <ExternalLink size={15} /> <span className="mp-wort">In Moodle</span>
          </a>
          {kurs}
        </div>
        <Status a={a} />
      </header>
      <div className="mp-inhalt">
        {stand.art === 'laden' && <p className="mp-info">Wird aus Moodle geladen …{anteil > 0 && ` ${anteil} %`}</p>}
        {stand.art === 'verbinden' && (
          <Card>
            <p>{stand.text}</p>
            <MoodleAnmeldung onFertig={() => setVersuch(versuch + 1)} />
          </Card>
        )}
        {stand.art === 'fehler' && (
          <Card>
            <p className="error">{stand.text}</p>
            <button onClick={() => setVersuch(versuch + 1)}>Noch einmal versuchen</button>
          </Card>
        )}
        {stand.art === 'andere' && (
          <Card>
            <p>{stand.grund || `Für „${name}“ gibt es hier keine Vorschau. Du kannst die Datei speichern.`}</p>
          </Card>
        )}
        {stand.art === 'bild' && <img className="mp-bild" src={stand.bild} alt={titel} style={{ width: `${zoom * 100}%`, maxWidth: 900 * zoom }} />}
        {stand.art === 'video' && (
          <Film src={stand.bild} titel={titel} onFehler={() => setStand({ art: 'andere', blob: stand.blob, name: stand.name, grund: 'Dein Gerät kann dieses Videoformat hier nicht abspielen. Du kannst das Video speichern.' })} />
        )}
        {stand.art === 'pdf' && <Pdf doc={stand.doc} zoom={zoom} />}
      </div>
    </div>,
    document.body,
  );
}
