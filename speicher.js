// Lernstand: pro Thema (laender, später hauptstaedte, flaggen …) je Eintrag [Stufe 0–4, Zeitpunkt].
// Liegt nur im Browser. Umziehen lässt er sich als Datei, siehe github.js.
const Speicher = (() => {
  const KEY = 'rundum-v1'; let s = {stand: {laender: {}}, ton: true, zuletzt: 'afrika', thema: 'laender', lang: false};
  try { const g = JSON.parse(localStorage.getItem(KEY)); if (g) s = {...s, ...g, stand: {laender: {}, ...g.stand}}; } catch {}
  let ref = null, sicher = false, uhr, schreibt = false, offen = false, hoerer = () => {};
  const lokal = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const gueltig = v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
  function mische(fern) { // neuerer Zeitpunkt gewinnt
    let neu = false, voraus = false;
    for (const th of new Set([...Object.keys(s.stand), ...Object.keys(fern || {})])) {
      const a = s.stand[th] ??= {}, b = (fern || {})[th] || {};
      for (const k in b) if (gueltig(b[k]) && (!a[k] || a[k][1] < b[k][1])) { a[k] = [...b[k]]; neu = true; }
      for (const k in a) if (!gueltig(b[k]) || b[k][1] < a[k][1]) voraus = true;
    }
    return {neu, voraus};
  }
  async function hoch() {
    if (!ref || !sicher) return; if (schreibt) { offen = true; return; }
    schreibt = true;
    try { await ref.set({v: 1, stand: JSON.parse(JSON.stringify(s.stand))}); } catch (e) { console.warn('Lernstand nicht gespeichert', e); }
    schreibt = false; if (offen) { offen = false; hoch(); }
  }
  const spaeter = () => { clearTimeout(uhr); uhr = setTimeout(hoch, 900); };
  const verbinde = () => {}; // kein Konto, kein Abgleich
  addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(uhr); hoch(); } });
  return {
    get s() { return s; }, lokal, mische, verbinde, wennNeu(f) { hoerer = f; }, get fern() { return sicher; },
    stufe: (id, th = 'laender') => s.stand[th]?.[id]?.[0], wann: (id, th = 'laender') => s.stand[th]?.[id]?.[1] || 0,
    merke(id, n, th = 'laender') { (s.stand[th] ??= {})[id] = [Math.max(0, Math.min(4, n)), Date.now()]; lokal(); spaeter(); },
    leere() { for (const th in s.stand) for (const id in s.stand[th]) s.stand[th][id] = [-1, Date.now()]; lokal(); spaeter(); },
  };
})();
