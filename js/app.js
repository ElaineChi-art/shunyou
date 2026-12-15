/* 順遊 — 主程式（無框架、全部在瀏覽器執行） */
'use strict';
(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- 圖示（自繪 SVG） ---------------- */
const I = {
  car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-4.5l-1.8-4.6A2 2 0 0 0 15.3 6.6H8.7a2 2 0 0 0-1.9 1.3L5 12.5z"/><path d="M5 12.5h14"/><circle cx="8" cy="17" r="1.8"/><circle cx="16" cy="17" r="1.8"/></svg>',
  bike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h6l2 7M10 9l-1.5-3H7M14 6h2.5"/><path d="M10 9l2.5 7"/></svg>',
  foot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 3 3v3M12 15l-1-5 4-1 2 4 3 1M11 10l-3 2-1 3"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  loop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/></svg>',
  oneway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2"/><path d="M7 12h12M15 8l4 4-4 4"/></svg>',
  road: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 3L5 21M16 3l3 18M12 4v3M12 10.5v3M12 17v3"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L20 4"/><circle cx="4" cy="20" r="1.6"/><circle cx="20" cy="4" r="1.6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  dna: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M8.5 7h7M8.5 17h7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10.5l5 5 5-5M4 20h16"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><circle cx="12" cy="12" r="2.5"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>',
};

/* ---------------- 常數 ---------------- */
const MODES = { car: { label: '開車', profile: 'routed-car', speedKmh: 30, gm: 'driving' }, bike: { label: '單車', profile: 'routed-bike', speedKmh: 13, gm: 'bicycling' }, foot: { label: '步行', profile: 'routed-foot', speedKmh: 4.5, gm: 'walking' } };
const DETOUR = 1.35; // 直線估算的繞路係數
const MAX_PLACES = 25;
const ROUTE_HOST = 'https://routing.openstreetmap.de';
const NOMINATIM = 'https://nominatim.openstreetmap.org';
const LS_TRIPS = 'shunyou.trips.v1', LS_CACHE = 'shunyou.cache.v1';
const GRADS = ['linear-gradient(140deg,#0f6e5a,#2aa58a)', 'linear-gradient(140deg,#c2410c,#f59e0b)', 'linear-gradient(140deg,#6d28d9,#c084fc)', 'linear-gradient(140deg,#0369a1,#38bdf8)', 'linear-gradient(140deg,#1e3a8a,#3b82f6)', 'linear-gradient(140deg,#9f1239,#fb7185)'];

/* ---------------- 儲存 ---------------- */
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
let trips = [];
try { trips = JSON.parse(localStorage.getItem(LS_TRIPS) || '[]'); } catch { trips = []; }
let cache = {};
try { cache = JSON.parse(localStorage.getItem(LS_CACHE) || '{}'); } catch { cache = {}; }
function saveTrips() { try { localStorage.setItem(LS_TRIPS, JSON.stringify(trips)); } catch {} }
function cacheGet(k) { const v = cache[k]; return v ? v.d : null; }
function cachePut(k, d) {
  cache[k] = { d, t: Date.now() };
  const keys = Object.keys(cache);
  if (keys.length > 120) keys.sort((a, b) => cache[a].t - cache[b].t).slice(0, keys.length - 100).forEach(x => delete cache[x]);
  try { localStorage.setItem(LS_CACHE, JSON.stringify(cache)); } catch { cache = {}; }
}

/* ---------------- 節流（每個服務每秒最多 1 次請求，遵守使用政策） ---------------- */
const lastCall = {};
async function politeFetch(host, url) {
  const wait = Math.max(0, (lastCall[host] || 0) + 1100 - Date.now());
  lastCall[host] = Date.now() + wait;
  if (wait) await new Promise(r => setTimeout(r, wait));
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
  try {
    const res = await fetch(url, { signal: ctl.signal, referrerPolicy: 'strict-origin-when-cross-origin' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally { clearTimeout(to); }
}

/* ---------------- 地理計算 ---------------- */
function haversine(a, b) {
  const R = 6371.0088, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)); // km
}
const coordKey = (p) => p.lon.toFixed(5) + ',' + p.lat.toFixed(5);

async function getMatrix(trip) {
  const pts = trip.places;
  const n = pts.length;
  if (trip.basis === 'road') {
    const key = 'm:' + trip.mode + ':' + pts.map(coordKey).join(';');
    let m = cacheGet(key);
    if (!m) {
      const url = `${ROUTE_HOST}/${MODES[trip.mode].profile}/table/v1/driving/${pts.map(coordKey).join(';')}?annotations=duration,distance`;
      const j = await politeFetch('route', url);
      if (j.code !== 'Ok' || !j.durations) throw new Error(j.message || '路線服務沒有回傳結果');
      m = { dur: j.durations.map(r => r.map(x => x == null ? null : x / 60)), dist: j.distances.map(r => r.map(x => x == null ? null : x / 1000)) };
      // 無法到達（例如離島、無道路）的組合：用直線估算補上，並記錄
      m.unreachable = 0;
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if (i !== k && (m.dur[i][k] == null || m.dist[i][k] == null)) {
        const km = haversine(pts[i], pts[k]) * DETOUR; m.dist[i][k] = km; m.dur[i][k] = km / MODES[trip.mode].speedKmh * 60; m.unreachable++;
      }
      cachePut(key, m);
    }
    return Object.assign({ basis: 'road' }, m);
  }
  const dist = [], dur = [];
  for (let i = 0; i < n; i++) { dist.push([]); dur.push([]); for (let k = 0; k < n; k++) { const km = i === k ? 0 : haversine(pts[i], pts[k]); dist[i].push(km); dur[i].push(km * DETOUR / MODES[trip.mode].speedKmh * 60); } }
  return { basis: 'line', dist, dur, unreachable: 0 };
}

async function getRouteGeometry(trip, order) {
  const pts = order.map(i => trip.places[i]);
  if (trip.roundTrip) pts.push(trip.places[order[0]]);
  const key = 'r:' + trip.mode + ':' + pts.map(coordKey).join(';');
  let g = cacheGet(key);
  if (g) return g;
  const url = `${ROUTE_HOST}/${MODES[trip.mode].profile}/route/v1/driving/${pts.map(coordKey).join(';')}?overview=full&geometries=geojson&steps=false`;
  const j = await politeFetch('route', url);
  if (j.code !== 'Ok' || !j.routes || !j.routes[0]) throw new Error('路線服務沒有回傳路線');
  // 簡化座標，避免 localStorage 過大
  const coords = j.routes[0].geometry.coordinates;
  const step = Math.max(1, Math.floor(coords.length / 1500));
  g = coords.filter((c, i) => i % step === 0 || i === coords.length - 1).map(c => [+c[1].toFixed(5), +c[0].toFixed(5)]);
  cachePut(key, g);
  return g;
}

/* ---------------- 格式 ---------------- */
function fmtDur(min) {
  min = Math.round(min);
  if (min < 60) return min + ' 分';
  const h = Math.floor(min / 60), m = min % 60;
  return h + ' 小時' + (m ? ' ' + m + ' 分' : '');
}
function fmtDurShort(min) { min = Math.round(min); return min < 60 ? min + ' 分' : Math.floor(min / 60) + '時' + String(min % 60).padStart(2, '0') + '分'; }
function fmtKm(km) { return km < 1 ? Math.round(km * 1000) + ' 公尺' : (km < 10 ? km.toFixed(1) : Math.round(km)) + ' 公里'; }
function clockAdd(hhmm, min) {
  const [h, m] = (hhmm || '09:00').split(':').map(Number);
  const t = h * 60 + m + Math.round(min);
  const day = Math.floor(t / 1440), r = ((t % 1440) + 1440) % 1440;
  return { text: String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'), day };
}

/* ---------------- 地圖 ---------------- */
const map = L.map('map', { zoomControl: true, attributionControl: true, tap: true }).setView([23.75, 120.95], 7);
map.zoomControl.setPosition('topright');
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '地圖 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 貢獻者</a>｜路線 <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noopener">FOSSGIS OSRM</a>｜搜尋 <a href="https://nominatim.org/" target="_blank" rel="noopener">Nominatim</a>｜<a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">回報地圖錯誤</a>'
}).addTo(map);
map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
const layerMarkers = L.layerGroup().addTo(map);
const layerRoute = L.layerGroup().addTo(map);
const layerTemp = L.layerGroup().addTo(map);

/* ---------------- 狀態 ---------------- */
let cur = null;           // 目前開啟的行程
let worker = null;
let running = false;
let lastProgress = null;
let markerById = {};

function trip() { return cur; }
function findTrip(id) { return trips.find(t => t.id === id); }

function newTrip(src) {
  const t = Object.assign({ id: uid(), name: '我的新行程', emoji: '📍', mode: 'car', basis: 'road', goal: 'time', roundTrip: true, start: '09:00', endId: null, places: [], result: null, updated: Date.now() }, src || {});
  t.places = (t.places || []).map(p => Object.assign({ id: uid(), stay: 30 }, p));
  return t;
}

/* ---------------- 畫面切換 ---------------- */
function showHome() {
  cancelRun();
  cur = null;
  if (window.__bike) window.__bike.leave();
  $('#viewTrip').hidden = true; $('#viewBike').hidden = true; $('#viewHome').hidden = false;
  $('#mapHint').hidden = true;
  layerMarkers.clearLayers(); layerRoute.clearLayers(); layerTemp.clearLayers();
  renderHome();
  drawOverview();
  if (/^#bike/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  $('#sheet').scrollTop = 0;
}
function openTrip(t) {
  cancelRun();
  cur = t;
  if (window.__bike) window.__bike.leave();
  $('#viewHome').hidden = true; $('#viewBike').hidden = true; $('#viewTrip').hidden = false;
  $('#sheet').scrollTop = 0;
  renderTrip(true);
  if (window.innerWidth <= 760 && sheetSnap === 'peek') setSnap('half');
}

/* ---------------- 首頁 ---------------- */
function tripSummaryLine(t) {
  const parts = [t.places.length + ' 個地點', MODES[t.mode].label];
  if (t.result) parts.push(fmtDur(t.result.totalMin));
  return parts.join('・');
}
function renderHome() {
  $('#btnNewTrip').innerHTML = I.plus + '建立新行程';
  if (window.__bike) window.__bike.renderEntry($('#bikeEntry'));
  const mine = trips.slice().sort((a, b) => b.updated - a.updated);
  $('#myTrips').innerHTML = mine.length ? mine.map(t => `
    <button class="trip-card" data-id="${t.id}">
      <div class="trip-emoji">${esc(t.emoji || '📍')}</div>
      <div class="trip-meta"><b>${esc(t.name)}</b><span>${esc(tripSummaryLine(t))}</span></div>
      ${t.result && !t.result.stale ? '<span class="badge">已排好</span>' : '<span class="badge todo">未排序</span>'}
    </button>`).join('') : '<div class="empty-mine">還沒有行程。建立一個，或先試試下面的範例 👇</div>';
  $('#demoTrips').innerHTML = (window.DEMO_TRIPS || []).map((d, i) => `
    <button class="demo-card" data-demo="${d.id}" style="background:${GRADS[i % GRADS.length]}">
      <span class="de">${d.emoji}</span><b>${esc(d.name)}</b><span>${esc(d.city)}・${d.places.length} 站・${MODES[d.mode].label}</span>
    </button>`).join('');
  $$('#myTrips .trip-card').forEach(b => b.onclick = () => openTrip(findTrip(b.dataset.id)));
  $$('#demoTrips .demo-card').forEach(b => b.onclick = () => {
    const d = window.DEMO_TRIPS.find(x => x.id === b.dataset.demo);
    let t = trips.find(x => x.fromDemo === d.id && !x.edited);
    if (!t) { t = newTrip({ name: d.name, emoji: d.emoji, mode: d.mode, roundTrip: d.roundTrip, start: d.start, places: d.places.map(p => ({ ...p })), fromDemo: d.id }); trips.push(t); saveTrips(); }
    openTrip(t);
  });
}
function drawOverview() {
  const pts = [];
  (window.DEMO_TRIPS || []).forEach(d => d.places.forEach(p => pts.push([p.lat, p.lon])));
  trips.forEach(t => t.places.forEach(p => pts.push([p.lat, p.lon])));
  pts.forEach(ll => L.circleMarker(ll, { radius: 4, color: '#fff', weight: 1.5, fillColor: '#0f6e5a', fillOpacity: .85 }).addTo(layerMarkers));
  map.flyToBounds(L.latLngBounds([[21.85, 119.9], [25.35, 122.05]]), fitOpts(0.8));
}

/* ---------------- 行程頁 ---------------- */
function markStale(reason) {
  const t = trip();
  if (t.result) t.result.stale = reason || true;
  t.updated = Date.now(); t.edited = true;
  saveTrips();
}
function displayOrder(t) {
  if (t.result && !t.result.stale && t.result.order && t.result.order.length === t.places.length) return t.result.order;
  return t.places.map((_, i) => i);
}

function renderSettings() {
  const t = trip();
  $$('#segMode button').forEach(b => { b.innerHTML = I[b.dataset.v] + MODES[b.dataset.v].label; b.classList.toggle('on', b.dataset.v === t.mode); b.setAttribute('aria-checked', b.dataset.v === t.mode); b.setAttribute('role', 'radio'); });
  $('#chipLoop').innerHTML = (t.roundTrip ? I.loop + '回到出發點' : I.oneway + '單程不回頭');
  $('#chipLoop').classList.toggle('on', true);
  $('#chipBasis').innerHTML = t.basis === 'road' ? I.road + '實際路網' : I.ruler + '直線估算';
  $('#chipBasis').classList.toggle('on', t.basis === 'road');
  $('#chipBasis').classList.toggle('warn', t.basis !== 'road');
  $('#chipGoal').innerHTML = I.target + (t.goal === 'time' ? '最省時間' : '最短距離');
  $('#chipGoal').classList.add('on');
  $('#startTime').value = t.start || '09:00';
}

function renderTrip(fit) {
  const t = trip();
  $('#tripName').value = t.name;
  renderSettings();
  renderPlaces();
  renderMarkers();
  renderResult();
  updateCta();
  $('#mapHint').hidden = t.places.length > 0;
  if (fit) fitAll();
}

function renderPlaces() {
  const t = trip();
  const order = displayOrder(t);
  const ol = $('#placeList');
  $('#emptyPlaces').hidden = t.places.length > 0;
  $('#emptyPlaces .empty-art').innerHTML = I.pin;
  ol.innerHTML = order.map((idx, k) => {
    const p = t.places[idx];
    const isStart = idx === 0, isEnd = !t.roundTrip && p.id === t.endId;
    const cls = isStart ? 'start' : (isEnd ? 'end' : '');
    return `<li class="place" data-id="${p.id}">
      <div class="pin-num ${cls}">${k + 1}</div>
      <div class="place-body">
        <input class="place-name" value="${esc(p.name)}" aria-label="地點名稱" maxlength="40">
        <div class="place-sub">
          ${isStart ? '<span class="tag start">出發</span>' : ''}${isEnd ? '<span class="tag end">終點</span>' : ''}
          <span>停留</span>
          <span class="stay"><button data-act="minus" aria-label="減少停留時間">−</button><em>${p.stay ? fmtDur(p.stay) : '不停留'}</em><button data-act="plus" aria-label="增加停留時間">+</button></span>
        </div>
      </div>
      <div class="place-more"><button aria-label="更多動作" data-act="menu">${I.more}</button></div>
    </li>`;
  }).join('');
  $$('.place', ol).forEach(li => {
    const id = li.dataset.id;
    const p = t.places.find(x => x.id === id);
    $('.place-name', li).addEventListener('change', e => { p.name = e.target.value.trim() || p.name; t.updated = Date.now(); saveTrips(); renderMarkers(); renderResult(); });
    $('[data-act=minus]', li).onclick = () => { p.stay = Math.max(0, (p.stay || 0) - 15); afterStayChange(); };
    $('[data-act=plus]', li).onclick = () => { p.stay = Math.min(600, (p.stay || 0) + 15); afterStayChange(); };
    $('[data-act=menu]', li).onclick = (e) => { e.stopPropagation(); openPlaceMenu(li, p); };
    li.addEventListener('mouseenter', () => highlight(id, true));
    li.addEventListener('mouseleave', () => highlight(id, false));
    li.addEventListener('click', (e) => { if (e.target.closest('button,input')) return; const m = markerById[id]; if (m) map.panTo(m.getLatLng()); });
  });
}
function afterStayChange() {
  const t = trip(); t.updated = Date.now();
  // 停留時間不影響最佳順序（成本只算移動），只需重算行程表
  if (t.result && !t.result.stale) recomputeTimeline(t);
  saveTrips(); renderPlaces(); renderResult();
}

function closeMenus() { $$('.menu').forEach(m => m.remove()); }
document.addEventListener('click', closeMenus);
function openPlaceMenu(li, p) {
  closeMenus();
  const t = trip();
  const idx = t.places.indexOf(p);
  const m = document.createElement('div'); m.className = 'menu';
  const items = [];
  if (idx !== 0) items.push(['start', '設為出發點']);
  if (!t.roundTrip && idx !== 0) items.push(p.id === t.endId ? ['unend', '取消指定終點'] : ['end', '設為終點']);
  items.push(['zoom', '在地圖上查看']);
  items.push(['del', '刪除', 'danger']);
  m.innerHTML = items.map(([a, l, c]) => `<button data-a="${a}" class="${c || ''}">${l}</button>`).join('');
  $('.place-more', li).appendChild(m);
  m.onclick = (e) => {
    e.stopPropagation();
    const a = e.target.dataset.a; if (!a) return;
    closeMenus();
    if (a === 'start') { t.places.splice(idx, 1); t.places.unshift(p); if (t.endId === p.id) t.endId = null; markStale(); renderTrip(); toast(`「${p.name}」設為出發點`); }
    if (a === 'end') { t.endId = p.id; markStale(); renderTrip(); toast(`「${p.name}」設為終點`); }
    if (a === 'unend') { t.endId = null; markStale(); renderTrip(); }
    if (a === 'zoom') { map.setView([p.lat, p.lon], 16); if (window.innerWidth <= 760) setSnap('peek'); }
    if (a === 'del') removePlace(p);
  };
}
function removePlace(p) {
  const t = trip();
  const idx = t.places.indexOf(p);
  t.places.splice(idx, 1);
  if (t.endId === p.id) t.endId = null;
  markStale();
  renderTrip();
  toast(`已刪除「${p.name}」`, '復原', () => { t.places.splice(idx, 0, p); markStale(); renderTrip(); });
}

function addPlace(p, opts = {}) {
  const t = trip();
  if (!t) return;
  if (t.places.length >= MAX_PLACES) { toast(`一個行程最多 ${MAX_PLACES} 個地點`); return; }
  if (t.places.some(x => Math.abs(x.lat - p.lat) < 1e-5 && Math.abs(x.lon - p.lon) < 1e-5)) { toast('這個地點已經在行程裡了'); return; }
  const np = Object.assign({ id: uid(), stay: t.places.length === 0 ? 0 : 30 }, p);
  t.places.push(np);
  markStale();
  renderTrip();
  if (!opts.noPan) fitAll();
  toast(`已加入「${np.name}」` + (t.places.length === 1 ? '（出發點）' : ''));
  if (t.places.length === 1 && t.name === '我的新行程') { /* 保留預設名稱 */ }
}

function markerIcon(label, cls) {
  return L.divIcon({ className: '', html: `<div class="mk ${cls}"><span>${label}</span></div>`, iconSize: [32, 32], iconAnchor: [5, 30], tooltipAnchor: [12, -18] });
}
function renderMarkers(orderOverride) {
  const t = trip();
  layerMarkers.clearLayers(); markerById = {};
  const order = orderOverride || displayOrder(t);
  order.forEach((idx, k) => {
    const p = t.places[idx];
    const cls = idx === 0 ? 'start' : (!t.roundTrip && p.id === t.endId ? 'end' : '');
    const m = L.marker([p.lat, p.lon], { icon: markerIcon(k + 1, cls), riseOnHover: true, keyboard: true, title: p.name })
      .bindTooltip(esc(p.name), { className: 'lbl', direction: 'right' });
    m.on('click', () => {
      const li = $(`.place[data-id="${p.id}"]`);
      if (li) { li.scrollIntoView({ block: 'center', behavior: 'smooth' }); li.classList.add('hl'); setTimeout(() => li.classList.remove('hl'), 1400); }
    });
    m.addTo(layerMarkers); markerById[p.id] = m;
  });
  if (!orderOverride) drawRouteFromResult();
}
function highlight(id, on) {
  const m = markerById[id]; if (!m) return;
  const el = m.getElement && m.getElement(); if (el) $('.mk', el)?.classList.toggle('hl', on);
  if (on) m.openTooltip(); else m.closeTooltip();
}

function fitOpts(maxZoomAdj) {
  const mobile = window.innerWidth <= 760;
  const sheetH = mobile ? $('#sheet').getBoundingClientRect().height : 0;
  return { paddingTopLeft: [40, mobile ? 50 : 40], paddingBottomRight: [mobile ? 40 : 70, sheetH + 30], maxZoom: 16, duration: 0.6 };
}
function fitAll() {
  const t = trip();
  if (!t || !t.places.length) { map.flyToBounds(L.latLngBounds([[21.85, 119.9], [25.35, 122.05]]), fitOpts()); return; }
  const b = L.latLngBounds(t.places.map(p => [p.lat, p.lon]));
  if (t.places.length === 1) map.flyTo([t.places[0].lat, t.places[0].lon], 15, { duration: 0.6 });
  else map.flyToBounds(b, fitOpts());
}

/* ---------------- 搜尋（Nominatim：只在按 Enter／搜尋時查詢，不做即時自動完成） ---------------- */
async function doSearch() {
  const q = $('#searchInput').value.trim();
  const box = $('#searchResults');
  if (!q) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = '<div class="sr-msg">搜尋中…</div>';
  const key = 's:' + q;
  try {
    let r = cacheGet(key);
    if (!r) {
      const b = map.getBounds();
      const params = new URLSearchParams({ q, format: 'jsonv2', limit: '8', 'accept-language': 'zh-TW', countrycodes: 'tw', addressdetails: '0' });
      if (map.getZoom() >= 10) { params.set('viewbox', [b.getWest(), b.getNorth(), b.getEast(), b.getSouth()].map(x => x.toFixed(4)).join(',')); }
      r = await politeFetch('nominatim', `${NOMINATIM}/search?${params}`);
      r = r.map(x => ({ name: x.name || x.display_name.split(',')[0], addr: x.display_name, lat: +x.lat, lon: +x.lon }));
      cachePut(key, r);
    }
    if (!r.length) { box.innerHTML = '<div class="sr-msg">找不到「' + esc(q) + '」。試試更完整的名稱，或直接點地圖加入。</div>'; return; }
    box.innerHTML = r.map((x, i) => `<button class="sr-item" data-i="${i}"><span class="ic">${I.pin}</span><div><b>${esc(x.name)}</b><span>${esc(shortAddr(x.addr))}</span></div></button>`).join('') + '<div class="sr-src">搜尋資料：Nominatim／OpenStreetMap</div>';
    $$('.sr-item', box).forEach(b => {
      b.onmouseenter = () => { layerTemp.clearLayers(); const x = r[b.dataset.i]; L.marker([x.lat, x.lon], { icon: L.divIcon({ className: '', html: '<div class="mk-temp"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(layerTemp); };
      b.onclick = () => { const x = r[b.dataset.i]; layerTemp.clearLayers(); box.hidden = true; $('#searchInput').value = ''; addPlace({ name: x.name, lat: x.lat, lon: x.lon, addr: shortAddr(x.addr) }); };
    });
  } catch (e) {
    box.innerHTML = '<div class="sr-msg">搜尋服務暫時連不上（' + esc(e.message) + '）。可以直接點地圖加入地點。</div>';
  }
}
function shortAddr(a) { const parts = String(a || '').split(',').map(s => s.trim()).filter(s => !/^\d{3,6}$/.test(s) && s !== '臺灣'); return parts.slice(1, 5).reverse().join(''); }

/* 點地圖加入（反向地理編碼取得名稱，失敗就用預設名稱） */
map.on('click', async (e) => {
  const t = trip();
  if (!t || running) return;
  closeMenus(); $('#searchResults').hidden = true;
  if (map.getZoom() < 11) { toast('先把地圖放大到街道層級，再點選要加入的位置'); return; }
  const { lat, lng } = e.latlng;
  const tempName = '地圖上的地點 ' + (t.places.length + 1);
  layerTemp.clearLayers();
  L.marker([lat, lng], { icon: L.divIcon({ className: '', html: '<div class="mk-temp"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(layerTemp);
  let name = tempName, addr = '';
  try {
    const key = 'rv2:' + lat.toFixed(4) + ',' + lng.toFixed(4);
    let r = cacheGet(key);
    if (!r) {
      r = await politeFetch('nominatim', `${NOMINATIM}/reverse?format=jsonv2&lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}&zoom=18&accept-language=zh-TW`);
      const a = r.address || {};
      const nice = r.name || (a.road ? a.road + (a.house_number ? ' ' + a.house_number : '') : '') || a.neighbourhood || a.suburb || a.village || a.town || a.city_district || '';
      r = { name: nice, display_name: r.display_name || '' };
      cachePut(key, r);
    }
    if (r && r.name) { name = r.name; addr = shortAddr(r.display_name); }
  } catch { /* 用預設名稱 */ }
  layerTemp.clearLayers();
  if (trip() !== t) return;
  addPlace({ name, lat: +lat.toFixed(6), lon: +lng.toFixed(6), addr }, { noPan: true });
});

/* ---------------- 最佳化 ---------------- */
function updateCta() {
  const t = trip();
  const btn = $('#btnOptimize');
  const n = t.places.length;
  if (running) { btn.innerHTML = I.dna + '演化中…'; btn.disabled = true; return; }
  btn.disabled = n < 3;
  const done = t.result && !t.result.stale;
  btn.innerHTML = I.dna + (done ? '重新演化一次' : '排出最順路線');
  $('#ctaNote').textContent = n < 3 ? `再加入 ${3 - n} 個地點就能排路線` : (t.result && t.result.stale ? '地點或設定改了，按一下重新排' : `${n} 個地點・${t.basis === 'road' ? '用實際路網時間' : '用直線距離估算'}・${t.goal === 'time' ? '以總移動時間最短為目標' : '以總移動距離最短為目標'}`);
}

function cancelRun() {
  const was = running;
  if (worker) { worker.terminate(); worker = null; }
  running = false;
  $('#btnCancel').hidden = true;
  if (was && trip()) { $('#gaPanel').hidden = true; renderMarkers(); renderResult(); updateCta(); toast('已停止演化'); }
}

async function optimize() {
  const t = trip();
  if (!t || t.places.length < 3 || running) return;
  running = true; updateCta();
  $('#btnCancel').hidden = false;
  $('#resultPanel').hidden = true;
  const panel = $('#gaPanel'); panel.hidden = false;
  $('#verifyBox').hidden = true; $('#lgOpt').hidden = true;
  $('.ga-label', panel).textContent = '取得各地點之間的交通時間…';
  $('#gaGen').textContent = '0'; $('#gaGens').textContent = '—'; $('#gaBest').textContent = '—';
  $('#gaFacts').textContent = ''; $('#gaIslands').innerHTML = '';
  clearChart();
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  layerRoute.clearLayers();

  let mx;
  try { mx = await getMatrix(t); }
  catch (e) {
    toast('路線服務暫時連不上，本次改用直線估算');
    t.basis = 'line'; renderSettings();
    mx = await getMatrix(t);
    mx.fallback = '路線服務連線失敗（' + e.message + '），已自動改用直線估算';
  }
  if (trip() !== t || !running) { running = false; return; }
  const M = t.goal === 'time' ? mx.dur : mx.dist;
  const endIdx = (!t.roundTrip && t.endId) ? t.places.findIndex(p => p.id === t.endId) : null;
  const n = t.places.length;
  const gens = n <= 6 ? 120 : n <= 10 ? 250 : n <= 16 ? 400 : 600;
  // 網址加 ?anim=秒數 可放慢演化動畫（教學／錄影用，不影響計算結果）
  const animQ = +new URLSearchParams(location.search).get('anim');
  const params = { islands: 4, popSize: n <= 10 ? 40 : 80, generations: gens, polish: true, verify: true, animateMs: animQ > 0 && animQ <= 30 ? animQ * 1000 : 2600 };

  $('.ga-label', panel).textContent = '基因演算法演化中';
  $('#gaGens').textContent = gens;
  const histBest = [], histAvg = [];
  const unit = t.goal === 'time' ? (v) => fmtDur(v) : (v) => fmtKm(v);
  const shortUnit = t.goal === 'time' ? fmtDurShort : (v) => fmtKm(v);

  worker = new Worker('js/ga-worker.js');
  worker.onmessage = async (ev) => {
    const d = ev.data;
    if (d.type === 'progress') {
      lastProgress = d;
      histBest.push([d.gen, d.best]); histAvg.push([d.gen, d.avg]);
      $('#gaGen').textContent = d.gen;
      $('#gaBest').textContent = unit(d.best);
      $('#gaIslands').innerHTML = d.islandBest.map((v, i) => `<div class="isl">族群 ${i + 1}<b>${shortUnit(v)}</b></div>`).join('');
      drawChart(histBest, histAvg, gens, null);
      drawEvolvingRoute(t, d.order);
    } else if (d.type === 'done') {
      running = false; worker.terminate(); worker = null; $('#btnCancel').hidden = true;
      finishResult(t, mx, d, params, histBest, histAvg, gens, endIdx);
    } else if (d.type === 'error') {
      running = false; worker.terminate(); worker = null; updateCta();
      toast('計算發生錯誤：' + d.message);
    }
  };
  worker.onerror = (e) => { running = false; updateCta(); toast('計算執行緒錯誤：' + (e.message || '')); };
  worker.postMessage({ type: 'solve', M, roundTrip: t.roundTrip, endIdx: endIdx >= 0 ? endIdx : null, params });
}

function drawEvolvingRoute(t, order) {
  layerRoute.clearLayers();
  const ll = order.map(i => [t.places[i].lat, t.places[i].lon]);
  if (t.roundTrip) ll.push(ll[0]);
  L.polyline(ll, { color: '#f26b3a', weight: 4, opacity: .9, dashArray: '8 8', lineCap: 'round' }).addTo(layerRoute);
  renderMarkers(order);
}

function legStats(t, mx, order) {
  const legs = [];
  for (let k = 0; k < order.length - 1; k++) legs.push({ from: order[k], to: order[k + 1], min: mx.dur[order[k]][order[k + 1]], km: mx.dist[order[k]][order[k + 1]] });
  if (t.roundTrip) legs.push({ from: order[order.length - 1], to: order[0], min: mx.dur[order[order.length - 1]][order[0]], km: mx.dist[order[order.length - 1]][order[0]] });
  return legs;
}
function sumLegs(legs) { return legs.reduce((a, l) => ({ min: a.min + l.min, km: a.km + l.km }), { min: 0, km: 0 }); }

function finishResult(t, mx, d, params, histBest, histAvg, gens, endIdx) {
  const order = d.order;
  const legs = legStats(t, mx, order);
  const tot = sumLegs(legs);
  // 原本（加入順序）的總成本，供比較
  const initOrder = t.places.map((_, i) => i);
  if (endIdx != null && endIdx >= 0) { initOrder.splice(initOrder.indexOf(endIdx), 1); initOrder.push(endIdx); }
  const initTot = sumLegs(legStats(t, mx, initOrder));
  t.result = {
    order, legs, travelMin: tot.min, km: tot.km, basis: mx.basis, fallback: mx.fallback || null, unreachable: mx.unreachable || 0,
    goal: t.goal, mode: t.mode, roundTrip: t.roundTrip,
    initMin: initTot.min, initKm: initTot.km,
    ga: { cost: d.gaCost, final: d.cost, polished: d.polished, exact: d.exact ? d.exact.cost : null, exactOrder: d.exact ? d.exact.order : null, gens, islands: params.islands, pop: params.popSize, evals: d.evaluations, ms: d.ms },
    geometry: null, stale: false, at: Date.now()
  };
  recomputeTimeline(t);
  t.updated = Date.now(); saveTrips();
  // 最終圖表（含精確解參考線）
  drawChart(histBest, histAvg, gens, d.exact ? d.exact.cost : null);
  renderGaFacts(t);
  renderPlaces(); renderMarkers(); renderResult(); updateCta();
  fetchGeometry(t);
}

function recomputeTimeline(t) {
  const r = t.result; if (!r) return;
  const stayTotal = r.order.reduce((a, i) => a + (t.places[i].stay || 0), 0);
  r.stayMin = stayTotal;
  r.totalMin = r.travelMin + stayTotal;
}

async function fetchGeometry(t) {
  const r = t.result;
  if (!r || r.basis !== 'road') { drawRouteFromResult(); return; }
  try {
    const g = await getRouteGeometry(t, r.order);
    if (t.result === r) { r.geometry = true; drawRouteFromResult(g); }
  } catch (e) {
    drawRouteFromResult();
    toast('路線形狀暫時無法取得，先以直線示意');
  }
}

function drawRouteFromResult(geom) {
  layerRoute.clearLayers();
  const t = trip(); if (!t || !t.result || t.result.stale) return;
  const r = t.result;
  let ll;
  if (!geom && r.basis === 'road') {
    const pts = r.order.map(i => t.places[i]); if (t.roundTrip) pts.push(t.places[r.order[0]]);
    geom = cacheGet('r:' + t.mode + ':' + pts.map(coordKey).join(';'));
  }
  if (geom) {
    ll = geom;
    L.polyline(ll, { color: '#fff', weight: 9, opacity: .95, lineCap: 'round', lineJoin: 'round' }).addTo(layerRoute);
    L.polyline(ll, { color: '#2563eb', weight: 5.5, opacity: .95, lineCap: 'round', lineJoin: 'round' }).addTo(layerRoute);
  } else {
    ll = r.order.map(i => [t.places[i].lat, t.places[i].lon]); if (t.roundTrip) ll.push(ll[0]);
    L.polyline(ll, { color: '#fff', weight: 8, opacity: .9 }).addTo(layerRoute);
    L.polyline(ll, { color: '#2563eb', weight: 4.5, opacity: .9, dashArray: '2 10', lineCap: 'round' }).addTo(layerRoute);
  }
  // 箭頭：直線示意時在每一段中點標示方向（道路路線不畫，避免箭頭偏離道路）
  if (!geom) for (let k = 0; k < r.order.length - (t.roundTrip ? 0 : 1); k++) {
    const a = t.places[r.order[k]], b = t.places[r.order[(k + 1) % r.order.length]];
    const p1 = map.latLngToLayerPoint([a.lat, a.lon]), p2 = map.latLngToLayerPoint([b.lat, b.lon]);
    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI;
    if (r.order.length > 14) continue;
    L.marker([(a.lat + b.lat) / 2, (a.lon + b.lon) / 2], { interactive: false, keyboard: false, icon: L.divIcon({ className: '', iconSize: [16, 16], iconAnchor: [8, 8], html: `<svg width="16" height="16" viewBox="0 0 16 16" style="transform:rotate(${ang}deg);filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))"><path d="M3 3l10 5-10 5 3-5z" fill="#2563eb" stroke="#fff" stroke-width="1.2"/></svg>` }) }).addTo(layerRoute);
  }
}
map.on('zoomend', () => { if (trip() && trip().result && !running) drawRouteFromResult(); });

/* ---------------- 結果呈現 ---------------- */
function renderGaFacts(t) {
  const r = t.result; if (!r) return;
  const g = r.ga;
  const unit = r.goal === 'time' ? (v) => fmtDur(v) : (v) => fmtKm(v);
  $('#gaPanel').hidden = false;
  $('.ga-label', $('#gaPanel')).textContent = '演化完成';
  $('#gaGen').textContent = g.gens; $('#gaGens').textContent = g.gens;
  $('#gaBest').textContent = unit(g.final);
  $('#gaFacts').innerHTML = `${g.islands} 個族群 × 每族群 ${g.pop} 條染色體，演化 ${g.gens} 代，共評估 ${g.evals.toLocaleString('zh-TW')} 種順序，耗時 ${g.ms < 1000 ? g.ms + ' 毫秒' : (g.ms / 1000).toFixed(1) + ' 秒'}（含動畫放慢）。<br>基因演算法找到 ${unit(g.cost)}` + (g.polished ? `，2-opt 精修再縮短到 <b>${unit(g.final)}</b>。` : `；2-opt 精修沒有找到更好的順序。`);
  const vb = $('#verifyBox'); vb.hidden = false;
  if (g.exact != null) {
    const diff = (g.final - g.exact) / g.exact;
    $('#lgOpt').hidden = false;
    if (Math.abs(g.final - g.exact) < 1e-6) {
      vb.className = 'verify ok';
      vb.innerHTML = I.check + `<div><b>已驗證是最佳順序。</b>用 Held-Karp 動態規劃窮盡所有可能，最佳值也是 ${unit(g.exact)}，與基因演算法的答案相同。</div>`;
    } else {
      vb.className = 'verify diff';
      vb.innerHTML = I.info + `<div>精確解是 ${unit(g.exact)}，這次的答案多了 ${(diff * 100).toFixed(1)}%。基因演算法有隨機性，可以「重新演化一次」，或直接採用精確解。<br><button class="btn-soft" id="btnUseExact">採用精確解</button></div>`;
      $('#btnUseExact').onclick = () => useExact(t);
    }
  } else {
    vb.className = 'verify na';
    vb.innerHTML = I.info + `<div>地點超過 16 個，精確演算法的計算量太大，本次未核對；基因演算法的結果是「很好的解」，不保證是數學上的最佳。</div>`;
  }
}
function useExact(t) {
  const r = t.result; if (!r || !r.ga.exactOrder) return;
  // 重新取得矩陣（有快取，不會再打服務）
  getMatrix(t).then(m => {
    const order = r.ga.exactOrder;
    const legs = legStats(t, m, order); const tot = sumLegs(legs);
    Object.assign(r, { order, legs, travelMin: tot.min, km: tot.km });
    r.ga.final = r.ga.exact; r.ga.usedExact = true;
    recomputeTimeline(t); saveTrips(); renderGaFacts(t); renderPlaces(); renderMarkers(); renderResult(); fetchGeometry(t);
    toast('已改用精確最佳解');
  });
}

function renderResult() {
  const t = trip();
  const r = t.result;
  const panel = $('#resultPanel');
  if (!r || r.stale) { panel.hidden = true; if (!running) $('#gaPanel').hidden = true; return; }
  panel.hidden = false;
  if (!running) { renderGaFacts(t); redrawStoredChart(t); }
  const end = clockAdd(t.start, r.totalMin);
  const basisNote = r.basis === 'road' ? '' : '<i>直線估算</i>';
  $('#summary').innerHTML = `
    <div class="stat"><small>總移動時間</small><b>${fmtDur(r.travelMin)}</b>${basisNote}</div>
    <div class="stat"><small>總距離</small><b>${fmtKm(r.km)}</b>${basisNote}</div>
    <div class="stat"><small>預計結束</small><b>${end.text}</b>${end.day ? `<i>第 ${end.day + 1} 天</i>` : `<i>含停留 ${fmtDur(r.stayMin)}</i>`}</div>`;
  const savedMin = r.initMin - r.travelMin, savedKm = r.initKm - r.km;
  const sb = $('#savedBox');
  const key = r.goal === 'time' ? savedMin : savedKm;
  if (key > 0.5) {
    sb.className = 'saved';
    sb.innerHTML = `比照「加入的順序」走：${fmtDur(r.initMin)}、${fmtKm(r.initKm)}。<br>重新排序後省下 <b>${r.goal === 'time' ? fmtDur(savedMin) : fmtKm(savedKm)}</b>（${Math.round(key / (r.goal === 'time' ? r.initMin : r.initKm) * 100)}%）。`;
  } else {
    sb.className = 'saved neutral';
    sb.textContent = '你原本加入的順序已經是最順的了。';
  }
  // 行程表
  const tl = $('#timeline');
  let clock = 0; const rows = [];
  const unitIcon = I[r.mode] || I.car;
  r.order.forEach((idx, k) => {
    const p = t.places[idx];
    const arr = clockAdd(t.start, clock);
    const isStart = k === 0, isEnd = !t.roundTrip && k === r.order.length - 1;
    const stay = p.stay || 0;
    const dep = clockAdd(t.start, clock + stay);
    rows.push(`<li class="tl-stop"><div class="tl-time">${arr.text}${arr.day ? `<small>第 ${arr.day + 1} 天</small>` : ''}</div>
      <div class="tl-rail"><div class="tl-dot ${isStart ? 'start' : isEnd ? 'end' : ''}">${k + 1}</div><div class="tl-line"></div></div>
      <div class="tl-body" data-id="${p.id}"><b>${esc(p.name)}</b><span>${isStart ? '出發' + (stay ? `・停留 ${fmtDur(stay)}，${dep.text} 離開` : '') : (stay ? `停留 ${fmtDur(stay)}・${dep.text} 離開` : '路過不停留')}${p.addr ? '・' + esc(p.addr) : ''}</span></div></li>`);
    clock += stay;
    const leg = r.legs[k];
    if (leg) {
      rows.push(`<li class="tl-leg"><div class="sp"></div><div class="rl"><i></i></div><div class="lg-txt">${unitIcon}${MODES[r.mode].label} ${fmtDur(leg.min)}・${fmtKm(leg.km)}${r.basis === 'road' ? '' : '（直線估算）'}</div></li>`);
      clock += leg.min;
    }
  });
  if (t.roundTrip) {
    const back = clockAdd(t.start, clock);
    rows.push(`<li class="tl-stop"><div class="tl-time">${back.text}${back.day ? `<small>第 ${back.day + 1} 天</small>` : ''}</div><div class="tl-rail"><div class="tl-dot start">✓</div></div><div class="tl-body" data-id="${t.places[r.order[0]].id}"><b>回到 ${esc(t.places[r.order[0]].name)}</b><span>行程結束</span></div></li>`);
  }
  tl.innerHTML = rows.join('');
  $$('.tl-body', tl).forEach(b => b.onclick = () => { const m = markerById[b.dataset.id]; if (m) { map.setView(m.getLatLng(), Math.max(map.getZoom(), 15)); m.openTooltip(); if (window.innerWidth <= 760) setSnap('peek'); } });

  $('#btnShare2').innerHTML = I.share + '分享';
  $('#btnCopy').innerHTML = I.copy + '複製行程文字';
  $('#btnGpx').innerHTML = I.download + '下載 GPX';
  const gm = gmapsUrl(t);
  const a = $('#btnGmaps');
  a.innerHTML = I.nav + 'Google 地圖導航';
  if (gm) { a.href = gm; a.removeAttribute('aria-disabled'); a.style.opacity = ''; a.title = '用 Google 地圖開啟這條路線（依最佳順序）'; }
  else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.style.opacity = .5; a.title = 'Google 地圖網址最多帶 9 個中途點'; }
  const notes = [];
  if (r.basis === 'road') notes.push('時間與距離來自 FOSSGIS 營運的 OSRM 路線服務（OpenStreetMap 道路資料），不含即時路況、紅綠燈等候與停車時間。');
  else notes.push(`目前用「直線估算」：兩點直線距離 × ${DETOUR} 繞路係數，再以${MODES[r.mode].label}平均 ${MODES[r.mode].speedKmh} 公里／小時換算，僅供粗估。距離欄顯示的是直線距離。`);
  if (r.fallback) notes.push(r.fallback + '。');
  if (r.unreachable) notes.push(`有 ${r.unreachable} 組地點之間路線服務找不到道路（可能需搭船或步道），該段改用直線估算。`);
  if (!gm) notes.push('Google 地圖網址最多只能帶 9 個中途點，地點太多時無法一鍵導航。');
  notes.push('停留時間是建議值，可在上方地點清單用 − / + 調整。');
  $('#resultFine').textContent = notes.join(' ');
}

function gmapsUrl(t) {
  const r = t.result; if (!r) return null;
  const pts = r.order.map(i => t.places[i]);
  const origin = pts[0];
  const dest = t.roundTrip ? pts[0] : pts[pts.length - 1];
  const way = t.roundTrip ? pts.slice(1) : pts.slice(1, -1);
  if (way.length > 9) return null;
  const f = (p) => p.lat.toFixed(6) + ',' + p.lon.toFixed(6);
  const u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1');
  u.searchParams.set('origin', f(origin));
  u.searchParams.set('destination', f(dest));
  if (way.length) u.searchParams.set('waypoints', way.map(f).join('|'));
  u.searchParams.set('travelmode', MODES[t.mode].gm);
  return u.toString();
}

function itineraryText(t) {
  const r = t.result; if (!r) return '';
  const lines = [`【${t.name}】${MODES[r.mode].label}・${t.roundTrip ? '回到出發點' : '單程'}`, `總移動 ${fmtDur(r.travelMin)}・${fmtKm(r.km)}${r.basis === 'road' ? '' : '（直線估算）'}`, ''];
  let clock = 0;
  r.order.forEach((idx, k) => {
    const p = t.places[idx];
    lines.push(`${clockAdd(t.start, clock).text}  ${k + 1}. ${p.name}${p.stay ? `（停留 ${fmtDur(p.stay)}）` : ''}`);
    clock += p.stay || 0;
    const leg = r.legs[k];
    if (leg) { lines.push(`        ↓ ${MODES[r.mode].label} ${fmtDur(leg.min)}`); clock += leg.min; }
  });
  if (t.roundTrip) lines.push(`${clockAdd(t.start, clock).text}  回到 ${t.places[r.order[0]].name}`);
  lines.push('', '用「順遊」基因演算法排出：' + shareUrl(t));
  return lines.join('\n');
}

function gpx(t) {
  const r = t.result; if (!r) return '';
  const pts = r.order.map(i => t.places[i]);
  const wpt = pts.map((p, k) => `  <wpt lat="${p.lat}" lon="${p.lon}"><name>${esc((k + 1) + '. ' + p.name)}</name></wpt>`).join('\n');
  const rte = (t.roundTrip ? pts.concat([pts[0]]) : pts).map(p => `    <rtept lat="${p.lat}" lon="${p.lon}"><name>${esc(p.name)}</name></rtept>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="順遊 ShunYou" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${esc(t.name)}</name></metadata>\n${wpt}\n  <rte><name>${esc(t.name)}</name>\n${rte}\n  </rte>\n</gpx>\n`;
}

/* ---------------- 演化圖表 ---------------- */
let chartState = null;
function clearChart() { const c = $('#gaChart'); const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); chartState = null; }
function drawChart(best, avg, gens, opt) {
  chartState = { best, avg, gens, opt };
  if (trip()) trip()._chart = { best, avg, gens, opt };
  const c = $('#gaChart');
  const dpr = window.devicePixelRatio || 1;
  const W = c.clientWidth || 360, H = 150;
  if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (!best.length) return;
  // 縱軸以「每代最佳」為主：從最佳值到初始最佳值再多留一些空間；族群平均超出範圍的部分裁掉
  const bv = best.map(x => x[1]); if (opt != null) bv.push(opt);
  let lo = Math.min(...bv), top = Math.max(...bv);
  let hi = top + Math.max((top - lo) * 0.8, top * 0.04);
  lo = lo - (hi - lo) * 0.06;
  const pad = { l: 6, r: 6, t: 8, b: 18 };
  const X = (g) => pad.l + (W - pad.l - pad.r) * (g / gens);
  const Y = (v) => pad.t + (H - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
  ctx.strokeStyle = '#eef2f0'; ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) { const y = pad.t + (H - pad.t - pad.b) * i / 3; ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke(); }
  const line = (pts, color, w) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([g, v], i) => i ? ctx.lineTo(X(g), Y(v)) : ctx.moveTo(X(g), Y(v))); ctx.stroke(); };
  ctx.save(); ctx.beginPath(); ctx.rect(0, pad.t - 2, W, H - pad.t - pad.b + 4); ctx.clip();
  line(avg, '#c9d3d0', 2);
  // 最佳線下方漸層
  ctx.beginPath(); best.forEach(([g, v], i) => i ? ctx.lineTo(X(g), Y(v)) : ctx.moveTo(X(g), Y(v)));
  ctx.lineTo(X(best[best.length - 1][0]), H - pad.b); ctx.lineTo(X(best[0][0]), H - pad.b); ctx.closePath();
  const gr = ctx.createLinearGradient(0, pad.t, 0, H); gr.addColorStop(0, 'rgba(242,107,58,.22)'); gr.addColorStop(1, 'rgba(242,107,58,0)'); ctx.fillStyle = gr; ctx.fill();
  line(best, '#f26b3a', 2.6);
  if (opt != null) { ctx.setLineDash([5, 4]); line([[0, opt], [gens, opt]], '#11845b', 1.6); ctx.setLineDash([]); }
  ctx.restore();
  ctx.fillStyle = '#7c8884'; ctx.font = '10.5px ' + getComputedStyle(document.body).fontFamily;
  ctx.fillText('第 0 代', pad.l, H - 4); const s = '第 ' + gens + ' 代'; ctx.fillText(s, W - pad.r - ctx.measureText(s).width, H - 4);
}
function redrawStoredChart(t) { if (t._chart) drawChart(t._chart.best, t._chart.avg, t._chart.gens, t._chart.opt); else { $('#gaChart').hidden = true; $('.ga-legend').hidden = true; return; } $('#gaChart').hidden = false; $('.ga-legend').hidden = false; }

/* ---------------- 分享（行程編進網址） ---------------- */
function b64url(str) { const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64url(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); }
function shareUrl(t) {
  const order = displayOrder(t);
  const data = { v: 1, n: t.name, e: t.emoji, m: t.mode, b: t.basis, g: t.goal, r: t.roundTrip ? 1 : 0, s: t.start,
    p: order.map(i => { const p = t.places[i]; return [p.name, +p.lat.toFixed(5), +p.lon.toFixed(5), p.stay || 0, p.id === t.endId ? 1 : 0]; }) };
  return location.origin + location.pathname + '#t=' + b64url(JSON.stringify(data));
}
function importFromHash() {
  if (/^#bike/.test(location.hash) && window.__bike) { window.__bike.route(location.hash); return true; }
  const m = location.hash.match(/#t=([A-Za-z0-9_-]+)/);
  if (!m) return false;
  try {
    const d = JSON.parse(unb64url(m[1]));
    if (!d || !Array.isArray(d.p) || !d.p.length) throw new Error('bad');
    const places = d.p.slice(0, MAX_PLACES).filter(x => Array.isArray(x) && isFinite(x[1]) && isFinite(x[2]) && Math.abs(x[1]) <= 90 && Math.abs(x[2]) <= 180)
      .map(x => ({ id: uid(), name: String(x[0] || '地點').slice(0, 40), lat: +x[1], lon: +x[2], stay: Math.max(0, Math.min(600, +x[3] || 0)), _end: x[4] === 1 }));
    const t = newTrip({ name: String(d.n || '分享的行程').slice(0, 40), emoji: String(d.e || '📍').slice(0, 4), mode: MODES[d.m] ? d.m : 'car', basis: d.b === 'line' ? 'line' : 'road', goal: d.g === 'dist' ? 'dist' : 'time', roundTrip: !!d.r, start: /^\d\d:\d\d$/.test(d.s) ? d.s : '09:00', places });
    const endP = t.places.find(p => p._end); if (endP && !t.roundTrip) t.endId = endP.id;
    t.places.forEach(p => delete p._end);
    trips.push(t); saveTrips();
    history.replaceState(null, '', location.pathname + location.search);
    openTrip(t);
    toast('已收到分享的行程，存到「我的行程」了');
    return true;
  } catch { toast('分享連結格式不正確'); history.replaceState(null, '', location.pathname + location.search); return false; }
}
function openShare() {
  const t = trip(); if (!t || !t.places.length) { toast('先加入地點再分享'); return; }
  const url = shareUrl(t);
  $('#shareUrl').value = url;
  $('#btnNativeShare').hidden = !navigator.share;
  $('#shareDlg').showModal();
}

/* ---------------- 小工具 ---------------- */
let toastTimer = null;
function toast(msg, actLabel, act) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>` + (actLabel ? `<button>${esc(actLabel)}</button>` : '');
  if (actLabel) $('button', el).onclick = () => { el.classList.remove('show'); act(); };
  el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), actLabel ? 5000 : 2600);
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; }
  catch { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok; }
}

/* ---------------- 手機底部抽屜 ---------------- */
let sheetSnap = 'half';
const SNAPS = { peek: 0.24, half: 0.56, full: 0.9 };
function setSnap(s, keepMap) {
  sheetSnap = s;
  if (window.innerWidth > 760) { document.documentElement.style.removeProperty('--sheet-h'); return; }
  document.documentElement.style.setProperty('--sheet-h', Math.round(window.innerHeight * SNAPS[s]) + 'px');
  $('#sheet').dataset.snap = s;
  setTimeout(() => map.invalidateSize(), 300);
}
(() => {
  const grip = $('#grip'), sheet = $('#sheet');
  let startY = 0, startH = 0, dragging = false, moved = false;
  grip.addEventListener('pointerdown', (e) => { dragging = true; moved = false; startY = e.clientY; startH = sheet.getBoundingClientRect().height; sheet.classList.add('dragging'); grip.setPointerCapture(e.pointerId); });
  grip.addEventListener('pointermove', (e) => { if (!dragging) return; const dy = startY - e.clientY; if (Math.abs(dy) > 4) moved = true; const h = Math.max(window.innerHeight * 0.15, Math.min(window.innerHeight * 0.94, startH + dy)); document.documentElement.style.setProperty('--sheet-h', h + 'px'); });
  const end = (e) => {
    if (!dragging) return; dragging = false; sheet.classList.remove('dragging');
    if (!moved) { setSnap(sheetSnap === 'peek' ? 'half' : sheetSnap === 'half' ? 'full' : 'peek'); return; }
    const frac = sheet.getBoundingClientRect().height / window.innerHeight;
    const best = Object.entries(SNAPS).sort((a, b) => Math.abs(a[1] - frac) - Math.abs(b[1] - frac))[0][0];
    setSnap(best);
  };
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
})();
window.addEventListener('resize', () => { setSnap(sheetSnap); if (chartState) drawChart(chartState.best, chartState.avg, chartState.gens, chartState.opt); });

/* ---------------- 事件綁定 ---------------- */
$('#btnBack').innerHTML = I.back;
$('#btnShare').innerHTML = I.share;
$('#icSearch').innerHTML = I.search;

$('#fabFit').innerHTML = I.fit;
$('#fabFit').onclick = () => (window.__bike && window.__bike.active()) ? window.__bike.fit() : trip() ? fitAll() : map.flyToBounds(L.latLngBounds([[21.85, 119.9], [25.35, 122.05]]), fitOpts());
$('#btnNewTrip').onclick = () => { const t = newTrip(); trips.push(t); saveTrips(); openTrip(t); setTimeout(() => $('#searchInput').focus({ preventScroll: true }), 300); };
$('#btnBack').onclick = showHome;
$('#tripName').addEventListener('change', e => { const t = trip(); t.name = e.target.value.trim() || t.name; t.updated = Date.now(); t.edited = true; saveTrips(); });
$$('#segMode button').forEach(b => b.onclick = () => { const t = trip(); if (t.mode === b.dataset.v) return; t.mode = b.dataset.v; markStale(); renderTrip(); });
$('#chipLoop').onclick = () => { const t = trip(); t.roundTrip = !t.roundTrip; markStale(); renderTrip(); toast(t.roundTrip ? '最後回到出發點' : '單程：可在地點「⋯」選單指定終點，不指定則自由結束'); };
$('#chipBasis').onclick = () => { const t = trip(); t.basis = t.basis === 'road' ? 'line' : 'road'; markStale(); renderTrip(); toast(t.basis === 'road' ? '改用實際路網（線上路線服務）' : '改用直線估算（不連網，較不準）'); };
$('#chipGoal').onclick = () => { const t = trip(); t.goal = t.goal === 'time' ? 'dist' : 'time'; markStale(); renderTrip(); };
$('#startTime').addEventListener('change', e => { const t = trip(); t.start = e.target.value || '09:00'; t.updated = Date.now(); saveTrips(); renderResult(); });
$('#searchInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } if (e.key === 'Escape') { $('#searchResults').hidden = true; layerTemp.clearLayers(); } });
$('#searchInput').addEventListener('input', e => { if (!e.target.value) { $('#searchResults').hidden = true; layerTemp.clearLayers(); } });
$('#searchGo').onclick = doSearch;
document.addEventListener('click', e => { if (!e.target.closest('.search')) { $('#searchResults').hidden = true; } });
$('#btnOptimize').onclick = optimize;
$('#btnCancel').onclick = cancelRun;
$('#btnShare').onclick = openShare;
$('#btnShare2').onclick = openShare;
$('#btnCopy').onclick = async () => { toast(await copyText(itineraryText(trip())) ? '行程文字已複製，可以貼到 LINE 或備忘錄' : '複製失敗，請手動選取'); };
$('#btnGpx').onclick = () => { const t = trip(); const blob = new Blob([gpx(t)], { type: 'application/gpx+xml' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (t.name || 'trip').replace(/[\\/:*?"<>|]/g, '_') + '.gpx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('GPX 已下載，可匯入多數導航或登山 App'); };
$('#btnCopyLink').onclick = async () => { toast(await copyText($('#shareUrl').value) ? '連結已複製' : '複製失敗，請手動選取'); };
$('#btnNativeShare').onclick = async () => { const t = trip(); try { await navigator.share({ title: t.name, text: `「${t.name}」行程（順遊）`, url: $('#shareUrl').value }); } catch {} };
$('#btnDeleteTrip').onclick = () => {
  const t = trip(); if (!confirm(`確定刪除「${t.name}」？`)) return;
  const i = trips.indexOf(t); trips.splice(i, 1); saveTrips(); showHome();
  toast('已刪除行程', '復原', () => { trips.splice(i, 0, t); saveTrips(); renderHome(); });
};
const credits = '地圖資料 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 貢獻者</a>（ODbL）・路線計算 <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noopener">FOSSGIS OSRM 服務</a>・地點搜尋 <a href="https://nominatim.org/" target="_blank" rel="noopener">Nominatim</a>・地圖元件 <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>（BSD-2）。<a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">地圖有錯？回報給 OpenStreetMap</a>';
$('#creditsHome').innerHTML = credits; $('#creditsTrip').innerHTML = credits;
window.addEventListener('hashchange', importFromHash);

// 測試用掛勾（不影響一般使用）
window.__shunyou = { trips: () => trips, trip: () => cur, haversine, shareUrl, gmapsUrl };
// 給單車模組（js/bike.js）共用的介面：同一張地圖、同一個抽屜、同一套元件
window.__core = {
  map, I, esc, toast, setSnap, getSnap: () => sheetSnap, fitOpts, politeFetch, cacheGet, cachePut, NOMINATIM, ROUTE_HOST, shortAddr, fmtKm, fmtDur, haversine, copyText, showHome,
  clearPlannerLayers: () => { layerMarkers.clearLayers(); layerRoute.clearLayers(); layerTemp.clearLayers(); },
  hideViews: () => { cancelRun(); cur = null; $('#viewHome').hidden = true; $('#viewTrip').hidden = true; $('#mapHint').hidden = true; },
  createTrip: (src) => { const t = newTrip(src); trips.push(t); saveTrips(); history.replaceState(null, '', location.pathname + location.search); openTrip(t); return t; },
};
document.dispatchEvent(new Event('shunyou-core'));

/* ---------------- 啟動 ---------------- */
setSnap(window.innerWidth <= 760 ? 'half' : 'half');
if (!importFromHash()) showHome();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
