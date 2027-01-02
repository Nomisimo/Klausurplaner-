// Auskunft über die eigenen Daten: macht aus der Antwort von GET /api/lernen/ich/daten lesbare Abschnitte.
// Die vollständigen Daten gibt es daneben als Datei (JSON).
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const liste = (x) => (Array.isArray(x) ? x : []);
const anzahl = (x) => Object.keys(obj(x)).length;
const ROLLEN = { admin: 'Admin', lernen: 'Lernen' };
const SPIELE = { blitzduell: 'Blitzduell', rennen: 'Letzter im Rennen', stimmt: 'Stimmt das?', leiter: 'Karriereleiter', fachwort: 'Fachwort raten', brett: 'Der Weg zur Show', ko: 'K.-o.-Duell', waben: 'Wortwabe' };
const STATUS = { offen: 'offen', frei: 'freigegeben', abgelehnt: 'abgelehnt', erledigt: 'erledigt' };

export const zeit = (t, mitUhr = true) => {
  const d = new Date(t || NaN);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', ...(mitUhr ? { hour: '2-digit', minute: '2-digit' } : {}) });
};
const janein = (x) => (x ? 'ja' : 'nein');
const mitZahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

// → [{ id, titel, zeilen: [[Name, Wert]] }], leere Werte fallen weg
export function abschnitte(daten) {
  const d = obj(daten), k = obj(d.konto), l = obj(d.lernstand), e = obj(l.einstellungen), f = obj(d.freunde);
  const tage = Object.values(obj(l.days));
  const fe = obj(f.einstellungen), bilanz = obj(f.bilanz), g = obj(e.gamification);
  const roh = [
    {
      id: 'konto',
      titel: 'Konto',
      zeilen: [
        ['Name', k.name],
        ['Rolle', k.super ? 'Super-Admin' : ROLLEN[k.rolle] || k.rolle],
        ['Angelegt', zeit(k.erstellt)],
        ['Anmeldung mit', liste(k.anmeldung).join(', ')],
        ['Kontonummer', k.id],
      ],
    },
    {
      id: 'geraete',
      titel: 'Angemeldete Geräte',
      zeilen: liste(d.anmeldungen).map((a) => [[a.name, a.app].filter(Boolean).join(', '), a.zuletzt ? `zuletzt ${zeit(a.zuletzt)}` : zeit(a.seit)]),
    },
    {
      id: 'lernen',
      titel: 'Lernen',
      zeilen: [
        ['Geübte Aufgaben', String(anzahl(l.state))],
        ['Lerntage', String(tage.length)],
        ['Antworten', String(tage.reduce((n, t) => n + (Number(obj(t).n) || 0), 0))],
        ['Eigene Karten', String(anzahl(l.cards))],
        ['Eigenes Material', String(anzahl(l.materials) + anzahl(l.lessons))],
        ['Prüfungstag', zeit(e.examDay, false)],
        ['Punkte', g.xp === undefined ? '' : String(g.xp)],
        ['Serie', g.streak === undefined ? '' : mitZahl(Number(g.streak) || 0, 'Tag', 'Tage')],
        ['Bewertete Aufgaben', String(anzahl(d.sterne))],
      ],
    },
    {
      id: 'meldungen',
      titel: 'Meldungen und Änderungen',
      zeilen: [
        ...liste(d.meldungen).map((m) => [zeit(m.zeit), [m.text || m.notiz || m.q, STATUS[m.status]].filter(Boolean).join(' · ')]),
        ['Einträge im Verlauf', liste(d.aenderungen).length ? String(liste(d.aenderungen).length) : ''],
      ],
    },
    {
      id: 'freunde',
      titel: 'Freunde',
      zeilen: [
        ...liste(f.freunde).map((x) => [x.name, x.seit ? `seit ${zeit(x.seit, false)}` : 'befreundet']),
        ...liste(f.anfragen).map((x) => [x.name, x.richtung === 'gesendet' ? 'Anfrage gesendet' : 'Anfrage bekommen']),
        ['Über den Namen zu finden', fe.suchbar === undefined ? '' : janein(fe.suchbar)],
        ['In der Bestenliste für alle', fe.global === undefined ? '' : janein(fe.global)],
      ],
    },
    {
      id: 'spiele',
      titel: 'Spiele',
      zeilen: [
        ['Gespielt', bilanz.spiele === undefined ? '' : String(bilanz.spiele)],
        ['Gewonnen', bilanz.siege === undefined ? '' : String(bilanz.siege)],
        ...liste(f.spiele).map((s) => [SPIELE[s.art] || s.art, [liste(s.mit).length ? `mit ${s.mit.join(', ')}` : '', zeit(s.erstellt, false)].filter(Boolean).join(', ')]),
        ['Tages-Challenges', liste(f.challenges).length ? String(liste(f.challenges).length) : ''],
        ['Gemerkte Spielfragen', anzahl(f.gespielteFragen) ? String(anzahl(f.gespielteFragen)) : ''],
      ],
    },
    {
      id: 'moodle',
      titel: 'Moodle',
      zeilen: d.moodle ? [['Adresse', d.moodle.url], ['Name dort', d.moodle.name], ['Verbunden seit', zeit(d.moodle.seit)]] : [],
    },
    { id: 'mitteilungen', titel: 'Mitteilungen', zeilen: liste(d.mitteilungen).map((m) => [m.name, zeit(m.zuletzt)]) },
  ];
  return roh.map((a) => ({ ...a, zeilen: a.zeilen.filter(([, w]) => w) })).filter((a) => a.zeilen.length);
}
