import React, { useState, useSyncExternalStore, useMemo, useEffect } from 'react';
import { CalendarCheck, BookOpen, Dumbbell, ClipboardList, FolderUp } from 'lucide-react';
import { BASIS_ITEMS } from './data/basis.js';
import { EXAM_DEFAULT } from './data/curriculum.js';
import { activeItems } from './srs.js';
import { Today } from './views/Today.jsx';
import { Fields } from './views/Fields.jsx';
import { Practice } from './views/Practice.jsx';
import { Exam } from './views/Exam.jsx';
import { Material } from './views/Material.jsx';
import { Session } from './views/Session.jsx';

const TABS = [
  { id: 'heute', label: 'Heute', icon: CalendarCheck, View: Today },
  { id: 'lernfelder', label: 'Lernfelder', icon: BookOpen, View: Fields },
  { id: 'ueben', label: 'Üben', icon: Dumbbell, View: Practice },
  { id: 'klausur', label: 'Klausur', icon: ClipboardList, View: Exam },
  { id: 'material', label: 'Material', icon: FolderUp, View: Material },
];

function tabFromHash() {
  const h = (location.hash || '').slice(1);
  return TABS.some((t) => t.id === h) ? h : 'heute';
}

export function App({ store }) {
  useSyncExternalStore(
    (fn) => store.subscribe(fn),
    () => store.version || 0,
  );
  const data = store.data;
  const [tab, setTab] = useState(tabFromHash);
  const [session, setSession] = useState(null); // { title, items, more }

  useEffect(() => {
    const on = () => setTab(tabFromHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  const items = useMemo(() => activeItems(BASIS_ITEMS, data), [store.version]);
  const ctx = {
    store,
    data,
    items,
    examDay: data.settings.examDay || EXAM_DEFAULT,
    newPerDay: data.settings.newPerDay ?? 12,
    startSession: (title, list, more) => (list.length || more) && setSession({ title, items: list, more }),
    go: (t) => {
      location.hash = t;
      setTab(t);
      scrollTo(0, 0);
    },
  };

  if (store.mode === 'loading') {
    return (
      <div className="boot">
        <div className="logo">Prüfungsplaner</div>
        <p>Lernstand wird geladen …</p>
      </div>
    );
  }

  if (session) return <Session ctx={ctx} {...session} onClose={() => setSession(null)} />;

  const Cur = TABS.find((t) => t.id === tab).View;
  return (
    <div className="app">
      <header className="top">
        <span className="logo">Prüfungsplaner</span>
        <span className="sub">Fachkraft für Veranstaltungstechnik</span>
      </header>
      {store.note && <div className="banner">{store.note}</div>}
      <main>
        <Cur ctx={ctx} />
      </main>
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={t.id === tab ? 'on' : ''} onClick={() => ctx.go(t.id)}>
            <t.icon size={20} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
