// Videos in der App abspielen: macht aus einer Adresse die Adresse des eingebetteten Players.
const ID = /^[\w-]{11}$/;
const sekunden = (t) => {
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t || '');
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
};

// { anbieter, src } oder null, wenn sich die Seite nicht einbetten lässt (Mediathek, SharePoint)
// start: sofort abspielen, sonst wartet der Player auf den Tipp auf Abspielen
export function einbettung(url, start = false) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^(www|m)\./, '');
  if (host === 'youtube.com' || host === 'youtu.be') {
    const q = new URLSearchParams({ ...(start && { autoplay: '1' }), playsinline: '1', rel: '0' });
    const id = host === 'youtu.be' ? u.pathname.slice(1) : u.pathname === '/watch' ? u.searchParams.get('v') : '';
    const ab = sekunden(u.searchParams.get('t'));
    if (ab) q.set('start', ab);
    if (ID.test(id || '')) return { anbieter: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${id}?${q}` };
    const liste = u.pathname === '/playlist' && u.searchParams.get('list');
    if (!liste || !/^[\w-]+$/.test(liste)) return null;
    q.set('list', liste);
    return { anbieter: 'YouTube', src: `https://www.youtube-nocookie.com/embed/videoseries?${q}` };
  }
  const v = host === 'vimeo.com' && /^\/(\d+)$/.exec(u.pathname);
  return v ? { anbieter: 'Vimeo', src: `https://player.vimeo.com/video/${v[1]}?${start ? 'autoplay=1&' : ''}dnt=1` } : null;
}

// Die Claude-Seite sperrt fremde Seiten, und YouTube spielt in einer lokal geöffneten HTML-Datei nichts ab.
// Die PC-App ist auch eine lokale Datei, dort ergänzt electron/main.cjs die Herkunft.
export const spieltInApp = (w = window) => !w.claude && (w.location.protocol !== 'file:' || !!w.ppDesktop);

// Darf der Player schon beim Anzeigen laden? Im WLAN ja, mit mobilen Daten oder Datensparmodus nein.
// Android nennt die Verbindungsart, iPhone und iPad nicht: Dort lädt das Video erst beim Antippen.
// Am PC gilt die Verbindung als unbegrenzt. immer: Schalter „Videos immer gleich laden“ auf diesem Gerät.
export function darfVorladen(nav = navigator, immer = videosImmer()) {
  if (nav.onLine === false) return false;
  if (immer) return true;
  const c = nav.connection || {};
  if (c.saveData || c.type === 'cellular') return false;
  if (c.type === 'wifi' || c.type === 'ethernet') return true;
  const ua = nav.userAgent || '';
  return !(/Android|iPhone|iPad|Mobile/i.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1)); // iPads geben sich als Mac aus
}

const IMMER_KEY = 'pruefungsplaner:videos-immer';
export function videosImmer() {
  try {
    return localStorage.getItem(IMMER_KEY) === '1';
  } catch {
    return false;
  }
}
export function setzeVideosImmer(an) {
  try {
    if (an) localStorage.setItem(IMMER_KEY, '1');
    else localStorage.removeItem(IMMER_KEY);
  } catch {
    /* ohne localStorage bleibt es bei der Automatik */
  }
}
