// Suche über alles (Strg K): Seiten, Themen, Lernfelder, Lexikon. Reine Rechnung, Anzeige in views/Schnellsuche.jsx.
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');

// Wie gut passt der Text? 0 = gar nicht. Anfang vor Wortanfang vor Mitte, mehrere Wörter müssen alle vorkommen.
export function treffer(text, q) {
  const t = norm(text);
  const s = norm(q).trim();
  if (!s) return 0;
  if (t === s) return 5;
  if (t.startsWith(s)) return 4;
  const worte = s.split(/\s+/);
  if (!worte.every((w) => t.includes(w))) return 0;
  return worte.every((w) => t.split(/[^a-z0-9]+/).some((x) => x.startsWith(w))) ? 3 : 1;
}

// gruppen: [{ name, eintraege: [{ titel, extra?: Suchworte }], max }] → nur Gruppen mit Treffern, beste zuerst
export function suche(gruppen, q) {
  return gruppen
    .map((g) => ({
      ...g,
      eintraege: g.eintraege
        .map((e, i) => [Math.max(treffer(e.titel, q), ...(e.extra || []).map((x) => Math.min(2, treffer(x, q)))), i, e])
        .filter(([w]) => w > 0)
        .sort((a, b) => b[0] - a[0] || a[1] - b[1])
        .slice(0, g.max || 5)
        .map((x) => x[2]),
    }))
    .filter((g) => g.eintraege.length);
}
