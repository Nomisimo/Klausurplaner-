import React, { createContext, useContext, useState } from 'react';
import { leseQuellen } from '../quellen.js';
import { dokumentZu, istMoodle } from '../moodle.js';
import { istDatei } from '../moodle-konto.js';
import { useMoodle } from './Moodle.jsx';
import { darfMoodle } from './MoodleKatalog.jsx';
import { MoodleDatei } from './MoodlePdf.jsx';
import { MitLinks, host } from './ui.jsx';

// ctx der App. Quellen stehen tief in Aufgaben, Lexikon und Arbeitsblättern, so muss ihn niemand durchreichen.
export const AppKontext = createContext({ store: { mode: 'local' }, data: null });

// Eine Quelle in Moodle: Dateien öffnen sich in der App, daneben geht es zum Kurs.
function MoodleQuelle({ ctx, q, links }) {
  const [auf, setAuf] = useState(false);
  const d = dokumentZu(q, links);
  const hier = ctx.store.mode === 'server' && darfMoodle(ctx.store) && istDatei(d.url);
  return (
    <>
      <a
        href={d.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          // Mit Strg, Cmd oder Umschalt wie gewohnt in einem neuen Tab
          if (!hier || e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          setAuf(true);
        }}
      >
        {q.titel || host(q.url)}
      </a>
      {d.kursUrl && (
        <>
          {' '}
          <a className="kurs-link" href={d.kursUrl} target="_blank" rel="noopener noreferrer" title={`Kurs ${d.kurs} in Moodle`}>
            Kurs öffnen
          </a>
        </>
      )}
      {auf && <MoodleDatei url={d.url} titel={d.titel} kursUrl={d.kursUrl} onClose={() => setAuf(false)} />}
    </>
  );
}

// Quellen eines Textes: Steht am Ende einer Quelle ein Link, wird ihr Titel zum Link.
export function Quellen({ text }) {
  const ctx = useContext(AppKontext);
  const links = useMoodle(ctx);
  return leseQuellen(text).map((q, i) => (
    <React.Fragment key={i}>
      {i > 0 && '; '}
      {istMoodle(q.url) ? (
        <MoodleQuelle ctx={ctx} q={q} links={links} />
      ) : q.url ? (
        <a href={q.url} target="_blank" rel="noopener noreferrer">
          {q.titel || host(q.url)}
        </a>
      ) : (
        <MitLinks text={q.titel} />
      )}
    </React.Fragment>
  ));
}
