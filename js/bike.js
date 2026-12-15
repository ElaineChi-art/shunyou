/* 順遊・單車 — 全台自行車道（依地區找、從哪出發、沿線美食）＋騎乘紀錄
 * 與順遊共用同一張地圖、同一個底部抽屜與元件（由 app.js 的 window.__core 提供）。
 * 資料：data/bike/（由 tools/build_bike.py 從觀光署／TDX／OpenStreetMap 建置）。個人資料只存在本機。 */
'use strict';
(() => {
let C = null;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let esc = (s) => String(s ?? '');

/* ---------------- 常數 ---------------- */
const COUNTY_LL = [[25.07, 121.56], [24.90, 121.63], [25.13, 121.74], [24.93, 121.22], [24.80, 120.97], [24.72, 121.14], [24.52, 120.86], [24.18, 120.72],
  [23.99, 120.50], [23.86, 120.93], [23.70, 120.38], [23.48, 120.45], [23.42, 120.30], [23.08, 120.24], [22.74, 120.42], [22.48, 120.58], [24.68, 121.72],
  [23.80, 121.52], [22.85, 121.10], [23.57, 119.58], [24.44, 118.37], [26.16, 119.95]];
const REGIONS = [
  // ll：地圖泡泡放在該區旁的海面上，避免蓋住路線
  { k: 'north', n: '北部', sub: '基隆・臺北・新北・桃園・新竹', c: [0, 1, 2, 3, 4, 5], ll: [25.42, 121.05] },
  { k: 'central', n: '中部', sub: '苗栗・臺中・彰化・南投・雲林', c: [6, 7, 8, 9, 10], ll: [24.3, 119.85] },
  { k: 'south', n: '南部', sub: '嘉義・臺南・高雄・屏東', c: [11, 12, 13, 14, 15], ll: [22.55, 119.85] },
  { k: 'east', n: '東部', sub: '宜蘭・花蓮・臺東', c: [16, 17, 18], ll: [23.5, 122.2] },
  { k: 'islands', n: '離島', sub: '澎湖・金門・馬祖', c: [19, 20, 21], ll: [23.35, 119.15] },
];
const T = { ISL: 1, RIVER: 2, FAMILY: 4, SCENIC: 8, TRAIN: 16, MRT: 32, TOUR: 64, SHORT: 128 };
const THEMES = [
  { b: T.FAMILY, n: '親子平緩', d: '幾乎沒有爬坡', e: '🧒' },
  { b: T.RIVER, n: '河濱水岸', d: '沿著河、溪、埤圳', e: '🌊' },
  { b: T.ISL, n: '環島路網', d: '環島 1 號線與環支線', e: '🧭' },
  { b: T.SCENIC, n: '景觀路線', d: '海岸、湖潭、山谷、鐵道', e: '⛰️' },
  { b: T.TRAIN, n: '火車可達', d: '臺鐵或高鐵站 2 公里內', e: '🚆' },
  { b: T.MRT, n: '捷運可達', d: '捷運、輕軌站 2 公里內', e: '🚇' },
];
const DIFF = [['輕鬆', 'lv0'], ['中等', 'lv1'], ['挑戰', 'lv2']];
const SRCN = ['觀光署精選', '環島與路網', '縣市自行車道'];
const FOODCAT = { meal: ['餐廳', '#e2512b'], snack: ['小吃', '#f08a24'], drink: ['飲料', '#8e5bd0'], cafe: ['咖啡', '#7a5230'], sweet: ['甜點', '#d6457a'], ice: ['冰品', '#2e9bd6'], market: ['市場', '#3f8f4a'], night: ['夜市', '#b83280'] };
const SUPCAT = { store: ['超商', '#2b6cb0'], water: ['飲水', '#1c9cc8'], wc: ['廁所', '#6b7280'], bikeshop: ['單車店', '#0f6e5a'], pump: ['打氣維修', '#0f766e'], rent: ['租車', '#a16207'], ubike: ['YouBike', '#c99700'], rest: ['休憩點', '#65a30d'], station_bike: ['鐵馬驛站', '#0e7490'], localfood: ['地方小吃', '#e2512b'], souvenir: ['特產', '#9333ea'] };
const SORTS = [['rec', '推薦'], ['near', '離出發點近'], ['short', '最短'], ['long', '最長'], ['flat', '爬升最少'], ['food', '美食最多']];
const LENS = [['', '不限長度'], ['a', '10 公里內'], ['b', '10–30 公里'], ['c', '30–80 公里'], ['d', '80 公里以上']];
const DIFFS = [['', '不限難度'], ['0', '輕鬆'], ['1', '中等'], ['2', '挑戰']];
const SPEED = 15; // 預估騎乘時速（一般休閒）
const PAGE = 30;
const ROUTE_COLOR = '#0f8a6c', SEL_COLOR = '#f26b3a', APPROACH_COLOR = '#2563eb', REC_COLOR = '#e11d48';

/* ---------------- 圖示 ---------------- */
const sv = (d, w = 2.1) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  bike: sv('<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h6l2 7M10 9l-1.5-3H7M14 6h2.5"/><path d="M10 9l2.5 7"/>'),
  chev: sv('<path d="M9 5l7 7-7 7"/>', 2.4),
  down: sv('<path d="M6 9l6 6 6-6"/>', 2.4),
  heart: sv('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>'),
  heartF: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg>',
  locate: sv('<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/>'),
  train: sv('<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 20l-2 2M16 20l2 2M8.5 13h.01M15.5 13h.01"/>'),
  tap: sv('<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11M12 10V8.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7l-2.4-3.7a1.5 1.5 0 0 1 2.4-1.8L9 15"/>'),
  rec: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6),
  flag: sv('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  filter: sv('<path d="M4 6h16M7 12h10M10 18h4"/>', 2.3),
  cal: sv('<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
  trash: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  x: sv('<path d="M6 6l12 12M18 6L6 18"/>', 2.4),
  apple: sv('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.2"/>'),
  mountain: sv('<path d="M3 19l6-10 4 6 3-4 5 8z"/>'),
};

/* ---------------- 本機資料 ---------------- */
const LS = 'shunyou.bike.v1', LS_REC = 'shunyou.bike.rec';
let me = { fav: [], rode: [], start: null, recentStations: [] };
try { me = Object.assign(me, JSON.parse(localStorage.getItem(LS) || '{}')); } catch {}
const save = () => { try { localStorage.setItem(LS, JSON.stringify(me)); } catch {} };
const toggleIn = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.unshift(v); save(); return i < 0; };

/* 騎乘紀錄：IndexedDB（不支援時退回 localStorage） */
const RideDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res) => {
      if (!window.indexedDB) return res(null);
      const rq = indexedDB.open('shunyou-bike', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('rides', { keyPath: 'id' });
      rq.onsuccess = () => { this.db = rq.result; res(this.db); };
      rq.onerror = () => res(null);
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    if (!db) { // 後備：localStorage
      let all = []; try { all = JSON.parse(localStorage.getItem('shunyou.bike.rides') || '[]'); } catch {}
      const r = fn({ all, put: (x) => { all = all.filter(y => y.id !== x.id); all.push(x); }, del: (id) => { all = all.filter(y => y.id !== id); } });
      if (mode === 'readwrite') try { localStorage.setItem('shunyou.bike.rides', JSON.stringify(all)); } catch {}
      return r;
    }
    return new Promise((res, rej) => {
      const t = db.transaction('rides', mode); const st = t.objectStore('rides');
      let out;
      if (mode === 'readonly') { const rq = st.getAll(); rq.onsuccess = () => { out = fn({ all: rq.result }); }; }
      else fn({ put: (x) => st.put(x), del: (id) => st.delete(id) });
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  },
  all() { return this.tx('readonly', ({ all }) => all.slice().sort((a, b) => b.start - a.start)); },
  put(r) { return this.tx('readwrite', ({ put }) => put(r)); },
  del(id) { return this.tx('readwrite', ({ del }) => del(id)); },
};
let ridesCache = null;
async function rides() { if (!ridesCache) ridesCache = await RideDB.all(); return ridesCache; }

/* ---------------- 地理工具 ---------------- */
function decode(str, prec = 5) {
  const f = 10 ** prec; let i = 0, lat = 0, lon = 0; const out = [];
  while (i < str.length) {
    for (const k of [0, 1]) {
      let b, s = 0, r = 0;
      do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32);
      const d = (r & 1) ? ~(r >> 1) : (r >> 1);
      if (k === 0) lat += d; else lon += d;
    }
    out.push([lat / f, lon / f]);
  }
  return out;
}
function hav(a, b) {
  const R = 6371.0088, p = Math.PI / 180;
  const h = Math.sin((b[0] - a[0]) * p / 2) ** 2 + Math.cos(a[0] * p) * Math.cos(b[0] * p) * Math.sin((b[1] - a[1]) * p / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, h)));
}
const fastKm = (a, b) => { const x = (b[1] - a[1]) * 101.8, y = (b[0] - a[0]) * 110.9; return Math.sqrt(x * x + y * y); }; // 台灣緯度近似
const km1 = (km) => km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString('zh-TW');
const fmtKm = (km) => km == null ? '—' : km < 1 ? Math.round(km * 1000) + ' 公尺' : km1(km) + ' 公里';
const fmtMin = (min) => { min = Math.round(min); if (min < 60) return min + ' 分'; const h = Math.floor(min / 60), m = min % 60; return h + ' 小時' + (m ? ' ' + m + ' 分' : ''); };
const estMin = (r) => (r.L / SPEED) * 60 + (r.g || 0) / 8; // 每爬 100 公尺約多 12 分鐘
const hhmmss = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(x).padStart(2, '0'); };
const normName = (s) => String(s || '').replace(/台/g, '臺').replace(/\s/g, '').replace(/(火車站|車站|站)$/, '').toLowerCase();

/* ---------------- 資料載入 ---------------- */
let IDX = null, byId = {};
let idxPromise = null;
function loadIndex() {
  if (idxPromise) return idxPromise;
  idxPromise = fetch('data/bike/index.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(j => {
    const c = j.cols, out = [];
    for (let k = 0; k < j.n; k++) {
      const parts = c.p[k].map(s => decode(s, 4)).filter(p => p.length);
      let la0 = 90, lo0 = 180, la1 = -90, lo1 = -180;
      parts.forEach(p => p.forEach(([a, b]) => { if (a < la0) la0 = a; if (a > la1) la1 = a; if (b < lo0) lo0 = b; if (b > lo1) lo1 = b; }));
      const r = { id: c.i[k], n: c.n[k], s: c.s[k], c: c.c[k], L: c.L[k], g: c.g[k] || 0, mg: c.mg[k] || 0, d: c.d[k] || 0, f: c.f[k], t: c.t[k], lp: c.lp[k], q: c.q[k], parts, st: c.st[k], ref: c.ref[k], bb: [la0, lo0, la1, lo1], rank: k };
      out.push(r); byId[r.id] = r;
    }
    IDX = { v: j.v, counties: j.counties, routes: out };
    return IDX;
  }).catch(e => { idxPromise = null; throw e; });
  return idxPromise;
}
let STATIONS = null;
async function loadStations() {
  if (STATIONS) return STATIONS;
  const j = await (await fetch('data/bike/stations.json')).json();
  STATIONS = j.map(s => ({ n: s[0], la: s[1], lo: s[2], net: s[3], k: s[4], key: normName(s[0]) }));
  return STATIONS;
}
const detCache = {};
async function loadDetail(id) {
  if (detCache[id]) return detCache[id];
  const res = await fetch('data/bike/r/' + encodeURIComponent(id) + '.json');
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const d = await res.json();
  d.full = d.geo.map(g => decode(g));
  // 沿線累積公里（以完整幾何，按路線長度校正）
  const r = byId[id];
  d.flat = []; d.cum = []; let acc = 0;
  d.full.forEach(part => part.forEach((p, i) => { if (i && d.flat.length) acc += hav(d.flat[d.flat.length - 1], p); else if (d.flat.length) acc += 0; d.flat.push(p); d.cum.push(acc); }));
  const sc = acc > 0 && r ? r.L / acc : 1; d.cum = d.cum.map(x => x * sc);
  detCache[id] = d;
  return d;
}
function pointAtKm(d, km) {
  const c = d.cum; if (!c.length) return null;
  let lo = 0, hi = c.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < km) lo = m + 1; else hi = m; }
  const i = Math.max(1, lo); const a = d.flat[i - 1], b = d.flat[i]; const span = c[i] - c[i - 1];
  const t = span > 0 ? Math.min(1, Math.max(0, (km - c[i - 1]) / span)) : 0;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function nearestOnRoute(pts, p) { let best = 1e9, bi = 0; for (let i = 0; i < pts.length; i++) { const d = fastKm(p, pts[i]); if (d < best) { best = d; bi = i; } } return { km: best, i: bi }; }
function nearestToRoute(r, p) { let best = { km: 1e9, pt: null }; r.parts.forEach(part => part.forEach(q => { const d = fastKm(p, q); if (d < best.km) best = { km: d, pt: q }; })); return best; }

/* ---------------- 狀態與路由 ---------------- */
let active = false, view = { v: 'home' }, depth = 0;
const F = { sort: 'rec', len: '', diff: '', tags: 0, short: false, q: '', shown: PAGE };
let pickMap = false;

function go(h) { depth++; location.hash = h; }
function back() {
  if (depth > 0) { depth--; history.back(); return; }
  const v = view.v;
  const parent = v === 'route' ? (view.from || '#bike') : v === 'county' ? '#bike/region/' + regionOfCounty(view.c).k : v === 'ride' ? '#bike/rides' : v === 'home' ? '' : '#bike';
  if (!parent) { C.showHome(); return; }
  history.replaceState(null, '', location.pathname + location.search + parent); route(parent);
}
const regionOfCounty = (c) => REGIONS.find(R => R.c.includes(+c)) || REGIONS[0];

async function route(h) {
  if (!C) return;
  const parts = (h || '#bike').replace(/^#bike\/?/, '').split('/').map(decodeURIComponent);
  const prev = view;
  if (!active) enter();
  pickMap = false; document.body.classList.remove('bk-picking');
  const [a, b] = parts;
  if (!a) view = { v: 'home' };
  else if (a === 'region') view = { v: 'region', r: b };
  else if (a === 'county') view = { v: 'county', c: +b };
  else if (a === 'theme') view = { v: 'theme', b: +b };
  else if (a === 'list') view = { v: 'list', k: b };
  else if (a === 'route') view = { v: 'route', id: b, from: prev && prev.v !== 'route' ? prev.hash : (prev && prev.from) };
  else if (a === 'start') view = { v: 'start' };
  else if (a === 'rides') view = { v: 'rides', m: b };
  else if (a === 'ride') view = { v: 'ride', id: b };
  else if (a === 'rec') view = { v: 'rec' };
  else view = { v: 'home' };
  view.hash = h;
  if (prev && prev.v !== view.v) F.shown = PAGE;
  await render();
}

function enter() {
  active = true;
  C.hideViews(); C.clearPlannerLayers();
  $('#viewBike').hidden = false;
  L_lines.addTo(C.map); L_bubbles.addTo(C.map); L_sel.addTo(C.map); L_poi.addTo(C.map); L_start.addTo(C.map); L_ride.addTo(C.map);
  document.body.classList.add('in-bike');
}
function leave() {
  if (!active) return;
  active = false; pickMap = false;
  [L_lines, L_bubbles, L_sel, L_poi, L_start, L_ride].forEach(l => { l.clearLayers(); C.map.removeLayer(l); });
  lineById = {};
  $('#viewBike').hidden = true; $('#viewBike').innerHTML = '';
  document.body.classList.remove('in-bike', 'bk-picking');
  updatePill();
}

/* ---------------- 地圖圖層 ---------------- */
let renderer = null;
let L_lines, L_bubbles, L_sel, L_poi, L_start, L_ride;
let lineById = {};
let curLineSet = [], hiSet = null;
function lineStyle(r, mode) {
  const z = C.map.getZoom();
  const w = z <= 8 ? 1.6 : z <= 10 ? 2.4 : z <= 12 ? 3 : 3.4;
  if (mode === 'dim') return { color: '#5b6b66', weight: Math.max(1.2, w - 1.2), opacity: .25 };
  if (mode === 'hi') return { color: ROUTE_COLOR, weight: w + .6, opacity: .9 };
  return { color: ROUTE_COLOR, weight: w, opacity: r.t & T.SHORT ? .55 : .85 };
}
function drawLines(list, hi) {
  L_lines.clearLayers(); lineById = {};
  curLineSet = list; hiSet = hi ? new Set(hi.map(r => r.id)) : null;
  // 先畫淡的、再畫強調的
  const order = hiSet ? list.slice().sort((a, b) => (hiSet.has(a.id) ? 1 : 0) - (hiSet.has(b.id) ? 1 : 0)) : list;
  order.forEach(r => {
    const mode = hiSet ? (hiSet.has(r.id) ? 'hi' : 'dim') : 'n';
    const pl = L.polyline(r.parts, Object.assign({ renderer, interactive: true, bubblingMouseEvents: false }, lineStyle(r, mode)));
    pl.on('click', (e) => { L.DomEvent.stop(e); if (pickMap) return; go('#bike/route/' + encodeURIComponent(r.id)); });
    pl.bindTooltip(esc(r.n), { sticky: true, className: 'lbl', direction: 'top', offset: [0, -6] });
    pl._mode = mode; pl._r = r;
    pl.addTo(L_lines); lineById[r.id] = pl;
  });
}
function restyleLines() { Object.values(lineById).forEach(pl => pl.setStyle(lineStyle(pl._r, pl._mode))); }

function bubble(label, count, cls) {
  return L.divIcon({ className: '', html: `<div class="bk-bub ${cls || ''}" data-n="${parseInt(count, 10) || 0}"><b>${esc(label)}</b><span>${count}</span></div>`, iconSize: null, iconAnchor: [0, 0] });
}
// 每個縣市的範圍：只用「完全在該縣市內」的路線計算（避免環島等長程路線把範圍撐到全台）
let countyBB = null;
function bbCounty(ci) {
  if (!countyBB) {
    countyBB = {};
    IDX.routes.forEach(r => { if (r.c.length === 1 && !(r.t & T.SHORT && r.L < 0.3)) { const k = r.c[0]; const b = countyBB[k]; countyBB[k] = b ? [Math.min(b[0], r.bb[0]), Math.min(b[1], r.bb[1]), Math.max(b[2], r.bb[2]), Math.max(b[3], r.bb[3])] : r.bb.slice(); } });
  }
  return countyBB[ci] || null;
}
function bbCounties(list) { const bs = list.map(bbCounty).filter(Boolean); if (!bs.length) return null; return bs.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]); }
function updateBubbles() {
  // 放大後隱藏泡泡；泡泡彼此重疊時，只留路線較多的那個（其餘在抽屜的縣市晶片裡都找得到）
  const z = C.map.getZoom(); const items = [];
  L_bubbles.eachLayer(m => { const el = m.getElement && m.getElement(); if (!el) return; const b = el.querySelector('.bk-bub'); const hide = b.classList.contains('reg') ? z >= 9 : z >= 12; el.style.display = hide ? 'none' : ''; if (!hide) items.push([+b.dataset.n, el, b]); });
  items.sort((a, b) => b[0] - a[0]);
  const kept = [];
  items.forEach(([, el, b]) => { const r = b.getBoundingClientRect(); if (kept.some(k => !(r.right + 3 < k.left || r.left - 3 > k.right || r.bottom + 3 < k.top || r.top - 3 > k.bottom))) el.style.display = 'none'; else kept.push(r); });
}
function fitBB(bb, maxZoom) {
  if (!bb) return;
  const o = C.fitOpts(); if (maxZoom) o.maxZoom = maxZoom;
  C.map.flyToBounds(L.latLngBounds([bb[0], bb[1]], [bb[2], bb[3]]), o);
}
function bbOf(list) {
  if (!list.length) return null;
  let a = 90, b = 180, c = -90, d = -180;
  list.forEach(r => { a = Math.min(a, r.bb[0]); b = Math.min(b, r.bb[1]); c = Math.max(c, r.bb[2]); d = Math.max(d, r.bb[3]); });
  return [a, b, c, d];
}
const TAIWAN = [21.9, 119.95, 25.3, 122.0];
// 手機上底部抽屜會蓋住地圖下半部：把點放在「看得到的那塊地圖」正中央
function viewCenter(ll, z, animate = true) {
  const m = C.map, zoom = z ?? m.getZoom();
  if (window.innerWidth > 760) { m.setView(ll, zoom, { animate }); return; }
  const sh = parseFloat(document.documentElement.style.getPropertyValue('--sheet-h')) || $('#sheet').getBoundingClientRect().height;
  m.setView(m.unproject(m.project(ll, zoom).add([0, sh / 2]), zoom), zoom, { animate });
}

/* ---------------- 篩選 ---------------- */
function inCounty(r, c) { return r.c.includes(c); }
function applyFilters(list, opts = {}) {
  let out = list.filter(r => {
    if (!F.short && !opts.keepShort && (r.t & T.SHORT)) return false;
    if (F.tags && (r.t & F.tags) !== F.tags) return false;
    if (F.diff !== '' && String(r.d) !== F.diff) return false;
    if (F.len === 'a' && r.L > 10) return false;
    if (F.len === 'b' && (r.L < 10 || r.L > 30)) return false;
    if (F.len === 'c' && (r.L < 30 || r.L > 80)) return false;
    if (F.len === 'd' && r.L < 80) return false;
    return true;
  });
  const st = me.start ? [me.start.lat, me.start.lon] : null;
  if (st) out.forEach(r => { r._near = nearestToRoute(r, st); });
  const s = F.sort === 'near' && !st ? 'rec' : F.sort;
  const cmp = {
    rec: (a, b) => b.q - a.q,
    near: (a, b) => a._near.km - b._near.km,
    short: (a, b) => a.L - b.L, long: (a, b) => b.L - a.L,
    flat: (a, b) => (a.g / Math.max(a.L, 1)) - (b.g / Math.max(b.L, 1)),
    food: (a, b) => b.f - a.f,
  }[s];
  return out.sort(cmp);
}
function hiddenShortCount(list) { return F.short ? 0 : list.filter(r => r.t & T.SHORT).length; }

/* ---------------- 共用元件 ---------------- */
function thumb(r, color, size = 54) {
  let pts = []; r.parts.forEach(p => { pts = pts.concat(p.length > 60 ? p.filter((_, i) => i % Math.ceil(p.length / 60) === 0 || i === p.length - 1) : p); });
  const [a, b, c, d] = r.bb; const h = Math.max(c - a, 1e-4), w = Math.max((d - b) * 0.91, 1e-4); const s = (size - 10) / Math.max(h, w);
  const ox = (size - w * s) / 2, oy = (size - h * s) / 2;
  const paths = r.parts.map(p => { const q = p.length > 60 ? p.filter((_, i) => i % Math.ceil(p.length / 60) === 0 || i === p.length - 1) : p; return 'M' + q.map(([la, lo]) => ((lo - b) * 0.91 * s + ox).toFixed(1) + ' ' + ((c - la) * s + oy).toFixed(1)).join('L'); }).join('');
  const st = r.parts[0][0];
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><path d="${paths}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${((st[1] - b) * 0.91 * s + ox).toFixed(1)}" cy="${((c - st[0]) * s + oy).toFixed(1)}" r="3.2" fill="#fff" stroke="${color}" stroke-width="2"/></svg>`;
}
function tagList(r, max = 3) {
  const t = [];
  if (r.t & T.TOUR) t.push(['官方精選', 'tg-tour']);
  if (r.t & T.ISL) t.push(['環島', 'tg-isl']);
  if (r.t & T.FAMILY) t.push(['親子平緩', 'tg-fam']);
  if (r.t & T.RIVER) t.push(['河濱', 'tg-river']);
  if ((r.t & T.SCENIC) && !(r.t & T.TOUR)) t.push(['景觀', 'tg-scenic']);
  if (r.t & T.TRAIN) t.push(['火車可達', 'tg-train']);
  else if (r.t & T.MRT) t.push(['捷運可達', 'tg-train']);
  return t.slice(0, max).map(([n, c]) => `<i class="tg ${c}">${n}</i>`).join('');
}
const countyNames = (r) => r.c.map(i => IDX.counties[i]).join('・');
function routeCard(r, opts = {}) {
  const near = opts.near && r._near;
  const fav = me.fav.includes(r.id), rode = me.rode.includes(r.id);
  return `<button class="bk-card" data-id="${esc(r.id)}">
    <div class="bk-thumb">${thumb(r, r.s === 0 ? '#e2512b' : ROUTE_COLOR)}</div>
    <div class="bk-meta">
      <b>${esc(r.n)}</b>
      <div class="bk-nums"><span><em>${km1(r.L)}</em> 公里</span><span><em>${(r.g || 0).toLocaleString('zh-TW')}</em> 公尺爬升</span><span class="lv ${DIFF[r.d][1]}">${DIFF[r.d][0]}</span></div>
      <div class="bk-tags">${tagList(r)}<span class="bk-cty">${esc(countyNames(r))}</span></div>
    </div>
    ${near ? `<div class="bk-near"><small>入口</small><b>${near.km < 1 ? Math.round(near.km * 1000) : near.km.toFixed(1)}</b><small>${near.km < 1 ? '公尺' : '公里'}</small></div>` : ''}
    ${fav || rode ? `<div class="bk-flags">${fav ? `<span class="fl-fav">${IC.heartF}</span>` : ''}${rode ? `<span class="fl-rode">${IC.check}</span>` : ''}</div>` : ''}
  </button>`;
}
function bindCards(el) { $$('.bk-card', el).forEach(b => b.onclick = () => go('#bike/route/' + encodeURIComponent(b.dataset.id))); }

function head(title, sub, right) {
  return `<header class="bk-head">
    <button class="icon-btn" data-act="back" aria-label="返回">${C.I.back}</button>
    <div class="bk-htxt"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
    ${right || ''}
  </header>`;
}
function tabs(on) {
  return `<div class="seg bk-tabs" role="tablist">
    <button data-tab="#bike" class="${on === 'home' ? 'on' : ''}" role="tab">${C.I.search}探索</button>
    <button data-tab="#bike/start" class="${on === 'start' ? 'on' : ''}" role="tab">${C.I.pin}出發點</button>
    <button data-tab="#bike/rides" class="${on === 'rides' ? 'on' : ''}" role="tab">${IC.cal}紀錄</button>
  </div>`;
}
function bindCommon(el) {
  $$('[data-act=back]', el).forEach(b => b.onclick = back);
  $$('[data-tab]', el).forEach(b => b.onclick = () => { if (location.hash !== b.dataset.tab) { history.replaceState(null, '', location.pathname + location.search + b.dataset.tab); route(b.dataset.tab); } });
}
function startChip() {
  if (!me.start) return `<button class="bk-startbar empty" data-act="setstart"><span class="ic">${C.I.pin}</span><span><b>從哪裡出發？</b><small>選目前位置、車站或地點，幫你挑最順的路線</small></span><span class="ic chev">${IC.chev}</span></button>`;
  return `<button class="bk-startbar" data-act="setstart"><span class="ic">${me.start.kind === 'station' ? IC.train : me.start.kind === 'gps' ? IC.locate : C.I.pin}</span><span><small>出發點</small><b>${esc(me.start.name)}</b></span><span class="bk-change">更換</span></button>`;
}

/* ---------------- 繪製：各畫面 ---------------- */
async function render() {
  const el = $('#viewBike');
  if (!IDX) {
    el.innerHTML = head('單車路線', '載入全台自行車道…') + '<div class="bk-loading"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>';
    bindCommon(el);
    try { await loadIndex(); } catch (e) { el.innerHTML = head('單車路線', '') + `<div class="empty"><p>路線資料載入失敗<br><span>${esc(e.message)}，請檢查網路後再試一次。</span></p><button class="btn-soft" id="bkRetry">重新載入</button></div>`; bindCommon(el); $('#bkRetry').onclick = () => render(); return; }
    if (!active) return;
  }
  L_poi.clearLayers(); L_sel.clearLayers(); L_bubbles.clearLayers();
  if (view.v !== 'ride' && view.v !== 'rec') L_ride.clearLayers();
  $('#sheet').scrollTop = 0;
  const fn = { home: vHome, region: vRegion, county: vRegion, theme: vTheme, list: vList, route: vRoute, start: vStart, rides: vRides, ride: vRide, rec: vRec }[view.v] || vHome;
  await fn(el);
  bindCommon(el);
  updateBubbles();
  updatePill();
}

/* 探索首頁 */
function vHome(el) {
  const all = IDX.routes;
  const main = all.filter(r => !(r.t & T.SHORT));
  const totKm = Math.round(all.reduce((a, r) => a + r.L, 0));
  const reg = REGIONS.map(R => { const list = main.filter(r => r.c.some(c => R.c.includes(c))); return { R, list, km: Math.round(list.reduce((a, r) => a + r.L, 0)) }; });
  const tour = all.filter(r => r.t & T.TOUR).sort((a, b) => b.q - a.q).slice(0, 12);
  const favs = me.fav.map(id => byId[id]).filter(Boolean);
  el.innerHTML = head('單車路線', `全台 ${all.length.toLocaleString('zh-TW')} 條自行車道・${totKm.toLocaleString('zh-TW')} 公里`) + tabs('home') + `
    <div class="search bk-search">
      <span class="ic search-ic">${C.I.search}</span>
      <input id="bkQ" type="search" enterkeyhint="search" placeholder="找路線或地名，例如：淡水、日月潭" autocomplete="off" value="${esc(F.q)}">
    </div>
    <div id="bkQRes"></div>
    <div id="bkHomeMain">
    ${startChip()}
    <div class="bk-quick">
      <button data-act="near"><span class="ic">${IC.locate}</span>我附近</button>
      <button data-act="station"><span class="ic">${IC.train}</span>從車站出發</button>
      <button data-act="record" class="rec"><span class="ic">${IC.rec}</span>開始騎乘</button>
    </div>
    <h3 class="sec-title">依地區找 <small>地圖上也可以直接點</small></h3>
    <div class="bk-regions">${reg.map(({ R, list, km }) => `
      <button class="bk-region" data-r="${R.k}">
        <div class="bk-rmap">${regionSvg(list.filter(r => r.c.every(c => R.c.includes(c)) && r.L < 200))}</div>
        <div class="bk-rtxt"><b>${R.n}</b><small>${R.sub}</small><span>${list.length} 條・${km.toLocaleString('zh-TW')} 公里</span></div>
      </button>`).join('')}
    </div>
    <h3 class="sec-title">主題</h3>
    <div class="bk-themes">${THEMES.map(th => `<button class="bk-theme" data-b="${th.b}"><span class="te">${th.e}</span><b>${th.n}</b><small>${main.filter(r => r.t & th.b).length} 條</small></button>`).join('')}</div>
    <h3 class="sec-title">觀光署精選路線 <small>長程經典，可分段騎</small></h3>
    <div class="bk-hscroll">${tour.map(r => `<button class="bk-feat" data-id="${esc(r.id)}"><div class="bk-fthumb">${thumb(r, '#e2512b', 64)}</div><b>${esc(r.n)}</b><span>${km1(r.L)} 公里・${esc(countyNames(r))}</span></button>`).join('')}</div>
    ${favs.length || me.rode.length ? `<h3 class="sec-title">我的路線</h3><div class="bk-mine">
      <button data-list="fav"><span class="ic fav">${IC.heartF}</span><b>收藏</b><small>${favs.length} 條</small></button>
      <button data-list="rode"><span class="ic rode">${IC.check}</span><b>騎過</b><small>${me.rode.length} 條</small></button></div>` : ''}
    ${aboutBlock()}
    </div>`;
  // 地圖：全台路線＋五大區泡泡
  drawLines(main);
  reg.forEach(({ R, list }) => { if (!list.length) return; L.marker(R.ll, { icon: bubble(R.n, list.length + ' 條', 'reg'), riseOnHover: true }).on('click', () => go('#bike/region/' + R.k)).addTo(L_bubbles); });
  if (view.fit !== false) fitBB(TAIWAN);
  L_start.clearLayers(); drawStartPin();
  $$('.bk-region', el).forEach(b => b.onclick = () => go('#bike/region/' + b.dataset.r));
  $$('.bk-theme', el).forEach(b => b.onclick = () => go('#bike/theme/' + b.dataset.b));
  $$('.bk-feat', el).forEach(b => b.onclick = () => go('#bike/route/' + encodeURIComponent(b.dataset.id)));
  $$('[data-list]', el).forEach(b => b.onclick = () => go('#bike/list/' + b.dataset.list));
  bindStartActions(el);
  const q = $('#bkQ', el);
  let qt = null;
  const doQ = () => { clearTimeout(qt); qt = setTimeout(() => { F.q = q.value.trim(); renderSearch(el); }, 220); };
  q.addEventListener('input', doQ);
  if (F.q) renderSearch(el);
}
function renderSearch(el) {
  const box = $('#bkQRes', el), main = $('#bkHomeMain', el);
  const q = normName(F.q);
  if (!q) { box.innerHTML = ''; main.hidden = false; return; }
  main.hidden = true;
  const ci = IDX.counties.map((c, i) => [c, i]).filter(([c]) => normName(c).includes(q) || normName(c.slice(0, 2)) === q);
  const hits = IDX.routes.filter(r => normName(r.n).includes(q) || normName(r.ref).includes(q) || r.c.some(c => normName(IDX.counties[c]).includes(q))).sort((a, b) => (normName(b.n).includes(q) ? 1 : 0) - (normName(a.n).includes(q) ? 1 : 0) || b.q - a.q);
  box.innerHTML = (ci.length ? `<div class="bk-chips">${ci.map(([c, i]) => `<button class="chip on" data-c="${i}">${C.I.pin}${esc(c)}的路線</button>`).join('')}</div>` : '') +
    (hits.length ? `<p class="bk-count">找到 ${hits.length} 條路線</p><div class="bk-list">${hits.slice(0, 40).map(r => routeCard(r)).join('')}</div>` : `<div class="empty-mine">找不到「${esc(F.q)}」。試試地名（例如：八里、冬山河），或用下方地區瀏覽。</div>`);
  bindCards(box);
  $$('[data-c]', box).forEach(b => b.onclick = () => go('#bike/county/' + b.dataset.c));
  drawLines(hits.length ? hits : IDX.routes.filter(r => !(r.t & T.SHORT)), hits.length ? hits : null);
  if (hits.length) fitBB(bbOf(hits.slice(0, 40)));
}
function regionSvg(list) {
  // 用路線本身畫出該區的「地圖縮圖」
  const bb = bbOf(list); if (!bb) return '';
  const W = 92, H = 92; const [a, b, c, d] = bb; const h = c - a, w = (d - b) * 0.91; const s = (W - 12) / Math.max(h, w, 0.05);
  const ox = (W - w * s) / 2, oy = (H - h * s) / 2;
  const paths = list.slice(0, 260).map(r => r.parts.map(p => { const st = Math.max(1, Math.ceil(p.length / 14)); const q = p.filter((_, i) => i % st === 0 || i === p.length - 1); return 'M' + q.map(([la, lo]) => ((lo - b) * 0.91 * s + ox).toFixed(1) + ' ' + ((c - la) * s + oy).toFixed(1)).join('L'); }).join('')).join('');
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${paths}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function aboutBlock() {
  return `<details class="about">
    <summary>資料來源與授權</summary>
    <div class="about-body">
      <p><b>自行車道：</b>交通部觀光署「自行車道」資料、交通部 TDX 運輸資料流通服務各縣市自行車道路網（政府資料開放授權條款第 1 版），以及 OpenStreetMap 自行車路線（含環島 1 號線與環支線，© OpenStreetMap 貢獻者，ODbL）。資料版本 ${esc(IDX.v || '')}。</p>
      <p><b>沿線美食與補給、車站：</b>OpenStreetMap（ODbL）與觀光署餐飲資料；爬升由約 30 公尺解析度地形圖計算，橋樑與隧道有誤差。</p>
      <p><b>天氣：</b><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>（CC BY 4.0）。<b>接駁路線：</b>FOSSGIS OSRM 單車路網。</p>
      <p><b>你的資料：</b>收藏、騎過、出發點與騎乘紀錄只存在這台裝置（localStorage、IndexedDB），不需要帳號、不會上傳。</p>
      <p class="muted">「難度」依爬升、最陡坡度與長度估算；「親子平緩」＝難度輕鬆、最陡 3% 以內、40 公里內。出發前請再確認道路與天氣狀況。</p>
    </div>
  </details>`;
}

/* 地區／縣市 */
function filterBar(base) {
  const sortN = SORTS.find(s => s[0] === F.sort)[1];
  const lenN = LENS.find(s => s[0] === F.len)[1];
  const diffN = DIFFS.find(s => s[0] === F.diff)[1];
  return `<div class="bk-filters">
    <button class="chip on bk-dd" data-dd="sort">${IC.filter}${sortN}${IC.down}</button>
    <button class="chip ${F.len ? 'on' : ''} bk-dd" data-dd="len">${lenN}${IC.down}</button>
    <button class="chip ${F.diff !== '' ? 'on' : ''} bk-dd" data-dd="diff">${diffN}${IC.down}</button>
    ${THEMES.map(th => `<button class="chip ${F.tags & th.b ? 'on' : ''}" data-tg="${th.b}">${th.n}</button>`).join('')}
  </div>`;
}
function bindFilters(el, rerender) {
  $$('[data-tg]', el).forEach(b => b.onclick = () => { F.tags ^= +b.dataset.tg; F.shown = PAGE; rerender(); });
  $$('[data-dd]', el).forEach(b => b.onclick = (e) => {
    e.stopPropagation();
    $$('.menu').forEach(m => m.remove());
    const k = b.dataset.dd; const opts = k === 'sort' ? SORTS : k === 'len' ? LENS : DIFFS;
    const cur = k === 'sort' ? F.sort : k === 'len' ? F.len : F.diff;
    const m = document.createElement('div'); m.className = 'menu bk-menu';
    m.innerHTML = opts.map(([v, n]) => `<button data-v="${v}" class="${v === cur ? 'on' : ''}">${n}${v === 'near' && !me.start ? '<small>（先設定出發點）</small>' : ''}</button>`).join('');
    const r = b.getBoundingClientRect(), sr = $('#sheet').getBoundingClientRect();
    m.style.left = Math.min(r.left - sr.left, sr.width - 190) + 'px'; m.style.top = (r.bottom - sr.top + $('#sheet').scrollTop + 4) + 'px';
    $('#viewBike').appendChild(m);
    m.onclick = (ev) => {
      ev.stopPropagation(); const v = ev.target.closest('button')?.dataset.v; if (v == null) return; m.remove();
      if (k === 'sort') { if (v === 'near' && !me.start) { go('#bike/start'); return; } F.sort = v; }
      if (k === 'len') F.len = v; if (k === 'diff') F.diff = v;
      F.shown = PAGE; rerender();
    };
  });
}
function listBlock(list, base, opts = {}) {
  const hid = hiddenShortCount(base);
  const shown = list.slice(0, F.shown);
  return `<p class="bk-count">${list.length ? `共 ${list.length} 條${list.length > shown.length ? `，先列 ${shown.length} 條` : ''}` : '沒有符合條件的路線'}${F.tags || F.len || F.diff !== '' ? ' <button class="linkbtn" data-act="clearf">清除篩選</button>' : ''}</p>
    <div class="bk-list">${shown.map(r => routeCard(r, { near: !!me.start })).join('')}</div>
    ${list.length > shown.length ? `<button class="btn-soft block bk-more" data-act="more">再顯示 ${Math.min(PAGE, list.length - shown.length)} 條</button>` : ''}
    ${hid ? `<button class="bk-shortnote" data-act="short"><b>另有 ${hid} 條 3 公里內的市區自行車道路段</b><span>多為一般道路旁的車道，預設不列出・點此顯示</span></button>` : (F.short ? `<button class="bk-shortnote" data-act="short"><b>已包含市區短程路段</b><span>點此隱藏</span></button>` : '')}`;
}
function bindList(el, rerender) {
  bindCards(el);
  const more = $('[data-act=more]', el); if (more) more.onclick = () => { F.shown += PAGE; rerender(true); };
  const sh = $('[data-act=short]', el); if (sh) sh.onclick = () => { F.short = !F.short; F.shown = PAGE; rerender(); };
  const cf = $('[data-act=clearf]', el); if (cf) cf.onclick = () => { F.tags = 0; F.len = ''; F.diff = ''; F.shown = PAGE; rerender(); };
}
function vRegion(el, keepScroll) {
  const c = view.v === 'county' ? view.c : null;
  const R = c != null ? regionOfCounty(c) : (REGIONS.find(x => x.k === view.r) || REGIONS[0]);
  const regAll = IDX.routes.filter(r => r.c.some(x => R.c.includes(x)));
  const base = c != null ? regAll.filter(r => inCounty(r, c)) : regAll;
  const list = applyFilters(base);
  const counts = R.c.map(ci => [ci, applyFilters(regAll.filter(r => inCounty(r, ci))).length, regAll.filter(r => inCounty(r, ci)).length]).filter(x => x[2] > 0);
  const title = c != null ? IDX.counties[c] : R.n;
  const sub = c != null ? `${R.n}・${list.length} 條路線` : `${R.sub}`;
  const st = $('#sheet').scrollTop;
  el.innerHTML = head(esc(title), esc(sub)) + `
    <div class="bk-chips bk-counties">
      <button class="chip ${c == null ? 'on' : ''}" data-cc="">全部${R.n}</button>
      ${counts.map(([ci, n]) => `<button class="chip ${c === ci ? 'on' : ''}" data-cc="${ci}">${esc(IDX.counties[ci])}<small>${n}</small></button>`).join('')}
    </div>
    ${filterBar()}
    ${startChip()}
    ${listBlock(list, base)}`;
  if (keepScroll === true) $('#sheet').scrollTop = st;
  $$('[data-cc]', el).forEach(b => b.onclick = () => { const h = b.dataset.cc === '' ? '#bike/region/' + R.k : '#bike/county/' + b.dataset.cc; history.replaceState(null, '', location.pathname + location.search + h); route(h); });
  const rr = (ks) => { vRegion(el, ks); bindCommon(el); };
  bindFilters(el, rr); bindList(el, rr); bindStartActions(el);
  if (keepScroll === true) return;
  // 地圖：該區所有路線；縣市模式時，其他縣市淡化，並顯示縣市泡泡
  const regMain = applyFilters(regAll);
  drawLines(regMain, c != null ? list : null);
  if (c == null) counts.forEach(([ci, n]) => { const nm = IDX.counties[ci]; if (n) L.marker(COUNTY_LL[ci], { icon: bubble(/^(新竹|嘉義)/.test(nm) ? nm : nm.replace(/[市縣]$/, ''), n + ' 條', 'cty') }).on('click', () => go('#bike/county/' + ci)).addTo(L_bubbles); });
  L_start.clearLayers(); drawStartPin();
  fitBB(c != null ? (bbCounty(c) || bbOf(base)) : (bbCounties(R.c) || bbOf(regAll)), 13);
}

/* 主題、收藏、騎過、附近 */
function vTheme(el, keepScroll) {
  const th = THEMES.find(x => x.b === view.b) || THEMES[0];
  const prevTags = F.tags; F.tags = F.tags | th.b;
  const base = IDX.routes.filter(r => r.t & th.b);
  const list = applyFilters(base);
  F.tags = prevTags;
  el.innerHTML = head(th.e + ' ' + th.n, th.d) + filterBar().replace(`data-tg="${th.b}"`, `data-tg="${th.b}" hidden`) + startChip() + listBlock(list, base);
  const rr = (ks) => { vTheme(el, ks); bindCommon(el); };
  bindFilters(el, rr); bindList(el, rr); bindStartActions(el);
  if (keepScroll === true) return;
  drawLines(applyFilters(IDX.routes), list.slice(0, 400));
  L_start.clearLayers(); drawStartPin();
  fitBB(bbOf(list.slice(0, 200)) || TAIWAN);
}
function vList(el, keepScroll) {
  const k = view.k;
  const ids = k === 'fav' ? me.fav : k === 'rode' ? me.rode : [];
  const base = ids.map(id => byId[id]).filter(Boolean);
  const list = base;
  el.innerHTML = head(k === 'fav' ? '收藏的路線' : '騎過的路線', `${list.length} 條`) + (list.length ? `<div class="bk-list">${list.map(r => routeCard(r, { near: !!me.start })).join('')}</div>` : `<div class="empty-mine">${k === 'fav' ? '在路線頁按 ♡ 就會出現在這裡。' : '在路線頁按「騎過」或騎完時標記，就會出現在這裡。'}</div>`);
  if (me.start) list.forEach(r => { r._near = nearestToRoute(r, [me.start.lat, me.start.lon]); });
  bindCards(el);
  drawLines(applyFilters(IDX.routes), list);
  fitBB(bbOf(list) || TAIWAN);
}

/* ---------------- 出發點 ---------------- */
function bindStartActions(el) {
  $$('[data-act=setstart]', el).forEach(b => b.onclick = () => go('#bike/start'));
  const n = $('[data-act=near]', el); if (n) n.onclick = () => useGps();
  const s = $('[data-act=station]', el); if (s) s.onclick = () => { go('#bike/start'); setTimeout(() => $('#bkSt')?.focus({ preventScroll: true }), 350); };
  const rc = $('[data-act=record]', el); if (rc) rc.onclick = () => startRec();
}
function setStart(s, silent) {
  me.start = s; save();
  if (!silent) C.toast(`出發點：${s.name}`);
  if (view.v === 'start') render(); else go('#bike/start');
}
function useGps() {
  if (!navigator.geolocation) { C.toast('這個瀏覽器不支援定位'); return; }
  C.toast('定位中…');
  navigator.geolocation.getCurrentPosition(
    p => setStart({ name: '目前位置', sub: `精確度約 ${Math.round(p.coords.accuracy)} 公尺`, lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5), kind: 'gps' }),
    e => C.toast(e.code === 1 ? '沒有定位權限：請到設定允許此網站使用位置，或改選車站' : '暫時定位不到，請改選車站或搜尋地點'),
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}
const RADII = [5, 10, 20, 50];
let radius = 10;
async function vStart(el) {
  await loadStations().catch(() => {});
  const s = me.start;
  const popular = ['臺北車站', '板橋車站', '淡水', '桃園車站', '新竹車站', '臺中車站', '嘉義車站', '臺南車站', '高雄車站', '宜蘭車站', '花蓮車站', '臺東車站'];
  el.innerHTML = head('從哪裡出發？', '選好出發點，推薦騎過去最順的路線') + tabs('start') + `
    <div class="bk-origin">
      <button data-o="gps"><span class="ic">${IC.locate}</span><b>目前位置</b></button>
      <button data-o="map" class="${pickMap ? 'on' : ''}"><span class="ic">${IC.tap}</span><b>點地圖</b></button>
    </div>
    <div class="search bk-search">
      <span class="ic search-ic">${IC.train}</span>
      <input id="bkSt" type="search" enterkeyhint="search" placeholder="車站或地點，例如：臺北車站、八里" autocomplete="off">
      <button class="search-go" id="bkStGo">搜尋</button>
    </div>
    <div id="bkStRes" class="bk-stres"></div>
    ${s ? '' : `<div class="bk-pop"><small>熱門車站</small>${popular.map(n => `<button class="chip" data-pop="${esc(n)}">${esc(n)}</button>`).join('')}</div>`}
    ${s ? `<div class="bk-startcard">
        <span class="ic">${s.kind === 'station' ? IC.train : s.kind === 'gps' ? IC.locate : C.I.pin}</span>
        <div><small>出發點</small><b>${esc(s.name)}</b>${s.sub ? `<span>${esc(s.sub)}</span>` : ''}</div>
        <button class="icon-btn" data-act="clearstart" aria-label="清除出發點">${IC.x}</button>
      </div>
      <div class="bk-radius"><span>路線入口距離</span><div class="seg bk-rseg">${RADII.map(r => `<button class="${r === radius ? 'on' : ''}" data-rad="${r}">${r} 公里內</button>`).join('')}</div></div>
      ${filterBar()}
      <div id="bkRec"></div>` : `<div class="bk-hint">${IC.info}<span>選好出發點後，會依「騎到路線入口的距離」與路線品質排序，並畫出從出發點到入口的接駁路線。</span></div>`}`;
  $$('[data-o]', el).forEach(b => b.onclick = () => {
    if (b.dataset.o === 'gps') useGps();
    else { pickMap = !pickMap; document.body.classList.toggle('bk-picking', pickMap); b.classList.toggle('on', pickMap); if (pickMap) { C.toast('在地圖上點一下出發位置'); if (window.innerWidth <= 760) C.setSnap('peek'); } }
  });
  $$('[data-pop]', el).forEach(b => b.onclick = () => { const st = findStations(b.dataset.pop)[0]; if (st) pickStation(st); });
  const inp = $('#bkSt', el), res = $('#bkStRes', el);
  inp.addEventListener('input', () => showStationHits(inp.value, res));
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); placeSearch(inp.value, res); } });
  $('#bkStGo', el).onclick = () => placeSearch(inp.value, res);
  const cl = $('[data-act=clearstart]', el); if (cl) cl.onclick = () => { me.start = null; save(); L_start.clearLayers(); render(); };
  $$('[data-rad]', el).forEach(b => b.onclick = () => { radius = +b.dataset.rad; render(); });
  if (s) {
    const rr = () => { render(); };
    bindFilters(el, rr);
    renderRecs($('#bkRec', el));
  } else {
    drawLines(applyFilters(IDX.routes)); L_start.clearLayers();
    if (view.fit !== false) fitBB(TAIWAN);
  }
}
function findStations(q) {
  const k = normName(q); if (!k || !STATIONS) return [];
  return STATIONS.filter(s => s.key.includes(k)).sort((a, b) => (b.key === k) - (a.key === k) || (b.key.startsWith(k)) - (a.key.startsWith(k)) || (/tra|hsr/.test(b.k)) - (/tra|hsr/.test(a.k)) || a.key.length - b.key.length).slice(0, 8);
}
function showStationHits(q, box) {
  const hits = findStations(q);
  if (!q.trim()) { box.innerHTML = ''; return; }
  box.innerHTML = hits.map((s, i) => `<button class="sr-item" data-i="${i}"><span class="ic">${IC.train}</span><div><b>${esc(s.n)}</b><span>${esc(s.net)}</span></div></button>`).join('') +
    `<button class="sr-item more" data-place="1"><span class="ic">${C.I.search}</span><div><b>搜尋地點「${esc(q.trim())}」</b><span>按 Enter 或搜尋，查 OpenStreetMap 地名</span></div></button>`;
  $$('[data-i]', box).forEach(b => b.onclick = () => pickStation(hits[+b.dataset.i]));
  $('[data-place]', box).onclick = () => placeSearch(q, box);
}
function pickStation(s) { setStart({ name: s.n, sub: s.net, lat: s.la, lon: s.lo, kind: 'station' }); }
async function placeSearch(q, box) {
  q = q.trim(); if (!q) return;
  box.innerHTML = '<div class="sr-msg">搜尋中…</div>';
  const key = 's:' + q;
  try {
    let r = C.cacheGet(key);
    if (!r) {
      const params = new URLSearchParams({ q, format: 'jsonv2', limit: '8', 'accept-language': 'zh-TW', countrycodes: 'tw', addressdetails: '0' });
      r = await C.politeFetch('nominatim', `${C.NOMINATIM}/search?${params}`);
      r = r.map(x => ({ name: x.name || x.display_name.split(',')[0], addr: x.display_name, lat: +x.lat, lon: +x.lon }));
      C.cachePut(key, r);
    }
    if (!r.length) { box.innerHTML = `<div class="sr-msg">找不到「${esc(q)}」，試試更完整的名稱，或點地圖。</div>`; return; }
    box.innerHTML = r.map((x, i) => `<button class="sr-item" data-i="${i}"><span class="ic">${C.I.pin}</span><div><b>${esc(x.name)}</b><span>${esc(C.shortAddr(x.addr))}</span></div></button>`).join('') + '<div class="sr-src">搜尋資料：Nominatim／OpenStreetMap</div>';
    $$('[data-i]', box).forEach(b => b.onclick = () => { const x = r[+b.dataset.i]; setStart({ name: x.name, sub: C.shortAddr(x.addr), lat: x.lat, lon: x.lon, kind: 'place' }); });
  } catch (e) { box.innerHTML = `<div class="sr-msg">搜尋服務暫時連不上（${esc(e.message)}）。可改選車站或點地圖。</div>`; }
}
function drawStartPin() {
  L_start.clearLayers();
  const s = me.start; if (!s) return;
  L.marker([s.lat, s.lon], { icon: L.divIcon({ className: '', html: `<div class="bk-startpin">${s.kind === 'station' ? IC.train : s.kind === 'gps' ? IC.locate : C.I.pin}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] }), zIndexOffset: 1000, interactive: false }).addTo(L_start);
}
function recommend() {
  const s = me.start; if (!s) return [];
  const p = [s.lat, s.lon];
  const pool = IDX.routes.filter(r => (F.short || !(r.t & T.SHORT)));
  pool.forEach(r => { r._near = nearestToRoute(r, p); });
  let rad = radius;
  let cand = applyFilters(pool).filter(r => r._near.km <= rad);
  // 推薦：入口越近越好，路線品質（官方精選、長度、美食、可搭車）加分
  // 超長程（如環島 1 號線）不是一日行程，稍微往後排
  const score = (r) => r._near.km - r.q / 10 + (r.L > 150 ? 3 : 0);
  if (F.sort === 'rec') {
    cand.sort((a, b) => score(a) - score(b));
    // 同一系列的替代路線（例如「環騎臺北市區替代道路：…」）只留最前面一條
    const seen = new Set();
    cand = cand.filter(r => { if (r.s !== 1) return true; const k = r.n.split(/[：:（(#\-－]/)[0].trim(); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  return cand;
}
function renderRecs(box) {
  const s = me.start;
  const list = recommend();
  const shown = list.slice(0, F.shown);
  box.innerHTML = `<p class="bk-count">${list.length ? `入口在 ${radius} 公里內的路線共 ${list.length} 條` : `${radius} 公里內沒有符合條件的路線`}${list.length === 0 && radius < 50 ? ` <button class="linkbtn" data-act="widen">擴大到 ${RADII[RADII.indexOf(radius) + 1]} 公里</button>` : ''}</p>
    <div class="bk-list">${shown.map(r => routeCard(r, { near: true })).join('')}</div>
    ${list.length > shown.length ? `<button class="btn-soft block bk-more" data-act="more">再顯示 ${Math.min(PAGE, list.length - shown.length)} 條</button>` : ''}`;
  bindCards(box);
  const w = $('[data-act=widen]', box); if (w) w.onclick = () => { radius = RADII[RADII.indexOf(radius) + 1]; render(); };
  const m = $('[data-act=more]', box); if (m) m.onclick = () => { F.shown += PAGE; renderRecs(box); };
  // 地圖：出發點＋推薦路線＋前幾名的入口連線
  drawLines(applyFilters(IDX.routes.filter(r => !(r.t & T.SHORT) || F.short)), shown);
  drawStartPin();
  shown.slice(0, 6).forEach((r, i) => {
    L.polyline([[s.lat, s.lon], r._near.pt], { color: APPROACH_COLOR, weight: 2, opacity: .55, dashArray: '3 7', interactive: false }).addTo(L_start);
    L.marker(r._near.pt, { icon: L.divIcon({ className: '', html: `<div class="bk-entry">${i + 1}</div>`, iconSize: [22, 22], iconAnchor: [11, 11] }) }).on('click', () => go('#bike/route/' + encodeURIComponent(r.id))).addTo(L_start);
  });
  // 以出發點為中心，涵蓋前幾名入口（至少 2.5 公里範圍）
  const R = Math.min(radius, Math.max(2.5, ...shown.slice(0, 8).map(r => r._near.km * 1.25)));
  const dLa = R / 110.9, dLo = R / 101.8;
  if (view.fit !== false) C.map.flyToBounds(L.latLngBounds([s.lat - dLa, s.lon - dLo], [s.lat + dLa, s.lon + dLo]), Object.assign(C.fitOpts(), { maxZoom: 15 }));
}

/* ---------------- 路線詳情 ---------------- */
let det = null, detTab = 'food', foodCat = '', picked = new Set(), scrubMarker = null;
async function vRoute(el) {
  const r = byId[view.id];
  if (!r) { el.innerHTML = head('找不到路線', '') + '<div class="empty-mine">這條路線可能已經更新或移除。</div>'; return; }
  if (!det || det.i !== r.id) { picked = new Set(); detTab = 'food'; foodCat = ''; }
  const fav = me.fav.includes(r.id), rode = me.rode.includes(r.id);
  el.innerHTML = head(esc(r.n), `${esc(countyNames(r))}・${SRCN[r.s]}`, `<button class="icon-btn bk-fav ${fav ? 'on' : ''}" data-act="fav" aria-label="收藏">${fav ? IC.heartF : IC.heart}</button>`) + `
    <div class="bk-stats">
      <div><small>長度</small><b>${km1(r.L)}<i>公里</i></b></div>
      <div><small>爬升</small><b>${(r.g || 0).toLocaleString('zh-TW')}<i>公尺</i></b></div>
      <div><small>最陡</small><b>${r.mg}<i>%</i></b></div>
      <div><small>預估</small><b class="sm">${fmtMin(estMin(r))}</b></div>
    </div>
    <div class="bk-tagrow"><span class="lv ${DIFF[r.d][1]}">${DIFF[r.d][0]}</span>${r.lp ? '<i class="tg">環狀可繞回</i>' : ''}${tagList(r, 6)}</div>
    <div class="card bk-elev"><div class="bk-elev-h"><b>海拔剖面</b><span id="bkElevInfo">手指在圖上滑動，地圖會跟著標出位置</span></div><canvas id="bkElev" height="120"></canvas></div>
    <div class="bk-actions">
      <button class="btn-primary block big" data-act="ride">${IC.rec}開始騎乘並記錄</button>
      <div class="bk-act-grid">
        <a class="btn-soft" id="bkNavG" target="_blank" rel="noopener">${C.I.nav}Google 導航</a>
        <a class="btn-soft" id="bkNavA" target="_blank" rel="noopener">${IC.apple}Apple 地圖</a>
        <button class="btn-soft" data-act="gpx">${C.I.download}下載 GPX</button>
        <button class="btn-soft ${rode ? 'on' : ''}" data-act="rode">${IC.check}${rode ? '已騎過' : '標記騎過'}</button>
      </div>
    </div>
    <div id="bkApproach"></div>
    <div id="bkWx"></div>
    <div id="bkDetail"><div class="bk-loading"><div class="sk"></div><div class="sk"></div></div></div>`;
  // 先用簡化幾何畫出路線並對焦，詳情載入後換成完整幾何
  drawLines(applyFilters(IDX.routes.filter(x => !(x.t & T.SHORT) || x.id === r.id)), [r]);
  restyleDim(r.id);
  drawStartPin();
  if (view.fit !== false) fitBB(me.start ? extendBB(r.bb, [me.start.lat, me.start.lon]) : r.bb, 15);
  $('[data-act=fav]', el).onclick = (e) => { const on = toggleIn(me.fav, r.id); const b = e.currentTarget; b.classList.toggle('on', on); b.innerHTML = on ? IC.heartF : IC.heart; C.toast(on ? '已收藏' : '已取消收藏'); };
  $('[data-act=rode]', el).onclick = (e) => { const on = toggleIn(me.rode, r.id); const b = e.currentTarget; b.classList.toggle('on', on); b.innerHTML = IC.check + (on ? '已騎過' : '標記騎過'); C.toast(on ? '已標記為騎過' : '已取消騎過'); };
  $('[data-act=ride]', el).onclick = () => startRec(r);
  $('[data-act=gpx]', el).onclick = async () => { const d = await loadDetail(r.id); download(routeGpx(r, d), r.n + '.gpx'); C.toast('GPX 已下載，可匯入 Garmin、Strava、Komoot 等'); };
  setNavLinks(r, null);
  weather(r);
  let d;
  try { d = await loadDetail(r.id); } catch (e) { $('#bkDetail').innerHTML = `<div class="empty-mine">路線詳情載入失敗（${esc(e.message)}）。</div>`; return; }
  if (view.v !== 'route' || view.id !== r.id) return;
  det = d;
  drawSelected(r, d);
  drawElev(r, d);
  setNavLinks(r, d);
  approach(r, d);
  renderDetailLists(r, d);
}
function extendBB(bb, p) { return [Math.min(bb[0], p[0]), Math.min(bb[1], p[1]), Math.max(bb[2], p[0]), Math.max(bb[3], p[1])]; }
function restyleDim(id) { Object.values(lineById).forEach(pl => { if (pl._r.id === id) { pl.setStyle({ opacity: 0 }); } }); }
function drawSelected(r, d) {
  L_sel.clearLayers();
  L.polyline(d.full, { color: '#fff', weight: 10, opacity: .95, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(L_sel);
  L.polyline(d.full, { color: SEL_COLOR, weight: 5.5, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(L_sel);
  const main = d.full.reduce((m, p) => p.length > m.length ? p : m, d.full[0]); // 有些路線帶小段支線，起終點以主線為準
  const a = main[0], z = main[main.length - 1];
  const pin = (ll, t, cls) => L.marker(ll, { icon: L.divIcon({ className: '', html: `<div class="bk-se ${cls}">${t}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] }), interactive: false, zIndexOffset: 500 }).addTo(L_sel);
  if (r.lp || hav(a, z) < 0.15) pin(a, '起', 'st');
  else { pin(a, '起', 'st'); pin(z, '終', 'en'); }
  // 公里標
  const step = r.L > 120 ? 20 : r.L > 50 ? 10 : r.L > 15 ? 5 : r.L > 4 ? 1 : 0;
  if (step) for (let k = step; k < r.L - step / 3; k += step) { const p = pointAtKm(d, k); if (p) L.marker(p, { icon: L.divIcon({ className: '', html: `<div class="bk-km">${k}</div>`, iconSize: [24, 16], iconAnchor: [12, 8] }), interactive: false }).addTo(L_sel); }
}
function setNavLinks(r, d) {
  const s = me.start;
  const a = d ? d.flat[0] : r.parts[0][0];
  let entry = a;
  if (s && d) entry = d.flat[nearestOnRoute(d.flat, [s.lat, s.lon]).i];
  const f = (p) => p[0].toFixed(6) + ',' + p[1].toFixed(6);
  const u = new URL('https://www.google.com/maps/dir/');
  u.searchParams.set('api', '1');
  if (s) u.searchParams.set('origin', f([s.lat, s.lon]));
  if (d && !s) { // 沒有出發點：沿著整條路線導航（Google 最多 9 個中途點）
    const z = d.flat[d.flat.length - 1];
    u.searchParams.set('origin', f(a));
    u.searchParams.set('destination', f(r.lp ? d.flat[Math.floor(d.flat.length / 2)] : z));
    const way = []; for (let k = 1; k <= 7; k++) { const p = pointAtKm(d, r.L * k / 8 * (r.lp ? 0.5 : 1)); if (p) way.push(f(p)); }
    u.searchParams.set('waypoints', way.join('|'));
  } else u.searchParams.set('destination', f(entry));
  u.searchParams.set('travelmode', 'bicycling');
  const g = $('#bkNavG'); if (g) { g.href = u.toString(); g.innerHTML = C.I.nav + (s ? 'Google 導航到入口' : (d ? 'Google 沿路線導航' : 'Google 導航')); }
  const ap = $('#bkNavA'); if (ap) ap.href = `https://maps.apple.com/?${s ? 'saddr=' + f([s.lat, s.lon]) + '&' : ''}daddr=${f(entry)}&q=${encodeURIComponent(r.n)}`;
}
async function approach(r, d) {
  const box = $('#bkApproach'); if (!box) return;
  const s = me.start;
  if (!s) { box.innerHTML = `<button class="bk-startbar empty slim" data-act="setstart"><span class="ic">${C.I.pin}</span><span><b>設定出發點</b><small>算出從車站或你的位置怎麼騎過來</small></span><span class="ic chev">${IC.chev}</span></button>`; bindStartActions(box); return; }
  const n = nearestOnRoute(d.flat, [s.lat, s.lon]);
  const entry = d.flat[n.i], entryKm = d.cum[n.i];
  const straight = hav([s.lat, s.lon], entry);
  const render = (km, min, basis) => {
    box.innerHTML = `<div class="card bk-appr">
      <div class="bk-appr-row"><span class="dot s">${s.kind === 'station' ? IC.train : C.I.pin}</span><div><b>${esc(s.name)}</b><small>出發</small></div></div>
      <div class="bk-appr-leg"><i></i><span>${km < 0.05 ? '就在路線上' : `騎 ${fmtKm(km)}・約 ${fmtMin(min)}${basis === 'line' ? '（直線估算）' : ''}`}</span></div>
      <div class="bk-appr-row"><span class="dot e">入</span><div><b>從第 ${entryKm.toFixed(1)} 公里處進入路線</b><small>${entryKm < 0.3 ? '就是路線起點' : r.lp ? '環狀路線，可繞一圈回到這裡' : `往起點 ${km1(entryKm)} 公里／往終點 ${km1(r.L - entryKm)} 公里`}</small></div></div>
      <div class="bk-appr-sum">${km < 0.05 ? '' : `先騎 <b>${fmtKm(km)}</b> 到入口，`}${r.lp ? `繞一圈 <b>${fmtKm(r.L)}</b> 回到入口` : entryKm < 0.3 || r.L - entryKm < 0.3 ? `再騎完全程 <b>${fmtKm(r.L)}</b>` : `可往起點騎 <b>${fmtKm(entryKm)}</b> 或往終點騎 <b>${fmtKm(r.L - entryKm)}</b>`}</div>
    </div>`;
  };
  if (straight < 0.05) { render(0, 0, 'road'); return; }
  render(straight * 1.3, straight * 1.3 / SPEED * 60, 'line');
  const line = L.polyline([[s.lat, s.lon], entry], { color: APPROACH_COLOR, weight: 4, opacity: .8, dashArray: '2 8', lineCap: 'round', interactive: false }).addTo(L_start);
  L.marker(entry, { icon: L.divIcon({ className: '', html: '<div class="bk-entry big">入</div>', iconSize: [26, 26], iconAnchor: [13, 13] }), interactive: false, zIndexOffset: 600 }).addTo(L_start);
  if (straight > 60) return; // 太遠就不查路網
  try {
    const key = 'bk:' + [s.lon, s.lat, entry[1], entry[0]].map(x => (+x).toFixed(5)).join(',');
    let g = C.cacheGet(key);
    if (!g) {
      const j = await C.politeFetch('route', `${C.ROUTE_HOST}/routed-bike/route/v1/driving/${s.lon},${s.lat};${entry[1]},${entry[0]}?overview=full&geometries=geojson`);
      if (j.code !== 'Ok' || !j.routes[0]) throw new Error('no route');
      const co = j.routes[0].geometry.coordinates; const st = Math.max(1, Math.floor(co.length / 600));
      g = { km: j.routes[0].distance / 1000, min: j.routes[0].duration / 60, ll: co.filter((_, i) => i % st === 0 || i === co.length - 1).map(c => [+c[1].toFixed(5), +c[0].toFixed(5)]) };
      C.cachePut(key, g);
    }
    if (view.v !== 'route' || view.id !== r.id) return;
    L_start.removeLayer(line);
    L.polyline(g.ll, { color: '#fff', weight: 8, opacity: .9, interactive: false }).addTo(L_start);
    L.polyline(g.ll, { color: APPROACH_COLOR, weight: 4.5, opacity: .95, dashArray: '1 8', lineCap: 'round', interactive: false }).addTo(L_start);
    render(g.km, Math.max(g.min, g.km / SPEED * 60), 'road');
  } catch { /* 保留直線估算 */ }
}
function drawElev(r, d) {
  const cv = $('#bkElev'); if (!cv) return;
  const prof = d.prof || [];
  if (prof.length < 2) { cv.parentElement.innerHTML = '<div class="bk-elev-h"><b>海拔剖面</b><span>這條路線沒有海拔資料</span></div>'; return; }
  const dpr = window.devicePixelRatio || 1; const W = cv.clientWidth, H = 120;
  cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); x.scale(dpr, dpr);
  const pad = { l: 34, r: 8, t: 10, b: 20 };
  const maxKm = prof[prof.length - 1][0] || r.L; let lo = Math.min(...prof.map(p => p[1])), hi = Math.max(...prof.map(p => p[1]));
  if (hi - lo < 30) { const m = (hi + lo) / 2; lo = m - 15; hi = m + 15; }
  lo = Math.max(lo - (hi - lo) * .1, lo < 0 ? lo : 0);
  const X = (k) => pad.l + (k / maxKm) * (W - pad.l - pad.r), Y = (e) => pad.t + (1 - (e - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const draw = (hk) => {
    x.clearRect(0, 0, W, H);
    x.font = '10.5px ' + getComputedStyle(document.body).fontFamily; x.fillStyle = '#7c8884'; x.strokeStyle = '#e6ebe9'; x.lineWidth = 1;
    [lo, (lo + hi) / 2, hi].forEach(e => { const y = Y(e); x.beginPath(); x.moveTo(pad.l, y); x.lineTo(W - pad.r, y); x.stroke(); x.fillText(Math.round(e) + '', 2, y + 3.5); });
    x.fillText('0', pad.l, H - 5); const t = km1(maxKm) + ' 公里'; x.fillText(t, W - pad.r - x.measureText(t).width, H - 5);
    const g = x.createLinearGradient(0, pad.t, 0, H - pad.b); g.addColorStop(0, 'rgba(242,107,58,.45)'); g.addColorStop(1, 'rgba(242,107,58,.04)');
    x.beginPath(); x.moveTo(X(prof[0][0]), Y(prof[0][1])); prof.forEach(p => x.lineTo(X(p[0]), Y(p[1]))); x.lineTo(X(prof[prof.length - 1][0]), H - pad.b); x.lineTo(X(prof[0][0]), H - pad.b); x.closePath(); x.fillStyle = g; x.fill();
    x.beginPath(); prof.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.strokeStyle = '#e2512b'; x.lineWidth = 2; x.stroke();
    if (hk != null) {
      const e = elevAt(prof, hk); const px = X(hk), py = Y(e);
      x.strokeStyle = '#17201d'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, pad.t); x.lineTo(px, H - pad.b); x.stroke();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 4.5, 0, 7); x.fill(); x.strokeStyle = '#e2512b'; x.lineWidth = 2.5; x.stroke();
    }
  };
  draw(null);
  const info = $('#bkElevInfo');
  const base = `${Math.round(d.emin ?? lo)}–${Math.round(d.emax ?? hi)} 公尺・上升 ${r.g} 公尺・下降 ${d.loss ?? '—'} 公尺`;
  info.textContent = base;
  const move = (e) => {
    const rc = cv.getBoundingClientRect(); const k = Math.max(0, Math.min(maxKm, ((e.clientX - rc.left) - pad.l) / (W - pad.l - pad.r) * maxKm));
    draw(k); info.innerHTML = `<b>第 ${k.toFixed(1)} 公里</b>・海拔 ${Math.round(elevAt(prof, k))} 公尺`;
    const p = pointAtKm(d, k * (r.L / maxKm));
    if (p) { if (!scrubMarker) scrubMarker = L.circleMarker(p, { radius: 7, color: '#fff', weight: 3, fillColor: '#17201d', fillOpacity: 1, interactive: false }); scrubMarker.setLatLng(p).addTo(L_sel); }
  };
  cv.onpointermove = move; cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); move(e); };
  cv.onpointerleave = cv.onpointerup = () => { draw(null); info.textContent = base; if (scrubMarker) L_sel.removeLayer(scrubMarker); };
}
function elevAt(prof, k) { for (let i = 1; i < prof.length; i++) if (prof[i][0] >= k) { const a = prof[i - 1], b = prof[i]; const t = b[0] > a[0] ? (k - a[0]) / (b[0] - a[0]) : 0; return a[1] + (b[1] - a[1]) * t; } return prof[prof.length - 1][1]; }

function renderDetailLists(r, d) {
  const box = $('#bkDetail'); if (!box) return;
  const foods = d.food.map((f, i) => ({ i, la: f[0], lo: f[1], n: f[2], c: f[3], km: f[4], off: f[5], x: f[6] || {} }));
  const sups = d.sup.map(s => ({ la: s[0], lo: s[1], n: s[2], c: s[3], km: s[4], off: s[5], oh: s[6] }));
  const sts = d.st.map(s => ({ n: s[0], la: s[1], lo: s[2], net: s[3], km: s[4], off: s[5] }));
  const fcats = Object.keys(FOODCAT).filter(c => foods.some(f => f.c === c));
  const shopCnt = sups.filter(s => s.c === 'bikeshop' || s.c === 'pump' || s.c === 'rent').length;
  box.innerHTML = `
    <div class="seg bk-dtabs">
      <button data-dt="food" class="${detTab === 'food' ? 'on' : ''}">沿線美食<small>${foods.length}</small></button>
      <button data-dt="sup" class="${detTab === 'sup' ? 'on' : ''}">補給・單車店<small>${sups.length}</small></button>
      <button data-dt="st" class="${detTab === 'st' ? 'on' : ''}">車站<small>${sts.length}</small></button>
    </div>
    <div id="bkDList"></div>
    ${d.desc ? `<div class="card bk-desc"><b>路線介紹</b><p>${esc(d.desc)}</p>${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">官方頁面</a>` : ''}<small>資料：${SRCN[r.s]}</small></div>` : ''}
    <p class="fine">美食與補給為路線 500 公尺內、依沿線公里排序（OpenStreetMap、觀光署）；車站為 2 公里內。營業時間僅部分店家有資料，出發前請再確認。</p>
    <div class="bk-pickbar" id="bkPick" hidden></div>`;
  const list = $('#bkDList', box);
  const drawPOI = (items, colorOf) => {
    L_poi.clearLayers();
    items.slice(0, 400).forEach(it => L.circleMarker([it.la, it.lo], { radius: it.picked ? 7 : 5, color: '#fff', weight: 1.5, fillColor: colorOf(it), fillOpacity: .95 }).bindTooltip(esc(it.n || ''), { className: 'lbl' }).on('click', () => { const el = $(`[data-poi="${it.key}"]`, list); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1300); } }).addTo(L_poi));
  };
  const renderList = () => {
    if (detTab === 'food') {
      const items = foods.filter(f => !foodCat || f.c === foodCat);
      items.forEach(f => { f.key = 'f' + f.i; f.picked = picked.has(f.i); });
      list.innerHTML = `<div class="bk-chips bk-fcats"><button class="chip ${!foodCat ? 'on' : ''}" data-fc="">全部</button>${fcats.map(c => `<button class="chip ${foodCat === c ? 'on' : ''}" data-fc="${c}"><span class="cdot" style="background:${FOODCAT[c][1]}"></span>${FOODCAT[c][0]}<small>${foods.filter(f => f.c === c).length}</small></button>`).join('')}</div>
        <p class="bk-tip">勾選想吃的店（2 家以上），用順遊的基因演算法排出最順的吃法。</p>
        <ol class="bk-poi">${items.slice(0, 150).map(f => `<li data-poi="${f.key}" class="${f.picked ? 'picked' : ''}">
          <span class="km">${f.km.toFixed(1)}<small>公里</small></span>
          <span class="cdot" style="background:${FOODCAT[f.c] ? FOODCAT[f.c][1] : '#999'}"></span>
          <div class="pb"><b>${esc(f.n)}</b><small>${FOODCAT[f.c] ? FOODCAT[f.c][0] : ''}・離路線 ${f.off} 公尺${f.x.oh ? '・' + esc(String(f.x.oh).slice(0, 40)) : ''}</small></div>
          <button class="pick" data-pick="${f.i}" aria-label="加入吃貨清單">${f.picked ? IC.check : C.I.plus}</button>
        </li>`).join('')}</ol>${items.length > 150 ? `<p class="fine">還有 ${items.length - 150} 家，可用上方分類縮小範圍。</p>` : ''}${items.length ? '' : '<div class="empty-mine">沿線 500 公尺內沒有找到餐飲資料。</div>'}`;
      $$('[data-fc]', list).forEach(b => b.onclick = () => { foodCat = b.dataset.fc; renderList(); });
      $$('[data-pick]', list).forEach(b => b.onclick = (e) => { e.stopPropagation(); const i = +b.dataset.pick; if (picked.has(i)) picked.delete(i); else { if (picked.size >= 20) { C.toast('一次最多挑 20 家'); return; } picked.add(i); } renderList(); });
      $$('[data-poi]', list).forEach(li => li.onclick = (e) => { if (e.target.closest('button')) return; const f = foods[+li.dataset.poi.slice(1)]; if (window.innerWidth <= 760) C.setSnap('peek'); viewCenter([f.la, f.lo], Math.max(C.map.getZoom(), 16)); });
      drawPOI(items, f => FOODCAT[f.c] ? FOODCAT[f.c][1] : '#999');
    } else if (detTab === 'sup') {
      sups.forEach((s, i) => s.key = 's' + i);
      const order = ['bikeshop', 'pump', 'rent', 'ubike', 'station_bike', 'water', 'wc', 'store', 'rest', 'localfood', 'souvenir'];
      const cnt = order.filter(c => sups.some(s => s.c === c));
      list.innerHTML = `<div class="bk-supsum">${cnt.map(c => `<span><i class="cdot" style="background:${SUPCAT[c][1]}"></i>${SUPCAT[c][0]} <b>${sups.filter(s => s.c === c).length}</b></span>`).join('')}</div>
        ${shopCnt ? '' : '<p class="bk-tip">這條路線 500 公尺內沒有單車店或打氣站資料，建議自備打氣筒與補胎工具。</p>'}
        <ol class="bk-poi">${sups.slice(0, 200).map(s => `<li data-poi="${s.key}"><span class="km">${s.km.toFixed(1)}<small>公里</small></span><span class="cdot" style="background:${SUPCAT[s.c] ? SUPCAT[s.c][1] : '#999'}"></span><div class="pb"><b>${esc(s.n || (SUPCAT[s.c] || [''])[0])}</b><small>${(SUPCAT[s.c] || [''])[0]}・離路線 ${s.off} 公尺${s.oh ? '・' + esc(s.oh) : ''}</small></div></li>`).join('')}</ol>`;
      $$('[data-poi]', list).forEach(li => li.onclick = () => { const s = sups[+li.dataset.poi.slice(1)]; if (window.innerWidth <= 760) C.setSnap('peek'); viewCenter([s.la, s.lo], Math.max(C.map.getZoom(), 16)); });
      drawPOI(sups, s => SUPCAT[s.c] ? SUPCAT[s.c][1] : '#999');
    } else {
      sts.forEach((s, i) => s.key = 't' + i);
      list.innerHTML = sts.length ? `<ol class="bk-poi">${sts.map(s => `<li data-poi="${s.key}"><span class="km">${s.km.toFixed(1)}<small>公里</small></span><span class="ic st">${IC.train}</span><div class="pb"><b>${esc(s.n)}</b><small>${esc(s.net)}・離路線 ${fmtKm(s.off / 1000)}</small></div><button class="pick txt" data-from="${s.key}">從這出發</button></li>`).join('')}</ol>
        <p class="bk-tip">臺鐵多數車次可帶自行車（兩鐵列車、或折疊車裝袋），高鐵僅限折疊車裝袋；出發前請查詢各營運單位規定。</p>` : '<div class="empty-mine">路線 2 公里內沒有臺鐵、高鐵或捷運站。</div>';
      $$('[data-from]', list).forEach(b => b.onclick = (e) => { e.stopPropagation(); const s = sts[+b.dataset.from.slice(1)]; me.start = { name: s.n, sub: s.net, lat: s.la, lon: s.lo, kind: 'station' }; save(); C.toast(`出發點：${s.n}`); L_start.clearLayers(); drawStartPin(); setNavLinks(r, d); approach(r, d); });
      $$('[data-poi]', list).forEach(li => li.onclick = (e) => { if (e.target.closest('button')) return; const s = sts[+li.dataset.poi.slice(1)]; if (window.innerWidth <= 760) C.setSnap('peek'); viewCenter([s.la, s.lo], 15); });
      drawPOI(sts, () => '#374151');
    }
    renderPickBar(r, d, foods);
  };
  $$('[data-dt]', box).forEach(b => b.onclick = () => { detTab = b.dataset.dt; $$('[data-dt]', box).forEach(x => x.classList.toggle('on', x === b)); renderList(); });
  renderList();
}
function renderPickBar(r, d, foods) {
  const bar = $('#bkPick'); if (!bar) return;
  if (!picked.size) { bar.hidden = true; return; }
  bar.hidden = false;
  bar.innerHTML = `<div><b>已挑 ${picked.size} 家</b><small>${picked.size < 2 ? '再挑 1 家就能排' : '交給順遊排出最順的順序'}</small></div><button class="btn-primary" ${picked.size < 2 ? 'disabled' : ''}>${C.I.dna}排成順遊行程</button>`;
  $('button', bar).onclick = () => {
    const s = me.start;
    const origin = s ? { name: s.name, lat: s.lat, lon: s.lon, stay: 0 } : { name: r.n + '（起點）', lat: +d.flat[0][0].toFixed(6), lon: +d.flat[0][1].toFixed(6), stay: 0 };
    const places = [origin].concat([...picked].map(i => foods[i]).sort((a, b) => a.km - b.km).map(f => ({ name: f.n, lat: f.la, lon: f.lo, stay: 25 })));
    picked = new Set();
    C.createTrip({ name: `${r.n.slice(0, 18)}・吃貨行程`, emoji: '🚲', mode: 'bike', basis: 'road', goal: 'time', roundTrip: !!r.lp || !!s, start: '09:00', places });
    C.toast('已建立順遊行程，按「排出最順路線」開始演化');
  };
}

/* 天氣（Open-Meteo，免金鑰；失敗就不顯示） */
const WX = { 0: ['☀️', '晴'], 1: ['🌤️', '大致晴'], 2: ['⛅', '多雲'], 3: ['☁️', '陰'], 45: ['🌫️', '霧'], 48: ['🌫️', '霧'], 51: ['🌦️', '毛毛雨'], 53: ['🌦️', '毛毛雨'], 55: ['🌦️', '毛毛雨'], 61: ['🌧️', '小雨'], 63: ['🌧️', '雨'], 65: ['🌧️', '大雨'], 80: ['🌦️', '陣雨'], 81: ['🌧️', '陣雨'], 82: ['⛈️', '強陣雨'], 95: ['⛈️', '雷雨'], 96: ['⛈️', '雷雨'], 99: ['⛈️', '雷雨'] };
async function weather(r) {
  const box = $('#bkWx'); if (!box) return;
  const p = r.parts[0][Math.floor(r.parts[0].length / 2)];
  const key = 'wx:' + p[0].toFixed(2) + ',' + p[1].toFixed(2) + ':' + new Date().toISOString().slice(0, 13);
  try {
    let j = C.cacheGet(key);
    if (!j) {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000);
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p[0].toFixed(3)}&longitude=${p[1].toFixed(3)}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Asia%2FTaipei&forecast_days=3`, { signal: ctl.signal });
      if (!res.ok) throw 0; j = (await res.json()).daily; C.cachePut(key, j);
    }
    if (view.v !== 'route' || view.id !== r.id || !$('#bkWx')) return;
    const days = ['今天', '明天', '後天'];
    box.innerHTML = `<div class="bk-wx">${j.time.map((t, i) => { const w = WX[j.weather_code[i]] || ['🌡️', '']; return `<div title="${w[1]}"><span class="wd">${days[i]}<span class="we">${w[0]}</span></span><b>${Math.round(j.temperature_2m_min[i])}–${Math.round(j.temperature_2m_max[i])}°</b><small>${w[1]}</small><small>☔ ${j.precipitation_probability_max[i] ?? '—'}%・💨 ${Math.round(j.wind_speed_10m_max[i])}</small></div>`; }).join('')}</div><p class="bk-wxsrc">路線中段的三日預報・風速 km/h・Open-Meteo</p>`;
  } catch { box.innerHTML = ''; }
}

/* GPX */
function download(text, name) {
  const blob = new Blob([text], { type: 'application/gpx+xml' }); const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name.replace(/[\\/:*?"<>|]/g, '_'); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const xesc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function routeGpx(r, d) {
  const segs = d.full.map(part => '    <trkseg>\n' + part.map(p => `      <trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}"/>`).join('\n') + '\n    </trkseg>').join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="順遊 ShunYou" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${xesc(r.n)}</name><desc>${xesc(SRCN[r.s])}；© OpenStreetMap 貢獻者（ODbL）／政府資料開放授權</desc></metadata>\n  <trk><name>${xesc(r.n)}</name>\n${segs}\n  </trk>\n</gpx>\n`;
}
function rideGpx(rd) {
  const segs = rd.segs.map(seg => '    <trkseg>\n' + seg.map(p => `      <trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}">${p[3] != null ? `<ele>${p[3].toFixed(1)}</ele>` : ''}<time>${new Date(p[2]).toISOString()}</time></trkpt>`).join('\n') + '\n    </trkseg>').join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="順遊 ShunYou" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${xesc(rd.name)}</name><time>${new Date(rd.start).toISOString()}</time></metadata>\n  <trk><name>${xesc(rd.name)}</name><type>cycling</type>\n${segs}\n  </trk>\n</gpx>\n`;
}

/* ---------------- 騎乘紀錄 ---------------- */
let rec = null; // { state, segs:[[pt...]], start, elapsedMs, runStart, km, movingMs, maxSpd, gain, routeId, routeName, lastAlt }
let watchId = null, wake = null, tick = null, persistAt = 0;
function recNew(r) {
  return { id: 'ride' + Date.now().toString(36), state: 'rec', segs: [[]], start: Date.now(), elapsedMs: 0, runStart: Date.now(), km: 0, movingMs: 0, maxSpd: 0, gain: 0, lastAlt: null, routeId: r ? r.id : null, routeName: r ? r.n : null, lastFix: null, acc: null };
}
const recElapsed = () => rec ? rec.elapsedMs + (rec.state === 'rec' ? Date.now() - rec.runStart : 0) : 0;
function persistRec(force) { if (!rec) { localStorage.removeItem(LS_REC); return; } if (!force && Date.now() - persistAt < 8000) return; persistAt = Date.now(); try { localStorage.setItem(LS_REC, JSON.stringify(Object.assign({}, rec, { elapsedMs: recElapsed(), runStart: Date.now() }))); } catch {} }
async function startRec(r) {
  if (rec) { go('#bike/rec'); return; }
  if (!navigator.geolocation) { C.toast('這個瀏覽器不支援定位，無法記錄'); return; }
  rec = recNew(r);
  beginWatch();
  persistRec(true);
  go('#bike/rec');
}
function beginWatch() {
  if (watchId != null) navigator.geolocation.clearWatch(watchId);
  watchId = navigator.geolocation.watchPosition(onFix, onFixErr, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  requestWake();
  clearInterval(tick); tick = setInterval(() => { updateRecUI(); updatePill(); }, 1000);
}
async function requestWake() { try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch { wake = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && rec && rec.state === 'rec') requestWake(); });
function onFixErr(e) { if (!rec) return; rec.err = e.code === 1 ? '沒有定位權限，請到設定允許此網站使用位置' : '定位訊號不穩，持續嘗試中…'; updateRecUI(); }
function onFix(pos) {
  if (!rec) return;
  rec.err = null;
  const c = pos.coords; const t = pos.timestamp || Date.now();
  rec.acc = c.accuracy; rec.cur = [c.latitude, c.longitude];
  rec.spd = c.speed != null && c.speed >= 0 ? c.speed * 3.6 : null;
  if (rec.state !== 'rec') { updateRecUI(); return; }
  if (c.accuracy > 50 && rec.lastFix) { updateRecUI(); return; } // 精確度太差的點不記
  const p = [+c.latitude.toFixed(6), +c.longitude.toFixed(6), t, c.altitude != null ? +c.altitude.toFixed(1) : null];
  const seg = rec.segs[rec.segs.length - 1];
  const last = seg[seg.length - 1];
  if (last) {
    const dk = hav(last, p), dt = (t - last[2]) / 1000;
    if (dt <= 0) return;
    const v = dk * 1000 / dt; // m/s
    if (v > 25) { // 時速 90 以上視為跳點；但若連續兩點彼此一致，代表先前的位置才是錯的（例如剛開始定位不準），從新位置接著記
      const q = rec.pend;
      if (q && hav(q, p) * 1000 / Math.max(1, (t - q[2]) / 1000) <= 25) { rec.segs.push([q]); rec.pend = null; rec.cur = [p[0], p[1]]; const s2 = rec.segs[rec.segs.length - 1]; const dk2 = hav(q, p); rec.km += dk2; s2.push(p); rec.lastFix = t; updateRecUI(true); return; }
      rec.pend = p; return;
    }
    rec.pend = null;
    if (dk < 0.004 && dt < 15) { rec.spd = rec.spd ?? 0; updateRecUI(); return; } // 4 公尺內的抖動
    rec.km += dk;
    if (v > 0.8) rec.movingMs += Math.min(dt, 30) * 1000;
    rec.maxSpd = Math.max(rec.maxSpd, Math.min(v * 3.6, 80));
    if (rec.spd == null) rec.spd = v * 3.6;
    if (p[3] != null) { if (rec.lastAlt == null) rec.lastAlt = p[3]; else if (p[3] - rec.lastAlt > 3) { rec.gain += p[3] - rec.lastAlt; rec.lastAlt = p[3]; } else if (rec.lastAlt - p[3] > 3) rec.lastAlt = p[3]; }
  }
  seg.push(p); rec.lastFix = t;
  persistRec();
  updateRecUI(true);
}
function pauseRec() { if (!rec || rec.state !== 'rec') return; rec.elapsedMs = recElapsed(); rec.state = 'paused'; persistRec(true); updateRecUI(); C.toast('已暫停'); }
function resumeRec() { if (!rec || rec.state !== 'paused') return; rec.state = 'rec'; rec.runStart = Date.now(); rec.segs.push([]); persistRec(true); beginWatch(); updateRecUI(); }
async function stopRec() {
  if (!rec) return;
  const pts = rec.segs.reduce((a, s) => a + s.length, 0);
  if (rec.km < 0.05 || pts < 2) {
    if (!confirm('這次騎乘距離太短（不到 50 公尺），要捨棄嗎？\n按「取消」繼續記錄。')) return;
    endWatch(); rec = null; persistRec(true); C.toast('已捨棄'); go('#bike/rides'); return;
  }
  endWatch();
  const total = recElapsed();
  const segs = rec.segs.filter(s => s.length > 1);
  const d = new Date(rec.start);
  const name = rec.routeName ? rec.routeName : `${d.getMonth() + 1}/${d.getDate()} ${['凌晨', '凌晨', '凌晨', '凌晨', '清晨', '清晨', '早上', '早上', '早上', '早上', '上午', '中午', '中午', '下午', '下午', '下午', '下午', '傍晚', '傍晚', '晚上', '晚上', '晚上', '深夜', '深夜'][d.getHours()]}騎乘`;
  const ride = { id: rec.id, name, start: rec.start, end: Date.now(), totalMs: total, movingMs: Math.min(rec.movingMs || total, total), km: +rec.km.toFixed(3), maxSpd: +rec.maxSpd.toFixed(1), gain: Math.round(rec.gain), routeId: rec.routeId, segs };
  await RideDB.put(ride); ridesCache = null;
  rec = null; persistRec(true);
  history.replaceState(null, '', location.pathname + location.search + '#bike/rides');
  go('#bike/ride/' + ride.id);
  C.toast('已儲存這次騎乘');
}
function endWatch() { if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; clearInterval(tick); tick = null; try { wake && wake.release(); } catch {} wake = null; }

let recLine = null, recDot = null, follow = true;
function vRec(el) {
  if (!rec) {
    el.innerHTML = head('騎乘紀錄', '') + `<div class="bk-recidle"><div class="empty-art">${IC.bike}</div><p>準備好就按開始，會記錄你的路線、距離與時間。</p><button class="btn-primary block big" data-act="go">${IC.rec}開始騎乘</button></div>` + iosNote();
    $('[data-act=go]', el).onclick = () => startRec(null);
    return;
  }
  const r = rec.routeId ? byId[rec.routeId] : null;
  el.innerHTML = head(rec.state === 'paused' ? '已暫停' : '記錄中', r ? esc(r.n) : '自由騎乘') + `
    <div class="bk-dash ${rec.state}">
      <div class="big"><small>距離（公里）</small><b id="rdKm">0.00</b></div>
      <div><small>時間</small><b id="rdTime">0:00</b></div>
      <div><small>時速</small><b id="rdSpd">—</b></div>
      <div><small>平均時速</small><b id="rdAvg">—</b></div>
      <div><small>爬升</small><b id="rdGain">0 m</b></div>
    </div>
    <p class="bk-gps" id="rdGps"></p>
    <div class="bk-recbtns">
      ${rec.state === 'rec' ? `<button class="bk-rbtn pause" data-act="pause">${IC.pause}<span>暫停</span></button>` : `<button class="bk-rbtn resume" data-act="resume">${IC.play}<span>繼續</span></button>`}
      <button class="bk-rbtn stop" data-act="stop">${IC.stop}<span>結束並儲存</span></button>
    </div>
    <button class="btn-text" data-act="follow">${follow ? '地圖跟隨中・點此停止跟隨' : '地圖跟隨我的位置'}</button>
    ${iosNote()}`;
  $('[data-act=pause]', el) && ($('[data-act=pause]', el).onclick = () => { pauseRec(); render(); });
  $('[data-act=resume]', el) && ($('[data-act=resume]', el).onclick = () => { resumeRec(); render(); });
  $('[data-act=stop]', el).onclick = stopRec;
  $('[data-act=follow]', el).onclick = (e) => { follow = !follow; e.currentTarget.textContent = follow ? '地圖跟隨中・點此停止跟隨' : '地圖跟隨我的位置'; if (follow && rec.cur) viewCenter(rec.cur, Math.max(C.map.getZoom(), 16)); };
  // 地圖：若是照路線騎，淡淡畫出路線
  L_lines.clearLayers(); lineById = {};
  if (r) { loadDetail(r.id).then(d => { if (view.v === 'rec') { L_sel.clearLayers(); L.polyline(d.full, { color: SEL_COLOR, weight: 5, opacity: .45, interactive: false }).addTo(L_sel); } }).catch(() => {}); }
  L_ride.clearLayers(); L_start.clearLayers(); L_poi.clearLayers(); L_bubbles.clearLayers(); recLine = null; recDot = null;
  updateRecUI(true);
  if (window.innerWidth <= 760) C.setSnap('half');
}
function iosNote() {
  return `<div class="bk-note">${IC.info}<div><b>手機鎖定時會中斷</b><span>網頁在 iPhone 鎖定螢幕、或切到其他 App 時無法繼續定位。記錄時會讓螢幕保持開啟${'wakeLock' in navigator ? '' : '（此瀏覽器不支援，請手動調長自動鎖定時間）'}；中斷後回到這頁會接著記錄，中間那段以直線相連。長途建議同時用手錶或碼表。</span></div></div>`;
}
function updateRecUI(moved) {
  if (!rec) return;
  const ms = recElapsed();
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('rdKm', rec.km.toFixed(2));
  set('rdTime', hhmmss(ms));
  const mv = Math.max(rec.movingMs, 1);
  set('rdAvg', rec.km > 0.05 ? (rec.km / (mv / 3600000)).toFixed(1) : '—');
  set('rdSpd', rec.state === 'rec' && rec.spd != null ? rec.spd.toFixed(1) : '—');
  set('rdGain', Math.round(rec.gain) + ' m');
  set('rdGps', rec.err ? rec.err : rec.acc == null ? '等待 GPS 訊號…' : `GPS 精確度約 ${Math.round(rec.acc)} 公尺${rec.state === 'paused' ? '・暫停中不記錄' : ''}`);
  if (moved && active) {
    const ll = rec.segs.filter(s => s.length).map(s => s.map(p => [p[0], p[1]]));
    if (!recLine) { L.polyline([], { color: '#fff', weight: 9, opacity: .9, interactive: false }).addTo(L_ride); recLine = L.polyline([], { color: REC_COLOR, weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(L_ride); }
    L_ride.eachLayer(l => { if (l instanceof L.Polyline) l.setLatLngs(ll); });
    if (rec.cur) {
      if (!recDot) recDot = L.marker(rec.cur, { icon: L.divIcon({ className: '', html: '<div class="bk-me"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }), interactive: false, zIndexOffset: 1000 }).addTo(L_ride);
      recDot.setLatLng(rec.cur);
      if (follow && view.v === 'rec') viewCenter(rec.cur, Math.max(C.map.getZoom(), 16));
    }
  }
}
function updatePill() {
  const pill = $('#recPill'); if (!pill) return;
  if (!rec || (active && view.v === 'rec')) { pill.hidden = true; return; }
  pill.hidden = false;
  pill.className = 'rec-pill ' + rec.state;
  pill.innerHTML = `<i></i>${rec.state === 'paused' ? '已暫停' : '記錄中'}・<b>${rec.km.toFixed(2)}</b> 公里・${hhmmss(recElapsed())}`;
  pill.onclick = () => { if (!active) { location.hash = '#bike/rec'; } else go('#bike/rec'); };
}

/* 紀錄列表：總計、月曆、清單 */
async function vRides(el) {
  const all = await rides();
  const now = new Date();
  const ym = view.m && /^\d{4}-\d{1,2}$/.test(view.m) ? view.m.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const [Y, M] = ym;
  const weekStart = new Date(now); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const sum = (arr) => ({ n: arr.length, km: arr.reduce((a, r) => a + r.km, 0), ms: arr.reduce((a, r) => a + r.movingMs, 0), gain: arr.reduce((a, r) => a + (r.gain || 0), 0) });
  const wk = sum(all.filter(r => r.start >= +weekStart));
  const mo = sum(all.filter(r => { const d = new Date(r.start); return d.getFullYear() === Y && d.getMonth() + 1 === M; }));
  const tot = sum(all);
  const first = new Date(Y, M - 1, 1); const days = new Date(Y, M, 0).getDate(); const lead = (first.getDay() + 6) % 7;
  const perDay = {}; all.forEach(r => { const d = new Date(r.start); if (d.getFullYear() === Y && d.getMonth() + 1 === M) perDay[d.getDate()] = (perDay[d.getDate()] || 0) + r.km; });
  const maxDay = Math.max(1, ...Object.values(perDay));
  const prevM = M === 1 ? `${Y - 1}-12` : `${Y}-${M - 1}`, nextM = M === 12 ? `${Y + 1}-1` : `${Y}-${M + 1}`;
  const isNow = Y === now.getFullYear() && M === now.getMonth() + 1;
  const monthRides = all.filter(r => { const d = new Date(r.start); return d.getFullYear() === Y && d.getMonth() + 1 === M; });
  el.innerHTML = head('騎乘紀錄', all.length ? `累計 ${km1(tot.km)} 公里・${tot.n} 次` : '還沒有紀錄') + tabs('rides') + `
    <button class="btn-primary block big bk-recgo" data-act="record">${rec ? IC.bike + '回到記錄中的騎乘' : IC.rec + '開始騎乘'}</button>
    <div class="bk-totals">
      <div><small>本週</small><b>${km1(wk.km)}<i>公里</i></b><span>${wk.n} 次・${fmtMin(wk.ms / 60000)}</span></div>
      <div><small>${M} 月</small><b>${km1(mo.km)}<i>公里</i></b><span>${mo.n} 次・爬升 ${Math.round(mo.gain)} m</span></div>
      <div><small>累計</small><b>${km1(tot.km)}<i>公里</i></b><span>${tot.n} 次・${fmtMin(tot.ms / 60000)}</span></div>
    </div>
    <div class="card bk-cal">
      <div class="bk-cal-h"><button class="icon-btn" data-m="${prevM}" aria-label="上個月">${C.I.back}</button><b>${Y} 年 ${M} 月</b><button class="icon-btn flip" data-m="${nextM}" aria-label="下個月" ${isNow ? 'disabled' : ''}>${C.I.back}</button></div>
      <div class="bk-cal-g">${['一', '二', '三', '四', '五', '六', '日'].map(w => `<span class="wd">${w}</span>`).join('')}${'<span></span>'.repeat(lead)}${Array.from({ length: days }, (_, i) => { const k = perDay[i + 1]; const today = isNow && i + 1 === now.getDate(); return `<span class="dy ${k ? 'has' : ''} ${today ? 'today' : ''}" ${k ? `style="--a:${(0.25 + 0.75 * k / maxDay).toFixed(2)}" title="${km1(k)} 公里"` : ''}>${i + 1}${k ? `<i>${km1(k)}</i>` : ''}</span>`; }).join('')}</div>
    </div>
    <h3 class="sec-title">${M} 月的騎乘 <small>${monthRides.length} 次</small></h3>
    <div class="bk-list">${monthRides.length ? monthRides.map(rideCard).join('') : `<div class="empty-mine">${all.length ? '這個月還沒有騎乘。' : '按「開始騎乘」，騎完就會出現在這裡，也會記進月曆。'}</div>`}</div>
    ${all.length && !monthRides.length ? '' : ''}
    <p class="fine">紀錄只存在這台裝置的瀏覽器（IndexedDB）。換手機或清除瀏覽資料前，請先在每筆紀錄下載 GPX 備份。</p>`;
  $('[data-act=record]', el).onclick = () => rec ? go('#bike/rec') : startRec(null);
  $$('[data-m]', el).forEach(b => b.onclick = () => { const h = '#bike/rides/' + b.dataset.m; history.replaceState(null, '', location.pathname + location.search + h); route(h); });
  $$('[data-ride]', el).forEach(b => b.onclick = () => go('#bike/ride/' + b.dataset.ride));
  // 地圖：本月所有軌跡
  L_lines.clearLayers(); lineById = {}; L_ride.clearLayers(); L_start.clearLayers();
  const lls = [];
  monthRides.forEach(r => r.segs.forEach(s => { const ll = s.map(p => [p[0], p[1]]); lls.push(...ll); L.polyline(ll, { color: REC_COLOR, weight: 3.5, opacity: .8 }).on('click', () => go('#bike/ride/' + r.id)).addTo(L_ride); }));
  if (lls.length) C.map.flyToBounds(L.latLngBounds(lls), Object.assign(C.fitOpts(), { maxZoom: 15 }));
  else if (view.fit !== false) { drawLines(IDX.routes.filter(r => !(r.t & T.SHORT))); fitBB(TAIWAN); }
}
function rideThumb(rd) {
  const pts = rd.segs.flat(); if (pts.length < 2) return '';
  let a = 90, b = 180, c = -90, d = -180; pts.forEach(p => { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); });
  const S = 54, h = Math.max(c - a, 1e-4), w = Math.max((d - b) * .91, 1e-4), s = (S - 10) / Math.max(h, w), ox = (S - w * s) / 2, oy = (S - h * s) / 2;
  const path = rd.segs.map(seg => { const st = Math.max(1, Math.ceil(seg.length / 80)); return 'M' + seg.filter((_, i) => i % st === 0 || i === seg.length - 1).map(p => ((p[1] - b) * .91 * s + ox).toFixed(1) + ' ' + ((c - p[0]) * s + oy).toFixed(1)).join('L'); }).join('');
  return `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><path d="${path}" fill="none" stroke="${REC_COLOR}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function rideCard(rd) {
  const d = new Date(rd.start);
  const avg = rd.movingMs > 0 ? rd.km / (rd.movingMs / 3600000) : 0;
  return `<button class="bk-card" data-ride="${rd.id}">
    <div class="bk-thumb ride">${rideThumb(rd)}</div>
    <div class="bk-meta"><b>${esc(rd.name)}</b>
      <div class="bk-nums"><span><em>${km1(rd.km)}</em> 公里</span><span><em>${hhmmss(rd.movingMs)}</em></span><span><em>${avg.toFixed(1)}</em> 均速</span></div>
      <div class="bk-tags"><span class="bk-cty">${d.getMonth() + 1}月${d.getDate()}日（${'日一二三四五六'[d.getDay()]}）${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span></div>
    </div>
  </button>`;
}
async function vRide(el) {
  const all = await rides();
  const rd = all.find(x => x.id === view.id);
  if (!rd) { el.innerHTML = head('找不到紀錄', '') + '<div class="empty-mine">這筆紀錄可能已刪除。</div>'; return; }
  const d = new Date(rd.start), e = new Date(rd.end);
  const avg = rd.movingMs > 0 ? rd.km / (rd.movingMs / 3600000) : 0;
  const r = rd.routeId ? byId[rd.routeId] : null;
  el.innerHTML = head(esc(rd.name), `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}–${String(e.getHours()).padStart(2, '0')}:${String(e.getMinutes()).padStart(2, '0')}`) + `
    <div class="bk-stats">
      <div><small>距離</small><b>${km1(rd.km)}<i>公里</i></b></div>
      <div><small>騎乘時間</small><b class="sm">${hhmmss(rd.movingMs)}</b></div>
      <div><small>平均時速</small><b>${avg.toFixed(1)}<i>km/h</i></b></div>
      <div><small>最高時速</small><b>${rd.maxSpd ? rd.maxSpd.toFixed(1) : '—'}<i>km/h</i></b></div>
    </div>
    <div class="bk-stats two">
      <div><small>總經過時間</small><b class="sm">${hhmmss(rd.totalMs)}</b></div>
      <div><small>爬升</small><b>${rd.gain || 0}<i>公尺</i></b></div>
    </div>
    ${r ? `<button class="bk-startbar" data-route="${esc(r.id)}"><span class="ic">${IC.bike}</span><span><small>照著騎的路線</small><b>${esc(r.n)}</b></span><span class="bk-change">${me.rode.includes(r.id) ? '已標記騎過' : '標記騎過'}</span></button>` : ''}
    <div class="bk-act-grid">
      <button class="btn-soft" data-act="gpx">${C.I.download}下載 GPX</button>
      <button class="btn-soft" data-act="rename">${C.I.copy}改名</button>
    </div>
    <button class="btn-text danger" data-act="del">刪除這筆紀錄</button>`;
  $('[data-act=gpx]', el).onclick = () => { download(rideGpx(rd), rd.name + '.gpx'); C.toast('GPX 已下載，可上傳到 Strava 或 Garmin Connect'); };
  $('[data-act=rename]', el).onclick = async () => { const n = prompt('紀錄名稱', rd.name); if (!n || !n.trim()) return; rd.name = n.trim().slice(0, 40); await RideDB.put(rd); ridesCache = null; render(); };
  $('[data-act=del]', el).onclick = async () => { if (!confirm('確定刪除這筆騎乘紀錄？刪除後無法復原。')) return; await RideDB.del(rd.id); ridesCache = null; history.replaceState(null, '', location.pathname + location.search + '#bike/rides'); route('#bike/rides'); C.toast('已刪除'); };
  const rb = $('[data-route]', el); if (rb) rb.onclick = (ev) => { if (ev.target.closest('.bk-change') && !me.rode.includes(r.id)) { me.rode.unshift(r.id); save(); ev.target.textContent = '已標記騎過'; C.toast('已標記為騎過'); return; } go('#bike/route/' + encodeURIComponent(r.id)); };
  L_lines.clearLayers(); lineById = {}; L_ride.clearLayers(); L_start.clearLayers();
  const lls = [];
  rd.segs.forEach(s => { const ll = s.map(p => [p[0], p[1]]); lls.push(...ll); L.polyline(ll, { color: '#fff', weight: 9, opacity: .9, interactive: false }).addTo(L_ride); L.polyline(ll, { color: REC_COLOR, weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(L_ride); });
  if (lls.length) {
    const pin = (ll, t, cls) => L.marker(ll, { icon: L.divIcon({ className: '', html: `<div class="bk-se ${cls}">${t}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] }), interactive: false }).addTo(L_ride);
    pin(lls[0], '起', 'st'); pin(lls[lls.length - 1], '終', 'en');
    C.map.flyToBounds(L.latLngBounds(lls), Object.assign(C.fitOpts(), { maxZoom: 16 }));
  }
}

/* ---------------- 首頁入口卡 ---------------- */
function renderEntry(box) {
  if (!box) return;
  const n = IDX ? IDX.routes.length : 2123;
  box.innerHTML = `<button class="bk-entrycard" id="bkEntryBtn">
    <div class="bk-ec-art" aria-hidden="true">
      <svg viewBox="0 0 120 80"><path d="M6 62 C 26 30, 44 70, 62 40 S 98 18, 114 30" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round"/><path d="M6 62 C 26 30, 44 70, 62 40 S 98 18, 114 30" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 7" stroke-linecap="round"/><circle cx="6" cy="62" r="4.5" fill="#fff"/><circle cx="114" cy="30" r="4.5" fill="#ffd2bf" stroke="#fff" stroke-width="2"/></svg>
      <span class="bk-ec-bike">${IC.bike}</span>
    </div>
    <div class="bk-ec-txt">
      <b>單車路線</b>
      <span>全台 ${n.toLocaleString('zh-TW')} 條自行車道・依地區找・從車站出發・記錄騎乘</span>
    </div>
    <span class="bk-ec-go">${IC.chev}</span>
  </button>${rec ? `<button class="bk-entryrec" id="bkEntryRec"><i></i>騎乘記錄中・回到記錄畫面</button>` : ''}`;
  $('#bkEntryBtn', box).onclick = () => { depth = 0; location.hash = '#bike'; };
  const er = $('#bkEntryRec', box); if (er) er.onclick = () => { location.hash = '#bike/rec'; };
}

/* ---------------- 初始化 ---------------- */
function init() {
  C = window.__core; esc = C.esc;
  renderer = L.canvas({ padding: 0.3, tolerance: 7 });
  L_lines = L.layerGroup(); L_bubbles = L.layerGroup(); L_sel = L.layerGroup(); L_poi = L.layerGroup(); L_start = L.layerGroup(); L_ride = L.layerGroup();
  C.map.on('zoomend', () => { if (active) restyleLines(); });
  C.map.on('moveend', () => { if (active) updateBubbles(); });
  C.map.on('click', async (e) => {
    if (!active) return;
    $$('.menu').forEach(m => m.remove());
    if (!pickMap) return;
    pickMap = false; document.body.classList.remove('bk-picking');
    const { lat, lng } = e.latlng;
    let name = '地圖上的位置', sub = '';
    try {
      const key = 'rv2:' + lat.toFixed(4) + ',' + lng.toFixed(4);
      let r = C.cacheGet(key);
      if (!r) {
        r = await C.politeFetch('nominatim', `${C.NOMINATIM}/reverse?format=jsonv2&lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}&zoom=17&accept-language=zh-TW`);
        const a = r.address || {};
        r = { name: r.name || (a.road || '') || a.neighbourhood || a.suburb || a.village || a.town || '', display_name: r.display_name || '' };
        C.cachePut(key, r);
      }
      if (r && r.name) { name = r.name; sub = C.shortAddr(r.display_name); }
    } catch {}
    if (window.innerWidth <= 760) C.setSnap('half');
    setStart({ name, sub, lat: +lat.toFixed(5), lon: +lng.toFixed(5), kind: 'map' });
  });
  window.addEventListener('hashchange', () => { if (active && !/^#bike/.test(location.hash) && !/^#t=/.test(location.hash)) { depth = 0; C.showHome(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.bk-menu') && !e.target.closest('.bk-dd')) $$('.bk-menu').forEach(m => m.remove()); });
  // 上次沒結束的騎乘：接著記錄
  try {
    const saved = JSON.parse(localStorage.getItem(LS_REC) || 'null');
    if (saved && saved.segs) {
      rec = saved; rec.lastFix = null;
      if (rec.state === 'rec') { rec.runStart = Date.now(); rec.segs.push([]); beginWatch(); setTimeout(() => C.toast('上次的騎乘還在記錄中，已接著記錄'), 800); }
    }
  } catch { rec = null; }
  // 先讓地圖與首頁載完，再於背景預載路線索引（約 120 KB），點進單車時就不用等
  setTimeout(() => loadIndex().then(() => { const box = $('#bikeEntry'); if (box && !$('#viewHome').hidden) renderEntry(box); }).catch(() => {}), 1500);
  window.__bike = { route, leave, renderEntry, active: () => active, fit: () => { if (view.v === 'route' && byId[view.id]) fitBB(byId[view.id].bb, 15); else if (curLineSet.length) fitBB(bbOf(curLineSet.slice(0, 300))); else fitBB(TAIWAN); }, _state: () => ({ view, rec, me, F }) };
  updatePill();
}
document.addEventListener('shunyou-core', init, { once: true });
})();
