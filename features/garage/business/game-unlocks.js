import { isTable } from '../../../core/business/catalog.js';
import { readMaps } from '../../game/business/game-maps.js';

/** Gara as pure functions: the bikes, outfits and trails the goat can use, what opens each one, and the learner's choice kept valid. */

export const KINDS = ['bike', 'outfit', 'trail'];

/** Every item; `rule` is null for the one each kind starts with, else `{ stat, at }`: open once the stat reaches `at`. */
export const UNLOCKS = [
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
export const MODELS = Object.entries(MODEL_NAMES).flatMap(([vehicle, names]) => names.map(([id, name], i) => ({ id, kind: 'bike', vehicle, name, rule: BIKES[i].rule })));

const byId = new Map([...UNLOCKS, ...MODELS].map((item) => [item.id, item]));
export const itemOf = (id) => byId.get(id) ?? null;

/** Gara for a vehicle type: its models and the trails every type shares; the outfits dress the goat on a xe máy only, so `motorbike` (or a type without models) has the bikes, outfits and trails. */
export function catalogue(vehicle = 'motorbike') {
  const models = MODELS.filter((item) => item.vehicle === vehicle);
  return models.length ? [...models, ...UNLOCKS.filter((item) => item.kind === 'trail')] : UNLOCKS;
}

const firstOf = (items, kind) => items.find((item) => item.kind === kind);
/** Đang dùng when nothing valid is saved: the first item of each kind. */
export const DEFAULTS = Object.fromEntries(KINDS.map((kind) => [kind, firstOf(UNLOCKS, kind).id]));
const defaultsOf = (items) => Object.fromEntries(KINDS.map((kind) => [kind, firstOf(items, kind)?.id ?? DEFAULTS[kind]]));

const count = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

/** The stats the rules read, from anything: a non-negative whole number each; `mapsCleared` counts distinct map ids. */
export function cleanStats(stats) {
  const ok = isTable(stats) ? stats : {};
  const maps = Array.isArray(ok.mapsCleared) ? new Set(ok.mapsCleared.filter((id) => typeof id === 'string')).size : 0;
  return { totalRight: count(ok.totalRight), bestScore: count(ok.bestScore), dailyStreak: count(ok.dailyStreak), mapsCleared: maps };
}

/** The stats from the saved `lms:<id>:game` object: `right` (right answers over all runs), `best`, `daily.longest`, the maps cleared in `maps`. */
export function gameStats(game) {
  const ok = isTable(game) ? game : {};
  const cleared = Object.entries(readMaps(ok.maps)).filter(([, entry]) => entry.cleared).map(([id]) => id);
  return cleanStats({ totalRight: ok.right, bestScore: ok.best, dailyStreak: isTable(ok.daily) ? ok.daily.longest : 0, mapsCleared: cleared });
}

/** How much more of the rule's stat (from `gameStats`) the item needs; 0 once open. */
export function remaining(item, stats) {
  return item.rule ? Math.max(0, item.rule.at - stats[item.rule.stat]) : 0;
}

/** Món tiếp ở Gara: the locked item of the `vehicle` type's catalogue nearest to open (the smallest share of its rule still needed; the first in the catalogue on a tie), or null when every item is open. */
export function nextLocked(stats, vehicle) {
  const share = (item) => remaining(item, stats) / item.rule.at;
  return catalogue(vehicle).filter((item) => remaining(item, stats)).reduce((best, item) => (!best || share(item) < share(best) ? item : best), null);
}

/** The ids open for these stats, in the order of the `vehicle` type's catalogue. */
export const unlocked = (stats, vehicle) => catalogue(vehicle).filter((item) => !remaining(item, stats)).map((item) => item.id);

/** Mới: items open now that are neither in `seen` (ids already shown) nor where every learner starts. */
export function newlyUnlocked(stats, seen, vehicle) {
  const known = new Set(Array.isArray(seen) ? seen : []);
  return unlocked(stats, vehicle).filter((id) => itemOf(id).rule && !known.has(id));
}

/** Đang dùng: the saved choice with each kind kept only when it names an open item of that kind in the `vehicle` type's catalogue, else that catalogue's first (an outfit outside the catalogue: the starting one). */
export function selection(saved, stats, vehicle) {
  const ok = isTable(saved) ? saved : {};
  const open = new Set(unlocked(stats, vehicle));
  const first = defaultsOf(catalogue(vehicle));
  return Object.fromEntries(KINDS.map((kind) => [kind, open.has(ok[kind]) && itemOf(ok[kind]).kind === kind ? ok[kind] : first[kind]]));
}

/** Chọn: put item `id` in its kind's place; an id unknown, locked or not in the `vehicle` type's catalogue changes nothing. */
export function pick(saved, id, stats, vehicle) {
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
export function ruleText(item) {
  return item.rule ? RULE_TEXT[item.rule.stat](item.rule.at) : '';
}
