// Standbild eines animierten SVGs fürs Papier (ausfüllbares PDF, Druck). Eine Animation lässt sich nicht drucken:
// Ohne das hier landet der zufällige Moment im PDF, z. B. rote Punkte mitten auf den Leitungen.
//  - was an einem Weg entlangläuft (animateMotion), entfällt, außer es steht Text darin, dann bleibt es am Anfang des Wegs
//  - Balken, die wachsen, sind ausgewachsen, Linien, die sich zeichnen, sind fertig gezeichnet
//  - Wellenringe (r) stehen so weit draußen, wie ihr Startversatz sie auseinanderzieht
//  - alles andere bleibt so stehen, wie es ohne Animation gezeichnet ist
const ANIM = /^(?:animate|animateTransform|animateMotion|animateColor|set)$/i;
const attr = (s, n) => (new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(s) || []).slice(1).find((x) => x !== undefined);
const setze = (s, n, w) => {
  const ohne = s.replace(new RegExp(`\\s${n}\\s*=\\s*(?:"[^"]*"|'[^']*')`, 'i'), '');
  return ohne.replace(/\s*(\/?)>$/, ` ${n}="${w}"$1>`);
};

function baum(svg) {
  const wurzel = { kinder: [] };
  const stapel = [wurzel];
  for (const t of svg.match(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+/g) || []) {
    const oben = stapel[stapel.length - 1];
    if (/^<\//.test(t)) {
      if (stapel.length > 1) stapel.pop().zu = t;
    } else if (/^<[a-z]/i.test(t)) {
      const k = { name: /^<([\w:-]+)/.exec(t)[1], auf: t, kinder: [], zu: '' };
      oben.kinder.push(k);
      if (!/\/>$/.test(t)) stapel.push(k);
    } else oben.kinder.push(t);
  }
  return wurzel;
}

const hatText = (k) => typeof k !== 'string' && (k.name === 'text' || k.kinder.some(hatText));

function halteAn(k) {
  if (typeof k === 'string') return k;
  if (ANIM.test(k.name || '')) return '';
  let auf = k.auf || '';
  for (const a of k.kinder) {
    if (typeof a === 'string' || !ANIM.test(a.name)) continue;
    if (/^animateMotion$/i.test(a.name)) {
      if (!hatText(k)) return '';
      const start = /^\s*M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/i.exec(attr(a.auf, 'path') || '');
      if (start) auf = setze(auf, 'transform', `translate(${start[1]} ${start[2]}) ${attr(auf, 'transform') || ''}`.trim());
      continue;
    }
    if (/^animateTransform$/i.test(a.name)) continue;
    const name = attr(a.auf, 'attributeName');
    const werte = (attr(a.auf, 'values') || [attr(a.auf, 'from'), attr(a.auf, 'to')].filter(Boolean).join(';')).split(';').map((w) => w.trim()).filter(Boolean);
    if (!name || !werte.length) continue;
    if (/^(?:width|height)$/.test(name)) auf = setze(auf, name, werte.reduce((m, w) => (parseFloat(w) > parseFloat(m) ? w : m)));
    else if (name === 'stroke-dashoffset') auf = setze(auf, name, werte[werte.length - 1]);
    else if (name === 'r' && werte.length === 2) {
      const versatz = (parseFloat(attr(a.auf, 'begin')) || 0) / (parseFloat(attr(a.auf, 'dur')) || 1);
      const [von, bis] = werte.map(Number);
      const r = von + (bis - von) * ((1 - (versatz % 1)) % 1);
      if (Number.isFinite(r)) auf = setze(auf, name, Math.round(r * 10) / 10);
    } else if (attr(auf, name) === undefined && /^(?:c?[xy]|r[xy]?|[xy][12])$/.test(name)) auf = setze(auf, name, werte[0]);
  }
  return auf + k.kinder.map(halteAn).join('') + (k.zu || '');
}

export function standbild(svg) {
  const s = String(svg || '');
  if (!/<(?:animate|set[\s>/])|@keyframes/i.test(s)) return s;
  const still = halteAn(baum(s));
  return /@keyframes/i.test(still) ? still.replace(/<\/style>/i, '*{animation:none!important}</style>') : still;
}
