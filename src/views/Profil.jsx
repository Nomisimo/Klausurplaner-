import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Settings,
  FolderUp,
  UserRound,
  Bookmark,
  AlertTriangle,
  ShieldCheck,
  CalendarDays,
  Volume2,
  Gauge,
  Cpu,
  Info,
  FileJson,
  Filter,
  Sparkles,
  School,
  BookOpen,
  KeyRound,
  ArrowRightLeft,
  Flag,
  ListChecks,
  Image,
  Users,
  Database,
  Link,
  BookMarked,
  Globe,
} from 'lucide-react';
import { AntjeFigur } from '../components/AntjeFigur.jsx';
import { Ring, Kalender } from '../components/Fortschritt.jsx';
import { spielstand, aktuelleSerie, heuteXp, level, TAGES_XP } from '../gamification.js';
import { localDay } from '../srs.js';
import { Card } from './ui.jsx';
import { Statistik, Markiert, EinstellungenLernplan, EinstellungenAntje, EinstellungenLernmodell, EinstellungenSprachmodell } from './Today.jsx';
import { Lernzettel, MoodleBlaetter, MitServerVerbinden } from './Material.jsx';
import { ImportCard, TaskChoice } from './Aufgaben.jsx';
import { FormulaBook } from './FormulaBook.jsx';
import { VersionCard, APP_VERSION } from './Update.jsx';
import {
  istAdmin,
  KontoKopf,
  KontoPasswort,
  KontoMitnehmen,
  KontoMeldungen,
  KontoKatalog,
  KontoGrafiken,
  VerwaltungKonten,
  VerwaltungGrundbestand,
  VerwaltungMoodle,
  VerwaltungLexikon,
  VerwaltungWebApp,
  VerwaltungUmzug,
} from './Konto.jsx';
import { WochenStreifen } from '../components/AntjeOverlay.jsx';

const server = (ctx) => ctx.store.mode === 'server';
const datum = (tag) => new Date(tag + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });

// Bereiche des Profils. Jeder Bereich ist eine kurze Liste, jeder Punkt darin eine eigene Seite,
// damit man nicht lang scrollen muss. Adressen: #einstellungen, #einstellungen/lernplan …
// titelImInhalt: Die Karte bringt ihre Überschrift selbst mit.
const BEREICHE = [
  {
    id: 'einstellungen',
    titel: 'Meine Einstellungen',
    icon: Settings,
    farbe: '#8e8e93',
    info: () => 'Lernplan, Antje und Töne, Lernmodell',
    hinweis: (ctx) => (server(ctx) ? 'Gelten nur für dein Konto, auf allen deinen Geräten. Was für alle gilt, stellt ein Admin unter Server-Einstellungen ein.' : 'Gelten für diesen Browser auf diesem Gerät.'),
    kinder: [
      {
        id: 'lernplan',
        titel: 'Lernplan',
        icon: CalendarDays,
        farbe: '#ff6a2b',
        info: (ctx) => `Prüfung am ${datum(ctx.examDay)} · ${ctx.data.settings.minuten || 20} Minuten am Tag`,
        View: EinstellungenLernplan,
      },
      {
        id: 'antje',
        titel: 'Antje und Töne',
        icon: Volume2,
        farbe: '#f2b632',
        info: (ctx) => `Antje ${ctx.data.settings.antje ? 'an' : 'aus'} · Töne ${ctx.data.settings.toene !== false ? 'an' : 'aus'}${ctx.data.settings.onTheGo ? ' · unterwegs' : ''}`,
        View: EinstellungenAntje,
      },
      { id: 'lernmodell', titel: 'Lernmodell', icon: Gauge, farbe: '#3fa7d6', info: () => 'Selbst einstufen, Einstufungstest', View: EinstellungenLernmodell },
      {
        id: 'sprachmodell',
        titel: 'Antworten lokal prüfen',
        icon: Cpu,
        farbe: '#59a14f',
        info: (ctx) => (ctx.data.settings.lokaleKi ? 'Sprachmodell an' : 'Sprachmodell aus'),
        View: EinstellungenSprachmodell,
      },
      { id: 'version', titel: 'App-Version', icon: Info, farbe: '#8e8e93', info: () => APP_VERSION, View: VersionCard, titelImInhalt: true },
    ],
  },
  {
    id: 'material',
    titel: 'Material und Import',
    icon: FolderUp,
    farbe: '#59a14f',
    info: () => 'Aufgaben-Dateien, Lernzettel, Moodle, Formelsammlung',
    kinder: [
      { id: 'import', titel: 'Aufgaben-Datei importieren', icon: FileJson, farbe: '#ff6a2b', info: () => 'Prompt für deinen Agenten, Datei hochladen', View: ImportCard, titelImInhalt: true },
      {
        id: 'auswahl',
        titel: 'Welche Aufgaben nutzen?',
        icon: Filter,
        farbe: '#3fa7d6',
        info: (ctx) => (ctx.items.length === ctx.allItems.length ? `alle ${ctx.allItems.length} Aufgaben` : `${ctx.items.length} von ${ctx.allItems.length} Aufgaben`),
        View: TaskChoice,
        titelImInhalt: true,
      },
      {
        id: 'lernzettel',
        titel: 'Lernzettel mit Claude',
        icon: Sparkles,
        farbe: '#a77de8',
        info: (ctx) => {
          const n = Object.keys(ctx.data.materials || {}).length;
          return (n ? `${n} importiert` : 'Foto, PDF, Word oder Text') + (ctx.store.mode === 'db' ? '' : ' · nur auf der Claude-Seite');
        },
        View: Lernzettel,
        titelImInhalt: true,
      },
      { id: 'moodle', titel: 'Moodle und Arbeitsblätter', icon: School, farbe: '#f2b632', info: () => 'Links laden, Arbeitsblatt einlesen', View: MoodleBlaetter, titelImInhalt: true },
      { id: 'formeln', titel: 'Formelsammlung', icon: BookOpen, farbe: '#8e8e93', info: () => 'Seitenzahlen im Tabellenbuch', View: FormulaBook, titelImInhalt: true },
    ],
  },
  {
    id: 'konto',
    titel: 'Konto',
    icon: UserRound,
    farbe: '#3fa7d6',
    wenn: (ctx) => server(ctx) || ctx.store.mode === 'local',
    info: (ctx) => (server(ctx) ? ctx.store.konto.name + (istAdmin(ctx.store) ? ' · Admin' : '') : 'Nicht angemeldet, Stand nur auf diesem Gerät'),
    Kopf: ({ ctx }) => (server(ctx) ? <KontoKopf store={ctx.store} /> : <MitServerVerbinden ctx={ctx} />),
    kinder: [
      { id: 'passwort', titel: 'Passwort ändern', icon: KeyRound, farbe: '#8e8e93', wenn: server, View: KontoPasswort, titelImInhalt: true },
      { id: 'mitnehmen', titel: 'Lernstand mitnehmen', icon: ArrowRightLeft, farbe: '#59a14f', info: () => 'Zu deinem Konto auf einem anderen Server', wenn: server, View: KontoMitnehmen, titelImInhalt: true },
      {
        id: 'meldungen',
        titel: 'Meldungen',
        icon: Flag,
        farbe: '#e5484d',
        info: (ctx) => (istAdmin(ctx.store) ? 'Meldungen und Vorschläge zu Aufgaben' : 'Meldungen zu deinen Aufgaben'),
        wenn: server,
        View: KontoMeldungen,
        titelImInhalt: true,
      },
      { id: 'katalog', titel: 'Aufgabenkatalog', icon: ListChecks, farbe: '#ff6a2b', info: () => 'Aufgaben ansehen und bearbeiten', wenn: server, View: KontoKatalog, titelImInhalt: true },
      { id: 'grafiken', titel: 'Grafik-Katalog', icon: Image, farbe: '#a77de8', info: () => 'Aufgaben mit Schaubild', wenn: server, View: KontoGrafiken, titelImInhalt: true },
    ],
  },
  {
    id: 'verwaltung',
    titel: 'Server-Einstellungen',
    icon: ShieldCheck,
    farbe: '#e5484d',
    wenn: (ctx) => server(ctx) && istAdmin(ctx.store),
    info: () => 'Nur Admins, gilt für alle: Benutzer, Inhalte, Server',
    hinweis: () => 'Alles hier gilt für alle Konten auf diesem Server.',
    kinder: [
      { id: 'konten', gruppe: 'Benutzer', titel: 'Benutzer verwalten', icon: Users, farbe: '#3fa7d6', info: () => 'Konten anlegen, Passwörter, Rollen', View: VerwaltungKonten, titelImInhalt: true },
      { id: 'grundbestand', gruppe: 'Inhalte für alle', titel: 'Grundbestand', icon: Database, farbe: '#8e8e93', info: () => 'Eingebaute Aufgaben einspielen', View: VerwaltungGrundbestand, titelImInhalt: true },
      { id: 'moodle', gruppe: 'Inhalte für alle', titel: 'Moodle-Links', icon: Link, farbe: '#f2b632', info: () => 'Für alle Konten hinterlegen', View: VerwaltungMoodle, titelImInhalt: true },
      { id: 'lexikon', gruppe: 'Inhalte für alle', titel: 'Lexikon ergänzen', icon: BookMarked, farbe: '#59a14f', info: () => 'Eigene Einträge für alle Konten', View: VerwaltungLexikon, titelImInhalt: true },
      { id: 'webapp', gruppe: 'Server', titel: 'Web-App auf dem Server', icon: Globe, farbe: '#a77de8', info: () => 'Neue Version hochladen', View: VerwaltungWebApp, titelImInhalt: true },
      { id: 'umzug', gruppe: 'Server', titel: 'Daten übertragen', icon: ArrowRightLeft, farbe: '#ff6a2b', info: () => 'Sicherung, Umzug auf einen anderen Server', View: VerwaltungUmzug, titelImInhalt: true },
    ],
  },
];

const sichtbar = (ctx, e) => !e.wenn || e.wenn(ctx);

// Unterseiten des Profils, jede mit eigener Adresse (#statistik, #einstellungen/lernplan …)
export const PROFIL_SEITEN = ['profil', 'statistik', 'markiert', ...BEREICHE.flatMap((b) => [b.id, ...b.kinder.map((k) => `${b.id}/${k.id}`)])];

// Eine Zeile in einer Liste: Symbol, Titel, Kurzinfo, Pfeil
function Liste({ ctx, zeilen }) {
  return (
    <ul className="ios-liste">
      {zeilen.map((z) => {
        const info = z.info ? z.info(ctx) : '';
        return (
          <li key={z.ziel}>
            <button onClick={() => ctx.go(z.ziel)}>
              <span className="ios-icon" style={z.farbe ? { background: z.farbe } : undefined}>
                <z.icon size={18} />
              </span>
              <span className="grow">
                <b>{z.titel}</b>
                {info && <small className="muted">{info}</small>}
              </span>
              <ChevronRight size={18} className="muted" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Zurueck({ ctx, ziel, titel }) {
  return (
    <button className="link back" onClick={() => ctx.go(ziel)}>
      <ChevronLeft size={18} /> {titel}
    </button>
  );
}

function Unterseite({ ctx, seite }) {
  const [bid, kid] = seite.split('/');
  const b = BEREICHE.find((x) => x.id === bid);
  if (b) {
    const k = kid && b.kinder.find((x) => x.id === kid);
    if (!sichtbar(ctx, b) || (k && !sichtbar(ctx, k)))
      return (
        <div className="stack-v unterseite">
          <Zurueck ctx={ctx} ziel="profil" titel="Profil" />
          <p className="muted">{ctx.store.mode === 'server' ? 'Nur für Admins.' : 'Nur mit Server-Konto.'}</p>
        </div>
      );
    if (k)
      return (
        <div className="stack-v unterseite">
          <Zurueck ctx={ctx} ziel={b.id} titel={b.titel} />
          {!k.titelImInhalt && <h1 className="page">{k.titel}</h1>}
          <k.View ctx={ctx} />
        </div>
      );
    const zeilen = b.kinder.filter((x) => sichtbar(ctx, x)).map((x) => ({ ...x, ziel: `${b.id}/${x.id}` }));
    return (
      <div className="stack-v unterseite">
        <Zurueck ctx={ctx} ziel="profil" titel="Profil" />
        <h1 className="page">{b.titel}</h1>
        {b.Kopf && <b.Kopf ctx={ctx} />}
        {b.hinweis && <p className="muted">{b.hinweis(ctx)}</p>}
        {[...new Set(zeilen.map((z) => z.gruppe || ''))].map((g) => (
          <React.Fragment key={g}>
            {g && <h2 className="liste-gruppe">{g}</h2>}
            <Liste ctx={ctx} zeilen={zeilen.filter((z) => (z.gruppe || '') === g)} />
          </React.Fragment>
        ))}
      </div>
    );
  }
  return (
    <div className="stack-v unterseite">
      <Zurueck ctx={ctx} ziel="profil" titel="Profil" />
      {seite === 'statistik' && (
        <>
          <h1 className="page">Statistik</h1>
          <Statistik ctx={ctx} />
        </>
      )}
      {seite === 'markiert' && (
        <>
          <h1 className="page">Markierte Aufgaben</h1>
          <MarkiertSeite ctx={ctx} />
        </>
      )}
    </div>
  );
}

export function Profil({ ctx, seite = 'profil' }) {
  if (seite !== 'profil') return <Unterseite ctx={ctx} seite={seite} />;

  const { data, store } = ctx;
  const g = spielstand(data.settings, data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const xp = heuteXp(g);
  const heute = data.days[localDay()] || {};
  const markiert = ctx.items.filter((it) => (data.state[it.stateId || it.id] || {}).markiert).length;
  const lernen = [
    { ziel: 'statistik', icon: BarChart3, farbe: '#ff6a2b', titel: 'Statistik', info: () => 'Prüfungsreife, Verlauf, Lerntage' },
    markiert ? { ziel: 'markiert', icon: Bookmark, farbe: '#3fa7d6', titel: 'Markierte Aufgaben', info: () => `${markiert} gemerkt` } : null,
  ].filter(Boolean);
  const bereiche = BEREICHE.filter((x) => sichtbar(ctx, x)).map((x) => ({ ...x, ziel: x.id }));

  return (
    <div className="stack-v profil">
      <div className="profil-kopf">
        <AntjeFigur className="profil-figur" pose={!heute.n ? 'pause' : xp >= TAGES_XP ? 'endeGut' : 'statistik'} sprechen={1400} />
        <div>
          <h1 className="page">{store.konto ? store.konto.name : 'Dein Profil'}</h1>
          <p className="muted">
            Level {l.level} · noch {l.rest} XP bis Level {l.level + 1}
          </p>
        </div>
      </div>
      <div className="profil-kacheln">
        <div className={'kachel' + (serie ? ' heiss' : '')}>
          <span className="kachel-icon flamme">🔥</span>
          <b>{serie}</b>
          <small>{serie === 1 ? 'Tag am Stück' : 'Tage am Stück'}</small>
        </div>
        <div className="kachel">
          <Ring wert={xp / TAGES_XP} groesse={34} dicke={5} farbe={xp >= TAGES_XP ? '#59cd90' : '#f2b632'} label={`${xp} von ${TAGES_XP} XP heute`} />
          <b>{xp}</b>
          <small>/{TAGES_XP} XP heute</small>
        </div>
        <div className="kachel">
          <span className="kachel-icon">⭐</span>
          <b>{g.xp.toLocaleString('de-DE')}</b>
          <small>XP gesamt</small>
        </div>
      </div>
      <Card className="woche-karte">
        <WochenStreifen ctx={ctx} />
        <div className="nur-breit">
          <Kalender days={data.days} wochen={10} />
        </div>
      </Card>
      <Liste ctx={ctx} zeilen={lernen} />
      <Liste ctx={ctx} zeilen={bereiche} />
      {store.mode === 'local' && (
        <Card className="warn">
          <AlertTriangle size={18} /> Dein Stand liegt nur in diesem Browser. Unter Konto kannst du dich mit dem Server verbinden.
        </Card>
      )}
    </div>
  );
}

function MarkiertSeite({ ctx }) {
  const n = ctx.items.filter((it) => (ctx.data.state[it.stateId || it.id] || {}).markiert).length;
  if (!n) return <p className="muted">Nichts markiert. In einer Runde merkst du dir Aufgaben mit dem Lesezeichen oben rechts.</p>;
  return <Markiert ctx={ctx} />;
}

// Kurzfassung für die Startseite: Serie, XP heute, Level und die Woche. Tippen öffnet das Profil.
export function SerieKarte({ ctx }) {
  const { data } = ctx;
  const g = spielstand(data.settings, data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const xp = heuteXp(g);
  return (
    <button className="serie-karte" onClick={() => ctx.go('profil')} aria-label="Serie und Punkte, zum Profil">
      <span className="serie-werte">
        <span className={'serie-wert' + (serie ? ' heiss' : '')}>
          <span className="flamme">🔥</span>
          <b>{serie}</b>
          <small>{serie === 1 ? 'Tag' : 'Tage'}</small>
        </span>
        <span className="serie-wert">
          <Ring wert={xp / TAGES_XP} groesse={26} dicke={4} farbe={xp >= TAGES_XP ? '#59cd90' : '#f2b632'} label={`${xp} von ${TAGES_XP} XP heute`} />
          <b>{xp}</b>
          <small>/{TAGES_XP} XP</small>
        </span>
        <span className="serie-wert">
          <span>⭐</span>
          <b>Lvl {l.level}</b>
        </span>
      </span>
      <WochenStreifen ctx={ctx} g={g} />
    </button>
  );
}
