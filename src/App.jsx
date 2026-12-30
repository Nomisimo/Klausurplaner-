import React, { useState, useSyncExternalStore, useMemo, useEffect, useRef, useLayoutEffect } from 'react';
import { Route, CalendarCheck, Dumbbell, ClipboardList, Users, Layers, LayoutGrid, GraduationCap, BookMarked, Calculator, School, Swords, Trophy } from 'lucide-react';
import { BASIS_ITEMS } from './data/basis.js';
import { EXAM_DEFAULT } from './data/curriculum.js';
import { activeItems, imLernplan } from './srs.js';
import { schutzAnwenden } from './truhen.js';
import { Today } from './views/Today.jsx';
import { Themen } from './views/Themen.jsx';
import { Nachschlagen } from './views/Nachschlagen.jsx';
import { moodleBlaetter } from './moodle.js';
import { MoodleKatalog, darfMoodle } from './views/MoodleKatalog.jsx';
import { AppKontext } from './views/Quellen.jsx';
import { Fields } from './views/Fields.jsx';
import { Practice } from './views/Practice.jsx';
import { Exam } from './views/Exam.jsx';
import { Session } from './views/Session.jsx';
import { Login } from './views/Login.jsx';
import { Profil, PROFIL_SEITEN, profilPunkte } from './views/Profil.jsx';
import { Seitenleiste } from './components/Seitenleiste.jsx';
import { useAufteilung } from './breite.js';
import { filterItems } from './importformat.js';
import { desktop } from './server-api.js';
import { UpdateBanner } from './views/Update.jsx';
import { WebAppBanner } from './views/WebAppUpdate.jsx';
import { istAdmin } from './views/Konto.jsx';
import { Einstieg } from './views/Einstieg.jsx';
import { PfadView } from './views/PfadView.jsx';
import { Rechenwege } from './views/Rechenwege.jsx';
import { Haftung, haftungOffen } from './views/Haftung.jsx';
import { AntjeKopf, AntjeSeiten, KopfOhneAntje } from './components/AntjeKopf.jsx';
import { Rundfuehrung } from './views/Rundfuehrung.jsx';
import { variante, offen as rundfuehrungOffen } from './rundfuehrung.js';
import { auffrischen, zielAusNachricht } from './mitteilungen.js';
import { startbild } from './start.js';
import { FreundeSeite, FREUNDE_SEITEN, spieleDa } from './views/Freunde.jsx';
import { Spiel } from './views/Spiel.jsx';

// Ziele unten wie in iOS: Start, Lernen (Themen, Lernfelder, Lexikon, Rechenwege), Üben, Klausur und mit Server-Konto
// Freunde (Spiele, Freunde, Scoreboard). Das Profil mit Material, Einstellungen und Konto öffnet das Bild oben links.
const LERNEN = [
  { id: 'themen', label: 'Themen', icon: LayoutGrid, View: Themen },
  { id: 'lernfelder', label: 'Lernfelder', icon: GraduationCap, View: Fields },
  { id: 'lexikon', label: 'Lexikon', icon: BookMarked, View: Nachschlagen },
  { id: 'rechenwege', label: 'Rechnen', icon: Calculator, View: Rechenwege },
  { id: 'moodle', label: 'Moodle', icon: School, View: MoodleKatalog, wenn: (ctx) => darfMoodle(ctx.store) && (ctx.store.mode === 'server' || !!(ctx.data.settings.moodleLinks || {}).dokumente || moodleBlaetter(ctx.allItems).length > 0) },
];
const NAV = [
  { id: 'heute', label: 'Heute', icon: CalendarCheck },
  { id: 'lernen', label: 'Lernen', icon: Layers },
  { id: 'ueben', label: 'Üben', icon: Dumbbell },
  { id: 'klausur', label: 'Klausur', icon: ClipboardList },
  { id: 'freunde', label: 'Freunde', icon: Users, ziel: 'spiele', wenn: (store) => store.mode === 'server' },
];
const FREUNDE = [
  { id: 'spiele', label: 'Spiele', icon: Swords },
  { id: 'freunde', label: 'Freunde', icon: Users },
  { id: 'scoreboard', label: 'Scoreboard', icon: Trophy },
];
const ALLE = ['heute', 'ueben', 'klausur', 'profil', ...LERNEN.map((l) => l.id), ...FREUNDE_SEITEN, ...PROFIL_SEITEN];
const istPerson = (h) => /^person\/[\w-]{1,60}$/.test(h); // Profil einer befreundeten Person: #person/<Konto-ID>
const LERN_KEY = 'pruefungsplaner:lernen';

function tabFromHash() {
  const h = (location.hash || '').slice(1);
  if (h === 'lernen') return letzterLernTab();
  return ALLE.includes(h) || istPerson(h) ? h : 'heute';
}
function letzterLernTab() {
  try {
    const t = sessionStorage.getItem(LERN_KEY);
    return LERNEN.some((l) => l.id === t) ? t : 'themen';
  } catch (e) {
    return 'themen';
  }
}
export const navVon = (tab) => (LERNEN.some((l) => l.id === tab) ? 'lernen' : FREUNDE_SEITEN.includes(tab) || istPerson(tab) ? 'freunde' : PROFIL_SEITEN.includes(tab) ? 'profil' : tab);
// Profil: -1, es liegt links von allen Tabs
const navIndex = (tab) => NAV.findIndex((n) => n.id === navVon(tab));

export function App({ store }) {
  useSyncExternalStore(
    (fn) => store.subscribe(fn),
    () => store.version || 0,
  );
  const data = store.data;
  const [tab, setTab] = useState(tabFromHash);
  const [session, setSession] = useState(null); // { title, items, more }
  const [spiel, setSpiel] = useState(null); // { art, id? }: Spiel gegen Freunde, Challenge, Live-Quiz, Tabu
  const [einstieg, setEinstieg] = useState(false);
  const [rundfuehrung, setRundfuehrung] = useState(false); // aus dem Profil gestartet
  const [art] = useState(() => variante()); // Rundführung für Handy oder PC
  const richtung = useRef('');
  const vorher = useRef(tab);
  const platz = useAufteilung(!!data.settings.antje);

  // Startbild mit Antje, bis der Lernstand da ist
  const laedt = store.mode === 'loading' || (store.mode === 'server' && !store.konto);
  useLayoutEffect(() => startbild(laedt), [laedt]);

  // Lokales Sprachmodell gleich beim Start laden (aus dem Browser-Cache), wenn es eingeschaltet ist.
  // Sonst ist es nach jedem Neustart der Homescreen-App (iOS beendet sie oft) erst mal weg.
  const lokaleKi = !!data.settings.lokaleKi;
  useEffect(() => {
    if (lokaleKi) import('./local-ai.js').then((m) => m.ladeSatzModell()).catch(() => {});
  }, [lokaleKi]);

  // Serienschutz einlösen, sobald der Lernstand da ist und Tage fehlen (nur im Antje-Modus, dort gibt es Truhen)
  useEffect(() => {
    if (!data.settings.antje || !['server', 'db', 'local'].includes(store.mode) || (store.mode === 'db' && !store.loaded.has('settings'))) return;
    const patch = schutzAnwenden(data.settings);
    if (patch) store.putSettings(patch);
  }, [store.version]);

  // Mitteilungen: angemeldetes Gerät bei jedem Start neu melden (Zeitzone, neues Abo)
  const angemeldet = store.mode === 'server' && !!store.konto;
  useEffect(() => {
    if (angemeldet) auffrischen();
  }, [angemeldet]);

  // Mitteilung angetippt, während die App offen ist: zur Seite springen. Eine laufende Runde bleibt offen.
  const offeneRunde = useRef(false);
  offeneRunde.current = !!session || !!spiel;
  useEffect(() => {
    const sw = typeof navigator !== 'undefined' && navigator.serviceWorker;
    if (!sw) return;
    const on = (e) => {
      const ziel = zielAusNachricht(e.data);
      if (!ziel || offeneRunde.current) return;
      if (location.hash.slice(1) !== ziel) location.hash = ziel;
    };
    sw.addEventListener('message', on);
    return () => sw.removeEventListener('message', on);
  }, []);

  useEffect(() => {
    const on = () => {
      const t = tabFromHash();
      if (t !== vorher.current) wechsle(t);
    };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  function wechsle(t) {
    const a = navIndex(vorher.current);
    const b = navIndex(t);
    // Rutschrichtung: nach rechts in der Leiste kommt die Seite von rechts, Unterseiten im Profil auch
    // Zurück zu einer übergeordneten Seite (Profil, Einstellungen …) kommt von links
    const zurueck = t === 'heute' || t === 'profil' ? vorher.current !== t : vorher.current.startsWith(t + '/');
    richtung.current = b > a ? 'von-rechts' : b < a ? 'von-links' : zurueck ? 'von-links' : 'von-rechts';
    vorher.current = t;
    if (LERNEN.some((l) => l.id === t)) {
      try {
        sessionStorage.setItem(LERN_KEY, t);
      } catch (e) {
        /* egal */
      }
    }
    setTab(t);
  }

  // Im Server-Modus kommen die Aufgaben vom Server. Solange dort noch nichts liegt, der eingebaute Grundbestand.
  const allItems = useMemo(() => {
    const base = store.tasks && store.tasks.length ? store.tasks.filter((t) => !t.verborgen) : BASIS_ITEMS;
    return activeItems(base, data);
  }, [store.version]);
  const items = useMemo(() => filterItems(allItems, data.settings.aus || []), [allItems]);
  const lernItems = useMemo(() => items.filter(imLernplan), [items]);
  const ctx = {
    store,
    data,
    items,
    lernItems, // ohne freiwillige Aufgaben: Tagesrunde, Lernpfad, Prüfungsreife
    allItems,
    examDay: data.settings.examDay || EXAM_DEFAULT,
    zeigeEinstieg: () => setEinstieg(true),
    zeigeRundfuehrung: () => setRundfuehrung(true),
    tab,
    ...platz, // leiste, breit: Aufteilung am PC
    startSession: (title, list, more, pfad) => (list.length || more) && setSession({ title, items: list, more, pfad }),
    startSpiel: (s) => {
      setSpiel(s);
      scrollTo(0, 0);
    },
    go: (t) => {
      const ziel = t === 'lernen' ? letzterLernTab() : t;
      if (location.hash.slice(1) !== ziel) location.hash = ziel;
      wechsle(ziel);
      scrollTo(0, 0);
    },
  };

  if (store.mode === 'login') return <Login store={store} />;

  if (laedt) return null; // darüber liegt das Startbild mit Antje

  if (session) {
    return (
      <AppKontext.Provider value={ctx}>
        <Session ctx={ctx} {...session} onClose={() => setSession(null)} />
      </AppKontext.Provider>
    );
  }

  if (spiel) {
    return (
      <AppKontext.Provider value={ctx}>
        <Spiel ctx={ctx} spiel={spiel} onClose={() => setSpiel(null)} />
      </AppKontext.Provider>
    );
  }

  // Beim ersten Start (oder auf Wunsch): Startwerte fürs Lernmodell. Auf der Claude-Seite erst,
  // wenn die Einstellungen geladen sind, damit es nicht kurz aufblitzt.
  const settingsDa = store.mode !== 'db' || store.loaded.has('settings');
  const m = data.settings.modell;
  if (settingsDa && haftungOffen(data.settings)) return <Haftung ctx={ctx} />;
  if (einstieg || (settingsDa && items.length && !(m && m.einstieg))) return <Einstieg ctx={ctx} onDone={() => setEinstieg(false)} />;

  const antje = !!data.settings.antje;
  const nav = NAV.filter((t) => !t.wenn || t.wenn(store)).map((t) => (antje && t.id === 'heute' ? { ...t, label: 'Pfad', icon: Route } : t));
  const aktiv = navVon(tab);
  const lernTabs = LERNEN.filter((l) => !l.wenn || l.wenn(ctx));
  // Moodle ohne Freischaltung (Link oder inzwischen entzogen): Themen zeigen
  const lern = LERNEN.some((l) => l.id === tab) ? lernTabs.find((l) => l.id === tab) || lernTabs[0] : null;
  // Seitenleiste am PC: Lernen, Freunde, Profil und Einstellungen einzeln
  const einzeln = (id) => nav.find((n) => n.id === id);
  const gruppen = [
    { id: 'start', punkte: [einzeln('heute'), einzeln('ueben'), einzeln('klausur')] },
    { id: 'lernen', titel: 'Lernen', punkte: lernTabs },
    einzeln('freunde') && { id: 'freunde', titel: 'Freunde', punkte: FREUNDE },
    ...profilPunkte(ctx),
  ].filter(Boolean);
  const offen = lern ? lern.id : istPerson(tab) ? 'freunde' : gruppen.flatMap((g) => g.punkte.map((p) => p.id)).find((id) => tab === id || tab.startsWith(id + '/')) || 'profil';
  let inhalt;
  if (tab === 'heute') inhalt = antje ? <PfadView ctx={ctx} /> : <Today ctx={ctx} />;
  else if (lern) inhalt = <lern.View ctx={ctx} />;
  else if (tab === 'ueben') inhalt = <Practice ctx={ctx} />;
  else if (tab === 'klausur') inhalt = <Exam ctx={ctx} />;
  else if (FREUNDE_SEITEN.includes(tab)) inhalt = <FreundeSeite ctx={ctx} seite={tab} />;
  else inhalt = <Profil ctx={ctx} seite={tab} />;

  return (
    <AppKontext.Provider value={ctx}>
      <div className={'app' + (antje ? ' antje-modus' : '') + (platz.breit ? ' breit' : '')}>
        {antje && <AntjeSeiten ctx={ctx} />}
        <Kopf antje={antje} ctx={ctx} />
        {store.note && <div className="banner">{store.note}</div>}
        <UpdateBanner />
        {!desktop && store.mode === 'server' && istAdmin(store) && <WebAppBanner />}
        {lern && <Segmente werte={lernTabs} aktiv={lern.id} onWahl={(t) => ctx.go(t)} />}
        <main key={tab} className={'ansicht ' + richtung.current}>
          {inhalt}
        </main>
        <Seitenleiste ctx={ctx} gruppen={gruppen} aktiv={offen} />
        <nav className="tabs" style={{ '--i': Math.max(0, nav.findIndex((n) => n.id === aktiv)), '--n': nav.length }}>
          {nav.some((n) => n.id === aktiv) && <span className="tab-pille" aria-hidden="true" />}
          {nav.map((t) => (
            <button key={t.id} className={t.id === aktiv ? 'on' : ''} aria-current={t.id === aktiv ? 'page' : undefined} onClick={() => ctx.go(t.ziel || t.id)}>
              <t.icon size={22} />
              {t.id === 'freunde' && spieleDa(store) && store.spiele > 0 && <i className="tab-punkt" aria-label="Spiele warten auf dich" />}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
        {(rundfuehrung || (settingsDa && rundfuehrungOffen(data.settings, art))) && (
          <Rundfuehrung ctx={ctx} art={art} manuell={rundfuehrung} onClose={() => setRundfuehrung(false)} />
        )}
      </div>
    </AppKontext.Provider>
  );
}

// Kopfzeile aus Glas: lässt oben Platz für die Statusleiste (iOS blendet dort unscharf über),
// misst ihre Höhe, damit klebende Abschnittsköpfe darunter andocken.
function Kopf({ antje, ctx }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const setze = () => document.documentElement.style.setProperty('--kopf-h', el.offsetHeight + 'px');
    setze();
    const ro = new ResizeObserver(setze);
    ro.observe(el);
    return () => ro.disconnect();
  }, [antje]);
  return (
    <header ref={ref} className={'top' + (antje ? ' antje-top' : '')}>
      {antje ? <AntjeKopf ctx={ctx} /> : <KopfOhneAntje ctx={ctx} />}
    </header>
  );
}

// Segmentschalter wie in iOS, mit gleitendem Hintergrund
export function Segmente({ werte, aktiv, onWahl, className = '' }) {
  const i = Math.max(0, werte.findIndex((w) => w.id === aktiv));
  return (
    <div className={'segmente ' + className} role="tablist" style={{ '--i': i, '--n': werte.length }}>
      <span className="segment-pille" aria-hidden="true" />
      {werte.map((w) => (
        <button key={w.id} role="tab" aria-selected={w.id === aktiv} className={w.id === aktiv ? 'on' : ''} onClick={() => onWahl(w.id)}>
          {w.label}
        </button>
      ))}
    </div>
  );
}
