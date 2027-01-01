import React, { useState, useSyncExternalStore, useMemo, useEffect, useRef, useLayoutEffect } from 'react';
import { Route, CalendarCheck, Dumbbell, ClipboardList, Users, Layers, BarChart3, Settings } from 'lucide-react';
import { BASIS_ITEMS } from './data/basis.js';
import { BERUF, setzeBeruf } from './data/curriculum.js';
import { aktiverBeruf, pruefungstag, fuerBeruf } from './beruf.js';
import { symbolSetzen, schrittOffen } from './symbol.js';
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
import { Profil, PROFIL_SEITEN, profilNeu, einstellBereiche, seitenKopf } from './views/Profil.jsx';
import { Seitenleiste } from './components/Seitenleiste.jsx';
import { useAufteilung } from './breite.js';
import { filterItems } from './importformat.js';
import { desktop } from './server-api.js';
import { UpdateBanner } from './views/Update.jsx';
import { WebAppBanner, NeueFassung } from './views/WebAppUpdate.jsx';
import { istAdmin } from './views/Konto.jsx';
import { Einstieg } from './views/Einstieg.jsx';
import { Installieren, installierbar } from './views/Installieren.jsx';
import { PfadView } from './views/PfadView.jsx';
import { Rechenwege } from './views/Rechenwege.jsx';
import { Haftung, haftungOffen } from './views/Haftung.jsx';
import { KopfHandy } from './components/AntjeKopf.jsx';
import { Schnellsuche } from './views/Schnellsuche.jsx';
import { Rundfuehrung } from './views/Rundfuehrung.jsx';
import { variante, offen as rundfuehrungOffen } from './rundfuehrung.js';
import { auffrischen, zielAusNachricht } from './mitteilungen.js';
import { startbild } from './start.js';
import { fensterOffen } from './kuerzel.js';
import { FreundeSeite, FREUNDE_SEITEN, spieleDa } from './views/Freunde.jsx';
import { Spiel } from './views/Spiel.jsx';
import { useZurueck } from './zurueck.js';

// Ziele unten wie in iOS: Start, Lernen (Themen, Lernfelder, Lexikon, Rechenwege), Üben, Klausur und mit Server-Konto
// Freunde (Spiele, Freunde, Scoreboard). Das Profil mit Material, Einstellungen und Konto öffnet das Bild oben links.
const LERNEN = [
  { id: 'themen', label: 'Themen', View: Themen },
  { id: 'lernfelder', label: 'Lernfelder', View: Fields },
  { id: 'lexikon', label: 'Lexikon', View: Nachschlagen },
  { id: 'rechenwege', label: 'Rechnen', View: Rechenwege, wenn: () => BERUF.rechnen },
  { id: 'moodle', label: 'Moodle', View: MoodleKatalog, wenn: (ctx) => darfMoodle(ctx.store) && (ctx.store.mode === 'server' || !!(ctx.data.settings.moodleLinks || {}).dokumente || moodleBlaetter(ctx.allItems).length > 0) },
];
const NAV = [
  { id: 'heute', label: 'Heute', icon: CalendarCheck },
  { id: 'lernen', label: 'Lernen', icon: Layers },
  { id: 'ueben', label: 'Üben', icon: Dumbbell },
  { id: 'klausur', label: 'Klausur', icon: ClipboardList },
  { id: 'freunde', label: 'Freunde', icon: Users, ziel: 'spiele', wenn: (store) => store.mode === 'server' },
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
  setzeBeruf(aktiverBeruf(store)); // vor allem anderen: Lernfelder, Fächer und Prüfung gehören zum Beruf
  const [tab, setTab] = useState(tabFromHash);
  const [session, setSession] = useState(null); // { title, items, more }
  const [spiel, setSpiel] = useState(null); // { art, id? }: Spiel gegen Freunde, Challenge, Live-Quiz, Tabu
  const [einstieg, setEinstieg] = useState(false);
  const [installieren, setInstallieren] = useState(schrittOffen); // letzter Schritt der Einrichtung
  const [rundfuehrung, setRundfuehrung] = useState(false); // aus dem Profil gestartet
  const [art] = useState(() => variante()); // Rundführung für Handy oder PC
  const [suche, setSuche] = useState(false); // Suche über alles am PC
  const sprung = useRef(null); // { seite, id }: Eintrag, den die nächste Seite gleich öffnet
  const [sprungNr, setSprungNr] = useState(0);
  const richtung = useRef('');
  const vorher = useRef(tab);
  const platz = useAufteilung();

  // Startbild mit Antje, bis der Lernstand da ist
  const laedt = store.mode === 'loading' || (store.mode === 'server' && !store.konto);
  useLayoutEffect(() => startbild(laedt), [laedt]);

  // App-Symbol zum Beruf. Vor der Anmeldung steht der Beruf noch nicht fest, dann bleibt das gemerkte.
  const symbolFuer = laedt || store.mode === 'login' ? null : BERUF.id;
  useEffect(() => {
    if (symbolFuer) symbolSetzen(symbolFuer);
  }, [symbolFuer]);

  // Lokales Sprachmodell gleich beim Start laden (aus dem Browser-Cache), wenn es eingeschaltet ist.
  // Sonst ist es nach jedem Neustart der Homescreen-App (iOS beendet sie oft) erst mal weg.
  const lokaleKi = !!data.settings.lokaleKi;
  useEffect(() => {
    if (lokaleKi) import('./local-ai.js').then((m) => m.ladeSatzModell()).catch(() => {});
  }, [lokaleKi]);

  // Serienschutz einlösen, sobald der Lernstand da ist und Tage fehlen (nur im Antje-Modus, dort gibt es Truhen)
  // und mit dem Server abgeglichen ist: Vielleicht wurde gestern auf einem anderen Gerät gelernt.
  useEffect(() => {
    if (!store.abgeglichen || !data.settings.antje || !['server', 'db', 'local'].includes(store.mode) || (store.mode === 'db' && !store.loaded.has('settings'))) return;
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

  // Suche am PC: Strg K (Mac: ⌘ K). Nicht in einer Runde oder während der Einrichtung.
  const sucheGeht = platz.leiste && !session && !spiel && !einstieg && !rundfuehrung && !laedt && store.mode !== 'login';
  useEffect(() => {
    if (!sucheGeht) {
      setSuche(false);
      return undefined;
    }
    const on = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'k') return;
      // Ohne Seitenleiste läuft gerade die Einrichtung, und über einem Fenster geht keine Suche auf
      if (!document.querySelector('.seitenleiste') || (fensterOffen() && !document.querySelector('.ps-bg'))) return;
      e.preventDefault();
      setSuche((x) => !x);
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [sucheGeht]);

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

  // Im Server-Modus kommen die Aufgaben vom Server. Solange dort noch nichts liegt, der eingebaute Grundbestand (nur Veranstaltungstechnik).
  const allItems = useMemo(() => {
    const eigene = fuerBeruf(store.tasks || []);
    const base = eigene.length ? eigene.filter((t) => !t.verborgen) : BASIS_ITEMS;
    return fuerBeruf(activeItems(base, data));
  }, [store.version]);
  const items = useMemo(() => filterItems(allItems, data.settings.aus || []), [allItems]);
  const lernItems = useMemo(() => items.filter(imLernplan), [items]);
  const ctx = {
    store,
    data,
    items,
    lernItems, // ohne freiwillige Aufgaben: Tagesrunde, Lernpfad, Prüfungsreife
    allItems,
    examDay: pruefungstag(data.settings),
    zeigeEinstieg: () => setEinstieg(true),
    zeigeRundfuehrung: () => setRundfuehrung(true),
    tab,
    ...platz, // leiste, breit: Aufteilung am PC
    startSession: (title, list, more, pfad) => (list.length || more) && setSession({ title, items: list, more, pfad }),
    startSpiel: (s) => {
      setSpiel(s);
      scrollTo(0, 0);
    },
    // Seite öffnen und dort gleich einen Eintrag zeigen. Die Seite holt ihn sich mit sprungZu.
    oeffne: (seite, id) => {
      sprung.current = { seite, id };
      setSprungNr((n) => n + 1);
      ctx.go(seite, true);
    },
    sprungZu: (seite) => {
      const s = sprung.current;
      return s && s.seite === seite ? s.id : null;
    },
    go: (t, mitSprung) => {
      if (!mitSprung) sprung.current = null;
      const ziel = t === 'lernen' ? letzterLernTab() : t;
      if (location.hash.slice(1) !== ziel) location.hash = ziel;
      wechsle(ziel);
      scrollTo(0, 0);
    },
  };

  // Zurück-Geste (Android): von Unterseiten zur übergeordneten Seite, von jedem Tab zum Start. Runden und Spiele melden sich selbst.
  const inNav = store.mode !== 'login' && !laedt && !session && !spiel;
  useZurueck(() => (seitenKopf(ctx).zurueck || (() => ctx.go('heute')))(), { aktiv: inNav && tab !== 'heute', ebene: -1 });
  useZurueck(() => {}, { aktiv: !!session || !!spiel, ebene: -1 });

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
  if (einstieg || (settingsDa && items.length && !(m && m.einstieg))) return <Einstieg key={BERUF.id} ctx={ctx} onDone={() => (setEinstieg(false), setInstallieren(true))} />;
  const installArt = installieren && installierbar(store);
  if (installArt) return <Installieren ctx={ctx} art={installArt} onDone={() => setInstallieren(false)} />;

  const antje = !!data.settings.antje;
  const nav = NAV.filter((t) => !t.wenn || t.wenn(store)).map((t) => (antje && t.id === 'heute' ? { ...t, label: 'Pfad', icon: Route } : t));
  const aktiv = navVon(tab);
  const lernTabs = LERNEN.filter((l) => !l.wenn || l.wenn(ctx));
  // Moodle ohne Freischaltung (Link oder inzwischen entzogen): Themen zeigen
  const lern = LERNEN.some((l) => l.id === tab) ? lernTabs.find((l) => l.id === tab) || lernTabs[0] : null;
  // Seitenleiste am PC: dazu Statistik und Einstellungen. Konto, Material und Server liegen als Umschalter bei den Einstellungen,
  // alles andere aus dem Profil öffnet das Bild oben links.
  const bereiche = einstellBereiche(ctx);
  const bereich = platz.leiste && bereiche.find((b) => b.id === tab.split('/')[0]);
  const leiste = [
    ...nav.map((n) => (n.id === 'freunde' ? { ...n, neu: spieleDa(store) && store.spiele > 0 } : n)),
    { id: 'statistik', label: 'Statistik', icon: BarChart3 },
    { id: 'einstellungen', label: 'Einstellungen', icon: Settings, zahl: profilNeu(ctx) },
  ];
  // Kopf am PC: Titel, daneben die Unterseiten, rechts Platz für einen Knopf der Seite (KopfAktion in ui.jsx)
  const pcTitel = lern ? 'Lernen' : bereich ? 'Einstellungen' : { ueben: 'Üben', klausur: 'Klausur', spiele: 'Freunde', freunde: 'Freunde', scoreboard: 'Freunde', statistik: 'Statistik' }[tab];
  const reiter = lern ? (
    <Segmente className="reiter" werte={lernTabs} aktiv={lern.id} onWahl={(t) => ctx.go(t)} />
  ) : bereich && bereiche.length > 1 ? (
    <Segmente werte={bereiche} aktiv={bereich.id} onWahl={(t) => ctx.go(t)} />
  ) : null;
  const suchSeiten = [...leiste.filter((l) => l.id !== 'lernen'), ...lernTabs.map((l) => ({ ...l, icon: Layers })), ...bereiche.slice(1).map((b) => ({ ...b, icon: Settings })), { id: 'profil', label: 'Profil', icon: Users }];
  let inhalt;
  if (tab === 'heute') inhalt = antje ? <PfadView ctx={ctx} /> : <Today ctx={ctx} />;
  else if (lern) inhalt = <lern.View ctx={ctx} />;
  else if (tab === 'ueben') inhalt = <Practice ctx={ctx} />;
  else if (tab === 'klausur') inhalt = <Exam ctx={ctx} />;
  else if (FREUNDE_SEITEN.includes(tab)) inhalt = <FreundeSeite ctx={ctx} seite={tab} />;
  else inhalt = <Profil ctx={ctx} seite={tab} />;

  return (
    <AppKontext.Provider value={ctx}>
      <div className={'app' + (antje ? ' antje-modus' : '') + (platz.breit ? ' breit' : '')} data-bereich={aktiv}>
        {!platz.leiste && <Kopf antje={antje} ctx={ctx} titel={lern ? 'Lernen' : (NAV.find((n) => n.id === aktiv) || { label: 'Profil' }).label} />}
        {store.note && <div className="banner">{store.note}</div>}
        <UpdateBanner />
        <NeueFassung />
        {!desktop && store.mode === 'server' && istAdmin(store) && <WebAppBanner />}
        {platz.leiste && pcTitel && (
          <header className="pc-kopf">
            <h1>{pcTitel}</h1>
            {reiter}
            <span className="grow" />
            <span id="pc-aktion" />
          </header>
        )}
        {!platz.leiste && reiter}
        <main key={BERUF.id + tab + (sprung.current ? sprungNr : '')} className={'ansicht ' + richtung.current}>
          {inhalt}
        </main>
        <Seitenleiste ctx={ctx} punkte={leiste} aktiv={bereich ? 'einstellungen' : tab === 'statistik' ? tab : aktiv} onSuche={() => setSuche(true)} />
        {suche && <Schnellsuche ctx={ctx} seiten={suchSeiten} onClose={() => setSuche(false)} />}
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
function Kopf({ antje, ctx, titel }) {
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
      <KopfHandy ctx={ctx} titel={titel} {...seitenKopf(ctx)} />
    </header>
  );
}

// Segmentschalter wie in iOS, mit gleitendem Hintergrund
export function Segmente({ werte, aktiv, onWahl, className = '' }) {
  const i = Math.max(0, werte.findIndex((w) => w.id === aktiv));
  const ref = useRef(null);
  // Passen nicht alle Reiter nebeneinander, den offenen in den Blick holen
  useLayoutEffect(() => {
    const el = ref.current;
    const on = el && el.querySelector('.on');
    if (on && el.scrollWidth > el.clientWidth) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [aktiv, werte.length]);
  return (
    <div ref={ref} className={'segmente ' + className} role="tablist" style={{ '--i': i, '--n': werte.length }}>
      <span className="segment-pille" aria-hidden="true" />
      {werte.map((w) => (
        <button key={w.id} role="tab" aria-selected={w.id === aktiv} className={w.id === aktiv ? 'on' : ''} onClick={() => onWahl(w.id)}>
          {w.label}
        </button>
      ))}
    </div>
  );
}
