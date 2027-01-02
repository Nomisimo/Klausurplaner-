// Brücke der Android-App (Capacitor), läuft vor der App. scripts/android-web.mjs setzt sie in
// dist/android/index.html ein und ersetzt __VERSION__ und __PLAY__. Die App sieht window.ppDesktop wie bei der
// PC-App (Server-Adresse beim ersten Anmelden, Hinweis auf neue Versionen) und dazu android: true.
// HTTP geht direkt per fetch (der Planer-Server erlaubt CORS), Links nach außen öffnet Android im Browser.
//
// Anmeldung über Zitadel (wenn der Server sie anbietet, GET <server>/lernen/app-info):
//  1. Die App merkt sich ein Zufalls-Geheimnis und öffnet <server>/lernen/anmelden?app=<SHA-256 davon>
//     in einem Browser-Fenster (Custom Tab).
//  2. Nach der Anmeldung springt der Server zurück: dev.pruefungsplaner://anmeldung?code=…
//  3. Die App tauscht Code + Geheimnis bei POST <server>/lernen/app-token gegen ihr Token.
(function () {
  var VERSION = '__VERSION__';
  // Fassung für Google Play: Updates kommen nur von dort, Google verbietet es, neue Versionen selbst anzubieten.
  var PLAY = '__PLAY__' === 'ja';
  var RELEASES = 'https://github.com/Nomisimo/Klausurplaner-/releases';
  var API = 'https://api.github.com/repos/Nomisimo/Klausurplaner-/releases';
  var K = { server: 'pruefungsplaner:server', token: 'pruefungsplaner:token', lokal: 'pruefungsplaner:ohne-server', offen: 'pruefungsplaner:app-anmeldung' };
  var cap = function () { return window.Capacitor; };
  var zurueckAn = null;

  var b64url = function (bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  var basis = function (u) {
    var s = String(u || '').trim().replace(/\/+$/, '').replace(/\/lernen$/, '');
    if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s;
    return s;
  };
  var mitZeit = function (ms, p) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('Zeitüberschreitung')); }, ms); })]);
  };

  // Rücksprung aus dem Browser: Code gegen Token tauschen, dann App neu laden
  var erledigt = {};
  function ruecksprung(url) {
    var m = /^dev\.pruefungsplaner:\/\/anmeldung\?(?:.*&)?code=([\w-]+)/.exec(String(url || ''));
    if (!m || erledigt[m[1]]) return;
    erledigt[m[1]] = true;
    try { cap().nativePromise('Browser', 'close', {}).catch(function () {}); } catch (e) { /* schon zu */ }
    var offen = null;
    try { offen = JSON.parse(localStorage.getItem(K.offen) || 'null'); } catch (e) { /* kaputt */ }
    localStorage.removeItem(K.offen);
    if (!offen || !offen.server || !offen.geheim || Date.now() - offen.zeit > 30 * 60 * 1000) {
      alert('Die Anmeldung ist abgelaufen. Bitte nochmal „Anmelden“ antippen.');
      return;
    }
    mitZeit(20000, fetch(offen.server + '/lernen/app-token', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: m[1], geheim: offen.geheim }),
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.token) throw new Error(d.error || 'Fehler ' + r.status); return d; }); }))
      .then(function (d) {
        localStorage.setItem(K.server, offen.server);
        localStorage.setItem(K.token, d.token);
        localStorage.removeItem(K.lokal);
        location.reload();
      })
      .catch(function (e) { alert('Anmeldung fehlgeschlagen: ' + e.message); });
  }

  setTimeout(function warte() {
    var c = cap();
    if (!c || !c.addListener) return setTimeout(warte, 50);
    c.addListener('App', 'appUrlOpen', function (d) { ruecksprung(d && d.url); });
    c.nativePromise('App', 'getLaunchUrl', {}).then(function (d) { ruecksprung(d && d.url); }).catch(function () {});
  }, 0);

  // Neuestes Release ohne die GitHub-API: github.com/…/releases/latest leitet auf …/releases/tag/v<version> um.
  // Die Seite erlaubt kein fetch aus der App (CORS), deshalb über das native HTTP von Capacitor.
  function umleitung(url) {
    return mitZeit(15000, cap().nativePromise('CapacitorHttp', 'request', { url: url, method: 'GET', disableRedirects: true, connectTimeout: 10000, readTimeout: 10000 }))
      .then(function (r) {
        var h = r.headers || {};
        var k = Object.keys(h).find(function (x) { return /^location$/i.test(x); });
        return { status: r.status, ziel: k ? String(h[k]) : '' };
      });
  }
  function ohneApi() {
    return umleitung(RELEASES + '/latest').then(function (r) {
      var m = /\/releases\/tag\/(v[\w.-]+)$/.exec(r.ziel);
      if (!m) throw new Error('GitHub: ' + r.status);
      var name = 'Pruefungsplaner-' + m[1].slice(1) + '-android.apk';
      var url = RELEASES + '/download/' + m[1] + '/' + name;
      // Gibt es die APK, leitet GitHub zum Download weiter, sonst 404
      return umleitung(url).then(function (a) {
        if (a.status !== 404 && !a.ziel) throw new Error('GitHub: ' + a.status);
        return [{ tag_name: m[1], html_url: RELEASES + '/tag/' + m[1], assets: a.ziel ? [{ name: name, browser_download_url: url }] : [] }];
      });
    });
  }

  window.ppDesktop = {
    desktop: true,
    android: true,
    play: PLAY,
    version: function () { return Promise.resolve(VERSION); },
    // App-Symbol zum Beruf. Android wechselt es, sobald die App in den Hintergrund geht (AppSymbol.java).
    symbol: function (beruf) {
      var c = cap();
      if (c && c.nativePromise) c.nativePromise('AppSymbol', 'setze', { beruf: beruf }).catch(function () {});
    },
    // Release-Liste oder null. Ohne Anmeldung erlaubt die GitHub-API nur 60 Anfragen je Stunde und IP-Adresse,
    // und im Mobilfunk teilen sich viele Handys eine. Klappt sie nicht, geht es ohne API weiter.
    fetchReleases: function () {
      if (PLAY) return Promise.resolve([]);
      return mitZeit(15000, fetch(API + '?per_page=20', { headers: { Accept: 'application/vnd.github+json' } })
        .then(function (r) { if (!r.ok) throw new Error('GitHub-API: ' + r.status); return r.json(); })
        .then(function (l) { if (!Array.isArray(l)) throw new Error('GitHub-API: keine Liste'); return l; }))
        .catch(ohneApi)
        .catch(function () { return null; });
    },
    checkForUpdates: function () { return Promise.resolve({ auto: false, mac: false }); },
    // Lädt die APK (Adresse aus der Release-Liste) im Browser, danach antippen und installieren. Sonst die Release-Seite.
    installUpdate: function (apk) { if (!PLAY) location.href = apk || RELEASES; },
    onUpdateStatus: function () { return function () {}; },

    // Zurück-Geste: fn schließt das Oberste in der App und sagt, ob etwas offen war. Sonst geht die App in den Hintergrund.
    zurueck: function (fn) {
      (function warte() {
        var c = cap();
        if (!c || !c.addListener) return setTimeout(warte, 50);
        c.addListener('App', 'backButton', function () { if (!fn()) c.nativePromise('App', 'minimizeApp', {}).catch(function () {}); });
      })();
    },
    // Ist nichts offen, übernimmt Android die Geste selbst und zeigt dabei schon den Startbildschirm
    zurueckAn: function (an) {
      var c = cap();
      if (an === zurueckAn || !c || !c.nativePromise) return;
      zurueckAn = an;
      c.nativePromise('App', 'toggleBackButtonHandler', { enabled: an }).catch(function () {});
    },

    // Bietet der Server die Anmeldung über Zitadel an? → Text für den Knopf oder null
    zitadelInfo: function (url) {
      var s = basis(url);
      if (!s || (PLAY && !/^https:/i.test(s))) return Promise.resolve(null);
      return mitZeit(8000, fetch(s + '/lernen/app-info').then(function (r) { return r.ok ? r.json() : null; }))
        .then(function (d) { return d && d.zitadel ? String(d.knopf || 'Mit Zitadel anmelden') : null; })
        .catch(function () { return null; });
    },
    // Öffnet die Zitadel-Anmeldung im Browser-Fenster; zurück geht es über ruecksprung()
    zitadelAnmelden: function (url) {
      var s = basis(url);
      var geheim = b64url(crypto.getRandomValues(new Uint8Array(32)));
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(geheim)).then(function (h) {
        localStorage.setItem(K.offen, JSON.stringify({ server: s, geheim: geheim, zeit: Date.now() }));
        return cap().nativePromise('Browser', 'open', { url: s + '/lernen/anmelden?app=' + b64url(new Uint8Array(h)) });
      });
    },
  };
})();
