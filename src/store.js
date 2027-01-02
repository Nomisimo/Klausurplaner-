// Speicher, je nachdem wo die App läuft:
// - server: Planer-Server mit Konto (Web-App unter /lernen, PC-App). Aufgaben und Lernstand zentral.
// - db: Claude-Seite, Claude-Datenbank privat je Person
//   (data/users/<uid>/settings und data/users/<uid>/lists/<liste>/<id>).
// - local: nur dieser Browser (localStorage).
// - login: Server bekannt, aber noch nicht angemeldet.
import { api, serverUrl, token, wantsLocal, desktop, forgetToken } from './server-api.js';
import { mitStandard } from './dynamisch.js';
import { inhalteNeuLaden } from './inhalte.js';
import { berufVonLf } from './data/curriculum.js';
import { aktiverBeruf } from './beruf.js';
import { geraetName } from './mitteilungen.js';
import { einstellungenNachtragen } from './einstellungen-mischen.js';
import * as speicher from './zwischenspeicher.js';

export const LISTS = ['state', 'cards', 'lessons', 'materials', 'days'];
const LS_KEY = 'pruefungsplaner:v1';
const CACHE_KEY = 'pruefungsplaner:server-cache:';
const POLL_MS = 10000; // kleine Abfrage, auch der Punkt für Spiele und Einladungen hängt daran
const WARTEN_MS = 700; // so lange wartet der Start mit gespeichertem Stand auf den Abgleich
const AUFGABEN_ALT_MS = 24 * 3600 * 1000; // Sterne und gemessene Schwierigkeit ändern die Fassung nicht, darum einmal am Tag neu holen
export const SERVER_ALT = 'Dafür braucht dein Planer-Server Version 0.9.0. Aktualisiere ihn und lade die App dann neu.';

// Gerät, App-Version und Art für die Geräteliste der Super-Admins. Ältere Server übersehen die Angaben.
export function geraetFrage() {
  const art = !desktop ? 'web' : desktop.android ? 'android' : 'pc';
  const name = geraetName();
  return '?' + new URLSearchParams({ geraet: art === 'web' ? name : name.split(',')[0], art, app: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev' });
}

// Kennzeichen der Anmeldung (FNV-1a): Der gespeicherte Stand gilt nur für das Konto, das ihn angelegt hat
function marke(t) {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

const kopie = (x) => JSON.parse(JSON.stringify(x || {}));

function emptyData() {
  return { settings: {}, ...Object.fromEntries(LISTS.map((l) => [l, {}])) };
}

export class Store {
  constructor() {
    this.data = emptyData();
    this.mode = 'loading'; // loading | login | server | db | local
    this.tasks = null; // Aufgaben vom Server (nur im Server-Modus)
    this.korrekturen = [];
    this.meineSterne = {};
    this.konto = null;
    this.freigabe = false; // kann der Server Meldungen-Pool, Freigabe und Verlauf (ab 0.9.0)?
    this.selbst = null; // { passwort } Server kann Auskunft und Konto selbst löschen (ab 0.24.0)
    this.superAdmin = false; // kennt der Server Super-Admins (ab 0.17.0)?
    this.berufe = null; // für alle offene Berufe, null: Server kennt nur die Veranstaltungstechnik (vor 0.18.0)
    this.offen = 0; // offene Einträge im Pool (nur für Admins)
    this.spiele = undefined; // offene Spiele, Einladungen, Anfragen; undefined: Server kann das nicht (vor 0.15.0)
    this.pending = new Map();
    this.pendingSettings = false;
    this.note = '';
    this.listeners = new Set();
    this.queues = new Map();
    this.loaded = new Set();
    this.abgeglichen = true; // false: gespeicherter Stand, der Server hat noch nicht geantwortet
    this.ungeprueft = false; // true: der Server kann einen neueren Lernstand haben als dieser
    this.basis = null; // Einstellungen beim letzten Abgleich, um nur die eigenen Änderungen nachzutragen
    this.aufgabenZeit = 0;
    this.unterwegs = null; // { batch, settings }: gerade gesendet, noch nicht bestätigt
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
    if (!c || !c.use) {
      if ((serverUrl() || desktop) && !wantsLocal()) {
        if (serverUrl() && token()) return this.startServer();
        this.mode = 'login';
        return this.emit();
      }
      return this.startLocal('');
    }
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
    if (this.mode === 'server') return this.push(list, id, body);
    this.saveLocal();
    return Promise.resolve();
  }

  del(list, id) {
    const cur = { ...this.data[list] };
    delete cur[id];
    this.data[list] = cur;
    this.emit();
    if (this.mode === 'db') return this.queue(`${list}/${id}`, () => this.listsDoc.collection(list).doc(id).delete());
    if (this.mode === 'server') return this.push(list, id, null);
    this.saveLocal();
    return Promise.resolve();
  }

  putSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch };
    this.emit();
    const body = JSON.parse(JSON.stringify(this.data.settings));
    if (this.mode === 'db') return this.queue('settings', () => this.settingsRef.set(body));
    if (this.mode === 'server') {
      this.pendingSettings = true;
      return this.schedule();
    }
    this.saveLocal();
    return Promise.resolve();
  }

  // ---------- Server-Modus ----------

  // Liegt der Stand dieses Kontos schon auf dem Gerät, startet die App damit und gleicht ihn im Hintergrund ab.
  // Sonst (erster Start, neu angemeldet) kommt alles vom Server.
  async startServer() {
    this.mode = 'server';
    this.marke = marke(token());
    const c = await this.readCache();
    if (c && c.marke === this.marke) {
      this.ausCache(c);
      this.abgeglichen = false;
      const abgleich = this.abgleichen();
      await Promise.race([abgleich, new Promise((ok) => setTimeout(ok, WARTEN_MS))]);
      if (this.mode !== 'server') return; // inzwischen abgemeldet
      return this.laeuft();
    }
    try {
      const [ich, f, a] = await Promise.all([api('GET', '/api/lernen/ich' + geraetFrage()), api('GET', '/api/lernen/fortschritt'), api('GET', '/api/lernen/aufgaben')]);
      this.setzeIch(ich);
      this.applyFortschritt(f);
      this.setTasks(a);
      this.note = '';
    } catch (e) {
      if (e.status === 401) {
        forgetToken();
        this.mode = 'login';
        this.loginNote = 'Bitte neu anmelden.';
        return this.emit();
      }
      if (!c) {
        this.mode = 'login';
        this.loginNote = e.message;
        return this.emit();
      }
      this.ausCache(c);
      this.offline();
    }
    this.writeCache();
    this.sync(); // Zahl der offenen Meldungen und Stand von Lexikon und Moodle-Links
    this.laeuft();
  }

  laeuft() {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.sync(), POLL_MS);
    if (typeof document !== 'undefined' && !this.hoertSicht) {
      this.hoertSicht = true;
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this.sync();
        // iOS beendet die App im Hintergrund: Offenes gleich sichern und senden
        else if (this.pending.size || this.pendingSettings || this.inflight) {
          this.sichern();
          this.flush();
        }
      });
    }
    this.emit();
  }

  offline() {
    this.note = 'Offline: Änderungen werden gespeichert, sobald der Server wieder erreichbar ist.';
    this.schedule(5000);
  }

  setzeIch(ich) {
    const neu = { konto: ich.konto, freigabe: !!ich.freigabe, superAdmin: !!ich.superAdmin, berufe: ich.berufe || null, selbst: ich.selbst || null };
    const anders = Object.keys(neu).some((k) => JSON.stringify(neu[k]) !== JSON.stringify(this[k]));
    if (anders) Object.assign(this, neu);
    return anders;
  }

  ausCache(c) {
    Object.assign(this, { konto: c.konto, freigabe: !!c.freigabe, superAdmin: !!c.superAdmin, berufe: c.berufe || null, selbst: c.selbst || null, rev: c.rev, data: { ...emptyData(), ...c.data }, tasks: c.tasks, korrekturen: c.korrekturen || [], meineSterne: c.meineSterne || {}, taskStand: c.taskStand, aufgabenZeit: c.aufgabenZeit || 0 });
    this.basis = kopie(c.basis || c.data.settings);
    this.ungeprueft = true;
    for (const p of c.pending || []) this.pending.set(`${p.liste}/${p.id}`, p);
    this.pendingSettings = !!c.pendingSettings;
  }

  // Nach dem Start mit gespeichertem Stand: Konto, Lernstand und Aufgaben prüfen, geladen wird nur, was neuer ist.
  async abgleichen() {
    const lernstand = async () => {
      if (this.pending.size || this.pendingSettings) await this.flush(); // vom letzten Mal übrig
      await this.sync();
    };
    const [ich] = await Promise.all([api('GET', '/api/lernen/ich' + geraetFrage()).catch((e) => e), lernstand()]);
    if (this.mode !== 'server') return;
    if (ich instanceof Error) {
      if (ich.status === 401) return this.expired();
      this.offline();
    } else if (this.setzeIch(ich)) this.writeCache();
    this.abgeglichen = true;
    this.emit();
  }

  applyFortschritt(f) {
    this.rev = f.rev;
    this.ungeprueft = false;
    this.basis = kopie(f.settings);
    const lists = f.lists || {};
    this.data = { settings: { ...(f.settings || {}) }, ...Object.fromEntries(LISTS.map((l) => [l, { ...(lists[l] || {}) }])) };
    // eigene, noch nicht gesendete Änderungen obendrauf
    for (const p of [...(this.unterwegs ? this.unterwegs.batch : []), ...this.pending.values()]) {
      if (p.wert === null) delete this.data[p.liste][p.id];
      else this.data[p.liste][p.id] = { ...p.wert, id: p.id };
    }
  }

  setTasks(a) {
    this.taskStand = a.stand;
    this.aufgabenZeit = Date.now();
    this.aufgabenNeu = true; // beim nächsten Speichern mitschreiben
    this.tasks = (a.aufgaben || []).map((t) => ({ ...t, server: true }));
    this.korrekturen = a.korrekturen || [];
    this.meineSterne = a.meineSterne || {};
    // Mit einem alten Lernstand hieße „neuer als zuletzt gesehen“ womöglich: auf einem anderen Gerät längst erledigt
    if (this.ungeprueft) this.korrekturOffen = true;
    else this.checkCorrections();
  }

  // Korrigierte Aufgaben: Lernstand auf 0 und Hinweis merken (in den Einstellungen,
  // damit andere Geräte nicht noch einmal zurücksetzen und der Hinweis bis zum Bestätigen bleibt).
  checkCorrections() {
    this.korrekturOffen = false;
    const seen = this.data.settings.taskVersions;
    const next = {};
    const reset = [];
    for (const t of this.tasks) {
      next[t.id] = t.version;
      if (seen && seen[t.id] && t.version > seen[t.id]) reset.push(t);
    }
    const changed = !seen || Object.keys(next).length !== Object.keys(seen).length || Object.keys(next).some((k) => next[k] !== seen[k]);
    if (!changed) return;
    for (const t of reset) {
      const sid = t.stateId || t.id;
      if (this.data.state[sid]) this.del('state', sid);
    }
    const beruf = aktiverBeruf(this);
    const notes = reset.filter((t) => berufVonLf(t.lf) === beruf).map((t) => {
      const k = [...this.korrekturen].reverse().find((x) => x.id === t.id && x.version === t.version);
      return { id: t.id, q: mitStandard(t).q, notiz: k ? k.notiz : '', von: k ? k.von : '', zeit: k ? k.zeit : new Date().toISOString() };
    });
    this.putSettings({ taskVersions: next, ...(notes.length ? { korrigiert: [...(this.data.settings.korrigiert || []), ...notes].slice(-50) } : {}) });
  }

  push(liste, id, wert) {
    this.pending.set(`${liste}/${id}`, { liste, id, wert });
    return this.schedule();
  }

  schedule(ms = 800) {
    clearTimeout(this.flushTimer);
    this.flushTimer = setTimeout(() => this.flush(), ms);
    this.writeCache();
    return Promise.resolve();
  }

  async flush() {
    if (this.inflight || (!this.pending.size && !this.pendingSettings)) return;
    const batch = [...this.pending.values()];
    const withSettings = this.pendingSettings;
    this.pending.clear();
    this.pendingSettings = false;
    this.inflight = true;
    this.unterwegs = { batch, settings: withSettings };
    try {
      if (withSettings && this.ungeprueft) await this.einstellungenPruefen();
      const gesendet = withSettings ? JSON.parse(JSON.stringify(this.data.settings)) : null;
      const body = { aenderungen: batch.map((p) => ({ liste: p.liste, id: p.id, wert: p.wert })) };
      if (gesendet) body.settings = gesendet;
      const r = await api('POST', '/api/lernen/fortschritt', body);
      const others = r.rev !== (this.rev || 0) + 1;
      if (!others) this.rev = r.rev; // sonst bleibt die alte Nummer, bis der Abgleich das Fehlende geholt hat
      if (gesendet) this.basis = gesendet;
      this.unterwegs = null;
      if (this.note.startsWith('Offline')) this.note = '';
      this.inflight = false;
      if (others) this.sync(true);
    } catch (e) {
      // zurücklegen, neuere Änderungen gehen vor
      for (const p of batch) if (!this.pending.has(`${p.liste}/${p.id}`)) this.pending.set(`${p.liste}/${p.id}`, p);
      if (withSettings) this.pendingSettings = true;
      this.inflight = false;
      this.unterwegs = null;
      this.ungeprueft = true;
      if (e.status === 401) return this.expired();
      this.note = e.status === 413 ? e.message : 'Offline: Änderungen werden gespeichert, sobald der Server wieder erreichbar ist.';
      this.schedule(15000);
    }
    this.emit();
    if (this.pending.size || this.pendingSettings) this.schedule();
    else this.writeCache();
  }

  // Der Server ersetzt die Einstellungen als Ganzes. Hat ein anderes Gerät sie inzwischen geändert (Serie, XP, Truhen),
  // gilt seine Fassung und nur das hier Geänderte kommt dazu.
  async einstellungenPruefen() {
    const st = await api('GET', '/api/lernen/stand');
    if (st.fortschritt !== this.rev) {
      const f = await api('GET', '/api/lernen/fortschritt');
      const neu = einstellungenNachtragen(f.settings || {}, this.data.settings, this.basis || {});
      this.applyFortschritt(f);
      this.data.settings = neu;
    }
    this.ungeprueft = false;
  }

  // Auf Änderungen anderer Geräte und neue/korrigierte Aufgaben prüfen.
  async sync(force) {
    if (this.mode !== 'server' || this.syncing) return;
    this.syncing = true;
    try {
      const st = await api('GET', '/api/lernen/stand');
      let changed = false;
      if ((st.offen || 0) !== this.offen) {
        this.offen = st.offen || 0;
        changed = true;
      }
      if (st.spiele !== this.spiele) {
        this.spiele = st.spiele;
        changed = true;
      }
      if (st.moodle !== undefined && this.konto && st.moodle !== !!this.konto.moodle) {
        this.konto = { ...this.konto, moodle: st.moodle }; // Admin hat den Moodle-Bereich frei- oder abgeschaltet
        await inhalteNeuLaden();
        changed = true;
      }
      if (st.inhalte !== undefined && st.inhalte !== this.inhaltStand) {
        if (this.inhaltStand !== undefined) await inhalteNeuLaden();
        this.inhaltStand = st.inhalte;
      }
      if ((force || st.fortschritt !== this.rev) && !this.pending.size && !this.pendingSettings && !this.inflight) {
        const f = await api('GET', '/api/lernen/fortschritt');
        // Inzwischen hier etwas geändert: nicht überschreiben, der nächste Abgleich holt es nach
        if (!this.pending.size && !this.pendingSettings && !this.inflight) {
          this.applyFortschritt(f);
          this.korrekturOffen = true; // erst mit den passenden Aufgaben prüfen, sonst setzt eine alte Fassung „zuletzt gesehen“ zurück
          changed = true;
        }
      } else if (st.fortschritt === this.rev) this.ungeprueft = false;
      if (st.aufgaben !== this.taskStand || Date.now() - this.aufgabenZeit > AUFGABEN_ALT_MS) {
        this.setTasks(await api('GET', '/api/lernen/aufgaben'));
        changed = true;
      }
      if (this.korrekturOffen && !this.ungeprueft) this.checkCorrections();
      if (this.note.startsWith('Offline') && !this.pending.size) {
        this.note = '';
        changed = true;
      }
      if (changed) {
        this.emit();
        this.writeCache();
      }
    } catch (e) {
      if (e.status === 401) this.expired();
    } finally {
      this.syncing = false;
    }
  }

  expired() {
    forgetToken();
    clearInterval(this.timer);
    this.mode = 'login';
    this.loginNote = 'Die Anmeldung ist abgelaufen. Bitte neu anmelden.';
    this.emit();
  }

  // Das Konto gibt es auf dem Server nicht mehr: abmelden und den Stand auf diesem Gerät löschen
  async kontoGeloescht() {
    forgetToken();
    clearInterval(this.timer);
    this.mode = 'login';
    this.pending.clear();
    this.pendingSettings = false;
    await this.clearCache();
    this.loginNote = 'Dein Konto ist gelöscht.';
    this.emit();
  }

  async readCache() {
    if (speicher.speicherDa()) {
      try {
        const [stand, aufgaben] = await Promise.all([speicher.lesen('stand'), speicher.lesen('aufgaben')]);
        if (stand && aufgaben) return { ...JSON.parse(stand), ...JSON.parse(aufgaben) };
      } catch (e) {
        /* dann ohne */
      }
    }
    // Bis 0.24.0 lag er im localStorage
    try {
      const keys = Object.keys(localStorage).filter((k) => k.startsWith(CACHE_KEY));
      const raw = keys.length === 1 ? localStorage.getItem(keys[0]) : null;
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  writeCache() {
    if (this.mode !== 'server' || !this.konto) return;
    clearTimeout(this.cacheTimer);
    this.cacheTimer = setTimeout(() => this.sichern(), 1000);
  }

  async sichern() {
    clearTimeout(this.cacheTimer);
    if (this.mode !== 'server' || !this.konto || marke(token()) !== this.marke) return;
    const weg = this.unterwegs || { batch: [], settings: false }; // noch nicht bestätigt: gilt als offen
    const pendingSettings = this.pendingSettings || weg.settings;
    const pending = [...new Map([...weg.batch, ...this.pending.values()].map((p) => [`${p.liste}/${p.id}`, p])).values()];
    const stand = { marke: this.marke, konto: this.konto, freigabe: this.freigabe, superAdmin: this.superAdmin, berufe: this.berufe, selbst: this.selbst, rev: this.rev, data: this.data, basis: pendingSettings ? this.basis : undefined, pending, pendingSettings };
    const aufgaben = () => ({ tasks: this.tasks, korrekturen: this.korrekturen.slice(-50), meineSterne: this.meineSterne, taskStand: this.taskStand, aufgabenZeit: this.aufgabenZeit });
    try {
      if (speicher.speicherDa()) {
        const neu = this.aufgabenNeu;
        this.aufgabenNeu = false;
        try {
          await Promise.all([neu && speicher.schreiben('aufgaben', JSON.stringify(aufgaben())), speicher.schreiben('stand', JSON.stringify(stand))]);
        } catch (e) {
          this.aufgabenNeu = this.aufgabenNeu || neu;
          throw e;
        }
        this.alterCacheWeg();
      } else {
        this.alterCacheWeg(CACHE_KEY + this.konto.id);
        localStorage.setItem(CACHE_KEY + this.konto.id, JSON.stringify({ ...stand, ...aufgaben() }));
      }
    } catch (e) {
      /* Speicher voll: Server hat ohnehin alles */
    }
  }

  alterCacheWeg(ausser) {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith(CACHE_KEY) && k !== ausser) localStorage.removeItem(k);
    } catch (e) {
      /* egal */
    }
  }

  async clearCache() {
    clearTimeout(this.cacheTimer);
    this.alterCacheWeg();
    if (speicher.speicherDa()) await speicher.leeren().catch(() => {});
  }

  // Änderungen an Aufgaben, Lexikon und Moodle-Links (nur Admins) landen im Meldungen-Pool
  // und gelten für alle, sobald ein Admin sie freigibt. Zurück kommt der Eintrag im Pool.
  // meldung: id eines offenen Eintrags, der damit überarbeitet wird.
  async einreichen(method, pfad, body) {
    if (!this.freigabe) throw new Error(SERVER_ALT);
    const r = await api(method, '/api/lernen/' + pfad, body);
    while (this.syncing) await new Promise((ok) => setTimeout(ok, 50)); // ein laufender Abgleich kennt die Änderung noch nicht
    await this.sync();
    return r;
  }

  korrigiere(id, aufgabe, { notiz = '', zuruecksetzen = true, meldung } = {}) {
    return this.einreichen('PUT', 'aufgaben/' + encodeURIComponent(id), { aufgabe, notiz, zuruecksetzen, meldung });
  }

  neueAufgabe(aufgabe, { notiz = '', meldung } = {}) {
    return this.einreichen('POST', 'aufgaben', { aufgabe, notiz, meldung });
  }

  verbergen(t) {
    const pfad = 'aufgaben/' + encodeURIComponent(t.id);
    return t.verborgen ? this.einreichen('POST', pfad + '/wiederherstellen', {}) : this.einreichen('DELETE', pfad, {});
  }

  lexikonAendern(eintrag, { notiz = '', meldung } = {}) {
    return this.einreichen('POST', 'lexikon', { eintrag, notiz, meldung });
  }

  freigeben(id, opts = {}) {
    return this.einreichen('POST', `meldungen/${id}/freigeben`, opts);
  }

  ablehnen(id, grund = '') {
    return this.einreichen('POST', `meldungen/${id}/ablehnen`, { grund });
  }

  // Fehlermeldung zu einer Server-Aufgabe, optional mit Korrekturvorschlag {q, a, options, erkl, quelle}.
  async melden(it, text, vorschlag) {
    return api('POST', '/api/lernen/meldungen', { aufgabe: it.id, q: it.q, text: text || '', ...(vorschlag ? { vorschlag } : {}) });
  }

  // Anonyme Kalibrierung (nur mit Zustimmung, settings.modell.teilen): Aufgabe, Antwortqualität,
  // Zeit und Kompetenz-Schätzung, ohne Konto. Der Server rechnet daraus die Schwierigkeit jeder Aufgabe.
  kalibrieren(e) {
    if (this.mode !== 'server') return;
    this.kalib = [...(this.kalib || []), e].slice(-500);
    clearTimeout(this.kalibTimer);
    this.kalibTimer = setTimeout(() => this.sendeKalibrierung(), 5000);
  }

  async sendeKalibrierung() {
    const batch = this.kalib || [];
    if (!batch.length) return;
    this.kalib = [];
    try {
      await api('POST', '/api/lernen/kalibrierung', { antworten: batch });
    } catch (e) {
      // Alter Server ohne Kalibrierung (404): verwerfen. Sonst später noch einmal.
      if (e.status !== 404) {
        this.kalib = [...batch, ...(this.kalib || [])].slice(-500);
        this.kalibTimer = setTimeout(() => this.sendeKalibrierung(), 60000);
      }
    }
  }

  async bewerten(id, sterne) {
    const alt = this.meineSterne[id];
    this.meineSterne = { ...this.meineSterne, [id]: sterne || undefined };
    this.aufgabenNeu = true;
    this.emit();
    try {
      const t = await api('POST', '/api/lernen/aufgaben/' + encodeURIComponent(id) + '/bewertung', { sterne });
      this.tasks = this.tasks.map((x) => (x.id === id ? { ...t, server: true } : x));
      this.aufgabenNeu = true;
      this.writeCache();
      this.emit();
    } catch (e) {
      this.meineSterne = { ...this.meineSterne, [id]: alt };
      this.emit();
      throw e;
    }
  }

  // verbergen, zeigen: ids von Aufgaben, die mit der Freigabe verschwinden oder wieder erscheinen (Server ab 0.14.0)
  importieren(items, notiz = '', { verbergen, zeigen } = {}) {
    return this.einreichen('POST', 'aufgaben/import', { aufgaben: items, notiz, ...(verbergen ? { verbergen } : {}), ...(zeigen ? { zeigen } : {}) });
  }

  darfAendern(t) {
    return !!(this.konto && t && t.server && this.konto.rolle === 'admin');
  }
}

export function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
