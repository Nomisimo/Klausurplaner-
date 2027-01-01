import React, { useMemo, useState, useEffect } from 'react';
import { ArrowRight, BookMarked, X } from 'lucide-react';
import { kurzfassung } from '../einfuehrung.js';
import { istVideoDatei } from '../moodle-konto.js';
import { zeichenById } from '../data/zeichen.js';
import { Absaetze, LexBild, LexTabelle, NachschlagPanel, useMaterial, ZeichenTafel } from './Nachschlagen.jsx';
import { MoodleVideo } from './MoodleKatalog.jsx';
import { Video } from './Video.jsx';
import { Antje, antjeAn } from './Antje.jsx';

// Karte vor der ersten Aufgabe zu einem neuen Inhalt. Danach geht es mit der Aufgabe weiter.
export function Einfuehrung({ ctx, eintrag, eintraege, anteil, onWeiter, onClose }) {
  const [nach, setNach] = useState(null);
  const k = useMemo(() => kurzfassung(eintrag), [eintrag]);
  const zeichen = k.zeichen.map((id) => zeichenById[id]).filter(Boolean);
  const videos = useMaterial(ctx, eintrag.id).filter((m) => m.art === 'video' || (!m.art && istVideoDatei(m.url)));
  useEffect(() => {
    scrollTo(0, 0); // Klammern: neuere Browser geben hier ein Promise zurück
  }, [eintrag.id]);
  return (
    <div className="session einfuehrung">
      <NachschlagPanel eintrag={nach} ctx={ctx} eintraege={eintraege} onClose={() => setNach(null)} />
      <header className="s-top">
        <button className="icon-btn" aria-label="Runde beenden" onClick={onClose}>
          <X size={22} />
        </button>
        <div className="s-prog">
          <i style={{ width: anteil * 100 + '%' }} />
        </div>
      </header>
      <div className="s-body rein">
        <div className="tags">
          <span className="tag new">Neuer Inhalt</span>
        </div>
        {antjeAn(ctx) && <Antje klein anlass="einfuehrung" />}
        <article className="eintrag">
          <h1 className="q">{eintrag.titel}</h1>
          {videos.length > 0 && (
            <div className="einf-videos" key={eintrag.id}>
              {videos.map((v) => (v.art ? <Video key={v.url} url={v.url} titel={v.titel} /> : <MoodleVideo key={v.url} ctx={ctx} blatt={v} />))}
            </div>
          )}
          {k.grafik && <LexBild e={eintrag} />}
          <Absaetze text={k.text} />
          {k.tabelle && <LexTabelle tabelle={k.tabelle} />}
          {zeichen.length > 0 && <ZeichenTafel zeichen={zeichen} onOpen={setNach} abdecken={false} />}
        </article>
        {k.mehr && (
          <div>
            <button className="small" id="einf-mehr" onClick={() => setNach(eintrag)}>
              <BookMarked size={16} /> Mehr im Lexikon
            </button>
          </div>
        )}
      </div>
      <div className="s-fuss">
        <div className="s-fuss-innen">
          <button className="primary big" id="einf-weiter" ref={fokus} onClick={onWeiter}>
            Zur Aufgabe <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

// Enter führt weiter, ohne dass die Seite zum Knopf nach unten springt
const fokus = (el) => el && el.focus({ preventScroll: true });
