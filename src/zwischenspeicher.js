// Gespeicherter Stand vom Server auf diesem Gerät (IndexedDB), damit die App sofort und ohne Netz startet.
// Im localStorage passt er nicht mehr: Safari erlaubt dort rund 5 MB, allein die Aufgaben sind fast so groß.
// Zwei Einträge: „stand“ (Konto, Lernstand, offene Änderungen) ändert sich ständig, „aufgaben“ nur bei neuen Fassungen.
const DB = 'pruefungsplaner';
const LAGER = 'server-cache';
const FRIST = 2000; // iOS lässt das Öffnen der Datenbank selten hängen, dann geht es ohne weiter

let offen = null;
let kette = Promise.resolve();

const mitFrist = (p, ms) => Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(new Error('IndexedDB antwortet nicht')), ms))]);

const oeffnen = () =>
  (offen ||= new Promise((ok, nein) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(LAGER);
    r.onsuccess = () => {
      // Das Betriebssystem kann die Verbindung im Hintergrund schließen: beim nächsten Zugriff neu öffnen
      r.result.onclose = () => (offen = null);
      r.result.onversionchange = () => (r.result.close(), (offen = null));
      ok(r.result);
    };
    r.onerror = () => nein(r.error);
  }).catch((e) => {
    offen = null;
    throw e;
  }));

async function zugriff(art, tun) {
  for (let versuch = 0; ; versuch++) {
    const db = await oeffnen();
    try {
      return await new Promise((ok, nein) => {
        const t = db.transaction(LAGER, art);
        const r = tun(t.objectStore(LAGER));
        t.oncomplete = () => ok(r && r.result);
        t.onabort = t.onerror = () => nein(t.error);
      });
    } catch (e) {
      if (versuch || !e || e.name !== 'InvalidStateError') throw e;
      offen = null;
    }
  }
}

// Der Reihe nach, damit Löschen, Schreiben und Lesen sich nicht überholen
const nacheinander = (fn) => {
  const p = kette.then(fn);
  kette = mitFrist(p, FRIST).catch(() => {});
  return p;
};

export const speicherDa = () => typeof indexedDB !== 'undefined';
export const lesen = (name) => mitFrist(nacheinander(() => zugriff('readonly', (l) => l.get(name))), FRIST);
export const schreiben = (name, wert) => nacheinander(() => zugriff('readwrite', (l) => void l.put(wert, name)));
export const leeren = () => nacheinander(() => zugriff('readwrite', (l) => void l.clear()));
