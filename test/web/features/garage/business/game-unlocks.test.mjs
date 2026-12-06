import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogue, cleanStats, DEFAULTS, MODELS, gameStats, itemOf, KINDS, newlyUnlocked, nextLocked, pick, remaining, ruleText, selection, UNLOCKS, unlocked } from '../../../../../src/web/features/garage/business/game-unlocks.js';

const NONE = { totalRight: 0, bestScore: 0, dailyStreak: 0, mapsCleared: 0 };
const ALL = { totalRight: 1000, bestScore: 99999, dailyStreak: 30, mapsCleared: 6 };
const STARTERS = Object.values(DEFAULTS);

test('the catalogue: unique ids, known kinds and stats, one starting item per kind and it comes first', () => {
  assert.equal(new Set(UNLOCKS.map((item) => item.id)).size, UNLOCKS.length);
  for (const item of UNLOCKS) {
    assert.ok(KINDS.includes(item.kind));
    assert.ok(item.name);
    if (item.rule) assert.ok(Object.keys(cleanStats({})).includes(item.rule.stat) && item.rule.at > 0);
  }
  for (const kind of KINDS) assert.deepEqual(UNLOCKS.filter((item) => item.kind === kind && !item.rule).map((item) => item.id), [DEFAULTS[kind]]);
  assert.deepEqual(DEFAULTS, { bike: 'xe-so', outfit: 'mu-do', trail: 'khong' });
  assert.equal(itemOf('xe-ga').name, 'Xe ga');
  assert.equal(itemOf('nope'), null);
});

test('cleanStats: whole non-negative numbers, distinct map ids, anything else is 0', () => {
  for (const [input, expected] of [
    [null, { totalRight: 0, bestScore: 0, dailyStreak: 0, mapsCleared: 0 }],
    [[1, 2], { totalRight: 0, bestScore: 0, dailyStreak: 0, mapsCleared: 0 }],
    [{ totalRight: 12.7, bestScore: -5, dailyStreak: 'x', mapsCleared: ['pho', 'pho', 'deo', 3] }, { totalRight: 12, bestScore: 0, dailyStreak: 0, mapsCleared: 2 }],
    [{ totalRight: Infinity, bestScore: 300, dailyStreak: 4, mapsCleared: 'pho' }, { totalRight: 0, bestScore: 300, dailyStreak: 4, mapsCleared: 0 }],
  ]) assert.deepEqual(cleanStats(input), expected);
});

test('gameStats reads right, best, daily.longest and the maps cleared from the saved game', () => {
  const maps = { 'lang-que': { best: 900, cleared: true }, 'nga-tu': { best: 300, cleared: false }, 'deo-nui': { best: 2000, cleared: true }, nowhere: { best: 1, cleared: true } };
  assert.deepEqual(gameStats({ right: 40, best: 1200, daily: { longest: 3, streak: 1 }, maps }), { totalRight: 40, bestScore: 1200, dailyStreak: 3, mapsCleared: 2 });
  for (const game of [undefined, 'x', { daily: 'x' }, {}]) assert.deepEqual(gameStats(game), NONE);
});

test('remaining and unlocked follow each rule at its edge', () => {
  assert.deepEqual(unlocked(NONE), STARTERS);
  assert.deepEqual(unlocked(ALL), UNLOCKS.map((item) => item.id));
  for (const item of UNLOCKS.filter((i) => i.rule)) {
    const { stat, at } = item.rule;
    const just = (n) => ({ ...NONE, [stat]: n });
    assert.equal(remaining(item, just(at - 1)), 1, item.id);
    assert.equal(remaining(item, just(at)), 0, item.id);
    assert.ok(unlocked(just(at)).includes(item.id));
    assert.ok(!unlocked(just(at - 1)).includes(item.id));
  }
  assert.equal(remaining(itemOf('xe-so'), NONE), 0);
});

test('one clean 25-question first run (at most 9 450 points with early, finish and fuel bonuses, a map cleared) opens at most two items', () => {
  assert.deepEqual(newlyUnlocked({ totalRight: 25, bestScore: 9450, dailyStreak: 1, mapsCleared: 1 }, []), ['mu-vang', 'kinh-ram']);
});

test('newlyUnlocked: open items not yet seen, never a starting item; bad seen counts as none', () => {
  const stats = { ...NONE, totalRight: 60 };
  assert.deepEqual(newlyUnlocked(stats, []), ['xe-ga', 'mu-vang']);
  assert.deepEqual(newlyUnlocked(stats, ['mu-vang']), ['xe-ga']);
  assert.deepEqual(newlyUnlocked(stats, 'junk'), ['xe-ga', 'mu-vang']);
  assert.deepEqual(newlyUnlocked(NONE, null), []);
});

test('selection keeps open items of the right kind, else the default', () => {
  const stats = { ...NONE, totalRight: 60 };
  assert.deepEqual(selection(null, stats), DEFAULTS);
  assert.deepEqual(selection({ bike: 'xe-ga', outfit: 'mu-vang', trail: 'khong' }, stats), { bike: 'xe-ga', outfit: 'mu-vang', trail: 'khong' });
  assert.deepEqual(selection({ bike: 'mo-to', outfit: 'xe-ga', trail: 'nope' }, stats), DEFAULTS);
});

test('pick changes the kind of an open item; locked or unknown ids change nothing', () => {
  const stats = { ...NONE, totalRight: 60 };
  assert.deepEqual(pick({ bike: 'xe-so' }, 'xe-ga', stats), { ...DEFAULTS, bike: 'xe-ga' });
  assert.deepEqual(pick({ bike: 'xe-ga' }, 'mu-vang', stats), { ...DEFAULTS, bike: 'xe-ga', outfit: 'mu-vang' });
  assert.deepEqual(pick({ bike: 'xe-ga' }, 'mo-to', stats), { ...DEFAULTS, bike: 'xe-ga' });
  assert.deepEqual(pick(undefined, 'nope', stats), DEFAULTS);
});

test('ruleText says how to open an item', () => {
  for (const [id, text] of [
    ['xe-so', ''],
    ['xe-ga', 'Trả lời đúng 50 câu trong trò chơi'],
    ['mo-to', 'Đạt kỷ lục 20.000 điểm ở Chạy Bằng Lái'],
    ['xe-dien', 'Làm Thử thách hằng ngày 3 ngày liền'],
    ['xe-co', 'Về đích 2 bản đồ'],
  ]) assert.equal(ruleText(itemOf(id)), text, id);
});

const TYPES = ['car', 'truck', 'bus', 'trailer'];

test('each vehicle type has six models in the bike place, opened by the bikes\' rules in order, and the shared trails; outfits are for the xe máy only', () => {
  const bikes = UNLOCKS.filter((item) => item.kind === 'bike');
  const shared = UNLOCKS.filter((item) => item.kind === 'trail');
  assert.equal(new Set([...UNLOCKS, ...MODELS].map((item) => item.id)).size, UNLOCKS.length + MODELS.length);
  for (const type of TYPES) {
    const models = catalogue(type).filter((item) => item.kind === 'bike');
    assert.deepEqual(models.map((item) => item.rule), bikes.map((item) => item.rule), type);
    assert.ok(models.every((item) => item.vehicle === type && item.name && itemOf(item.id) === item));
    assert.deepEqual(catalogue(type).filter((item) => item.kind !== 'bike'), shared);
  }
  for (const vehicle of [undefined, 'motorbike', 'tractor']) assert.equal(catalogue(vehicle), UNLOCKS);
});

test('a vehicle type\'s Gara: its own models open, are new, are picked and stay valid; a model of another type falls back to the first', () => {
  const stats = { ...NONE, totalRight: 60 };
  assert.deepEqual(unlocked(NONE, 'car'), ['sedan', 'khong']);
  assert.deepEqual(newlyUnlocked(stats, [], 'car'), ['hatchback']);
  assert.deepEqual(selection(null, stats, 'bus'), { bike: 'khach-16', outfit: 'mu-do', trail: 'khong' });
  assert.deepEqual(selection({ outfit: 'mu-vang' }, stats, 'bus').outfit, 'mu-do', 'no outfit to pick off the xe máy');
  assert.deepEqual(selection({ bike: 'xe-ga' }, stats, 'car'), { bike: 'sedan', outfit: 'mu-do', trail: 'khong' });
  assert.deepEqual(pick({}, 'hatchback', stats, 'car'), { bike: 'hatchback', outfit: 'mu-do', trail: 'khong' });
  assert.deepEqual(pick({}, 'xe-ga', stats, 'car'), { bike: 'sedan', outfit: 'mu-do', trail: 'khong' });
  assert.deepEqual(pick({}, 'suv', stats, 'car'), { bike: 'sedan', outfit: 'mu-do', trail: 'khong' });
});

test('nextLocked: the locked item with the smallest share of its rule still needed, the first on a tie, never a starting item; null once all are open', () => {
  for (const [stats, want] of [
    [{ totalRight: 45 }, 'hatchback'],
    [{ dailyStreak: 6 }, 'vet-sao'],
    [{ mapsCleared: ['a', 'b', 'c', 'd'], totalRight: 60 }, 'cau-vong'],
    [{}, 'hatchback'],
    [{ totalRight: 1e6, bestScore: 1e6, dailyStreak: 1e6, mapsCleared: ['a', 'b', 'c', 'd', 'e'] }, null],
  ]) assert.equal(nextLocked(cleanStats(stats), 'car')?.id ?? null, want, JSON.stringify(stats));
});
