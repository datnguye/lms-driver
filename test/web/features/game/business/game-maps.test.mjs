import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLEAR_RIGHT, JOURNEY, MAPS, NIGHT_AFTER, clearTarget, findMap, isOpen, mapSigns, mapsOf, readMaps, recordMapRun } from '../../../../../src/web/features/game/business/game-maps.js';
import { dataIds, readData, signFixture } from '../../../../helpers.mjs';

const GROUPS = { 'cam-lai': 30, 'giao-nhau': 5, 'nguy-hiem': 6, 'cam-xe': 7, 'hieu-lenh': 40, 'chi-dan': 25 };
const signs = Object.entries(GROUPS).flatMap(([group, count], g) => Array.from({ length: count }, (_, k) => signFixture((g + 1) * 100 + k, { group, ...(g === 0 && k < 2 && { tricky: true }) })));
const B = { signs };
const NO_GARA = { signs: signs.filter((sign) => sign.group !== 'cam-xe').map(({ tricky, ...sign }) => sign) };

test('the catalogue: eight maps, Phố cổ first as Hành trình, unique ids', () => {
  assert.equal(MAPS.length, 8);
  assert.equal(MAPS[0].id, JOURNEY);
  assert.equal(new Set(MAPS.map((m) => m.id)).size, 8);
});

test('mapsOf: every group of signs on its own map, Hành trình over all, Cao tốc đêm over the ones easily mistaken', () => {
  assert.deepEqual(mapsOf(B).map(({ id, count, tricky }) => [id, count, tricky]), [
    ['pho-co', 113, false], ['nga-tu', 30, false], ['lang-que', 5, false], ['deo-nui', 6, false], ['gara', 7, false], ['dai-lo', 40, false], ['san-tap', 25, false], ['cao-toc', 2, true],
  ]);
  assert.deepEqual(mapsOf(B)[3], { id: 'deo-nui', name: 'Đèo núi', topic: 'Biển báo nguy hiểm', group: 'nguy-hiem', tricky: false, count: 6, target: 5 });
});

test('mapsOf leaves out a map without signs', () => {
  assert.deepEqual(mapsOf(NO_GARA).map((m) => m.id), MAPS.map((m) => m.id).filter((id) => !['gara', 'cao-toc'].includes(id)));
  assert.deepEqual(mapsOf({ signs: [] }), []);
});

test('lms-data/signs.json: every sign is on a map of its own group, and every map has signs for a full run', { skip: !dataIds.length }, () => {
  const real = { signs: readData('signs.json') };
  const groups = new Set(MAPS.map((map) => map.group).filter(Boolean));
  assert.ok(real.signs.every((sign) => groups.has(sign.group)));
  assert.deepEqual(mapsOf(real).map((map) => [map.id, map.target]), MAPS.map((map) => [map.id, CLEAR_RIGHT]));
});

for (const [count, target] of [[1, 1], [5, 4], [10, 8], [12, 10], [600, CLEAR_RIGHT]]) {
  test(`clearTarget(${count}) is ${target}`, () => assert.equal(clearTarget(count), target));
}

test('findMap: the map, or null for a stale id', () => {
  assert.equal(findMap(B, 'gara').count, 7);
  assert.equal(findMap(NO_GARA, 'gara'), null);
  assert.equal(findMap(B, 'nope'), null);
});

test('mapSigns: the group, all, or the ones easily mistaken', () => {
  assert.ok(mapSigns(B, findMap(B, 'dai-lo')).every((sign) => sign.group === 'hieu-lenh'));
  assert.equal(mapSigns(B, findMap(B, JOURNEY)).length, signs.length);
  assert.deepEqual(mapSigns(B, findMap(B, 'cao-toc')).map((sign) => sign.id), [100, 101]);
});

const cleared = (ids) => Object.fromEntries(ids.map((id) => [id, { best: 1, cleared: true }]));

for (const [name, record, open] of [
  ['nothing cleared', {}, false],
  ['two cleared', cleared(['nga-tu', 'gara']), false],
  ['played but not cleared does not count', { ...cleared(['nga-tu', 'gara']), 'dai-lo': { best: 9, cleared: false } }, false],
  ['Cao tốc đêm itself does not count', cleared(['nga-tu', 'gara', 'cao-toc']), false],
  [`${NIGHT_AFTER} cleared`, cleared(['nga-tu', 'gara', JOURNEY]), true],
]) {
  test(`isOpen Cao tốc đêm: ${name}`, () => assert.equal(isOpen(findMap(B, 'cao-toc'), record), open));
}

test('isOpen: every other map is open from the start', () => assert.ok(mapsOf(B).filter((m) => !m.tricky).every((m) => isOpen(m, {}))));

test('recordMapRun keeps the best score and clears at the target, never un-clears', () => {
  const map = findMap(B, 'lang-que');
  const first = recordMapRun({}, map, { score: 300, right: 3 });
  assert.deepEqual(first, { 'lang-que': { best: 300, cleared: false } });
  const second = recordMapRun(first, map, { score: 200, right: map.target });
  assert.deepEqual(second, { 'lang-que': { best: 300, cleared: true } });
  assert.deepEqual(recordMapRun(second, map, { score: 900, right: 0 }), { 'lang-que': { best: 900, cleared: true } });
  assert.deepEqual(first, { 'lang-que': { best: 300, cleared: false } }, 'the old record is untouched');
});

for (const [name, value, expected] of [
  ['missing', undefined, {}],
  ['an array', [], {}],
  ['a string', 'x', {}],
  ['good entries kept, extra fields dropped', { gara: { best: 5, cleared: true, x: 1 } }, { gara: { best: 5, cleared: true } }],
  ['unknown map dropped', { moon: { best: 5, cleared: true } }, {}],
  ['bad best dropped', { gara: { best: 'a', cleared: true } }, {}],
  ['bad cleared dropped', { gara: { best: 5, cleared: 1 } }, {}],
  ['null entry dropped', { gara: null }, {}],
]) {
  test(`readMaps: ${name}`, () => assert.deepEqual(readMaps(value), expected));
}
