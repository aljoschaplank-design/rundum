// Offline-Betrieb: Mit Netz kommt immer die neueste Fassung, ohne Netz die zuletzt gespeicherte.
const LAGER = 'rundum-3', DATEIEN = ["./", "alt.css", "anybody-latin-ext-wdth-normal.woff2", "anybody-latin-wdth-normal.woff2", "anybody-vietnamese-wdth-normal.woff2", "australien.json", "china.json", "d3-array.min.js", "d3-geo.min.js", "deutschland.json", "epoche-barock.js", "epoche-dada.js", "epoche-expressionismus.js", "epoche-gotik.js", "epoche-impressionismus.js", "epoche-jugendstil.js", "epoche-klassizismus.js", "epoche-kubismus.js", "epoche-post.js", "epoche-realismus.js", "epoche-renaissance.js", "epoche-rokoko.js", "epoche-rom.js", "epoche-romanik.js", "epoche-sachlich.js", "epoche-surreal.js", "farben.js", "flaggen.json", "github.js", "globus.js", "index.html", "indien.json", "instrument-sans-latin-ext-wght-normal.woff2", "instrument-sans-latin-wght-normal.woff2", "japan.json", "kanada.json", "kunst-bilder-2.js", "kunst-bilder.js", "kunst-daten.js", "kunst-mehr.js", "kunst-stift.js", "kunst-texte.js", "kunst.css", "kunst.js", "laender.json", "manifest.webmanifest", "mexiko.json", "natur.json", "oesterreich.json", "rundum-180.png", "rundum-192.png", "rundum-48.png", "rundum-512.png", "rundum-maske-512.png", "schrift.js", "schriften.css", "schweiz.json", "speicher.js", "spiel.js", "start.js", "stil.css", "suedkorea.json", "ton.js", "topojson-client.min.js", "usa.json", "welt-fein.json", "welt-grob.json", "zeichen.css"];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rundum-') && x !== LAGER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER), alt = () => lager.match(r, {ignoreSearch: true});
    const netz = fetch(r).then(a => { if (a.ok && a.status === 200) e.waitUntil(lager.put(r, a.clone())); return a; });
    const warten = new Promise(f => setTimeout(async () => { const a = await alt(); if (a) f(a); }, 4000)); // zähes Netz
    try { return await Promise.race([netz, warten]); } catch { return await alt() || Response.error(); }
  })());
});
