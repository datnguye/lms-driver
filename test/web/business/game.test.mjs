import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FINISH_BONUS, ITEM_LEAD, ITEM_POINTS, LIVES, MAX_LEVEL, choose, cruiseDistance, cruisePeak, cruiseSeconds, cruiseSpeed, go, levelOf, multiplier, readSeconds, scrollFactor, startRun, steer, stopRun, streakAfterHit, tick } from '../../../src/web/business/game.js';
import { seeded } from '../../helpers.mjs';

const RESULT = 1.5;
const WRONG = 3.5;
const NO_HISTORY = { questions: [], seen: new Map() };
const question = (id, lanes, { answer = 1, critical = false, image = null, text = 'x'.repeat(48) } = {}) => ({ id, chapter: 1, text, options: Array.from({ length: lanes }, () => ''), answer, critical, image });
const QUESTIONS = [question(1, 2), question(2, 3, { answer: 2 }), question(3, 4, { answer: 4, critical: true }), question(4, 3)];
const IN_ORDER = { questions: [], seen: new Map([[2, 1], [3, 2], [4, 3]]) };
const run = (overrides = {}) => startRun({ questions: QUESTIONS, report: IN_ORDER, criticalFails: true, untimed: false, random: seeded(1), ...overrides });
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`);

/** Drive the run to the read phase of its current question. */
const toRead = (r) => tick(r, r.clock);
/** Tap option `option` twice: the first steers to its lane, the second (in that lane) goes. */
const pick = (r, option) => choose(choose(r, option), option);
/** The gate of the right judgement of the current question: Đúng (1) when the shown option is the answer, else Sai (2). */
const rightOf = (r) => (r.shown[r.index] === r.order[r.index].answer ? 1 : 2);
const wrongOf = (r) => 3 - rightOf(r);
/** Judge the current question right or wrong, from wherever the run is, and return to the next read phase unless it ended. */
const answerWith = (r, right) => {
  const reading = r.phase === 'read' ? r : toRead(r);
  const answered = pick(reading, right ? rightOf(reading) : wrongOf(reading));
  return answered.end ? answered : toRead(tick(answered, answered.clock));
};

const twoOptions = { ...question(1, 2, { text: 'x'.repeat(138) }), options: ['x'.repeat(12), 'x'.repeat(500)] };
for (const [name, q, shown, level, seconds] of [
  ['a short question floors at 5 s', question(1, 2, { text: '' }), 1, 1, 5],
  ['48 characters still read 5 s', question(1, 2), 1, 1, 5],
  ['150 characters take 10 s', question(1, 2, { text: 'x'.repeat(150) }), 1, 1, 10],
  ['an image adds 1.5 s', question(1, 2, { text: 'x'.repeat(150), image: 'a.webp' }), 1, 1, 11.5],
  ['a long question caps at 40 s', question(1, 2, { text: 'x'.repeat(991) }), 1, 1, 40],
  ['only the shown option counts towards the length', twoOptions, 1, 1, 10],
  ['a longer shown option reads longer', twoOptions, 2, 1, 40],
  ['level 2 reads 97%', question(1, 2, { text: 'x'.repeat(150) }), 1, 2, 9.7],
  ['level 6 reads 85%', question(1, 2, { text: 'x'.repeat(150) }), 1, 6, 8.5],
  ['level 10 stays at 85%', question(1, 2, { text: 'x'.repeat(150) }), 1, 10, 8.5],
]) {
  test(`readSeconds: ${name}`, () => close(readSeconds(q, shown, level), seconds));
}

for (const [answered, level] of [[0, 1], [4, 1], [5, 2], [49, 10], [50, 10], [500, MAX_LEVEL]]) {
  test(`levelOf(${answered}) is ${level}`, () => assert.equal(levelOf(answered), level));
}

for (const [level, cruise, scroll] of [[1, 3, 1], [4, 2.5, 1.2], [10, 1.5, 1.6]]) {
  test(`level ${level} cruises ${cruise} s and scrolls ×${scroll}`, () => {
    close(cruiseSeconds(level), cruise);
    close(scrollFactor(level), scroll);
  });
}

test('cruising never drops under 1.5 s', () => assert.equal(cruiseSeconds(20), 1.5));

test('the cruise eases from ×1 to its peak mid-cruise and back, and its distance is the integral of its speed', () => {
  for (const [elapsed, speed] of [[0, 1], [1.5, 3], [3, 1], [0.75, 2]]) close(cruiseSpeed(elapsed, 3, 3), speed);
  close(cruiseDistance(0, 3, 3), 0);
  close(cruiseDistance(3, 3, 3), 6);
  close(cruiseDistance(1.5, 3, 1), 1.5);
  const steps = 3000;
  let sum = 0;
  for (let i = 0; i < steps * ITEM_LEAD; i += 1) sum += cruiseSpeed(((i + 0.5) * 3) / steps, 3, 2.5) * (3 / steps);
  assert.ok(Math.abs(sum - cruiseDistance(3 * ITEM_LEAD, 3, 2.5)) < 1e-3);
});

for (const [name, distance, seconds, peak] of [['a short road keeps ×1', 1, 3, 1], ['a tall road peaks ×6', 100, 1.5, 6]]) {
  test(`cruisePeak: ${name}`, () => assert.equal(cruisePeak(distance, seconds), peak));
}

test('cruisePeak: in between, the road covers the distance exactly while the item comes', () => {
  const peak = cruisePeak(5, 3);
  assert.ok(peak > 2 && peak < 4);
  close(cruiseDistance(3, 3, peak) - cruiseDistance(3 - 3 * ITEM_LEAD, 3, peak), 5);
});

for (const [streak, after] of [[0, 0], [2, 0], [3, 0], [5, 0], [6, 3], [9, 3]]) {
  test(`hitting an obstacle on a streak of ${streak} leaves ${after}: the multiplier one step down`, () => assert.equal(streakAfterHit(streak), after));
}

for (const [streak, times] of [[0, 1], [1, 1], [2, 1], [3, 2], [5, 2], [6, 3], [10, 3]]) {
  test(`multiplier(${streak}) is ×${times}`, () => assert.equal(multiplier(streak), times));
}

test('startRun: every question once, weak questions first, then the least answered, reproducible by seed', () => {
  const report = { questions: [{ question: QUESTIONS[3] }], seen: new Map([[4, 3], [1, 2], [3, 1]]) };
  const order = run({ report }).order.map((q) => q.id);
  assert.deepEqual(order, [4, 2, 3, 1]);
  const shuffled = run({ report: NO_HISTORY, random: seeded(7) }).order.map((q) => q.id);
  assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4]);
  assert.deepEqual(run({ report: NO_HISTORY, random: seeded(7) }).order, run({ report: NO_HISTORY, random: seeded(7) }).order);
  assert.deepEqual([...new Set(run().order.map((q) => q.options.length))].sort(), [2, 3, 4]);
});

test('startRun: a fixed order (Thử thách hằng ngày) is kept as given and read from its first question', () => {
  const fixed = [QUESTIONS[2], QUESTIONS[0]];
  const r = run({ order: fixed });
  assert.deepEqual(r.order, fixed);
  assert.deepEqual(run({ order: fixed, random: seeded(9) }).order, fixed);
  assert.equal(r.read, readSeconds(QUESTIONS[2], r.shown[0], 1));
});

for (const [name, random, shown] of [['under one half the right option', 0.2, 4], ['else the first wrong one', 0.5, 2], ['or the last wrong one', 0.99, 3]]) {
  test(`startRun: each gate shows ${name}`, () => {
    const four = question(1, 4, { answer: 4 });
    four.options = ['a', 'b', 'c', 'd'];
    const answer2 = { ...four, id: 2, answer: 2 };
    const r = run({ order: [four, answer2], random: () => random });
    assert.deepEqual(r.shown, [shown, random < 0.5 ? 2 : [1, 3, 4][Math.floor(random * 3)]]);
  });
}

test('startRun: the shown options come from the seed, about half of them the right one', () => {
  const many = Array.from({ length: 400 }, (_, i) => question(i + 1, 4, { answer: 1 + (i % 4) }));
  const shown = run({ order: many, random: seeded(3) }).shown;
  assert.deepEqual(shown, run({ order: many, random: seeded(3) }).shown);
  const right = shown.filter((n, i) => n === many[i].answer).length;
  assert.ok(right > 160 && right < 240, `${right} of 400`);
  assert.ok(shown.every((n, i) => n >= 1 && n <= many[i].options.length));
});

test('startRun: three lanes, the middle one, three helmets, cruising toward the first question', () => {
  const r = run();
  assert.deepEqual({ ...r, order: undefined, shown: undefined, plan: undefined }, {
    order: undefined, shown: undefined, plan: undefined, items: [], met: null, index: 0, phase: 'cruise', clock: 3, read: readSeconds(r.order[0], r.shown[0], 1), lane: 1, picked: null, lanes: 3, level: 1, lives: LIVES, score: 0, streak: 0, bestStreak: 0,
    answered: 0, right: 0, missed: [], last: null, end: null, untimed: false, criticalFails: true, target: null,
  });
  assert.equal(run({ untimed: true }).read, Infinity);
});

test('steer keeps the lane on the road and forgets the picked option', () => {
  const r = run();
  const picked = choose(toRead(r), 1);
  assert.deepEqual([picked.picked, steer(picked, 1).picked], [1, null]);
  assert.equal(steer(r, -1).lane, 0);
  assert.equal(steer(steer(r, -1), -1).lane, 0);
  assert.equal(steer(steer(r, 1), 1).lane, 2);
  assert.equal(stopRun(r).lane, steer(stopRun(r), 1).lane, 'no steering once over');
});

test('the road narrows to the two gates, Đúng and Sai, for every question and widens back between them; the bike moves to the rightmost lane that is left', () => {
  const cruising = steer(run({ questions: [question(1, 4), question(2, 2)] }), 1);
  assert.deepEqual([cruising.lanes, cruising.lane], [3, 2]);
  const reading = steer(toRead(cruising), 1);
  assert.deepEqual([reading.phase, reading.lanes, reading.lane], ['read', 2, 1]);
  const between = tick(go(reading), WRONG);
  assert.deepEqual([between.phase, between.lanes], ['cruise', 3]);
  assert.equal(toRead(between).lanes, 2);
});

test('tick moves cruise → read → result → cruise on time, and the clock counts down', () => {
  const r = run();
  assert.equal(tick(r, 1).clock, 2);
  const arrived = tick(r, 3);
  const reading = steer(arrived, wrongOf(arrived) === 1 ? -1 : 1);
  assert.deepEqual([reading.phase, reading.clock], ['read', reading.read]);
  assert.equal(tick(reading, 1).clock, reading.read - 1);
  const result = tick(reading, reading.read);
  assert.deepEqual([result.phase, result.clock, result.answered], ['result', WRONG, 1]);
  assert.equal(tick(result, RESULT).phase, 'result');
  const next = tick(result, WRONG);
  assert.deepEqual([next.phase, next.index, next.clock, next.read], ['cruise', 1, 3, readSeconds(next.order[1], next.shown[1], 1)]);
});

test('when the reading time runs out the lane the bike is in is the judgement, with no early bonus', () => {
  const reading = toRead(run({ random: () => 0.2 }));
  const timedOut = tick(steer(reading, -1), reading.read + 5);
  assert.deepEqual(timedOut.last, { id: 1, shown: 1, said: 1, right: true, points: 100, critical: false, finish: 0 });
});

for (const [name, random, said, right] of [
  ['Đúng on the right option is right', 0.2, 1, true], ['Sai on the right option is wrong', 0.2, 2, false],
  ['Đúng on a wrong option is wrong', 0.5, 1, false], ['Sai on a wrong option is right', 0.5, 2, true],
]) {
  test(`judging: ${name}`, () => {
    const reading = toRead(run({ order: [question(7, 3, { answer: 3 })], random: () => random }));
    const shown = random < 0.5 ? 3 : 2;
    const done = pick(reading, said);
    assert.deepEqual(done.last, { id: 7, shown, said, right, points: right ? 150 : 0, critical: false, finish: 0 });
    assert.deepEqual(done.missed, right ? [] : [{ id: 7, shown, said }]);
  });
}

test('untimed: the bike waits before the gate until the learner goes, and earns no early bonus', () => {
  const reading = toRead(run({ untimed: true }));
  const waited = tick(reading, 1000);
  assert.deepEqual([waited.phase, waited.answered, waited.clock], ['read', 0, Infinity]);
  const right = pick(waited, rightOf(waited));
  assert.equal(right.last.points, 100);
});

test('going early earns up to 50 on top of the streak points', () => {
  const reading = toRead(run());
  const instant = pick(reading, rightOf(reading));
  assert.equal(instant.last.points, 150);
  const half = pick(tick(reading, reading.read / 2), rightOf(reading));
  assert.equal(half.last.points, 125);
});

test('choose: the first pick only steers, even to the lane the bike is in; the same pick again in that lane goes; a new question forgets the pick; go answers in the lane the bike is in', () => {
  const reading = toRead(run());
  const here = choose(reading, reading.lane + 1);
  assert.deepEqual([here.lane, here.phase, here.answered, here.picked], [reading.lane, 'read', 0, reading.lane + 1]);
  const other = reading.lane ? 1 : 2;
  const steered = choose(here, other);
  assert.deepEqual([steered.lane, steered.phase, steered.answered, steered.picked], [other - 1, 'read', 0, other]);
  assert.equal(choose(steer(steered, 1), other).answered, 0, 'steered away by arrow, the pick only steers back');
  const crossed = choose(steered, other);
  assert.equal(crossed.last.said, other);
  assert.equal(toRead(tick(crossed, crossed.clock)).picked, null);
  assert.equal(go(steer(reading, -1)).last.said, 1);
});

test('the verdict stays 1.5 s after a right answer and 3.5 s after a wrong one', () => {
  const reading = toRead(run());
  assert.equal(pick(reading, rightOf(reading)).clock, RESULT);
  assert.equal(pick(reading, wrongOf(reading)).clock, WRONG);
});

const cruising = (r) => r;
for (const [name, phase, act] of [
  ['choose outside the options', toRead, (r) => choose(r, 9)], ['choose a third gate', toRead, (r) => choose(r, 3)], ['choose 0', toRead, (r) => choose(r, 0)], ['choose a fraction', toRead, (r) => choose(r, 1.5)],
  ['choose while cruising', cruising, (r) => choose(r, 1)], ['go while cruising', cruising, go], ['go while showing a result', (r) => go(toRead(r)), go], ['go once over', stopRun, go],
]) {
  test(`${name} changes nothing`, () => {
    const r = phase(run());
    assert.equal(act(r), r);
  });
}

test('answered rises once per question and last is that question; streaks multiply, a miss costs a helmet and the streak', () => {
  const many = Array.from({ length: 12 }, (_, i) => question(i + 1, 3, { answer: 2 }));
  let r = run({ questions: many, untimed: true });
  const points = [];
  for (let i = 0; i < 7; i += 1) {
    const id = r.order[r.index].id;
    r = answerWith(r, true);
    assert.equal(r.answered, i + 1);
    assert.equal(r.last.id, id);
    points.push(r.last.points);
  }
  assert.deepEqual(points, [100, 100, 200, 200, 200, 300, 300]);
  assert.deepEqual([r.score, r.streak, r.right, r.level], [1400, 7, 7, 2]);
  r = answerWith(r, false);
  assert.deepEqual([r.last.right, r.last.points, r.score, r.streak, r.bestStreak, r.lives], [false, 0, 1400, 0, 7, LIVES - 1]);
  assert.deepEqual(r.missed, [{ id: r.last.id, shown: r.last.shown, said: r.last.said }]);
});

test('three misses end the run on helmets, the misses kept in the order met', () => {
  let r = run({ criticalFails: false, untimed: true });
  const met = [];
  for (let i = 0; i < 3; i += 1) {
    const reading = r.phase === 'read' ? r : toRead(r);
    met.push({ id: reading.order[reading.index].id, shown: reading.shown[reading.index], said: wrongOf(reading) });
    r = answerWith(reading, false);
  }
  assert.deepEqual([r.end, r.phase, r.lives, r.answered], ['lives', 'over', 0, 3]);
  assert.deepEqual(r.missed, met);
});

for (const [criticalFails, end] of [[true, 'critical'], [false, null]]) {
  test(`a missed critical question ${criticalFails ? 'ends the run at once' : 'only costs a helmet'} under criticalFails ${criticalFails}`, () => {
    const reading = toRead(run({ questions: [question(1, 4, { answer: 4, critical: true }), question(2, 2)], criticalFails }));
    const r = pick(reading, wrongOf(reading));
    assert.deepEqual([r.end, r.lives, r.last.critical], [end, LIVES - 1, criticalFails]);
  });
}

test('answering the last question ends the run as done; stopRun ends it as stopped; nothing moves after the end', () => {
  const lone = toRead(run({ questions: [question(1, 2)] }));
  const done = pick(lone, rightOf(lone));
  assert.deepEqual([done.end, done.phase, done.score], ['done', 'over', 150]);
  const stopped = stopRun(run());
  assert.deepEqual([stopped.end, stopped.phase], ['stopped', 'over']);
  for (const over of [done, stopped]) {
    assert.equal(tick(over, 10), over);
    assert.equal(stopRun(over), over);
    assert.equal(choose(over, 1), over);
  }
});

test('the run never changes the run it was given', () => {
  const r = run();
  const frozen = structuredClone(r);
  go(choose(tick(steer(tick(r, 3), 1), 1), 1));
  stopRun(r);
  assert.deepEqual(r, frozen);
});

test('a run with no question is over at once, and a tick without a real time does nothing', () => {
  const empty = startRun({ questions: [], report: { seen: new Map(), questions: [] }, criticalFails: true, untimed: false, random: () => 0 });
  assert.deepEqual([empty.phase, empty.end], ['over', 'done']);
  const run = startRun({ questions: [{ id: 1, chapter: 1, text: 'a', options: ['x', 'y'], answer: 1, critical: false, image: null }], report: { seen: new Map(), questions: [] }, criticalFails: true, untimed: false, random: () => 0 });
  for (const bad of [NaN, -1, undefined]) assert.equal(tick(run, bad), run, String(bad));
});

const always = (value) => () => value;
const ROAD = Array.from({ length: 20 }, (_, i) => question(i + 1, 3, { answer: 2 }));
/** A run over ROAD in that order, whose items come from `random`. */
const road = (random, overrides = {}) => run({ order: ROAD, random, ...overrides });
/** From the read phase, answer right and ride on into the next cruise. */
const toCruise = (r) => { const reading = r.phase === 'read' ? r : toRead(r); const answered = pick(reading, rightOf(reading)); return tick(answered, answered.clock); };
const POTHOLE = always(0);
const CONE = always(0.5);
const FUEL = always(0.7);

test('reaching the target adds a one-off finish bonus to the score, not to the answer points', () => {
  let r = road(always(0.99), { untimed: true, target: 2 });
  r = answerWith(r, true);
  assert.deepEqual([r.last.finish, r.score], [0, 100]);
  r = answerWith(r, true);
  assert.deepEqual([r.last.finish, r.last.points, r.score], [FINISH_BONUS, 100, 400]);
  r = answerWith(r, false);
  r = answerWith(r, true);
  assert.equal(r.last.finish, 0, 'once a run');
  assert.equal(answerWith(road(always(0.99), { untimed: true }), true).last.finish, 0, 'no target, no bonus');
});

test('items: none on the first cruise, none at all under Chờ tôi đọc xong, and none for a cruise whose draw misses', () => {
  assert.deepEqual(road(POTHOLE).items, []);
  assert.deepEqual(toCruise(road(POTHOLE, { untimed: true })).items, []);
  assert.deepEqual(toCruise(road(always(0.75))).items, []);
});

const AIMED = always(0.5);
const BESIDE = always(0.7);

for (const [name, random, kind, lane, aimed] of [['ổ gà', POTHOLE, 'pothole', 0, true], ['nón giao thông', CONE, 'cone', 1, true], ['can xăng', FUEL, 'fuel', 0, false]]) {
  test(`items: a ${name} appears in lane ${lane + 1} as the cruise starts, ${ITEM_LEAD * 100}% of the cruise ahead of the bike`, () => {
    const cruising = toCruise(road(random));
    assert.deepEqual(cruising.items, [{ kind, lane, due: cruiseSeconds(1) * ITEM_LEAD, lead: cruiseSeconds(1) * ITEM_LEAD, aimed }]);
  });
}

test('items: the first item comes in the bike\'s lane three times in five, else in another lane', () => {
  for (const [bike, random, lane] of [[0, AIMED, 0], [1, AIMED, 1], [0, BESIDE, 2], [1, BESIDE, 0]]) {
    const reading = toRead(road(random));
    const answered = pick(reading, bike + 1);
    assert.equal(tick(answered, answered.clock).items[0].lane, lane, `bike in lane ${bike + 1}`);
  }
});

test('items: warned at least 2.25 s ahead at level 1 and 1.1 s at level 10', () => {
  close(cruiseSeconds(1) * ITEM_LEAD, 2.4);
  close(cruiseSeconds(10) * ITEM_LEAD, 1.2);
});

test('items: from level 3 a second item may come, never in the first one\'s lane, so a lane stays free', () => {
  let r = road(POTHOLE);
  for (let i = 0; i < 10; i += 1) r = toCruise(r);
  assert.equal(r.level, 3);
  assert.deepEqual(r.items.map(({ kind, lane }) => [kind, lane]), [['pothole', 0], ['pothole', 1]]);
  let single = road(always(0.6));
  for (let i = 0; i < 10; i += 1) single = toCruise(single);
  assert.deepEqual(single.items.map(({ kind, lane }) => [kind, lane]), [['cone', 0]]);
});

/** The run cruising toward the item `random` draws, after one right answer, the bike in `lane`. */
const facing = (random, lane) => steer(steer(toCruise(road(random)), -2), lane);

for (const [name, random, lane, points, streak, dodged] of [
  ['hitting an ổ gà costs 50 and a step of the streak', POTHOLE, 0, -ITEM_POINTS, 0, false],
  ['hitting a nón giao thông costs 50 and a step of the streak', CONE, 1, -ITEM_POINTS, 0, false],
  ['picking up can xăng earns 50 and keeps the streak', FUEL, 0, ITEM_POINTS, 1, false],
  ['dodging an ổ gà that came in the bike\'s lane changes nothing', POTHOLE, 2, 0, 1, true],
  ['passing can xăng by in another lane changes nothing and is no dodge', FUEL, 2, 0, 1, false],
]) {
  test(`items: ${name}`, () => {
    const r = facing(random, lane);
    const { kind, due } = r.items[0];
    const before = tick(r, due - 0.01);
    assert.deepEqual([before.met, before.items.length, before.score], [null, 1, r.score]);
    const after = tick(before, 0.02);
    assert.deepEqual(after.met, { items: [{ kind, lane: r.items[0].lane, hit: points !== 0, dodged }], points });
    assert.deepEqual([after.items, after.score, after.streak, after.phase], [[], r.score + points, streak, 'cruise']);
    assert.equal(after.bestStreak, 1);
  });
}

test('items: a hit on ×3 drops the streak to ×2', () => {
  const r = { ...facing(POTHOLE, 0), streak: 7 };
  const met = tick(r, r.items[0].due);
  assert.deepEqual([met.streak, multiplier(met.streak), met.bestStreak], [3, 2, 1]);
});

test('items: a hit never takes the score below 0, and a long tick meets every item before the question', () => {
  const r = { ...facing(POTHOLE, 0), score: 20 };
  const met = tick(r, r.clock);
  assert.deepEqual([met.score, met.met.points, met.phase, met.items], [0, -20, 'read', []]);
});

test('items: steering in the cruise changes the lane', () => {
  const r = toCruise(road(POTHOLE));
  assert.equal(steer(r, 1).lane, r.lane + 1);
});

test('lives: null keeps the run going through wrong and critical answers to the last question, without helmets', () => {
  const qs = [question(1, 4, { answer: 4, critical: true }), question(2, 2), question(3, 2), question(4, 2)];
  let r = run({ order: qs, lives: null, untimed: true });
  assert.equal(r.lives, null);
  for (let i = 0; i < 4; i += 1) r = answerWith(r, false);
  assert.deepEqual([r.end, r.lives, r.answered, r.right, r.missed.length, r.last.critical], ['done', null, 4, 0, 4, false]);
  assert.equal(run({ lives: undefined }).lives, LIVES);
});
