// Ablauf: Start → Runde (finden, benennen, aufzaehlen) → Ende. Dazu „Umschauen“ ohne Aufgabe.
{
const $ = id => document.getElementById(id), body = document.body, tafel = $('tafel'), titel = $('titel'), unter = $('unter');
const breit = matchMedia('(min-width:900px),(orientation:landscape) and (min-width:640px)');
const misch = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const zahl = n => n.toLocaleString('de-DE'), gross = s => s[0].toUpperCase() + s.slice(1);
const L = id => G.laender[id], nom = l => l.der || l.name, liegt = l => l.linie ? 'verläuft' : l.mehrzahl ? 'liegen' : 'liegt';

// Themen: neue (Bundesländer, Geschichte …) bekommen hier einen Eintrag und ihre eigenen Spielweisen
// art: was gefragt wird (name, stadt, flagge). ebene: welche Teile eines Landes gezeigt werden.
const NAMEN = {finden: ['Finden', 'Land antippen'], benennen: ['Benennen', 'Den Namen wählen'], aufzaehlen: ['Aufzählen', 'Alle eintippen'], schau: ['Umschauen', 'Frei entdecken']};
const TEILE = {...NAMEN, finden: ['Finden', 'Auf der Karte antippen']}, STAEDTE = {...NAMEN, finden: ['Finden', 'Stadt lesen, antippen'], benennen: ['Benennen', 'Die Hauptstadt wählen']};
const saechlich = n => ({n, titel: `Welches ${n}?`, nom: `das hervorgehobene ${n}`, akk: `das ${n}`, ein: `ein ${n}`, in: `In welchem ${n}`}), weiblich = n => ({n, titel: `Welche ${n}?`, nom: `die hervorgehobene ${n}`, akk: `die ${n}`, ein: `eine ${n}`, in: `In welcher ${n}`});
const LAND = saechlich('Land'), BUNDESLAND = saechlich('Bundesland'), PROVINZ = weiblich('Provinz'), PRAEFEKTUR = weiblich('Präfektur'), STAAT = {n: 'Staat', titel: 'Welcher Staat?', nom: 'der hervorgehobene Staat', akk: 'den Staat', ein: 'einen Staat', in: 'In welchem Staat'};
const ZEICHEN = {finden: ['Finden', 'Zeichen lesen, antippen'], benennen: ['Benennen', 'Zu Zeichen der Name'], auswaehlen: ['Auswählen', 'Zum Namen die Zeichen'], schau: NAMEN.schau};
const BUNDESSTAAT = {n: 'Bundesstaat', titel: 'Welcher Staat?', nom: 'der hervorgehobene Bundesstaat', akk: 'den Bundesstaat', ein: 'einen Bundesstaat', in: 'In welchem Bundesstaat'};
const KANTON = {n: 'Kanton', titel: 'Welcher Kanton?', nom: 'der hervorgehobene Kanton', akk: 'den Kanton', ein: 'einen Kanton', in: 'In welchem Kanton'};
// Natur: jede Art hat ihre eigenen Wörter
const NATUR = {Fluss: {titel: 'Welcher Fluss?', nom: 'der hervorgehobene Fluss', wo: 'Fließt durch', da: 'verläuft'}, See: {titel: 'Welcher See?', nom: 'der hervorgehobene See', wo: 'Am Ufer'}, Gebirge: {titel: 'Welches Gebirge?', nom: 'das hervorgehobene Gebirge', wo: 'Liegt in'}, Wüste: {titel: 'Welche Wüste?', nom: 'die hervorgehobene Wüste', wo: 'Liegt in'}, Meer: {titel: 'Welches Meer?', nom: 'das hervorgehobene Meer', wo: 'Grenzt an'}};
const NATURFOLGE = ['Flüsse', 'Seen', 'Gebirge', 'Wüsten', 'Meere'];
const THEMEN = {
  laender: {name: 'Länder', mehr: 'Länder', art: 'name', wort: LAND, modi: NAMEN},
  hauptstaedte: {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', wort: LAND, modi: {...STAEDTE, finden: ['Finden', 'Zur Stadt das Land'], benennen: ['Benennen', 'Zum Land die Stadt']}},
  flaggen: {name: 'Flaggen', mehr: 'Flaggen', art: 'flagge', wort: LAND, modi: {finden: ['Finden', 'Zur Flagge das Land'], benennen: ['Benennen', 'Zur Flagge der Name'], auswaehlen: ['Auswählen', 'Zum Land die Flagge'], schau: NAMEN.schau}},
  natur: {name: 'Natur', mehr: 'Flüsse, Gebirge und Meere', art: 'natur', ebene: 'natur', wort: {n: 'Name', akk: 'die Karte', ein: 'einen Fluss, ein Gebirge oder ein Meer'}, modi: {...NAMEN, finden: ['Finden', 'Auf der Karte antippen']}},
  'deutschland-laender': {name: 'Bundesländer', mehr: 'Bundesländer', art: 'name', ebene: 'DEU', wort: BUNDESLAND, modi: TEILE},
  'deutschland-staedte': {name: 'Hauptstädte', mehr: 'Landeshauptstädte', art: 'stadt', ebene: 'DEU', wort: BUNDESLAND, modi: STAEDTE},
  'usa-staaten': {name: 'Staaten', mehr: 'Staaten', art: 'name', ebene: 'USA', wort: STAAT, modi: TEILE},
  'usa-staedte': {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', ebene: 'USA', wort: STAAT, modi: STAEDTE},
  'china-provinzen': {name: 'Provinzen', mehr: 'Provinzen und Gebiete', art: 'name', ebene: 'CHN', wort: PROVINZ, modi: TEILE},
  'china-staedte': {name: 'Hauptstädte', mehr: 'Provinzhauptstädte', art: 'stadt', ebene: 'CHN', wort: PROVINZ, modi: STAEDTE},
  'china-zeichen': {name: 'Zeichen', mehr: 'Schriftzeichen', art: 'zeichen', ebene: 'CHN', wort: PROVINZ, modi: ZEICHEN},
  'indien-staaten': {name: 'Staaten', mehr: 'Staaten und Gebiete', art: 'name', ebene: 'IND', wort: BUNDESSTAAT, modi: TEILE},
  'indien-staedte': {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', ebene: 'IND', wort: BUNDESSTAAT, modi: STAEDTE},
  'suedkorea-provinzen': {name: 'Provinzen', mehr: 'Provinzen und Städte', art: 'name', ebene: 'KOR', wort: PROVINZ, modi: TEILE},
  'suedkorea-zeichen': {name: 'Hangul', mehr: 'Namen in Hangul', art: 'zeichen', ebene: 'KOR', wort: PROVINZ, modi: ZEICHEN},
  'suedkorea-staedte': {name: 'Hauptstädte', mehr: 'Provinzhauptstädte', art: 'stadt', ebene: 'KOR', wort: PROVINZ, modi: STAEDTE},
  'japan-zeichen': {name: 'Kanji', mehr: 'Präfekturen in Kanji', art: 'zeichen', ebene: 'JPN', wort: PRAEFEKTUR, modi: ZEICHEN},
  'oesterreich-laender': {name: 'Bundesländer', mehr: 'Bundesländer', art: 'name', ebene: 'AUT', wort: BUNDESLAND, modi: TEILE},
  'oesterreich-staedte': {name: 'Hauptstädte', mehr: 'Landeshauptstädte', art: 'stadt', ebene: 'AUT', wort: BUNDESLAND, modi: STAEDTE},
  'schweiz-kantone': {name: 'Kantone', mehr: 'Kantone', art: 'name', ebene: 'CHE', wort: KANTON, modi: TEILE},
  'schweiz-staedte': {name: 'Hauptorte', mehr: 'Hauptorte', art: 'stadt', ebene: 'CHE', wort: KANTON, modi: {...STAEDTE, benennen: ['Benennen', 'Den Hauptort wählen']}},
  'mexiko-staaten': {name: 'Staaten', mehr: 'Bundesstaaten', art: 'name', ebene: 'MEX', wort: BUNDESSTAAT, modi: TEILE},
  'mexiko-staedte': {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', ebene: 'MEX', wort: BUNDESSTAAT, modi: STAEDTE},
  'kanada-provinzen': {name: 'Provinzen', mehr: 'Provinzen und Territorien', art: 'name', ebene: 'CAN', wort: PROVINZ, modi: TEILE},
  'kanada-staedte': {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', ebene: 'CAN', wort: PROVINZ, modi: STAEDTE},
  'australien-staaten': {name: 'Staaten', mehr: 'Staaten und Territorien', art: 'name', ebene: 'AUS', wort: BUNDESSTAAT, modi: TEILE},
  'australien-staedte': {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', ebene: 'AUS', wort: BUNDESSTAAT, modi: STAEDTE},
  'japan-regionen': {name: 'Regionen', mehr: 'Regionen', art: 'name', ebene: 'JPN-R', wort: weiblich('Region'), modi: TEILE},
  'japan-praefekturen': {name: 'Präfekturen', mehr: 'Präfekturen', art: 'name', ebene: 'JPN', wort: PRAEFEKTUR, modi: TEILE},
  'japan-staedte': {name: 'Hauptstädte', mehr: 'Hauptstädte', art: 'stadt', ebene: 'JPN', wort: PRAEFEKTUR, modi: STAEDTE},
};
const themenVon = k => KONTINENTE[k].themen || ['laender', 'hauptstaedte', 'flaggen', 'natur'], art = () => THEMEN[thema].art, wort = () => THEMEN[thema].wort, ort = () => KONTINENTE[K], tief = () => !!ort().land;
const tueren = k => Object.entries(KONTINENTE).filter(([, v]) => v.land && (k === 'welt' || v.eltern === k)).sort((a, b) => a[1].name.localeCompare(b[1].name, 'de'));
// Flaggen, die man leicht verwechselt: daraus kommen die falschen Antworten
const AEHNLICH = 'TCD ROU AND MDA|IDN MCO POL SGP|IRL CIV ITA IND NER|MEX ITA HUN|NLD LUX HRV PRY RUS|AUS NZL FJI TUV|NOR ISL DNK FIN SWE|SVK SVN RUS SRB HRV|SEN MLI GIN CMR|BEL DEU UGA|VEN COL ECU|HND NIC SLV GTM ARG|QAT BHR LVA|JOR PSE SDN KWT ARE|EGY SYR IRQ YEM|GHA BOL ETH LTU GIN|LBR USA MYS TGO|TUR TUN PAK DZA AZE|JPN BGD PLW LAO|MMR LTU BOL|AUT LVA PER LBN CAN|GAB SLE UZB LSO|KNA TZA NAM COD COG|KEN MWI SSD|EST BWA FRA|THA CRI PRK|CUB PHL CZE BHS|BGR HUN TJK IRN|STP GNB GHA BFA|SOM FSM HND|CHN VNM MAR ALB|BLR BGR|UKR KAZ PLW|MRT SAU PAK|ZWE UGA MOZ|SYC MUS|BRA JAM ZAF|SMR VAT GTM|CYP KOR|GEO GBR DNK CHE|TON CHE SGP|MKD KGZ|SUR TGO BFA|KHM LAO THA|NPL BTN LKA'.split('|').map(x => x.split(' '));
let thema = THEMEN[Speicher.s.thema] ? Speicher.s.thema : 'laender', schirm = 'start', K = KONTINENTE[Speicher.s.zuletzt] ? Speicher.s.zuletzt : 'afrika', region = '', S = null, basis = null, uhr = 0, titelText = '', schauId = null, bandhoch = 0;

// ---- Mengen
const natur = () => art() === 'natur', bildlich = () => art() === 'flagge' || art() === 'zeichen', wortVon = l => NATUR[l.typ] || wort(), weltweit = () => K === 'welt' && (!region || natur());
const fragbar = l => art() !== 'stadt' || !l.land || !!l.hauptstadt && l.hauptstadt !== l.name && !l.geteilt;
const zeichenVon = l => art() === 'stadt' ? l.stadtZeichen : l.zeichen;
const laenderVon = k => G.liste.filter(l => l.kontinent && !l.ebene && (k === 'welt' || l.kontinent === k));
const vonKontinent = k => natur() ? G.liste.filter(l => l.kontinente && (k === 'welt' || l.kontinente.includes(k))) : G.liste.filter(l => l.kontinent && (k === 'welt' ? !l.ebene : l.kontinent === k && (!l.land || l.ebene === THEMEN[thema].ebene && fragbar(l))));
const imBlick = ids => { const a = ids.filter(id => !ort().weg?.includes(id)); return a.length ? a : ids; };
const pool = () => vonKontinent(K).filter(l => !region || l.region === region).map(l => l.id);
const stufe = id => Speicher.stufe(id, thema) ?? -1, merke = (id, n) => Speicher.merke(id, n, thema), gesehen = id => stufe(id) >= 0, sitzt = id => stufe(id) >= 2;
// Flaggen liegen in einer Datei (SVG, die aufwendigsten als WebP) und werden zu Bildadressen
const flaggen = {}; let flaggenDa = null;
const ladeFlaggen = () => flaggenDa ??= fetch('flaggen.json').then(r => { if (!r.ok) throw Error('flaggen.json'); return r.json(); }).then(a => { for (const f of a) flaggen[f.id] = URL.createObjectURL(f.svg ? new Blob([f.svg], {type: 'image/svg+xml'}) : new Blob([Uint8Array.from(atob(f.webp), c => c.charCodeAt(0))], {type: 'image/webp'})); }).catch(e => { flaggenDa = null; throw e; });
const bildVon = l => flaggen[l.id] || '', mitFlagge = () => schirm === 'spiel' && art() === 'flagge' && S.modus !== 'auswaehlen';
function waehle(ids, n) { // Wackelkandidaten zuerst, dann Neues, dann Aufgefrischtes
  const alt = id => (Date.now() - Speicher.wann(id, thema)) / 864e5;
  return misch(misch(ids).map(id => { const s = stufe(id); return [id, (s < 0 ? 5 : s * 5 - Math.min(12, alt(id) * .6)) + Math.random() * 9]; }).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]));
}

// ---- Aufteilung des Schirms
const namenHoehe = () => { const h = innerHeight, B = breit.matches; return mitFlagge() ? (B ? Math.min(h * .21, 176) : Math.min(h * .175, 156)) : B ? Math.min(h * .14, 124) : Math.min(h * .125, 108); };
// Fahne am Mast: volle Bandhöhe, echte Proportionen
function fahne() { const l = L(S.q[Math.min(S.i, S.q.length - 1)]), hm = namenHoehe(), h = Math.min(hm * .82, $('kopf').clientWidth * .6 / l.fb), b = h * l.fb, el = $('fahne'); el.style.height = hm + 10 + 'px'; const i = el.firstElementChild; i.style.height = h + 'px'; i.style.width = b + 'px'; i.className = l.id === 'NPL' ? 'frei' : ''; if (el.dataset.id !== l.id) { el.dataset.id = l.id; i.src = bildVon(l); i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; } return b + 12; }
function setzeTitel(t, feder = true) {
  titelText = t; const w = $('kopf').clientWidth, h = innerHeight, B = breit.matches;
  if (mitFlagge()) { const f = fahne(), b = Math.min(w - f - 22, 620); titel.style.marginLeft = f + 22 + 'px'; if (t) Schrift.setze(titel, t, b, namenHoehe() * .62, feder); else { titel.replaceChildren(); titel.dataset.t = ''; } return; }
  titel.style.marginLeft = ''; const start = schirm === 'start', hoehe = start ? (B ? Math.min(h * (h < 520 ? .2 : .25), 240) : Math.min(h * .16, 160)) : namenHoehe();
  Schrift.setze(titel, t, start ? w : Math.min(w, B ? 980 : 720), hoehe, feder);
}
function feld() {
  const w = innerWidth, h = innerHeight, B = breit.matches, th = tafel.offsetHeight, kopf = $('kopf').getBoundingClientRect();
  body.style.setProperty('--tafelhoehe', th + 'px');
  if (schirm === 'start' && !tief()) { const oben = kopf.bottom + 26, frei = (B ? h : h - th - 44) - oben, r = B ? Math.min(Math.max(frei * .66, 130), w * .36) : Math.min(w * .56, Math.max(frei * .8, 110)); return {x: B ? Math.max(w * .67, tafel.offsetWidth + r * .8) : w / 2, y: oben + r, r}; }
  const nh = schirm === 'spiel' ? namenHoehe() : 0;
  let oben = kopf.top + nh + 10; if (schirm !== 'spiel') oben = Math.max(kopf.bottom + 12, 0); if (S?.modus === 'aufzaehlen' && schirm === 'spiel') oben = kopf.top + nh * .8 + 76;
  bandhoch = oben; body.style.setProperty('--band', oben + 'px');
  const start = schirm === 'start', x0 = B ? tafel.offsetWidth * (start ? 1 : .5) : 0, u = B ? h : h - th - (start ? 44 : 0), x1 = B ? w - 50 : w; return {x: (x0 + x1) / 2, y: (oben + u) / 2, b: x1 - x0 - 24, h: u - oben - 24, oben, unten: u};
}
function blickFuer(ids, f, welt) {
  if (welt) return {lon: KONTINENTE.welt.sicht[0], lat: KONTINENTE.welt.sicht[1], r: Math.min(f.b, f.h) / 2 * .93, x: f.x, y: f.y};
  const p = G.passt(imBlick(ids), f.b, f.h); return {lon: p.lon, lat: p.lat, r: p.r * .97, x: f.x, y: f.y};
}
function grenzen() { const f = basis?.feld; if (!f) return; const w = Math.min(f.b, f.h) / 2; G.minR = w * .8; G.maxR = Math.max(6000, basis.r * 8); }
function ausrichten(d = 900) {
  const f = feld();
  if (schirm === 'start') { hin(K, d); return; }
  basis = {...blickFuer(natur() ? laenderVon(K).map(l => l.id) : S ? S.pool : pool(), f, weltweit()), feld: f}; grenzen(); const {feld: _, ...z} = basis; G.flieg(z, d);
}
function farben(sofort) { const f = FARBEN[K]; for (const k of ['grund', 'tinte', 'tafel', 'schrift', 'gut']) document.documentElement.style.setProperty('--' + k, f[k]); document.querySelector('meta[name=theme-color]').content = f.grund; G.faerbe(f, sofort); }
function zeige(s, modus = '') { schirm = s; body.dataset.schirm = s; body.dataset.modus = modus; body.dataset.thema = thema; clearTimeout(uhr); unter.textContent = ''; $('wimpel').hidden = $('zeichen').hidden = true; $('fahne').hidden = !mitFlagge(); G.puls(null); G.schilderWeg(); }

// ---- Start
let startSet = new Set();
function start(flug = true) {
  S = null; schauId = null; zeige('start'); kontinent(K, flug, true);
}
function kontinent(k, flug = true, neu = false) {
  if (KONTINENTE[k].land && !G.laender[KONTINENTE[k].land].offen) return hinein(k);
  if (k !== K) region = ''; else if (!neu) { if (flug) hin(k); return; }
  K = k; if (!themenVon(k).includes(thema)) thema = themenVon(k).find(t => THEMEN[t].art === art()) || themenVon(k)[0];
  Speicher.s.zuletzt = k; Speicher.s.thema = thema; Speicher.lokal(); G.frei = tief(); ebenen(); farben(); startSet = new Set(pool()); startTafel(); setzeTitel(KONTINENTE[k].name); standText(); if (flug) hin(k); else feld(); G.neu();
}
// Auf dem Handy verdeckt die Tafel die untere Hälfte der Kugel: Kontinent in den sichtbaren Teil rücken
let versatz = 0, tiefR = 0;
function hin(k, d = 1000, sicht = KONTINENTE[k].sicht) { const f = feld(); G.minR = 60; G.maxR = 4e4;
  if (tief()) { G.leinen = []; const b = blickFuer(pool(), f); tiefR = b.r; versatz = 0; G.flieg(b, d * 1.3); return; }
  stelleTueren(f); const unten = breit.matches ? innerHeight : innerHeight - tafel.offsetHeight - 44; versatz = Math.asin(Math.max(0, Math.min(.75, (f.y - (f.y - f.r + Math.min(unten, f.y + f.r)) / 2) / f.r))) * 180 / Math.PI; G.flieg({lon: sicht[0], lat: Math.max(-80, sicht[1] - versatz), x: f.x, y: f.y, r: f.r}, d); }
const mitteStart = () => [G.v.lon, Math.min(85, G.v.lat + versatz)];
function ebenen() {
  const o = ort(), t = tueren(K); G.ebene = o.land || natur() ? THEMEN[thema].ebene : null; G.verdeckt = o.land ? [o.land, ...(o.verdeckt || [])] : []; body.toggleAttribute('data-tief', !!o.land);
  $('hoch').lastChild.textContent = o.land ? KONTINENTE[o.eltern].name : ''; Schrift.zeichen(o.schrift); G.schrift = o.schrift || ''; body.lang = 'de'; for (const id of ['zeichen', 'tafel']) $(id).style.setProperty('--zeichen', o.schrift ? `"${o.schrift}"` : 'inherit');
  $('tueren').innerHTML = o.land || natur() || !t.length ? '' : `<button data-hin="${t.length > 1 ? '' : t[0][0]}">${t.length > 1 ? `${t.length} Länder im Detail` : t[0][1].name}<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`;
}
// Auf der Kugel steht höchstens ein Schild. Die Länder dahinter markiert nur eine kleine Nadel in ihrer Farbe.
function stelleTueren(f) {
  G.leinen = []; const t = tueren(K), b = $('tueren').firstElementChild; G.nadeln = natur() ? [] : t.map(([k, v]) => ({k, pos: v.nadel || L(v.land).pos, farbe: FARBEN[k].grund, plus: FARBEN[k].tinte})); if (!b) return;
  const w = b.offsetWidth, x = Math.min(f.x + .72 * f.r, innerWidth - w / 2 - 14), y = f.y - .86 * f.r; b.style.left = x + 'px'; b.style.top = y + 'px'; if (t.length === 1) G.leinen.push({x, y, pos: L(t[0][1].land).pos});
}
function landWahl() {
  Ton.klick(); const t = tueren(K); tafel.innerHTML = `<div class="satz kopfzeile"><span>Welches Land möchtest du öffnen?</span><button class="rund" id="wahlzu" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
  <div class="kacheln${t.length > 6 ? ' viele' : ''}" style="--n:${t.length > 4 || t.length === 3 ? 3 : t.length}">${t.map(([k, v]) => { const p = G.passt([v.land], 84, 84); return `<button data-hin="${k}" style="background:${FARBEN[k].grund};color:${FARBEN[k].tinte}"><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${G.mini([v.land], [p.lon, p.lat], p.r)}" fill="${FARBEN[k].meer}"/></svg><b>${v.name}</b><small>${v.zahl}</small></button>`; }).join('')}</div>`; hin(K, 500); }
// Ein Land aufklappen: Karte seiner Teile laden, dann hineinfliegen
async function ladeLand(k) { const v = KONTINENTE[k], l = L(v.land); if (l.offen) return; const r = await fetch(k + '.json'); if (!r.ok) throw Error(k); const d = await r.json(); if (!l.offen) { G.dazu(d.orte, d.karte, v.land); l.offen = true; } if (v.schrift) await document.fonts.load(`800 40px "${v.schrift}"`, d.orte.map(o => (o.zeichen || '') + (o.stadtZeichen || '')).join('')).catch(() => {}); }
let naturDa = null; const ladeNatur = () => naturDa ??= fetch('natur.json').then(r => { if (!r.ok) throw Error('natur.json'); return r.json(); }).then(d => G.dazu(d.orte, d.karte, 'natur')).catch(e => { naturDa = null; throw e; });
async function hinein(k) { const v = KONTINENTE[k]; try { await ladeLand(k); } catch (e) { console.warn(e); unter.textContent = `Die Karte von ${v.name} konnte nicht geladen werden. Versuch es gleich noch einmal.`; return; } if (schirm === 'start') kontinent(k); }
function standText() {
  const ids = pool(), g = ids.filter(sitzt).length, w = ids.filter(id => gesehen(id) && !sitzt(id)).length;
  unter.textContent = !g && !w ? `${ids.length} ${natur() && region || THEMEN[thema].mehr} warten auf dich.` : g === ids.length ? `Alle ${ids.length} ${THEMEN[thema].mehr} sitzen.` : `${g} von ${ids.length} ${g === 1 ? 'sitzt' : 'sitzen'}${w ? `, ${w} ${w === 1 ? 'wackelt' : 'wackeln'} noch` : ''}.`;
}
let minis = null;
function startTafel() {
  minis ??= Object.entries(KONTINENTE).filter(([, v]) => !v.land).map(([k, v]) => [k, v.name, k === 'welt' ? G.mini(G.liste.filter(l => !l.ebene).map(l => l.id), v.sicht, 22) : (() => { const ids = laenderVon(k).map(l => l.id), p = G.passt(k === 'ozeanien' ? ['AUS', 'NZL', 'PNG', 'FJI'] : ids, 35, 35); return G.mini(ids, [p.lon, p.lat], p.r); })()]);
  const alle = vonKontinent(K), offen = tueren(K), regs = K === 'welt' && !natur() ? [] : [...new Set(alle.map(l => l.region).filter(Boolean))].map(r => [r, alle.filter(l => l.region === r).length]).sort((a, b) => natur() ? NATURFOLGE.indexOf(a[0]) - NATURFOLGE.indexOf(b[0]) : a[0].localeCompare(b[0], 'de')), n = pool().length, lang = Speicher.s.lang;
  tafel.innerHTML = `<div class="reiter${themenVon(K).length > 3 ? ' eng' : ''}" role="tablist" aria-label="Thema">${themenVon(K).map(k => `<button role="tab" data-t="${k}" aria-selected="${k === thema}">${THEMEN[k].name}</button>`).join('')}</div>
  <div class="kugeln" role="group" aria-label="Kontinent wählen">${minis.map(([k, name, d]) => `<button data-k="${k}" aria-pressed="${k === K || k === ort().eltern}" aria-label="${name}" title="${name}"><svg viewBox="-22 -22 44 44"><circle r="22" fill="${FARBEN[k].grund}"/><path d="${d}" fill="${FARBEN[k].aktiv}"/></svg></button>`).join('')}</div>
  <div class="wahl">${regs.length > 1 || offen.length ? `<label><select id="region" aria-label="Gebiet"><option value="">${natur() ? 'Alles gemischt' : 'Alle Gebiete'}</option>${regs.map(([r, c]) => `<option ${r === region ? 'selected' : ''} value="${r}">${r} (${c})</option>`).join('')}${offen.length && !natur() ? `<optgroup label="Hineinzoomen">${offen.map(([k, v]) => `<option value=">${k}">${v.name}</option>`).join('')}</optgroup>` : ''}</select></label>` : `<span style="flex:1;font-weight:600">${KONTINENTE[K].ganz}</span>`}
  ${n > 10 ? `<div class="lang" role="group" aria-label="Länge der Runde"><button data-l="0" aria-pressed="${!lang}">10er-Runde</button><button data-l="1" aria-pressed="${lang}">Alle</button></div>` : ''}</div>
  <button class="lernstart" data-m="lernen"><b>Lernen</b><small>${lernText()}</small></button>
  <div class="modi">${Object.entries(THEMEN[thema].modi).map(([k, [n, kurz]]) => `<button data-m="${k}"><b>${n}</b><small>${kurz}</small></button>`).join('')}</div>`;
}

// ---- Lernen: kleine Gruppen zeigen, sofort abfragen, Fehler kommen gleich noch einmal
const LERNGROESSE = 5;
function lernLage() { const ids = pool(), neu = ids.filter(id => !gesehen(id)), wackel = ids.filter(id => gesehen(id) && !sitzt(id)); return {ids, neu, wackel}; }
function lernText() { const {neu, wackel} = lernLage(), n = Math.min(LERNGROESSE, neu.length); return neu.length ? n === 1 ? 'Das letzte neue kennenlernen' : `Die nächsten ${n} kennenlernen` : wackel.length ? 'Wackliges festigen' : 'Alles sitzt. Auffrischen'; }
function lernGruppe() { // Neues zuerst, und immer Nachbarn zusammen: So bleibt die Lage besser hängen
  const {ids, neu, wackel} = lernLage(), aus = neu.length ? neu : wackel.length ? wackel : [...ids].sort((a, b) => Speicher.wann(a, thema) - Speicher.wann(b, thema)).slice(0, 12);
  const gewicht = id => { const l = L(id); return l.linie ? l.r * .35 : l.typ === 'Meer' ? l.flaeche * .25 : l.flaeche; }, start = [...aus].sort((a, b) => gewicht(b) - gewicht(a)), erster = start[Math.random() * Math.min(3, start.length) | 0], c = G.xyz(...L(erster).pos);
  const nah = a => a.filter(id => id !== erster).sort((a, b) => G.winkel(G.xyz(...L(a).pos), c) - G.winkel(G.xyz(...L(b).pos), c));
  return [...new Set([erster, ...nah(aus), ...nah(neu.length ? wackel : [])])].slice(0, LERNGROESSE);
}
function lernPlan(g) {
  const frueh = 'benennen', spaet = bildlich() ? 'auswaehlen' : 'finden', p = [];
  g.forEach((id, i) => { p.push({id}); if (i === 1) p.push({id: g[0], m: frueh}, {id, m: frueh}); else if (i > 1) p.push({id, m: frueh}, {id: g[i - 2], m: frueh}); else if (g.length === 1) p.push({id, m: frueh}); });
  misch(g).forEach(id => p.push({id, m: spaet, schluss: true})); return p;
}
function lerne() {
  const gruppe = lernGruppe(), plan = lernPlan(gruppe);
  S = {modus: 'zeig', lernen: {gruppe, plan, patzer: {}}, thema, k: K, region, pool: pool(), q: plan.map(p => p.id), i: 0, fehl: 0, marken: {}, serie: 0, zeig: false, sperre: false, tipp: null}; lernRunde();
}
function lernRunde() { zeige('spiel', S.modus); G.frei = true; schritt(true); }
function schritt(erste) {
  if (S.i >= S.lernen.plan.length) return lernEnde();
  const p = S.lernen.plan[S.i]; S.modus = p.m || 'zeig'; S.q = S.lernen.plan.map(x => x.id); S.marken = {}; S.sperre = false; weiter = null; body.dataset.modus = S.modus; $('fahne').hidden = !mitFlagge(); G.schilderWeg();
  if (p.m) spielTafel(); else zeigKarte(p.id);
  const f = feld(); basis = {...blickFuer(natur() ? laenderVon(K).map(l => l.id) : S.pool, f, weltweit()), feld: f}; grenzen();
  if (!p.m) { balken(); G.puls(p.id); const l = L(p.id); if (art() === 'stadt') G.schild(l.id, l.hauptstadt, 0, l.stadt); else G.schild(l.id, l.name); nahAn(p.id, erste ? 1100 : 900); return; }
  if (p.m === 'finden' || bildlich() && p.m === 'benennen') { const {feld: _, ...z} = basis; G.flieg(z, 900); }
  stelle(true);
}
function zeigKarte(id) {
  const l = L(id), ze = art() === 'zeichen', nb = (l.nachbarn || []).filter(x => L(x) && !G.verdeckt.includes(x)); let text = '', extra = '';
  if (natur()) text = `${l.typ}. ${laenderText(l)}`;
  else if (ze) { text = `${gross(nom(l))}. ${wortlaut(l)}`; const v = vonKontinent(K).filter(x => x.id !== id && [...(x.zeichen || '')].some(c => l.zeichen.includes(c) && c !== '県')).slice(0, 4); if (v.length) extra = 'Teilt ein Zeichen mit' + v.map(x => `<span class="paar"><span class="zchip">${x.zeichen}</span>${x.name}</span>`).join(''); }
  else if (art() === 'flagge') { text = `So sieht die Flagge aus. ${haupt(l)}`; const v = [...new Set(AEHNLICH.filter(g => g.includes(id)).flat())].filter(x => x !== id && flaggen[x]).slice(0, 3); if (v.length) extra = 'Nicht verwechseln mit' + v.map(x => `<span class="paar"><img class="mini" alt="" src="${bildVon(L(x))}">${L(x).name}</span>`).join(''); }
  else if (art() === 'stadt') text = `${l.sitz ? 'Regierungssitz. ' : ''}${l.typ || wort().n}: ${l.name}.${l.region ? ` Gebiet: ${l.region}.` : ''}`;
  else { text = [l.typ && l.typ + '.', l.region && `Gebiet: ${l.region}.`, wortlaut(l), haupt(l), l.einwohner && `Einwohner: ${einwohner(l)}.`].filter(Boolean).join(' '); if (nb.length) extra = 'Grenzt an ' + nb.slice(0, nb.length > 6 ? 5 : 6).map(x => L(x).name).join(', ') + (nb.length > 6 ? ` und ${nb.length - 5} weitere` : '') + '.'; }
  tafel.innerHTML = `<div class="zeile lernkarte"><p id="sagt" role="status"></p><button class="knopf voll" id="weiter">Weiter</button></div>${extra ? `<p class="extra">${extra}</p>` : ''}`; sag(S.lernen.patzer[id] ? 'Noch einmal ansehen:' : gesehen(id) ? 'Zur Erinnerung:' : 'Neu:', text, art() === 'flagge' ? null : ze ? null : l);
  setzeTitel(ze ? l.zeichen : art() === 'stadt' ? l.hauptstadt : l.name); if (art() === 'name' && flaggen[id]) { const i = new Image(); i.src = bildVon(l); i.alt = `Flagge: ${l.name}`; i.className = `lernflagge${id === 'NPL' ? ' frei' : ''}`; $('sagt').before(i); }
  Ton.klick(); $('weiter').focus({preventScroll: true});
}
function lernNochmal(id) { // Nach einem Fehler: Karte zeigen und zwei Schritte später erneut fragen
  const p = S.lernen.patzer, n = p[id] = (p[id] || 0) + 1, jetzt = S.lernen.plan[S.i]; if (n > 3) return; S.lernen.plan.splice(S.i + 1, 0, {id}); S.lernen.plan.splice(Math.min(S.i + 4, S.lernen.plan.length), 0, {id, m: jetzt.m, schluss: jetzt.schluss});
}
function lernEnde() {
  const g = S.lernen.gruppe, sicher = g.filter(id => !S.lernen.patzer[id]); S.fertig = true; S.marken = {};
  for (const id of g) { S.marken[id] = sicher.includes(id) ? 'gut' : 'halb'; merke(id, Math.max(stufe(id), sicher.includes(id) ? 1 : 0)); }
  const alleWeg = lernLage(), mehr = alleWeg.neu.length; zeige('ende', 'lernen'); Ton.ende(1); setzeTitel(g.length === 1 ? 'Gelernt' : `${g.length} gelernt`);
  unter.textContent = sicher.length === g.length ? 'Alles gleich wiedererkannt.' : `${sicher.length} davon gleich wiedererkannt.`; G.gesucht = null;
  tafel.innerHTML = `<p class="satz">${mehr ? `Noch ${mehr} neue in diesem Thema.` : 'Du kennst jetzt alle in diesem Thema.'} Teste dich, damit sie sitzen.</p><div class="liste">${g.map(listenKnopf).join('')}</div>
  <div class="knoepfe"><button class="knopf voll" id="lernweiter">${mehr ? mehr === 1 ? 'Das letzte lernen' : `Nächste ${Math.min(LERNGROESSE, mehr)}` : 'Weiter festigen'}</button><button class="knopf" id="testen">Diese testen</button><button class="knopf" id="heim">Zum Globus</button></div>`; ausrichten(1000);
}
const listenKnopf = id => `<button data-z="${id}">${art() === 'flagge' ? `<img class="mini" alt="" src="${bildVon(L(id))}">` : zeichenVon(L(id)) ? `<span class="zchip">${zeichenVon(L(id))}</span>` : ''}${art() === 'stadt' ? L(id).hauptstadt : L(id).name}</button>`;

// ---- Runde
function beginne(modus, ids, p) {
  if (art() === 'flagge' && !flaggen.DEU) { unter.textContent = 'Flaggen werden geladen …'; ladeFlaggen().then(() => schirm === 'start' && beginne(modus, ids, p), () => unter.textContent = 'Die Flaggen konnten nicht geladen werden. Versuch es gleich noch einmal.'); return; }
  Ton.klick(); if (modus === 'schau') return schau(); if (modus === 'lernen') return lerne();
  const alle = p || pool(), q = ids ? misch(ids) : modus === 'aufzaehlen' ? alle : Speicher.s.lang || alle.length <= 10 ? misch(alle) : waehle(alle, 10);
  S = {modus, thema, k: K, region, pool: alle, q, i: 0, fehl: 0, marken: {}, serie: 0, zeig: false, sperre: false, tipp: null}; runde();
}
function runde() {
  if (S.lernen) return lernRunde();
  zeige('spiel', S.modus); G.frei = true; spielTafel(); if (S.modus === 'aufzaehlen') aufzaehlStand(false); balken(); ausrichten(1000);
  if (S.modus === 'aufzaehlen') { sag(natur() ? `Was kennst du? ${region || 'Flüsse, Seen, Gebirge, Wüsten und Meere'} ${KONTINENTE[K].im}.` : `Welche ${THEMEN[thema].mehr} ${region ? 'aus dem Gebiet ' + region : KONTINENTE[K].im} kennst du?`); $('eingabe').placeholder = (art() === 'stadt' ? THEMEN[thema].name === 'Hauptorte' ? 'Hauptort' : 'Hauptstadt' : wort().n) + ' eintippen'; if (matchMedia('(hover:hover)').matches) $('eingabe').focus(); } else frage(true);
}
function spielTafel() {
  const m = S.modus; tafel.innerHTML = `<div class="zeile"><p id="sagt" role="status"></p>${m === 'finden' ? '<button class="knopf" id="zeig">Zeig es mir</button>' : m === 'aufzaehlen' ? '<button class="knopf" id="tipp">Tipp</button><button class="knopf" id="aufloesen">Auflösen</button>' : ''}</div>${m === 'benennen' || m === 'auswaehlen' ? `<div class="antworten${m === 'auswaehlen' ? ' bilder' : ''}">` + '<button>&nbsp;</button>'.repeat(4) + '</div>' : ''}`;
}
function sag(a, b = '', bild) { const p = $('sagt'); if (!p) return; p.textContent = a + (b ? ' ' : ''); if (bild) { const i = new Image(); i.src = bildVon(bild); i.alt = ''; i.className = 'mini'; if (art() === 'flagge') p.prepend(i); else { const z = zeichenVon(bild); if (z) { const e = document.createElement('span'); e.className = 'zchip'; e.textContent = z; p.prepend(e); } } } if (b) { const s = document.createElement('span'); s.textContent = b; p.append(s); } }
function balken() {
  const el = $('fortschritt'), n = S.q.length; let kl;
  if (S.lernen) kl = S.q.map((_, i) => i < S.i ? 'gut' : i === S.i ? 'jetzt' : ''); else if (S.modus === 'aufzaehlen') { const f = Object.values(S.marken); kl = S.q.map((_, i) => f[i] || ''); } else kl = S.q.map((id, i) => S.marken[id] || (i === S.i ? 'jetzt' : ''));
  el.className = n > 24 ? 'viele' : ''; el.innerHTML = kl.map(k => `<i class="${k}"></i>`).join('');
  const fertig = S.lernen ? S.i : Object.keys(S.marken).length; el.setAttribute('aria-valuemax', n); el.setAttribute('aria-valuenow', fertig); $('zaehler').textContent = S.modus === 'aufzaehlen' || S.lernen ? '' : `${Math.min(S.i + 1, n)}/${n}`;
}
function frage(erste) { if (S.lernen) return schritt(erste); if (S.i >= S.q.length) return ende(); stelle(erste); }
function stelle(erste) {
  const id = S.q[S.i], l = L(id); S.fehl = 0; S.zeig = false; S.sperre = false; weiter = null; G.gesucht = id; G.puls(null); balken();
  const st = art() === 'stadt', fl = bildlich(), ze = art() === 'zeichen'; for (const x of S.q.slice(S.i + 1, S.i + 3)) if (art() === 'flagge') new Image().src = bildVon(L(x));
  if (S.modus === 'finden') {
    setzeTitel(ze ? l.zeichen : fl ? '' : st ? l.hauptstadt : l.name); const wie = matchMedia('(pointer:coarse)').matches ? 'Zwei Finger zoomen.' : tief() ? 'Ziehen verschiebt die Karte.' : 'Ziehen dreht den Globus.';
    sag(ze ? `Wie liest man das? Tippe auf ${wort().akk}.` : fl ? 'Zu welchem Land gehört diese Flagge?' : natur() ? `Wo ${l.mehrzahl ? 'sind' : 'ist'} ${nom(l)}?` : st ? `${wort().in} liegt diese Stadt?` : erste ? `Tippe auf ${wort().akk}.` : 'Wo liegt das?', ort().weg?.includes(id) ? 'Nicht im Bild? Zieh die Karte ein Stück.' : erste ? wie : '', ze ? null : l); $('zeig').hidden = false;
    if (!erste && !weltweit() && !ort().weg?.includes(id) && !G.imBild(id, bandhoch + 10, basis.feld.unten - 10)) { const {feld: _, ...z} = basis; G.flieg(z, 700); }
    return;
  }
  const bilder = S.modus === 'auswaehlen'; S.wahl = auswahl(l);
  [...tafel.querySelectorAll('.antworten button')].forEach((b, i) => { const w = L(S.wahl[i]); b.className = ''; b.disabled = false; b.dataset.a = w.id; if (bilder && ze) { b.innerHTML = '<span class="zgross"></span>'; b.firstChild.textContent = w.zeichen; b.removeAttribute('aria-label'); } else if (bilder) { b.innerHTML = '<img alt="">'; b.firstChild.src = bildVon(w); b.firstChild.className = w.id === 'NPL' ? 'frei' : ''; b.setAttribute('aria-label', `Flagge ${i + 1}`); } else { b.textContent = st ? w.hauptstadt : w.name; if (!ze && zeichenVon(w)) { const e = document.createElement('small'); e.className = 'zklein'; e.textContent = zeichenVon(w); b.append(e); } } });
  if (fl && !bilder) { setzeTitel(ze ? l.zeichen : ''); sag(ze ? 'Wie liest man das?' : 'Zu welchem Land gehört diese Flagge?'); if (!erste) { const {feld: _, ...z} = basis; G.flieg(z, 800); } return; }
  if (st || bilder) { setzeTitel(l.name); sag(st ? l.sitz ? 'Wie heißt der Regierungssitz?' : l.land === 'CHE' ? 'Wie heißt der Hauptort?' : 'Wie heißt die Hauptstadt?' : ze ? 'Wie wird das geschrieben?' : 'Welche Flagge gehört dazu?'); }
  else { setzeTitel(l.mehrzahl && thema === 'laender' ? 'Welche Länder?' : wortVon(l).titel); sag(`Wie heißt ${wortVon(l).nom}?`); }
  G.puls(id); nahAn(id, erste ? 1000 : 850);
}
function nahAn(id, d) { const f = basis.feld, p = G.passt([id], f.b, f.h); G.flieg({lon: p.lon, lat: p.lat, x: f.x, y: f.y, r: nahR(p)}, d); }
const nahR = p => natur() ? Math.min(p.r * .6, basis.r * 5, 2600) : Math.max(basis.r, Math.min(p.r * .34, basis.r * (tief() ? 3 : 6), tief() ? 4e4 : 2600));
function auswahl(l) {
  if (S.lernen) { const g = misch(S.lernen.gruppe.filter(x => x !== l.id)).slice(0, 2), rest = auswahlFrei(l).filter(x => x !== l.id && !g.includes(x)); return misch([l.id, ...g, ...rest].slice(0, 4)); }
  return auswahlFrei(l);
}
function auswahlFrei(l) {
  if (natur()) { const alle = misch(vonKontinent(K)).filter(x => x.id !== l.id && x.id !== l.teilVon && x.teilVon !== l.id), a = [...alle.filter(x => x.typ === l.typ), ...misch(G.liste.filter(x => x.typ === l.typ && x.kontinente && x.id !== l.id))]; return misch([l.id, ...new Set(a.map(x => x.id))].slice(0, 4)); }
  const kont = misch(vonKontinent(l.kontinent).map(x => x.id)), nah = misch([...new Set([...l.nachbarn, ...kont.filter(x => L(x).region === l.region)])]);
  const gleich = art() === 'flagge' ? misch([...new Set(AEHNLICH.filter(g => g.includes(l.id)).flat())]).filter(x => x !== l.id).slice(0, 2) : [];
  const a = [...new Set([...gleich, ...nah.slice(0, 2), ...kont, ...nah])].filter(x => x !== l.id && L(x) && fragbar(L(x))).slice(0, 3); return misch([l.id, ...a]);
}
let weiter = null, fertigUm = 0; // Wer nicht warten will, tippt einfach weiter
const eilig = () => { if (weiter && performance.now() - fertigUm > 380) weiter(); };
const LOB = ['Genau.', 'Stimmt.', 'Richtig.', 'Da ist es.'];
const ziel = l => art() === 'stadt' ? {name: l.hauptstadt, pos: l.stadt} : art() === 'flagge' ? {name: 'das gesuchte Land', pos: l.pos} : art() === 'zeichen' ? {name: 'das gesuchte Gebiet', pos: l.pos} : l;
const laenderText = l => { const n = l.wo.map(x => L(x)?.name).filter(Boolean); return n.length ? `${wortVon(l).wo}: ${n.slice(0, 4).join(', ')}${n.length > 4 ? ` und ${n.length - 4} weitere` : ''}.` : ''; };
const wortlaut = l => [l.laut && l.laut + '.', l.sinn && `Wörtlich: ${l.sinn}.`].filter(Boolean).join(' ');
const dazu = l => natur() ? laenderText(l) || das(l) : art() === 'zeichen' ? `${das(l)} ${wortlaut(l)}` : art() === 'name' ? haupt(l) : art() === 'flagge' ? das(l) : `${l.typ || wort().n}: ${l.name}.`;
const hw = l => l.sitz ? 'Regierungssitz' : l.land === 'CHE' ? 'Hauptort' : 'Hauptstadt';
const haupt = l => !l.hauptstadt ? '' : `${hw(l)}: ${l.hauptstadt}.`;
function geschafft(id) {
  const l = L(id), note = S.zeig || S.fehl > 2 ? 'weg' : S.fehl ? 'halb' : 'gut', alt = stufe(id); S.marken[id] = note; S.sperre = true;
  if (S.lernen) { if (note !== 'gut') lernNochmal(id); } else merke(id, note === 'gut' ? Math.max(0, alt) + 1 : note === 'halb' ? Math.max(0, Math.min(alt, 1)) : 0);
  if (note === 'gut') { Ton.gut(S.serie++); } else { S.serie = 0; Ton.gut(0); }
  G.puls(null); G.feder(id); stadtschild(l, 1500); balken();
  if (bildlich() || S.modus === 'benennen') setzeTitel(art() === 'stadt' ? l.hauptstadt : l.name);
  if (bildlich() && S.modus === 'benennen') nahAn(id, 550);
  const neuSitzt = !S.lernen && note === 'gut' && stufe(id) === 2;
  sag(note !== 'gut' && S.lernen ? 'Das schauen wir uns noch mal an.' : note === 'weg' ? 'Merken wir uns.' : neuSitzt ? 'Das sitzt.' : note === 'gut' && S.serie > 2 ? `${S.serie} in Folge.` : LOB[Math.random() * (S.modus === 'finden' ? 4 : 3) | 0], dazu(l), l); const z = $('zeig'); if (z) z.hidden = true;
  const runde = S; weiter = () => { clearTimeout(uhr); weiter = null; if (S === runde && schirm === 'spiel') { S.i++; frage(); } }; fertigUm = performance.now(); uhr = setTimeout(weiter, art() === 'zeichen' ? 2600 : natur() ? 2100 : 1250);
}
const stadtschild = (l, ms) => art() === 'stadt' ? G.schild(l.id, l.hauptstadt + (l.stadtZeichen ? ' ' + l.stadtZeichen : ''), ms, l.stadt) : G.schild(l.id, l.name + (l.zeichen ? ' ' + l.zeichen : ''), ms);
function weiterWeg(vonLL, vonL, l0) {
  let l = ziel(l0); const stadt = art() === 'stadt'; if (vonL && !vonLL) vonLL = vonL.pos; if (natur()) l = {...l, pos: G.naechsterPunkt(l0.id, vonLL)};
  if (!stadt && vonL?.nachbarn?.includes(l0.id)) { const r = richtung(vonL.pos, l.pos); return `${gross(nom(l))} ${liegt(l)} gleich daneben, weiter ${r}.`; }
  const a = vonLL || vonL.pos, km = G.winkel(G.xyz(...a), G.xyz(...l.pos)) * 111.2, r = richtung(a, l.pos);
  const fein = tief() && km < 300; return km < (tief() ? 40 : 200) ? `${gross(nom(l))} ${liegt(l)} ganz in der Nähe, etwas weiter ${r}.` : `${gross(nom(l))} ${liegt(l)} etwa ${zahl(fein ? Math.round(km / 10) * 10 : km < 1000 ? Math.round(km / 50) * 50 : Math.round(km / 100) * 100)} km weiter ${r}.`;
}
function richtung([lo, la], [lo2, la2]) { const r = Math.PI / 180, d = (lo2 - lo) * r, y = Math.sin(d) * Math.cos(la2 * r), x = Math.cos(la * r) * Math.sin(la2 * r) - Math.sin(la * r) * Math.cos(la2 * r) * Math.cos(d); return ['nördlich', 'nordöstlich', 'östlich', 'südöstlich', 'südlich', 'südwestlich', 'westlich', 'nordwestlich'][Math.round(((Math.atan2(y, x) / r + 360) % 360) / 45) % 8]; }
const das = l => `Das ${l.mehrzahl ? 'sind' : 'ist'} ${nom(l)}.`;
const istDas = g => sag.bind(null, art() === 'stadt' && g.hauptstadt ? `${das(g).slice(0, -1)}, ${haupt(g)}` : das(g));
const flg = g => art() === 'flagge' ? flaggen[g.id] ? g : null : zeichenVon(g) ? g : null;
function zeigEs() {
  const id = S.q[S.i], l = L(id); S.zeig = true; S.serie = 0; G.puls(id); stadtschild(l); if (bildlich()) setzeTitel(l.name); $('zeig').hidden = true;
  nahAn(id, 1000); sag(art() === 'stadt' ? `Hier liegt ${l.hauptstadt}, ${l.typ || wort().n}: ${l.name}.` : `Hier ${liegt(l)} ${nom(l)}.`, art() === 'zeichen' ? wortlaut(l) + ' Tippe drauf.' : 'Tippe drauf, dann geht es weiter.', l);
}
function antippen(t, px) {
  if (schirm === 'start') { const nadel = !tief() && G.nadelBei(px); if (nadel) { Ton.klick(); return hinein(nadel); }
    const auf = !natur() && t?.id && Object.keys(KONTINENTE).find(k => KONTINENTE[k].land === t.id); if (tief()) { if (L(t?.id)?.land) G.schild(t.id, L(t.id).name, 1600); return; }
    if (auf && (K === 'welt' || KONTINENTE[auf].eltern === K)) { Ton.klick(); return hinein(auf); }
    if (t?.ll) { const k = naechster(t.ll); if (k !== K) kontinent(k); else if (K !== 'welt') hin(K); } return; }
  if (schirm === 'schau') { if (t?.id) zeigLand(t.id); return; }
  if (schirm === 'ende') { if (t?.id) L(t.id).kontinent ? stadtschild(L(t.id), 1800) : G.schild(t.id, L(t.id).name, 1800); return; }
  if (S?.sperre) return eilig(); if (!S || !t) return;
  if (S.modus === 'aufzaehlen') { if (t.id && S.marken[t.id]) stadtschild(L(t.id), 1500); return; }
  if (S.modus !== 'finden') return;
  const zid = S.q[S.i], l = L(zid);
  if (t.id === zid || t.id && L(t.id).teilVon === zid) { G.schilderWeg(); return geschafft(zid); }
  if (S.zeig) return;
  if (!t.id) return t.ll && sag(natur() ? 'Daneben.' : 'Da ist Wasser.', weiterWeg(t.ll, null, l));
  const g = L(t.id); G.blitz(t.id); G.schild(t.id, g.name + (g.zeichen ? ' ' + g.zeichen : ''), 1500);
  if (S.marken[t.id]) return sag(`${gross(nom(g))}: ${g.mehrzahl ? 'die' : 'das'} hattest du schon.`, weiterWeg(t.ll, g, l));
  Ton.falsch(); if (!S.pool.includes(t.id)) return istDas(g)(g.kontinent ? weiterWeg(t.ll, g, l) : 'Das Gebiet wird nicht abgefragt.', flg(g));
  S.fehl++; S.serie = 0; if (S.fehl >= 3) { istDas(g)('', flg(g)); S.sperre = true; const r = S; uhr = setTimeout(() => { if (S === r) { S.sperre = false; zeigEs(); } }, 900); return; }
  istDas(g)(weiterWeg(t.ll, g, l), flg(g));
}
function antworte(b) {
  if (S?.sperre) return eilig(); if (!S || b.disabled) return; const id = b.dataset.a, zid = S.q[S.i];
  if (id === zid) { b.classList.add('gut'); return geschafft(zid); }
  b.classList.add('nein'); b.disabled = true; S.fehl++; S.serie = 0; Ton.falsch(); const g = L(id);
  if (art() === 'flagge') return S.modus === 'auswaehlen' ? sag(`${gross(nom(g))} ${g.mehrzahl ? 'haben' : 'hat'} diese Flagge.`, 'Welche passt dann?') : sag(`Zum Vergleich: ${g.name} sieht so aus.`, '', g);
  if (art() === 'zeichen') return S.modus === 'auswaehlen' ? sag(das(g), wortlaut(g), g) : sag(`${g.name} sieht so aus.`, g.sinn ? `Wörtlich: ${g.sinn}.` : '', g);
  if (art() === 'stadt') { G.schild(id, g.hauptstadt, 1900, g.stadt); return sag(`${g.hauptstadt} ist es nicht.`, `${g.typ || wort().n}: ${g.name}.`); }
  G.blitz(id, 1600); G.schild(id, g.name, 1900);
  sag(`${gross(nom(g))} ${liegt(g)} woanders,`, `vom gesuchten Land aus ${richtung(L(zid).pos, g.pos)}.`);
}

// ---- Aufzählen
const norm = s => s.toLowerCase().replace(/ß/g, 'ss').replace(/^(sankt|saint)\b/, 'st').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const formen = l => (!l.kontinent ? [l.name] : art() === 'stadt' ? [l.hauptstadt, ...(l.hauptstadtAuch || [])].filter(Boolean) : [l.name, ...(l.auch || [])]).flatMap(n => [norm(n), norm(n.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'))]);
function aufzaehlStand(feder) { setzeTitel(`${Object.keys(S.marken).length} von ${S.q.length}`, feder); }
function lies(enter) {
  if (S?.modus !== 'aufzaehlen' || schirm !== 'spiel') return; const e = $('eingabe'), t = norm(e.value); if (t.length < 2) return;
  const offen = S.q.filter(id => !S.marken[id]), treff = offen.find(id => formen(L(id)).includes(t));
  if (!treff) { if (enter) { const schon = S.q.find(id => formen(L(id)).includes(t)), sonst = G.liste.find(l => formen(l).includes(t)); e.classList.remove('schon'); void e.offsetWidth; e.classList.add('schon'); e.select(); const st = art() === 'stadt', frueh = st && S.q.find(id => L(id).frueher?.some(n => norm(n) === t)); sag(frueh ? `${e.value.trim()} ist nicht (mehr) die Hauptstadt.` : schon ? st ? `${L(schon).hauptstadt} hast du schon.` : `${gross(nom(L(schon)))}: ${L(schon).mehrzahl ? 'die' : 'das'} hast du schon.` : sonst ? sonst.kontinent ? `${st ? sonst.hauptstadt : gross(nom(sonst))} ${!st && sonst.mehrzahl ? 'gehören' : 'gehört'} nicht zu dieser Auswahl.` : `${sonst.name} wird nicht abgefragt.` : 'Das kenne ich nicht. Vielleicht ein Tippfehler?'); } return; }
  if (!enter && offen.some(id => id !== treff && formen(L(id)).some(f => f !== t && f.startsWith(t)))) return sag(`Meinst du ${art() === 'stadt' ? L(treff).hauptstadt : L(treff).name}?`, 'Dann bestätige mit der Eingabetaste.');
  e.value = ''; const l = L(treff), hilf = S.tipp === treff; S.marken[treff] = hilf ? 'halb' : 'gut'; if (hilf) { S.tipp = null; G.puls(null); S.serie = 0; Ton.gut(0); } else Ton.gut(S.serie++);
  if (!hilf) merke(treff, Math.max(0, stufe(treff)) + 1); else if (!gesehen(treff)) merke(treff, 0);
  G.schilderWeg(); G.feder(treff); stadtschild(l, 1600); balken(); aufzaehlStand(); const rest = offen.length - 1; sag(rest ? `Noch ${rest}.` : 'Komplett!', dazu(l), l);
  if (!rest) { S.sperre = true; const r = S; uhr = setTimeout(() => { if (S === r) ende(); }, 1300); }
  else if (!G.imBild(treff, bandhoch + 20, basis.feld.unten - 20)) G.flieg({lon: l.pos[0], lat: l.pos[1]}, 800);
}
function tipp() {
  if (S.sperre) return; const offen = S.q.filter(id => !S.marken[id]); if (!offen.length) return; const l = L(S.tipp = misch(offen)[0]); G.puls(l.id); if (!G.imBild(l.id, bandhoch + 20, basis.feld.unten - 20)) G.flieg({lon: l.pos[0], lat: l.pos[1]}, 800);
  const w = art() === 'stadt' ? l.hauptstadt : l.name; sag(art() === 'stadt' ? `${l.land === 'CHE' ? 'Der Hauptort' : 'Die Hauptstadt'} hier beginnt mit „${w.slice(0, 2)}“` : `${gross(wortVon(l).nom)} beginnt mit „${w.slice(0, 2)}“`, `und hat ${w.length} Buchstaben.`); $('eingabe').focus();
}

// ---- Ende
function ende() {
  for (const id of S.q) S.marken[id] ??= 'weg'; S.fertig = true; const gut = S.q.filter(id => S.marken[id] === 'gut'), rest = S.q.filter(id => S.marken[id] !== 'gut'), a = S.modus === 'aufzaehlen'; $('eingabe').blur();
  zeige('ende', S.modus); Ton.ende(gut.length / S.q.length); setzeTitel(`${gut.length} von ${S.q.length}`);
  unter.textContent = a ? (rest.length ? 'aus dem Kopf gewusst.' : 'aus dem Kopf gewusst. Beeindruckend.') : rest.length ? 'auf Anhieb gewusst.' : 'auf Anhieb gewusst. Fehlerfrei.';
  tafel.innerHTML = `${rest.length ? `<p class="satz">${a ? 'Diese fehlen dir noch:' : 'Diese kommen bald wieder dran:'}</p><div class="liste">${rest.map(listenKnopf).join('')}</div>` : `<p class="satz">${gut.every(sitzt) ? `Diese ${THEMEN[thema].mehr} sitzen jetzt.` : 'Noch einmal auf Anhieb, dann sitzen sie.'}</p>`}
  <div class="knoepfe">${rest.length ? `<button class="knopf voll" id="nochmal">${a ? 'Fehlende suchen' : rest.length === 1 ? 'Das eine noch mal' : `Die ${rest.length} noch mal`}</button>` : ''}<button class="knopf ${rest.length ? '' : 'voll'}" id="neue">Neue Runde</button><button class="knopf" id="heim">Zum Globus</button></div>`;
  ausrichten(1000);
}

// ---- Umschauen
function schau() { S = null; schauId = null; zeige('schau', 'schau'); G.frei = true; setzeTitel('Umschauen'); unter.textContent = `Tippe auf ${wort().ein}.`; tafel.innerHTML = `<div class="zeile"><p>${region || KONTINENTE[K].ganz}: Gestreiftes wackelt noch, volle Farbe sitzt.</p></div>`; ausrichten(900); }
// Einwohner lesbar gerundet: 1,48 Milliarden, 83,6 Millionen, 395.000
function einwohner(l) {
  const n = l.einwohner, k = (x, s) => x.toLocaleString('de-DE', {maximumFractionDigits: s});
  if (n >= 1e9) return k(n / 1e9, 2) + ' Milliarden'; if (n >= 9.995e7) return k(n / 1e6, 0) + ' Millionen'; if (n >= 9.95e5) { const m = k(n / 1e6, 1); return m + (m === '1' ? ' Million' : ' Millionen'); }
  return n >= 1e4 ? k(Math.round(n / 1e3) * 1e3, 0) : n >= 1e3 ? k(Math.round(n / 100) * 100, 0) : 'rund ' + k(Math.round(n / 100) * 100, 0);
}
const zeigWimpel = l => { const w = $('wimpel'), da = !!flaggen[l.id]; w.hidden = !da; if (!da) return; w.src = bildVon(l); w.alt = `Flagge: ${l.name}`; w.className = l.id === 'NPL' ? 'frei' : ''; const h = innerHeight < 520 ? 38 : 58, b = Math.min(h * l.fb, l.hauptstadt.length > 18 ? 76 : 116); w.style.width = b + 'px'; w.style.height = b / l.fb + 'px'; };
function steckbrief(l) { // Flagge, Hauptstadt, Einwohner auf einen Blick
  unter.innerHTML = `<span class="fakt"><i>${hw(l)}</i> <b>${l.hauptstadt.replace('Jayewardenepura', 'Jayewar\u00addenepura')}</b></span><span class="fakt"><i>Einwohner</i> <b>${einwohner(l)}</b></span>`; zeigWimpel(l);
  if (!flaggen[l.id]) ladeFlaggen().then(() => { if (schirm === 'schau' && schauId === l.id) zeigWimpel(l); }, () => {});
}
function zeigLand(id, flug) {
  if (L(id).typ && L(id).wo) return zeigNatur(id, flug);
  schauId = id; const l = L(id); Ton.klick(); G.schilderWeg(); G.puls(id); setzeTitel(l.name); $('zeichen').hidden = !l.zeichen; $('zeichen').textContent = l.zeichen || ''; unter.textContent = l.kontinent ? [wortlaut(l), l.typ && l.typ + '.', l.land && l.region && `Region: ${l.region}.`, haupt(l).slice(0, -1) + (l.stadtZeichen ? ` ${l.stadtZeichen}` : '') + (l.hauptstadt ? '.' : '')].filter(Boolean).join(' ') || (l.ebene === 'JPN-R' ? `Präfekturen: ${G.liste.filter(x => x.ebene === 'JPN' && x.region === l.name).length}.` : 'Stadtstaat.') : 'Wird im Spiel nicht abgefragt.'; $('wimpel').hidden = true; if (l.einwohner) steckbrief(l);
  const n = (l.nachbarn || []).filter(x => L(x) && !G.verdeckt.includes(x)); tafel.innerHTML = `<p class="satz">${!l.kontinent ? 'Gebiet ohne eigene Abfrage' : n.length ? (n.length === 1 ? 'Ein Nachbar:' : `${n.length} Nachbarn:`) : 'Keine Nachbarn an Land.'}</p>${n.length ? `<div class="liste">${n.map(x => `<button data-z="${x}">${L(x).name}</button>`).join('')}</div>` : '<div style="height:8px"></div>'}`;
  const f = feld(); basis = {...basis, x: f.x, y: f.y, feld: f};
  if (flug || !G.imBild(id, f.oben + 30, f.unten - 30)) G.flieg({lon: l.pos[0], lat: l.pos[1], x: f.x, y: f.y}, 800);
}

function zeigNatur(id, flug) {
  schauId = id; const l = L(id), n = l.wo.filter(L); Ton.klick(); G.schilderWeg(); G.puls(id); $('wimpel').hidden = $('zeichen').hidden = true; setzeTitel(l.name); unter.textContent = l.typ + '.';
  tafel.innerHTML = `<p class="satz">${n.length ? NATUR[l.typ].wo + ':' : 'Zu groß für eine Länderliste.'}</p>${n.length ? `<div class="liste">${n.map(x => `<button data-z="${x}">${L(x).name}</button>`).join('')}</div>` : '<div style="height:8px"></div>'}`;
  const f = feld(); basis = {...basis, x: f.x, y: f.y, feld: f}; if (flug) nahAn(id, 800);
}

// ---- Aussehen der Länder auf dem Globus
G.orte = () => schauId ? [schauId] : S && art() === 'stadt' ? [...Object.keys(S.marken), ...((S.zeig || S.modus === 'zeig') && schirm === 'spiel' ? [S.q[S.i]] : [])] : [];
G.stil = id => {
  if (natur() && !L(id).kontinente) return K === 'welt' || L(id).kontinent === K ? 'land' : 'rest';
  if (S) { const m = S.marken[id]; if (m && (schirm !== 'spiel' || m)) return m; return S.pool.includes(id) ? 'aktiv' : 'rest'; }
  if (!startSet.has(id)) return 'rest'; return sitzt(id) ? 'gut' : gesehen(id) ? 'halb' : 'aktiv';
};
const naechster = ll => { let b = 1e9, w = K; for (const k in KONTINENTE) for (const a of KONTINENTE[k].anker || []) { const d = G.winkel(G.xyz(...a), G.xyz(...ll)); if (d < b) { b = d; w = k; } } return w; };
let warte = 0, wartK = '';
G.gedreht = () => { if (schirm !== 'start' || tief()) return; const k = naechster(mitteStart()); if (k === K) { wartK = ''; return; } if (k !== wartK) { wartK = k; warte = performance.now(); } else if (performance.now() - warte > 90) { wartK = ''; kontinent(k, false); Ton.klick(); } };
// Wer weit herauszoomt oder das Land aus dem Bild zieht, landet wieder auf dem Kontinent
const hinaus = () => { Ton.klick(); kontinent(ort().eltern); };
G.gezoomt = () => { if (schirm === 'start' && tief() && G.v.r < tiefR * .45) hinaus(); };
G.losgelassen = () => { if (schirm !== 'start') return; if (tief()) { if (!G.imBild(ort().land, -innerHeight * .1, innerHeight * 1.1, -innerWidth * .1)) hinaus(); return; } const k = naechster(mitteStart()); if (k !== K) kontinent(k, false); };
G.antippen = antippen;

// ---- Bedienung
tafel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id === 'wahlzu') { startTafel(); return hin(K, 500); } if (d.hin) { Ton.klick(); return hinein(d.hin); }
  if (d.t === 'natur' && !L('N-Nil')) { unter.textContent = 'Flüsse und Gebirge werden geladen …'; return ladeNatur().then(() => schirm === 'start' && tafel.querySelector('[data-t=natur]')?.click(), () => unter.textContent = 'Die Naturkarte konnte nicht geladen werden. Versuch es gleich noch einmal.'); }
  if (d.t) { if (d.t === thema) return; Ton.klick(); if (natur() || d.t === 'natur') region = ''; thema = d.t; Speicher.s.thema = thema; Speicher.lokal(); body.dataset.thema = thema; ebenen(); startSet = new Set(pool()); startTafel(); standText(); if (!region) hin(K, 600); else hin(K, 600, region && !natur() ? (p => [p.lon, p.lat])(G.passt(pool(), 300, 300)) : undefined); tafel.querySelector(`[data-t="${thema}"]`).focus({preventScroll: true}); G.neu(); }
  else if (d.k) { Ton.klick(); if (d.k !== K) { region = ''; kontinent(d.k); tafel.querySelector(`[data-k="${d.k}"]`)?.focus({preventScroll: true}); } else hin(K); }
  else if (d.l) { Speicher.s.lang = d.l === '1'; Speicher.lokal(); startTafel(); tafel.querySelector(`[data-l="${d.l}"]`).focus(); }
  else if (d.m) beginne(d.m); else if (d.a) antworte(b);
  else if (d.z) schirm === 'schau' ? zeigLand(d.z, true) : (() => { const l = L(d.z), f = basis.feld, p = G.passt([l.id], f.b, f.h); G.schilderWeg(); stadtschild(l); G.puls(l.id); G.flieg({lon: p.lon, lat: p.lat, r: nahR(p)}, 900); })();
  else if (b.id === 'weiter') { S.i++; schritt(); } else if (b.id === 'lernweiter') beginne('lernen'); else if (b.id === 'testen') { const g = S.lernen.gruppe, p = S.pool; beginne(bildlich() ? 'benennen' : 'finden', g, p); }
  else if (b.id === 'zeig') zeigEs(); else if (b.id === 'tipp') tipp(); else if (b.id === 'aufloesen') ende();
  else if (b.id === 'nochmal') beginne(S.modus === 'aufzaehlen' ? 'finden' : S.modus, S.q.filter(id => S.marken[id] !== 'gut'), S.pool);
  else if (b.id === 'neue') beginne(S.modus); else if (b.id === 'heim') start();
});
tafel.addEventListener('change', e => { if (e.target.id !== 'region') return; if (e.target.value[0] === '>') return hinein(e.target.value.slice(1)); region = e.target.value; startSet = new Set(pool()); startTafel(); standText(); const ids = pool(), f = feld(), p = region && !natur() ? G.passt(ids, f.r * 2, f.r * 2) : null; hin(K, 800, p ? [p.lon, p.lat] : undefined); });
$('zoom').addEventListener('click', e => { const z = e.target.closest('button')?.dataset.z; if (!z) return; if (z === 'alles') { const {feld: _, ...b} = basis; G.flieg(b, 700); } else G.flieg({r: G.v.r * (z === 'rein' ? 1.7 : 1 / 1.7)}, 320); });
$('zurueck').onclick = () => start(); $('hoch').onclick = hinaus; $('tueren').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.hin) { Ton.klick(); hinein(b.dataset.hin); } else landWahl(); };
tafel.addEventListener('pointerdown', e => { if (S?.sperre && !e.target.closest('button')) eilig(); }); $('info').onclick = () => { $('ort').textContent = Speicher.fern ? 'Dein Lernstand wird zwischen deinen Geräten abgeglichen.' : 'Dein Lernstand liegt in diesem Browser.'; $('loeschen').textContent = 'Lernstand löschen'; $('ueber').showModal(); };
$('schliessen').onclick = () => $('ueber').close(); $('loeschen').onclick = e => { const b = e.currentTarget; if (b.dataset.ja) { Speicher.leere(); delete b.dataset.ja; b.textContent = 'Gelöscht'; standText(); G.neu(); } else { b.dataset.ja = 1; b.textContent = 'Wirklich alles löschen?'; } };
$('ueber').addEventListener('close', () => delete $('loeschen').dataset.ja);
const tonBild = () => { $('ton').classList.toggle('stumm', !Speicher.s.ton); $('ton').setAttribute('aria-label', Speicher.s.ton ? 'Ton ausschalten' : 'Ton einschalten'); };
$('ton').onclick = () => { Speicher.s.ton = !Speicher.s.ton; Speicher.lokal(); tonBild(); Ton.gut(0); };
$('tippen').addEventListener('submit', e => { e.preventDefault(); lies(true); }); $('eingabe').addEventListener('input', () => lies(false));
addEventListener('keydown', e => { if ($('ueber').open || document.body.dataset.bereich === 'kunst') return; if (e.key === 'Escape' && schirm !== 'start') return start(); if (e.key === 'Escape' && tief()) return hinaus(); if (e.target.matches('input,select')) return;
  if (['benennen', 'auswaehlen'].includes(S?.modus) && schirm === 'spiel' && /^[1-4]$/.test(e.key)) antworte(tafel.querySelectorAll('.antworten button')[e.key - 1]);
  if (schirm !== 'start' && (e.key === '+' || e.key === '-')) G.flieg({r: G.v.r * (e.key === '+' ? 1.5 : 1 / 1.5)}, 250); });

let gw = 0, gh = 0, gu = 0;
function neuGross() { if (innerWidth === gw && innerHeight === gh) return; const nurHoehe = innerWidth === gw && document.activeElement === $('eingabe'); gw = innerWidth; gh = innerHeight; G.groesse(); setzeTitel(titelText, false); if (!nurHoehe) ausrichten(0); }
addEventListener('resize', () => { clearTimeout(gu); gu = setTimeout(neuGross, 60); });

// ---- Los
async function los(d) {
  tonBild(); gw = innerWidth; gh = innerHeight; G.groesse();
  try { await Promise.all([G.lade(), Schrift.bereit()]); } catch (e) { console.error(e); $('lade').textContent = 'Die Karte konnte nicht geladen werden. Lade die Seite neu.'; return; }
  const zuerst = d?.S?.k || K; if (KONTINENTE[zuerst]?.land) try { await ladeLand(zuerst); } catch (e) { console.warn(e); if (d) d.S = null; if (K === zuerst) K = KONTINENTE[zuerst].eltern; }
  if (d?.S?.thema === 'natur' || thema === 'natur' && !KONTINENTE[K].land) await ladeNatur().catch(() => { thema = 'laender'; if (d) d.S = null; });
  if (!themenVon(K).includes(thema)) thema = themenVon(K)[0];
  $('lade').remove(); setTimeout(() => { ladeFlaggen().catch(() => {}); ladeNatur().catch(() => {}); }, 1800); farben(true); Speicher.wennNeu(() => { if (schirm === 'start') { standText(); } G.neu(); }); Speicher.verbinde();
  if (d?.S && KONTINENTE[d.S.k] && THEMEN[d.S.thema || 'laender'] && !d.S.fertig) { S = d.S; thema = S.thema ??= 'laender'; K = S.k; region = S.region; ebenen(); farben(true); startSet = new Set(pool()); if (art() === 'flagge') await ladeFlaggen().catch(() => {}); if (S.sperre && S.marken[S.q[S.i]]) S.i++; S.sperre = false; runde(); return; }
  const [lon, lat] = KONTINENTE[K].sicht; start(false); await document.fonts.ready; Schrift.neuMessen(); setzeTitel(titelText); const f = feld(); if (!tief()) Object.assign(G.v, {lon: lon - 80, lat: lat * .3, x: f.x, y: f.y, r: f.r}); hin(K, 1500);
}
los();
window.__rundum = {get S() { return S; }, G, kontinent, beginne, start, L};
}
