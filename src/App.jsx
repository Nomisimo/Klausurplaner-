import React, { useState, useSyncExternalStore, useMemo, useEffect } from 'react';
import { Route, CalendarCheck, BookOpen, Dumbbell, ClipboardList, FolderUp, UserRound, Layers, BookMarked } from 'lucide-react';
import { BASIS_ITEMS } from './data/basis.js';
import { EXAM_DEFAULT } from './data/curriculum.js';
import { activeItems } from './srs.js';
import { Today } from './views/Today.jsx';
import { Themen } from './views/Themen.jsx';
import { Nachschlagen } from './views/Nachschlagen.jsx';
import { Fields } from './views/Fields.jsx';
import { Practice } from './views/Practice.jsx';
import { Exam } from './views/Exam.jsx';
import { Material } from './views/Material.jsx';
import { Session } from './views/Session.jsx';
import { Login } from './views/Login.jsx';
import { Konto } from './views/Konto.jsx';
import { filterItems } from './importformat.js';
import { UpdateBanner } from './views/Update.jsx';
import { Einstieg } from './views/Einstieg.jsx';
import { PfadView } from './views/PfadView.jsx';
import { AntjeKopf, AntjeSeiten } from './components/AntjeKopf.jsx';

const TABS = [
  { id: 'heute', label: 'Heute', icon: CalendarCheck, View: Today },
  { id: 'themen', label: 'Themen', icon: Layers, View: Themen },
  { id: 'lernfelder', label: 'Lernfelder', icon: BookOpen, View: Fields },
  { id: 'ueben', label: 'Üben', icon: Dumbbell, View: Practice },
  { id: 'klausur', label: 'Klausur', icon: ClipboardList, View: Exam },
  { id: 'material', label: 'Material', icon: FolderUp, View: Material },
  { id: 'lexikon', label: 'Lexikon', icon: BookMarked, View: Nachschlagen },
];

const KONTO = { id: 'konto', label: 'Konto', icon: UserRound, View: Konto };

function tabFromHash() {
  const h = (location.hash || '').slice(1);
  return TABS.some((t) => t.id === h) || h === 'konto' ? h : 'heute';
}

export function App({ store }) {
  useSyncExternalStore(
    (fn) => store.subscribe(fn),
    () => store.version || 0,
  );
  const data = store.data;
  const [tab, setTab] = useState(tabFromHash);
  const [session, setSession] = useState(null); // { title, items, more }
  const [einstieg, setEinstieg] = useState(false);

  useEffect(() => {
    const on = () => setTab(tabFromHash());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  // Im Server-Modus kommen die Aufgaben vom Server. Solange dort noch nichts liegt, der eingebaute Grundbestand.
  const allItems = useMemo(() => {
    const base = store.tasks && store.tasks.length ? store.tasks.filter((t) => !t.verborgen) : BASIS_ITEMS;
    return activeItems(base, data);
  }, [store.version]);
  const items = useMemo(() => filterItems(allItems, data.settings.aus || []), [allItems]);
  const ctx = {
    store,
    data,
    items,
    allItems,
    examDay: data.settings.examDay || EXAM_DEFAULT,
    zeigeEinstieg: () => setEinstieg(true),
    startSession: (title, list, more, pfad) => (list.length || more) && setSession({ title, items: list, more, pfad }),
    go: (t) => {
      location.hash = t;
      setTab(t);
      scrollTo(0, 0);
    },
  };

  if (store.mode === 'login') return <Login store={store} />;

  if (store.mode === 'loading' || (store.mode === 'server' && !store.konto)) {
    return (
      <div className="boot">
        <div className="logo">Prüfungsplaner</div>
        <p>Lernstand wird geladen …</p>
      </div>
    );
  }

  if (session) return <Session ctx={ctx} {...session} onClose={() => setSession(null)} />;

  // Beim ersten Start (oder auf Wunsch): Startwerte fürs Lernmodell. Auf der Claude-Seite erst,
  // wenn die Einstellungen geladen sind, damit es nicht kurz aufblitzt.
  const settingsDa = store.mode !== 'db' || store.loaded.has('settings');
  const m = data.settings.modell;
  if (einstieg || (settingsDa && items.length && !(m && m.einstieg))) return <Einstieg ctx={ctx} onDone={() => setEinstieg(false)} />;

  const antje = !!data.settings.antje;
  const tabs = antje ? TABS.map((t) => (t.id === 'heute' ? { ...t, label: 'Pfad', icon: Route, View: PfadView } : t)) : TABS;
  const Cur = (tab === 'konto' && store.mode === 'server' ? KONTO : tabs.find((t) => t.id === tab) || tabs[0]).View;
  return (
    <div className={'app' + (antje ? ' antje-modus' : '')}>
      {antje && <AntjeSeiten ctx={ctx} />}
      <header className={'top' + (antje ? ' antje-top' : '')}>
        {antje && <AntjeKopf ctx={ctx} />}
        {!antje && <span className="logo">Prüfungsplaner</span>}
        {!antje && <span className="sub">Fachkraft für Veranstaltungstechnik</span>}
        {store.mode === 'server' && (
          <button className={'konto-btn' + (tab === 'konto' ? ' on' : '')} onClick={() => ctx.go('konto')}>
            <UserRound size={18} /> <span>{store.konto ? store.konto.name : 'Konto'}</span>
          </button>
        )}
      </header>
      {store.note && <div className="banner">{store.note}</div>}
      <UpdateBanner />
      <main>
        <Cur ctx={ctx} />
      </main>
      <nav className="tabs">
        {tabs.map((t) => (
          <button key={t.id} className={t.id === tab ? 'on' : ''} onClick={() => ctx.go(t.id)}>
            <t.icon size={20} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
