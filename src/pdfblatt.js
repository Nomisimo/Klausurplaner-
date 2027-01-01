// Ausfüllbares PDF für Arbeitsblätter (pdf-lib, läuft im Browser) und Einlesen des ausgefüllten PDFs.
// Im PDF steckt der Inhalt des Blatts (Betreff), damit es sich ohne Server wieder auswerten lässt.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { BERUF } from './data/curriculum.js';
import { zerlege } from './formel.js';
import { fzText } from './formelzeichen.js';
import { nachStufen, pruefeBlattDaten } from './arbeitsblatt.js';
import { BUCHSTABEN } from './verbinden.js';

const A4 = [595.28, 841.89];
const RAND = 50;
const KENNUNG = 'pruefungsplaner-blatt:';

// Standardschrift kann nur WinAnsi: Sonderzeichen ersetzen
const ERSATZ = { '≈': '~', '√': 'Wurzel ', 'Ω': 'Ohm', 'π': 'pi', '→': '->', '←': '<-', '⇒': '=>', '≤': '<=', '≥': '>=', 'Δ': 'Delta ', 'λ': 'lambda', 'φ': 'phi', 'η': 'eta', 'μ': 'µ', '−': '-', '∙': '·', '⋅': '·', '≠': '!=', '∞': 'unendlich', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'ω': 'omega', 'ρ': 'rho', '☐': '[ ]', '✓': 'v', '\u00a0': ' ', '\u202f': ' ', '\u2009': ' ' };
const TIEF = '₀₁₂₃₄₅₆₇₈₉';
const HOCH = { '⁰': '^0', '¹': '¹', '²': '²', '³': '³', '⁴': '^4', '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9', '⁻': '^-' };

export function pdfText(s, font) {
  const cache = pdfText.cache || (pdfText.cache = new Map());
  let out = '';
  for (const ch of String(s || '')) {
    let c = ERSATZ[ch] ?? HOCH[ch] ?? (TIEF.includes(ch) ? String(TIEF.indexOf(ch)) : ch);
    if (c.length === 1 && font) {
      if (!cache.has(c)) {
        try {
          font.encodeText(c);
          cache.set(c, true);
        } catch (e) {
          cache.set(c, false);
        }
      }
      if (!cache.get(c)) c = '?';
    }
    out += c;
  }
  return out;
}

// Zeichen, die sich ohne Verlust ersetzen lassen. Alles andere, was der Schrift fehlt, zeichnet der Setzer.
const GLEICH = { '−': '–', '∙': '·', '⋅': '·', 'μ': 'µ', '\u202f': '\u00a0', '\u2009': '\u00a0' };

function kannSchrift(s, font) {
  try {
    font.encodeText(s);
    return true;
  } catch (e) {
    return false;
  }
}

// Text in Stücke für den Zeilenumbruch: { breite, hoch, tief, text | kasten, vor (Leerzeichen davor), fest (nicht davor umbrechen), neu (neue Zeile), anker (erstes Gleichheitszeichen einer Rechnung) }
async function stuecke(text, font, size, { setzer, fett, schritte }) {
  const aus = [];
  const wort = async (w, vor, fest, neu) => {
    const t = setzer ? [...w].map((c) => GLEICH[c] || c).join('') : pdfText(w, font);
    if (setzer && !kannSchrift(t, font)) {
      const [k] = await setzer.wort(t, fett);
      aus.push({ kasten: k, breite: k.breite * size, hoch: k.hoch * size, tief: k.tief * size, vor, fest, neu });
    } else aus.push({ text: t, breite: font.widthOfTextAtSize(t, size), hoch: size, tief: 0, vor, fest, neu });
  };
  const formel = async (tex, vor, fest, neu) => {
    const ks = await setzer.formel(tex, fett);
    ks.forEach((k, i) => aus.push({ kasten: k, breite: k.breite * size, hoch: k.hoch * size, tief: k.tief * size, vor: vor && !i, fest: fest && !i, neu: i ? '' : neu }));
  };
  let vor = false;
  let neu = '';
  for (const s of setzer ? zerlege(text) : [{ art: 'text', text }]) {
    if (s.art === 'text') {
      for (const t of (setzer ? fzText(s.text) : String(s.text)).split(/(\s+)/)) {
        if (!t) continue;
        if (/^\s+$/.test(t)) {
          vor = true;
          const n = t.split('\n').length - 1;
          if (n) neu = n > 1 ? 'absatz' : 'zeile';
          continue;
        }
        await wort(t, vor, !vor && !neu, neu);
        vor = false;
        neu = '';
      }
      continue;
    }
    // Lösungen: ab drei Teilen jeder Schritt in eigener Zeile, die Gleichheitszeichen untereinander
    const kette = schritte && s.ohneSatz.length > 2 && !s.inKlammer && s.ohneSatz.slice(2).every((t) => /^(?:=|\\approx)/.test(t));
    const teile = kette ? s.ohneSatz : s.teile;
    for (let i = 0; i < teile.length; i++) {
      const von = aus.length;
      await formel(teile[i], i ? true : vor, !i && !vor && !neu, i ? (kette && i > 1 ? 'schritt' : '') : neu || (kette && aus.length ? 'zeile' : ''));
      if (kette && i === 1 && aus[von]) aus[von].anker = true;
    }
    vor = false;
    neu = kette ? 'zeile' : '';
  }
  return aus;
}

// Stücke auf Zeilen verteilen → [{ teile: [{ …stueck, x }], hoch, tief }]
function umbrechen(liste, font, size, breite) {
  const leer = font.widthOfTextAtSize(' ', size);
  const zeilen = [];
  let z = null;
  let x = 0;
  let anker = 0;
  const neueZeile = (einzug = 0) => {
    zeilen.push((z = { teile: [], hoch: size, tief: 0 }));
    x = einzug;
  };
  neueZeile();
  for (let i = 0; i < liste.length; i++) {
    const s = liste[i];
    // Was ohne Leerzeichen dranhängt („R₁-Wert“), bleibt zusammen
    let b = s.breite;
    for (let k = i + 1; k < liste.length && liste[k].fest; k++) b += liste[k].breite;
    if (s.neu && z.teile.length) {
      if (s.neu === 'absatz') neueZeile();
      neueZeile(s.neu === 'schritt' ? Math.min(anker, breite * 0.4) : 0);
    } else if (z.teile.length && !s.fest && x + (s.vor ? leer : 0) + b > breite) neueZeile();
    if (s.vor && z.teile.length) x += leer;
    if (s.anker) anker = x;
    z.teile.push({ ...s, x });
    z.hoch = Math.max(z.hoch, s.hoch);
    z.tief = Math.max(z.tief, s.tief);
    x += s.breite;
  }
  // Brüche brauchen Luft zur Zeile darüber
  for (const l of zeilen) if (l.hoch > size * 1.2) l.hoch += 3;
  return zeilen;
}

// blatt: blattDaten(); bilder: { [index]: { png: Uint8Array|dataUrl, w, h } }; loesungen: Lösungsteil anhängen
// setzer: formelSetzer() aus formelbild.js, setzt Formeln wie in der App. Ohne ihn (Tests in Node) bleibt es bei einfachem Text.
export async function erzeugePdf(blatt, { bilder = {}, optionsBilder = {}, loesungen = false, setzer = null } = {}) {
  const doc = await PDFDocument.create();
  doc.setTitle('Arbeitsblatt: ' + blatt.titel);
  doc.setCreator('Prüfungsplaner');
  doc.setSubject(KENNUNG + JSON.stringify(blatt));
  doc.setKeywords(['pruefungsplaner-blatt', blatt.id]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const form = doc.getForm();
  const breite = A4[0] - 2 * RAND;
  let page;
  let y;
  const neueSeite = () => {
    page = doc.addPage(A4);
    y = A4[1] - RAND;
  };
  const platz = (h) => {
    if (y - h < RAND) neueSeite();
  };
  const eingebettet = new Map();
  const zeichne = async (zeile, x, basis, { size, f, farbe }) => {
    for (const t of zeile.teile) {
      if (t.text !== undefined) page.drawText(t.text, { x: x + t.x, y: basis, size, font: f, color: farbe });
      else if (t.kasten.png) {
        const k = t.kasten;
        if (!eingebettet.has(k.id)) eingebettet.set(k.id, await doc.embedPng(k.png));
        page.drawImage(eingebettet.get(k.id), { x: x + t.x + k.x * size, y: basis - k.tief * size, width: k.bildBreite * size, height: (k.hoch + k.tief) * size });
      }
    }
  };
  const zeilenVon = async (text, { size, f, breite: b, vorweg = '', schritte = false }) => {
    const opt = { setzer, fett: f === fett, schritte };
    const kopf = vorweg ? await stuecke(vorweg, f, size, { ...opt, setzer: null }) : [];
    const rest = await stuecke(text, f, size, opt);
    if (kopf.length && rest.length) Object.assign(rest[0], { vor: true, fest: true, neu: '' });
    return umbrechen([...kopf, ...rest], f, size, b);
  };
  const schreibe = async (text, { size = 11, f = font, farbe = rgb(0, 0, 0), abstand = 3, vorweg, schritte } = {}) => {
    for (const z of await zeilenVon(text, { size, f, breite, vorweg, schritte })) {
      const unter = Math.max(abstand, z.tief + 2);
      platz(z.hoch + unter);
      await zeichne(z, RAND, y - z.hoch, { size, f, farbe });
      y -= z.hoch + unter;
    }
  };
  neueSeite();
  await schreibe('Arbeitsblatt: ' + blatt.titel, { size: 18, f: fett, abstand: 6 });
  const kopf = pdfText(`${BERUF.name} · ${blatt.datum.split('-').reverse().join('.')} · Name:`, font);
  await schreibe(kopf, { size: 10, farbe: rgb(0.3, 0.3, 0.3) });
  const nameFeld = form.createTextField('name');
  const nx = RAND + font.widthOfTextAtSize(kopf, 10) + 6;
  nameFeld.addToPage(page, { x: nx, y: y - 1, width: Math.min(200, A4[0] - RAND - nx), height: 15, borderWidth: 0.5, borderColor: rgb(0.6, 0.6, 0.6) });
  y -= 8;
  await schreibe('Am Rechner ausfüllen (Acrobat Reader, Vorschau, Browser), speichern und in der App unter Arbeitsblatt → „Ausgefülltes PDF einlesen“ hochladen.', { size: 9, farbe: rgb(0.35, 0.35, 0.35) });
  y -= 6;
  const index = new Map(blatt.aufgaben.map((a, i) => [a, i]));
  let nr = 0;
  for (const stufe of nachStufen(blatt.aufgaben)) {
    platz(150); // Überschrift nie allein am Seitenende
    y -= 6;
    await schreibe(stufe.titel, { size: 14, f: fett, abstand: 2 });
    await schreibe(stufe.text, { size: 9, farbe: rgb(0.4, 0.4, 0.4), abstand: 6 });
    for (const a of stufe.items) {
      const i = index.get(a);
      nr++;
      platz(a.type === 'verbinden' ? 50 + a.paare.length * 24 + a.options.length * 18 : 60); // Verbinden braucht beide Seiten auf einem Blatt
      y -= 4;
      if (a.kontext) await schreibe(a.kontext, { size: 10, farbe: rgb(0.25, 0.25, 0.25) });
      await schreibe(a.q, { size: 11, f: fett, vorweg: `${nr}.` });
      if (a.formel && a.formel.seite) await schreibe(`Formelsammlung S. ${a.formel.seite}`, { size: 9, farbe: rgb(0.35, 0.35, 0.35) });
      y -= 2;
      const bild = bilder[i];
      if (bild) {
        const png = await doc.embedPng(bild.png);
        const w = Math.min(breite * 0.75, bild.w || png.width);
        const h = (w / png.width) * png.height;
        platz(h + 6);
        const x0 = RAND + 10;
        page.drawImage(png, { x: x0, y: y - h, width: w, height: h });
        if (a.type === 'beschriften') {
          (a.felder || []).forEach((f, k) => {
            const cx = x0 + (f.x / 100) * w;
            const cy = y - (f.y / 100) * h;
            page.drawCircle({ x: cx, y: cy, size: 8, color: rgb(1, 1, 1), borderColor: rgb(0, 0, 0), borderWidth: 1 });
            page.drawText(String(k + 1), { x: cx - (k + 1 >= 10 ? 5 : 2.8), y: cy - 3.5, size: 9, font: fett });
          });
        }
        y -= h + 8;
      }
      if (a.type === 'mc' && optionsBilder[i]) {
        // Bilder als Antworten: nebeneinander, Kästchen links oben
        const spalte = (breite - 12) / 4;
        const gross = Math.min(84, spalte - 26);
        const alle = a.options || [];
        for (let von = 0; von < alle.length; von += 4) {
          platz(gross + 10);
          for (const [n, o] of alle.slice(von, von + 4).entries()) {
            const x0 = RAND + 6 + n * spalte;
            const cb = form.createCheckBox(`a${i}_${von + n}`);
            cb.addToPage(page, { x: x0, y: y - 12, width: 11, height: 11, borderWidth: 0.8, borderColor: rgb(0.2, 0.2, 0.2) });
            page.drawImage(await doc.embedPng(optionsBilder[i][o]), { x: x0 + 17, y: y - gross, width: gross, height: gross });
          }
          y -= gross + 10;
        }
      } else if (a.type === 'mc') {
        for (const [k, o] of (a.options || []).entries()) {
          const stil = { size: 10.5, f: font, farbe: rgb(0, 0, 0) };
          const zeilen = await zeilenVon(o, { ...stil, breite: breite - 30 });
          platz(zeilen.reduce((h, z) => h + z.hoch + Math.max(2.5, z.tief + 2), 4));
          for (const [zi, z] of zeilen.entries()) {
            const basis = y - z.hoch;
            if (!zi) {
              const cb = form.createCheckBox(`a${i}_${k}`);
              cb.addToPage(page, { x: RAND + 6, y: basis - 2, width: 11, height: 11, borderWidth: 0.8, borderColor: rgb(0.2, 0.2, 0.2) });
            }
            await zeichne(z, RAND + 24, basis, stil);
            y -= z.hoch + Math.max(2.5, z.tief + 2);
          }
          y -= 5;
        }
      } else if (a.type === 'beschriften') {
        await schreibe('Begriffe: ' + [...(a.options || [])].sort().join(' · '), { size: 9.5, farbe: rgb(0.3, 0.3, 0.3) });
        (a.felder || []).forEach((f, k) => {
          platz(20);
          page.drawText(`${k + 1}:`, { x: RAND + 6, y: y - 12, size: 10.5, font });
          const t = form.createTextField(`b${i}_${k}`);
          t.addToPage(page, { x: RAND + 26, y: y - 16, width: 220, height: 17, borderWidth: 0.6, borderColor: rgb(0.5, 0.5, 0.5) });
          y -= 21;
        });
      } else if (a.type === 'verbinden') {
        // Links ein Feld für den Buchstaben, darunter die Gegenstücke mit Buchstaben
        const stil = { size: 10.5, f: font, farbe: rgb(0, 0, 0) };
        const zeile = async (txt, x) => {
          const zeilen = await zeilenVon(txt, { ...stil, breite: breite - x });
          platz(Math.max(21, zeilen.reduce((h, z) => h + z.hoch + Math.max(2.5, z.tief + 2), 0)));
          const oben = y;
          const male = async () => {
            for (const z of zeilen) {
              await zeichne(z, RAND + x, y - z.hoch, stil);
              y -= z.hoch + Math.max(2.5, z.tief + 2);
            }
          };
          return { oben, male };
        };
        for (const [k, p] of a.paare.entries()) {
          const { oben, male } = await zeile(p.l, 44);
          const t = form.createTextField(`v${i}_${k}`);
          t.addToPage(page, { x: RAND + 6, y: oben - 14, width: 28, height: 16, borderWidth: 0.6, borderColor: rgb(0.5, 0.5, 0.5) });
          await male();
          y = Math.min(y, oben - 20);
        }
        y -= 4;
        for (const [k, o] of (a.options || []).entries()) {
          const { oben, male } = await zeile(o, 24);
          page.drawText(BUCHSTABEN[k], { x: RAND + 6, y: oben - 10, size: 10.5, font: fett });
          await male();
          y -= 2;
        }
        y -= 6;
      } else if (a.ergebnis || a.calc) {
        platz(84);
        page.drawText('Rechenweg:', { x: RAND + 6, y: y - 10, size: 9.5, font, color: rgb(0.35, 0.35, 0.35) });
        const weg = form.createTextField(`w${i}`);
        weg.enableMultiline();
        weg.addToPage(page, { x: RAND + 6, y: y - 62, width: breite - 12, height: 48, borderWidth: 0.6, borderColor: rgb(0.6, 0.6, 0.6) });
        y -= 70;
        page.drawText('Ergebnis:', { x: RAND + 6, y: y - 12, size: 10.5, font: fett });
        const t = form.createTextField(`e${i}`);
        t.addToPage(page, { x: RAND + 70, y: y - 16, width: 180, height: 18, borderWidth: 0.8, borderColor: rgb(0.2, 0.2, 0.2) });
        if (a.ergebnis && a.ergebnis.einheit) {
          const stil = { size: 10.5, f: font, farbe: rgb(0, 0, 0) };
          const [z] = await zeilenVon(a.ergebnis.einheit, { ...stil, breite: A4[0] - RAND - (RAND + 256) });
          await zeichne(z, RAND + 256, y - 12, stil);
        }
        y -= 24;
      } else {
        const h = a.type === 'open' ? 96 : 58;
        platz(h + 6);
        const t = form.createTextField(`t${i}`);
        t.enableMultiline();
        t.addToPage(page, { x: RAND + 6, y: y - h, width: breite - 12, height: h, borderWidth: 0.6, borderColor: rgb(0.6, 0.6, 0.6) });
        y -= h + 8;
      }
    }
  }
  // Lösung: Nummer als Überschrift auf einer Linie, darunter der Rechenweg
  const loesung = async (k, a) => {
    const stil = { size: 10.5, f: font, farbe: rgb(0, 0, 0) };
    const [erste] = await zeilenVon(a.a, { ...stil, breite, schritte: true });
    platz(12 + 5 + 7 + erste.hoch + erste.tief + 4); // Überschrift nie allein am Seitenende
    page.drawText(`Aufgabe ${k}`, { x: RAND, y: y - 12, size: 12, font: fett });
    y -= 12 + 5;
    page.drawLine({ start: { x: RAND, y }, end: { x: RAND + breite, y }, thickness: 0.7, color: rgb(0.55, 0.55, 0.55) });
    y -= 7;
    if (a.type === 'verbinden') for (const p of a.paare) await schreibe(`${p.l} → ${p.r}`, { ...stil, abstand: 2, vorweg: BUCHSTABEN[a.options.indexOf(p.r)] + ':' });
    else await schreibe(a.a, { ...stil, abstand: 4, schritte: true });
    if (a.formel) await schreibe(`Formel: ${a.formel.name}${a.formel.seite ? `, Formelsammlung S. ${a.formel.seite}` : ''}`, { size: 9, farbe: rgb(0.35, 0.35, 0.35) });
    y -= 14;
  };
  if (loesungen) {
    neueSeite();
    await schreibe('Lösungen', { size: 16, f: fett, abstand: 8 });
    y -= 8;
    let k = 0;
    for (const stufe of nachStufen(blatt.aufgaben)) for (const a of stufe.items) await loesung(++k, a);
  }
  form.updateFieldAppearances(font);
  return doc.save();
}

// Ausgefülltes PDF lesen → { blatt, antworten: { [index]: string | string[] } }
export async function lesePdf(bytes) {
  let doc;
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (e) {
    throw new Error('Die Datei lässt sich nicht als PDF lesen.');
  }
  const betreff = doc.getSubject() || '';
  if (!betreff.startsWith(KENNUNG)) throw new Error('Das PDF stammt nicht aus dem Prüfungsplaner (oder das Programm hat die Kennung entfernt).');
  let blatt;
  try {
    blatt = pruefeBlattDaten(JSON.parse(betreff.slice(KENNUNG.length)));
  } catch (e) {
    throw new Error(e.message || 'Kennung im PDF ist beschädigt.');
  }
  const form = doc.getForm();
  const feld = (name) => {
    try {
      return form.getField(name);
    } catch (e) {
      return null;
    }
  };
  const text = (name) => {
    const f = feld(name);
    return f && f.getText ? f.getText() || '' : '';
  };
  const antworten = {};
  blatt.aufgaben.forEach((a, i) => {
    if (a.type === 'mc') {
      const an = (a.options || []).filter((o, k) => {
        const f = feld(`a${i}_${k}`);
        return f && f.isChecked && f.isChecked();
      });
      antworten[i] = an.length === 1 ? an[0] : an.length ? '__mehrere__' : '';
    } else if (a.type === 'beschriften') antworten[i] = (a.felder || []).map((f, k) => text(`b${i}_${k}`));
    else if (a.type === 'verbinden') antworten[i] = a.paare.map((p, k) => (a.options || [])[BUCHSTABEN.indexOf(text(`v${i}_${k}`).trim().toUpperCase().charAt(0) || '-')] || '');
    else if (a.ergebnis || a.calc) antworten[i] = text(`e${i}`) || '';
    else antworten[i] = text(`t${i}`);
  });
  return { blatt, antworten, name: text('name') };
}
