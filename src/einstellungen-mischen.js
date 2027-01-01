// Einstellungen zweier Server zusammenführen (Umzug, „Lernstand mitnehmen“).
// Der Spielstand (XP, Flamme/Serie, Combo, Meilensteine) wird zusammengerechnet, nicht ersetzt.
// Sonstige Einstellungen: was auf dem Ziel gesetzt ist, bleibt; Fehlendes kommt aus der Quelle,
// Objekte (z. B. Rechenwege, Formelseiten) werden Schlüssel für Schlüssel ergänzt.
// Der Planer-Server (src/lernen.js) rechnet beim Einspielen einer Sicherung genauso.

const tagKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plusTage = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return tagKey(new Date(y, m - 1, d + n));
};
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const zahl = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);

// XP, die a an Tagen mehr hat als b
const mehrXp = (a, b) => Object.entries(obj(a.xpTage)).reduce((s, [t, x]) => s + Math.max(0, zahl(x) - zahl(obj(b.xpTage)[t])), 0);

// Serie: die mit dem späteren letzten Tag zählt. Schließt die eine direkt an die andere an, werden beide addiert.
function serie(z, q) {
  const lz = z.lastStreakDate || '', lq = q.lastStreakDate || '';
  if (!lz) return { streak: zahl(q.streak), lastStreakDate: q.lastStreakDate || null };
  if (!lq) return { streak: zahl(z.streak), lastStreakDate: z.lastStreakDate };
  const [spaet, frueh] = lz >= lq ? [z, q] : [q, z];
  const start = plusTage(spaet.lastStreakDate, -(Math.max(1, zahl(spaet.streak)) - 1));
  if (lz !== lq && plusTage(start, -1) === frueh.lastStreakDate) return { streak: zahl(spaet.streak) + zahl(frueh.streak), lastStreakDate: spaet.lastStreakDate };
  if (lz === lq) return { streak: Math.max(zahl(z.streak), zahl(q.streak)), lastStreakDate: lz };
  return { streak: zahl(spaet.streak), lastStreakDate: spaet.lastStreakDate };
}

export function spielstandMischen(zRoh, qRoh) {
  if (!qRoh || typeof qRoh !== 'object') return zRoh;
  if (!zRoh || typeof zRoh !== 'object') return qRoh;
  const z = zRoh, q = qRoh;
  const xpTage = { ...obj(q.xpTage) };
  for (const [t, x] of Object.entries(obj(z.xpTage))) xpTage[t] = Math.max(zahl(x), zahl(xpTage[t]));
  const spaeter = (z.lastStreakDate || '') >= (q.lastStreakDate || '') ? z : q;
  return {
    ...q,
    ...z,
    xp: Math.max(zahl(z.xp) + mehrXp(q, z), zahl(q.xp) + mehrXp(z, q)),
    ...serie(z, q),
    combo: zahl(spaeter.combo),
    bestCombo: Math.max(zahl(z.bestCombo), zahl(q.bestCombo)),
    unlockedMilestones: { ...obj(q.unlockedMilestones), ...obj(z.unlockedMilestones) },
    pathProgress: { ...obj(q.pathProgress), ...obj(z.pathProgress) },
    xpTage,
  };
}

export function einstellungenMischen(ziel, quelle) {
  const z = obj(ziel), q = obj(quelle);
  const out = { ...q, ...z };
  for (const [k, v] of Object.entries(q)) {
    if (k === 'gamification') continue;
    if (v && typeof v === 'object' && !Array.isArray(v) && z[k] && typeof z[k] === 'object' && !Array.isArray(z[k])) out[k] = { ...v, ...z[k] };
  }
  const g = spielstandMischen(z.gamification, q.gamification);
  if (g) out.gamification = g;
  // Der Prüfungstag gehört zum Beruf: Kommt der Beruf aus der Sicherung, kommt er von dort mit
  if (q.beruf && !z.beruf) {
    if (q.examDay) out.examDay = q.examDay;
    else delete out.examDay;
  }
  return out;
}

// Eigene Änderungen seit dem letzten Abgleich (basis → meine) auf die neuere Fassung vom Server übertragen.
// Nur was sich hier geändert hat, kommt dazu; Objekte Schlüssel für Schlüssel, der Spielstand wird zusammengerechnet.
export function einstellungenNachtragen(server, meine, basis) {
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const plan = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const auf = (s, m, b) => {
    const out = { ...s };
    for (const k of new Set([...Object.keys(m), ...Object.keys(b)])) {
      if (gleich(m[k], b[k])) continue;
      if (!(k in m)) delete out[k];
      else out[k] = plan(s[k]) && plan(m[k]) ? auf(s[k], m[k], obj(b[k])) : m[k];
    }
    return out;
  };
  const out = auf(server, meine, basis);
  if (!gleich(meine.gamification, basis.gamification)) out.gamification = spielstandMischen(server.gamification, meine.gamification);
  return out;
}
