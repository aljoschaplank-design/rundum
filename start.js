// Lädt als Erstes: Ergänzungen für ältere Browser und eine klare Meldung, falls der Start scheitert. Bewusst in altem JavaScript.
(function () {
  function at(i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }
  [Array, String].forEach(function (T) { if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', {value: at, writable: true, configurable: true}); });
  var text = '';
  function zeige(t) { if (text) return; text = t; schreibe(); }
  function schreibe() { var el = document.getElementById('lade'); if (el && text) el.textContent = text; }
  window.addEventListener('error', function (e) {
    var q = e.target, u = q && q !== window && q.tagName === 'SCRIPT' && q.src;
    if (u) zeige('Die Datei „' + u.split('?')[0].split('/').pop() + '“ konnte nicht geladen werden. Lade die Seite neu. Hilft das nicht, fehlt sie auf dem Server.');
    else if (e.message) zeige('Der Start ist fehlgeschlagen. Aktualisiere den Browser oder das Betriebssystem. Technischer Grund: ' + e.message + ' (' + String(e.filename || '').split('?')[0].split('/').pop() + ', Zeile ' + e.lineno + ')');
  }, true);
  window.addEventListener('unhandledrejection', function (e) { zeige('Der Start ist fehlgeschlagen. Technischer Grund: ' + (e.reason && e.reason.message || e.reason)); });
  document.addEventListener('DOMContentLoaded', schreibe);
  setTimeout(function () { zeige('Das Laden dauert ungewöhnlich lange. Prüfe die Verbindung und lade die Seite neu.'); }, 20000);
})();
