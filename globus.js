// Der Globus: zeichnen, drehen, zoomen, antippen. Weiß nichts vom Spiel;
// fragt nur über G.stil(id), wie ein Land aussehen soll.
const G = (() => {
  const cv = document.getElementById('globus'), cx = cv.getContext('2d'), RAD = Math.PI / 180;
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  let W = 0, H = 0, dpr = 1, L = {}, liste = [], grob = {}, fein = null;
  const v = {lon: 18, lat: 3, r: 200, x: 0, y: 0};       // Blick: Mitte, Radius in px, Ort auf dem Schirm
  let farb = null, farbZiel = null, farbT = 0, farbAlt = null, muster = {};
  let flug = null, schwung = null, bild = 0, bewegt = 0, puls = null, federn = [], schilder = [], blitz = null;
  const proj = d3.geoOrthographic().clipAngle(90), pfad = d3.geoPath(proj, cx);
  const netz = d3.geoGraticule().step([15, 15])();
  const api = {stil: () => 'aktiv', orte: () => [], leinen: [], nadeln: [], schrift: '', ebene: null, verdeckt: [], gezoomt() {}, antippen() {}, gedreht() {}, losgelassen() {}, minR: 80, maxR: 9000, frei: true, v,
    get laender() { return L; }, get liste() { return liste; }};

  // Sichtbar sind alle Länder, oder statt eines geöffneten Landes seine Teile
  const zeigt = l => l.ebene ? l.ebene === api.ebene : !api.verdeckt.includes(l.id), seen = {}, zusatz = {};
  function dazu(orte, karte, land) { for (const o of orte) { o.c = xyz(o.huelle[0], o.huelle[1]); L[o.id] = o; liste.push(o); } const t = Object.fromEntries(topojson.feature(karte, karte.objects.l).features.map(f => [f.id, f])); Object.assign(zusatz, t);
    // In Bewegung reicht eine gröbere Naturkarte, das hält Handys flüssig
    const duenn = r => r.length < 40 ? r : r.filter((_, i) => i % 4 === 0 || i === r.length - 1), g = land === 'natur' ? Object.fromEntries(Object.entries(t).map(([k, x]) => { const {type, coordinates: c} = x.geometry; return [k, {...x, geometry: {type, coordinates: type === 'LineString' ? duenn(c) : type === 'MultiPolygon' ? c.map(p => p.map(duenn)) : c.map(duenn)}}]; })) : t; Object.assign(grob, g); if (fein) Object.assign(fein, t); if (karte.objects.s) seen[land] = topojson.feature(karte, karte.objects.s); neu(); }

  // ---- Farben
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), css = c => `rgb(${c.map(Math.round)})`;
  function faerbe(f, sofort) { const z = Object.fromEntries(Object.entries(f).map(([k, h]) => [k, rgb(h)])); farbAlt = farb || z; farbZiel = z; farbT = sofort || ruhig.matches ? 0 : performance.now(); if (!farbT) { farb = z; muster = {}; } neu(); }
  function farbSchritt(t) { if (!farbT) return; const p = Math.min(1, (t - farbT) / 450), e = 1 - (1 - p) ** 3; farb = {}; for (const k in farbZiel) farb[k] = farbZiel[k].map((b, i) => farbAlt[k][i] + (b - farbAlt[k][i]) * e); muster = {}; if (p === 1) farbT = 0; }
  function streifen(art) {
    if (muster[art]) return muster[art];
    const n = Math.round(7 * dpr), k = document.createElement('canvas'); k.width = k.height = n; const c = k.getContext('2d');
    c.fillStyle = css(farb.aktiv); c.fillRect(0, 0, n, n);
    if (art === 'halb') { c.strokeStyle = css(farb.gut); c.lineWidth = n * .36; c.beginPath(); for (const o of [-n, 0, n]) { c.moveTo(o - 2, n + 2); c.lineTo(o + n + 2, -2); } c.stroke(); }
    else { c.fillStyle = css(farb.tafel); for (const [x, y] of [[.25, .25], [.75, .75]]) { c.beginPath(); c.arc(x * n, y * n, n * .13, 0, 7); c.fill(); } }
    const m = cx.createPattern(k, 'repeat'); m.setTransform?.(new DOMMatrix().scale(1 / dpr)); return muster[art] = m;
  }
  const misch = (a, b, t) => css(a.map((x, i) => x + (b[i] - x) * t));
  // Natur: Gebirge mit Zacken, Wüsten mit Punkten, Wasser als Fläche oder Linie
  function naturMuster(typ, s) {
    const k0 = typ + s; if (muster[k0]) return muster[k0];
    if (typ === 'Meer' && (s === 'gut' || s === 'halb')) { // Meere bleiben Wasser: nur schraffiert statt voll gefärbt
      const n = Math.round(10 * dpr), k = document.createElement('canvas'); k.width = k.height = n; const c = k.getContext('2d'); c.fillStyle = css(farb.meer); c.fillRect(0, 0, n, n); c.strokeStyle = css(farb.gut); c.lineWidth = n * (s === 'gut' ? .42 : .13); c.beginPath(); for (const o of [-n, 0, n]) { c.moveTo(o - 2, n + 2); c.lineTo(o + n + 2, -2); } c.stroke();
      const m = cx.createPattern(k, 'repeat'); m.setTransform?.(new DOMMatrix().scale(1 / dpr)); return muster[k0] = m; }
    if (s === 'halb' || s === 'weg') return streifen(s);
    const an = s === 'gut', grund = an ? css(farb.gut) : misch(farb.aktiv, farb.meer, typ === 'Gebirge' ? .34 : .16), zeichen = an ? css(farb.aktiv) : misch(farb.aktiv, farb.tafel, typ === 'Gebirge' ? .72 : .5);
    if (typ === 'See') return muster[k0] = an ? grund : css(farb.meer); if (typ === 'Meer') return muster[k0] = an ? grund : misch(farb.meer, farb.rest, .3);
    const n = Math.round((typ === 'Gebirge' ? 11 : 8) * dpr), k = document.createElement('canvas'); k.width = k.height = n; const c = k.getContext('2d'); c.fillStyle = grund; c.fillRect(0, 0, n, n); c.fillStyle = c.strokeStyle = zeichen;
    if (typ === 'Gebirge') { c.lineWidth = n * .12; c.lineJoin = 'round'; c.beginPath(); c.moveTo(n * .2, n * .74); c.lineTo(n * .5, n * .28); c.lineTo(n * .8, n * .74); c.stroke(); } else for (const [x, y] of [[.25, .25], [.75, .75]]) { c.beginPath(); c.arc(x * n, y * n, n * .1, 0, 7); c.fill(); }
    const m = cx.createPattern(k, 'repeat'); m.setTransform?.(new DOMMatrix().scale(1 / dpr)); return muster[k0] = m;
  }
  const linienfarbe = s => s === 'gut' || s === 'halb' || s === 'frage' ? css(farb.gut) : s === 'weg' || s === 'falsch' ? css(farb.tafel) : css(farb.meer);
  const strich = s => (s === 'aktiv' ? 1.6 : 3) + Math.min(2, v.r / 900);
  function maleNatur(l, F) {
    if (!F[l.id]) return; cx.beginPath(); pfad(F[l.id]);
    if (l.linie) { cx.lineCap = 'round'; cx.strokeStyle = linienfarbe(l.s); cx.lineWidth = strich(l.s); cx.setLineDash(l.s === 'halb' ? [7, 5] : l.s === 'weg' ? [1, 5] : []); cx.stroke(); cx.setLineDash([]); return; }
    cx.fillStyle = naturMuster(l.typ, l.s); cx.fill(); if (l.typ === 'Meer') { cx.strokeStyle = css(farb.meer); cx.lineWidth = 1.4; cx.stroke(); }
  }
  const NFOLGE = {Meer: 0, Wüste: 1, Gebirge: 2, See: 3, Fluss: 4};
  const fuellung = s => s === 'halb' || s === 'weg' ? streifen(s) : css(farb[{rest: 'rest', land: 'aktiv', gut: 'gut', frage: 'gut', falsch: 'tafel'}[s] || 'aktiv']);

  // ---- Zeichnen
  const xyz = (lo, la) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
  const winkel = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / RAD;
  function sichtKappe() { const d = Math.hypot(Math.max(v.x, W - v.x), Math.max(v.y, H - v.y)); return d >= v.r ? 90 : Math.asin(d / v.r) / RAD; }
  const stell = () => proj.scale(v.r).translate([v.x, v.y]).rotate([-v.lon, -v.lat]);
  const istPunkt = l => l.kontinent && !l.linie && !(api.ebene === 'natur' && !l.ebene) && l.flaeche * RAD * v.r < 6;
  const punktR = () => Math.max(api.frei ? 5.5 : 3.4, Math.min(8, v.r / 70));
  function sichtbar(p) { const c = xyz(...p); return winkel(c, xyz(v.lon, v.lat)) < 89 ? proj(p) : null; }

  function male(t) {
    bild = 0; farbSchritt(t); let weiter = !!farbT;
    if (flug) { const p = Math.min(1, (t - flug.t) / flug.d), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      for (const k in flug.zu) v[k] = k === 'r' ? flug.ab.r * (flug.zu.r / flug.ab.r) ** e : flug.ab[k] + (flug.zu[k] - flug.ab[k]) * e;
      bewegt = t; if (p === 1) { const f = flug.fertig; flug = null; norm(); f?.(); } weiter = true; }
    if (schwung) { const dt = Math.min(40, t - schwung.t); schwung.t = t; v.lon -= schwung.x * dt; v.lat = Math.max(-85, Math.min(85, v.lat + schwung.y * dt)); const k = Math.exp(-dt / 250); schwung.x *= k; schwung.y *= k; norm(); bewegt = t; api.gedreht();
      if (Math.hypot(schwung.x, schwung.y) * v.r * RAD < .02) { schwung = null; api.losgelassen(); } weiter = true; }
    if (puls) weiter = true;
    const inBewegung = t - bewegt < 160; if (inBewegung) weiter = true;
    if (!farb || !W) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); stell();
    const {x, y, r} = v, gross = r > Math.hypot(W, H);
    // Skalenring, dreht sich mit
    if (!gross) { cx.strokeStyle = css(farb.tinte); cx.lineWidth = 1.6; cx.beginPath();
      for (let i = 0; i < 72; i++) { const a = (i * 5 - v.lon) * RAD, l = i % 6 ? 5 : 11, c = Math.cos(a), s = Math.sin(a); cx.moveTo(x + c * (r + 7), y + s * (r + 7)); cx.lineTo(x + c * (r + 7 + l), y + s * (r + 7 + l)); } cx.stroke(); }
    cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = css(farb.meer); cx.fill();
    cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.clip();
    proj.precision(1.2); cx.beginPath(); pfad(netz); cx.strokeStyle = css(farb.rest); cx.globalAlpha = .38; cx.lineWidth = .8; cx.stroke(); cx.globalAlpha = 1;
    // Länder nach Stil gebündelt
    const F = fein && (r > 2200 || !inBewegung && r > 260) ? fein : grob; proj.precision(inBewegung ? 1.5 : .6);
    const kap = sichtKappe(), mitte = xyz(v.lon, v.lat), gr = {}, da = [];
    for (const l of liste) { if (!zeigt(l)) continue; if (winkel(l.c, mitte) > kap + l.huelle[2] + 1) continue; const s = l.kontinent ? api.stil(l.id) : 'rest'; l.s = s; if (l.ebene === 'natur' && s === 'rest') continue; da.push(l); if (l.ebene !== 'natur') (gr[s] ??= []).push(l); }
    const na = api.ebene === 'natur' ? da.filter(l => l.ebene === 'natur').sort((a, b) => NFOLGE[a.typ] - NFOLGE[b.typ]) : []; for (const l of na) if (l.typ === 'Meer') maleNatur(l, F); cx.strokeStyle = css(farb.meer); cx.lineWidth = Math.min(1.5, .6 + r / 1400);
    cx.lineJoin = 'round'; cx.strokeStyle = css(farb.meer); cx.lineWidth = Math.min(1.5, .6 + r / 1400);
    // Unterlage des geöffneten Landes, damit an den Nähten kein Meer durchscheint
    if (api.ebene) { cx.beginPath(); for (const id of api.verdeckt) if (F[id]) pfad(F[id]); cx.fillStyle = css(farb.rest); cx.fill(); }
    for (const s in gr) { cx.beginPath(); for (const l of gr[s]) if (F[l.id]) pfad(F[l.id]); cx.fillStyle = fuellung(s); cx.fill(); if (na.length || api.ebene === 'natur') { cx.strokeStyle = s === 'land' ? misch(farb.aktiv, farb.rest, .55) : css(farb.meer); cx.lineWidth = .8; } cx.stroke(); }
    for (const l of na) if (l.typ !== 'Meer') maleNatur(l, F);
    // Kleinstaaten als Punkte
    const pr = punktR();
    for (const l of da) { if (!istPunkt(l) || !api.frei && l.s !== 'gut' && l.s !== 'halb') continue; const p = sichtbar(l.pos); if (!p) continue; cx.beginPath(); cx.arc(p[0], p[1], l.s === 'rest' ? pr * .5 : pr, 0, 7); cx.fillStyle = l.ebene === 'natur' ? naturMuster(l.typ, l.s) : fuellung(l.s); cx.fill(); if (l.s !== 'rest') { cx.strokeStyle = css(farb.tafel); cx.lineWidth = 1.6; cx.stroke(); } }
    // Hervorgehobenes Land
    if (puls && L[puls.id]) umriss(L[puls.id], F, 2.6 + (ruhig.matches ? 0 : 1.6 * Math.sin(t / 190)), t);
    if (blitz) { if (t > blitz.bis) blitz = null; else { const l = L[blitz.id]; flaeche(l, F, css(farb.tafel)); weiter = true; } }
    federn = federn.filter(f => t - f.t < 620);
    for (const f of federn) { weiter = true; const l = L[f.id], p = sichtbar(l.pos); if (!p) continue; const u = (t - f.t) / 620, k = 1 + .22 * Math.sin(u * Math.PI) * (1 - u * .4), h = 7 * Math.sin(u * Math.PI);
      for (const [dx, dy, c] of [[h, h * 1.2, css(farb.tafel)], [-h * .4, -h * .5, l.ebene === 'natur' ? css(farb.gut) : fuellung(api.stil(f.id))]]) { cx.save(); cx.translate(p[0] + dx, p[1] + dy); cx.scale(k, k); cx.translate(-p[0], -p[1]); flaeche(l, F, c); cx.restore(); } }
    if (api.ebene) { const s = seen[api.verdeckt[0]]; if (s) { cx.beginPath(); pfad(s); cx.fillStyle = css(farb.meer); cx.fill(); } }
    // Hauptstädte
    for (const id of api.orte()) { const l = L[id]; if (!l?.stadt || istPunkt(l) || r < 220 && api.orte().length > 9) continue; const p = sichtbar(l.stadt); if (!p) continue; const k = Math.max(3, Math.min(5.5, v.r / 90)); cx.beginPath(); cx.arc(p[0], p[1], k, 0, 7); cx.fillStyle = css(farb.schrift); cx.fill(); cx.lineWidth = k * .55; cx.strokeStyle = css(farb.tafel); cx.stroke(); }
    // Schattensichel, eine Fläche
    if (!gross) { cx.beginPath(); cx.rect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4); cx.arc(x - r * .13, y - r * .15, r * 1.03, 0, 7); cx.fillStyle = css(farb.tafel); cx.globalAlpha = .16; cx.fill('evenodd'); cx.globalAlpha = 1; }
    cx.restore();
    if (!api.frei) for (const n of api.leinen) { const p = sichtbar(n.pos); if (!p) continue; cx.strokeStyle = cx.fillStyle = css(farb.tafel); cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(n.x, n.y); cx.lineTo(p[0], p[1]); cx.stroke(); cx.beginPath(); cx.arc(p[0], p[1], 4.5, 0, 7); cx.fill(); }
    if (!api.frei) for (const n of api.nadeln) { const p = sichtbar(n.pos); if (!p) continue; cx.beginPath(); cx.arc(p[0], p[1], 9, 0, 7); cx.fillStyle = n.farbe; cx.fill(); cx.lineWidth = 2.4; cx.strokeStyle = css(farb.tafel); cx.stroke(); cx.strokeStyle = n.plus; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(p[0] - 4, p[1]); cx.lineTo(p[0] + 4, p[1]); cx.moveTo(p[0], p[1] - 4); cx.lineTo(p[0], p[1] + 4); cx.stroke(); }
    schilder = schilder.filter(s => !s.bis || t < s.bis); for (const s of schilder) { schild(s); if (s.bis) weiter = true; }
    if (weiter) neu();
  }
  function flaeche(l, F, c) { cx.fillStyle = c; cx.beginPath(); if (istPunkt(l)) { const p = sichtbar(l.pos); if (p) cx.arc(p[0], p[1], punktR() * 1.25, 0, 7); } else if (F[l.id]) pfad(F[l.id]); if (l.linie) { cx.strokeStyle = c; cx.lineCap = 'round'; cx.lineWidth = 5 + Math.min(2, v.r / 900); cx.stroke(); } else cx.fill(); }
  function umriss(l, F, b, t) { if (l.linie) { cx.beginPath(); if (F[l.id]) pfad(F[l.id]); cx.lineCap = 'round'; cx.strokeStyle = css(farb.tafel); cx.lineWidth = 7 + b; cx.stroke(); cx.strokeStyle = css(farb.gut); cx.lineWidth = 4.5; cx.stroke(); return; }
    flaeche(l, F, css(farb.gut)); cx.strokeStyle = css(farb.tafel); cx.lineWidth = b; cx.stroke();
    if (l.r * RAD * v.r < 26) { const p = sichtbar(l.pos); if (p) { cx.beginPath(); cx.arc(p[0], p[1], 24 + (ruhig.matches ? 0 : 4 * Math.sin(t / 190)), 0, 7); cx.lineWidth = 3; cx.strokeStyle = css(farb.tafel); cx.stroke(); cx.beginPath(); cx.arc(p[0], p[1], 27 + (ruhig.matches ? 0 : 4 * Math.sin(t / 190)), 0, 7); cx.lineWidth = 2.5; cx.strokeStyle = css(farb.aktiv); cx.stroke(); } } }
  function schild(s) { const l = L[s.id], p = l && sichtbar(s.ort && !istPunkt(l) ? s.ort : l.pos); if (!p) return; cx.font = `600 15px "Instrument Sans Variable",${api.schrift ? `"${api.schrift}",` : ''}system-ui,sans-serif`; const b = cx.measureText(s.text).width + 22, h = 32, auf = s.ort ? 14 : Math.min(46, Math.max(16, l.flaeche * RAD * v.r * .3 + 8));
    const px = Math.max(8, Math.min(W - b - 8, p[0] - b / 2)), py = p[1] - auf - h; cx.fillStyle = css(farb.tafel); cx.beginPath(); cx.roundRect ? cx.roundRect(px, py, b, h, 4) : cx.rect(px, py, b, h); cx.moveTo(p[0] - 6, py + h - 1); cx.lineTo(p[0], py + h + 8); cx.lineTo(p[0] + 6, py + h - 1); cx.fill();
    cx.fillStyle = css(farb.schrift); cx.textBaseline = 'middle'; cx.fillText(s.text, px + 11, py + h / 2 + 1); }
  function neu() { if (!bild) bild = requestAnimationFrame(male); }
  const norm = () => { v.lon = ((v.lon + 540) % 360 + 360) % 360 - 180; };

  // ---- Blick
  function flieg(z, d = 900, fertig) {
    schwung = null; const zu = {...z}; if ('lon' in zu) { let k = ((zu.lon - v.lon + 540) % 360 + 360) % 360 - 180; zu.lon = v.lon + k; }
    if (zu.r) zu.r = Math.max(api.minR, Math.min(api.maxR, zu.r));
    if (!d || ruhig.matches) { Object.assign(v, zu); norm(); bewegt = 0; flug = null; neu(); fertig?.(); return; }
    flug = {ab: {...v}, zu, t: performance.now(), d, fertig}; neu();
  }
  // Blick, in dem alle ids in ein Feld b×h passen
  function passt(ids, b, h) {
    const pkt = []; for (const id of ids) { const l = L[id]; if (!l) continue; if (id === 'RUS' && ids.length > 1) { pkt.push([30, 60], [45, 66], [45, 47]); continue; } pkt.push(l.pos);
      if (l.r > 2) { const g = grob[id].geometry, ps = g.type === 'Polygon' || g.type === 'LineString' ? [g.coordinates] : g.coordinates; if (l.linie) { for (const p of g.type === 'LineString' ? [g.coordinates] : g.coordinates) for (let i = 0; i < p.length; i += 4) pkt.push(p[i]); continue; } for (const p of ps) if (p[0].length > 7) for (let i = 0; i < p[0].length; i += 3) if (winkel(xyz(...p[0][i]), xyz(...l.pos)) <= l.r + .1) pkt.push(p[0][i]); }
      else for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pkt.push([l.pos[0] + a * l.r, Math.max(-89, Math.min(89, l.pos[1] + c * l.r))]); }
    let s = [0, 0, 0]; for (const p of pkt) xyz(...p).forEach((c, i) => s[i] += c);
    let lon = Math.atan2(s[1], s[0]) / RAD, lat = Math.atan2(s[2], Math.hypot(s[0], s[1])) / RAD, r = 100;
    const q = d3.geoOrthographic().translate([0, 0]).scale(1).clipAngle(null);
    for (let i = 0; i < 6; i++) { q.rotate([-lon, -lat]); let a = [9, 9, -9, -9]; const m = xyz(lon, lat); for (const p of pkt) { if (winkel(xyz(...p), m) > 88) { a = [-1, -1, 1, 1]; break; } const k = q(p); a = [Math.min(a[0], k[0]), Math.min(a[1], k[1]), Math.max(a[2], k[0]), Math.max(a[3], k[1])]; }
      const bx = a[2] - a[0], by = a[3] - a[1]; r = Math.min(b / Math.max(bx, .012), h / Math.max(by, .012)); const c = q.invert([(a[0] + a[2]) / 2, (a[1] + a[3]) / 2]); if (c && isFinite(c[0])) { lon = c[0]; lat = Math.max(-80, Math.min(80, c[1])); } }
    return {lon, lat, r};
  }
  function zoomAn(f, px = v.x, py = v.y) { stell(); const vor = proj.invert([px, py]); v.r = Math.max(api.minR, Math.min(api.maxR, v.r * f)); if (vor && isFinite(vor[0]) && Math.hypot(px - v.x, py - v.y) < v.r * .9) for (let i = 0; i < 2; i++) { stell(); const n = proj.invert([px, py]); if (n && isFinite(n[0])) { let d = ((vor[0] - n[0] + 540) % 360 + 360) % 360 - 180; if (Math.abs(d) < 40) v.lon += d; v.lat = Math.max(-85, Math.min(85, v.lat + vor[1] - n[1])); } } norm(); bewegt = performance.now(); neu(); api.gezoomt(); }

  // ---- Treffer
  const punkte = id => { const g = (fein || grob)[id].geometry, c = g.coordinates; return g.type === 'LineString' ? c : g.type === 'MultiLineString' ? c.flat() : g.type === 'Polygon' ? c[0] : c.flatMap(p => p[0]); };
  function naechsterPunkt(id, ll) { const a = xyz(...ll); let b = 1e9, w = L[id].pos; if (!L[id].linie && d3.geoContains((fein || grob)[id], ll)) return ll; for (const p of punkte(id)) { const d = winkel(xyz(...p), a); if (d < b) { b = d; w = p; } } return w; }
  function trefferNatur(px, py) {
    if (Math.hypot(px - v.x, py - v.y) > v.r) return null; const ll = proj.invert([px, py]); if (!ll || !isFinite(ll[0])) return null; const c = xyz(...ll), F = fein || grob, da = [];
    for (const l of liste) { if (l.ebene !== 'natur' || api.stil(l.id) === 'rest' || winkel(l.c, c) > l.huelle[2] + 20 / v.r / RAD) continue; let d = 1e9;
      if (l.linie) { const g = F[l.id].geometry; for (const z of g.type === 'LineString' ? [g.coordinates] : g.coordinates) { let a = null; for (const q of z) { const b = sichtbar(q); if (a && b) { const x = b[0] - a[0], y = b[1] - a[1], u = Math.max(0, Math.min(1, ((px - a[0]) * x + (py - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(a[0] + u * x - px, a[1] + u * y - py)); } a = b; } } if (d < 16) da.push([d, l.id]); }
      else if (istPunkt(l)) { const p = sichtbar(l.pos); if (p && (d = Math.hypot(p[0] - px, p[1] - py)) < 22) da.push([d, l.id]); }
      else if (d3.geoContains(F[l.id], ll)) da.push([{See: 4, Gebirge: 18, Wüste: 20, Meer: 30}[l.typ] + l.flaeche / 200, l.id]);
      else if (l.typ === 'See' && punkte(l.id).some(q => { const b = sichtbar(q); return b && Math.hypot(b[0] - px, b[1] - py) < 14; })) da.push([8, l.id]); }
    da.sort((a, b) => a[0] - b[0]); return {id: (da.find(x => x[1] === api.gesucht) || da[0])?.[1], ll};
  }
  const nadelBei = p => { if (!p) return null; stell(); let b = 17, k = null; for (const n of api.nadeln) { const q = sichtbar(n.pos), d = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 99; if (d < b) { b = d; k = n.k; } } return k; };
  function treffer(px, py) {
    stell(); if (api.ebene === 'natur' && api.frei) return trefferNatur(px, py); const d = Math.hypot(px - v.x, py - v.y); let nah = null, nd = 1e9;
    for (const l of liste) { if (!zeigt(l) || !istPunkt(l) || api.stil(l.id) === 'rest') continue; const p = sichtbar(l.pos); if (!p) continue; const e = Math.hypot(p[0] - px, p[1] - py); if (e < nd) { nd = e; nah = l; } }
    if (nah && nd < 6) return {id: nah.id};
    if (d > v.r) return null; const ll = proj.invert([px, py]); if (!ll || !isFinite(ll[0])) return null;
    const c = xyz(...ll); let land = null; const F = fein || grob;
    for (const teil of [true, false]) if (!land) for (const l of liste) if (!!l.land === teil && l.ebene !== 'natur' && zeigt(l) && winkel(l.c, c) <= l.huelle[2] + .3 && F[l.id] && d3.geoContains(F[l.id], ll)) { land = l; break; }
    if (nah && nd < 10 && land && land.flaeche * RAD * v.r > 25) return {id: nah.id, ll};
    if (nah && nd < 26 && (!land || api.stil(land.id) === 'rest' || land.flaeche * RAD * v.r > 60 && nd < 14)) return {id: nah.id, ll};
    if (!land) { let b = 14 / v.r / RAD, best = null; for (const l of liste) if (zeigt(l) && l.kontinent && l.r < 3) { const w = winkel(xyz(...l.pos), c) - l.r; if (w < b) { b = w; best = l; } } land = best; }
    return {id: land?.id, ll};
  }

  // ---- Finger und Maus
  const f = new Map(); let start = null, spur = [], kneif = 0;
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch {} f.set(e.pointerId, [e.clientX, e.clientY]); schwung = null; if (f.size === 1) { start = {x: e.clientX, y: e.clientY, t: performance.now(), tipp: !flug}; spur = []; flug = null; } else { start && (start.tipp = false); kneif = spann(); } });
  const spann = () => { const [a, b] = [...f.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  cv.addEventListener('pointermove', e => {
    const p = f.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; f.set(e.pointerId, [e.clientX, e.clientY]);
    if (f.size === 2) { const n = spann(), [a, b] = [...f.values()]; if (kneif && api.frei) zoomAn(n / kneif, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); kneif = n; dreh(dx / 2, dy / 2); return; }
    if (start?.tipp && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8) { f.set(e.pointerId, p); return; } if (start) start.tipp = false;
    dreh(dx, dy); const t = performance.now(); spur.push([t, e.clientX, e.clientY]); while (spur.length && t - spur[0][0] > 90) spur.shift(); });
  function dreh(dx, dy) { const k = 1 / RAD / v.r; v.lon -= dx * k / Math.max(.35, Math.cos(v.lat * RAD)); v.lat = Math.max(-85, Math.min(85, v.lat + dy * k)); norm(); bewegt = performance.now(); api.gedreht(); neu(); }
  function hoch(e) { if (!f.delete(e.pointerId)) return; if (f.size) { kneif = 0; return; } const t = performance.now();
    if (start?.tipp && e.type === 'pointerup') { const r = treffer(e.clientX, e.clientY); api.antippen(r, [e.clientX, e.clientY]); start = null; return; }
    const a = spur[0], b = spur.at(-1); if (a && b && t - b[0] < 60 && b[0] > a[0] && !ruhig.matches) { const k = 1 / RAD / v.r / (b[0] - a[0]); schwung = {x: (b[1] - a[1]) * k / Math.max(.35, Math.cos(v.lat * RAD)), y: (b[2] - a[2]) * k, t}; neu(); } else if (start) api.losgelassen(); start = null; }
  cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (!api.frei) return; flug = null; zoomAn(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * (e.ctrlKey ? .012 : .0035)), e.clientX, e.clientY); }, {passive: false});
  cv.addEventListener('keydown', e => { const k = {ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40]}[e.key]; if (k) { e.preventDefault(); dreh(...k); api.losgelassen(); } });

  function groesse() { W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; muster = {}; neu(); }
  const feat = t => Object.fromEntries(topojson.feature(t, t.objects.l).features.map(f => [f.id, f]));
  async function lade() {
    const hol = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); });
    const [ls, g] = await Promise.all([hol('laender.json'), hol('welt-grob.json')]);
    liste = ls; L = Object.fromEntries(ls.map(l => [l.id, l])); for (const l of ls) l.c = xyz(l.huelle[0], l.huelle[1]); grob = feat(g);
    hol('welt-fein.json').then(t => { fein = {...feat(t), ...zusatz}; neu(); }).catch(e => console.warn('feine Karte fehlt', e));
  }
  // Kleine Kugel als SVG für die Kontinent-Knöpfe
  function mini(ids, [lon, lat], r) { const p = d3.geoPath(d3.geoOrthographic().scale(r).translate([0, 0]).rotate([-lon, -lat]).clipAngle(90).precision(1)).digits(1); return ids.map(id => grob[id] && L[id].flaeche > 1.2 ? p(grob[id]) || '' : '').join(''); }
  return Object.assign(api, {naechsterPunkt, nadelBei, dazu, lade, groesse, faerbe, neu, flieg, passt, zoomAn, mini, winkel, xyz,
    puls(id) { puls = id ? {id} : null; neu(); }, feder(id) { if (!ruhig.matches) federn.push({id, t: performance.now()}); neu(); }, blitz(id, ms = 1100) { blitz = {id, bis: performance.now() + ms}; neu(); },
    schild(id, text, ms, ort) { schilder = schilder.filter(s => s.id !== id); schilder.push({id, text, ort, bis: ms ? performance.now() + ms : 0}); neu(); }, schilderWeg() { schilder = []; neu(); },
    imBild(id, u, o, m = 20) { const p = (stell(), sichtbar(L[id].pos)); return !!p && p[0] > m && p[0] < W - m && p[1] > u && p[1] < o; }});
})();
