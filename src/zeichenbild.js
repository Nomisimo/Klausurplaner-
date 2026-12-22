// Bilder in Aufgaben: ein Verweis ist die id eines Zeichens aus data/zeichen.js („w012“) oder ein eigenes SVG.
import { zeichenById, GRUPPEN } from './data/zeichen.js';

export const istZeichen = (ref) => Object.hasOwn(zeichenById, String(ref));
export const svgZu = (ref) => (istZeichen(ref) ? zeichenById[ref].svg : /^<svg[\s>]/i.test(String(ref || '')) ? String(ref) : '');

// Antworten mit Bild: { Antworttext: Verweis }. Nur wenn jede Antwort ein Bild hat, sonst bleibt es beim Text,
// denn ein einzelnes Bild zwischen Texten würde die Lösung verraten.
export function optionBilder(it) {
  const b = it && it.type === 'mc' && it.optionBilder;
  if (!b || typeof b !== 'object' || !(it.options || []).length) return null;
  return it.options.every((o) => svgZu(b[o])) ? b : null;
}

// Was unter dem Bild steht, sobald die Lösung zu sehen ist: Name des Zeichens, sonst der Antworttext
export const optionName = (it, o) => {
  const ref = it.optionBilder && it.optionBilder[o];
  return istZeichen(ref) ? zeichenById[ref].name : o;
};

// Aufgabe rund um ein Bild: Der Fragetext allein sagt nichts aus („Was bedeutet dieses Zeichen?“)
export const istBildfrage = (it) => it.diagram === 'zeichen' || !!it.optionBilder;

// Für den Filter „Symbole“ beim Üben: Bildfragen und die Tafeln zum Zuordnen (verweisen im Lexikon auf eine Zeichengruppe)
const gruppen = new Set(GRUPPEN.map((g) => g.id));
export const istZeichenAufgabe = (it) => istBildfrage(it) || (it.type === 'beschriften' && (it.lexikon || []).some((id) => gruppen.has(id)));
