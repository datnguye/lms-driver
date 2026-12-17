/** Ported from src/web/features/game/business/road-test.js (keep in step; generated, do not edit by hand): GAME_ROAD, THEORY_TEXT, THEORY_CAUSE, causeOf. */
const ROAD = (() => {
const THEORY_TEXT = 'Trả lời sai câu biển báo (luật trò chơi)';
const CAUSES = {
  'start.signal': 'Xuất phát không xi nhan trái', 'start.handbrake': 'Xuất phát chưa nhả phanh tay', 'overtake.signal': 'Vượt xe không xi nhan trái', 'turnLeft.signal': 'Rẽ trái không xi nhan',
  'turnRight.signal': 'Rẽ phải không xi nhan', 'gearUp.change': 'Không tăng số kịp', 'gearDown.change': 'Không giảm số kịp', 'pedestrian.yield': 'Không dừng cho người đi bộ',
  'minorRoad.yield': 'Không nhường xe trên đường chính', 'hazard.ignored': 'Không dừng xe khi có nguy hiểm',
  belt: 'Chưa thắt dây an toàn', signal: 'Dừng xe không xi nhan phải', handbrake: 'Dừng xe không kéo phanh tay', gears: 'Không lên số kịp', late: 'Xuất phát quá chậm',
  signalOff: 'Quên tắt xi nhan trái', warn: 'Vượt xe không còi hay nháy pha', twoLanes: 'Chuyển hai làn một lúc', slow: 'Không giảm tốc', lane: 'Không vào làn rẽ',
  neutral: 'Dừng xe không về số N hay P', triangle: 'Không đặt biển cảnh báo', edge: 'Dừng xe không sát lề phải', gearDown: 'Không giảm số trước khi dừng', pastLine: 'Dừng quá vạch dừng',
  red: 'Vượt đèn đỏ', accident: 'Ở làn trái khi gặp xe ngược chiều', laneSignal: 'Đổi làn không xi nhan', lowGear: 'Số cao mà chạy chậm', gearSpeed: 'Số không hợp tốc độ', ignored: 'Không làm theo lệnh',
};
const THEORY_CAUSE = 'Trả lời sai câu Đúng/Sai';
const causeOf = (where, check) => CAUSES[`${where}.${check}`] ?? CAUSES[check];
const BREACH = 'Vi phạm quy tắc giao thông (luật trò chơi)';
/** Hạng A1, A and B1 have no road test: the game's own traffic situations, faults and pass mark, all game rules. */
const GAME_ROAD = {
  source: 'Luật trò chơi: hạng này không thi đường trường', start: 100, passMark: 80, commands: [],
  situations: [
    { id: 'light', name: 'Đèn tín hiệu', do: 'Đèn đỏ: dừng trước vạch dừng, đèn xanh mới đi', window: null },
    { id: 'pedestrian', name: 'Người đi bộ qua đường', do: 'Dừng trước vạch, chờ người đi bộ qua hết', window: null },
    { id: 'oncoming', name: 'Xe đi ngược chiều', do: 'Đi về bên phải, không ở làn trái khi gặp xe', window: null },
  ],
  faults: [
    { id: 'red', in: 'light', check: 'red', text: BREACH, points: 10 },
    { id: 'yield', in: 'pedestrian', check: 'yield', text: BREACH, points: 10 },
    { id: 'lane-signal', in: 'any', check: 'laneSignal', text: BREACH, points: 10 },
    { id: 'accident', in: 'any', check: 'accident', text: 'Va chạm với xe ngược chiều (luật trò chơi)', points: 'stop' },
  ],
};
return { GAME_ROAD, THEORY_TEXT, THEORY_CAUSE, causeOf };
})();
/** Ported from src/web/features/garage/business/game-unlocks.js (keep in step; generated, do not edit by hand): KINDS, UNLOCKS, MODELS, itemOf, catalogue, DEFAULTS, cleanStats, gameStats, remaining, nextLocked, unlocked, newlyUnlocked, selection, pick, ruleText. */
const GARA = (() => {
const isTable = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const readMaps = (maps) => (isTable(maps) ? maps : {});
/** Gara as pure functions: the bikes, outfits and trails the goat can use, what opens each one, and the learner's choice kept valid. */

const KINDS = ['bike', 'outfit', 'trail'];

/** Every item; `rule` is null for the one each kind starts with, else `{ stat, at }`: open once the stat reaches `at`. */
const UNLOCKS = [
  { id: 'xe-so', kind: 'bike', name: 'Xe số', rule: null },
  { id: 'xe-ga', kind: 'bike', name: 'Xe ga', rule: { stat: 'totalRight', at: 50 } },
  { id: 'xe-dien', kind: 'bike', name: 'Xe điện', rule: { stat: 'dailyStreak', at: 3 } },
  { id: 'xe-co', kind: 'bike', name: 'Xe máy cổ', rule: { stat: 'mapsCleared', at: 2 } },
  { id: 'xe-cao', kind: 'bike', name: 'Xe địa hình', rule: { stat: 'totalRight', at: 300 } },
  { id: 'mo-to', kind: 'bike', name: 'Mô tô phân khối lớn', rule: { stat: 'bestScore', at: 20000 } },
  { id: 'mu-do', kind: 'outfit', name: 'Mũ bảo hiểm đỏ', rule: null },
  { id: 'mu-vang', kind: 'outfit', name: 'Mũ bảo hiểm vàng', rule: { stat: 'totalRight', at: 20 } },
  { id: 'mu-xanh', kind: 'outfit', name: 'Mũ bảo hiểm xanh', rule: { stat: 'bestScore', at: 10000 } },
  { id: 'ao-mua', kind: 'outfit', name: 'Áo mưa', rule: { stat: 'dailyStreak', at: 2 } },
  { id: 'kinh-ram', kind: 'outfit', name: 'Kính râm', rule: { stat: 'mapsCleared', at: 1 } },
  { id: 'khan', kind: 'outfit', name: 'Khăn quàng', rule: { stat: 'totalRight', at: 150 } },
  { id: 'mu-ca-ham', kind: 'outfit', name: 'Mũ cả hàm', rule: { stat: 'bestScore', at: 30000 } },
  { id: 'khong', kind: 'trail', name: 'Không vệt', rule: null },
  { id: 'vet-khoi', kind: 'trail', name: 'Vệt khói', rule: { stat: 'totalRight', at: 100 } },
  { id: 'vet-sao', kind: 'trail', name: 'Vệt sao', rule: { stat: 'dailyStreak', at: 7 } },
  { id: 'cau-vong', kind: 'trail', name: 'Vệt cầu vồng', rule: { stat: 'mapsCleared', at: 5 } },
];

const MODEL_NAMES = {
  car: [['sedan', 'Sedan'], ['hatchback', 'Hatchback'], ['suv', 'SUV'], ['xe-7-cho', 'Xe 7 chỗ'], ['ban-tai', 'Bán tải'], ['the-thao', 'Xe thể thao']],
  truck: [['tai-nho', 'Xe tải nhỏ'], ['tai-thung', 'Xe tải thùng kín'], ['tai-ben', 'Xe ben'], ['tai-cau', 'Xe tải cẩu'], ['tai-lanh', 'Xe tải đông lạnh'], ['tai-nang', 'Xe tải nặng']],
  bus: [['khach-16', 'Xe khách 16 chỗ'], ['khach-29', 'Xe khách 29 chỗ'], ['xe-buyt', 'Xe buýt'], ['giuong-nam', 'Xe giường nằm'], ['hai-tang', 'Xe buýt hai tầng'], ['du-lich', 'Xe du lịch']],
  trailer: [['dau-keo', 'Đầu kéo rơ moóc'], ['so-mi', 'Sơ mi rơ moóc'], ['container', 'Đầu kéo container'], ['mooc-san', 'Rơ moóc sàn'], ['mooc-bon', 'Rơ moóc bồn'], ['mooc-xe', 'Rơ moóc chở xe']],
};
const BIKES = UNLOCKS.filter((item) => item.kind === 'bike');

/** The vehicle models of the classes that do not ride a xe máy (`vehicleOf`), in the `bike` place: the n-th model of a type opens by the n-th bike's rule. */
const MODELS = Object.entries(MODEL_NAMES).flatMap(([vehicle, names]) => names.map(([id, name], i) => ({ id, kind: 'bike', vehicle, name, rule: BIKES[i].rule })));

const byId = new Map([...UNLOCKS, ...MODELS].map((item) => [item.id, item]));
const itemOf = (id) => byId.get(id) ?? null;

/** Gara for a vehicle type: its models and the trails every type shares; the outfits dress the goat on a xe máy only, so `motorbike` (or a type without models) has the bikes, outfits and trails. */
function catalogue(vehicle = 'motorbike') {
  const models = MODELS.filter((item) => item.vehicle === vehicle);
  return models.length ? [...models, ...UNLOCKS.filter((item) => item.kind === 'trail')] : UNLOCKS;
}

const firstOf = (items, kind) => items.find((item) => item.kind === kind);
/** Đang dùng when nothing valid is saved: the first item of each kind. */
const DEFAULTS = Object.fromEntries(KINDS.map((kind) => [kind, firstOf(UNLOCKS, kind).id]));
const defaultsOf = (items) => Object.fromEntries(KINDS.map((kind) => [kind, firstOf(items, kind)?.id ?? DEFAULTS[kind]]));

const count = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

/** The stats the rules read, from anything: a non-negative whole number each; `mapsCleared` counts distinct map ids. */
function cleanStats(stats) {
  const ok = isTable(stats) ? stats : {};
  const maps = Array.isArray(ok.mapsCleared) ? new Set(ok.mapsCleared.filter((id) => typeof id === 'string')).size : 0;
  return { totalRight: count(ok.totalRight), bestScore: count(ok.bestScore), dailyStreak: count(ok.dailyStreak), mapsCleared: maps };
}

/** The stats from the saved `lms:<id>:game` object: `right` (right answers over all runs), `best`, `daily.longest`, the maps cleared in `maps`. */
function gameStats(game) {
  const ok = isTable(game) ? game : {};
  const cleared = Object.entries(readMaps(ok.maps)).filter(([, entry]) => entry.cleared).map(([id]) => id);
  return cleanStats({ totalRight: ok.right, bestScore: ok.best, dailyStreak: isTable(ok.daily) ? ok.daily.longest : 0, mapsCleared: cleared });
}

/** How much more of the rule's stat (from `gameStats`) the item needs; 0 once open. */
function remaining(item, stats) {
  return item.rule ? Math.max(0, item.rule.at - stats[item.rule.stat]) : 0;
}

/** Món tiếp ở Gara: the locked item of the `vehicle` type's catalogue nearest to open (the smallest share of its rule still needed; the first in the catalogue on a tie), or null when every item is open. */
function nextLocked(stats, vehicle) {
  const share = (item) => remaining(item, stats) / item.rule.at;
  return catalogue(vehicle).filter((item) => remaining(item, stats)).reduce((best, item) => (!best || share(item) < share(best) ? item : best), null);
}

/** The ids open for these stats, in the order of the `vehicle` type's catalogue. */
const unlocked = (stats, vehicle) => catalogue(vehicle).filter((item) => !remaining(item, stats)).map((item) => item.id);

/** Mới: items open now that are neither in `seen` (ids already shown) nor where every learner starts. */
function newlyUnlocked(stats, seen, vehicle) {
  const known = new Set(Array.isArray(seen) ? seen : []);
  return unlocked(stats, vehicle).filter((id) => itemOf(id).rule && !known.has(id));
}

/** Đang dùng: the saved choice with each kind kept only when it names an open item of that kind in the `vehicle` type's catalogue, else that catalogue's first (an outfit outside the catalogue: the starting one). */
function selection(saved, stats, vehicle) {
  const ok = isTable(saved) ? saved : {};
  const open = new Set(unlocked(stats, vehicle));
  const first = defaultsOf(catalogue(vehicle));
  return Object.fromEntries(KINDS.map((kind) => [kind, open.has(ok[kind]) && itemOf(ok[kind]).kind === kind ? ok[kind] : first[kind]]));
}

/** Chọn: put item `id` in its kind's place; an id unknown, locked or not in the `vehicle` type's catalogue changes nothing. */
function pick(saved, id, stats, vehicle) {
  const current = selection(saved, stats, vehicle);
  const item = catalogue(vehicle).find((entry) => entry.id === id);
  return item && !remaining(item, stats) ? { ...current, [item.kind]: id } : current;
}

const RULE_TEXT = {
  totalRight: (n) => `Trả lời đúng ${n} câu trong trò chơi`,
  bestScore: (n) => `Đạt kỷ lục ${n.toLocaleString('vi-VN')} điểm ở Chạy Bằng Lái`,
  dailyStreak: (n) => `Làm Thử thách hằng ngày ${n} ngày liền`,
  mapsCleared: (n) => `Về đích ${n} bản đồ`,
};

/** Cách mở khóa, in words (`Trả lời đúng 50 câu trong trò chơi`); empty for a starting item. */
function ruleText(item) {
  return item.rule ? RULE_TEXT[item.rule.stat](item.rule.at) : '';
}
return { KINDS, UNLOCKS, MODELS, itemOf, catalogue, DEFAULTS, cleanStats, gameStats, remaining, nextLocked, unlocked, newlyUnlocked, selection, pick, ruleText };
})();
/** Ported from src/web/features/game/game-maps-art.js (keep in step; generated, do not edit by hand): drawRoad, drawRoadside, drawScene. */
const MAP_ART = (() => {
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Bản đồ art for Chạy Bằng Lái: per-map pixel tilesets for a top-down road scrolling forward. Every size is in low-resolution canvas pixels (the page scales the canvas up whole, without smoothing). Decoration is picked by a hash of the row, so it never flickers; each tile is drawn once into an offscreen canvas and reused. */

const TILE_W = 48;
const TILE_H = 32;
const VARIANTS = 8;
const DASH = 12;
const SHADOW = 'rgba(0,0,0,0.28)';
const NIGHT = [20, 26, 43];
const NIGHT_MIX = 0.52;

const tiles = new Map();
const nights = new Map();

/** A stable non-negative integer for a few integers. */
function hash(...parts) {
  let h = 2166136261;
  for (const part of parts) h = Math.imul(h ^ (part | 0), 16777619) ^ (h >>> 13);
  return (h ^ (h >>> 16)) >>> 0;
}

const R = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
const int = (rnd, low, high) => low + Math.floor(rnd() * (high - low + 1));

function disc(g, color, cx, cy, r) {
  g.fillStyle = color;
  for (let dy = -r; dy <= r; dy += 1) {
    const half = Math.round(Math.sqrt(r * r - dy * dy));
    g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

const glows = new Map();
/** A soft pool of light in four pixel steps, centred on (cx, cy). */
function glow(ctx, color, cx, cy, r) {
  if (color.endsWith(',0)')) return;
  const key = `${color}|${r}`;
  if (!glows.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = r * 2 + 1;
    canvas.height = r * 2 + 1;
    const g = canvas.getContext('2d');
    for (const share of [1, 0.75, 0.5, 0.28]) disc(g, color, r, r, Math.max(1, Math.round(r * share)));
    glows.set(key, canvas);
  }
  ctx.drawImage(glows.get(key), cx - r, cy - r);
}

function toNight(hex) {
  if (!nights.has(hex)) {
    const value = parseInt(hex.slice(1), 16);
    const rgb = [value >> 16, (value >> 8) & 255, value & 255];
    const grey = (rgb[0] + rgb[1] + rgb[2]) / 3;
    const mixed = rgb.map((c, i) => Math.round((c * 0.8 + grey * 0.2) * (1 - NIGHT_MIX) + NIGHT[i] * NIGHT_MIX));
    nights.set(hex, `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`);
  }
  return nights.get(hex);
}

const nightOf = (value) => (Array.isArray(value) ? value.map(nightOf) : typeof value === 'string' && value.startsWith('#') ? toNight(value) : value);

function tree(g, p, rnd, cx, cy, r) {
  disc(g, SHADOW, cx + 2, cy + 2, r);
  disc(g, p.treeDark, cx, cy, r);
  disc(g, p.tree, cx - 1, cy - 1, r - 1);
  if (r > 3) disc(g, p.treeLight, cx - 2, cy - 2, r - 3);
  for (let i = 0; i < r * 2; i += 1) R(g, rnd() < 0.5 ? p.treeDark : p.treeLight, cx + int(rnd, -r + 1, r - 1), cy + int(rnd, -r + 1, r - 1));
}

function pine(g, p, rnd, cx, cy, r) {
  disc(g, SHADOW, cx + 2, cy + 2, r + 1);
  disc(g, p.pineDark, cx, cy, r);
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) R(g, p.pineDark, cx + dx * (r + 1), cy + dy * (r + 1));
  disc(g, p.pine, cx - 1, cy - 1, r - 1);
  if (r > 2) disc(g, p.pineLight, cx - 1, cy - 2, r - 3);
  R(g, p.pineLight, cx - 1, cy - 1);
  if (rnd() < 0.5) R(g, p.pineLight, cx + 1, cy - r + 1);
}

/** A parked motorbike seen from above, nose toward the road (to the right in a left-side tile). */
function bike(g, x, y, color) {
  R(g, '#1d1d22', x, y + 1, 8, 1);
  R(g, color, x + 1, y, 5, 3);
  R(g, '#2a2a30', x + 2, y + 1, 3, 1);
  R(g, '#3a3a40', x + 6, y, 1, 3);
  R(g, '#fff1b8', x + 7, y + 1);
}

/** A car seen from above, nose toward the road, `w` × 9. */
function car(g, x, y, w, color, glass) {
  R(g, SHADOW, x + 1, y + 1, w, 9);
  R(g, '#1b1b20', x + 2, y - 1, 3, 11);
  R(g, '#1b1b20', x + w - 5, y - 1, 3, 11);
  R(g, color, x, y, w, 9);
  R(g, glass, x + 3, y + 1, 2, 7);
  R(g, glass, x + w - 6, y + 1, 3, 7);
  R(g, 'rgba(255,255,255,0.22)', x + 1, y + 1, w - 2, 1);
  R(g, '#fff1b8', x + w - 1, y + 1, 1, 2);
  R(g, '#fff1b8', x + w - 1, y + 6, 1, 2);
}

function roof(g, x, y, w, h, [light, base, dark], ridge) {
  const mid = x + Math.floor(w / 2);
  R(g, light, x, y, mid - x, h);
  R(g, base, mid, y, x + w - mid, h);
  for (let i = y + 1; i < y + h; i += 2) {
    R(g, base, x, i, mid - x, 1);
    R(g, dark, mid, i, x + w - mid, 1);
  }
  R(g, ridge, mid, y, 1, h);
  R(g, dark, x, y + h - 1, w, 1);
  R(g, 'rgba(255,255,255,0.18)', x, y, w, 1);
}

function flatRoof(g, p, rnd, x, y, w, h) {
  const tone = pick(rnd, p.concrete);
  R(g, p.parapet, x, y, w, h);
  R(g, tone, x + 1, y + 1, w - 2, h - 2);
  R(g, SHADOW, x + 1, y + 1, w - 2, 1);
  R(g, SHADOW, x + 1, y + 1, 1, h - 2);
  const items = int(rnd, 1, 3);
  for (let i = 0; i < items; i += 1) {
    const kind = rnd();
    const ix = x + int(rnd, 3, w - 7);
    const iy = y + int(rnd, 3, h - 6);
    if (kind < 0.4) { R(g, SHADOW, ix + 1, iy + 1, 4, 3); R(g, p.ac, ix, iy, 4, 3); R(g, p.acDark, ix + 1, iy + 1, 2, 1); }
    else if (kind < 0.75) { disc(g, SHADOW, ix + 3, iy + 3, 2); disc(g, pick(rnd, p.tank), ix + 2, iy + 2, 2); R(g, 'rgba(255,255,255,0.5)', ix + 1, iy + 1); }
    else { R(g, p.solarFrame, ix, iy, 5, 4); R(g, p.solar, ix, iy, 2, 1); R(g, p.solar, ix + 3, iy, 2, 1); R(g, p.solar, ix, iy + 2, 2, 1); R(g, p.solar, ix + 3, iy + 2, 2, 1); }
  }
}

function bricks(g, color, line, x, y, w, h, size = 4) {
  R(g, color, x, y, w, h);
  for (let j = y; j < y + h; j += size) {
    R(g, line, x, j, w, 1);
    for (let i = x + ((j / size) % 2 ? 0 : size / 2); i < x + w; i += size) R(g, line, i, j, 1, size);
  }
}

function sidewalkLeft(g, p, from, width) {
  bricks(g, p.walk, p.walkLine, from, 0, width, TILE_H);
  R(g, p.curb, TILE_W - 2, 0, 2, TILE_H);
  R(g, p.curbDark, TILE_W - 1, 0, 1, TILE_H);
}

const PHO_CO = {
  palette: {
    road: '#646875', speck: '#6d7180', lane: '#f2eee2', edge: '#e6dfcc',
    ground: '#cdb48e', walk: '#d7b48c', walkLine: '#c09a72', curb: '#ece3cd', curbDark: '#bdb29a', wall: '#e9c26c', wallDark: '#c79c48',
    roofs: [['#d27a55', '#b4513a', '#8f3a28'], ['#c86b4a', '#a84834', '#7f3022'], ['#b98a6d', '#9a6a52', '#74503d'], ['#dc9a58', '#c0743a', '#93562a']],
    ridge: '#6b2a1d', terrace: '#d9cdb5', pot: '#4f8a3c',
    tree: '#4f8a3c', treeDark: '#376b2d', treeLight: '#73ad55',
    awnings: [['#2f7f6f', '#e8e0cc'], ['#c23b3b', '#f1e6cf'], ['#2d5ea8', '#e8e0cc']],
    bikes: ['#c0392b', '#2c6fbb', '#e5e5e5', '#2b2b2b', '#d98c1f', '#7a3fa0'],
    stools: ['#d23c3c', '#2e7fd1', '#e7c33b'], table: '#9a9a9a', basket: '#c79a4b', fruit: ['#e8572e', '#f2c94c', '#7cbf3f'],
    lanterns: ['#e0402c', '#f2b13c'], string: '#3a2a22', glow: 'rgba(255,190,90,0)', spill: 'rgba(255,200,110,0)',
  },
  dark: { road: '#2b2e38', speck: '#32363f', lane: '#cfcab8', edge: '#a9a291', glow: 'rgba(255,170,70,0.16)', spill: 'rgba(255,190,100,0.16)', lanterns: ['#ff5a3c', '#ffc54d'] },
  near(g, p, rnd) {
    R(g, p.ground, 0, 0, TILE_W, TILE_H);
    sidewalkLeft(g, p, 32, 16);
    let y = 0;
    while (y < TILE_H) {
      const h = Math.min(TILE_H - y, pick(rnd, [8, 10, 12, 16]));
      roof(g, 0, y, 29, h, pick(rnd, p.roofs), p.ridge);
      if (rnd() < 0.3) { R(g, p.terrace, 1, y + 1, 9, h - 2); R(g, p.pot, 2, y + 2, 2, 2); R(g, p.pot, 6, y + h - 4, 2, 2); }
      R(g, p.wall, 29, y, 3, h);
      R(g, p.wallDark, 29, y + h - 1, 3, 1);
      const [a, b] = pick(rnd, p.awnings);
      for (let i = y + 1; i < y + h - 1; i += 1) R(g, i % 2 ? a : b, 32, i, 3, 1);
      R(g, SHADOW, 35, y + 1, 1, h - 2);
      R(g, p.spill, 35, y + 1, 9, h - 2);
      y += h;
    }
    const item = rnd();
    if (item < 0.4) {
      for (let by = int(rnd, 1, 4); by < TILE_H - 3; by += 4) if (rnd() < 0.8) bike(g, 37, by, pick(rnd, p.bikes));
    } else if (item < 0.6) {
      const ty = int(rnd, 6, 20);
      R(g, SHADOW, 40, ty + 1, 4, 4); R(g, p.table, 39, ty, 4, 4);
      for (const [dx, dy] of [[-3, 0], [5, 1], [1, -3], [1, 5]]) R(g, pick(rnd, p.stools), 39 + dx, ty + dy, 2, 2);
    } else if (item < 0.75) {
      const ty = int(rnd, 4, 20);
      for (const dy of [0, 7]) { disc(g, SHADOW, 42, ty + dy + 1, 2); disc(g, p.basket, 41, ty + dy, 2); for (let i = 0; i < 3; i += 1) R(g, pick(rnd, p.fruit), 40 + int(rnd, 0, 2), ty + dy - 1 + int(rnd, 0, 2)); }
      R(g, '#6b4a2b', 41, ty + 2, 1, 4);
    } else tree(g, p, rnd, 39, int(rnd, 8, 22), 6);
  },
  far(g, p, rnd) {
    R(g, p.ground, 0, 0, TILE_W, TILE_H);
    for (const x of [0, 24]) {
      let y = 0;
      while (y < TILE_H) {
        const h = Math.min(TILE_H - y, pick(rnd, [8, 12, 16]));
        if (rnd() < 0.15) { R(g, p.terrace, x, y, 24, h); R(g, p.pot, x + 3, y + 2, 2, 2); R(g, '#7fa9c9', x + 12, y + 2, 4, 3); }
        else roof(g, x, y, 24, h, pick(rnd, p.roofs), p.ridge);
        y += h;
      }
    }
    if (rnd() < 0.5) tree(g, p, rnd, int(rnd, 8, 40), int(rnd, 6, 26), int(rnd, 5, 7));
  },
  live(ctx, at, y, row, t, p, special, side) {
    if (hash(row, 7 + side) % 3) return;
    const sy = y + 9;
    R(ctx, p.string, at(2, 13), sy, 13, 1);
    p.lanterns.forEach((color, i) => {
      [3, 7, 11].forEach((o, k) => {
        if ((k + i) % 2) return;
        const sway = Math.round(Math.sin(t * 2.4 + row + k) * 0.7);
        const x = at(o, 2);
        glow(ctx, p.glow, x + 1, sy + 2 + sway, 4);
        R(ctx, color, x, sy + 1 + sway, 2, 3);
        R(ctx, '#f6d36b', x, sy + 1 + sway, 2, 1);
      });
    });
  },
};

const lights = (t, row) => {
  const phase = (t + (hash(row, 3) % 9)) % 9;
  return phase < 4 ? 2 : phase < 5 ? 1 : 0;
};

function lamp(ctx, halo, color, x, y, on) {
  if (on) glow(ctx, halo, x + 1, y + 1, 3);
  R(ctx, color, x, y, 2, 2);
}

const NGA_TU = {
  palette: {
    road: '#5d616c', speck: '#666a76', lane: '#f4f4ee', edge: '#f4f4ee', zebra: '#f4f4ee', stop: '#f4f4ee',
    walk: '#c4c7cb', walkLine: '#b0b4b9', curb: '#e8eaec', curbDark: '#a9adb3', ground: '#c4c7cb',
    parapet: '#9aa0a8', concrete: ['#b9bec4', '#aeb3ba', '#c3c6c2', '#a6abb0', '#c9b8a0', '#8fa7bd', '#9fbf8a'], ac: '#e6e9ec', acDark: '#7d848c', tank: ['#3f7fbf', '#c9ced3'], solar: '#3d5a8a', solarFrame: '#26364f',
    glass: '#5b8ea6', glassLight: '#8cc0d3', glassDark: '#3f6b80',
    tree: '#4a8b4a', treeDark: '#356b38', treeLight: '#6fb063', soil: '#7a5c3e',
    pole: '#30343b', red: '#ff4b3e', amber: '#ffbf3c', green: '#3fd97a', off: '#4a4f58', glow: 'rgba(255,255,255,0)',
  },
  dark: { road: '#2a2d36', speck: '#30343e', lane: '#cfcfc6', edge: '#cfcfc6', zebra: '#cfcfc6', stop: '#cfcfc6', red: '#ff4b3e', amber: '#ffbf3c', green: '#3fd97a', off: '#2c3038', glow: 'rgba(255,255,255,0.22)', glassLight: '#3a6f86', windows: '#ffd27a' },
  special: (row) => row % 6 === 0,
  near(g, p, rnd) {
    R(g, p.ground, 0, 0, TILE_W, TILE_H);
    sidewalkLeft(g, p, 34, 14);
    if (rnd() < 0.35) {
      R(g, p.glassDark, 0, 0, 31, TILE_H);
      R(g, p.glass, 1, 1, 29, TILE_H - 2);
      for (let i = -TILE_H; i < 31; i += 7) for (let k = 0; k < TILE_H - 2; k += 1) if (i + k >= 1 && i + k < 30) R(g, p.glassLight, i + k, 1 + k);
      R(g, SHADOW, 31, 1, 2, TILE_H - 1);
      if (p.windows) for (let k = 0; k < 6; k += 1) R(g, p.windows, int(rnd, 3, 27), int(rnd, 3, 28), 2, 1);
    } else {
      let y = 0;
      while (y < TILE_H) {
        const h = Math.min(TILE_H - y, pick(rnd, [14, 16, 18]));
        flatRoof(g, p, rnd, 0, y, 32, h);
        y += h;
      }
    }
    if (rnd() < 0.6) {
      const ty = int(rnd, 8, 22);
      R(g, p.soil, 39, ty - 2, 5, 5);
      tree(g, p, rnd, 41, ty, 5);
    }
  },
  far(g, p, rnd) {
    R(g, p.ground, 0, 0, TILE_W, TILE_H);
    for (const x of [0, 24]) {
      let y = 0;
      while (y < TILE_H) {
        const h = Math.min(TILE_H - y, pick(rnd, [10, 16, 22]));
        flatRoof(g, p, rnd, x, y, 24, h);
        y += h;
      }
    }
  },
  nearSpecial(g, p) {
    R(g, p.ground, 0, 0, TILE_W, TILE_H);
    R(g, p.road, 0, 6, TILE_W, 20);
    R(g, p.walk, 0, 0, TILE_W, 6);
    R(g, p.walk, 0, 26, TILE_W, 6);
    R(g, p.curb, 0, 5, TILE_W - 2, 1);
    R(g, p.curb, 0, 26, TILE_W - 2, 1);
    R(g, p.curb, TILE_W - 2, 0, 2, 6);
    R(g, p.curb, TILE_W - 2, 26, 2, 6);
    for (let x = 0; x < 28; x += 6) R(g, p.lane, x, 16, 3, 1);
    for (let y = 8; y < 25; y += 3) R(g, p.zebra, 33, y, 10, 2);
    R(g, p.stop, 31, 16, 1, 9);
  },
  farSpecial(g, p) {
    R(g, p.walk, 0, 0, TILE_W, 6);
    R(g, p.walk, 0, 26, TILE_W, 6);
    R(g, p.road, 0, 6, TILE_W, 20);
    R(g, p.curb, 0, 5, TILE_W, 1);
    R(g, p.curb, 0, 26, TILE_W, 1);
    for (let x = 1; x < TILE_W; x += 6) R(g, p.lane, x, 16, 3, 1);
  },
  live(ctx, at, y, row, t, p, special) {
    if (!special) return;
    const state = lights(t, row);
    const x = at(1, 4);
    R(ctx, SHADOW, x + 1, y + 21, 4, 11);
    R(ctx, p.pole, x, y + 20, 4, 11);
    [p.red, p.amber, p.green].forEach((color, i) => lamp(ctx, p.glow, i === state ? color : p.off, x + 1, y + 21 + i * 3, i === state));
  },
  roadDecor(ctx, road, y, row, t, p) {
    if (row % 6) return;
    R(ctx, p.road, road.left, y + 6, road.right - road.left, 20);
    for (let x = road.left + 2; x < road.right - 2; x += 4) {
      R(ctx, p.zebra, x, y + 27, 2, 5);
      R(ctx, p.zebra, x, y, 2, 5);
    }
  },
};

const LANG_QUE = {
  palette: {
    road: '#9c978b', speck: '#a7a296', lane: '#f3f0e6', edge: '#f3f0e6', joint: '#86827a',
    ground: '#c8a96b', dirt: '#c8a96b', pebble: '#a88b55', grass: '#7fae4a', bank: '#a5884f', bankLight: '#bda266',
    rice: ['#7fbf4a', '#6aa83d', '#94c95a', '#d8c158'], riceDark: '#5c9435', water: '#8fc7c9', waterLight: '#c5e6e3',
    bamboo: '#5f9e3a', bambooDark: '#3f7a2a', bambooLight: '#8cc65a',
    buffalo: '#5a5862', buffaloDark: '#38363d', buffaloLight: '#706d78', muzzle: '#8a8590', egret: '#ffffff', horn: '#e6dfcf', hay: '#e0bd57', hayDark: '#b8952f',
    roofs: [['#d27a55', '#b4513a', '#8f3a28']], ridge: '#6b2a1d', tree: '#4f8a3c', treeDark: '#376b2d', treeLight: '#73ad55',
    banana: '#79b84a',
  },
  dark: { road: '#3b3c41', speck: '#424349', lane: '#c9c6b8', edge: '#c9c6b8', waterLight: '#9fb7d6', fly: '#e9ff8a', flyGlow: 'rgba(220,255,120,0.25)', windows: '#ffd27a' },
  near(g, p, rnd) {
    paddy(g, p, rnd, 0, 0, 36, TILE_H);
    R(g, p.grass, 36, 0, 3, TILE_H);
    R(g, p.dirt, 39, 0, 9, TILE_H);
    for (let i = 0; i < 10; i += 1) R(g, p.pebble, int(rnd, 39, 46), int(rnd, 0, 31));
    for (let i = 0; i < 8; i += 1) R(g, p.riceDark, int(rnd, 36, 39), int(rnd, 0, 31));
    const item = rnd();
    if (item < 0.35) bambooClump(g, p, rnd, int(rnd, 28, 34), int(rnd, 8, 24));
    else if (item < 0.55) buffalo(g, p, rnd, int(rnd, 14, 26), int(rnd, 4, 18));
    else if (item < 0.7) { disc(g, SHADOW, 32, 18, 4); disc(g, p.hayDark, 30, 16, 4); disc(g, p.hay, 29, 15, 3); R(g, p.hayDark, 29, 15); }
  },
  far(g, p, rnd) {
    if (rnd() < 0.2) {
      R(g, p.grass, 0, 0, TILE_W, TILE_H);
      roof(g, 8, 6, 20, 14, pick(rnd, p.roofs), p.ridge);
      if (p.windows) R(g, p.windows, 29, 12, 1, 2);
      R(g, p.dirt, 28, 6, 8, 14);
      for (const [x, y] of [[38, 6], [6, 24], [40, 24]]) banana(g, p, x, y);
      return;
    }
    paddy(g, p, rnd, 0, 0, TILE_W, TILE_H);
    if (rnd() < 0.4) bambooClump(g, p, rnd, int(rnd, 6, 40), int(rnd, 6, 26));
  },
  overlay(ctx, w, h, t, s, road, p) {
    if (!p.fly) return;
    for (let i = 0; i < 14; i += 1) {
      const side = i % 2 ? road.right + ((hash(i, 1) % 60) + 4) : road.left - ((hash(i, 2) % 60) + 4);
      const y = (((hash(i, 3) % h) + s * 0.6 + Math.sin(t * 0.7 + i) * 6) % h + h) % h;
      if (Math.sin(t * 2 + i * 1.7) > 0.2) { R(ctx, p.flyGlow, Math.round(side) - 1, Math.round(y) - 1, 3, 3); R(ctx, p.fly, Math.round(side), Math.round(y)); }
    }
  },
  roadDecor(ctx, road, y, row, t, p) {
    R(ctx, p.joint, road.left + 2, y, road.right - road.left - 4, 1);
  },
};

function banana(g, p, x, y) {
  disc(g, SHADOW, x + 2, y + 2, 4);
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) for (let k = 1; k <= 4; k += 1) R(g, k > 2 ? p.banana : p.bambooDark, x + dx * k, y + dy * k, 1, 1);
  R(g, p.bambooLight, x, y);
}

function paddy(g, p, rnd, x, y, w, h) {
  R(g, p.bank, x, y, w, h);
  const plots = [];
  for (let py = y; py < y + h;) {
    const ph = Math.min(y + h - py, int(rnd, 10, 16));
    for (let px = x; px < x + w;) {
      const pw = Math.min(x + w - px, int(rnd, 12, 24));
      plots.push([px, py, pw, ph]);
      px += pw;
    }
    py += ph;
  }
  for (const [px, py, pw, ph] of plots) {
    const stage = pick(rnd, p.rice);
    R(g, p.water, px + 1, py + 1, pw - 1, ph - 1);
    const young = rnd() < 0.3;
    for (let i = py + 1; i < py + ph; i += young ? 2 : 1) R(g, stage, px + 1, i, pw - 1, 1);
    if (young) for (let i = 0; i < 2; i += 1) R(g, p.waterLight, px + int(rnd, 2, pw - 3), py + 2 + 2 * int(rnd, 0, (ph - 4) / 2) + 1, 2, 1);
    else for (let i = 0; i < pw; i += 3) R(g, p.riceDark, px + 1 + i, py + 1 + int(rnd, 0, ph - 3), 1, 2);
    R(g, p.bankLight, px, py, pw, 1);
  }
}

function bambooClump(g, p, rnd, cx, cy) {
  disc(g, SHADOW, cx + 2, cy + 2, 6);
  for (let i = 0; i < 7; i += 1) disc(g, i % 2 ? p.bamboo : p.bambooDark, cx + int(rnd, -4, 4), cy + int(rnd, -4, 4), int(rnd, 2, 3));
  for (let i = 0; i < 10; i += 1) {
    const a = rnd() * Math.PI * 2;
    const r = int(rnd, 3, 7);
    R(g, p.bambooLight, cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), 2, 1);
  }
}

function buffalo(g, p, rnd, x, y) {
  disc(g, SHADOW, x + 6, y + 9, 5);
  R(g, SHADOW, x + 4, y + 4, 6, 12);
  R(g, p.buffaloDark, x + 1, y + 5, 8, 10);
  R(g, p.buffaloDark, x + 2, y + 4, 6, 12);
  R(g, p.buffalo, x + 2, y + 5, 6, 9);
  R(g, p.buffaloLight, x + 3, y + 6, 2, 6);
  R(g, p.buffaloDark, x + 3, y + 1, 4, 4);
  R(g, p.buffalo, x + 3, y + 1, 4, 3);
  R(g, p.muzzle, x + 3, y, 4, 1);
  R(g, p.buffaloDark, x + 1, y + 2, 2, 1);
  R(g, p.buffaloDark, x + 7, y + 2, 2, 1);
  R(g, p.horn, x + 1, y, 2, 1);
  R(g, p.horn, x + 7, y, 2, 1);
  R(g, p.horn, x, y + 1);
  R(g, p.horn, x + 9, y + 1);
  R(g, p.buffaloDark, x + 5, y + 16, 1, 2);
  if (rnd() < 0.6) { R(g, p.egret, x + 4, y + 9, 2, 1); R(g, p.egret, x + 5, y + 8); }
}

const DEO_NUI = {
  palette: {
    road: '#55585f', speck: '#5e6169', lane: '#f2f0e8', edge: '#f2f0e8',
    rock: '#8a8177', rockShade: '#7a7269', rockDark: '#6a6259', rockLight: '#a99f92', crack: '#4f4943', moss: '#6a8a46', gutter: '#9b9a94', gutterDark: '#77766f',
    slope: '#6f8f4a', slopeDark: '#5a7a3c', rail: '#e2e2e2', post: '#5c5c5c', reflector: '#e0402c',
    pine: '#2f6b3f', pineDark: '#1f4a2c', pineLight: '#4f8d55', valley: '#3f6a45',
    mist: 'rgba(240,244,248,0.3)',
  },
  dark: { road: '#26282e', speck: '#2c2f35', lane: '#c9c7bd', edge: '#c9c7bd', mist: 'rgba(170,190,220,0.18)', reflector: '#ff6a4c' },
  sides: [
    {
      near(g, p, rnd) {
        R(g, p.rock, 0, 0, 43, TILE_H);
        for (let x = 0; x < 43; x += 1) if (x > 30) R(g, x > 37 ? p.rockDark : p.rockShade, x, 0, 1, TILE_H);
        for (let y = int(rnd, 1, 5); y < TILE_H; y += int(rnd, 5, 9)) { const x0 = int(rnd, 0, 10); R(g, p.rockLight, x0, y, int(rnd, 14, 30), 1); R(g, p.rockDark, x0 + 2, y + 1, int(rnd, 10, 24), 1); }
        for (let i = 0; i < 26; i += 1) R(g, pick(rnd, [p.rockDark, p.rockLight, p.rockLight]), int(rnd, 0, 40), int(rnd, 0, 30), int(rnd, 2, 4), int(rnd, 1, 2));
        for (let k = 0; k < 2; k += 1) {
          let cx = int(rnd, 6, 36);
          for (let cy = int(rnd, 0, 10); cy < int(rnd, 18, 31); cy += 1) { R(g, p.crack, cx, cy); if (rnd() < 0.4) cx += int(rnd, -1, 1); }
        }
        if (rnd() < 0.6) { const mx = int(rnd, 2, 30); const my = int(rnd, 2, 24); disc(g, p.moss, mx, my, 3); disc(g, p.slope, mx + 3, my + 2, 2); }
        R(g, SHADOW, 40, 0, 3, TILE_H);
        R(g, p.gutterDark, 43, 0, 1, TILE_H);
        R(g, p.gutter, 44, 0, 4, TILE_H);
        for (let y = 3; y < TILE_H; y += 8) R(g, p.gutterDark, 44, y, 4, 1);
      },
      far(g, p, rnd) {
        R(g, p.pineDark, 0, 0, TILE_W, TILE_H);
        for (let i = 0; i < 9; i += 1) pine(g, p, rnd, int(rnd, 3, 45), int(rnd, 3, 29), int(rnd, 3, 5));
        if (rnd() < 0.4) boulder(g, p, int(rnd, 8, 40), int(rnd, 6, 26), int(rnd, 3, 4));
      },
    },
    {
      near(g, p, rnd) {
        R(g, p.valley, 0, 0, 30, TILE_H);
        for (let i = 0; i < 4; i += 1) pine(g, p, rnd, int(rnd, 3, 26), int(rnd, 3, 29), int(rnd, 3, 4));
        R(g, p.slope, 30, 0, 13, TILE_H);
        for (let i = 0; i < 14; i += 1) R(g, p.slopeDark, int(rnd, 30, 42), int(rnd, 0, 31), 2, 1);
        if (rnd() < 0.5) boulder(g, p, 36, int(rnd, 6, 26), 2);
        R(g, SHADOW, 43, 0, 2, TILE_H);
        R(g, p.rail, 44, 0, 2, TILE_H);
        for (let y = 2; y < TILE_H; y += 8) { R(g, p.post, 43, y, 4, 2); R(g, p.reflector, 46, y, 1, 2); }
        R(g, p.gutter, 46, 0, 2, TILE_H);
      },
      far(g, p, rnd) {
        R(g, p.valley, 0, 0, TILE_W, TILE_H);
        for (let i = 0; i < 6; i += 1) pine(g, p, rnd, int(rnd, 3, 45), int(rnd, 3, 29), int(rnd, 2, 4));
      },
    },
  ],
  overlay(ctx, w, h, t, s, road, p) {
    const clear = p.mist.replace(/[\d.]+\)$/, '0)');
    const drift = (x0, x1, y) => {
      const fade = ctx.createLinearGradient(x0, 0, x1, 0);
      fade.addColorStop(0, p.mist);
      fade.addColorStop(1, clear);
      ctx.fillStyle = fade;
      ctx.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), 2);
    };
    for (let i = 0; i < 3; i += 1) {
      const band = 24 + (i % 2) * 10;
      const top = Math.round(((t * 5 + s * 0.35 + (i * h) / 3) % (h + band * 2)) - band);
      for (let k = 2; k < band; k += 2) {
        const sway = Math.round(Math.sin((top + k) * 0.21 + t * 0.6 + i) * 6);
        const reach = (12 + Math.min(k, band - k) * 3 + sway) * 3;
        ctx.globalAlpha = Math.sin((Math.PI * k) / band);
        drift(0, Math.min(road.left, reach), top + k);
        drift(w, Math.max(road.right, w - reach), top + k);
      }
    }
    ctx.globalAlpha = 1;
  },
};

const GARA = {
  palette: {
    road: '#5f6168', speck: '#686a72', lane: '#f2f1ea', edge: '#f2c230',
    floor: '#b9b6ae', joint: '#a29f97', stain: '#8f8b82', hazard: '#f2c230', hazardDark: '#262626',
    tyre: '#25252a', tyreLight: '#4a4a52', chest: '#c8372d', chestDark: '#962820', chestLight: '#e05a4d', drum: '#2f63a8', drumLight: '#4f84c9',
    lift: '#f2c230', liftDark: '#b08a1c', cars: ['#d8dde3', '#c0392b', '#2c6fbb', '#2b2b30', '#e5b52b'], glass: '#33475b',
    roof: '#8e9aa3', roofDark: '#76828b', roofLight: '#a7b2ba', sky: '#c9e3ec', vent: '#5f6a72',
    beacon: '#ff8a1e', beaconOff: '#7a4a1e', glow: 'rgba(255,150,40,0.25)', tube: 'rgba(0,0,0,0)',
  },
  dark: { road: '#2b2d33', speck: '#31343a', lane: '#cfcdc4', edge: '#c9a02a', sky: '#5d86a8', beacon: '#ffa040', glow: 'rgba(255,150,40,0.35)', tube: 'rgba(200,235,255,0.12)', hazard: '#d8ae2c' },
  near(g, p, rnd) {
    R(g, p.floor, 0, 0, TILE_W, TILE_H);
    R(g, p.joint, 0, 0, TILE_W, 1);
    R(g, p.joint, 22, 0, 1, TILE_H);
    for (let i = 0; i < 3; i += 1) { const sx = int(rnd, 2, 36); const sy = int(rnd, 2, 26); disc(g, p.stain, sx, sy, int(rnd, 1, 2)); R(g, p.stain, sx + 2, sy + 1, 2, 1); }
    for (let y = 0; y < TILE_H; y += 1) for (let x = 44; x < TILE_W; x += 1) R(g, (x + y) % 6 < 3 ? p.hazard : p.hazardDark, x, y);
    const item = rnd();
    if (item < 0.35) {
      for (const [lx, ly] of [[6, 5], [6, 24]]) R(g, p.lift, lx, ly, 24, 2);
      R(g, p.liftDark, 6, 6, 24, 1);
      car(g, 8, 11, 20, pick(rnd, p.cars), p.glass);
    } else if (item < 0.6) {
      for (let k = 0; k < int(rnd, 2, 3); k += 1) {
        const tx = 32 + (k % 2) * 6;
        const ty = 5 + k * 8;
        disc(g, SHADOW, tx + 1, ty + 1, 3); disc(g, p.tyre, tx, ty, 3); disc(g, p.tyreLight, tx, ty, 1); R(g, p.tyre, tx, ty);
      }
      R(g, SHADOW, 9, 9, 12, 7); R(g, p.chestDark, 8, 8, 12, 7); R(g, p.chest, 8, 8, 12, 6);
      for (let y = 10; y < 14; y += 2) R(g, p.chestDark, 9, y, 10, 1);
      R(g, p.chestLight, 8, 8, 12, 1);
    } else if (item < 0.8) {
      for (let k = 0; k < 3; k += 1) { const dx = 30 + (k % 2) * 7; const dy = 6 + k * 7; disc(g, SHADOW, dx + 1, dy + 1, 3); disc(g, p.drum, dx, dy, 3); disc(g, p.drumLight, dx - 1, dy - 1, 1); R(g, '#1c3560', dx + 1, dy + 1); }
      car(g, 2, 18, 18, pick(rnd, p.cars), p.glass);
    } else {
      R(g, '#8f949b', 34, 12, 6, 1); R(g, '#8f949b', 33, 11, 1, 3); R(g, '#8f949b', 40, 11, 1, 1);
      R(g, '#d0d3d6', 28, 22, 4, 1); R(g, '#d0d3d6', 31, 21, 1, 3);
    }
  },
  far(g, p, rnd) {
    R(g, p.roof, 0, 0, TILE_W, TILE_H);
    for (let y = 0; y < TILE_H; y += 2) R(g, p.roofDark, 0, y, TILE_W, 1);
    R(g, p.roofLight, 0, 0, TILE_W, 1);
    if (rnd() < 0.6) { const sx = int(rnd, 4, 30); R(g, p.roofDark, sx - 1, 7, 14, 10); R(g, p.sky, sx, 8, 12, 8); R(g, 'rgba(255,255,255,0.35)', sx, 8, 4, 1); }
    if (rnd() < 0.6) { const vx = int(rnd, 4, 42); disc(g, SHADOW, vx + 1, 25, 2); disc(g, p.vent, vx, 24, 2); R(g, p.roofLight, vx - 1, 23); }
  },
  live(ctx, at, y, row, t, p, special, side) {
    const pool = at(4, 26);
    R(ctx, p.tube, pool, y + 6, 26, 20);
    if (hash(row, 5 + side) % 3) return;
    const on = Math.floor(t * 3 + row) % 2 === 0;
    const x = at(17, 2);
    if (on) glow(ctx, p.glow, x + 1, y + 5, 4);
    R(ctx, on ? p.beacon : p.beaconOff, x, y + 4, 2, 2);
  },
};

function boulder(g, p, cx, cy, r) {
  disc(g, SHADOW, cx + 1, cy + 1, r);
  disc(g, p.rockDark, cx, cy, r);
  disc(g, p.rock, cx - 1, cy - 1, r - 1);
  R(g, p.rockLight, cx - r + 1, cy - 1, 2, 1);
}

function triangle(g, color, cx, top, size) {
  for (let r = 0; r < size; r += 1) {
    const half = Math.floor((r * 5) / 8);
    R(g, color, cx - half, top + r, half * 2 + 1, 1);
  }
}

/** A road sign facing the rider on a short post: prohibitory, no entry, warning, mandatory, guide. */
function sign(g, p, kind, cx, top) {
  R(g, SHADOW, cx + 2, top + 6, 3, 10);
  R(g, p.pole, cx, top + 6, 1, 10);
  R(g, p.poleLight, cx, top + 6, 1, 1);
  const cy = top + 5;
  if (kind === 0) { disc(g, '#ffffff', cx, cy, 5); disc(g, p.red, cx, cy, 4); disc(g, '#ffffff', cx, cy, 3); R(g, p.ink, cx - 1, cy - 1, 3, 3); R(g, p.red, cx - 2, cy + 1, 1, 1); R(g, p.red, cx - 1, cy, 1, 1); R(g, p.red, cx + 1, cy - 2, 1, 1); R(g, p.red, cx + 2, cy - 3, 1, 1); R(g, p.red, cx, cy - 1, 1, 1); }
  else if (kind === 1) { disc(g, '#ffffff', cx, cy, 5); disc(g, p.red, cx, cy, 4); R(g, '#ffffff', cx - 3, cy, 7, 2); }
  else if (kind === 2) { triangle(g, p.red, cx, top, 11); triangle(g, p.yellow, cx, top + 3, 6); R(g, p.ink, cx, top + 4, 1, 3); R(g, p.ink, cx, top + 8, 1, 1); }
  else if (kind === 3) { disc(g, '#ffffff', cx, cy, 5); disc(g, p.blue, cx, cy, 4); R(g, '#ffffff', cx, cy - 2, 1, 5); R(g, '#ffffff', cx - 1, cy - 1, 3, 1); R(g, '#ffffff', cx - 2, cy, 1, 1); R(g, '#ffffff', cx + 2, cy, 1, 1); }
  else { R(g, '#ffffff', cx - 5, top, 11, 9); R(g, p.blue, cx - 4, top + 1, 9, 7); R(g, '#ffffff', cx - 2, top + 3, 5, 1); R(g, '#ffffff', cx + 1, top + 2, 1, 3); R(g, '#ffffff', cx - 2, top + 4, 1, 3); }
}

const DAI_LO = {
  palette: {
    road: '#5a5e69', speck: '#636773', lane: '#f4f2ea', edge: '#f4f2ea',
    curb: '#dedbd2', curbDark: '#aaa69d', verge: '#6fb55a', vergeDark: '#5a9a48', walk: '#d9b9a6', walkLine: '#c49f8b',
    hedge: '#3f7f3a', hedgeLight: '#5c9c4a', lawn: '#7cbf5f', lawnDark: '#6aaa4f', flowers: ['#f06292', '#f2c94c', '#ffffff', '#ba68c8'],
    tree: '#4a8b4a', treeDark: '#356b38', treeLight: '#6fb063', path: '#e2d3b4', water: '#5fa8d3', waterLight: '#a8d8f0',
    pole: '#6b7078', poleLight: '#c9ccd0', red: '#d8282b', yellow: '#f5c518', blue: '#1f5fbf', ink: '#1d1d1d',
    lampGlow: 'rgba(0,0,0,0)', lampHead: '#e8e4d0',
  },
  dark: { road: '#292c35', speck: '#2f323c', lane: '#cfcdc2', edge: '#cfcdc2', red: '#b52427', yellow: '#cfa415', blue: '#1d4f9c', lampGlow: 'rgba(255,220,140,0.10)', lampHead: '#ffe9a6' },
  near(g, p, rnd) {
    R(g, p.lawn, 0, 0, TILE_W, TILE_H);
    for (let i = 0; i < 14; i += 1) R(g, p.lawnDark, int(rnd, 0, 22), int(rnd, 0, 31), 2, 1);
    if (rnd() < 0.5) for (let i = 0; i < 10; i += 1) R(g, pick(rnd, p.flowers), int(rnd, 4, 18), int(rnd, 6, 24));
    R(g, p.hedge, 22, 0, 4, TILE_H);
    for (let y = 0; y < TILE_H; y += 3) R(g, p.hedgeLight, 22, y, 2, 1);
    R(g, SHADOW, 26, 0, 1, TILE_H);
    bricks(g, p.walk, p.walkLine, 26, 0, 10, TILE_H, 6);
    R(g, p.verge, 36, 0, 10, TILE_H);
    for (let i = 0; i < 6; i += 1) R(g, p.vergeDark, int(rnd, 36, 45), int(rnd, 0, 31));
    R(g, p.curb, 46, 0, 2, TILE_H);
    R(g, p.curbDark, 47, 0, 1, TILE_H);
    sign(g, p, int(rnd, 0, 4), 41, int(rnd, 4, 14));
  },
  far(g, p, rnd) {
    R(g, p.lawn, 0, 0, TILE_W, TILE_H);
    for (let i = 0; i < 18; i += 1) R(g, p.lawnDark, int(rnd, 0, 46), int(rnd, 0, 31), 2, 1);
    if (rnd() < 0.08) { disc(g, p.curb, 24, 16, 8); disc(g, p.water, 24, 16, 6); disc(g, p.waterLight, 24, 16, 2); R(g, '#ffffff', 24, 15); return; }
    for (const x of [10, 34]) if (rnd() < 0.8) tree(g, p, rnd, x + int(rnd, -2, 2), int(rnd, 7, 24), int(rnd, 5, 7));
  },
  live(ctx, at, y, row, t, p, special, side) {
    if ((row + side) % 2) return;
    const x = at(1, 2);
    glow(ctx, p.lampGlow, x, y + 27, 9);
    R(ctx, p.pole, at(1, 6), y + 26, 6, 1);
    R(ctx, p.lampHead, x, y + 26, 2, 2);
  },
};

const SAN_TAP = {
  palette: {
    road: '#6b6f78', speck: '#747882', lane: '#ffffff', edge: '#f2c94c', check: '#1f1f1f',
    yard: '#a3a7ab', yardDark: '#979ba0', paint: '#f4f4f0', yellow: '#f2c94c', curbRed: '#d8433a', curbWhite: '#f1efe9',
    cone: '#f07a2a', coneLight: '#ffffff', tyre: '#25252a', booth: '#2e6fb8', boothDark: '#1f4f88', board: '#f4f4f0', ink: '#2b2b2b',
    grass: '#7cb45a', grassDark: '#679e49', fence: '#7a8088', tree: '#4a8b4a', treeDark: '#356b38', treeLight: '#6fb063',
    blink: '#ffbf3c', blinkOff: '#6b5a2a', glow: 'rgba(255,191,60,0.2)',
  },
  dark: { road: '#2e3038', speck: '#343640', lane: '#d6d6d0', edge: '#c9a73c', check: '#0f0f12', paint: '#b9b9b2', yellow: '#c9a73c', glow: 'rgba(255,191,60,0.35)' },
  near(g, p, rnd) {
    R(g, p.yard, 0, 0, TILE_W, TILE_H);
    for (let i = 0; i < 16; i += 1) R(g, p.yardDark, int(rnd, 0, 44), int(rnd, 0, 31), 2, 1);
    for (let y = 0; y < TILE_H; y += 4) R(g, (y / 4) % 2 ? p.curbRed : p.curbWhite, 45, y, 3, 4);
    const kind = int(rnd, 0, 4);
    if (kind === 0) {
      R(g, p.paint, 8, 3, 30, 1); R(g, p.paint, 8, 28, 30, 1); R(g, p.paint, 8, 3, 1, 26);
      R(g, p.yellow, 34, 3, 1, 26);
    } else if (kind === 1) {
      for (let a = 0; a < 160; a += 1) {
        const ang = (a / 160) * Math.PI * 2;
        for (const [cy, r] of [[8, 8], [24, 8], [8, 4], [24, 4]]) R(g, r > 4 ? p.paint : p.yellow, 22 + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r));
      }
    } else if (kind === 2) {
      for (let y = 0; y < TILE_H; y += 1) {
        const x = 10 + Math.abs(((y + 8) % 16) - 8) * 2;
        R(g, p.yellow, x, y); R(g, p.yellow, x + 10, y);
      }
    } else if (kind === 3) {
      for (let y = 3; y < TILE_H; y += 8) {
        R(g, SHADOW, 37, y + 1, 3, 3); R(g, p.cone, 36, y, 3, 3); R(g, p.coneLight, 37, y + 1);
        R(g, SHADOW, 15, y + 5, 3, 3); R(g, p.cone, 14, y + 4, 3, 3); R(g, p.coneLight, 15, y + 5);
      }
      R(g, p.paint, 20, 0, 1, TILE_H);
    } else {
      R(g, SHADOW, 6, 7, 16, 14); R(g, p.boothDark, 4, 5, 16, 14); R(g, p.booth, 4, 5, 15, 13); R(g, 'rgba(255,255,255,0.25)', 4, 5, 15, 1);
      R(g, SHADOW, 31, 9, 10, 8); R(g, p.board, 30, 8, 9, 7); R(g, p.ink, 32, 10, 5, 1); R(g, p.ink, 32, 12, 3, 1);
      for (const ty of [24, 28]) { disc(g, p.tyre, 32, ty, 2); R(g, p.yardDark, 32, ty); }
    }
  },
  far(g, p, rnd) {
    R(g, p.grass, 0, 0, TILE_W, TILE_H);
    for (let i = 0; i < 14; i += 1) R(g, p.grassDark, int(rnd, 0, 46), int(rnd, 0, 31), 2, 1);
    R(g, p.yard, 30, 0, 18, TILE_H);
    for (let y = 0; y < TILE_H; y += 2) R(g, p.fence, 30 + (y % 4 ? 1 : 0), y, 1, 1);
    R(g, p.fence, 29, 0, 1, TILE_H);
    if (rnd() < 0.7) tree(g, p, rnd, int(rnd, 8, 20), int(rnd, 6, 26), int(rnd, 5, 7));
  },
  live(ctx, at, y, row, t, p, special, side) {
    if (hash(row, 11 + side) % 4) return;
    const on = Math.floor(t * 2 + row) % 2 === 0;
    const x = at(28, 2);
    if (on) glow(ctx, p.glow, x + 1, y + 7, 4);
    R(ctx, on ? p.blink : p.blinkOff, x, y + 6, 2, 2);
  },
  roadDecor(ctx, road, y, row, t, p) {
    if (row % 12) return;
    for (let x = road.left + 2; x < road.right - 2; x += 2) for (let k = 0; k < 4; k += 2) R(ctx, ((x - road.left) / 2 + k / 2) % 2 ? p.check : p.lane, x, y + 14 + k, 2, 2);
  },
};

const CAO_TOC = {
  palette: {
    road: '#2a2e3a', speck: '#323645', lane: '#e8e4d0', edge: '#e2b93b', shoulder: '#363a47', rumble: '#4a4f5e',
    verge: '#2b3a3a', vergeDark: '#22302f', rail: '#8e96a6', post: '#4d5361', reflector: '#ffb53c',
    field: '#25313a', fieldDark: '#1f2a32', house: '#3d4350', window: '#ffd27a', town: ['#ffd27a', '#ffe9b0', '#9fd0ff'],
    tree: '#24342f', treeDark: '#1a2622', treeLight: '#30443d',
    pole: '#5a6070', lampHead: '#fff3c4', glow: 'rgba(255,214,130,0.07)', twinkle: '#fff3c4',
  },
  dark: { road: '#1b1e27', speck: '#222632', shoulder: '#252935', rumble: '#353a48', verge: '#18221f', vergeDark: '#131b18', field: '#141c22', fieldDark: '#10171c', house: '#272c36', tree: '#17211e', treeDark: '#101815', treeLight: '#1f2c28', rail: '#6b7282', glow: 'rgba(255,214,130,0.09)' },
  night: true,
  near(g, p, rnd) {
    R(g, p.verge, 0, 0, TILE_W, TILE_H);
    for (let i = 0; i < 16; i += 1) R(g, p.vergeDark, int(rnd, 0, 34), int(rnd, 0, 31), 2, 1);
    if (rnd() < 0.4) tree(g, p, rnd, int(rnd, 6, 24), int(rnd, 6, 26), int(rnd, 4, 6));
    R(g, SHADOW, 34, 0, 1, TILE_H);
    R(g, p.rail, 35, 0, 2, TILE_H);
    for (let y = 1; y < TILE_H; y += 8) { R(g, p.post, 34, y, 4, 2); R(g, p.reflector, 37, y, 1, 1); }
    R(g, p.shoulder, 38, 0, 10, TILE_H);
    for (let y = 0; y < TILE_H; y += 4) R(g, p.rumble, 46, y, 2, 2);
  },
  far(g, p, rnd) {
    R(g, p.field, 0, 0, TILE_W, TILE_H);
    for (let y = 0; y < TILE_H; y += 3) R(g, p.fieldDark, 0, y, TILE_W, 1);
    const kind = rnd();
    if (kind < 0.3) {
      for (let k = 0; k < int(rnd, 1, 3); k += 1) {
        const hx = int(rnd, 2, 36); const hy = int(rnd, 2, 22);
        R(g, p.house, hx, hy, 9, 7); R(g, 'rgba(255,255,255,0.08)', hx, hy, 9, 1);
        if (rnd() < 0.8) R(g, p.window, hx + 2, hy + 3, 1, 1);
        if (rnd() < 0.6) R(g, p.window, hx + 6, hy + 3, 1, 1);
      }
    } else if (kind < 0.5) {
      for (let i = 0; i < 4; i += 1) tree(g, p, rnd, int(rnd, 4, 44), int(rnd, 4, 28), int(rnd, 3, 5));
    } else {
      for (let i = 0; i < 5; i += 1) R(g, pick(rnd, p.town), int(rnd, 2, 45), int(rnd, 2, 29));
      if (rnd() < 0.5) tree(g, p, rnd, int(rnd, 6, 40), int(rnd, 6, 26), 4);
    }
  },
  live(ctx, at, y, row, t, p, special, side) {
    if (hash(row, 13 + side) % 4 === 0) {
      const tx = at(54 + (hash(row, 19 + side) % 36), 1);
      if (Math.sin(t * 3 + row) > 0.3) R(ctx, p.twinkle, tx, y + (hash(row, 17) % 28));
    }
    if ((row + side) % 2) return;
    const pole = at(13, 2);
    R(ctx, p.pole, pole, y + 14, 2, 2);
    R(ctx, p.pole, at(4, 9), y + 14, 9, 1);
    glow(ctx, p.glow, at(1, 1), y + 15, 15);
    R(ctx, p.lampHead, at(2, 3), y + 14, 3, 1);
  },
  roadDecor(ctx, road, y, row, t, p) {
    const on = Math.sin(t * 4 + row) > -0.2;
    for (const x of [road.left + 1, road.right - 2]) R(ctx, on ? p.twinkle : p.edge, x, y + 4, 1, 1);
  },
};

const ART = { 'pho-co': PHO_CO, 'nga-tu': NGA_TU, 'lang-que': LANG_QUE, 'deo-nui': DEO_NUI, gara: GARA, 'dai-lo': DAI_LO, 'san-tap': SAN_TAP, 'cao-toc': CAO_TOC };
const MAP_SEED = Object.fromEntries(Object.keys(ART).map((id, i) => [id, i + 1]));
const palettes = new Map();

/** The colours of map `id`: `road`, `speck`, `lane`, `edge` for the road and its lanes, the rest for the roadside; `dark` gives the night look (Cao tốc đêm is night in both). */
function paletteOf(id, dark) {
  const key = `${id}|${dark}`;
  if (!palettes.has(key)) {
    const art = ART[id];
    const base = dark && !art.night ? Object.fromEntries(Object.entries(art.palette).map(([k, v]) => [k, nightOf(v)])) : art.palette;
    palettes.set(key, dark ? { ...base, ...art.dark } : base);
  }
  return palettes.get(key);
}

/** The road for `lanes` lanes of `laneW` pixels, centred in `w`: two pixels of shoulder each side hold the edge lines. */
function roadOf(w, lanes, laneW = 14) {
  const width = lanes * laneW + 4;
  const left = Math.round((w - width) / 2);
  return { left, right: left + width, lanes };
}

function tile(id, dark, side, kind, variant) {
  const key = `${id}|${dark}|${side}|${kind}|${variant}`;
  if (!tiles.has(key)) {
    const art = ART[id];
    const set = art.sides ? art.sides[side] : art;
    const canvas = document.createElement('canvas');
    canvas.width = TILE_W;
    canvas.height = TILE_H;
    const g = canvas.getContext('2d');
    if (side) { g.translate(TILE_W, 0); g.scale(-1, 1); }
    set[kind](g, paletteOf(id, dark), mulberry32(hash(MAP_SEED[id], side, kind.length, variant)));
    tiles.set(key, canvas);
  }
  return tiles.get(key);
}

/** Every tile row on screen: its index along the road (forward is up) and the y of its top. */
function rowsOf(scroll, h, size) {
  const rows = [];
  for (let row = Math.floor(scroll / size); row <= Math.floor((scroll + h) / size); row += 1) rows.push({ row, y: h - (row + 1) * size + scroll });
  return rows;
}

const speckles = new Map();
function speckle(p) {
  if (!speckles.has(p)) {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_H;
    canvas.height = TILE_H;
    const g = canvas.getContext('2d');
    const rnd = mulberry32(99);
    for (let i = 0; i < 40; i += 1) R(g, p.speck, Math.floor(rnd() * TILE_H), Math.floor(rnd() * TILE_H), rnd() < 0.3 ? 2 : 1, 1);
    speckles.set(p, canvas);
  }
  return speckles.get(p);
}

/** The road of map `id` between `road.left` and `road.right`: asphalt, edge lines, dashed lane lines, and the map's own markings (zebra crossings, start lines, cat's eyes) unless `plain` (a drive draws its own); call before `drawRoadside`. */
function drawRoad(ctx, id, scrollY, w, h, t, { road, dark, plain = false }) {
  const p = paletteOf(id, dark);
  const s = Math.round(scrollY);
  const width = road.right - road.left;
  R(ctx, p.road, road.left, 0, width, h);
  const texture = speckle(p);
  for (const { y } of rowsOf(s, h, TILE_H)) for (let x = road.left; x < road.right; x += TILE_H) ctx.drawImage(texture, 0, 0, Math.min(TILE_H, road.right - x), TILE_H, x, y, Math.min(TILE_H, road.right - x), TILE_H);
  R(ctx, p.edge, road.left + 1, 0, 1, h);
  R(ctx, p.edge, road.right - 2, 0, 1, h);
  const lane = (width - 4) / road.lanes;
  for (const { y } of rowsOf(s, h, DASH)) for (let i = 1; i < road.lanes; i += 1) R(ctx, p.lane, road.left + 2 + Math.round(i * lane) - 1, y, lane >= 18 ? 2 : 1, DASH / 2);
  const decor = !plain && ART[id].roadDecor;
  if (decor) for (const { row, y } of rowsOf(s, h, TILE_H)) decor(ctx, road, y, row, t, p);
}

/** Both roadsides of map `id` for a road scrolled `scrollY` pixels forward at `t` seconds: near tiles against the kerb, far tiles out to the canvas edge, then the moving bits (lanterns, traffic lights, lamps, mist, fireflies); `plain` leaves out the special rows (crossroads with their lights). */
function drawRoadside(ctx, id, scrollY, w, h, t, { road, dark, plain = false }) {
  const art = ART[id];
  const p = paletteOf(id, dark);
  const s = Math.round(scrollY);
  const edges = [road.left, road.right];
  for (const { row, y } of rowsOf(s, h, TILE_H)) {
    const special = !plain && Boolean(art.special?.(row));
    for (const side of [0, 1]) {
      const room = side ? w - road.right : road.left;
      for (let col = 0; col * TILE_W < room; col += 1) {
        const kind = (col ? 'far' : 'near') + (special ? 'Special' : '');
        const variant = hash(MAP_SEED[id], row, col, side) % VARIANTS;
        ctx.drawImage(tile(id, dark, side, kind, variant), side ? road.right + col * TILE_W : road.left - (col + 1) * TILE_W, y);
      }
      if (art.live) {
        const edge = edges[side];
        const at = side ? (offset) => edge + offset : (offset, width) => edge - offset - width;
        art.live(ctx, at, y, row, t, p, special, side);
      }
    }
  }
  art.overlay?.(ctx, w, h, t, s, road, p);
}

/** Road and roadsides together, the road centred with `lanes` lanes: for previews. */
function drawScene(ctx, id, scrollY, w, h, t, { lanes = 3, laneW, dark }) {
  const road = roadOf(w, lanes, laneW);
  drawRoad(ctx, id, scrollY, w, h, t, { road, dark });
  drawRoadside(ctx, id, scrollY, w, h, t, { road, dark });
  return road;
}
return { drawRoad, drawRoadside, drawScene };
})();
/** Ported from src/web/features/game/game-sprites.js (keep in step; generated, do not edit by hand): SIZE, bodyOf, riderGrid, drawGrid, spriteHtml, paintSprites. */
const SPRITES = (() => {
const { DEFAULTS, itemOf } = GARA;
/**
 * The goat of the logo on its bike as pixel art, drawn in code: a side portrait (`side`, facing right) and a view from above (`top`, riding up the page, trail behind);
 * on a vehicle model of Gara (ô tô con, xe tải, xe khách, xe kéo rơ moóc) the goat drives it, its head at the window, in the same two sizes.
 * A sprite is a grid of colours (null is see-through); each part gets a dark 1-pixel outline, then the grid is painted one canvas pixel per cell and scaled up by CSS.
 */

const SIZE = { side: { w: 36, h: 38 }, top: { w: 20, h: 60 } };
const HEADROOM = { side: 10, top: 0 };

const INK = '#1e1715';
const C = { fur: '#f4efe6', shade: '#cdbfab', horn: '#b08d5b', nose: '#e59a8c', hoof: '#5a4a3c', visor: '#8ecae6', tyre: '#2b2724', rim: '#8d969e', seat: '#3b2a22', light: '#ffe28a', metal: '#b8c0c8', dark: '#2b2724' };

const BIKES = {
  'xe-so': { body: '#c0392b', trim: '#8e2a20', r: 4 },
  'xe-ga': { body: '#2f7fd6', trim: '#e9eef2', r: 3 },
  'xe-dien': { body: '#2e9e57', trim: '#a7e3b9', r: 3 },
  'xe-co': { body: '#e9d8a6', trim: '#b8c0c8', r: 4 },
  'xe-cao': { body: '#e67e22', trim: '#f4efe6', r: 5 },
  'mo-to': { body: '#33414f', trim: '#d63a2f', r: 5 },
};

const OUTFITS = {
  'mu-do': { helmet: '#d63a2f' },
  'mu-vang': { helmet: '#f2c230' },
  'mu-xanh': { helmet: '#2f7fd6' },
  'ao-mua': { helmet: '#f2c230', coat: '#3fa34d' },
  'kinh-ram': { helmet: '#d63a2f', shades: true },
  khan: { helmet: '#2f7fd6', scarf: '#d63a2f' },
  'mu-ca-ham': { helmet: '#2b2724', full: true },
};

const TRAILS = { khong: () => {}, 'vet-khoi': smoke, 'vet-sao': stars, 'cau-vong': rainbow };

const grid = (w, h, top = 0) => ({ w, h, top, px: Array(w * h).fill(null) });

function set(g, x, y, c) {
  const row = y + g.top;
  if (x >= 0 && row >= 0 && x < g.w && row < g.h) g.px[row * g.w + x] = c;
}

function rect(g, x, y, w, h, c) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(g, x + i, y + j, c);
}

function disc(g, cx, cy, r, c) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(g, x, y, c);
}

function line(g, x0, y0, x1, y1, c, t = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) rect(g, Math.round(x0 + ((x1 - x0) * s) / steps), Math.round(y0 + ((y1 - y0) * s) / steps), t, t, c);
}

/** Draw one part on its own grid, ring it with ink, then lay it over `g`. */
function part(g, draw) {
  const layer = grid(g.w, g.h, g.top);
  draw(layer);
  const filled = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && layer.px[y * g.w + x];
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const c = layer.px[y * g.w + x] ?? (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1) ? INK : null);
      if (c) g.px[y * g.w + x] = c;
    }
  }
}

function sideWheel(g, cx, cy, r, knobby) {
  part(g, (l) => {
    disc(l, cx, cy, r, C.tyre);
    disc(l, cx, cy, r - 1.6, C.rim);
    disc(l, cx, cy, r - 2.6, C.tyre);
    set(l, cx, cy, C.metal);
    if (knobby) for (let a = 0; a < 8; a++) set(l, Math.round(cx + (r + 1) * Math.cos(a * 0.785)), Math.round(cy + (r + 1) * Math.sin(a * 0.785)), C.tyre);
  });
}

const SIDE_BODY = {
  'xe-so': (l, b) => { rect(l, 4, 14, 10, 3, b.body); rect(l, 13, 19, 6, 3, C.metal); line(l, 15, 18, 22, 12, b.body, 2); rect(l, 21, 11, 3, 8, b.body); rect(l, 3, 21, 8, 1, C.metal); },
  'xe-ga': (l, b) => { rect(l, 3, 13, 12, 6, b.body); rect(l, 4, 18, 10, 2, b.trim); rect(l, 14, 19, 8, 2, b.body); rect(l, 21, 10, 4, 10, b.body); rect(l, 22, 11, 2, 7, b.trim); },
  'xe-dien': (l, b) => { rect(l, 5, 14, 9, 2, b.body); rect(l, 11, 16, 7, 4, b.trim); rect(l, 12, 17, 5, 2, b.body); line(l, 17, 19, 23, 11, b.body, 2); rect(l, 22, 10, 2, 4, b.body); },
  'xe-co': (l, b) => { rect(l, 4, 14, 10, 3, b.body); rect(l, 13, 18, 6, 4, C.metal); line(l, 15, 17, 22, 12, b.trim, 2); rect(l, 20, 11, 4, 8, b.body); rect(l, 3, 20, 9, 2, C.metal); rect(l, 26, 15, 5, 3, b.trim); },
  'xe-cao': (l, b) => { rect(l, 2, 12, 12, 2, b.body); rect(l, 12, 16, 6, 4, C.metal); line(l, 12, 15, 22, 11, b.body, 2); rect(l, 25, 12, 6, 2, b.body); rect(l, 4, 15, 6, 1, C.metal); },
  'mo-to': (l, b) => { rect(l, 3, 13, 9, 3, b.body); rect(l, 4, 15, 6, 1, b.trim); rect(l, 11, 17, 9, 5, C.metal); rect(l, 13, 10, 9, 5, b.body); rect(l, 14, 11, 6, 1, b.trim); rect(l, 21, 8, 5, 9, b.body); rect(l, 2, 20, 10, 2, C.metal); },
};

const SIDE_SEAT = { 'xe-so': [10, 13], 'xe-ga': [9, 12], 'xe-dien': [10, 13], 'xe-co': [10, 13], 'xe-cao': [9, 11], 'mo-to': [9, 12] };

function sideBike(g, id) {
  const b = BIKES[id];
  const ground = SIZE.side.h - HEADROOM.side - 1;
  const [rear, front] = [[7, ground - b.r], [27, ground - b.r]];
  sideWheel(g, ...rear, b.r, id === 'xe-cao');
  sideWheel(g, ...front, b.r, id === 'xe-cao');
  part(g, (l) => {
    SIDE_BODY[id](l, b);
    line(l, 24, 8, front[0], front[1], C.metal, 1);
    const [sx, sy] = SIDE_SEAT[id];
    rect(l, sx - 5, sy, 10, 2, C.seat);
  });
}

function sideGoat(g, id, o) {
  const [sx, sy] = SIDE_SEAT[id];
  const body = o.coat ?? C.fur;
  part(g, (l) => {
    if (o.coat) rect(l, sx - 4, sy - 3, 3, 4, o.coat);
    rect(l, sx - 2, sy - 8, 6, 8, body);
    rect(l, sx + 1, sy - 2, 7, 3, body);
    rect(l, sx + 6, sy, 2, 5, C.fur);
    rect(l, sx + 6, sy + 5, 3, 1, C.hoof);
  });
  part(g, (l) => {
    rect(l, sx - 3, sy - 13, 3, 2, C.fur);
    rect(l, sx - 1, sy - 15, 7, 6, C.fur);
    rect(l, sx + 5, sy - 13, 4, 3, C.fur);
    set(l, sx + 8, sy - 12, C.nose);
    set(l, sx + 4, sy - 13, INK);
    rect(l, sx + 5, sy - 10, 2, 2, C.shade);
    if (o.shades) { rect(l, sx + 3, sy - 13, 4, 1, C.dark); rect(l, sx, sy - 13, 3, 1, C.dark); }
    if (o.scarf) { rect(l, sx - 2, sy - 9, 7, 2, o.scarf); rect(l, sx - 6, sy - 9, 4, 1, o.scarf); rect(l, sx - 7, sy - 8, 2, 1, o.scarf); }
  });
  part(g, (l) => {
    if (o.full) { rect(l, sx - 2, sy - 17, 9, 8, o.helmet); rect(l, sx - 1, sy - 18, 7, 1, o.helmet); rect(l, sx + 3, sy - 14, 5, 2, C.visor); }
    else { rect(l, sx - 2, sy - 17, 8, 3, o.helmet); rect(l, sx - 1, sy - 18, 6, 1, o.helmet); rect(l, sx + 5, sy - 15, 2, 1, o.helmet); }
  });
  part(g, (l) => { line(l, sx - 1, sy - 18, sx - 4, sy - 21, C.horn, 1); line(l, sx + 2, sy - 18, sx, sy - 22, C.horn, 1); });
}

function sideFront(g, id, o) {
  const [sx, sy] = SIDE_SEAT[id];
  part(g, (l) => {
    rect(l, 22, 7, 4, 1, C.metal);
    rect(l, 26, 8, 2, 2, C.light);
    line(l, sx + 2, sy - 7, 23, 8, o.coat ?? C.fur, 2);
  });
}

function topBike(g, id) {
  const b = BIKES[id];
  const knobby = id === 'xe-cao';
  part(g, (l) => {
    rect(l, 9, 1, 2, 2 + b.r, C.tyre);
    rect(l, 9, 30 - b.r - 2, 2, b.r + 2, C.tyre);
    if (knobby) for (let y = 1; y < 30; y += 2) if (y < 3 + b.r || y > 27 - b.r) { set(l, 8, y, C.tyre); set(l, 11, y, C.tyre); }
  });
  const wide = { 'xe-ga': 8, 'mo-to': 8, 'xe-cao': 4 }[id] ?? 6;
  part(g, (l) => {
    rect(l, 10 - wide / 2, 8, wide, 18, b.body);
    rect(l, 9, 10, 2, 14, b.trim);
    rect(l, 8, 5, 4, 2, C.light);
    rect(l, 8, 17, 4, 7, C.seat);
  });
}

function topGoat(g, o) {
  const body = o.coat ?? C.fur;
  part(g, (l) => {
    if (o.coat) rect(l, 5, 16, 10, 6, o.coat);
    rect(l, 5, 13, 10, 5, body);
    rect(l, 4, 9, 2, 5, body);
    rect(l, 14, 9, 2, 5, body);
    if (o.scarf) { rect(l, 6, 13, 8, 2, o.scarf); rect(l, 11, 15, 2, 6, o.scarf); }
  });
  part(g, (l) => {
    rect(l, 1, 8, 18, 2, C.metal);
    rect(l, 1, 8, 2, 2, C.dark);
    rect(l, 17, 8, 2, 2, C.dark);
  });
  part(g, (l) => {
    if (!o.full) { rect(l, 9, 9, 2, 3, C.fur); set(l, 9, 9, C.nose); set(l, 10, 9, C.nose); }
    rect(l, 5, 14, 2, 1, C.fur);
    rect(l, 13, 14, 2, 1, C.fur);
    disc(l, 9.5, 14, o.full ? 4 : 3.4, o.helmet);
    if (o.full) rect(l, 8, 10, 4, 1, C.visor);
    if (o.shades) rect(l, 7, 11, 6, 1, C.dark);
  });
  part(g, (l) => { line(l, 7, 16, 6, 19, C.horn); line(l, 12, 16, 13, 19, C.horn); });
}

/** A plume widening behind the tail row `t`, darker near the exhaust. */
function smoke(g, t) {
  [[10, t + 13, 3.6, '#d9d3ca'], [10, t + 9, 3, '#c9c2b8'], [10, t + 5, 2.2, '#b9b2a8'], [10, t + 2, 1.4, '#9c958b']].forEach(([x, y, r, c]) => disc(g, x, y, r, c));
}

function stars(g, t) {
  [[9, 2], [13, 5], [6, 7], [11, 10], [15, 12], [4, 12]].forEach(([x, y]) => { rect(g, x - 1, t + y, 3, 1, '#f2c230'); rect(g, x, t + y - 1, 1, 3, '#f2c230'); });
}

function rainbow(g, t) {
  ['#d63a2f', '#e67e22', '#f2c230', '#2e9e57', '#2f7fd6', '#7d4fc4'].forEach((c, i) => rect(g, 7 + i, t, 1, 14, c));
}

const GLASS = '#8ecae6';
const TAIL = '#d63a2f';

/** Each vehicle model: its type, body and trim colours and a `shape` the type's drawing reads (length, cargo). */
const MODELS = {
  sedan: { body: '#c0392b', trim: '#8e2a20', shape: { len: 26 } },
  hatchback: { body: '#2f7fd6', trim: '#1f5aa0', shape: { len: 22 } },
  suv: { body: '#2e9e57', trim: '#1f6e3c', shape: { len: 26, rack: true, tall: true } },
  'xe-7-cho': { body: '#b8c0c8', trim: '#7d868f', shape: { len: 30, tall: true } },
  'ban-tai': { body: '#e67e22', trim: '#5a4a3c', shape: { len: 30, bed: true } },
  'the-thao': { body: '#f2c230', trim: '#2b2724', shape: { len: 24, stripe: true, low: true } },
  'tai-nho': { body: '#2f7fd6', trim: '#b8c0c8', shape: { len: 32, cargo: 'open' } },
  'tai-thung': { body: '#e9eef2', trim: '#cdbfab', shape: { len: 38, cargo: 'box' } },
  'tai-ben': { body: '#e67e22', trim: '#8e5a2b', shape: { len: 36, cargo: 'tipper' } },
  'tai-cau': { body: '#f2c230', trim: '#5a4a3c', shape: { len: 38, cargo: 'crane' } },
  'tai-lanh': { body: '#e9eef2', trim: '#2f7fd6', shape: { len: 40, cargo: 'cold' } },
  'tai-nang': { body: '#c0392b', trim: '#7d868f', shape: { len: 42, cargo: 'box' } },
  'khach-16': { body: '#e9eef2', trim: '#7d868f', shape: { len: 32 } },
  'khach-29': { body: '#2f7fd6', trim: '#e9eef2', shape: { len: 36 } },
  'xe-buyt': { body: '#2e9e57', trim: '#f2c230', shape: { len: 42 } },
  'giuong-nam': { body: '#7d4fc4', trim: '#e9eef2', shape: { len: 42, tall: true } },
  'hai-tang': { body: '#d63a2f', trim: '#f2c230', shape: { len: 40, deck: true, tall: true } },
  'du-lich': { body: '#f2c230', trim: '#2b2724', shape: { len: 42 } },
  'dau-keo': { body: '#c0392b', trim: '#7d868f', shape: { len: 44, cargo: 'flat' } },
  'so-mi': { body: '#2f7fd6', trim: '#e9eef2', shape: { len: 44, cargo: 'box' } },
  container: { body: '#33414f', trim: '#e67e22', shape: { len: 44, cargo: 'container' } },
  'mooc-san': { body: '#2e9e57', trim: '#b8c0c8', shape: { len: 44, cargo: 'flat' } },
  'mooc-bon': { body: '#e9eef2', trim: '#b8c0c8', shape: { len: 44, cargo: 'tank' } },
  'mooc-xe': { body: '#e67e22', trim: '#2f7fd6', shape: { len: 44, cargo: 'cars' } },
};


/** The goat's head from above at (`x`, `y`): fur, the horns behind. */
function topHead(g, x, y) {
  part(g, (l) => { rect(l, x, y, 3, 3, C.fur); set(l, x + 1, y, C.nose); });
  part(g, (l) => { set(l, x - 1, y + 3, C.horn); set(l, x + 3, y + 3, C.horn); });
}

/** Cargo seen from above on a bed from `y` for `h` rows, `x` to `x + w`. */
function topCargo(l, kind, m, x, y, w, h) {
  const box = { open: C.metal, box: m.trim, cold: '#e9eef2', container: m.trim, tipper: m.trim, crane: C.metal, flat: C.metal, tank: m.trim, cars: C.metal }[kind];
  rect(l, x, y, w, h, box);
  if (kind === 'open' || kind === 'tipper') rect(l, x + 1, y + 1, w - 2, h - 2, kind === 'tipper' ? '#8e5a2b' : C.dark);
  if (kind === 'container') for (let r = y + 1; r < y + h; r += 3) rect(l, x, r, w, 1, C.dark);
  if (kind === 'cold') rect(l, x + 2, y, w - 4, 3, m.trim);
  if (kind === 'crane') line(l, x + w / 2, y + h - 2, x + w / 2, y + 2, '#f2c230', 2);
  if (kind === 'tank') { rect(l, x + 1, y, w - 2, h, m.trim); rect(l, x + w / 2 - 1, y + 2, 2, h - 4, C.metal); }
  if (kind === 'cars') for (let r = y + 1; r < y + h - 6; r += 9) rect(l, x + 2, r, w - 4, 7, ['#c0392b', '#2f7fd6', '#2e9e57'][(r - y) % 3]);
}

/** A model from above, nose up, on the 20 × 60 grid (its trail behind it). */
function topVehicle(g, id) {
  const m = MODELS[id];
  const type = itemOf(id).vehicle;
  const { len } = m.shape;
  const w = type === 'car' ? 12 : 16;
  const x = 10 - w / 2;
  const y = type === 'car' ? 4 : 1;
  part(g, (l) => {
    if (type === 'car') {
      rect(l, x, y, w, len, m.body);
      rect(l, x + 1, y + 5, w - 2, 3, GLASS);
      rect(l, x + 1, y + 8, w - 2, len - (m.shape.bed ? 18 : 12), m.trim);
      if (m.shape.bed) rect(l, x + 1, y + len - 10, w - 2, 9, C.dark);
      else rect(l, x + 1, y + len - 4, w - 2, 2, GLASS);
      if (m.shape.stripe) rect(l, 9, y, 2, len, INK);
      if (m.shape.rack) for (let r = y + 10; r < y + len - 6; r += 3) rect(l, x + 2, r, w - 4, 1, C.metal);
    } else if (type === 'bus') {
      rect(l, x, y, w, len, m.body);
      rect(l, x + 1, y + 1, w - 2, 3, GLASS);
      rect(l, x + 3, y + 6, w - 6, len - 9, m.shape.deck ? m.trim : C.metal);
      for (let r = y + 7; r < y + len - 3; r += 4) { set(l, x, r, GLASS); set(l, x + w - 1, r, GLASS); }
    } else {
      const cab = 10;
      rect(l, x + 1, y, w - 2, cab, m.body);
      rect(l, x + 2, y + 1, w - 4, 3, GLASS);
      const from = y + cab + (type === 'trailer' ? 2 : 0);
      if (type === 'trailer') rect(l, 9, y + cab, 2, 2, C.dark);
      topCargo(l, m.shape.cargo, m, x, from, w, len - (from - y));
    }
    rect(l, x, y, 2, 1, C.light);
    rect(l, x + w - 2, y, 2, 1, C.light);
    rect(l, x, y + len - 1, 2, 1, TAIL);
    rect(l, x + w - 2, y + len - 1, 2, 1, TAIL);
  });
  topHead(g, x + 2, y + (type === 'car' ? 9 : 4));
}

/** Cargo from the side over the bed from `x` for `w` columns, its floor at `y`. */
function sideCargo(l, kind, m, x, w, y) {
  if (kind === 'open') { rect(l, x, y - 3, w, 3, C.metal); return; }
  if (kind === 'tipper') { rect(l, x, y - 6, w, 6, m.trim); line(l, x, y - 6, x + w - 1, y - 8, '#8e5a2b', 2); return; }
  if (kind === 'crane') { rect(l, x, y - 3, w, 3, C.metal); line(l, x + w - 3, y - 3, x + 2, y - 12, '#f2c230', 2); return; }
  if (kind === 'flat') { rect(l, x, y - 2, w, 2, C.metal); return; }
  if (kind === 'tank') { rect(l, x, y - 9, w, 8, m.trim); rect(l, x + 1, y - 8, w - 2, 1, '#ffffff'); return; }
  if (kind === 'cars') { rect(l, x, y - 2, w, 2, C.metal); rect(l, x + 1, y - 6, 8, 4, '#c0392b'); rect(l, x + 11, y - 6, 8, 4, '#2f7fd6'); rect(l, x + 2, y - 12, 8, 4, '#2e9e57'); line(l, x, y - 7, x + w - 1, y - 7, C.metal); return; }
  rect(l, x, y - 12, w, 12, kind === 'cold' ? '#e9eef2' : m.trim);
  if (kind === 'container') for (let c = x + 1; c < x + w; c += 3) rect(l, c, y - 11, 1, 10, C.dark);
  if (kind === 'cold') rect(l, x + w - 3, y - 14, 3, 2, m.trim);
}

/** The goat's head at a side window, facing right: fur, nose, a horn over it. */
function sideHead(l, x, y) {
  rect(l, x, y, 4, 3, C.fur);
  set(l, x + 3, y + 1, C.nose);
  set(l, x + 2, y, INK);
  set(l, x, y - 1, C.horn);
}

/** A model from the side, facing right, on the 36 × 38 grid. */
function sideVehicle(g, id) {
  const m = MODELS[id];
  const type = itemOf(id).vehicle;
  const ground = SIZE.side.h - HEADROOM.side - 1;
  const r = 3;
  const wheels = { car: [8, 27], truck: [6, 14, 28], bus: [7, 28], trailer: [4, 10, 22, 30] }[type];
  part(g, (l) => {
    if (type === 'car') {
      const top = ground - (m.shape.tall ? 13 : m.shape.low ? 9 : 11);
      rect(l, 2, ground - 7, 32, 5, m.body);
      rect(l, 9, top, 17, ground - 7 - top, m.body);
      rect(l, 11, top + 1, 6, ground - 9 - top, GLASS);
      rect(l, 19, top + 1, 6, ground - 9 - top, GLASS);
      if (m.shape.bed) { rect(l, 2, ground - 9, 8, 2, m.trim); rect(l, 9, top, 2, ground - 7 - top, m.body); }
      if (m.shape.stripe) rect(l, 2, ground - 5, 32, 1, INK);
      if (m.shape.rack) rect(l, 10, top - 1, 15, 1, C.metal);
      rect(l, 33, ground - 6, 1, 2, C.light);
      rect(l, 2, ground - 6, 1, 2, TAIL);
      sideHead(l, 20, top + 2);
    } else if (type === 'bus') {
      const top = ground - (m.shape.tall ? 18 : 15);
      rect(l, 1, top, 34, ground - 2 - top, m.body);
      for (let x = 3; x < 30; x += 5) rect(l, x, top + 2, 4, 4, GLASS);
      if (m.shape.deck) for (let x = 3; x < 30; x += 5) rect(l, x, top + 8, 4, 3, GLASS);
      rect(l, 30, top + 2, 4, 7, GLASS);
      rect(l, 1, ground - 5, 34, 1, m.trim);
      rect(l, 34, ground - 4, 1, 2, C.light);
      sideHead(l, 30, top + 4);
    } else {
      const cab = type === 'trailer' ? 26 : 25;
      rect(l, cab, ground - 13, 34 - cab, 11, m.body);
      rect(l, cab + 4, ground - 12, 4, 4, GLASS);
      rect(l, 34, ground - 4, 1, 2, C.light);
      rect(l, 1, ground - 3, cab - 1, 1, C.dark);
      sideCargo(l, m.shape.cargo, m, 1, cab - (type === 'trailer' ? 3 : 1), ground - 3);
      sideHead(l, cab + 4, ground - 11);
    }
  });
  for (const x of wheels) sideWheel(g, x, ground - r, r, false);
}

/** True when `look.bike` is a vehicle model rather than a xe máy. */
const isModel = (bike) => Boolean(MODELS[bike]);

/** The body of `bike` in the top view, in grid rows and columns from the grid's middle: where its lights go. */
function bodyOf(bike) {
  if (!isModel(bike)) return { top: 1, bottom: 30, half: 7 };
  const car = itemOf(bike).vehicle === 'car';
  const top = car ? 4 : 1;
  return { top, bottom: top + MODELS[bike].shape.len, half: car ? 6 : 8 };
}

/** The colour grid of the goat riding `look` (`{ bike, outfit, trail }`; unknown ids fall back to the defaults; a vehicle model is driven, no outfit) in `view` (`side` or `top`). */
function riderGrid(view, look) {
  if (isModel(look.bike)) return vehicleGrid(view, look);
  const bike = BIKES[look.bike] ? look.bike : DEFAULTS.bike;
  const outfit = OUTFITS[look.outfit] ?? OUTFITS[DEFAULTS.outfit];
  const g = grid(SIZE[view].w, SIZE[view].h, HEADROOM[view]);
  if (view === 'side') {
    sideBike(g, bike);
    sideGoat(g, bike, outfit);
    sideFront(g, bike, outfit);
  } else {
    (TRAILS[look.trail] ?? TRAILS[DEFAULTS.trail])(g, bodyOf(bike).bottom);
    topBike(g, bike);
    topGoat(g, outfit);
  }
  return g;
}

function vehicleGrid(view, look) {
  const g = grid(SIZE[view].w, SIZE[view].h, HEADROOM[view]);
  if (view === 'side') sideVehicle(g, look.bike);
  else {
    (TRAILS[look.trail] ?? TRAILS[DEFAULTS.trail])(g, bodyOf(look.bike).bottom);
    topVehicle(g, look.bike);
  }
  return g;
}

/** Paint grid `g` on a 2D context at (`x`, `y`), `scale` canvas pixels a cell; for the runner, which draws on its own canvas. */
function drawGrid(context, g, x = 0, y = 0, scale = 1) {
  g.px.forEach((c, i) => {
    if (!c) return;
    context.fillStyle = c;
    context.fillRect(x + (i % g.w) * scale, y + Math.floor(i / g.w) * scale, scale, scale);
  });
}

/** The canvas of a sprite for the page's HTML; `paintSprites` draws it after render. */
function spriteHtml(view, look, className = '') {
  const { w, h } = SIZE[view];
  return `<canvas class="sprite sprite-${view} ${className}" width="${w}" height="${h}" data-sprite="${view}" data-bike="${look.bike}" data-outfit="${look.outfit}" data-trail="${look.trail ?? ''}" aria-hidden="true"></canvas>`;
}

/** Draw every sprite canvas under `root`. */
function paintSprites(root) {
  root.querySelectorAll('canvas[data-sprite]').forEach((canvas) => {
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(context, riderGrid(canvas.dataset.sprite, canvas.dataset));
  });
}
return { SIZE, bodyOf, riderGrid, drawGrid, spriteHtml, paintSprites };
})();
/** Ported from src/web/features/game/game-art.js (keep in step; generated, do not edit by hand): LANE, CAR_Y, readPalette, drawScene, PREVIEW_TARGET, fitCanvas, present. */
const RUN_ART = (() => {
/** Chạy Bằng Lái pixel art, drawn in code on a low-resolution canvas: the map's road and roadsides (`theme`), the drive's scenery (`drive`), the Đúng/Sai gates and the rider or vehicle (`rider`, `lights`). */

/** Width of one lane in low-resolution pixels; the road is `lanes × LANE` wide. */
const LANE = 28;
/** The low-resolution width the scene aims for, and the height it needs at least (about 55 m of road ahead of the car at `CAR_Y`); the page scales it up by a whole number. */
const TARGET_WIDTH = 128;
const TARGET_HEIGHT = 200;
/** Where the car stands, as a share of the field's height from the top: low, so most of the field is the road ahead. */
const CAR_Y = 0.7;
const ALARM_EDGE = 3;

const BANNER_OVERHANG = 6;
const PALETTE_VARS = ['gate', 'gate-ink', 'post', 'ok', 'bad', 'spark', 'bonus'];

/** The gate and spark colours from the `--g-*` custom properties of `element` (dark or light with the page theme). */
function readPalette(element) {
  const style = getComputedStyle(element);
  return Object.fromEntries(PALETTE_VARS.map((name) => [name, style.getPropertyValue(`--g-${name}`).trim()]));
}

const MARKS = {
  1: ['....#', '...#.', '#.#..', '.#...', '.....'],
  2: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
};

function mark(g, n, x, y) {
  MARKS[n].forEach((row, dy) => {
    for (let dx = 0; dx < 5; dx += 1) if (row[dx] === '#') g.fillRect(x + dx, y + dy, 1, 1);
  });
}

/** The Đúng/Sai gates across the road at height `y`, `gate.lanes` halves: ✓ on the left, ✕ on the right; after the answer the right gate turns `ok` and a wrong choice `bad`. */
function gates(g, palette, gate, left, width) {
  const laneWidth = width / gate.lanes;
  const y = Math.round(gate.y);
  g.fillStyle = palette.post;
  g.fillRect(left, y, Math.round(width), 2);
  for (let lane = 0; lane < gate.lanes; lane += 1) {
    const x = Math.round(left + lane * laneWidth);
    const n = lane + 1;
    g.fillStyle = palette.post;
    g.fillRect(x, y - 6, 2, 8);
    const plate = n === gate.right ? 'ok' : n === gate.chosen ? 'bad' : 'gate';
    const cx = Math.round(x + laneWidth / 2);
    g.fillStyle = palette[plate];
    g.fillRect(cx - 4, y - 9, 9, 9);
    g.fillStyle = palette['gate-ink'];
    mark(g, n, cx - 2, y - 7);
  }
  g.fillStyle = palette.post;
  g.fillRect(Math.round(left + width) - 2, y - 6, 2, 8);
}

/** The checkered Về đích banner over the gates at height `y`, wider than the road, on two tall posts. */
function banner(g, palette, y, left, width) {
  const top = Math.round(y) - 22;
  const [from, to] = [left - BANNER_OVERHANG, left + width + BANNER_OVERHANG];
  g.fillStyle = palette.post;
  g.fillRect(from - 1, top, 2, 24);
  g.fillRect(to - 1, top, 2, 24);
  for (let x = from; x < to; x += 2) {
    for (let row = 0; row < 3; row += 1) {
      g.fillStyle = ((x - from) / 2 + row) % 2 ? palette['gate-ink'] : palette.post;
      g.fillRect(x, top + row * 2, 2, 2);
    }
  }
}

/** Đường thưởng: the road washed in warm gold, a gold and cream checkered strip inside each edge scrolling with it. */
function bonusRoad(g, palette, left, right, h, scroll) {
  g.fillStyle = palette.bonus;
  g.fillRect(left, 0, right - left, h);
  const shift = Math.round(scroll) % 4;
  for (let y = shift - 4; y < h; y += 2) {
    for (const [col, x] of [left + 2, left + 4, right - 6, right - 4].entries()) {
      g.fillStyle = ((y - shift) / 2 + col) % 2 ? palette.gate : palette.post;
      g.fillRect(x, y, 2, 2);
    }
  }
}

/**
 * One frame of the run on the low-resolution context `g` (`w` × `h`).
 * `scene`: `{ scroll, roadWidth, lanes, bikeX, bikeY, gate: null | { y, lanes, right, chosen, finish }, sparks: [{ x, y, life }] (around the rider), bonus, palette, theme, drive, rider, lights }`.
 * `theme(g, scroll, w, h, t, road)` paints the map (road and roadsides) for `road` `{ left, right, lanes }`, washed gold with checkered edges when `bonus` (đường thưởng); `drive(g, road, t)` paints the drive's scenery and traffic on it;
 * `rider(g, x, y)` draws the rider or vehicle centred on (`x`, `y`) and `lights(g, x, y, t)` its lights; a gate with `finish` carries the Về đích banner;
 * `alarm` (0–1, optional) paints a frame of the `bad` colour round the field that fades with it (a fault).
 */
function drawScene(g, w, h, scene, t) {
  const { palette } = scene;
  const left = Math.round((w - scene.roadWidth) / 2);
  const right = left + Math.round(scene.roadWidth);
  scene.theme(g, scene.scroll, w, h, t, { left, right, lanes: scene.lanes });
  if (scene.bonus) bonusRoad(g, palette, left, right, h, scene.scroll);
  scene.drive?.(g, { left, right, lanes: scene.lanes }, t);
  if (scene.gate) gates(g, palette, scene.gate, left, right - left);
  if (scene.gate?.finish) banner(g, palette, scene.gate.y, left, right - left);
  scene.rider(g, scene.bikeX, scene.bikeY);
  scene.lights?.(g, scene.bikeX, scene.bikeY, t);
  g.fillStyle = palette.spark;
  for (const spark of scene.sparks) if (spark.life > 0) g.fillRect(Math.round(scene.bikeX + spark.x), Math.round(scene.bikeY + spark.y), 1 + Math.round(spark.life), 1 + Math.round(spark.life));
  if (scene.alarm > 0) alarm(g, palette.bad, w, h, scene.alarm);
}

function alarm(g, colour, w, h, strength) {
  g.globalAlpha = Math.min(1, strength);
  g.fillStyle = colour;
  g.fillRect(0, 0, w, ALARM_EDGE);
  g.fillRect(0, h - ALARM_EDGE, w, ALARM_EDGE);
  g.fillRect(0, 0, ALARM_EDGE, h);
  g.fillRect(w - ALARM_EDGE, 0, ALARM_EDGE, h);
  g.globalAlpha = 1;
}

/** The low-resolution size the start screen's preview aims for: a close-up of the car. */
const PREVIEW_TARGET = { width: 128, height: 90 };

/** Size `canvas` to its box in device pixels and give the low-resolution buffer it is scaled up from by a whole number, small enough for its width and its height (`target`, the run's by default). */
function fitCanvas(canvas, buffer, target = { width: TARGET_WIDTH, height: TARGET_HEIGHT }) {
  const ratio = devicePixelRatio || 1;
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  const scale = Math.max(1, Math.min(Math.floor(width / target.width), Math.floor(height / target.height)));
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  if (buffer.width !== Math.ceil(width / scale) || buffer.height !== Math.ceil(height / scale)) Object.assign(buffer, { width: Math.ceil(width / scale), height: Math.ceil(height / scale) });
  return { scale, ratio, w: buffer.width, h: buffer.height };
}

/** Copy the buffer onto the canvas at a whole-number scale, without smoothing, shifted `shake` pixels sideways. */
function present(canvas, buffer, scale, shake) {
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(buffer, Math.round(shake * scale), 0, buffer.width * scale, buffer.height * scale);
}
return { LANE, CAR_Y, readPalette, drawScene, PREVIEW_TARGET, fitCanvas, present };
})();
/** Ported from src/web/features/game/game-road-art.js (keep in step; generated, do not edit by hand): PX_PER_M, drawDrive, drawPassing, drawStreaks, drawCarLights. */
const ROAD_ART = (() => {
/**
 * Đường trường pixel art for Chạy Bằng Lái, drawn in code on the low-resolution canvas over the map's road: the commands' and situations' scenery
 * (traffic lights with their stop line and junction, zebra crossings with people, the main road a side road joins, junctions for turns, the hazard ahead, the finish bay),
 * the other cars (oncoming, the slower one to overtake, cross traffic), xe cùng chiều passing by, speed streaks, the warning triangle and the car's own lights. A metre is `PX_PER_M` pixels along the road.
 */

const PX_PER_M = 2.5;

const WHITE = '#f4f4ee';
const ASPHALT = '#4b4f59';
const POLE = '#2b2724';
const LAMP = { red: '#ff4a3d', green: '#4fe07a', off: '#3a3a3a' };
const AMBER = '#ffb52e';
const BRAKE = '#ff3b30';
const PEOPLE = ['#2f7fd6', '#e67e22', '#7d4fc4', '#2e9e57'];
const CARS = ['#e9eef2', '#2f7fd6', '#f2c230', '#2e9e57', '#c0392b'];
const CONE = '#f07a2a';
const SIGN = '#f2c230';
const PASSING = ['#d9d4c7', '#5a7fa8', '#c9a227', '#4f8a5b', '#8a8f96'];
const HELMETS = ['#f4f4ee', '#f2c230', '#2f7fd6', '#2e9e57'];
const STREAK = 'rgb(255 255 255 / .35)';
const STREAK_FROM = 25;

const R = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };

/** Another car seen from above, 10 × 18, nose up (or down when `down`), its middle on (`x`, `y`). */
function car(g, x, y, color, down = false) {
  const left = Math.round(x - 5);
  const top = Math.round(y - 9);
  R(g, POLE, left - 1, top + 1, 12, 17);
  R(g, color, left, top, 10, 18);
  R(g, '#8ecae6', left + 1, down ? top + 12 : top + 3, 8, 3);
  R(g, '#8ecae6', left + 1, down ? top + 3 : top + 14, 8, 1);
  R(g, WHITE, left, down ? top + 17 : top, 2, 1);
  R(g, WHITE, left + 8, down ? top + 17 : top, 2, 1);
}

/** A motorbike and its rider seen from above, 4 × 9, nose up, its middle on (`x`, `y`). */
function bike(g, x, y, color, helmet) {
  const left = Math.round(x - 2);
  const top = Math.round(y - 4);
  R(g, POLE, left + 1, top, 2, 9);
  R(g, color, left, top + 3, 4, 4);
  R(g, helmet, left + 1, top + 3, 2, 2);
  R(g, WHITE, left + 1, top, 2, 1);
}

/** A car crossing sideways, 16 × 8, its middle on (`x`, `y`). */
function crossCar(g, x, y, color) {
  R(g, POLE, Math.round(x - 8), Math.round(y - 3), 16, 8);
  R(g, color, Math.round(x - 8), Math.round(y - 4), 16, 8);
  R(g, '#8ecae6', Math.round(x - 3), Math.round(y - 3), 3, 6);
}

/** A person crossing, 3 × 5, walking `phase` (0–1). */
function person(g, x, y, color, phase) {
  R(g, '#f4d7b5', x, y, 2, 2);
  R(g, color, x - 1, y + 2, 4, 2);
  R(g, POLE, x + (phase < 0.5 ? -1 : 2), y + 4, 1, 1);
}

/** A band across the road and its sides from `y` for `h` rows: the asphalt of a crossing road. */
function crossRoad(g, scene, y, h) {
  R(g, ASPHALT, 0, y, scene.w, h);
  for (let x = 2; x < scene.w; x += 10) R(g, WHITE, x, Math.round(y + h / 2), 5, 1);
}

function zebra(g, scene, y, h) {
  for (let x = scene.left + 1; x < scene.right - 1; x += 4) R(g, WHITE, x, y, 2, h);
}

function stopLine(g, scene, y, dashed = false) {
  for (let x = scene.left + 2; x < scene.right - 2; x += dashed ? 4 : 1) R(g, WHITE, x, y, dashed ? 2 : 1, 2);
}

/** The traffic light at the right of the stop line: red or green. */
function trafficLight(g, scene, y, red) {
  const x = scene.right + 2;
  R(g, POLE, x + 1, y - 2, 2, 10);
  R(g, POLE, x - 1, y - 14, 6, 13);
  R(g, red ? LAMP.red : LAMP.off, x, y - 13, 4, 4);
  R(g, red ? LAMP.off : LAMP.green, x, y - 7, 4, 4);
}

/** The triangle of a warning sign (Nhường đường, the hazard), `size` wide, point down when `down`. */
function sign(g, x, y, size, color, down = false) {
  for (let row = 0; row < size / 2; row += 1) {
    const half = down ? size / 2 - row : row + 1;
    R(g, color, x - half, y + row, half * 2, 1);
  }
}

/** The white arrow painted in a lane before a turn: up then `side`. */
function turnArrow(g, x, y, side) {
  R(g, WHITE, x, y, 2, 10);
  const dx = side === 'left' ? -1 : 1;
  for (let i = 0; i < 4; i += 1) R(g, WHITE, x + dx * (i + 2), y + i - 1, 1, 3 - Math.min(2, i));
  R(g, WHITE, side === 'left' ? x - 3 : x + 2, y, 3, 2);
}

const laneX = (scene, lane) => scene.left + (lane + 0.5) * ((scene.right - scene.left) / scene.lanes);
const yOf = (scene, metre) => scene.carY - (metre - scene.distance) * PX_PER_M;

/** One command or situation, ahead, on or done, at its `line` (metres); `t` in seconds moves people and cross traffic unless `still`. */
function drawEvent(g, scene, event, t) {
  const y = Math.round(yOf(scene, event.line));
  const walk = scene.still ? 0.3 : (t % 1);
  if (event.id === 'light') {
    crossRoad(g, scene, y - 12 * PX_PER_M, 12 * PX_PER_M);
    zebra(g, scene, y - 3, 3);
    stopLine(g, scene, y + 1);
    trafficLight(g, scene, y, !event.done);
  } else if (event.id === 'pedestrian') {
    zebra(g, scene, y - 10, 9);
    stopLine(g, scene, y + 1);
    sign(g, scene.right + 4, y - 4, 6, '#2f7fd6');
    const crossing = event.done ? 0 : 3;
    for (let i = 0; i < crossing; i += 1) {
      const span = scene.right - scene.left + 8;
      const along = scene.still ? (i + 1) / 4 : ((t * 0.08 + i / 3) % 1);
      person(g, Math.round(scene.left - 4 + along * span), y - 9 + (i % 2) * 4, PEOPLE[i % PEOPLE.length], (walk + i / 3) % 1);
    }
  } else if (event.id === 'minorRoad') {
    crossRoad(g, scene, y - 12 * PX_PER_M, 12 * PX_PER_M - 1);
    stopLine(g, scene, y + 1, true);
    sign(g, scene.right + 5, y - 6, 8, WHITE, true);
    sign(g, scene.right + 5, y - 5, 6, '#d63a2f', true);
    if (!event.done) {
      const band = y - 6 * PX_PER_M;
      for (let i = 0; i < 2; i += 1) {
        const along = scene.still ? 0.3 + i * 0.4 : ((t * 0.35 + i / 2) % 1);
        crossCar(g, Math.round(along * (scene.w + 32) - 16), Math.round(band + (i ? 6 : -6)), CARS[i + 1]);
      }
    }
  } else if (event.id === 'turnLeft' || event.id === 'turnRight') {
    crossRoad(g, scene, y - 12 * PX_PER_M, 12 * PX_PER_M);
    const side = event.id === 'turnLeft' ? 'left' : 'right';
    turnArrow(g, Math.round(laneX(scene, side === 'left' ? 0 : scene.lanes - 1)), y + 8, side);
  } else if (event.id === 'hazard' && !event.done) {
    for (let x = scene.left + 4; x < scene.right - 4; x += 6) { R(g, CONE, x, y - 4, 3, 4); R(g, WHITE, x, y - 3, 3, 1); }
    sign(g, scene.right + 5, y - 12, 10, SIGN);
    R(g, POLE, scene.right + 4, y - 8, 2, 3);
    R(g, POLE, scene.right + 4, y - 4, 2, 1);
  } else if (event.id === 'finish') {
    const x = scene.right + 2;
    R(g, '#2f7fd6', x, y - 10, 7, 7);
    R(g, WHITE, x + 2, y - 9, 2, 5);
    R(g, WHITE, x + 4, y - 9, 1, 2);
    R(g, POLE, x + 3, y - 3, 1, 6);
    for (let row = 0; row < 2; row += 1) for (let c = 0; c < 6; c += 1) R(g, (c + row) % 2 ? WHITE : POLE, laneX(scene, scene.lanes - 1) - 6 + c * 2, y + row * 2, 2, 2);
  } else if (event.id === 'start') {
    for (let c = scene.left + 2; c < scene.right - 2; c += 2) R(g, ((c - scene.left) / 2) % 2 ? WHITE : POLE, c, y, 2, 2);
  }
}

/** The other cars of a command or situation: the oncoming one in the left lane, the slower one ahead to overtake. */
function drawTraffic(g, scene, event) {
  if (event.id === 'oncoming') {
    const metre = 2 * event.line - scene.distance;
    car(g, laneX(scene, 0), yOf(scene, metre), CARS[(event.seed ?? 0) % CARS.length], true);
  } else if (event.id === 'overtake') {
    const metre = event.from + 22 + 0.4 * (scene.distance - event.from);
    car(g, laneX(scene, event.lane ?? scene.lanes - 1), yOf(scene, metre), '#7d868f');
  }
}

/**
 * The scenery of the drive under the car: `scene` `{ w, h, left, right, lanes, carY, distance, still, events, triangles }`; each event `{ id, line, from, lane, done, seed }`
 * (`line` the metre of its stop line, junction or end; `done` once it is over), each triangle the metre a warning triangle was put down.
 */
function drawDrive(g, scene, t) {
  const shown = scene.events.filter((event) => Math.abs(yOf(scene, event.line) - scene.h / 2) < scene.h + 120);
  for (const event of shown) drawEvent(g, scene, event, t);
  for (const metre of scene.triangles) {
    const y = Math.round(yOf(scene, metre));
    sign(g, laneX(scene, scene.lanes - 1), y, 8, '#d63a2f');
    sign(g, laneX(scene, scene.lanes - 1), y + 2, 4, WHITE);
  }
  for (const event of shown) drawTraffic(g, scene, event);
}

/** Xe cùng chiều (from `stepTraffic`): each `{ metre, x (lane, fractional while it moves over), speed, kind, colour }`; a standing one shows its brake lights. */
function drawPassing(g, scene, cars) {
  const width = (scene.right - scene.left) / scene.lanes;
  for (const each of cars) {
    const x = scene.left + (each.x + 0.5) * width;
    const y = yOf(scene, each.metre);
    if (y < -20 || y > scene.h + 20) continue;
    const standing = each.speed < 1;
    if (each.kind === 'bike') {
      bike(g, x, y, PASSING[each.colour], HELMETS[each.colour % HELMETS.length]);
      if (standing) R(g, BRAKE, x - 1, y + 4, 2, 1);
    } else {
      car(g, x, y, PASSING[each.colour]);
      if (standing) { R(g, BRAKE, x - 5, y + 8, 2, 1); R(g, BRAKE, x + 3, y + 8, 2, 1); }
    }
  }
}

/** Faint streaks inside both road edges, faster than the road, from `STREAK_FROM` km/h on: the longer the faster. */
function drawStreaks(g, scene, kmh) {
  if (kmh < STREAK_FROM) return;
  const length = Math.round(kmh / 6);
  g.fillStyle = STREAK;
  for (let i = 0; i < 6; i += 1) {
    const y = Math.round((scene.distance * PX_PER_M * 1.8 + i * 47) % (scene.h + length)) - length;
    g.fillRect(i % 2 ? scene.left + 3 : scene.right - 4, y, 1, length);
  }
}

/** The car's lights around its box (`x` middle, `top` and `bottom` rows, `half` width): blinkers (blinking twice a second, steady when `still`), hazard lights, brake lights. */
function drawCarLights(g, { x, top, bottom, half }, { blinker, hazard, brake }, t, still) {
  const on = still || Math.floor(t * 4) % 2 === 0;
  const sides = hazard ? ['left', 'right'] : blinker ? [blinker] : [];
  if (on) for (const side of sides) {
    const bx = Math.round(side === 'left' ? x - half - 1 : x + half - 1);
    R(g, AMBER, bx, top + 1, 2, 2);
    R(g, AMBER, bx, bottom - 3, 2, 2);
  }
  if (brake) { R(g, BRAKE, Math.round(x - half + 1), bottom - 1, 3, 2); R(g, BRAKE, Math.round(x + half - 4), bottom - 1, 3, 2); }
}
return { PX_PER_M, drawDrive, drawPassing, drawStreaks, drawCarLights };
})();
/** Ported from src/web/features/game/game-traffic.js (keep in step; generated, do not edit by hand): newTraffic, blockedLanes, freeLane, stepTraffic. */
const TRAFFIC = (() => {
/**
 * Xe cùng chiều in Chạy Bằng Lái: decoration only, never a rule or a fault. Cars and motorbikes of the same direction come from behind (or from ahead when the learner is faster) and pass
 * in a lane that is free: never the learner's lane, the oncoming car's lane or the lane of the car to overtake; they move over when their lane is taken, keep their distance in a lane,
 * and wait before the line of a traffic light, a crossing, a give-way line or a hazard that is not over yet. Pure but for `stepTraffic` updating its list in place.
 */

const BEHIND = 40;
const AHEAD = 110;
const GAP = 10;
const HOLD = new Set(['light', 'pedestrian', 'minorRoad', 'hazard']);
const STOP_BEFORE = 5;
const LANE_SPEED = 1.6;
const LANES = 3;
const COLOURS = 5;

/** A new traffic list for a run, its own seeded `random`. */
const newTraffic = (random) => ({ cars: [], wait: 1.5, random });

/** The lanes no passing car may be in now: the learner's, lane 0 while a car comes the other way, the lane of the car to overtake. */
function blockedLanes(drive, events) {
  const blocked = new Set([drive.lane]);
  for (const event of events) {
    if (event.done) continue;
    if (event.id === 'oncoming') blocked.add(0);
    if (event.id === 'overtake' && event.lane !== undefined) blocked.add(event.lane);
  }
  return blocked;
}

/** The free lane nearest `lane`, or `lane` when every lane is taken. */
function freeLane(lane, blocked) {
  for (const delta of [0, 1, -1, 2, -2]) {
    const each = lane + delta;
    if (each >= 0 && each < LANES && !blocked.has(each)) return each;
  }
  return lane;
}

/** The metre a car must not pass: before the next line that holds it, or behind the next car in its lane (a little closer while that car moves on, never nearer than `GAP` once settled). */
function limitOf(car, cars, events) {
  let limit = Infinity;
  for (const event of events) {
    if (HOLD.has(event.id) && !event.done && event.line - STOP_BEFORE >= car.metre - 1) limit = Math.min(limit, event.line - STOP_BEFORE);
  }
  for (const other of cars) {
    if (other !== car && other.lane === car.lane && other.metre > car.metre) limit = Math.min(limit, other.metre - GAP + other.speed * 0.3);
  }
  return limit;
}

function spawn(traffic, drive, blocked) {
  const { random } = traffic;
  traffic.wait = 2.5 + random() * 4;
  const cruise = 9 + random() * 5;
  const lane = freeLane(Math.floor(random() * LANES), blocked);
  const behind = drive.speed / 3.6 < cruise - 1;
  const metre = drive.distance + (behind ? -BEHIND + 2 : AHEAD - 2);
  const kind = random() < 0.45 ? 'bike' : 'car';
  const colour = Math.floor(random() * COLOURS);
  if (blocked.has(lane) || traffic.cars.some((car) => car.lane === lane && Math.abs(car.metre - metre) < GAP * 1.5)) return;
  traffic.cars.push({ metre, lane, x: lane, speed: behind ? cruise : Math.max(0, drive.speed / 3.6 - 3), cruise: behind ? cruise : Math.max(0, drive.speed / 3.6 - 3), kind, colour });
}

/** Move the traffic on by `dt` seconds around `drive`, with `events` the scenery list on the road (`sceneryOf`). */
function stepTraffic(traffic, drive, events, dt) {
  const blocked = blockedLanes(drive, events);
  traffic.wait -= dt;
  if (traffic.wait <= 0) spawn(traffic, drive, blocked);
  const { cars } = traffic;
  for (let i = cars.length - 1; i >= 0; i -= 1) {
    const car = cars[i];
    if (!blocked.has(car.lane)) continue;
    car.lane = freeLane(car.lane, blocked);
    if (blocked.has(car.lane) || (car.lane !== car.x && Math.abs(car.metre - drive.distance) < GAP)) cars.splice(i, 1);
  }
  for (const car of cars) {
    const room = limitOf(car, cars, events) - car.metre;
    car.speed = Math.max(0, Math.min(car.cruise, room * 2));
    car.metre += car.speed * dt;
    const step = LANE_SPEED * dt;
    car.x += Math.max(-step, Math.min(step, car.lane - car.x));
  }
  for (let i = cars.length - 1; i >= 0; i -= 1) {
    const ahead = cars[i].metre - drive.distance;
    if (ahead > AHEAD || ahead < -BEHIND - 5) cars.splice(i, 1);
  }
  return traffic;
}
return { newTraffic, blockedLanes, freeLane, stepTraffic };
})();
/** Ported from src/web/features/game/game-drive.js (keep in step; generated, do not edit by hand): gearText, gearArrow, gearOffWords, gearWords, tipOf, metresLeft, bubbleKey, bubbleHtml, FINISH_PREVIEW, previewOf, previewHtml, idleWords, idleHtml, leadOf, startWords, faultWords, faultFlash, contextOf, contextHtml, controlsHtml, sceneryOf, pastAfter, speak, hush, isSituation. */
const DRIVE = (() => {
const GAME_WINDOW = 80;
const SCENE_LEAD = 60;
const SURPRISE_LEAD = 45;
const SETTLE_SECONDS = 10;
const MOVE_OFF_GEAR = 2;
const EDGE = 2;
const SITUATIONS = ['light', 'pedestrian', 'minorRoad', 'oncoming'];
const isSituation = (id) => SITUATIONS.includes(id);

/** The metres a plan entry stays on before its line or end: the rule set's `window`, else the game's (a surprise situation shows up later). */
function windowOf(road, entry) {
  if (entry.surprise) return SURPRISE_LEAD;
  return [...road.commands, ...road.situations].find((e) => e.id === entry.id)?.window ?? (isSituation(entry.id) ? SCENE_LEAD : GAME_WINDOW);
}
const GEAR_KMH = [0, 10, 20, 30, 40, 50];
const GEAR_SLACK = 10;
function gearAdvice({ gearbox, gear, speed, parked }) {
  if (gearbox !== 'manual' || parked || !gear) return null;
  const off = speed - GEAR_KMH[gear];
  if (Math.abs(off) <= GEAR_SLACK) return null;
  return off > 0 ? 'up' : 'down';
}/**
 * The drive of Chạy Bằng Lái on the page: the dashboard (speed, gear, blinkers, distance), the control bar and the context buttons, the bubble of the sát hạch viên's command or the situation ahead
 * with its first-time tip, the words read out, the voice, and the scenery list the canvas draws. Pure text and HTML builders but `speak`.
 */

const VIEW_AHEAD = 170;
const VIEW_BEHIND = 90;

const SHV = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M9 13l3 3 3-3"/></svg>';
/** The game's own line icons for the controls (dashboard symbols, original): blinkers, gears, brake, handbrake, belt, hazard lights, warning triangle, horn, high beam. */
const GLYPH = {
  blinkLeft: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5 6 12l10 7z"/></svg>',
  blinkRight: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l10 7-10 7z"/></svg>',
  gearDown: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6l5 5 5-5M7 13l5 5 5-5"/></svg>',
  gearUp: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18l5-5 5 5M7 11l5-5 5 5"/></svg>',
  brake: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M5 6a9 9 0 0 0 0 12M19 6a9 9 0 0 1 0 12M12 9v3.5M12 15v.5"/></svg>',
  handbrake: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M5 6a9 9 0 0 0 0 12M19 6a9 9 0 0 1 0 12M10.5 15.5v-7h2a2 2 0 0 1 0 4h-2"/></svg>',
  belt: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><path d="M7 21v-6a5 5 0 0 1 10 0v6M9 10.5l7 9"/></svg>',
  hazard: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10l-4 7h8z"/></svg>',
  triangle: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 16h16z"/><path d="M12 16v5M8 21h8"/></svg>',
  horn: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h4l10-5v14L7 14H3z"/><path d="M7 14l1 5h3l-1-4"/><path d="M20 9v6"/></svg>',
  flash: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 6a6 6 0 0 0 0 12z"/><path d="M14 8h7M14 12h7M14 16h7"/></svg>',
};
const WARN = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v4M12 17v.5"/></svg>';

/** The gear as the dashboard shows it: N or 1–5 (số sàn), P or D (số tự động), nothing on a xe máy. */
function gearText({ gearbox, gear }) {
  if (gearbox === 'manual') return gear ? String(gear) : 'N';
  if (gearbox === 'automatic') return gear ? 'D' : 'P';
  return '';
}

/** Seconds a gear must not fit the speed before the dashboard says so: a gear change the car is still catching up with is not shown. */
const GEAR_WARN_SECONDS = 1.5;

/** The arrow beside the gear when a manual gear has not fit the speed for `GEAR_WARN_SECONDS` (`gearAdvice`, game rule): ↑ to change up, ↓ to change down, else empty. */
const gearArrow = (drive) => (drive.gearSpeed >= GEAR_WARN_SECONDS ? { up: '↑', down: '↓' }[gearAdvice(drive)] : '') ?? '';

/** What the live region reads when the gear stops fitting the speed. */
const gearOffWords = (drive) => `Số ${drive.gear} không hợp ${Math.ceil(drive.speed)} km/h: ${gearAdvice(drive) === 'up' ? 'lên' : 'xuống'} số.`;

/** The names of the two gear buttons: Số − and Số + (on a xe máy: Chậm, Nhanh). */
const gearWords = (gearbox) => (gearbox === 'none' ? ['Chậm', 'Nhanh'] : ['Số −', 'Số +']);

const side = (dir) => (dir < 0 ? 'trái' : 'phải');

/** The short first-time line of how to do a command or situation with the controls on screen. */
function tipOf(event, gearbox, spec) {
  const [down, up] = gearWords(gearbox);
  const manual = gearbox === 'manual';
  const tips = {
    start: () => `Bấm Thắt dây, xi nhan ◁, Phanh tay (nhả) rồi ${up}${manual ? ` tới số ${spec.gear}` : ''}; vào làn rồi tắt xi nhan.`,
    gearUp: () => `Bấm ${up}${manual ? ` trong ${spec.window} m` : ''}: xe nhanh thêm.`,
    gearDown: () => `Bấm ${down}${manual ? ` trong ${spec.window} m` : ''}: xe chậm lại.`,
    overtake: () => 'Bấm Còi hoặc Pha, xi nhan ◁ rồi sang làn trái.',
    laneChange: () => `Bật xi nhan ${event.dir < 0 ? '◁' : '▷'} rồi sang một làn bên ${side(event.dir)}.`,
    turnLeft: () => 'Phanh nhẹ, xi nhan ◁, vào làn trái trước ngã tư.',
    turnRight: () => 'Phanh nhẹ, xi nhan ▷, vào làn phải trước ngã tư.',
    hazard: () => `Xi nhan ▷, dừng ở làn phải, ${down} về ${manual ? 'N' : 'P'}, Phanh tay, Đèn khẩn cấp, Đặt biển.`,
    finish: () => `Xi nhan ▷, ${manual ? 'giảm số, ' : ''}dừng ở làn phải, ${down} về ${manual ? 'N' : 'P'}, Phanh tay.`,
    light: () => 'Đèn đỏ: Phanh, dừng trước vạch, chờ đèn xanh.',
    pedestrian: () => 'Phanh, dừng trước vạch, chờ người đi bộ qua hết.',
    minorRoad: () => 'Phanh, dừng trước vạch, nhường xe trên đường chính.',
    oncoming: () => 'Phanh nhẹ, đi ở làn phải.',
  };
  return tips[event.id]();
}

/** The metres left to the end of an event's window (commands) or its line (situations), never below 0. */
const metresLeft = (event, distance) => Math.max(0, Math.round(event.to - distance));

/** The seconds left to drive off before the start's `late` fault, while the car has not left the line; null when the road has no such fault or the car has left. */
function startSeconds(event, drive) {
  const late = event.id === 'start' && !event.departed && drive.road.faults.find((f) => f.in === 'start' && f.check === 'late');
  return late ? Math.max(0, Math.ceil(late.seconds - (drive.time - event.issued))) : null;
}

/** The count of the bubble: seconds to finish a stop or to drive off, else the metres left to the end of the window or the line. */
function countOf(event, drive) {
  const settle = event.stop && drive.parked ? Math.max(0, Math.ceil(SETTLE_SECONDS - (drive.time - event.stop.at))) : null;
  if (settle !== null) return `làm xong trong <b>${settle}</b> giây`;
  const seconds = startSeconds(event, drive);
  if (seconds !== null) return `còn <b>${seconds}</b> giây`;
  const left = metresLeft(event, drive.distance);
  return left ? `${event.id === 'oncoming' ? 'gặp xe sau' : isSituation(event.id) ? 'vạch sau' : 'còn'} <b>${left}</b> m` : '';
}

/** What the bubble keys its redraw on: the event, its count, the blinker. */
const bubbleKey = (event, drive) => `${event.id}:${event.from}:${countOf(event, drive)}:${drive.blinker}`;

/** The bubble of the event that matters now (a command before a situation): icon, the verbatim name, the count, the blinker that is on, the tip the first times. */
function bubbleHtml(event, drive, tip) {
  const situation = isSituation(event.id);
  const count = countOf(event, drive);
  const blinker = drive.blinker ? `<span class="game-cmd-blink">Xi nhan ${drive.blinker === 'left' ? '◁' : '▷'} đang bật</span>` : '';
  return `<span class="game-cmd-ico" aria-hidden="true">${situation ? WARN : SHV}</span>
    <p class="game-cmd-text"><span class="game-cmd-who">${situation ? 'Tình huống' : 'Sát hạch viên'}</span> <b>${esc(event.name)}</b>${event.dir ? `<span class="game-cmd-dir">${event.dir < 0 ? '◁ sang trái' : 'sang phải ▷'}</span>` : ''}${count ? `<span class="game-cmd-m">${count}</span>` : ''}${blinker}${tip ? `<span class="game-cmd-tip">${esc(tip)}</span>` : ''}</p>`;
}

/** The finish command is announced this many metres ahead (game rule): its 5 m to signal are shorter than a reaction. */
const FINISH_PREVIEW = 50;

/** The plan's finish when it is within `FINISH_PREVIEW` metres and nothing else is on, else null. */
function previewOf(drive) {
  const next = drive.plan[drive.next];
  return next?.id === 'finish' && !drive.active.length && next.at - drive.distance <= FINISH_PREVIEW ? next : null;
}

/** The bubble that announces the finish command ahead: its name, the metres to it, what to get ready. */
function previewHtml(entry, drive) {
  const name = drive.road.commands.find((c) => c.id === 'finish').name;
  return `<span class="game-cmd-ico" aria-hidden="true">${SHV}</span>
    <p class="game-cmd-text"><span class="game-cmd-who">Sát hạch viên · sắp tới</span> <b>${esc(name)}</b><span class="game-cmd-m">sau <b>${metresLeft({ to: entry.at }, drive.distance)}</b> m</span><span class="game-cmd-tip">Chuẩn bị bật xi nhan ▷ ngay khi có lệnh.</span></p>`;
}

/** How to drive off a standing car: a gear up, or on a manual standing in gear 2 or above, back to gear 1 first (it does not move off in a high gear). */
function idleTip({ gearbox, gear }) {
  const [down, up] = gearWords(gearbox);
  return gearbox === 'manual' && gear >= MOVE_OFF_GEAR ? `Bấm ${down} về số 1 rồi ${up} để chạy.` : `Bấm ${up} (↑) để chạy.`;
}

/** The bubble while the car stands with nothing to do: how to drive off. */
const idleWords = (drive) => `Xe đang đứng. ${idleTip(drive)}`;
const idleHtml = (drive) => `<p class="game-cmd-text"><b>Xe đang đứng</b><span class="game-cmd-tip">${idleTip(drive)}</span></p>`;

/** The event the bubble shows: the newest command, else the newest situation, else none. */
const leadOf = (active) => [...active].reverse().find((e) => !isSituation(e.id)) ?? active.at(-1) ?? null;

/** What the live region reads when an event starts. */
const startWords = (event, tip) => `${isSituation(event.id) ? 'Tình huống' : 'Sát hạch viên'}: ${event.name}${event.dir ? `, sang ${side(event.dir)}` : ''}.${tip ? ` ${tip}` : ''}`;

/** A fault as read out: its cause, then its verbatim text and the points or Đình chỉ. */
const faultWords = (fault) => (fault.points === 'stop' ? `Đình chỉ: ${fault.cause}. ${fault.text}` : `Lỗi: ${fault.cause}. ${fault.text}, trừ ${fault.points} điểm`);

/** A fault in the flash: `−10 Vượt đèn đỏ` or `Đình chỉ: cause`. */
const faultFlash = (fault) => (fault.points === 'stop' ? `Đình chỉ: ${fault.cause}` : `−${fault.points} ${fault.cause}`);

/**
 * The context buttons the drive needs now, by id: Thắt dây and Phanh tay before the start, Phanh tay at a stop, Đèn khẩn cấp and Đặt biển cảnh báo at a hazard stop,
 * Còi and Pha at an overtake, the two lane buttons when a command or situation asks for a lane.
 */
function contextOf(drive) {
  const ids = new Set(drive.active.map((e) => e.id));
  const geared = drive.gearbox !== 'none';
  const stopping = ids.has('hazard') || ids.has('finish');
  const lanes = ['overtake', 'laneChange', 'turnLeft', 'turnRight', 'hazard', 'finish', 'oncoming'].some((id) => ids.has(id));
  return [
    geared && ids.has('start') && !drive.belt && 'belt',
    geared && (ids.has('start') ? drive.handbrake : stopping && drive.parked) && 'handbrake',
    (drive.hazard || ids.has('hazard')) && 'hazard',
    ids.has('hazard') && drive.parked && !drive.active.find((e) => e.id === 'hazard').triangle && 'triangle',
    ids.has('overtake') && 'horn',
    ids.has('overtake') && 'flash',
    lanes && drive.lane > 0 && !(ids.size === 1 && ids.has('oncoming')) && 'lane-left',
    lanes && drive.lane < EDGE && 'lane-right',
  ].filter(Boolean);
}

/** The icon a context button leads with. */
const glyphOf = (id) => ({ 'lane-left': ICON.left, 'lane-right': ICON.right })[id] ?? GLYPH[id];

const CONTEXT = {
  belt: ['B', 'Thắt dây'], handbrake: ['K', 'Phanh tay'], hazard: ['Z', 'Đèn khẩn cấp'], triangle: ['T', 'Đặt biển cảnh báo'], horn: ['H', 'Còi'], flash: ['F', 'Pha'],
  'lane-left': ['←', 'Sang làn trái'], 'lane-right': ['→', 'Sang làn phải'],
};

/** The context buttons; `pressed` for the toggles that are on. */
function contextHtml(ids, drive) {
  const release = drive.handbrake && drive.active.some((e) => e.id === 'start');
  const on = release ? { hazard: drive.hazard } : { handbrake: drive.handbrake, hazard: drive.hazard };
  const label = (id) => (id === 'handbrake' && release ? 'Nhả phanh tay' : CONTEXT[id][1]);
  return ids.map((id) => `<button class="game-ctx" data-act="${id}"${id in on ? ` aria-pressed="${on[id]}"` : ''}><span class="game-ctx-key" aria-hidden="true">${CONTEXT[id][0]}</span>${glyphOf(id)}<span>${label(id)}</span></button>`).join('');
}

/** The dashboard and the control bar under the road. */
function controlsHtml(drive) {
  const { gearbox } = drive;
  const [down, up] = gearWords(gearbox);
  return `<div class="game-dash" id="game-dash">
      <span class="game-blink" id="game-blink-left" aria-hidden="true">${GLYPH.blinkLeft}</span>
      <span class="game-dash-cell"><b id="game-kmh">0</b> km/h</span>
      ${gearbox === 'none' ? '' : `<span class="game-dash-cell game-gear${gearArrow(drive) ? ' off' : ''}" id="game-gear-cell"><span class="lbl-sm">Số</span> <b id="game-gear">${gearText(drive)}</b><span class="game-gear-hint" id="game-gear-hint" aria-hidden="true">${gearArrow(drive)}</span></span>`}
      <span class="game-dash-cell"><b id="game-metres">0</b> m</span>
      <span class="game-blink" id="game-blink-right" aria-hidden="true">${GLYPH.blinkRight}</span>
    </div>
    <div class="game-controls" role="group" aria-label="Điều khiển xe">
      <button data-act="blinker-left" aria-pressed="false" aria-label="Xi nhan trái">${GLYPH.blinkLeft}<span class="lbl" aria-hidden="true">Xi nhan</span></button>
      <button data-act="gear-down">${GLYPH.gearDown}<span class="lbl">${down}</span></button>
      <button data-act="brake" id="game-brake" aria-pressed="false">${GLYPH.brake}<span class="lbl">Phanh</span></button>
      <button data-act="gear-up">${GLYPH.gearUp}<span class="lbl">${up}</span></button>
      <button data-act="blinker-right" aria-pressed="false" aria-label="Xi nhan phải">${GLYPH.blinkRight}<span class="lbl" aria-hidden="true">Xi nhan</span></button>
    </div>`;
}

/**
 * The scenery the canvas draws for the drive now: the plan entries a little ahead (their line where they will be; a surprise is not seen before it comes), the events on, and `past` (events over, kept until well behind).
 * `lanes` remembers the lane of the car each overtake met first, by its start metre.
 */
function sceneryOf(drive, past, lanes) {
  const ahead = [];
  for (let i = drive.next; i < drive.plan.length && drive.plan[i].at <= drive.distance + VIEW_AHEAD; i += 1) {
    const entry = drive.plan[i];
    if (!entry.surprise) ahead.push({ id: entry.id, from: entry.at, line: entry.at + windowOf(drive.road, entry), done: false, seed: i });
  }
  const on = drive.active.map((e) => {
    if (e.id === 'overtake' && !lanes.has(e.from)) lanes.set(e.from, drive.lane);
    return { id: e.id, from: e.from, line: e.to, lane: lanes.get(e.from), done: false, seed: Math.round(e.from) };
  });
  return [...past.filter((e) => e.line > drive.distance - VIEW_BEHIND), ...on, ...ahead];
}

/** The past list after a frame: the events that were on and are over now, done. */
function pastAfter(past, before, after, distance) {
  const still = new Set(after.active.map((e) => `${e.id}:${e.from}`));
  const over = before.active.filter((e) => !still.has(`${e.id}:${e.from}`)).map((e) => ({ id: e.id, from: e.from, line: e.to, done: true, seed: Math.round(e.from) }));
  return [...past.filter((e) => e.line > distance - VIEW_BEHIND), ...over];
}

/** Read `text` aloud in a Vietnamese voice when the browser has one (one on the device first), then `done()`; true when it speaks, so the page plays a chime instead when it cannot. */
function speak(text, done) {
  const synth = globalThis.speechSynthesis;
  if (!synth) return false;
  const vietnamese = synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('vi'));
  const voice = vietnamese.find((v) => v.localService) ?? vietnamese[0];
  if (!voice) return false;
  synth.cancel();
  const said = new SpeechSynthesisUtterance(text);
  said.voice = voice;
  said.lang = voice.lang;
  said.onend = done;
  synth.speak(said);
  return true;
}

/** Stop reading aloud (pause, the end). */
const hush = () => globalThis.speechSynthesis?.cancel();
return { gearText, gearArrow, gearOffWords, gearWords, tipOf, metresLeft, bubbleKey, bubbleHtml, FINISH_PREVIEW, previewOf, previewHtml, idleWords, idleHtml, leadOf, startWords, faultWords, faultFlash, contextOf, contextHtml, controlsHtml, sceneryOf, pastAfter, speak, hush, isSituation };
})();
