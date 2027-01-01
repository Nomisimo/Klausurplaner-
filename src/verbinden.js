// Verbinden: Begriffe links (l) gehören zu einem Gegenstück rechts (r).
// it.paare: [{ l, r }]; it.options: alle rechten Seiten samt Ablenkern. Ein r darf zu mehreren l gehören.
export const MAX_PAARE = 8;
export const MAX_RECHTS = 10;

export const rechtsAus = (paare, falsch = []) => [...new Set([...paare.map((p) => p.r), ...falsch])].slice(0, MAX_RECHTS);
export const mehrfach = (paare) => new Set(paare.map((p) => p.r)).size < paare.length;
export const alsText = (paare) => paare.map((p) => `${p.l} → ${p.r}`).join(' · ');

// zu: { Nummer links → Text rechts }
export const werteAus = (paare, zu) => ({ richtig: paare.filter((p, i) => zu[i] === p.r).length, gesamt: paare.length });

// Verbinden oder lösen: derselbe Strich noch einmal löst ihn. Ohne Mehrfachnutzung hat jedes Gegenstück nur einen Strich.
export function verbinde(zu, i, r, mehrere) {
  const neu = { ...zu };
  if (neu[i] === r) {
    delete neu[i];
    return neu;
  }
  if (!mehrere) for (const k of Object.keys(neu)) if (neu[k] === r) delete neu[k];
  neu[i] = r;
  return neu;
}

// Prüft Paare aus Datei oder Formular. Wirft bei Fehlern.
export function lesePaare(roh) {
  const liste = Array.isArray(roh) ? roh : [];
  if (liste.length < 2 || liste.length > MAX_PAARE) throw new Error(`verbinden braucht 2 bis ${MAX_PAARE} "paare"`);
  const paare = liste.map((p, i) => {
    const l = String((p && (p.links ?? p.l)) ?? '').trim().slice(0, 200);
    const r = String((p && (p.rechts ?? p.r)) ?? '').trim().slice(0, 120);
    if (!l || !r) throw new Error(`paare[${i}]: links und rechts sind Pflicht`);
    return { l, r };
  });
  if (new Set(paare.map((p) => p.l)).size < paare.length) throw new Error('paare: links steht etwas doppelt');
  if (new Set(paare.map((p) => p.r)).size < 2) throw new Error('paare: rechts braucht es mindestens 2 verschiedene Gegenstücke');
  return paare;
}

// Fürs Arbeitsblatt: rechte Seite alphabetisch mit Buchstaben, damit Blatt und PDF gleich aussehen
export const BUCHSTABEN = 'ABCDEFGHIJKLMNOP';
export const buchstaben = (it) => [...it.options].sort((a, b) => a.localeCompare(b, 'de')).map((text, i) => ({ buchstabe: BUCHSTABEN[i], text }));
