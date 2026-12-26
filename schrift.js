// Namen ziehen sich in die Breite wie auf einer Landkarte:
// Jede Zeile bekommt über die Breitenachse der Schrift (wdth 50–150) genau die Breite des Feldes.
const Schrift = (() => {
  let z = '', familie = () => `"Anybody Variable",${z ? `"${z}",` : ''}"Arial Black",sans-serif`; const STUFEN = [50, 100, 150], GEW = 820;
  let messer, cache = new Map();
  const wv = (w) => `"wdth" ${w.toFixed(1)},"wght" ${GEW}`;
  function breiten(t) {
    if (cache.has(t)) return cache.get(t);
    if (!messer) { const kasten = document.createElement('div'); kasten.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;visibility:hidden'; messer = document.createElement('span'); messer.style.cssText = `display:inline-block;white-space:pre;font:${GEW} 100px/1 sans-serif`; kasten.append(messer); document.body.append(kasten); }
    messer.style.fontFamily = familie(); messer.textContent = t;
    const b = STUFEN.map(w => { messer.style.fontVariationSettings = wv(w); return messer.getBoundingClientRect().width / 100; });
    cache.set(t, b); return b;
  }
  // Umbrüche: an Leerzeichen und nach Bindestrichen, möglichst gleich lange Zeilen
  function teile(t, n) {
    const w = t.replace(/-( ?)/g, (m, s) => s ? '-\n\u0001' : '-\n').split(/\s+/).filter(Boolean).map(x => x.replace('\u0001', ' '));
    if (n === 1) return [t]; if (w.length < n) return null;
    let best = null, wert = 1e9;
    const fuege = a => a.reduce((s, x) => s + (s && !s.endsWith('-') ? ' ' : '') + x, '');
    (function r(i, z) {
      if (z.length === n - 1) { const f = [...z, fuege(w.slice(i))], m = Math.max(...f.map(x => breiten(x)[0])); if (m < wert) { wert = m; best = f; } return; }
      for (let j = i + 1; j <= w.length - (n - 1 - z.length); j++) r(j, [...z, fuege(w.slice(i, j))]);
    })(0, []);
    return best;
  }
  function setze(el, text, B, H, feder = true) {
    const LH = .86; let wahl = null;
    for (let n = 1; n <= 3; n++) {
      const z = teile(text, n); if (!z) break;
      const f = Math.min(H / (n * LH), ...z.map(x => B / breiten(x)[0]));
      const wert = f * Math.sqrt(n); if (!wahl || wert > wahl.wert * 1.05) wahl = {z, f, wert};
    }
    el.style.fontFamily = familie(); const {z, f} = wahl, ziel = z.map(x => {
      const b = breiten(x).map(v => v * f), W = B * .997;
      if (b[2] <= W) return 150; if (W <= b[0]) return 50;
      return W < b[1] ? 50 + 50 * (W - b[0]) / (b[1] - b[0]) : 100 + 50 * (W - b[1]) / (b[2] - b[1]);
    });
    const alt = el.dataset.t === text;
    el.dataset.t = text; el.setAttribute('aria-label', text); el.style.fontSize = f + 'px';
    if (!alt || el.children.length !== z.length) el.replaceChildren(...z.map(x => { const s = document.createElement('span'); s.textContent = x; s.setAttribute('aria-hidden', 'true'); if (feder) s.style.fontVariationSettings = wv(50); return s; }));
    if (!alt && feder) el.getBoundingClientRect();
    [...el.children].forEach((s, i) => { s.textContent = z[i]; s.style.fontVariationSettings = wv(ziel[i]); });
    return f * LH * z.length;
  }
  return {zeichen(f = '') { if (f !== z) { z = f; cache.clear(); } }, setze, neuMessen() { cache.clear(); }, bereit: () => Promise.race([document.fonts.load(`${GEW} 40px "Anybody Variable"`, 'Äf'), new Promise(r => setTimeout(r, 3000))]).catch(() => {})};
})();
