// App-Symbol je Beruf, läuft im <head> vor allem anderen (build.mjs setzt den Text und die Bilder ein).
// Der Browser liest Favicon, Apple-Symbol und Manifest teils schon beim Laden. Darum gilt hier gleich der gemerkte Beruf,
// src/symbol.js ruft ppSymbol später mit dem wirklichen auf. Ältere Server übersehen ?beruf= und liefern das normale Manifest.
(function () {
  var BILDER = '/*SYMBOLE*/';
  var normal = {};
  window.ppSymbol = function (beruf) {
    var b = BILDER[beruf] || {};
    ['icon', 'apple-touch-icon', 'manifest'].forEach(function (rel) {
      var el = document.querySelector('link[rel="' + rel + '"]');
      if (!el) return;
      if (!normal[rel]) normal[rel] = el.getAttribute('href');
      var neu = rel === 'manifest' && BILDER[beruf] ? normal[rel] + '?beruf=' + beruf : b[rel] || normal[rel];
      if (el.getAttribute('href') !== neu) el.setAttribute('href', neu);
    });
  };
  try {
    var gemerkt = localStorage.getItem('pruefungsplaner:symbol');
    if (gemerkt) window.ppSymbol(gemerkt);
    window.ppSymbol.geladen = gemerkt; // mit diesem Symbol kam die Seite (src/symbol.js)
  } catch (e) { /* ohne localStorage erst mit der App */ }
})();
