import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLEAR_RIGHT, JOURNEY, MAPS, NIGHT_AFTER, canGate, clearTarget, findMap, isCombined, isOpen, mapQuestions, mapsOf, readMaps, recordMapRun, shownWrong } from '../../../../../src/web/features/game/business/game-maps.js';
import { dataIds, readData } from '../../../../helpers.mjs';

const SHORTS = ['Quy tắc giao thông', 'Văn hóa, đạo đức', 'Kỹ thuật lái', 'Cấu tạo, sửa chữa', 'Biển báo', 'Thế sa hình'];
const chapters = (shorts) => shorts.map((short, i) => ({ id: i + 1, short, name: short }));
const questions = (perChapter) => perChapter.flatMap((count, i) => Array.from({ length: count }, (_, k) => ({ id: (i + 1) * 100 + k, chapter: i + 1, critical: i === 0 && k < 2, options: ['a', 'b'], answer: 1 })));
const B = { chapters: chapters(SHORTS), questions: questions([30, 5, 6, 7, 40, 25]) };
const A1 = { chapters: chapters(SHORTS.filter((s) => !s.startsWith('Cấu tạo'))), questions: questions([30, 5, 6, 40, 25]) };
const NO_CRITICAL = { ...B, questions: B.questions.map((q) => ({ ...q, critical: false })) };

test('the catalogue: eight maps, Phố cổ first as Hành trình, unique ids', () => {
  assert.equal(MAPS.length, 8);
  assert.equal(MAPS[0].id, JOURNEY);
  assert.equal(new Set(MAPS.map((m) => m.id)).size, 8);
});

test('mapsOf b: every chapter on its own map, Hành trình over all, Cao tốc đêm over the critical questions', () => {
  assert.deepEqual(mapsOf(B).map(({ id, chapters: ids, count, critical }) => [id, ids, count, critical]), [
    ['pho-co', [1, 2, 3, 4, 5, 6], 113, false],
    ['nga-tu', [1], 30, false],
    ['lang-que', [2], 5, false],
    ['deo-nui', [3], 6, false],
    ['gara', [4], 7, false],
    ['dai-lo', [5], 40, false],
    ['san-tap', [6], 25, false],
    ['cao-toc', [1, 2, 3, 4, 5, 6], 2, true],
  ]);
  assert.deepEqual(mapsOf(B)[1], { id: 'nga-tu', name: 'Ngã tư thành phố', topic: 'Quy tắc giao thông', chapters: [1], critical: false, count: 30, target: 10 });
});

test('mapsOf leaves out a map without questions: a1 has no Gara, no critical questions means no Cao tốc đêm', () => {
  assert.ok(!mapsOf(A1).some((m) => m.id === 'gara'));
  assert.deepEqual(mapsOf(A1).find((m) => m.id === 'dai-lo').chapters, [4]);
  assert.ok(!mapsOf(NO_CRITICAL).some((m) => m.id === 'cao-toc'));
});

const COMBINED = ['Cả ba ý trên.', 'Cả hai ý trên.', 'Ý 1 và ý 2.', 'Ý 1 và ý 3.', 'Ý 2 và ý 3.', 'Cả ba biển.', 'Cả hai biển.', 'Cả ba vạch.', 'Cả ba xe.', 'Cả hai xe.', 'Cả bốn xe.', 'Cả ba hướng.', 'Cả bốn hướng.',
  'Cả hai xe đều đúng.', 'Cả 2 xe đều đúng.', 'Cả hai hướng đều được.', 'Cả ba vị trí A, B, C.', 'Tất cả các loại xe trên.', 'Tất cả các hướng trừ hướng 3.', 'Tất cả các hướng trừ hướng 4.'];
const SINGLE = ['Tất cả các xe phải dừng lại trước ngã tư, trừ những xe đã ở trong ngã tư được phép tiếp tục đi.', 'Cải tạo xe ô tô loại khác thành xe ô tô chở người.', 'Cản trở người, phương tiện tham gia giao thông.',
  'Xe con và xe tải, cả hai xe.', 'Chỉ xe tải.', 'Ý thức chấp hành pháp luật.', ''];
for (const option of COMBINED) test(`isCombined: «${option}» is đáp án gộp`, () => assert.equal(isCombined(option), true));
for (const option of SINGLE) test(`isCombined: «${option}» is not`, () => assert.equal(isCombined(option), false));

test('canGate: a question whose answer is đáp án gộp is never a gate; a đáp án gộp among the wrong ones is fine', () => {
  const q = { options: ['Chỉ xe con.', 'Chỉ xe tải.', 'Cả hai xe.'] };
  assert.deepEqual([1, 2, 3].map((answer) => canGate({ ...q, answer })), [true, true, false]);
});

for (const [name, options, answer, wrong] of [
  ['every plain wrong option', ['a', 'b', 'c'], 2, [1, 3]],
  ['never đáp án gộp', ['a', 'Cả hai ý trên.', 'c'], 1, [3]],
  ['never a picture item the answer also names', ['Biển 1.', 'Biển 2.', 'Biển 1 và biển 2.'], 3, []],
  ['nor part of a longer list', ['Hướng 1.', 'Hướng 1 và 4.', 'Hướng 1, 3 và 4.', 'Hướng 2.'], 3, [4]],
  ['but one naming another item is fine', ['Biển 1 và biển 3.', 'Biển 1 và biển 2.', 'Biển 2.'], 2, [1]],
  ['and numbers in plain text are not picture items', ['Đủ 55 tuổi đối với nam và nữ.', 'Đủ 57 tuổi đối với nam và đủ 55 tuổi đối với nữ.'], 2, [1]],
]) {
  test(`shownWrong: ${name}`, () => assert.deepEqual(shownWrong({ options, answer }), wrong));
}

test('mapsOf counts only the questions that can be gates, so the target is always reachable; a map with none is left out', () => {
  const combined = (q) => (q.chapter === 2 ? { ...q, options: ['a', 'Cả hai ý trên.'], answer: 2 } : q.chapter === 3 && q.id % 2 ? { ...q, options: ['Ý 1 và ý 2.', 'b'], answer: 1 } : q);
  const maps = mapsOf({ ...B, questions: B.questions.map(combined) });
  assert.equal(maps.find((m) => m.id === 'lang-que'), undefined);
  assert.deepEqual([maps.find((m) => m.id === 'deo-nui')].map(({ count, target }) => [count, target]), [[3, 3]]);
  assert.equal(maps[0].count, 113 - 5 - 3);
});

test('đáp án gộp in lms-data: exactly the options known to name others, in every bank a module reads', { skip: !dataIds.length }, () => {
  const banks = [...new Set(dataIds.map((id) => readData(id, 'module.json').bank ?? id))];
  const found = new Set(banks.flatMap((bank) => readData(bank, 'questions.json').flatMap((q) => q.options.filter(isCombined))));
  assert.deepEqual([...found].sort(), [...COMBINED].sort());
});

for (const [count, target] of [[1, 1], [5, 4], [10, 8], [12, 10], [600, CLEAR_RIGHT]]) {
  test(`clearTarget(${count}) is ${target}`, () => assert.equal(clearTarget(count), target));
}

test('findMap: the map, or null for a stale id', () => {
  assert.equal(findMap(B, 'gara').count, 7);
  assert.equal(findMap(A1, 'gara'), null);
  assert.equal(findMap(B, 'nope'), null);
});

test('mapQuestions: the chapter, all, or the critical ones', () => {
  assert.ok(mapQuestions(B, findMap(B, 'dai-lo')).every((q) => q.chapter === 5));
  assert.equal(mapQuestions(B, findMap(B, JOURNEY)).length, B.questions.length);
  assert.deepEqual(mapQuestions(B, findMap(B, 'cao-toc')).map((q) => q.id), [100, 101]);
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

test('isOpen: every other map is open from the start', () => assert.ok(mapsOf(B).filter((m) => !m.critical).every((m) => isOpen(m, {}))));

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
