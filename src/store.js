// Speicher: Claude-Datenbank (geräteübergreifend, privat je Person) mit
// Rückfall auf localStorage, wenn die Seite außerhalb von Claude läuft.
// Pfade: data/users/<uid>/settings (Dokument) und
//        data/users/<uid>/lists/<liste>/<id> (eine Datei je Eintrag).

export const LISTS = ['state', 'cards', 'lessons', 'materials', 'days'];
const LS_KEY = 'pruefungsplaner:v1';

function emptyData() {
  return { settings: {}, ...Object.fromEntries(LISTS.map((l) => [l, {}])) };
}

export class Store {
  constructor() {
    this.data = emptyData();
    this.mode = 'loading'; // loading | db | local
    this.note = '';
    this.listeners = new Set();
    this.queues = new Map();
    this.loaded = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.version = (this.version || 0) + 1;
    for (const fn of this.listeners) fn();
  }

  async start() {
    const c = typeof window !== 'undefined' ? window.claude : null;
    if (!c || !c.use) return this.startLocal('');
    const timeout = new Promise((r) => setTimeout(() => r('timeout'), 15000));
    const db = await Promise.race([c.use('db'), timeout]);
    const user = db && db !== 'timeout' ? await c.use('user') : null;
    const uid = user ? await user.id() : null;
    if (!db || db === 'timeout' || !uid) {
      return this.startLocal('Kein Zugriff auf die Claude-Datenbank. Dein Stand wird nur in diesem Browser gespeichert.');
    }
    this.db = db;
    this.uid = uid;
    this.mode = 'db';
    const base = `data/users/${uid}`;
    this.settingsRef = db.doc(`${base}/settings`);
    this.listsDoc = db.doc(`${base}/lists`);
    const slow = setTimeout(() => {
      if (this.loaded.size < LISTS.length + 1) {
        this.note = 'Die Datenbank antwortet noch nicht. Angezeigter Stand ist eventuell nicht aktuell.';
        this.emit();
      }
    }, 10000);
    const markLoaded = (key, snap) => {
      if (!snap.metadata.fromCache) this.loaded.add(key);
      if (this.loaded.size >= LISTS.length + 1) {
        clearTimeout(slow);
        if (this.note.startsWith('Die Datenbank')) this.note = '';
      }
    };
    const fail = (e) => {
      this.note = e && e.code === 'quota_exceeded'
        ? 'Der Speicher ist voll. Lösche altes Material, damit wieder gespeichert werden kann.'
        : 'Verbindung zur Datenbank verloren. Lade die Seite neu, wenn Änderungen fehlen.';
      clearTimeout(slow);
      this.emit();
    };
    this.unsubs = [
      this.settingsRef.onSnapshot((snap) => {
        this.data.settings = snap.exists ? { ...snap.data() } : {};
        markLoaded('settings', snap);
        this.emit();
      }, fail),
      ...LISTS.map((list) =>
        this.listsDoc.collection(list).onSnapshot((snap) => {
          const cur = { ...this.data[list] };
          for (const ch of snap.docChanges()) {
            if (ch.type === 'removed') delete cur[ch.doc.id];
            else cur[ch.doc.id] = { ...ch.doc.data(), id: ch.doc.id };
          }
          this.data[list] = cur;
          markLoaded(list, snap);
          this.emit();
        }, fail),
      ),
    ];
    this.emit();
  }

  startLocal(note) {
    this.mode = 'local';
    this.note = note;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) this.data = { ...emptyData(), ...JSON.parse(raw) };
    } catch (e) {
      /* ohne localStorage läuft alles nur im Speicher */
    }
    this.emit();
  }

  saveLocal() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(this.data));
    } catch (e) {
      /* ignorieren */
    }
  }

  // Schreibvorgänge je Dokument nacheinander ausführen.
  queue(key, fn) {
    const prev = this.queues.get(key) || Promise.resolve();
    const next = prev.then(fn, fn).catch((e) => {
      if (e && e.code === 'quota_exceeded') {
        this.note = 'Der Speicher ist voll. Lösche altes Material, damit wieder gespeichert werden kann.';
        this.emit();
      }
      console.warn('Speichern fehlgeschlagen', key, e);
    });
    this.queues.set(key, next);
    return next;
  }

  put(list, id, obj) {
    const body = JSON.parse(JSON.stringify({ ...obj, id: undefined }));
    this.data[list] = { ...this.data[list], [id]: { ...body, id } };
    this.emit();
    if (this.mode === 'db') return this.queue(`${list}/${id}`, () => this.listsDoc.collection(list).doc(id).set(body));
    this.saveLocal();
    return Promise.resolve();
  }

  del(list, id) {
    const cur = { ...this.data[list] };
    delete cur[id];
    this.data[list] = cur;
    this.emit();
    if (this.mode === 'db') return this.queue(`${list}/${id}`, () => this.listsDoc.collection(list).doc(id).delete());
    this.saveLocal();
    return Promise.resolve();
  }

  putSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch };
    this.emit();
    const body = JSON.parse(JSON.stringify(this.data.settings));
    if (this.mode === 'db') return this.queue('settings', () => this.settingsRef.set(body));
    this.saveLocal();
    return Promise.resolve();
  }
}

export function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
