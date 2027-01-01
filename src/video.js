// Videos in der App abspielen: macht aus einer Adresse die Adresse des eingebetteten Players.
const ID = /^[\w-]{11}$/;
const sekunden = (t) => {
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t || '');
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
};

// { anbieter, src } oder null, wenn sich die Seite nicht einbetten lässt (Mediathek, SharePoint)
export function einbettung(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^(www|m)\./, '');
  if (host === 'youtube.com' || host === 'youtu.be') {
    const q = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0' });
    const id = host === 'youtu.be' ? u.pathname.slice(1) : u.pathname === '/watch' ? u.searchParams.get('v') : '';
    const start = sekunden(u.searchParams.get('t'));
    if (start) q.set('start', start);
    if (ID.test(id || '')) return { anbieter: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${id}?${q}` };
    const liste = u.pathname === '/playlist' && u.searchParams.get('list');
    if (!liste || !/^[\w-]+$/.test(liste)) return null;
    q.set('list', liste);
    return { anbieter: 'YouTube', src: `https://www.youtube-nocookie.com/embed/videoseries?${q}` };
  }
  const v = host === 'vimeo.com' && /^\/(\d+)$/.exec(u.pathname);
  return v ? { anbieter: 'Vimeo', src: `https://player.vimeo.com/video/${v[1]}?autoplay=1&dnt=1` } : null;
}

// Die Claude-Seite sperrt fremde Seiten, und YouTube spielt in einer lokal geöffneten HTML-Datei nichts ab.
// Die PC-App ist auch eine lokale Datei, dort ergänzt electron/main.cjs die Herkunft.
export const spieltInApp = (w = window) => !w.claude && (w.location.protocol !== 'file:' || !!w.ppDesktop);
