// Kleine Holzstab-Klänge, direkt im Browser erzeugt. Eine Serie steigt die Tonleiter hoch.
const Ton = (() => {
  let ac; const LEITER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const los = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch {} };
  function stab(f, t = 0, l = .16, d = .38) {
    if (!Speicher.s.ton) return; los(); if (!ac) return; const n = ac.currentTime + t;
    [[1, l], [3.93, l * .25]].forEach(([m, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .004); g.gain.exponentialRampToValueAtTime(.0001, n + d / Math.sqrt(m)); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); });
  }
  const h = i => 392 * 2 ** (i / 12);
  return {
    gut(serie) { const i = Math.min(serie, 8); stab(h(LEITER[i])); stab(h(LEITER[i + 2]), .08); },
    falsch() { stab(147, 0, .2, .2); stab(139, .07, .16, .22); },
    ende(q) { [0, 4, 7, 12].slice(0, q > .5 ? 4 : 3).forEach((x, i) => stab(h(x), i * .1)); },
    klick() { stab(784, 0, .05, .09); },
  };
})();
