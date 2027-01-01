// Rundführung für neue Nutzer: eine fürs Handy, eine für den PC. Hier stehen die Schritte und wann sie startet,
// die Anzeige ist views/Rundfuehrung.jsx.
//
// settings.rundfuehrung = { handy?: Zeitpunkt, pc?: Zeitpunkt }. Das Objekt entsteht erst mit der ersten
// Einrichtung (Einstieg). Wer die App schon vorher benutzt hat, hat keins und wird nicht unterbrochen.
// Neue Nutzer sehen am Handy und am PC je einmal die passende Rundführung.

// Welche Rundführung passt zu diesem Gerät? PC-App immer 'pc', Android-App immer 'handy',
// im Browser entscheiden Fensterbreite und Maus.
export function variante(w = typeof window !== 'undefined' ? window : {}) {
  if (w.ppDesktop) return w.ppDesktop.android ? 'handy' : 'pc';
  const mm = (q) => !!(w.matchMedia && w.matchMedia(q).matches);
  return mm('(min-width: 900px)') && !mm('(pointer: coarse)') ? 'pc' : 'handy';
}

// Beim Abschluss der Einrichtung in die Einstellungen legen: nur beim ersten Mal
export const vormerken = (settings = {}) => (settings.modell && settings.modell.einstieg ? {} : { rundfuehrung: settings.rundfuehrung || {} });

export const offen = (settings = {}, v) => !!settings.rundfuehrung && !settings.rundfuehrung[v];

export const erledigt = (settings = {}, v, zeit = new Date().toISOString()) => ({ rundfuehrung: { ...(settings.rundfuehrung || {}), [v]: zeit } });

// Schritte. tab: Seite, die dazu offen ist. ziel: hervorgehobenes Element, bei mehreren das erste sichtbare (ohne ziel steht die Karte in der Mitte).
// art: 'frage' (Einführungen an oder aus), 'mitteilungen', 'home' (iPhone: App auf den Home-Bildschirm,
// nur wenn man die Rundführung selbst startet: beim ersten Mal steht das schon am Ende der Einrichtung, views/Installieren.jsx).
const START = { id: 'start', tab: 'heute', pose: 'begruessung', titel: 'Kurze Rundführung?', text: 'Dauert keine Minute und zeigt dir, wo was ist.' };
const RUNDE = { id: 'runde', tab: 'heute', ziel: '[data-rundgang="tagesrunde"]', titel: 'Tagesrunde', text: 'Hier fängst du jeden Tag an. Die App mischt Wiederholungen und Neues passend für dich.' };
const PFAD = { id: 'pfad', tab: 'heute', ziel: '.pfad-abschnitt', titel: 'Lernpfad', text: 'Lernfeld für Lernfeld bis zur Prüfung. Den nächsten Kreis zeigt dir Antje.' };
const ENDLOS = { id: 'endlos', tab: 'heute', ziel: '[data-rundgang="endlos"]', titel: 'Einfach lernen', text: 'Aufgaben ohne Ende. Du hörst auf, wann du willst.' };
const SERIE = { id: 'serie', tab: 'heute', ziel: '.serie-karte, [data-rundgang="serie"]', titel: 'Serie und Punkte', text: 'Ab 50 XP am Tag oder mit fertiger Tagesrunde wächst deine Serie. Für jede Aufgabe gibt es Punkte.' };
const LERNEN = { id: 'lernen', tab: 'themen', ziel: '.segmente', titel: 'Lernen', text: 'Nachlesen nach Thema oder Lernfeld, dazu das Lexikon und Rechenwege Schritt für Schritt.' };
const UEBEN = { id: 'ueben', tab: 'ueben', ziel: '.form-kompakt', titel: 'Üben', text: 'Such dir Lernfeld, Aufgabentyp und Anzahl aus. Oder übe nur deine Schwächen.' };
const FRAGE = { id: 'frage', tab: 'heute', art: 'frage', pose: 'einstieg', titel: 'Erst eine kurze Einführung?', text: 'Antje erklärt ein neues Thema kurz, bevor die ersten Aufgaben dazu kommen.', textOhneAntje: 'Ein neues Thema wird kurz erklärt, bevor die ersten Aufgaben dazu kommen.' };
const ENDE = { id: 'ende', tab: 'heute', ziel: '.kopf-profil, .sl-profil', titel: 'Profil', text: 'Tipp auf dein Bild: Statistik und Einstellungen. Die Rundführung findest du dort auch wieder.' };

// lage: { antje, server, mitteilungen: Zustand aus mitteilungen.js oder '', gefragt: Frage schon beantwortet, manuell }
export function schritte(v, lage = {}) {
  const { antje, server, mitteilungen, gefragt, manuell } = lage;
  const frage = !gefragt || manuell ? FRAGE : null;
  const kern = antje ? PFAD : ENDLOS;
  const liste =
    v === 'pc'
      ? [
          START,
          { id: 'leiste', tab: 'heute', ziel: '.seitenleiste, .tabs', titel: 'Alle Bereiche', text: 'Links wechselst du den Bereich. Unter Klausur steht, was in der Prüfung drankommt.' },
          RUNDE,
          kern,
          SERIE,
          LERNEN,
          { id: 'blatt', tab: 'themen', ziel: '#blatt-stichwort', titel: 'Arbeitsblätter', text: 'Stell dir ein Blatt zu einem Stichwort zusammen, zum Ausdrucken oder Ausfüllen.' },
          UEBEN,
          { id: 'tasten', tab: 'ueben', tasten: true, titel: 'Schneller mit der Tastatur', text: 'Diese Tasten gehen in jeder Runde:' },
          frage,
          server && { id: 'handy', tab: 'heute', pose: 'streak', titel: 'Auch am Handy', text: 'Melde dich dort mit demselben Konto an. Dein Lernstand ist auf allen Geräten gleich.' },
          ENDE,
        ]
      : [
          START,
          RUNDE,
          kern,
          SERIE,
          LERNEN,
          UEBEN,
          frage,
          mitteilungen === 'ok' && { id: 'mitteilungen', tab: 'heute', art: 'mitteilungen', pose: 'pause', titel: 'Ans Lernen erinnern?', text: 'Höchstens zwei Mitteilungen am Tag, nie zwischen 22 und 7 Uhr.' },
          mitteilungen === 'ios-home' && manuell && { id: 'home', tab: 'heute', art: 'home', titel: 'Als App auf den Home-Bildschirm', text: 'Dann startet sie im Vollbild und kann dich ans Lernen erinnern.' },
          ENDE,
        ];
  return liste.filter(Boolean);
}

export const TASTEN = [
  ['1 bis 4', 'Antwort wählen'],
  ['Leertaste', 'Karte umdrehen'],
  ['Enter', 'Weiter nach der Lösung'],
  ['T, W', 'Tipp oder „Weiß ich nicht“'],
  ['G, M', 'Nur geraten oder markieren'],
];

// Wo steht die Karte? r: hervorgehobenes Rechteck, k: Kartengröße, f: Fenster. Unter, über oder neben dem Ziel,
// sonst unten am Rand (Ziel höher als der Platz).
export function kartenPlatz(r, k, f, rand = 12, abstand = 14) {
  const x = (wert) => Math.max(rand, Math.min(wert, f.w - k.w - rand));
  const y = (wert) => Math.max(rand + (f.oben || 0), Math.min(wert, f.h - k.h - rand - (f.unten || 0)));
  if (!r) return { left: x((f.w - k.w) / 2), top: y((f.h - k.h) / 2) };
  const mitte = x(r.left + r.width / 2 - k.w / 2);
  const unter = r.top + r.height + abstand;
  if (unter + k.h + rand + (f.unten || 0) <= f.h) return { left: mitte, top: unter };
  const ueber = r.top - abstand - k.h;
  if (ueber >= rand + (f.oben || 0)) return { left: mitte, top: ueber };
  const rechts = r.left + r.width + abstand;
  if (rechts + k.w + rand <= f.w) return { left: rechts, top: y(r.top + Math.min(r.height, f.h) / 2 - k.h / 2) };
  return { left: mitte, top: y(f.h) };
}
