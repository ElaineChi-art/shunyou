"""把「騎食」建置好的全台自行車道資料，轉成順遊單車模組用的精簡靜態檔。
用法：python3 tools/build_bike.py ~/Projects/qishi/data
輸出：data/bike/index.json（全部路線索引＋簡化幾何）、data/bike/stations.json（車站）、data/bike/r/<id>.json（單一路線詳情，進入時才載入）
資料來源：交通部觀光署自行車道、TDX 運輸資料流通服務、OpenStreetMap（ODbL）；車站取自 OpenStreetMap。"""
import json, math, os, re, sys, gzip, shutil

SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else '~/Projects/qishi/data')
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'data', 'bike')

COUNTIES = ['臺北市', '新北市', '基隆市', '桃園市', '新竹市', '新竹縣', '苗栗縣', '臺中市', '彰化縣', '南投縣', '雲林縣',
            '嘉義市', '嘉義縣', '臺南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '臺東縣', '澎湖縣', '金門縣', '連江縣']

def decode(s, prec=5):
    f = 10 ** prec; i = lat = lon = 0; out = []
    while i < len(s):
        for k in (0, 1):
            r = sh = 0
            while True:
                b = ord(s[i]) - 63; i += 1; r |= (b & 31) << sh; sh += 5
                if b < 32: break
            d = ~(r >> 1) if r & 1 else r >> 1
            if k == 0: lat += d
            else: lon += d
        out.append((lat / f, lon / f))
    return out

def encode(pts, prec=5):
    f = 10 ** prec; out = []; pl = pn = 0
    for la, lo in pts:
        a, b = round(la * f), round(lo * f)
        for d in (a - pl, b - pn):
            d = ~(d << 1) if d < 0 else d << 1
            while d >= 0x20: out.append(chr((0x20 | (d & 0x1f)) + 63)); d >>= 5
            out.append(chr(d + 63))
        pl, pn = a, b
    return ''.join(out)

def hav(a, b):
    p = math.pi / 180
    h = math.sin((b[0] - a[0]) * p / 2) ** 2 + math.cos(a[0] * p) * math.cos(b[0] * p) * math.sin((b[1] - a[1]) * p / 2) ** 2
    return 2 * 6371.0088 * math.asin(math.sqrt(h))

def norm_station(n):
    n = n.replace('台', '臺')
    n = re.sub(r'(火車站|車站|站)$', '', n)
    return n

# ---------- 車站：同名、600 公尺內的不同系統合併成一站 ----------
def kind(x):
    net = x['net'] + x['op']
    if '高鐵' in net or 'High Speed' in net: return 'hsr'
    if x['st'] in ('subway', 'light_rail') or '捷運' in net: return 'mrt'
    if '臺鐵' in net or '臺灣鐵路' in net or 'TRA' in net or (x['st'] == 'train' and not net): return 'tra'
    return None  # 森林鐵路、糖鐵、台車等觀光鐵道不列入接駁站
raw = json.load(open(os.path.join(HERE, 'stations_osm.json')))
groups = []
for x in raw:
    k = kind(x)
    if not k: continue
    key = norm_station(x['n'])
    g = next((g for g in groups if g['key'] == key and hav((g['la'], g['lo']), (x['la'], x['lo'])) < 0.8), None)
    netname = {'tra': '臺鐵', 'hsr': '高鐵', 'mrt': x['net'] or '捷運'}[k]
    if k == 'mrt' and ('機場' in x['net'] or x['net'] == '桃園捷運'): netname = '機場捷運'
    if netname == 'Skytrain': netname = '捷運'
    if g:
        if netname not in g['net']: g['net'].append(netname)
        if k == 'tra': g['la'], g['lo'] = x['la'], x['lo']  # 以臺鐵站位置為主
        g['k'].add(k)
    else:
        groups.append(dict(key=key, n=key, la=x['la'], lo=x['lo'], net=[netname], k={k}))
stations = []
for g in groups:
    nm = g['n']
    if 'tra' in g['k'] or 'hsr' in g['k']: nm += '車站' if not nm.endswith('車站') else ''
    pri = lambda n: (0 if n == '臺鐵' else 1 if n == '高鐵' else 2, n)
    stations.append([nm, round(g['la'], 5), round(g['lo'], 5), '・'.join(sorted(g['net'], key=pri)), ''.join(sorted(g['k']))])
stations.sort(key=lambda s: (0 if 'tra' in s[4] or 'hsr' in s[4] else 1, s[0]))

# 粗略的格網，加速「路線附近的車站」查詢
grid = {}
for i, s in enumerate(stations):
    grid.setdefault((int(s[1] * 20), int(s[2] * 20)), []).append(i)
def near_stations(pts, maxkm):
    cand = set()
    for la, lo in pts:
        gx, gy = int(la * 20), int(lo * 20)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                cand.update(grid.get((gx + dx, gy + dy), []))
    res = []
    for i in cand:
        s = stations[i]; best = (1e9, 0)
        for j, p in enumerate(pts):
            d = hav((s[1], s[2]), p)
            if d < best[0]: best = (d, j)
        if best[0] <= maxkm: res.append((best[0], best[1], i))
    return res

# ---------- 路線 ----------
meta = json.load(open(os.path.join(SRC, 'routes.json')))
ov = {k: v for k, v in json.load(open(os.path.join(SRC, 'overview.json')))}
SRCK = {0: 'tour', 1: 'osm', 2: 'tdx'}
RIVER = re.compile(r'河濱|河岸|左岸|右岸|溪|河|堤|圳|埤|水岸')
SCENIC = re.compile(r'海|灣|湖|潭|山|谷|港|森林|綠廊|隧道|鐵道|稻|夕|燈塔|縱谷|觀光|國家|風景|花海|濕地|溼地')
ISLAND = re.compile(r'環島|環1|環\(支\)島|環支')

os.makedirs(os.path.join(OUT, 'r'), exist_ok=True)
for f in os.listdir(os.path.join(OUT, 'r')): os.remove(os.path.join(OUT, 'r', f))

out_routes = []; per_size = []
for r in meta['routes']:
    r['g'] = r['g'] or 0; r['mg'] = r['mg'] or 0
    det = json.load(open(os.path.join(SRC, 'r', r['id'] + '.json')))
    full = [p for g in det['geo'] for p in decode(g)]
    if len(full) < 2: continue
    simp_parts = ov.get(r['id']) or det['geo']
    simp = [decode(g) for g in simp_parts]
    # 依沿線公里數取樣點，用來找附近車站
    sample = full[::max(1, len(full) // 400)] + [full[-1]]
    # 沿線累積公里（用完整幾何）
    cum = [0.0]
    for a, b in zip(full, full[1:]): cum.append(cum[-1] + hav(a, b))
    scale = (r['L'] / cum[-1]) if cum[-1] > 0 else 1
    ns = near_stations(sample, 2.0)
    st_list = []
    for d, j, i in sorted(ns)[:12]:
        p = sample[j]; k = full.index(p) if p in full else 0
        s = stations[i]
        st_list.append([i, round(cum[k] * scale, 2), int(d * 1000)])
    st_list.sort(key=lambda x: x[1])
    kinds = ''.join(stations[i][4] for i, _, _ in st_list)
    tags = 0
    name = r['n'] + ' ' + (r.get('ref') or '')
    if ISLAND.search(name): tags |= 1
    if RIVER.search(r['n']): tags |= 2
    climb_rate = r['g'] / max(r['L'], 0.5)
    if r['d'] == 0 and r['mg'] <= 3 and climb_rate < 6 and r['L'] <= 40: tags |= 4
    if r['s'] == 0 or SCENIC.search(r['n']) or r['s'] == 1 and ISLAND.search(name): tags |= 8
    if 'tra' in kinds or 'hsr' in kinds: tags |= 16
    if 'mrt' in kinds: tags |= 32
    if r['s'] == 0: tags |= 64
    short = r['s'] == 2 and r['L'] < 3
    if short: tags |= 128
    # 推薦分數：官方精選、環島路網、長度、沿線美食與補給、可搭車
    score = (40 if r['s'] == 0 else 22 if r['s'] == 1 else 0) + min(25, 9 * math.log1p(r['L'])) + min(15, 3 * math.log1p(r['f'])) \
        + (6 if tags & 16 else 0) + (3 if tags & 32 else 0) + (4 if tags & 2 else 0) - (30 if short else 0) - (4 if r['d'] == 2 and r['L'] < 20 else 0)
    out_routes.append(dict(i=r['id'], n=r['n'], s=r['s'], c=[COUNTIES.index(c) for c in r['c'] if c in COUNTIES], L=r['L'], g=r['g'], mg=r['mg'],
                           d=r['d'] if r['d'] is not None else 0, f=r['f'], t=tags, lp=r['lp'], q=round(score),
                           a=[round(full[0][0], 4), round(full[0][1], 4)], z=[round(full[-1][0], 4), round(full[-1][1], 4)], b=[round(v, 3) for v in r['b']],
                           p=[encode(s, 4) for s in simp], st=[stations[i][0] for i, _, _ in st_list[:2]], ref=r.get('ref', '')))
    # ---- 單一路線詳情 ----
    food = sorted(det['food'], key=lambda x: (x[4], x[5]))
    if len(food) > 320:  # 太多時保留距離路線較近的，再依公里排序
        food = sorted(sorted(det['food'], key=lambda x: x[5])[:320], key=lambda x: (x[4], x[5]))
    for x in food:
        ex = x[6] if len(x) > 6 else {}
        x[6:] = [{k: (v[:240] if isinstance(v, str) else v) for k, v in ex.items() if k in ('oh', 'cu', 'osm', 'tel', 'addr', 'desc', 'sti', 'web', 'st', 'off')}] if ex else []
    sup = sorted(det['sup'], key=lambda x: x[4])
    if len(sup) > 360: sup = sorted(sorted(det['sup'], key=lambda x: x[5])[:360], key=lambda x: x[4])
    sup = [x for x in sup if x[3] not in ('train', 'hsr')]  # 車站改用下方車站清單（含捷運）
    d = dict(i=r['id'], desc=det.get('desc', '')[:600], url=det.get('url', ''), loss=det.get('loss', 0), emin=det.get('emin'), emax=det.get('emax'),
             prof=det['prof'], geo=det['geo'], food=food, sup=sup,
             st=[[stations[i][0], stations[i][1], stations[i][2], stations[i][3], km, off] for i, km, off in st_list])
    s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(OUT, 'r', r['id'] + '.json'), 'w').write(s)
    per_size.append(len(s.encode()))

out_routes.sort(key=lambda x: -x['q'])
FIELDS = ['i', 'n', 's', 'c', 'L', 'g', 'mg', 'd', 'f', 't', 'lp', 'q', 'p', 'st', 'ref']
# 欄式儲存（同一欄的值放在一起，gzip 壓縮率較好）；起終點與範圍由幾何在手機端計算
index = dict(v=meta.get('v'), counties=COUNTIES, n=len(out_routes), cols={k: [x[k] for x in out_routes] for k in FIELDS})
s = json.dumps(index, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(OUT, 'index.json'), 'w').write(s)
st = json.dumps(stations, ensure_ascii=False, separators=(',', ':'))
open(os.path.join(OUT, 'stations.json'), 'w').write(st)
gz = lambda b: len(gzip.compress(b.encode()))
print('routes', len(out_routes), 'index', len(s.encode()), 'gz', gz(s), '| stations', len(stations), len(st.encode()))
per_size.sort(); print('detail files', len(per_size), 'total', sum(per_size), 'median', per_size[len(per_size) // 2], 'max', per_size[-1])
