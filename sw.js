/* 順遊 Service Worker：只快取 App 自己的檔案（離線可開啟介面）；單車路線資料看過就存起來，離線也能再開。
 * 地圖圖磚、路線與搜尋服務一律直接連線、不預先下載也不另外快取，以遵守 OpenStreetMap / FOSSGIS / Nominatim 的使用政策。 */
const VERSION = 'shunyou-v6';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/ga-worker.js', 'js/demos.js', 'js/bike.js', 'css/bike.css', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return; // 外部服務不經手
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
