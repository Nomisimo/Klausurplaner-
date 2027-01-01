// Moodle-Katalog: alle Dokumente (Arbeitsblätter, Infos, Videos …), nach Kurs, Bereich, Art und Inhalt auffindbar.
// Er entsteht aus dem Verzeichnis im Server-Inhalt „moodle“ (kurse, dokumente, siehe scripts/moodle-index.mjs)
// und aus den Links in den Quellen der Aufgaben. Ohne Verzeichnis bleiben die Dokumente aus den Quellen.
import { leseQuellen } from './quellen.js';
import { BERUF } from './data/curriculum.js';
import { fachVon } from './data/faecher.js';

const IST_MOODLE = /^https?:\/\/lms\.lernen\.hamburg\//i;
export const istMoodle = (url) => IST_MOODLE.test(String(url || ''));
// Bis App 0.8.7 schnitt der Import Quellen nach 300 Zeichen ab, der letzte Link ist dann kaputt.
const ABGESCHNITTEN = 300;

const dateiname = (url) => {
  try {
    return decodeURIComponent(new URL(url).pathname.split('/').pop()).replace(/\.\w{2,5}$/, '');
  } catch (e) {
    return '';
  }
};

// „Moodle VT4a LS02, Elektrotechnik: AB 4“ → { kurs: 'LS02', bereich: 'Elektrotechnik', titel: 'AB 4' }
// „Moodle VT4a Wirtschaft und Gesellschaft, LS 7 Kaufvertrag: 02a“ → Kurs „Wirtschaft und Gesellschaft“
export function zerlegeTitel(t, url = '') {
  const m = String(t || '').match(/^(?:[^:]{1,250}:\s*)?Moodle(?:\s+VT\w*)?(?:\s+([^:]+))?\s*:\s*(.*)$/s);
  // „Moodle LS01, Elektrotechnik“ nennt nur die Stelle im Kurs
  const nur = !m && String(t || '').match(/^Moodle(?:\s+VT\w*)?\s+(LS\s?\d+),?\s*(.*)$/);
  if (nur) return { kurs: kursName(nur[1]), bereich: nur[2], titel: nur[2] || kursName(nur[1]) };
  const titel = (m ? m[2] : t || '').trim() || dateiname(url) || 'Dokument';
  const [kurs = '', ...bereich] = ((m && m[1]) || '').split(',').map((x) => x.trim());
  return { kurs: kursName(kurs), bereich: bereich.join(', '), titel };
}

const KURZ = { WuG: 'Wirtschaft und Gesellschaft', SuK: 'Sprache und Kommunikation' };
export const kursKurz = (k) => Object.keys(KURZ).find((x) => KURZ[x] === k) || k;
export function kursName(k) {
  const s = String(k || '').trim();
  const ls = s.match(/^LS\s*0*(\d+)$/i);
  return ls ? 'LS' + ls[1].padStart(2, '0') : KURZ[s] || s;
}

// Was für ein Dokument ist es? Videos und Links stehen im Verzeichnis, der Rest ergibt sich aus dem Titel.
export const ARTEN = [
  { id: 'blatt', name: 'Arbeitsblätter', eins: 'Arbeitsblatt' },
  { id: 'loesung', name: 'Lösungen', eins: 'Lösung' },
  { id: 'info', name: 'Infos', eins: 'Info' },
  { id: 'video', name: 'Videos', eins: 'Video' },
  { id: 'link', name: 'Links', eins: 'Link' },
];
export function artVon(titel) {
  const t = String(titel || '').normalize('NFC').replace(/[_\-–.]+/g, ' ');
  if (/lösung|loesung|löser|\blsg\b|\bsol\b/i.test(t) && !/ohne lösung/i.test(t)) return 'loesung';
  if (/\binfo(blatt|text)?\b/i.test(t) && !/arbeitsbl|arbeitsauftr|aufgabe/i.test(t)) return 'info';
  if (/arbeitsbl|arbeitsauftr|aufgabe|aufträge|\bauftrag|übung|\bAB ?\d*\w?\b|\bAA ?\d*\b|\bUE\b|lernjob|lernsituation|fragen|fragebogen|quiz|\btest\b|klausur|eingabe/i.test(t)) return 'blatt';
  return 'info';
}

const BEREICH_FACH = [
  ['netzwerk', /netzwerk|ethernet|dante|v-?lan|osi-|dhcp|latenz|zahlensystem|kollision/i],
  ['elektro', /elektro|schutzma|leistungen in we|motorsteuer/i],
  ['licht', /beleucht|licht|vectorworks|^tutorial/i],
  ['ton', /beschall|tontechnik|mikrofon|funktechnik/i],
  ['medien', /medien|bildw|projektionst/i],
  ['montage', /montage/i],
  ['planorg', /plan.?org|planung|projektmanagement|gefährdung|urheber|arbeitsschutz|packliste/i],
];
function fachAus({ kurs, bereich }) {
  if (BERUF.id !== 'vt') return ''; // die Kurse der anderen Berufe kennt die App noch nicht
  if (kurs === KURZ.WuG) return 'wirtschaft';
  const f = BEREICH_FACH.find(([, re]) => re.test(bereich));
  return f ? f[0] : kurs === 'LS09' ? 'netzwerk' : '';
}

// Dieselbe Datei steht mal mit, mal ohne zerlegte Umlaute im Link: beides zählt als eine Adresse.
export function urlKern(url) {
  try {
    const u = new URL(url);
    // Dasselbe Video, egal mit welcher Startzeit oder Kurzadresse
    const yt = /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') : u.hostname === 'youtu.be' ? u.pathname.slice(1) : '';
    if (yt) return 'youtube:' + yt;
    const pfad = decodeURIComponent(u.pathname).normalize('NFC');
    return u.host + pfad + (/\/pluginfile\.php\//.test(pfad) ? '' : u.search);
  } catch (e) {
    return String(url || '');
  }
}

const falte = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([aou])e/g, '$1')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bls 0*(\d)/g, 'ls$1')
    .replace(/\bls0+(\d)/g, 'ls$1')
    .trim();

// Verzeichnis einmal je Fassung aufbereiten
const fertig = new WeakMap();
export function moodleIndex(links) {
  if (!links || typeof links !== 'object') return { dokumente: [], nachUrl: new Map(), nachSeite: new Map() };
  if (!fertig.has(links)) {
    const dokumente = Array.isArray(links.dokumente) ? links.dokumente : [];
    const nachSeite = new Map();
    for (const d of dokumente) {
      if (!d.seite) continue;
      const k = urlKern(d.seite);
      nachSeite.set(k, [...(nachSeite.get(k) || []), d]);
    }
    fertig.set(links, { dokumente, nachUrl: new Map(dokumente.map((d) => [urlKern(d.url), d])), nachSeite });
  }
  return fertig.get(links);
}

const IST_DATEI = /\/pluginfile\.php\//;
const dicht = (s) => falte(s).replace(/ /g, '');
// Datei zu einer Moodle-Seite: die einzige auf dieser Seite, sonst (Ordner) die mit dem passenden Titel. Kennt das
// Verzeichnis die Seite nicht, zählt der Titel im ganzen Kurs. Passend heißt gleich geschrieben oder, bei Dateien,
// einer steckt im anderen („ASR A1.3 Sicherheitszeichen“ → „ASR-A1-3“). Bei mehreren wird nicht geraten.
function hinterSeite(ix, { url, kurs, titel }) {
  const da = ix.nachSeite.get(urlKern(url));
  if (da && da.length === 1) return da[0];
  const t = dicht(titel.replace(/,?\s*(?:Seite|S\.)\s*\d+.*$/i, ''));
  if (t.length < 6) return null;
  const wahl = (da || ix.dokumente.filter((d) => kursName(d.kurs) === kurs)).map((d) => ({ d, x: dicht(d.titel) }));
  const gleich = wahl.filter(({ x }) => x === t);
  const dateien = wahl.filter(({ d, x }) => IST_DATEI.test(d.url) && x.length >= 6);
  // Stecken mehrere Titel in der Quelle, passt der längste („Lösung nach: AA 3 Lösung“ → „AA 3 Lösung“, nicht „AA 3“)
  const drin = dateien.filter(({ x }) => t.includes(x));
  const lang = Math.max(...drin.map(({ x }) => x.length));
  const treffer = gleich.length ? gleich : drin.length ? drin.filter(({ x }) => x.length === lang) : dateien.filter(({ x }) => x.includes(t));
  return treffer.length === 1 ? treffer[0].d : null;
}

// Link zum Kurs: aus dem Verzeichnis, sonst aus den Kurs-Links der Fächer („LS02: Elektrotechnik“)
export function kursUrl(kurs, links) {
  const k = kursName(kurs);
  if (!k || !links) return '';
  const direkt = links.kurse && Object.hasOwn(links.kurse, k) && links.kurse[k];
  if (direkt && direkt.url) return direkt.url;
  for (const l of Object.values(links.faecher || {}).flat()) if (/\/course\/view\.php/.test(l.url) && (l.titel.startsWith(k + ':') || (!/^LS\d/.test(k) && l.titel.includes(k)))) return l.url;
  return '';
}

// Dokument zu einer Quelle { titel, url }: { url, titel, kurs, bereich, kursUrl }. Verlinkt die Quelle nur eine
// Moodle-Seite, das Verzeichnis kennt aber genau ein Dokument dazu, gilt dieses: Dateien öffnen sich in der App.
export function dokumentZu(q, links) {
  const z = zerlegeTitel(q.titel, q.url);
  const ix = moodleIndex(links);
  const d = ix.nachUrl.get(urlKern(q.url)) || (IST_DATEI.test(q.url) ? null : hinterSeite(ix, { ...z, url: q.url }));
  const b = d ? { ...z, ...d, kurs: kursName(d.kurs), bereich: d.bereich || z.bereich } : { ...z, url: q.url };
  return { ...b, kursUrl: kursUrl(b.kurs, links) };
}

// Wo liegt ein Dokument im Kurs? { url, genau, app }: url springt im Browser an die Stelle und hebt sie hervor,
// genau: false heißt, es geht nur zum Kurs. app ist dasselbe Ziel für die Moodle-App, die kennt nur ganze Abschnitte.
// stellen kommt vom Server (Moodle nennt Abschnitte nur Angemeldeten): { module: { id: [abschnitt, name] }, kontext: { id: modul } }
const ABSCHNITT = /\/course\/section\.php\?(?:.*&)?id=(\d+)/;
export function stelle(d, links, stellen) {
  const orte = [d.seite, d.url].map((x) => String(x || ''));
  const kurs = d.kursUrl || kursUrl(d.kurs, links);
  const direkt = orte.find((x) => istMoodle(x) && ABSCHNITT.test(x));
  if (direkt) return { url: direkt, genau: true, app: kurs ? `${kurs}&sectionid=${direkt.match(ABSCHNITT)[1]}` : direkt };
  if (!kurs) return null;
  const { module = {}, kontext = {} } = stellen || {};
  const k = (orte[1].match(/\/pluginfile\.php\/(\d+)\//) || [])[1];
  const modul = (k && kontext[k]) || orte.map((x) => istMoodle(x) && (x.match(/\/mod\/\w+\/view\.php\?(?:.*&)?id=(\d+)/) || [])[1]).find(Boolean);
  if (!modul) return { url: kurs, genau: false, app: kurs };
  const m = module[modul];
  if (!m) return { url: `${kurs}#module-${modul}`, genau: true, app: kurs };
  // Der Textteil (:~:text=) markiert den Namen farbig, ältere Browser springen nur hin
  const text = m[1] ? `:~:text=${encodeURIComponent(m[1]).replace(/-/g, '%2D')}` : '';
  return { url: `${kurs.replace(/\/course\/view\.php.*$/, '')}/course/section.php?id=${m[0]}#module-${modul}${text}`, genau: true, app: `${kurs}&sectionid=${m[0]}` };
}

// Adresse, die in der Moodle-App aufgeht: moodlemobile://<Moodle>?redirect=<Ziel>
export function appLink(url) {
  const basis = String(url).match(/^(https?:\/\/[^/]+(?:\/.*?)?)\/(?:course|mod)\//);
  return basis ? `moodlemobile://${basis[1]}?redirect=${encodeURIComponent(url)}` : url;
}

// „VT_LF08_Mikrofone_Schallwellen (1)“ → „VT LF08 Mikrofone Schallwellen“
export const schoenerTitel = (t) => String(t || '').replace(/^Arbeitsblatt-Aufgabe \([^)]*\): (Moodle )?/, '').replace(/^Lösung nach: /, '').replace(/_+/g, ' ').replace(/\s*\(\d\)\s*$/, '').replace(/\.(pdf|docx?|pptx?|xlsx?)$/i, '').replace(/\s+/g, ' ').trim();

// Wie eine Aufgabe zu ihrer Quelle steht, kurz gesagt
function kurzHerkunft(vor) {
  const v = vor.trim();
  const stelle = (v.match(/\b((?:Kapitel|Aufgabe|Frage|Piktogramm|Teil) \d+\w?(?:, (?:Aufgabe|Frage) \d+\w?)?)/) || [])[1];
  let kurz = v;
  if (/^Arbeitsblatt-Aufgabe/.test(v)) kurz = /umformuliert/.test(v) ? 'umformuliert' : 'Original';
  else if (/^Neu geschrieben/.test(v)) kurz = 'neu geschrieben';
  else if (/^Lösung/.test(v)) kurz = 'Lösung';
  return [stelle, kurz].filter(Boolean).join(', ');
}

// Quellen zum Anzeigen: [{ titel, neben, url, doc? }]. doc ist das Dokument in Moodle, wenn die Quelle dort liegt.
export function quellenListe(text, links) {
  return leseQuellen(text).map((q) => {
    const doc = ausMoodle(q, links);
    if (doc) {
      const ohne = zerlegeTitel(q.titel, q.url);
      const vor = (q.titel.match(/^([^:]{1,250}):\s*Moodle(?=[\s:])/) || q.titel.match(/^(Lösung(?:en)?(?: nach)?):/) || [])[1] || '';
      const seite = (ohne.titel.match(/\b(?:Seite|S\.)\s*\d+/) || [])[0];
      const titel = schoenerTitel(doc.titel.replace(/^Lösung(?:en)?(?: nach)?:\s*/, ''));
      return { titel, neben: [kursKurz(doc.kurs), doc.bereich.split(', ')[0], seite && !titel.includes(seite) ? seite : '', kurzHerkunft(vor)].filter(Boolean).join(' · '), url: doc.url, doc };
    }
    const lern = q.url && q.titel.match(/^(Lernvideo|Lernquelle) „(.+)“$/);
    const gelistet = q.url ? moodleIndex(links).nachUrl.get(urlKern(q.url)) : null; // Video, das auch in einem Kurs steht
    return { titel: lern ? lern[2] : q.titel, neben: [lern ? lern[1] : '', gelistet ? kursName(gelistet.kurs) : ''].filter(Boolean).join(' · '), url: q.url, ...(gelistet ? { doc: { ...gelistet, url: q.url } } : {}) };
  });
}

// Liegt eine Quelle in Moodle, ihr Dokument, sonst null. Nennt sie Moodle ohne Link, muss das Verzeichnis es kennen.
function ausMoodle(q, links) {
  if (istMoodle(q.url)) return dokumentZu(q, links);
  if (q.url || !/(^|:\s*)Moodle\s/.test(q.titel)) return null;
  const d = dokumentZu(q, links);
  return d.url ? d : null;
}

const vergleiche = (a, b) => String(a).localeCompare(String(b), 'de', { numeric: true });

// [{ url, titel, kurs, kursUrl, bereich, art, fach, stichworte, themen: [...], aufgaben: [...] }], nach Kurs, Bereich und Titel
// Organisatorisches ohne Lerninhalt: Stundenpläne, Termine, Einteilungen und Ordner, in die man nur etwas hochlädt
const ORGA = /stundenpl[aä]n|terminplan|terminübersicht|klausurtermin|gruppen(ein|auf)teilung|curriculum|^aushang|(klassen|namens|teilnehmer|anwesenheits|telefon)liste|sitzplan|vertretungsplan/i;
const istOrga = (b) => ORGA.test(b.titel) || (/\/mod\/assign\//.test(b.url) && /\babgabe|^upload\b/i.test(b.titel));

export function moodleBlaetter(items, links = null) {
  const m = new Map();
  const neu = (d) => {
    const k = urlKern(d.url);
    if (!m.has(k)) m.set(k, { ...d, faecher: new Map(), themen: new Set(), aufgaben: [] });
    return m.get(k);
  };
  for (const d of moodleIndex(links).dokumente) neu({ ...d, kurs: kursName(d.kurs), bereich: d.bereich || '', kursUrl: kursUrl(d.kurs, links) });
  for (const it of items) {
    const quellen = leseQuellen(it.quelle);
    if (String(it.quelle || '').length === ABGESCHNITTEN) quellen.pop();
    for (const q of quellen) {
      const d = ausMoodle(q, links);
      if (!d) continue;
      const b = neu(d);
      if (b.aufgaben.includes(it)) continue;
      b.aufgaben.push(it);
      const f = fachVon(it.lf, it.topic);
      b.faecher.set(f, (b.faecher.get(f) || 0) + 1);
      if (it.topic) b.themen.add(it.topic);
    }
  }
  return [...m.values()]
    .filter((b) => b.aufgaben.length || !istOrga(b))
    .map(({ faecher, themen, ...b }) => ({
      ...b,
      art: b.art || artVon(b.titel),
      fach: faecher.size ? [...faecher].sort((x, y) => y[1] - x[1])[0][0] : fachAus(b),
      themen: [...themen],
    }))
    .sort((a, b) => vergleiche(a.kurs, b.kurs) || vergleiche(a.bereich, b.bereich) || vergleiche(a.titel, b.titel));
}

// Abkürzungen und andere Namen. Wer das eine sucht, findet auch das andere.
const GLEICH = [
  ['rcd', 'fi', 'fehlerstromschutz'],
  ['lss', 'mcb', 'leitungsschutzschalter', 'ls schalter'],
  ['psa', 'schutzausrüstung'],
  ['psaga', 'absturz'],
  ['gbu', 'gefährdungsbeurteilung'],
  ['beamer', 'projektor', 'projektion'],
  ['mikro', 'mikrofon'],
  ['endstufe', 'verstärker'],
  ['box', 'lautsprecher'],
  ['lampe', 'leuchtmittel', 'scheinwerfer'],
  ['trafo', 'transformator'],
  ['traverse', 'truss'],
  ['kettenzug', 'motor'],
  ['netzplan', 'gantt', 'balkendiagramm'],
  ['wug', 'wirtschaft und gesellschaft'],
  ['suk', 'sprache und kommunikation'],
].map((g) => g.map(falte));
// Mehrwortige Namen gelten nur als Ersatz, einzelne auch als Suchwort. Ab 4 Buchstaben reicht der Wortanfang („scheinw“).
const gleiche = (w) => [w, ...GLEICH.filter((g) => g.some((x) => x === w || (w.length >= 4 && x.startsWith(w)))).flat()];

// 3 Wortanfang, 2 im Wort, 0 kein Treffer. Kürzel mit ein, zwei Zeichen („FI“, „4“) nur als ganzes Wort.
function trifft(text, w) {
  const t = ` ${text} `;
  if (w.length <= 2) return t.includes(` ${w} `) ? 3 : 0;
  if (t.includes(` ${w}`)) return 3;
  return text.includes(w) || (/\d/.test(w) && text.replace(/ /g, '').includes(w)) ? 2 : 0;
}

// Höchstens so viele Tippfehler zwischen Suchwort und Wortanfang
function aehnlich(wort, w) {
  const max = w.length >= 8 ? 2 : 1;
  if (w.length < 5 || wort.length < w.length - max) return false;
  let vor = Array.from({ length: wort.length + 1 }, (_, j) => j);
  for (let i = 1; i <= w.length; i++) {
    const z = [i];
    for (let j = 1; j <= wort.length; j++) z[j] = Math.min(vor[j] + 1, z[j - 1] + 1, vor[j - 1] + (w[i - 1] === wort[j - 1] ? 0 : 1));
    vor = z;
  }
  return Math.min(...vor) <= max;
}

const texte = new WeakMap();
function suchtexte(b) {
  if (!texte.has(b)) {
    texte.set(b, {
      titel: falte(b.titel),
      ort: falte([b.kurs, b.bereich, ...b.themen].join(' ')),
      inhalt: falte(b.stichworte),
      aufgaben: b.aufgaben.map((it) => falte([it.id, it.q, it.a].join(' '))),
    });
  }
  return texte.get(b);
}

// Wie gut passt ein Blatt? null oder { punkte, aufgabe?, inhalt? }: worüber es gefunden wurde
function bewerte(b, worte, vage) {
  const t = suchtexte(b);
  let punkte = 0;
  let inhalt = '';
  const rest = [];
  for (const w of worte) {
    let best = 0;
    gleiche(w).forEach((x, i) => {
      const ab = i ? 2 : 0; // anderer Name zählt etwas weniger
      const p = Math.max(trifft(t.titel, x) * 4 - ab, trifft(t.ort, x) * 2 - ab, 0);
      const pi = trifft(t.inhalt, x) - (i ? 1 : 0);
      if (p > best) best = p;
      if (pi > best) {
        best = pi;
        inhalt = inhalt || x;
      }
    });
    if (!best && vage && `${t.titel} ${t.ort}`.split(' ').some((x) => aehnlich(x, w))) best = 1;
    if (best) punkte += best;
    else rest.push(w);
  }
  if (!rest.length) return { punkte, ...(inhalt ? { inhalt } : {}) };
  // Was im Blatt selbst nicht steht, muss zusammen in einer Aufgabe dazu vorkommen
  const i = t.aufgaben.findIndex((a) => rest.every((w) => gleiche(w).some((x) => trifft(a, x))));
  return i < 0 ? null : { punkte: punkte + 1, aufgabe: b.aufgaben[i] };
}

const rang = (b) => ARTEN.findIndex((a) => a.id === b.art);
// Suche über Titel, Kurs, Bereich, Themen, Inhalt und die Aufgaben dahinter (auch deren ID), Bestes zuerst.
// Umlaute, Bindestriche und Schreibweisen wie „LS 4“ sind egal. Findet sich nichts, sind kleine Tippfehler erlaubt.
// Ergebnis: [{ blatt, treffer }]
export function findeBlaetter(blaetter, such = '') {
  const worte = falte(such).split(' ').filter(Boolean);
  if (!worte.length) return blaetter.map((blatt) => ({ blatt, treffer: null }));
  for (const vage of [false, true]) {
    const r = blaetter.map((blatt) => ({ blatt, treffer: bewerte(blatt, worte, vage) })).filter((x) => x.treffer);
    // Gleich gut: Arbeitsblätter zuerst, Videos und Links zuletzt
    if (r.length) return r.sort((x, y) => y.treffer.punkte - x.treffer.punkte || rang(x.blatt) - rang(y.blatt));
  }
  return [];
}

export const passtFilter = (b, { fach = '', kurs = '', bereich = '', art = '', mitAufgaben = false } = {}) =>
  (!fach || b.fach === fach) && (!kurs || b.kurs === kurs) && (!bereich || b.bereich === bereich) && (!art || b.art === art) && (!mitAufgaben || b.aufgaben.length > 0);

export const sucheBlaetter = (blaetter, { such = '', ...filter } = {}) =>
  findeBlaetter(blaetter, such)
    .map((x) => x.blatt)
    .filter((b) => passtFilter(b, filter));
