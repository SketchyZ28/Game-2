// Offline support for Throttle Bots.
// All our games share one web address, so only ever delete caches that start with 'throttle-bots-'.
// Network first: online you always get the newest build; offline it plays from the saved copy.
const CACHE = 'throttle-bots-v40';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png',
  './js/core.js', './js/scores.js', './js/physics.js', './js/tracks.js', './js/wheels.js', './js/riders.js', './js/bodies.js', './js/kit.js', './js/koon.js', './js/paint.js', './js/paint-bali.js', './js/paint-worlds.js', './js/scenery.js', './js/worlds.js', './js/sky.js', './js/input.js', './js/haptics.js', './js/music-songs.js', './js/songs.js', './js/music.js', './js/ground.js', './js/audio.js', './js/wheelies.js', './js/arcade.js', './js/dash.js', './js/garage.js', './js/shop.js', './js/game.js', './js/drag.js', './js/editor.js', './js/race.js', './js/couch.js', './js/robots.js', './js/runcode.js', './js/depth.js', './js/grit.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('throttle-bots-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(m => m || c.match('./index.html')))));
});
