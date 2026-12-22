// Meilenstein-Truhen im Lernpfad: öffnen, Belohnung merken, alle Truhen auflisten.
// Gespeichert in settings.truhen[<Knoten-Id>] = { am, inhalt }. Eigener Schlüssel, damit beim Umzug
// zwischen Servern Truhe für Truhe zusammengeführt wird (einstellungen-mischen.js und Planer-Server).
// Belohnungen ändern nur den Spielstand. Lernstand (FSRS) und Lernmodell bleiben unberührt.
import { spielstand } from './gamification.js';
import { localDay } from './srs.js';

export const TRUHE_XP = 50;

// Inhalt einer Truhe: Liste von Belohnungen { art, … }. Neue Arten kommen hier und in belohnungText dazu.
export const truhenInhalt = () => [{ art: 'xp', menge: TRUHE_XP }];

export function belohnungText(b) {
  if (b.art === 'xp') return { symbol: '⭐', titel: `+${b.menge} XP`, text: 'Bonus für dein Level' };
  return { symbol: '🎁', titel: b.titel || 'Belohnung', text: b.text || '' }; // von einer neueren App-Version
}

// Was in einer geöffneten Truhe war, sonst null. Früher geöffnete Truhen haben keinen Eintrag, darin waren 50 XP.
export function geoeffnet(settings = {}, id) {
  const eintrag = (settings.truhen || {})[id];
  if (eintrag) return eintrag;
  const am = ((settings.gamification || {}).pathProgress || {})[id];
  return am ? { am: typeof am === 'string' ? am : '', inhalt: truhenInhalt() } : null;
}

// Truhe öffnen. Gibt die Änderung an den Einstellungen und den Eintrag zurück,
// oder null, wenn sie noch zu ist oder schon geöffnet wurde (keine doppelte Belohnung).
export function truheOeffnen(k, settings = {}, days = {}, heute = new Date()) {
  if (k.art !== 'truhe' || k.zustand !== 'offen' || geoeffnet(settings, k.id)) return null;
  const am = localDay(heute);
  const eintrag = { am, inhalt: truhenInhalt() };
  const g = spielstand(settings, days, heute);
  const xp = eintrag.inhalt.reduce((s, b) => s + (b.art === 'xp' ? b.menge : 0), 0);
  return {
    eintrag,
    patch: {
      gamification: { ...g, xp: g.xp + xp, pathProgress: { ...g.pathProgress, [k.id]: am } },
      truhen: { ...(settings.truhen || {}), [k.id]: eintrag },
    },
  };
}

// Alle Truhen des Pfads für die Sammlung: je Lernfeld Zustand, Fortschritt und Inhalt
export function alleTruhen(abschnitte, settings) {
  return abschnitte.map((a) => {
    const i = a.knoten.findIndex((k) => k.art === 'truhe');
    const k = a.knoten[i];
    const davor = a.knoten.slice(0, i);
    return { k, lf: a.lf, label: a.label, titel: a.titel, eintrag: geoeffnet(settings, k.id), geschafft: davor.filter((x) => x.fertig).length, gesamt: davor.length };
  });
}
