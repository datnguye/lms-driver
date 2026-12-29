/** Bản đồ of Chạy Bằng Lái: each map is a place on the road with one group of the road signs (`sign.group`), Hành trình has them all, Cao tốc đêm the ones easily mistaken for another. */

export const JOURNEY = 'pho-co';
export const CLEAR_RIGHT = 10;
const CLEAR_SHARE = 0.8;
export const NIGHT_AFTER = 3;

export const MAPS = [
  { id: JOURNEY, name: 'Phố cổ', topic: 'Hành trình: mọi nhóm biển' },
  { id: 'nga-tu', name: 'Ngã tư thành phố', topic: 'Biển cấm đi, rẽ, vượt, dừng đỗ', group: 'cam-lai' },
  { id: 'lang-que', name: 'Làng quê', topic: 'Biển giao nhau, ưu tiên, đường hẹp', group: 'giao-nhau' },
  { id: 'deo-nui', name: 'Đèo núi', topic: 'Biển báo nguy hiểm', group: 'nguy-hiem' },
  { id: 'gara', name: 'Gara sửa xe', topic: 'Biển cấm theo loại xe, cỡ xe', group: 'cam-xe' },
  { id: 'dai-lo', name: 'Đại lộ biển báo', topic: 'Biển hiệu lệnh', group: 'hieu-lenh' },
  { id: 'san-tap', name: 'Sân tập', topic: 'Biển chỉ dẫn', group: 'chi-dan' },
  { id: 'cao-toc', name: 'Cao tốc đêm', topic: 'Biển dễ nhầm', tricky: true },
];

const signsOn = (map, signs) => signs.filter((sign) => (map.tricky ? sign.tricky : !map.group || sign.group === map.group));

/** Câu phải đúng trong một lượt để qua bản đồ: 10, or 80% of a smaller map. */
export const clearTarget = (count) => Math.min(CLEAR_RIGHT, Math.ceil(count * CLEAR_SHARE));

/** The maps a module can play, in catalogue order, each with the count of its signs and the right answers that clear it; a map without signs is left out. */
export function mapsOf({ signs }) {
  return MAPS.map((map) => {
    const count = signsOn(map, signs).length;
    return { tricky: false, ...map, count, target: clearTarget(count) };
  }).filter((map) => map.count);
}

/** The map `id` of a module, null when it has none (a stale link). */
export const findMap = (module, id) => mapsOf(module).find((map) => map.id === id) ?? null;

/** The signs a run on `map` draws from; give them to `startRun`. */
export const mapSigns = (module, map) => signsOn(map, module.signs);

/** Cao tốc đêm opens once NIGHT_AFTER other maps are cleared (its signs also ride in their own groups and in Hành trình); every other map is open. */
export function isOpen(map, record) {
  if (!map.tricky) return true;
  return Object.entries(record).filter(([id, entry]) => id !== map.id && entry.cleared).length >= NIGHT_AFTER;
}

/** `lms:<id>:game` › `maps` after a finished run on `map`: the best score kept, cleared once the run had `target` right answers. */
export function recordMapRun(record, map, { score, right }) {
  const was = record[map.id] ?? { best: 0, cleared: false };
  return { ...record, [map.id]: { best: Math.max(was.best, score), cleared: was.cleared || right >= map.target } };
}

/** Read a stored `maps` value, dropping anything malformed. */
export function readMaps(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const ids = new Set(MAPS.map((map) => map.id));
  return Object.fromEntries(Object.entries(value)
    .filter(([id, entry]) => ids.has(id) && Number.isFinite(entry?.best) && typeof entry?.cleared === 'boolean')
    .map(([id, { best, cleared }]) => [id, { best, cleared }]));
}
