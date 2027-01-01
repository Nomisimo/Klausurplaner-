// Was hat sich geändert? Vergleich von Feldern und Wort-für-Wort-Vergleich von Texten,
// für den Meldungen-Pool und den Verlauf.
export const leer = (x) => (x === undefined || x === null || x === '' ? null : x);
export const wertGleich = (a, b) => JSON.stringify(leer(a)) === JSON.stringify(leer(b));

export const FELD_NAMEN = {
  type: 'Art', lf: 'Lernfeld', topic: 'Thema', q: 'Frage', a: 'Antwort', options: 'Antworten', optionBilder: 'Bilder zu den Antworten', erkl: 'Erklärung', kontext: 'Ausgangslage', quelle: 'Quelle',
  calc: 'Rechenaufgabe', ergebnis: 'Ergebnis', bild: 'Grafik', bildLoesung: 'Grafik zur Lösung', diagram: 'Schaubild', dd: 'Werte im Schaubild', felder: 'Beschriftungen', paare: 'Paare',
  variablen: 'Wechselnde Werte', berechnet: 'Berechnete Werte', bedingung: 'Bedingung', lexikon: 'Lexikon-Einträge', rechenweg: 'Rechenweg', niveau: 'Niveau', zusatz: 'Freiwillig', varianten: 'Andere Formulierungen',
  formula: 'Formel', autor: 'Autor', agent: 'Agent', check: 'Prüfhinweis', src: 'Herkunft', stateId: 'Lernstand-ID',
  titel: 'Titel', fach: 'Fach', themen: 'Themen', stichworte: 'Stichworte', text: 'Text', tabelle: 'Tabelle', grafik: 'Grafik', bildtext: 'Bildtext', siehe: 'Siehe auch', aus: 'Ausgeblendet', moodle: 'Moodle-Links',
};
export const GRAFIK_FELDER = ['bild', 'bildLoesung', 'grafik'];
// Ändern sich nur diese Felder, bleibt der Lernstand (gleiche Liste wie im Planer-Server)
export const OHNE_INHALT = ['bild', 'bildLoesung', 'diagram', 'dd', 'optionBilder', 'quelle', 'lexikon', 'rechenweg', 'niveau', 'zusatz'];
export const istInhaltlich = (aenderung) => Object.keys(aenderung || {}).some((f) => !OHNE_INHALT.includes(f));

// Wert eines Feldes als lesbarer Text
export function alsText(feld, w) {
  if (leer(w) === null) return '';
  if (typeof w === 'boolean') return w ? 'ja' : 'nein';
  if (typeof w !== 'object') return String(w);
  if (feld === 'ergebnis') return [String(w.wert).replace('.', ','), w.einheit].filter(Boolean).join(' ') + (w.toleranz !== undefined ? ` (Toleranz ${w.toleranz})` : '');
  if (feld === 'felder') return w.map((f, i) => `${i + 1}: ${f.a} (${f.x} | ${f.y})`).join('\n');
  if (feld === 'paare') return w.map((p) => `${p.l} → ${p.r}`).join('\n');
  if (feld === 'optionBilder') return Object.entries(w).map(([o, ref]) => `${o}: ${/^<svg/i.test(ref) ? 'eigenes SVG' : ref}`).join('\n');
  if (feld === 'dd') return Object.entries(w).map(([k, v]) => `${k}: ${v}`).join('\n');
  if (feld === 'tabelle') return [w.kopf, ...(w.zeilen || [])].map((z) => (z || []).join(' | ')).join('\n');
  if (feld === 'moodle') {
    const zeilen = [];
    for (const teil of ['faecher', 'themen', 'lexikon']) for (const [k, l] of Object.entries(w[teil] || {})) for (const x of l) zeilen.push(`${teil === 'lexikon' ? 'Lexikon ' : ''}${k}: ${x.titel} – ${x.url}`);
    if (w.dokumente) zeilen.push(`Verzeichnis: ${w.dokumente.length} Dokumente aus ${Object.keys(w.kurse || {}).length} Kursen, ${w.dokumente.filter((d) => d.stichworte).length} mit Stichworten`);
    return zeilen.join('\n');
  }
  if (Array.isArray(w) && w.every((x) => typeof x !== 'object')) return w.join('\n');
  return JSON.stringify(w, null, 1);
}

// Wort-Vergleich: [{ art: 'gleich' | 'weg' | 'neu', text }]. Sehr lange Texte nur als Ganzes.
export function wortVergleich(alt, neu) {
  const a = String(alt || '').split(/(\s+)/).filter((x) => x !== '');
  const b = String(neu || '').split(/(\s+)/).filter((x) => x !== '');
  const out = [];
  const dazu = (art, text) => {
    const l = out[out.length - 1];
    if (l && l.art === art) l.text += text;
    else out.push({ art, text });
  };
  let v = 0;
  while (v < a.length && v < b.length && a[v] === b[v]) v++;
  let h = 0;
  while (h < a.length - v && h < b.length - v && a[a.length - 1 - h] === b[b.length - 1 - h]) h++;
  const am = a.slice(v, a.length - h);
  const bm = b.slice(v, b.length - h);
  a.slice(0, v).forEach((x) => dazu('gleich', x));
  if (am.length * bm.length > 400000) {
    dazu('weg', am.join(''));
    dazu('neu', bm.join(''));
  } else {
    // längste gemeinsame Teilfolge
    const L = Array.from({ length: am.length + 1 }, () => new Uint32Array(bm.length + 1));
    for (let i = am.length - 1; i >= 0; i--) for (let j = bm.length - 1; j >= 0; j--) L[i][j] = am[i] === bm[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0;
    let j = 0;
    while (i < am.length || j < bm.length) {
      if (i < am.length && j < bm.length && am[i] === bm[j]) {
        dazu('gleich', am[i++]);
        j++;
      } else if (i < am.length && (j >= bm.length || L[i + 1][j] >= L[i][j + 1])) dazu('weg', am[i++]);
      else dazu('neu', bm[j++]);
    }
  }
  a.slice(a.length - h).forEach((x) => dazu('gleich', x));
  return out;
}

// Stand vor einer Änderung aus dem Verlauf (neueste zuerst): alles Neuere und sie selbst zurückdrehen.
export function standDavor(aktuell, verlauf, id) {
  const out = { ...aktuell };
  for (const z of verlauf) {
    for (const [f, w] of Object.entries(z.felder || {})) {
      if (leer(w.alt) === null) delete out[f];
      else out[f] = w.alt;
    }
    if (z.id === id) return out;
  }
  return out;
}
