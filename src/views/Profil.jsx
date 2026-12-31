import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Settings,
  FolderUp,
  UserRound,
  Bookmark,
  Gift,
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
  Inbox,
  History,
  Bell,
  Compass,
  Pencil,
  Briefcase,
} from 'lucide-react';
import { BERUF } from '../data/curriculum.js';
import { waehlbareBerufe } from '../beruf.js';
import { EinstellungBeruf, VerwaltungBerufe } from './Beruf.jsx';
import { ProfilBild } from '../components/ProfilBild.jsx';
import { AntjeDesigner } from './AntjeDesigner.jsx';
import { FreundProfil } from './FreundProfil.jsx';
import { Ring, Kalender } from '../components/Fortschritt.jsx';
import { spielstand, aktuelleSerie, xpHeute, level } from '../gamification.js';
import { Card } from './ui.jsx';
import { Statistik, Markiert, EinstellungenLernplan, EinstellungenAntje, EinstellungenLernmodell, EinstellungenSprachmodell } from './Today.jsx';
import { Lernzettel, MoodleBlaetter, MitServerVerbinden } from './Material.jsx';
import { ImportCard, TaskChoice } from './Aufgaben.jsx';
import { FormulaBook } from './FormulaBook.jsx';
import { VersionCard, APP_VERSION } from './Update.jsx';
import {
  istAdmin,
  istSuper,
  darfSichern,
  KontoKopf,
  KontoPasswort,
  KontoMitnehmen,
  KontoMeldungen,
  AufgabenAnsehen,
  VerwaltungMeldungen,
  VerwaltungAufgaben,
  VerwaltungGrafiken,
  VerwaltungImport,
  VerwaltungVerlauf,
  VerwaltungKonten,
  VerwaltungGrundbestand,
  VerwaltungMoodle,
  VerwaltungLexikon,
  VerwaltungWebApp,
  VerwaltungUmzug,
} from './Konto.jsx';
import { WochenStreifen } from '../components/AntjeOverlay.jsx';
import { EinstellungenMitteilungen } from './Mitteilungen.jsx';
import { Nutzung, Nutzer } from './Nutzung.jsx';
import { Sammelheft } from './Sammelheft.jsx';
import { vorratVon, doppelSchalten, VORRAT } from '../truhen.js';
import { karten } from '../data/sammelkarten.js';
import { koSiege } from '../spiele.js';
import { rolleText } from '../nutzung.js';

const server = (ctx) => ctx.store.mode === 'server';
const datum = (tag) => new Date(tag + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });

// Diese Seiten stehen ohne Server unter „Material und Import“, mit Server-Konto bei den Einstellungen,
// beim Konto oder (Lernzettel) in der Inhaltsverwaltung.
const AUSWAHL = {
  id: 'auswahl',
  titel: 'Welche Aufgaben nutzen?',
  icon: Filter,
  farbe: '#3fa7d6',
  info: (ctx) => (ctx.items.length === ctx.allItems.length ? `alle ${ctx.allItems.length} Aufgaben` : `${ctx.items.length} von ${ctx.allItems.length} Aufgaben`),
  View: TaskChoice,
  titelImInhalt: true,
};
const LERNZETTEL = {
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
};
const FORMELN = { id: 'formeln', titel: 'Formelsammlung', icon: BookOpen, farbe: '#8e8e93', info: () => 'Formeln mit Schaubild und Buchseite', wenn: () => BERUF.rechnen, View: FormulaBook, titelImInhalt: true };

// tun statt View: Der Punkt öffnet keine Seite, sondern startet etwas.
// Bereiche des Profils. Jeder Bereich ist eine kurze Liste, jeder Punkt darin eine eigene Seite,
// damit man nicht lang scrollen muss. Adressen: #einstellungen, #einstellungen/lernplan …
// titelImInhalt: Die Karte bringt ihre Überschrift selbst mit.
const BEREICHE = [
  {
    id: 'einstellungen',
    titel: 'Meine Einstellungen',
    icon: Settings,
    farbe: '#8e8e93',
    kinder: [
      { id: 'beruf', titel: 'Beruf', icon: Briefcase, farbe: '#a77de8', wenn: (ctx) => waehlbareBerufe(ctx.store).length > 1, info: () => BERUF.name, View: EinstellungBeruf },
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
      {
        id: 'mitteilungen',
        titel: 'Mitteilungen',
        icon: Bell,
        farbe: '#e5484d',
        wenn: server,
        info: (ctx) => {
          const aus = ((ctx.data.settings.mitteilungen || {}).aus || []).length;
          return aus ? `${aus} ausgeschaltet` : 'Erinnerungen ans Lernen';
        },
        View: EinstellungenMitteilungen,
      },
      { id: 'lernmodell', titel: 'Lernmodell', icon: Gauge, farbe: '#3fa7d6', View: EinstellungenLernmodell },
      {
        id: 'sprachmodell',
        titel: 'Antworten lokal prüfen',
        icon: Cpu,
        farbe: '#59a14f',
        info: (ctx) => (ctx.data.settings.lokaleKi ? 'Sprachmodell an' : 'Sprachmodell aus'),
        View: EinstellungenSprachmodell,
      },
      { ...AUSWAHL, wenn: (ctx) => server(ctx) && ctx.allItems.length > 0 },
      { ...FORMELN, wenn: (ctx) => server(ctx) && BERUF.rechnen },
      { id: 'rundfuehrung', titel: 'Rundführung', icon: Compass, farbe: '#3fa7d6', info: () => 'Die App noch mal zeigen lassen', tun: (ctx) => ctx.zeigeRundfuehrung() },
      { id: 'version', titel: 'App-Version', icon: Info, farbe: '#8e8e93', info: () => APP_VERSION, View: VersionCard, titelImInhalt: true },
    ],
  },
  {
    id: 'material',
    titel: 'Material und Import',
    wenn: (ctx) => !server(ctx),
    icon: FolderUp,
    farbe: '#59a14f',
    kinder: [
      { id: 'import', titel: 'Aufgaben-Datei importieren', icon: FileJson, farbe: '#ff6a2b', View: ImportCard, titelImInhalt: true },
      AUSWAHL,
      LERNZETTEL,
      { id: 'moodle', titel: 'Moodle und Arbeitsblätter', icon: School, farbe: '#f2b632', View: MoodleBlaetter, titelImInhalt: true },
      FORMELN,
    ],
  },
  {
    id: 'konto',
    titel: 'Konto',
    icon: UserRound,
    farbe: '#3fa7d6',
    wenn: (ctx) => server(ctx) || ctx.store.mode === 'local',
    info: (ctx) => (server(ctx) ? ctx.store.konto.name + (istAdmin(ctx.store) ? ` · ${rolleText(ctx.store.konto)}` : '') : 'Nicht angemeldet, Stand nur auf diesem Gerät'),
    Kopf: ({ ctx }) => (server(ctx) ? <KontoKopf store={ctx.store} /> : <MitServerVerbinden ctx={ctx} />),
    kinder: [
      { id: 'passwort', titel: 'Passwort ändern', icon: KeyRound, farbe: '#8e8e93', wenn: server, View: KontoPasswort, titelImInhalt: true },
      { id: 'mitnehmen', titel: 'Lernstand mitnehmen', icon: ArrowRightLeft, farbe: '#59a14f', info: () => 'Auf einen anderen Server', wenn: server, View: KontoMitnehmen, titelImInhalt: true },
      { id: 'meldungen', titel: 'Meine Meldungen', icon: Flag, farbe: '#e5484d', wenn: server, View: KontoMeldungen, titelImInhalt: true },
      { id: 'katalog', titel: 'Alle Aufgaben', icon: ListChecks, farbe: '#ff6a2b', wenn: (ctx) => server(ctx) && !istAdmin(ctx.store), View: AufgabenAnsehen, titelImInhalt: true },
      { id: 'blatt', titel: 'Arbeitsblatt einlesen', icon: School, farbe: '#f2b632', wenn: server, View: MoodleBlaetter, titelImInhalt: true },
    ],
  },
  {
    id: 'verwaltung',
    titel: 'Server-Einstellungen',
    icon: ShieldCheck,
    farbe: '#e5484d',
    wenn: (ctx) => server(ctx) && istAdmin(ctx.store),
    zahl: (ctx) => ctx.store.offen,
    hinweis: () => 'Gilt für alle Konten.',
    kinder: [
      { id: 'nutzung', gruppe: 'Super-Admin', titel: 'Nutzung der App', icon: BarChart3, farbe: '#3fa7d6', wenn: (ctx) => istSuper(ctx.store), info: () => 'Lernzeit, Aufgaben, Erfolg, ohne Namen', View: Nutzung, titelImInhalt: true },
      { id: 'nutzer', gruppe: 'Super-Admin', titel: 'Alle Nutzer', icon: Users, farbe: '#59a14f', wenn: (ctx) => istSuper(ctx.store), info: () => 'Statistik und Geräte je Konto', View: Nutzer, titelImInhalt: true },
      {
        id: 'meldungen',
        gruppe: 'Inhaltsverwaltung',
        titel: 'Meldungen und Freigaben',
        icon: Inbox,
        farbe: '#e5484d',
        zahl: (ctx) => ctx.store.offen,
        View: VerwaltungMeldungen,
        titelImInhalt: true,
      },
      { id: 'aufgaben', gruppe: 'Inhaltsverwaltung', titel: 'Aufgaben', icon: ListChecks, farbe: '#ff6a2b', View: VerwaltungAufgaben, titelImInhalt: true },
      { id: 'grafiken', gruppe: 'Inhaltsverwaltung', titel: 'Grafiken', icon: Image, farbe: '#a77de8', View: VerwaltungGrafiken, titelImInhalt: true },
      { id: 'lexikon', gruppe: 'Inhaltsverwaltung', titel: 'Lexikon', icon: BookMarked, farbe: '#59a14f', View: VerwaltungLexikon, titelImInhalt: true },
      { id: 'import', gruppe: 'Inhaltsverwaltung', titel: 'Aufgaben-Datei hochladen', icon: FileJson, farbe: '#3fa7d6', View: VerwaltungImport, titelImInhalt: true },
      { ...LERNZETTEL, gruppe: 'Inhaltsverwaltung' },
      { id: 'verlauf', gruppe: 'Inhaltsverwaltung', titel: 'Verlauf', icon: History, farbe: '#8e8e93', View: VerwaltungVerlauf, titelImInhalt: true },
      { id: 'moodle', gruppe: 'Inhaltsverwaltung', titel: 'Moodle-Katalog', icon: Link, farbe: '#f2b632', View: VerwaltungMoodle, titelImInhalt: true },
      { id: 'grundbestand', gruppe: 'Inhaltsverwaltung', titel: 'Grundbestand', icon: Database, farbe: '#8e8e93', View: VerwaltungGrundbestand, titelImInhalt: true },
      { id: 'konten', gruppe: 'Benutzer', titel: 'Benutzer verwalten', icon: Users, farbe: '#3fa7d6', View: VerwaltungKonten, titelImInhalt: true },
      { id: 'berufe', gruppe: 'Server', titel: 'Berufe', icon: Briefcase, farbe: '#ff6a2b', wenn: (ctx) => !!ctx.store.berufe, info: () => 'Welche Berufe alle wählen können', View: VerwaltungBerufe, titelImInhalt: true },
      { id: 'webapp', gruppe: 'Server', titel: 'Web-App auf dem Server', icon: Globe, farbe: '#a77de8', View: VerwaltungWebApp, titelImInhalt: true },
      { id: 'umzug', gruppe: 'Server', titel: 'Daten übertragen', icon: ArrowRightLeft, farbe: '#ff6a2b', wenn: (ctx) => darfSichern(ctx.store), View: VerwaltungUmzug, titelImInhalt: true },
    ],
  },
];

const sichtbar = (ctx, e) => !e.wenn || e.wenn(ctx);

// Was im Profil wartet (roter Punkt am Bild oben links): dieselben Zahlen, die dort an den Bereichen stehen
export const profilNeu = (ctx) => BEREICHE.reduce((n, b) => n + (b.zahl && sichtbar(ctx, b) ? b.zahl(ctx) || 0 : 0), 0);

// Unterseiten des Profils, jede mit eigener Adresse (#statistik, #einstellungen/lernplan …)
export const PROFIL_SEITEN = ['profil', 'antje', 'statistik', 'sammelheft', 'markiert', ...BEREICHE.flatMap((b) => [b.id, ...b.kinder.filter((k) => !k.tun).map((k) => `${b.id}/${k.id}`)])];

// Umschalter oben auf den Einstellungsseiten am PC
const KURZ = { einstellungen: 'Einstellungen', material: 'Material', verwaltung: 'Server' };
export const einstellBereiche = (ctx) => BEREICHE.filter((b) => sichtbar(ctx, b)).map((b) => ({ id: b.id, label: KURZ[b.id] || b.titel }));

// Eine Zeile in einer Liste: Symbol, Titel, Kurzinfo, Pfeil
function Liste({ ctx, zeilen, aktiv }) {
  return (
    <ul className="ios-liste">
      {zeilen.map((z) => {
        const info = z.info ? z.info(ctx) : '';
        const zahl = z.zahl ? z.zahl(ctx) : 0;
        return (
          <li key={z.ziel}>
            <button className={z.ziel === aktiv ? 'on' : undefined} aria-current={z.ziel === aktiv ? 'page' : undefined} onClick={() => (z.tun ? z.tun(ctx) : ctx.go(z.ziel))}>
              <span className="ios-icon" style={z.farbe ? { background: z.farbe } : undefined}>
                <z.icon size={18} />
              </span>
              <span className="grow">
                <b>{z.titel}</b>
                {info && <small className="muted">{info}</small>}
              </span>
              {zahl > 0 && <span className="zahl-marke" aria-label={`${zahl} offen`}>{zahl}</span>}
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
  if (bid === 'person')
    return (
      <div className="stack-v unterseite">
        <button className="link back" onClick={() => (history.length > 1 ? history.back() : ctx.go('profil'))}>
          <ChevronLeft size={18} /> Zurück
        </button>
        {server(ctx) ? <FreundProfil id={kid} breit={ctx.breit} /> : <p className="muted">Nur mit Server-Konto.</p>}
      </div>
    );
  const b = BEREICHE.find((x) => x.id === bid);
  if (b) {
    const k = kid && b.kinder.find((x) => x.id === kid);
    if (!sichtbar(ctx, b) || (k && !sichtbar(ctx, k)))
      return (
        <div className="stack-v unterseite">
          {!ctx.leiste && <Zurueck ctx={ctx} ziel="profil" titel="Profil" />}
          <p className="muted">{ctx.store.mode === 'server' ? 'Nur für Admins.' : 'Nur mit Server-Konto.'}</p>
        </div>
      );
    const zeilen = b.kinder.filter((x) => sichtbar(ctx, x)).map((x) => ({ ...x, ziel: `${b.id}/${x.id}` }));
    const listen = (aktiv) =>
      [...new Set(zeilen.map((z) => z.gruppe || ''))].map((g) => (
        <React.Fragment key={g}>
          {g && <h2 className="liste-gruppe">{g}</h2>}
          <Liste ctx={ctx} zeilen={zeilen.filter((z) => (z.gruppe || '') === g)} aktiv={aktiv} />
        </React.Fragment>
      ));
    // Am PC stehen Liste und Seite nebeneinander. Ohne Auswahl der Kopf des Bereichs, sonst die erste Seite.
    if (ctx.breit) {
      const da = k || (b.Kopf ? null : zeilen.find((x) => x.View));
      return (
        <div className="einst-raster">
          <div className="stack-v einst-liste">
            <h1 className="page">{b.titel}</h1>
            {b.hinweis && <p className="muted">{b.hinweis(ctx)}</p>}
            {listen(da ? `${b.id}/${da.id}` : '')}
          </div>
          <div className="stack-v einst-inhalt">
            {da ? (
              <>
                {!da.titelImInhalt && <h2 className="einst-titel">{da.titel}</h2>}
                <da.View ctx={ctx} />
              </>
            ) : (
              <b.Kopf ctx={ctx} />
            )}
          </div>
        </div>
      );
    }
    if (k)
      return (
        <div className="stack-v unterseite">
          <Zurueck ctx={ctx} ziel={b.id} titel={b.titel} />
          {!k.titelImInhalt && <h1 className="page">{k.titel}</h1>}
          <k.View ctx={ctx} />
        </div>
      );
    return (
      <div className="stack-v unterseite">
        {!ctx.leiste && <Zurueck ctx={ctx} ziel="profil" titel="Profil" />}
        <h1 className="page">{b.titel}</h1>
        {b.Kopf && <b.Kopf ctx={ctx} />}
        {b.hinweis && <p className="muted">{b.hinweis(ctx)}</p>}
        {listen()}
      </div>
    );
  }
  return (
    <div className="stack-v unterseite">
      {!(ctx.leiste && seite === 'statistik') && <Zurueck ctx={ctx} ziel="profil" titel="Profil" />}
      {seite === 'antje' && (
        <>
          <h1 className="page">Deine Antje</h1>
          <AntjeDesigner ctx={ctx} />
        </>
      )}
      {seite === 'statistik' && (
        <>
          <h1 className="page">Statistik</h1>
          <Statistik ctx={ctx} />
        </>
      )}
      {seite === 'sammelheft' && (
        <>
          <h1 className="page">Sammelheft</h1>
          <Sammelheft ctx={ctx} />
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
  const tag = xpHeute(g);
  const markiert = ctx.items.filter((it) => (data.state[it.stateId || it.id] || {}).markiert).length;
  const lernen = [
    { ziel: 'statistik', icon: BarChart3, farbe: '#ff6a2b', titel: 'Statistik' },
    data.settings.antje ? { ziel: 'sammelheft', icon: Gift, farbe: '#f2b632', titel: 'Sammelheft', info: () => `${karten().filter((k) => (data.settings.sammlung || {})[`karte:${k.id}`]).length}/${karten().length}` } : null,
    markiert ? { ziel: 'markiert', icon: Bookmark, farbe: '#3fa7d6', titel: 'Markierte Aufgaben', info: () => `${markiert} gemerkt` } : null,
  ].filter(Boolean);
  const bereiche = BEREICHE.filter((x) => sichtbar(ctx, x)).map((x) => ({ ...x, ziel: x.id }));

  const oben = (
    <>
      <div className="profil-kopf">
        <button className="profilbild-knopf" aria-label="Deine Antje gestalten" onClick={() => ctx.go('antje')}>
          <ProfilBild avatar={data.settings.avatar} groesse={96} />
          <span className="stift">
            <Pencil size={14} />
          </span>
        </button>
        <div>
          <h1 className="page">{store.konto ? store.konto.name : 'Dein Profil'}</h1>
          <p className="muted">
            Level {l.level} · noch {l.rest} XP
          </p>
          {koSiege(data.settings) > 0 && (
            <span className="chip abzeichen" title="Gewonnene K.-o.-Runden">
              🏆 K.-o.-Sieg{koSiege(data.settings) > 1 ? ` × ${koSiege(data.settings)}` : ''}
            </span>
          )}
        </div>
      </div>
      <div className="profil-kacheln">
        <div className={'kachel' + (serie ? ' heiss' : '')}>
          <span className="kachel-icon flamme">🔥</span>
          <b>{serie}</b>
          <small>{serie === 1 ? 'Tag' : 'Tage'}</small>
        </div>
        <div className="kachel">
          <Ring wert={tag.anteil} groesse={34} dicke={5} farbe={tag.farbe} label={tag.label} />
          <b>{tag.xp}</b>
          <small>{tag.einheit} heute</small>
        </div>
        <div className="kachel">
          <span className="kachel-icon">⭐</span>
          <b>{g.xp.toLocaleString('de-DE')}</b>
          <small>XP gesamt</small>
        </div>
      </div>
      {data.settings.antje && <PowerUps ctx={ctx} />}
    </>
  );
  const woche = (
    <Card className="woche-karte">
      <WochenStreifen ctx={ctx} />
      <h2>Lerntage</h2>
      <Kalender days={data.days} wochen={ctx.breit ? 20 : 10} />
    </Card>
  );
  // Statistik und Einstellungen stehen am PC in der Seitenleiste
  const listen = (
    <>
      <Liste ctx={ctx} zeilen={ctx.leiste ? lernen.filter((z) => z.ziel !== 'statistik') : lernen} />
      {!ctx.leiste && <Liste ctx={ctx} zeilen={bereiche} />}
      {store.mode === 'local' && (
        <Card className="warn">
          <AlertTriangle size={18} /> Dein Stand liegt nur in diesem Browser. Unter Konto kannst du dich mit dem Server verbinden.
        </Card>
      )}
    </>
  );
  if (ctx.breit)
    return (
      <div className="spalten gleich profil">
        <div className="stack-v">
          {oben}
          {listen}
        </div>
        <div className="stack-v">{woche}</div>
      </div>
    );
  return (
    <div className="stack-v profil">
      {oben}
      {woche}
      {listen}
    </div>
  );
}

// Vorrat als Icons mit Anzahl. Doppelte Punkte schaltet man durch Antippen ein und aus, der Rest wirkt von selbst.
function PowerUps({ ctx }) {
  const { settings } = ctx.data;
  return (
    <div className="powerups">
      {Object.entries(VORRAT).map(([art, v]) => {
        const n = vorratVon(settings, art);
        const an = art === 'doppel' && !!settings.doppelAktiv;
        const innen = (
          <>
            <span aria-hidden="true">{v.symbol}</span>
            <b>{n}</b>
          </>
        );
        const klasse = 'powerup' + (an ? ' an' : n ? '' : ' leer');
        return art === 'doppel' ? (
          <button key={art} className={klasse} aria-pressed={an} aria-label={`${v.titel}: ${n}`} title={v.titel} disabled={!n && !an} onClick={() => ctx.store.putSettings(doppelSchalten(ctx.store.data.settings) || {})}>
            {innen}
          </button>
        ) : (
          <div key={art} className={klasse} role="img" aria-label={`${v.titel}: ${n}`} title={v.titel}>
            {innen}
          </div>
        );
      })}
    </div>
  );
}

function MarkiertSeite({ ctx }) {
  const n = ctx.items.filter((it) => (ctx.data.state[it.stateId || it.id] || {}).markiert).length;
  if (!n) return <p className="muted">Noch nichts markiert. Tippe beim Lernen auf das Lesezeichen.</p>;
  return <Markiert ctx={ctx} />;
}

// Kurzfassung für die Startseite: Serie, XP heute, Level und die Woche. Tippen öffnet das Profil.
export function SerieKarte({ ctx }) {
  const { data } = ctx;
  const g = spielstand(data.settings, data.days);
  const l = level(g.xp);
  const serie = aktuelleSerie(g);
  const tag = xpHeute(g);
  return (
    <button className="serie-karte" onClick={() => ctx.go('profil')} aria-label="Serie und Punkte, zum Profil">
      <span className="serie-werte">
        <span className={'serie-wert' + (serie ? ' heiss' : '')}>
          <span className="flamme">🔥</span>
          <b>{serie}</b>
          <small>{serie === 1 ? 'Tag' : 'Tage'}</small>
        </span>
        <span className="serie-wert">
          <Ring wert={tag.anteil} groesse={26} dicke={4} farbe={tag.farbe} label={tag.label} />
          <b>{tag.xp}</b>
          <small>{tag.einheit}</small>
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
