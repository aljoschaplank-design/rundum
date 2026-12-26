// Nur in der GitHub-Fassung: Lernstand als Datei sichern und laden, dazu der Offline-Betrieb.
(() => {
  const $ = id => document.getElementById(id), melde = t => { $('umzug').textContent = t; };
  const anzahl = stand => Object.values(stand).reduce((n, th) => n + Object.values(th).filter(v => v[0] >= 0).length, 0);
  $('sichern').onclick = async () => {
    const datei = new File([JSON.stringify({app: 'rundum', v: 1, stand: Speicher.s.stand})], 'rundum-lernstand.json', {type: 'application/json'});
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files: [datei]})) {
      try { await navigator.share({files: [datei]}); return melde('Gesichert. Öffne die Datei auf dem anderen Gerät über „Lernstand laden“.'); } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
    melde('Die Datei rundum-lernstand.json liegt in deinen Downloads.');
  };
  $('laden').onclick = () => $('ladedatei').click();
  $('ladedatei').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const d = JSON.parse(await f.text()), ok = d && d.stand && typeof d.stand === 'object' && Object.values(d.stand).every(th => th && typeof th === 'object' && !Array.isArray(th));
      if (!ok) throw 0;
      Speicher.mische(d.stand); Speicher.lokal(); melde(`Geladen, ${anzahl(Speicher.s.stand)} Einträge. Die App startet neu …`); setTimeout(() => location.reload(), 1100);
    } catch { melde('Das ist keine Lernstand-Datei von Rundum. Wähle die Datei rundum-lernstand.json.'); }
  };
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('offline.js').catch(e => console.warn('Offline-Betrieb nicht möglich', e)));
})();
