import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signFixture } from '../../../../helpers.mjs';
import { addDays, cleanDaily, DAILY_QUESTIONS, dailyCheers, dailySigns, dailyStatus, mergeDaily, recordDaily, scoreDaily } from '../../../../../src/web/features/daily/business/game-daily.js';

const moduleOf = (sizes, id = 'b') => ({ id, signs: sizes.flatMap((size, g) => Array.from({ length: size }, (_, i) => signFixture((g + 1) * 100 + i, { group: `g${g + 1}` }))) });
const RUN = { score: 1200, right: 15, answered: 18 };
const day = (date, streak = 1, longest = streak) => ({ date, score: 900, right: 9, answered: 10, streak, longest });
const ids = (signs) => signs.map((sign) => sign.id);

test('dailySigns: 20 distinct signs, the same for a module and date, another set the next day or on another module', () => {
  const m = moduleOf([30, 30, 30, 30]);
  const today = dailySigns(m, '2026-12-05');
  assert.equal(today.length, DAILY_QUESTIONS);
  assert.equal(new Set(ids(today)).size, DAILY_QUESTIONS);
  assert.deepEqual(ids(dailySigns(m, '2026-12-05')), ids(today));
  assert.notDeepEqual(ids(dailySigns(m, '2026-12-06')), ids(today));
  assert.notDeepEqual(ids(dailySigns({ ...m, id: 'a1' }, '2026-12-05')), ids(today));
});

test('dailySigns: spread evenly across the groups; a small group runs out and the rest fill up; a tiny bank gives what it has', () => {
  const per = (picked, g) => picked.filter((sign) => sign.group === g).length;
  const even = dailySigns(moduleOf([30, 30, 30]), '2026-12-05');
  assert.ok(['g1', 'g2', 'g3'].every((g) => per(even, g) >= 6 && per(even, g) <= 7));
  const uneven = dailySigns(moduleOf([2, 30]), '2026-12-05');
  assert.deepEqual([uneven.length, per(uneven, 'g1')], [DAILY_QUESTIONS, 2]);
  assert.equal(dailySigns(moduleOf([3, 4]), '2026-12-05').length, 7);
});

test('addDays crosses months, years and leap days', () => {
  for (const [date, days, want] of [['2026-12-31', 1, '2027-01-01'], ['2026-03-01', -1, '2026-02-28'], ['2028-03-01', -1, '2028-02-29'], ['2026-12-05', 0, '2026-12-05']]) assert.equal(addDays(date, days), want);
});

test('cleanDaily keeps only the shape the page writes', () => {
  assert.deepEqual(cleanDaily({ ...day('2026-12-05'), extra: 1 }), day('2026-12-05'));
  for (const bad of [null, [], 'x', { ...day('2026-12-05'), date: 5 }, { ...day('2026-12-05'), date: '5/12/2026' }, { ...day('2026-12-05'), score: -1 }, { ...day('2026-12-05'), right: 1.5 },
    { ...day('2026-12-05'), right: 11 }, { ...day('2026-12-05'), streak: 0, longest: 0 }, day('2026-12-05', 3, 2)]) assert.equal(cleanDaily(bad), null);
});

test('dailyStatus: played today, the streak alive through yesterday, broken after a missed day', () => {
  const cases = [
    [undefined, { played: null, streak: 0, longest: 0 }],
    [day('2026-12-05', 4, 6), { played: day('2026-12-05', 4, 6), streak: 4, longest: 6 }],
    [day('2026-12-04', 4, 6), { played: null, streak: 4, longest: 6 }],
    [day('2026-12-03', 4, 6), { played: null, streak: 0, longest: 6 }],
  ];
  for (const [saved, want] of cases) assert.deepEqual(dailyStatus(saved, '2026-12-05'), want);
});

test('recordDaily: the first run of the day scores and grows the streak; a replay changes nothing', () => {
  const cases = [
    [undefined, { date: '2026-12-05', ...RUN, streak: 1, longest: 1 }],
    [day('2026-12-04', 4, 4), { date: '2026-12-05', ...RUN, streak: 5, longest: 5 }],
    [day('2026-12-03', 4, 9), { date: '2026-12-05', ...RUN, streak: 1, longest: 9 }],
    [day('2026-12-05', 2), day('2026-12-05', 2)],
    [day('2026-11-30', 1), { date: '2026-12-01', ...RUN, streak: 2, longest: 2 }, '2026-12-01'],
  ];
  for (const [saved, want, today = '2026-12-05'] of cases) assert.deepEqual(recordDaily(saved, today, RUN), want);
});

test('scoreDaily: the first answer saves the day and grows the streak once; each later answer only moves the score', () => {
  const FIRST = { score: 100, right: 1, answered: 1 };
  const started = scoreDaily(day('2026-12-04', 4, 6), '2026-12-05', FIRST);
  assert.deepEqual(started, { date: '2026-12-05', ...FIRST, streak: 5, longest: 6 });
  assert.deepEqual(scoreDaily(started, '2026-12-05', RUN), { date: '2026-12-05', ...RUN, streak: 5, longest: 6 });
  assert.deepEqual(scoreDaily(undefined, '2026-12-05', RUN), { date: '2026-12-05', ...RUN, streak: 1, longest: 1 });
});

test('mergeDaily: the later day wins with the longer longest; a missing side gives the other', () => {
  assert.deepEqual(mergeDaily(day('2026-12-04', 2, 8), day('2026-12-05', 3)), day('2026-12-05', 3, 8));
  assert.deepEqual(mergeDaily(day('2026-12-05', 3), day('2026-12-04', 2, 8)), day('2026-12-05', 3, 8));
  assert.deepEqual(mergeDaily(null, day('2026-12-04')), day('2026-12-04'));
  assert.deepEqual(mergeDaily(day('2026-12-04'), 'junk'), day('2026-12-04'));
  assert.equal(mergeDaily(undefined, undefined), null);
});

for (const [end, answered, right, cheers] of [['passed', 20, 16, true], ['failed', 20, 20, true], ['passed', 20, 15, false], ['passed', 19, 18, false], ['quit', 20, 18, false]]) {
  test(`dailyCheers: ${end}, ${right} right of ${answered} answered, ${cheers ? 'confetti' : 'no confetti'}`, () => assert.equal(dailyCheers({ end, answered, right }), cheers));
}
