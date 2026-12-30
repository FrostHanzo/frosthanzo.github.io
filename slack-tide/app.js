// Slack Tide: installing, updates and offline play. Only runs on the game's own website.
{
  const $ = i => document.getElementById(i), web = location.protocol === 'https:', local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const say = t => { $('appNote').textContent = t; }, standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  if ((web || local) && 'serviceWorker' in navigator && !/test/.test(location.hash)) {
    const btn = $('install'); let ask = null; $('getIt').hidden = false; btn.hidden = !!standalone;
    $('winApp').hidden = !/Windows/.test(navigator.userAgent); $('winApp').onclick = () => { location.href = 'https://github.com/FrostHanzo/frosthanzo.github.io/releases/latest/download/Slack-Tide-Setup.exe'; };
    const keep = () => navigator.serviceWorker.ready.then(r => r.active?.postMessage('keep')); // fetch the parks and songs not seen yet
    navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'kept') say('Saved. It plays without the internet now.'); });
    if (standalone) setTimeout(keep, 20000);
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
    addEventListener('appinstalled', () => { btn.hidden = true; say('Installed. Saving the parks and songs for offline play…'); keep(); });
    btn.onclick = async () => { if (ask) { ask.prompt(); await ask.userChoice; ask = null; } else say(/iPhone|iPad|Macintosh.*Mobile/.test(navigator.userAgent) ? 'On iPhone or iPad: tap Share, then Add to Home Screen.' : 'In Chrome or Edge, use the install icon in the address bar.'); };
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => { const ready = w => { if (!navigator.serviceWorker.controller) return; $('update').hidden = false; $('update').onclick = () => w.postMessage('update'); }; if (r.waiting) ready(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); }); setInterval(() => r.update().catch(() => { }), 36e5); }).catch(() => { });
    let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  }
}
