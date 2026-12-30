// Quellen einer Aufgabe oder eines Lexikon-Eintrags. Gespeichert wird ein Text, mehrere Quellen mit „; “ getrennt,
// ein Link steht am Ende seiner Quelle: „DGUV Vorschrift 17 § 5; Moodle LS02: AB 4 – https://…/ab4.pdf“.
const LINK_AM_ENDE = /^(.*?)\s*(?:[–—:-]\s*)?(https?:\/\/\S+)$/s;

export function leseQuellen(text) {
  return String(text || '')
    // „Moodle VT4a LS07: Info – https://… und LS01, Elektrotechnik – https://…“ sind zwei Quellen
    .replace(/(https?:\/\/\S+)\s+und\s+(?=LS\s?\d+[,:])/g, '$1; Moodle ')
    // Kurs-Adresse ohne Nummer führt ins Leere: „https://…/course/view.php (Kurs LS04)“
    .replace(/\s*[–—-]\s*https?:\/\/\S+\/course\/view\.php \(Kurs [^)]+\)/g, '')
    .split(/;\s+|;$/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const m = t.match(LINK_AM_ENDE);
      // „(siehe https://…)“ ist Fließtext, kein Link am Ende
      return m && !/https?:\/\//.test(m[1]) && !(m[2].endsWith(')') && !m[2].includes('(')) ? { titel: m[1].trim(), url: m[2].replace(/[.,]+$/, '') } : { titel: t, url: '' };
    });
}

export function schreibeQuellen(liste) {
  return (liste || [])
    .map(({ titel, url }) => {
      const t = String(titel || '').replace(/\s+/g, ' ').replace(/;\s*/g, ', ').trim();
      const u = String(url || '').trim().replace(/;/g, '%3B').replace(/\s/g, '%20');
      return t && u ? `${t} – ${u}` : t || u;
    })
    .filter(Boolean)
    .join('; ');
}

export const linkOk = (u) => !String(u || '').trim() || /^https?:\/\/[^\s/]+/i.test(String(u).trim());
