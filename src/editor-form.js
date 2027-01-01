// Formular des Aufgaben-Editors: Aufgabe → Eingabefelder → Aufgabe. Ohne React, damit es sich testen lässt.
import { FIELDS } from './data/curriculum.js';
import { parseZahl } from './ergebnis.js';
import { DIAGRAMME, safeSvg } from './importformat.js';
import { schaubildVon } from './schaubild.js';
import { istDynamisch, leseDynamik, fremdePlatzhalter, instanz, standardWerte } from './dynamisch.js';
import { leseQuellen, schreibeQuellen, linkOk } from './quellen.js';
import { wertGleich } from './unterschied.js';
import { istZeichen } from './zeichenbild.js';
import { MAX_PAARE, alsText, lesePaare, rechtsAus } from './verbinden.js';

export const ARTEN = [
  ['card', 'Karte'],
  ['mc', 'Auswahl'],
  ['calc', 'Rechnung'],
  ['open', 'Offene Frage'],
  ['beschriften', 'Beschriften'],
  ['verbinden', 'Verbinden'],
];
export const artVon = (t) => (t.type === 'card' && t.calc ? 'calc' : t.type);
const zeilen = (l) => (l || []).map((x) => String(x));

export function formAus(t) {
  const begriffe = new Set([...(t.felder || []).map((f) => f.a), ...(t.paare || []).map((p) => p.r)]);
  return {
    art: artVon(t),
    lf: t.lf || FIELDS[0].id,
    topic: t.topic || '',
    kontext: t.kontext || '',
    q: t.q || '',
    a: t.a || '',
    falsch: t.type === 'mc' ? zeilen((t.options || []).slice(1)) : ['', '', ''],
    bilder: t.type === 'mc' && t.optionBilder ? (t.options || []).map((o) => String(t.optionBilder[o] || '').replace(/\s*\n\s*/g, ' ')).join('\n') : '',
    felder: (t.felder || []).map((f) => ({ ...f })),
    paare: t.paare ? t.paare.map((p) => ({ ...p })) : [{ l: '', r: '' }, { l: '', r: '' }, { l: '', r: '' }],
    ablenker: t.type === 'beschriften' || t.type === 'verbinden' ? zeilen((t.options || []).filter((o) => !begriffe.has(o))) : [],
    erkl: t.erkl || '',
    quellen: leseQuellen(t.quelle),
    lexikon: [...(t.lexikon || [])],
    rechenweg: t.rechenweg || '',
    niveau: t.niveau ? String(t.niveau) : '',
    zusatz: !!t.zusatz,
    ergWert: t.ergebnis ? String(t.ergebnis.wert).replace('.', ',') : '',
    ergEinheit: t.ergebnis ? t.ergebnis.einheit || '' : '',
    gArt: t.bild ? 'svg' : t.dd && schaubildVon(t) ? 'schaubild' : '',
    gTyp: schaubildVon(t) || 'kreis',
    gWerte: { ...(t.dd || {}) },
    svg: t.bild || '',
    svgLoesung: t.bildLoesung || '',
    dyn: istDynamisch(t) ? JSON.stringify({ variablen: t.variablen, ...(t.berechnet ? { berechnet: t.berechnet } : {}), ...(t.bedingung ? { bedingung: t.bedingung } : {}) }, null, 1) : '',
    varianten: t.varianten && t.varianten.length ? JSON.stringify(t.varianten, null, 1) : '',
  };
}

// Formular → { aufgabe, fehler: [{ teil, text }] }. alt: die Aufgabe von vorher (für Felder, die das Formular nicht kennt).
export function aufgabeAus(f, alt = {}) {
  const fehler = [];
  const pruefe = (ok, teil, text) => ok || fehler.push({ teil, text });
  const beschriften = f.art === 'beschriften';
  const verbinden = f.art === 'verbinden';
  const out = {
    type: f.art === 'calc' ? 'card' : f.art,
    calc: f.art === 'calc' ? true : alt.type === 'card' ? null : leerZu(alt.calc),
    lf: f.lf,
    topic: f.topic.trim(),
    kontext: f.kontext.trim(),
    q: f.q.trim(),
    a: beschriften ? f.felder.map((x, i) => `${i + 1}: ${x.a.trim()}`).join(' · ') : verbinden ? alsText(f.paare.map((p) => ({ l: p.l.trim(), r: p.r.trim() }))) : f.a.trim(),
    options: null,
    optionBilder: null,
    felder: null,
    paare: null,
    erkl: f.erkl.trim(),
    quelle: schreibeQuellen(f.quellen),
    lexikon: f.lexikon.length ? f.lexikon : null,
    rechenweg: f.rechenweg || null,
    niveau: f.niveau ? Number(f.niveau) : null,
    zusatz: f.zusatz ? true : null,
    ergebnis: null,
    bild: null,
    bildLoesung: null,
    diagram: null,
    dd: null,
    variablen: null,
    berechnet: null,
    bedingung: null,
    varianten: null,
  };
  pruefe(out.q, 'inhalt', 'Die Frage fehlt.');
  pruefe(out.topic, 'inhalt', 'Das Thema fehlt.');
  if (!beschriften && !verbinden) pruefe(out.a, 'inhalt', f.art === 'open' ? 'Die Musterlösung fehlt.' : 'Die richtige Antwort fehlt.');

  if (f.art === 'mc') {
    const falsch = f.falsch.map((x) => x.trim()).filter(Boolean);
    out.options = [out.a, ...falsch];
    pruefe(falsch.length, 'inhalt', 'Es braucht mindestens eine falsche Antwort.');
    pruefe(new Set(out.options).size === out.options.length, 'inhalt', 'Eine Antwort kommt doppelt vor.');
    if (f.bilder.trim()) {
      const refs = f.bilder.trim().split('\n').map((x) => x.trim());
      const ok = refs.length === out.options.length && refs.every((x) => istZeichen(x) || safeSvg(x));
      pruefe(ok, 'inhalt', 'Bilder zu den Antworten: je Antwort eine Zeile mit der Kennung eines Zeichens, z. B. w012.');
      if (ok) out.optionBilder = Object.fromEntries(out.options.map((o, i) => [o, refs[i]]));
    }
  }
  if (beschriften) {
    const begriffe = f.felder.map((x) => x.a.trim());
    out.felder = f.felder.map((x) => ({ ...x, a: x.a.trim() }));
    out.options = [...new Set([...begriffe, ...f.ablenker.map((x) => x.trim()).filter(Boolean)])];
    pruefe(f.gArt === 'svg' && f.svg.trim(), 'grafik', 'Beschriften braucht ein eigenes SVG.');
    pruefe(f.felder.length >= 2 && f.felder.length <= 12, 'grafik', 'Beschriften braucht 2 bis 12 Stellen in der Grafik.');
    pruefe(begriffe.every(Boolean), 'grafik', 'Jede Stelle braucht einen Begriff.');
  }
  if (verbinden) {
    try {
      out.paare = lesePaare(f.paare);
      out.options = rechtsAus(out.paare, f.ablenker.map((x) => x.trim()).filter(Boolean));
    } catch (e) {
      const voll = f.paare.every((p) => p.l.trim() && p.r.trim());
      pruefe(false, 'inhalt', voll ? `Verbinden braucht 2 bis ${MAX_PAARE} Paare, links nichts doppelt und rechts mindestens zwei verschiedene.` : 'Jedes Paar braucht links und rechts einen Text.');
    }
  }
  for (const x of f.quellen) pruefe(linkOk(x.url), 'einordnung', `Der Link „${x.url}“ muss mit https:// oder http:// beginnen.`);

  // Grafik
  if (f.gArt === 'svg' && f.svg.trim()) {
    out.bild = safeSvg(f.svg.trim()) || null;
    pruefe(out.bild, 'grafik', 'Das SVG ist nicht sauber: keine Skripte, Links, eingebetteten Bilder oder Ereignisse.');
    if (f.svgLoesung.trim()) {
      out.bildLoesung = safeSvg(f.svgLoesung.trim()) || null;
      pruefe(out.bildLoesung, 'grafik', 'Die Grafik zur Lösung ist kein sauberes SVG.');
    }
  } else if (f.gArt === 'schaubild') {
    out.diagram = f.gTyp;
    out.dd = Object.fromEntries((DIAGRAMME[f.gTyp] || []).map((k) => [k, String(f.gWerte[k] || '').trim()]).filter(([, v]) => v));
    pruefe(f.gTyp !== 'zeichen' || istZeichen(out.dd.id), 'grafik', 'Dieses Zeichen gibt es nicht. Die Kennungen stehen im Lexikon bei jedem Zeichen.');
  }

  // Wechselnde Werte
  if (f.dyn.trim()) {
    try {
      const d = leseDynamik(JSON.parse(f.dyn), () => {});
      if (!d) throw new Error('variablen fehlen');
      Object.assign(out, { variablen: d.variablen, berechnet: d.berechnet || null, bedingung: d.bedingung || null });
    } catch (e) {
      pruefe(false, 'werte', 'Wechselnde Werte: ' + e.message);
    }
  }
  if (f.varianten.trim()) {
    try {
      const v = JSON.parse(f.varianten);
      if (!Array.isArray(v) || !v.every((x) => x && typeof x.q === 'string' && x.q.trim())) throw new Error('erwartet eine Liste, jede Fassung braucht q');
      out.varianten = v.length ? v : null;
    } catch (e) {
      pruefe(false, 'werte', 'Andere Formulierungen: ' + e.message);
    }
  }

  // Ergebnis für das Eingabefeld
  const wert = f.ergWert.trim();
  if (!mitErgebnis(f, alt)) out.ergebnis = leerZu(alt.ergebnis);
  else if (wert) {
    const platz = /^\{\{\s*[A-Za-z][A-Za-z0-9_]*\s*\}\}$/.test(wert) && out.variablen;
    const n = platz ? wert : parseZahl(wert);
    pruefe(platz || Number.isFinite(n), 'inhalt', 'Das Ergebnis muss eine Zahl sein, z. B. 7,25.');
    out.ergebnis = { ...(alt.ergebnis || {}), wert: n, ...(f.ergEinheit.trim() || (alt.ergebnis && 'einheit' in alt.ergebnis) ? { einheit: f.ergEinheit.trim() } : {}) };
  }

  // Platzhalter brauchen einen Wert
  const namen = new Set([...Object.keys(out.variablen || {}), ...Object.keys(out.berechnet || {})]);
  if (!fehler.some((x) => x.teil === 'werte')) {
    const texte = [out.q, out.a, out.erkl, out.kontext, out.bild, ...(out.options || []), ...Object.values(out.dd || {}), out.ergebnis && String(out.ergebnis.wert)];
    const fremd = [...new Set(texte.flatMap((t) => fremdePlatzhalter(t || '', namen)))];
    pruefe(!fremd.length, 'werte', `Platzhalter ohne Wert: ${fremd.map((n) => '{{' + n + '}}').join(', ')}`);
    if (!fremd.length && out.variablen) {
      try {
        const i = instanz(out, standardWerte(out));
        pruefe(!i.ergebnis || Number.isFinite(i.ergebnis.wert), 'werte', 'Das Ergebnis ergibt mit den Standardwerten keine Zahl.');
      } catch (e) {
        pruefe(false, 'werte', 'Wechselnde Werte: ' + e.message);
      }
    }
  }
  return { aufgabe: out, fehler };
}
// Eingabefeld fürs Ergebnis: bei Rechnungen und offenen Rechenaufgaben
export const mitErgebnis = (f, alt) => f.art === 'calc' || (f.art === 'open' && !!(alt && alt.calc));
const leerZu = (x) => (x === undefined ? null : x);

// Nur was sich gegenüber der Aufgabe auf dem Server ändert. Verglichen wird Formular mit Formular,
// damit Felder, die niemand angefasst hat, nie als geändert gelten.
export function aenderungen(f, task) {
  const neu = aufgabeAus(f, task).aufgabe;
  const alt = aufgabeAus(formAus(task), task).aufgabe;
  const out = {};
  for (const k of Object.keys(neu)) if (!wertGleich(neu[k], alt[k])) out[k] = neu[k] === undefined ? null : neu[k];
  return out;
}
