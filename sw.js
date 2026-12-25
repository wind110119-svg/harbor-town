// 第一次開啟後把整個遊戲存在手機裡，之後沒有網路也能玩。VERSION 由 npm run release 更新。
const VERSION = 'c5e87c365b';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/art.js', 'js/data.js', 'js/engine.js', 'js/folk.js', 'js/haul.js', 'js/sea.js', 'js/town.js', 'fonts/huninn.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const CACHE = 'harbor-town-' + VERSION;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('harbor-town-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
});
