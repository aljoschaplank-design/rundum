// Der Bereich Kunst: ein Zeitstrahl statt eines Globus. Eigener Kasten (#kunst), damit er der Geografie nicht in die Quere kommt.
{
const $ = id => document.getElementById(id), body = document.body, haus = $('kunst'), titel = $('ktitel'), unter = $('kunter'), buehne = $('kbuehne'), tafel = $('ktafel'), TH = 'kunst';
// Epochen und Werke in historischer Reihenfolge
const FOLGE = ['aegypten', 'griechen', 'rom', 'romanik', 'gotik', 'renaissance', 'barock', 'rokoko', 'klassizismus', 'romantik', 'realismus', 'impressionismus', 'post', 'jugendstil', 'expressionismus', 'kubismus', 'dada', 'sachlich', 'surreal']; for (const k of FOLGE) { const v = EPOCHEN[k]; delete EPOCHEN[k]; EPOCHEN[k] = v; }
WERKE.sort((a, b) => FOLGE.indexOf(a.ep) - FOLGE.indexOf(b.ep) || a.jahr - b.jahr);
const W = Object.fromEntries(WERKE.map(w => [w.id, w])), misch = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const stufe = id => Speicher.stufe(id, TH) ?? -1, sitzt = id => stufe(id) >= 2, gesehen = id => stufe(id) >= 0, merke = (id, n) => Speicher.merke(id, n, TH);
const bild = (id, leer) => W[id].foto ? `<img class="werk" src="${W[id].foto}" alt="" loading="lazy">` : kunstBild(id, leer);
// Über hundert Zeichnungen auf einmal wären zäh: gezeichnet wird, was in die Nähe des Bildschirms kommt.
const sicht = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { const s = x.target, id = s.dataset.spaeter; sicht.unobserve(s); if (id) { s.removeAttribute('data-spaeter'); s.innerHTML = KUNSTBILDER[id][1](); } } }, {rootMargin: '300px 900px'});
const spaeter = () => buehne.querySelectorAll('[data-spaeter]').forEach(s => sicht.observe(s));
const GRUPPE = 3, LOB = ['Genau.', 'Stimmt.', 'Richtig.'];
const MODI = {benennen: ['Benennen', 'Den Titel wählen'], erkennen: ['Erkennen', 'Das Werk antippen'], einordnen: ['Einordnen', 'Aus welcher Zeit?'], sortieren: ['Sortieren', 'Von alt nach jung'], wissen: ['Wissen', 'Fragen zum Hintergrund']};
let schirm = 'start', ep = EPOCHEN[Speicher.s.epoche] ? Speicher.s.epoche : 'aegypten', beide = false, S = null, stelleAn = -1, uhr = 0, weiter = null, fertigUm = 0, text = '', mitte = null, zurueckZu = null;

const vonEp = e => WERKE.filter(w => w.ep === e).map(w => w.id), pool = () => beide ? WERKE.map(w => w.id) : vonEp(ep);
const zeitraum = (a, b) => a == null ? '' : a < 0 && b > 0 ? `ca. ${-a} v. Chr. bis ${b} n. Chr.` : `ca. ${Math.abs(a)} bis ${Math.abs(b)}${b < 0 ? ' v. Chr.' : a < 500 ? ' n. Chr.' : ''}`;
const kurzZeit = w => w.kz || w.zeit, wid = id => 'w:' + id;
function farben(e) { for (const [k, v] of Object.entries(EPOCHEN[e].farben)) haus.style.setProperty('--' + k, v); if (body.dataset.bereich === 'kunst') document.querySelector('meta[name=theme-color]').content = EPOCHEN[e].farben.grund; }
function setzeTitel(t, feder = true) { text = t; const h = innerHeight, quer = innerWidth > h, start = schirm === 'start' || schirm === 'epoche'; Schrift.zeichen(''); Schrift.setze(titel, t, Math.min(titel.clientWidth, start ? 1500 : 1000), quer ? Math.min(h * (h < 520 ? .15 : start ? .2 : .15), start ? 180 : 124) : Math.min(h * (start ? .155 : .125), start ? 140 : 104), feder); }
function zeige(s) { schirm = s; haus.dataset.schirm = s; clearTimeout(uhr); weiter = null; unter.textContent = ''; buehne.className = ''; buehne.scrollLeft = 0; $('kfort').innerHTML = ''; $('kzahl').textContent = ''; }
function sag(a, b = '') { const p = $('ksagt'); if (!p) return; p.textContent = a + (b ? ' ' : ''); if (b) { const s = document.createElement('span'); s.textContent = b; p.append(s); } }

// ---- Start: der Zeitstrahl
function start(zu) {
  S = null; zeige('start'); farben(ep); setzeTitel(EPOCHEN[ep].name); buehne.className = 'zeitband'; buehne.tabIndex = 0;
  buehne.innerHTML = WERKE.map((w, i) => `${luecke(i)}<button class="stueck" data-w="${w.id}" aria-label="${w.name}, ${w.zeit}">${bild(w.id, true)}<span class="marke ${sitzt(w.id) ? 'gut' : gesehen(w.id) ? 'halb' : ''}"></span><b>${kurzZeit(w)}</b><small>${w.name}</small></button>`).join('');
  startTafel(); const ziel = zu || mitte || vonEp(ep)[0]; rolle(ziel, false); requestAnimationFrame(() => { rolle(ziel, false); spaeter(); bewache(); });
}
function luecke(i) { if (!i || WERKE[i - 1].ep === WERKE[i].ep) return ''; const d = Math.round((WERKE[i].jahr - WERKE[i - 1].jahr) / 100) * 100; return `<span class="luecke">${d > 0 ? `<i>${d} Jahre später</i>` : ''}</span>`; }
// halt: was gerade in der Mitte steht, flug: wohin gerade gescrollt wird. Ändert sich die Bühne, bleibt beides stehen (Safari verschiebt sonst den Inhalt).
let halt = null, flug = null, flugUhr = 0, mass = '';
const messe = () => `${buehne.scrollWidth}/${buehne.clientWidth}/${buehne.clientHeight}`;
const stueck = id => buehne.querySelector(`[data-w="${id}"]`), mittig = (b, t = .5) => b.offsetLeft + b.offsetWidth * t - buehne.clientWidth / 2;
function rolle(id, sanft = true) {
  const b = stueck(id); if (!b) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) sanft = false;
  const ziel = mittig(b), weit = ziel - buehne.scrollLeft, nah = buehne.clientWidth * 1.5; halt = {id, t: .5}; mass = messe(); clearTimeout(flugUhr); flug = sanft && Math.abs(weit) > 2 ? id : null;
  if (sanft && Math.abs(weit) > nah) buehne.scrollTo({left: ziel - Math.sign(weit) * nah, behavior: 'instant'}); // weite Wege abkürzen
  buehne.scrollTo({left: ziel, behavior: sanft ? 'smooth' : 'instant'});
  if (flug) flugUhr = setTimeout(() => { if (flug === id && schirm === 'start') rolle(id, false); }, 1100);
}
function halte() { // Größe hat sich geändert: dieselbe Stelle wieder in die Mitte
  mass = messe(); if (flug) return rolle(flug, false); const b = halt && stueck(halt.id); if (!b) return;
  const x = mittig(b, halt.t); if (Math.abs(x - buehne.scrollLeft) > 1) buehne.scrollTo({left: x, behavior: 'instant'});
}
const wache = new ResizeObserver(() => { if (schirm === 'start' && buehne.clientWidth) halte(); });
function bewache() { wache.disconnect(); wache.observe(buehne); const s = buehne.querySelectorAll('.stueck'); if (s.length) { wache.observe(s[0]); wache.observe(s[s.length - 1]); } }
for (const a of ['pointerdown', 'touchstart', 'wheel']) buehne.addEventListener(a, () => { flug = null; clearTimeout(flugUhr); }, {passive: true});
buehne.addEventListener('scroll', () => {
  if (schirm !== 'start' || !buehne.clientWidth) return; if (mass !== messe()) return halte(); const m = buehne.scrollLeft + buehne.clientWidth / 2;
  if (flug) { if (Math.abs(mittig(stueck(flug)) - buehne.scrollLeft) > 3) return; mitte = flug; flug = null; clearTimeout(flugUhr); return; }
  let best = null, d = 1e9;
  for (const b of buehne.querySelectorAll('.stueck')) { const x = Math.abs(b.offsetLeft + b.offsetWidth / 2 - m); if (x < d) { d = x; best = b; } } if (!best) return; mitte = best.dataset.w; halt = {id: mitte, t: (m - best.offsetLeft) / best.offsetWidth}; const e = W[mitte].ep;
  if (e !== ep) { ep = e; Speicher.s.epoche = e; Speicher.lokal(); Ton.klick(); farben(e); setzeTitel(EPOCHEN[e].name); startTafel(); }
}, {passive: true});
function standText() { const ids = pool(), g = ids.filter(sitzt).length, w = ids.filter(id => gesehen(id) && !sitzt(id)).length; return !g && !w ? `${ids.length} Werke${beide ? ' aus allen Epochen' : ', ' + EPOCHEN[ep].zeit}` : g === ids.length ? `Alle ${ids.length} Werke sitzen.` : `${g} von ${ids.length} ${g === 1 ? 'sitzt' : 'sitzen'}${w ? `, ${w} ${w === 1 ? 'wackelt' : 'wackeln'} noch` : ''}.`; }
function startTafel() {
  unter.textContent = standText(); const {neu, wackel} = lage(), n = Math.min(GRUPPE, neu.length);
  tafel.innerHTML = `<div class="reiter" role="tablist" aria-label="Epoche">${Object.entries(EPOCHEN).map(([k, e]) => `<button role="tab" data-e="${k}" aria-selected="${k === ep}">${e.kurz}</button>`).join('')}</div>
  <div class="wahl"><button class="knopf" id="kepoche">Über die Epoche</button><div class="lang" role="group" aria-label="Umfang"><button data-b="0" aria-pressed="${!beide}">Nur diese</button><button data-b="1" aria-pressed="${beide}">Alle</button></div></div>
  <button class="lernstart" data-m="lernen"><b>Lernen</b><small>${neu.length ? n === 1 ? 'Das letzte neue Werk' : `Die nächsten ${n} Werke` : wackel.length ? 'Wackliges festigen' : 'Alles sitzt. Auffrischen'}</small></button>
  <div class="modi">${Object.entries(MODI).map(([k, [a, b]]) => `<button data-m="${k}"><b>${a}</b><small>${k === 'einordnen' ? beide ? 'Welche Zeit, welches Land?' : EPOCHEN[ep].ordnen : b}</small></button>`).join('')}</div>`;
  const r = tafel.querySelector('.reiter'), t = r.querySelector('[aria-selected=true]'); r.scrollLeft = t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2;
}

// ---- Über die Epoche
function epoche(e, danach) {
  zeige('epoche'); farben(e); const E = EPOCHEN[e], a = E.phasen[0][1], z = E.phasen.at(-1)[2], liste = (h, l) => l ? `<h2>${h}</h2><ul>${l.map(x => `<li><b>${x[0]}</b> ${x.length > 2 ? `<span>${x[1]}</span> ` : ''}${x.at(-1)}</li>`).join('')}</ul>` : ''; zurueckZu = danach || null; setzeTitel(E.name); unter.textContent = `${gross(E.zeit)}`; buehne.className = 'blatt';
  buehne.innerHTML = `<div><p class="vor">${E.satz}</p>${liste('Daran erkennst du sie', E.merkmale)}<h2>Die ${vonEp(e).length} Werke</h2><div class="alle">${vonEp(e).map(id => `<button data-w="${id}">${bild(id, true)}<b>${W[id].name}</b><small>${kurzZeit(W[id])}</small></button>`).join('')}</div><h2>${E.phTitel ? E.phTitel : E.land ? 'Länder und Temperamente' : 'Die Zeitabschnitte'}</h2>${E.land ? `<ul>${E.phasen.map(p => `<li><b>${p[0]}</b> ${p[3]}</li>`).join('')}</ul>` : `<div class="phasen">${E.phasen.map(([n, x, y, t]) => `<div><i style="margin-left:${(x - a) / (z - a) * 100}%;width:${(y - x) / (z - a) * 100}%"></i><b>${n}</b> <span>${zeitraum(x, y)}</span><p>${t}</p></div>`).join('')}</div>`}<h2>Die Geschichte dahinter</h2><div class="spalten">${E.geschichte.map(([h, t]) => `<section><h3>${h}</h3><p>${t}</p></section>`).join('')}</div>${E.ohneBild ? `<h2>Wichtig, aber noch geschützt</h2><p class="schutz">Diese Künstler sind noch keine 70 Jahre tot, darum zeichne ich ihre Werke nicht nach. Kennen solltest du sie trotzdem.</p><ul>${E.ohneBild.map(([n, v, t, s, j]) => `<li><b>${n}</b><span>${v}</span>${t} <span class="frei">Geschützt bis Ende ${j}. ${fotoLink({suche: s}).replace('class="knopf" ', '').replace('Echte Fotos', 'Foto suchen')}</span></li>`).join('')}</ul>` : ''}${liste('Wer dazugehört', E.kuenstler)}${liste('Wörter, die du brauchst', E.begriffe)}</div>`;
  spaeter();
  tafel.innerHTML = `<div class="zeile"><p>${danach ? 'Merk dir zwei Dinge davon. Dann kommen die Werke.' : 'Tippe ein Werk an oder lies dich durch.'}</p><button class="knopf voll" id="kweiter">${danach ? 'Weiter' : 'Zum Zeitstrahl'}</button></div>`;
}
const gross = s => s[0].toUpperCase() + s.slice(1);

// ---- Ein Werk ansehen
const steckbrief = w => `<dl class="fakten">${w.von ? `<div><dt>Von</dt><dd>${w.von}</dd></div>` : ''}<div><dt>Zeit</dt><dd>${w.zeit}, ${w.phase}</dd></div><div><dt>Ort</dt><dd>${w.ort}</dd></div><div><dt>Art</dt><dd>${w.art}</dd></div></dl>`;
const fotoLink = w => `<a class="knopf" target="_blank" rel="noopener" href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${encodeURIComponent(w.suche)}">Echte Fotos</a>`;
const lesen = w => `<div class="lese">${steckbrief(w)}<p class="merk">${w.merk}</p><h2>Genau hinsehen</h2><p class="tipp">Tippe ins Bild, um die Nummern aus- und einzublenden.</p><ol>${w.punkte.map((p, i) => `<li><button data-p="${i}"><i>${i + 1}</i><span><b>${p[2]}</b> ${p[3]}</span></button></li>`).join('')}</ol>${w.mehr.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}<p class="foto">${fotoLink(w)}</p></div>`;
// Die Nummern sitzen in den Koordinaten der Zeichnung, bleiben am Bildschirm aber immer gleich groß.
function nummern() {
  const s = buehne.querySelector('svg.werk'); if (!s || haus.dataset.schirm !== 'werk') return; const w = W[S?.id && schirm === 'spiel' ? S.id : mitte], v = s.viewBox.baseVal, k = Math.min(s.clientWidth / v.width, s.clientHeight / v.height); if (!(k > 0)) return;
  s.querySelector('.punkte')?.remove(); s.insertAdjacentHTML('beforeend', `<g class="punkte">${w.punkte.map(([x, y], i) => `<g data-p="${i}" class="${i === stelleAn ? 'an' : ''}" transform="translate(${x} ${y}) scale(${(innerWidth < 500 ? .84 : 1) / k})"><circle r="22" fill="transparent"/><circle class="k" r="12"/><text y="4.6">${i + 1}</text></g>`).join('')}</g>`);
}
function zeigePunkt(i, vomBild) { stelleAn = stelleAn === i ? -1 : i; Ton.klick(); nummern(); tafel.querySelectorAll('.lese [data-p]').forEach((b, k) => { b.classList.toggle('an', k === stelleAn); if (vomBild && k === stelleAn) b.scrollIntoView({block: 'center', behavior: 'smooth'}); }); }
function werkAuf(id) { haus.dataset.schirm = 'werk'; stelleAn = -1; const w = W[id]; setzeTitel(w.name); buehne.className = 'sockel'; buehne.innerHTML = bild(id); }
function ansehen(id) {
  zeige('werk'); mitte = id; const w = W[id]; ep = w.ep; farben(ep); Ton.klick(); werkAuf(id); const i = WERKE.indexOf(w);
  tafel.innerHTML = `${lesen(w)}<div class="knoepfe fuss"><button class="knopf" data-geh="${WERKE[i - 1]?.id || ''}" ${i ? '' : 'disabled'} aria-label="Voriges Werk">Voriges</button><button class="knopf" data-geh="${WERKE[i + 1]?.id || ''}" ${WERKE[i + 1] ? '' : 'disabled'} aria-label="Nächstes Werk">Nächstes</button></div>`; tafel.scrollTop = 0; nummern();
}

// ---- Runden
function lage() { const ids = pool(); return {ids, neu: ids.filter(id => !gesehen(id)), wackel: ids.filter(id => gesehen(id) && !sitzt(id))}; }
function beginne(m, ids) {
  Ton.klick(); if (m === 'lernen') return lerne(); const p = pool();
  if (m === 'sortieren') { S = {m, runden: Array.from({length: 5}, () => vier(p)), i: 0, richtig: 0, patzer: 0}; return sortiere(); }
  const q = ids ? misch(ids) : misch(m === 'einordnen' ? p.filter(id => !W[id].unsicher && !W[id].ohneOrt) : p).sort((a, b) => m === 'wissen' ? stufe(wid(a)) - stufe(wid(b)) : stufe(a) - stufe(b)).slice(0, 10); S = {m, q: misch(q), pool: p, i: 0, marken: {}, serie: 0}; stelle();
}
function vier(p) { p = p.filter(id => !W[id].unsicher); for (;;) { const a = []; for (const id of misch(p)) if (a.every(x => Math.abs(W[x].jahr - W[id].jahr) >= Math.min(EPOCHEN[W[x].ep].abstand, EPOCHEN[W[id].ep].abstand))) { a.push(id); if (a.length === 4) return a; } } }
function frage(w) { if (!w.von || !EPOCHEN[w.ep].kuenstler || S.gruppe || Math.random() < .55) return w.frage; const k = EPOCHEN[w.ep].kuenstler, ich = k.find(x => x[0] === w.von); return ['Von wem stammt dieses Werk?', w.von, ...misch(k.filter(x => x !== ich)).slice(0, 3).map(x => x[0]), `${w.von}, ${ich[1]}. ${ich[2]}`]; }
function balken(n, i, art) { $('kfort').innerHTML = Array.from({length: n}, (_, k) => `<i class="${art(k) || (k === i ? 'jetzt' : '')}"></i>`).join(''); }
function andere(id, n = 3) { const gl = misch(WERKE.filter(w => w.ep === W[id].ep && w.id !== id).map(w => w.id)), rest = beide ? misch(WERKE.filter(w => w.ep !== W[id].ep).map(w => w.id)) : []; const g = S.gruppe ? misch(S.gruppe.filter(x => x !== id)).slice(0, 2) : []; return [...new Set([...g, ...gl.slice(0, 2), ...rest, ...gl])].slice(0, n); }
function stelle() {
  if (S.gruppe ? S.i >= S.plan.length : S.i >= S.q.length) return S.gruppe ? lernEnde() : ende();
  const schritt = S.gruppe && S.plan[S.i], id = schritt ? schritt.id : S.q[S.i], m = schritt ? schritt.m : S.m, w = W[id]; zeige('spiel'); S.id = id; S.akt = m; S.fehl = 0; S.sperre = false; farben(w.ep);
  if (S.gruppe) balken(S.plan.length, S.i, k => k < S.i ? 'gut' : ''); else { balken(S.q.length, S.i, k => S.marken[S.q[k]]); $('kzahl').textContent = `${S.i + 1}/${S.q.length}`; }
  if (schritt?.epoche) return epoche(schritt.epoche, 'lernen');
  if (!m) { werkAuf(id); tafel.innerHTML = `${lesen(w)}<div class="knoepfe fuss"><button class="knopf voll" id="kweiter">Weiter</button></div>`; tafel.scrollTop = 0; nummern(); Ton.klick(); $('kweiter').focus({preventScroll: true}); return; }
  if (m === 'erkennen') { const a = misch([id, ...andere(id)]); setzeTitel(w.name); buehne.className = 'wahlbild'; buehne.innerHTML = a.map((x, i) => `<button data-a="${x}" aria-label="Werk ${i + 1}">${bild(x)}</button>`).join(''); tafel.innerHTML = '<div class="zeile"><p id="ksagt" role="status"></p></div>'; return sag('Welches Werk ist das?', 'Tippe es an.'); }
  buehne.className = 'sockel'; buehne.innerHTML = bild(id);
  if (m === 'benennen') { setzeTitel('Welches Werk?'); tafel.innerHTML = `<div class="zeile"><p id="ksagt" role="status"></p></div><div class="antworten">${misch([id, ...andere(id)]).map(x => `<button data-a="${x}">${W[x].name}</button>`).join('')}</div>`; return sag('Wie heißt dieses Werk?'); }
  if (m === 'wissen') { const f = S.frage = frage(w); setzeTitel(w.name); tafel.innerHTML = `<div class="zeile"><p id="ksagt" role="status"></p></div><div class="antworten lang4">${misch([1, 2, 3, 4]).map(i => `<button data-a="${i}">${f[i]}</button>`).join('')}</div>`; return sag(f[0]); }
  const E = EPOCHEN[w.ep], r = E.phasen.find(p => p[0] === w.phase), ph = E.phasen.length > 4 ? [r, ...misch(E.phasen.filter(p => p !== r)).slice(0, 3)].sort((a, b) => a[1] - b[1]) : E.phasen;
  setzeTitel(w.name); tafel.innerHTML = `<div class="zeile"><p id="ksagt" role="status"></p></div><div class="antworten">${ph.map(p => `<button data-a="${p[0]}">${p[0]}<small>${zeitraum(p[1], p[2])}</small></button>`).join('')}</div>`; sag(E.frage ? E.frage : E.land ? 'In welchem Land entstand das Werk?' : 'Aus welcher Zeit stammt das Werk?');
}
function antworte(b) {
  if (S.sperre) return eilig(); const a = b.dataset.a, w = W[S.id], ziel = S.akt === 'einordnen' ? w.phase : S.akt === 'wissen' ? '1' : S.id; if (b.disabled) return;
  if (a !== ziel) { b.disabled = true; b.classList.add('nein'); S.fehl++; S.serie = 0; Ton.falsch(); return S.akt === 'wissen' ? sag('Das ist es nicht.', S.frage[0]) : S.akt === 'einordnen' ? sag(`Nicht ${a}.`, jahrHinweis(a, w)) : S.akt === 'erkennen' ? sag(`Das ist: ${W[a].name}.`, gross(W[a].zeit)) : sag(`${W[a].name} sieht anders aus.`, 'Schau noch einmal hin.'); }
  b.classList.add('gut'); S.sperre = true; const note = S.fehl ? S.fehl > 1 ? 'weg' : 'halb' : 'gut';
  if (S.gruppe) { if (note !== 'gut') { S.patzer[S.id] = (S.patzer[S.id] || 0) + 1; if (S.patzer[S.id] < 4) { S.plan.splice(S.i + 1, 0, {id: S.id}); S.plan.splice(Math.min(S.i + 4, S.plan.length), 0, {id: S.id, m: S.akt}); } } }
  else { const k = S.akt === 'wissen' ? wid(S.id) : S.id; S.marken[S.id] = note; merke(k, note === 'gut' ? Math.max(0, stufe(k)) + 1 : note === 'halb' ? Math.max(0, Math.min(stufe(k), 1)) : 0); }
  if (note === 'gut') Ton.gut(S.serie++); else Ton.gut(0); if (S.akt === 'benennen') setzeTitel(w.name);
  if (S.akt === 'erkennen') for (const x of buehne.children) if (x !== b) x.classList.add('fort');
  sag(note === 'gut' ? S.serie > 2 ? `${S.serie} in Folge.` : LOB[Math.random() * 3 | 0] : S.gruppe ? 'Das schauen wir uns noch mal an.' : 'Merken wir uns.', S.akt === 'wissen' ? S.frage[5] : S.akt === 'einordnen' ? `${gross(w.zeit).replace(/\.?$/, '.')} ${w.von ? w.von + '. ' : ''}${w.merk.split('. ')[0].replace(/\.?$/, '.')}` : `${w.von ? w.von + ', ' : ''}${w.von ? w.zeit : gross(w.zeit)}, ${w.phase}. ${w.ort}.`);
  const r = S; fertigUm = performance.now(); weiter = () => { clearTimeout(uhr); weiter = null; if (S === r && schirm === 'spiel') { S.i++; stelle(); } }; uhr = setTimeout(weiter, S.akt === 'wissen' ? 4600 : 2800);
}
const eilig = () => { if (weiter && performance.now() - fertigUm > 380) weiter(); };
function jahrHinweis(a, w) { const p = EPOCHEN[w.ep].phasen.find(p => p[0] === a); return p[1] == null ? `Typisch ${EPOCHEN[w.ep].frage ? 'dafür' : 'dort'}: ${p[3].replace(/\. /g, '.\n').split('\n')[0]}` : w.jahr < p[1] ? 'Das Werk ist älter.' : 'Das Werk ist jünger.'; }

// ---- Lernen
function lerne() {
  const {ids, neu, wackel} = lage(), aus = neu.length ? neu : wackel.length ? misch(wackel) : misch(ids), g = [...new Set([...aus, ...(neu.length ? wackel : [])])].slice(0, GRUPPE), p = [];
  for (const e of new Set(g.map(id => W[id].ep))) if (!vonEp(e).some(gesehen)) p.push({id: g.find(id => W[id].ep === e), epoche: e});
  g.forEach((id, i) => { p.push({id}); if (g.length === 1) p.push({id, m: 'benennen'}); else if (i === 1) p.push({id: g[0], m: 'benennen'}, {id, m: 'benennen'}); else if (i > 1) p.push({id, m: 'benennen'}, {id: g[i - 2], m: 'erkennen'}); });
  misch(g).forEach(id => p.push({id, m: 'erkennen'})); misch(g.filter(id => !W[id].unsicher && !W[id].ohneOrt)).forEach(id => p.push({id, m: 'einordnen'})); misch(g).forEach(id => p.push({id, m: 'wissen'}));
  S = {gruppe: g, plan: p, patzer: {}, i: 0, serie: 0}; stelle();
}
function lernEnde() {
  const g = S.gruppe, ok = g.filter(id => !S.patzer[id]); for (const id of g) merke(id, Math.max(stufe(id), ok.includes(id) ? 1 : 0)); const rest = lage().neu.length; Ton.ende(1);
  abschluss(`${g.length} gelernt`, ok.length === g.length ? 'Alles gleich wiedererkannt.' : `${ok.length} davon gleich wiedererkannt.`, g, rest ? `Noch ${rest} neue ${rest === 1 ? 'Werk' : 'Werke'} ${beide ? 'in allen Epochen' : 'in dieser Epoche'}.` : 'Du kennst jetzt alle Werke. Teste dich, damit sie sitzen.', [[rest ? `Nächste ${Math.min(GRUPPE, rest)}` : 'Weiter festigen', 'lernen'], ['Diese testen', 'testen']]);
}
function ende() {
  const gut = S.q.filter(id => S.marken[id] === 'gut'), rest = S.q.filter(id => S.marken[id] !== 'gut'); Ton.ende(gut.length / S.q.length);
  abschluss(`${gut.length} von ${S.q.length}`, rest.length ? 'auf Anhieb gewusst.' : 'auf Anhieb gewusst. Fehlerfrei.', rest.length ? rest : gut, rest.length ? 'Diese kommen bald wieder dran:' : 'Noch einmal auf Anhieb, dann sitzen sie.', rest.length ? [['Die Fehler noch mal', 'nochmal'], ['Neue Runde', 'neue']] : [['Neue Runde', 'neue']]);
}
function abschluss(t, u, ids, satz, knoepfe) {
  const alt = S; zeige('ende'); S = {...alt, zu: ids}; setzeTitel(t); unter.textContent = u; buehne.className = 'reihe'; buehne.innerHTML = ids.map(id => `<button data-w="${id}" aria-label="${W[id].name}">${bild(id)}<small>${W[id].name}</small></button>`).join('');
  tafel.innerHTML = `<p class="satz">${satz}</p><div class="knoepfe">${knoepfe.map(([n, d], i) => `<button class="knopf ${i ? '' : 'voll'}" data-tu="${d}">${n}</button>`).join('')}<button class="knopf" data-tu="heim">Zum Zeitstrahl</button></div>`;
}

// ---- Sortieren
function sortiere() {
  if (S.i >= S.runden.length) { const ok = S.richtig; Ton.ende(ok / 5); return abschluss(`${ok} von 5`, ok === 1 ? 'Reihe ohne Fehler sortiert.' : 'Reihen ohne Fehler sortiert.', [...S.runden.at(-1)].sort((a, b) => W[a].jahr - W[b].jahr), 'So lautet die letzte Reihe, von alt nach jung.', [['Neue Runde', 'neue']]); }
  const r = S.runden[S.i]; zeige('spiel'); S.akt = 'sortieren'; S.folge = [...r].sort((a, b) => W[a].jahr - W[b].jahr); S.n = 0; S.fehl = 0; S.sperre = false; farben(ep); balken(5, S.i, k => k < S.i ? S['e' + k] : ''); $('kzahl').textContent = `${S.i + 1}/5`;
  setzeTitel('Was ist älter?'); buehne.className = 'wahlbild'; buehne.innerHTML = r.map(id => `<button data-s="${id}" aria-label="${W[id].name}">${bild(id)}<small>${W[id].name}</small></button>`).join(''); tafel.innerHTML = '<div class="zeile"><p id="ksagt" role="status"></p></div>'; sag('Tippe zuerst das älteste Werk an,', 'dann das nächste.');
}
function lege(b) {
  if (S.sperre) return eilig(); const id = b.dataset.s, soll = S.folge[S.n]; if (b.classList.contains('liegt')) return;
  if (id !== soll) { S.fehl++; S.serie = 0; Ton.falsch(); b.classList.remove('wackel'); void b.offsetWidth; b.classList.add('wackel'); return sag('Es gibt noch etwas Älteres.', `${W[id].name} kam später.`); }
  b.classList.add('liegt'); b.querySelector('small').textContent = `${S.n + 1}. ${kurzZeit(W[id])}`; Ton.gut(S.n * 2); S.n++;
  if (S.n < 4) return sag('Ja.', 'Und was kam danach?'); S['e' + S.i] = S.fehl ? 'halb' : 'gut'; if (!S.fehl) S.richtig++; S.sperre = true; sag(S.fehl ? 'Jetzt stimmt die Reihe.' : 'Perfekt sortiert.', `Zwischen dem ersten und dem letzten liegen ${(d => d < 100 ? d : 'rund ' + Math.round(d / 10) * 10)(W[S.folge[3]].jahr - W[S.folge[0]].jahr)} Jahre.`);
  const r = S; fertigUm = performance.now(); weiter = () => { clearTimeout(uhr); weiter = null; if (S === r && schirm === 'spiel') { S.i++; sortiere(); } }; uhr = setTimeout(weiter, 3200);
}

// ---- Bedienung
haus.addEventListener('click', e => {
  const pk = e.target.closest('[data-p]'); if (pk) { haus.classList.remove('ohne'); return zeigePunkt(+pk.dataset.p, !pk.closest('.lese')); }
  if (haus.dataset.schirm === 'werk' && e.target.closest('#kbuehne')) return haus.classList.toggle('ohne');
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.bereich) wechsle(d.bereich); else if (b.id === 'kzurueck') start(); else if (b.id === 'kton') { $('ton').click(); tonBild(); } else if (b.id === 'kinfo') $('info').click();
  else if (d.w) ansehen(d.w); else if (d.geh) ansehen(d.geh); else if (d.a) antworte(b); else if (d.s) lege(b);
  else if (d.e) { if (d.e !== ep) { ep = d.e; Speicher.s.epoche = ep; Speicher.lokal(); Ton.klick(); farben(ep); setzeTitel(EPOCHEN[ep].name); startTafel(); } rolle(vonEp(d.e)[0]); tafel.querySelector(`[data-e="${ep}"]`)?.focus({preventScroll: true}); }
  else if (d.b) { beide = d.b === '1'; startTafel(); tafel.querySelector(`[data-b="${d.b}"]`).focus({preventScroll: true}); }
  else if (d.m) beginne(d.m); else if (b.id === 'kepoche') epoche(ep); else if (b.id === 'kweiter') { if (schirm === 'epoche' && !zurueckZu) start(); else { S.i++; stelle(); } }
  else if (d.tu === 'heim') start(); else if (d.tu === 'lernen') beginne('lernen'); else if (d.tu === 'testen') beginne('benennen', S.gruppe); else if (d.tu === 'nochmal') beginne(S.m, S.zu); else if (d.tu === 'neue') beginne(S.m);
});
haus.addEventListener('pointerdown', e => { if (S?.sperre && !e.target.closest('button')) eilig(); });
addEventListener('keydown', e => { if (body.dataset.bereich !== 'kunst' || $('ueber').open) return; if (e.key === 'Escape' && schirm !== 'start') return start(); if (schirm === 'spiel' && /^[1-4]$/.test(e.key)) [...haus.querySelectorAll('[data-a],[data-s]')][e.key - 1]?.click(); if (schirm === 'werk' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) tafel.querySelectorAll('[data-geh]')[e.key === 'ArrowLeft' ? 0 : 1].click(); });
const tonBild = () => $('kton').classList.toggle('stumm', !Speicher.s.ton);
let gu = 0; addEventListener('resize', () => { clearTimeout(gu); gu = setTimeout(() => { if (body.dataset.bereich !== 'kunst') return; setzeTitel(text, false); if (schirm === 'start') rolle(mitte, false); nummern(); }, 80); });

function wechsle(b) {
  if (b === body.dataset.bereich) return; Speicher.s.bereich = b; Speicher.lokal(); body.dataset.bereich = b; haus.hidden = b !== 'kunst'; Ton.klick();
  if (b === 'kunst') { tonBild(); start(); } else window.__rundum?.start(false);
}
document.querySelector('#leiste .bereiche').addEventListener('click', e => { const b = e.target.closest('button')?.dataset.bereich; if (b) wechsle(b); });
body.dataset.bereich = 'geo'; if (Speicher.s.bereich === 'kunst') { body.dataset.bereich = 'kunst'; haus.hidden = false; tonBild(); start(); Schrift.bereit().then(() => { Schrift.neuMessen(); if (body.dataset.bereich === 'kunst') setzeTitel(text, false); }); }
window.__kunst = {get S() { return S; }, get schirm() { return schirm; }, start, ansehen, beginne, W};
}
