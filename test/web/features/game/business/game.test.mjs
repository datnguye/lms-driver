import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BONUS_METRES, EVENT_POINTS, FINISH_BONUS, GATES, MAX_LEVEL, choose, cruiseSeconds, drive, go, levelOf, multiplier, readSeconds, startRun, steer, stopRun, tick } from '../../../../../src/web/features/game/business/game.js';
import { THEORY_TEXT } from '../../../../../src/web/features/game/business/road-test.js';
import { seeded } from '../../../../helpers.mjs';

const RESULT = 1.5;
const WRONG = 3.5;
const STEP = 0.25;
const NO_HISTORY = { questions: [], seen: new Map() };
const question = (id, lanes, { answer = 1, critical = false, image = null, text = 'x'.repeat(48) } = {}) => ({ id, chapter: 1, text, options: Array.from({ length: lanes }, () => ''), answer, critical, image });
const QUESTIONS = [question(1, 2), question(2, 3, { answer: 2 }), question(3, 4, { answer: 4, critical: true }), question(4, 3)];
const IN_ORDER = { questions: [], seen: new Map([[2, 1], [3, 2], [4, 3]]) };
/** A road of oncoming cars only, met in the right lane: every one ends clean 60 m after it shows; the left lane is a đình chỉ. */
const ONCOMING = {
  source: 'test', start: 100, passMark: 80, commands: [],
  situations: [{ id: 'oncoming', name: 'Xe ngược chiều', do: 'Đi bên phải', window: null }],
  faults: [{ id: 'crash', in: 'any', check: 'accident', text: 'Va chạm', points: 'stop' }],
};
const run = (overrides = {}) => startRun({ questions: QUESTIONS, report: IN_ORDER, criticalFails: true, untimed: false, random: seeded(1), road: ONCOMING, gearbox: 'none', ...overrides });
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`);
const gearUp = (r) => drive(r, { type: 'gear', delta: 1 });

/** Drive on at 50 km/h until the run reaches `phase` (or ends). */
function until(r, done, limit = 2000) {
  let s = r.drive.parked ? [1, 2, 3, 4, 5].reduce(gearUp, r) : r;
  for (let i = 0; i < limit && !s.end && !done(s); i += 1) s = tick(s, STEP);
  return s;
}
/** Drive the run to the read phase of its current question. */
const toRead = (r) => until(r, (s) => s.phase === 'read');
/** Tap option `option` twice: the first moves to its gate, the second (in that gate) goes. */
const pick = (r, option) => choose(choose(r, option), option);
/** The gate of the right judgement of the current question: Đúng (1) when the shown option is the answer, else Sai (2). */
const rightOf = (r) => (r.shown[r.index] === r.order[r.index].answer ? 1 : 2);
const wrongOf = (r) => 3 - rightOf(r);
/** Judge the current question right or wrong, from wherever the run is, and drive on to the next read phase unless it ended or no question is left. */
const answerWith = (r, right) => {
  const reading = r.phase === 'read' ? r : toRead(r);
  const answered = pick(reading, right ? rightOf(reading) : wrongOf(reading));
  const next = answered.end ? answered : tick(answered, answered.clock);
  return next.index < next.order.length ? toRead(next) : next;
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

test('the gate lead shortens from 3 s at level 1 and never drops under 1.5 s', () => {
  assert.equal(cruiseSeconds(1), 3);
  assert.equal(cruiseSeconds(20), 1.5);
});

for (const [streak, times] of [[0, 1], [2, 1], [3, 2], [5, 2], [6, 3], [20, 3]]) {
  test(`multiplier(${streak}) is ×${times}`, () => assert.equal(multiplier(streak), times));
}

test('startRun: every question once, weak questions first, then the least answered, reproducible by seed', () => {
  const report = { questions: [{ question: QUESTIONS[3] }], seen: new Map([[4, 3], [1, 2], [3, 1]]) };
  const order = run({ report }).order.map((q) => q.id);
  assert.deepEqual(order, [4, 2, 3, 1]);
  const shuffled = run({ report: NO_HISTORY, random: seeded(7) }).order.map((q) => q.id);
  assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4]);
  assert.deepEqual(run({ report: NO_HISTORY, random: seeded(7) }).order, run({ report: NO_HISTORY, random: seeded(7) }).order);
  assert.deepEqual(run({ random: seeded(7) }).drive.plan, run({ random: seeded(7) }).drive.plan, 'the same seed, the same drive');
});

test('startRun: a fixed order (Thử thách hằng ngày) is kept as given and read from its first question', () => {
  const fixed = [QUESTIONS[2], QUESTIONS[0]];
  const r = run({ order: fixed });
  assert.deepEqual(r.order, fixed);
  assert.deepEqual(run({ order: fixed, random: seeded(9) }).order, fixed);
  assert.equal(r.read, readSeconds(QUESTIONS[2], r.shown[0], 1));
});

test(`startRun: at most ${GATES} questions, and a drive with at least as many commands and situations as questions`, () => {
  const many = Array.from({ length: 40 }, (_, i) => question(i + 1, 2));
  const r = run({ questions: many, report: NO_HISTORY });
  assert.equal(r.order.length, GATES);
  assert.equal(r.drive.plan.length, GATES + 1, 'one spare: the last gate is owed before the drive ends');
  const daily = run({ order: many.slice(0, 20) });
  assert.equal(daily.order.length, 20, 'a fixed order is kept whole');
  assert.equal(daily.drive.plan.length, 21);
});

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
/** The options shown for `q` over many seeds. */
const shownOver = (q) => new Set(SEEDS.map((seed) => run({ order: [q], seed }).shown[0]));
/** The first seed whose run passes `want`. */
const seedWhere = (want, overrides = {}) => SEEDS.find((seed) => want(run({ ...overrides, seed })));

test('startRun: each gate shows the right option about half the time, else any plain wrong one', () => {
  const four = { ...question(1, 4, { answer: 4 }), options: ['a', 'b', 'c', 'd'] };
  const counts = SEEDS.map((seed) => run({ order: [four], seed }).shown[0]);
  const right = counts.filter((n) => n === 4).length;
  assert.ok(right > 70 && right < 130, `${right}/200 right`);
  assert.deepEqual([...shownOver(four)].sort(), [1, 2, 3, 4]);
});

test('startRun: a question whose answer is đáp án gộp is never a gate', () => {
  const combined = { ...question(5, 3, { answer: 3 }), options: ['a', 'b', 'Cả hai ý trên.'] };
  const ids = run({ questions: [...QUESTIONS, combined], report: NO_HISTORY }).order.map((q) => q.id);
  assert.deepEqual([...ids].sort(), [1, 2, 3, 4]);
});

for (const [name, options, answer, shown] of [
  ['a wrong đáp án gộp is never shown', ['a', 'Cả ba biển.', 'c'], 1, [1, 3]],
  ['nor here: the right one and the two plain wrong ones', ['Ý 1 và ý 2.', 'b', 'c', 'd'], 2, [2, 3, 4]],
  ['with every wrong option đáp án gộp, the right one', ['a', 'Cả hai ý trên.'], 1, [1]],
  ['with every wrong option part of the answer, the right one', ['Biển 1.', 'Biển 2.', 'Biển 1 và biển 2.'], 3, [3]],
]) {
  test(`startRun: ${name}`, () => {
    assert.deepEqual([...shownOver({ ...question(1, options.length, { answer }), options })].sort(), shown);
  });
}

test('startRun: the shown options and the drive come from the seed alone (Đua cùng lượt), each option a real one', () => {
  const many = Array.from({ length: GATES }, (_, i) => question(i + 1, 4, { answer: 1 + (i % 4) }));
  const sender = run({ order: many, random: seeded(3) });
  const friend = run({ order: many, random: seeded(99), seed: sender.seed });
  assert.ok(Number.isInteger(sender.seed) && sender.seed >= 0 && sender.seed < 2 ** 32);
  assert.deepEqual([friend.shown, friend.drive.plan], [sender.shown, sender.drive.plan], 'another page random, the same run');
  const shown = sender.shown;
  assert.ok(shown.every((n, i) => n >= 1 && n <= many[i].options.length));
  assert.ok(new Set(shown.map((n, i) => n === many[i].answer)).size === 2, 'some right, some wrong');
});

test('startRun: driving, no gate yet, the car parked at the right edge, Điểm thi at the road start', () => {
  const r = run();
  assert.deepEqual({ ...r, seed: undefined, order: undefined, shown: undefined, drive: undefined }, {
    seed: undefined, order: undefined, shown: undefined, drive: undefined, owed: 0, index: 0, phase: 'cruise', clock: 0, read: readSeconds(r.order[0], r.shown[0], 1), lane: null, picked: null, lanes: 2, level: 1,
    score: 0, streak: 0, bestStreak: 0, answered: 0, right: 0, missed: [], last: null, cleared: null, end: null, untimed: false, criticalFails: true, target: null, bonusAt: null,
  });
  assert.deepEqual([r.drive.score, r.drive.parked, r.drive.practice, r.drive.gearbox], [100, true, false, 'none']);
  assert.equal(run({ untimed: true }).read, Infinity);
});

/** Brake for a moment, as the bubble asks when an oncoming car comes. */
const tapBrake = (r) => drive(tick(drive(r, { type: 'brake', on: true }), 0.3), { type: 'brake', on: false });

test('a gate opens a lead after a command or situation ends, never while one is on, and the drive stands still while it is open', () => {
  const r = until(tapBrake(until(run(), (s) => s.drive.active.length > 0)), (s) => s.drive.closed.length === 1);
  assert.deepEqual([r.phase, r.owed, r.clock, r.cleared], ['cruise', 1, cruiseSeconds(1), [{ id: 'oncoming', name: 'Xe ngược chiều', clean: true }]]);
  assert.equal(r.score, EVENT_POINTS, 'a clean situation earns points');
  const reading = toRead(r);
  assert.deepEqual([reading.phase, reading.owed, reading.clock], ['read', 0, reading.read]);
  assert.deepEqual(reading.drive.active, []);
  const later = tick(reading, 1);
  assert.equal(later.drive, reading.drive, 'the drive stands still while a question is read');
});

test('a gate owed while a situation is on waits until it ends', () => {
  const r = until(run(), (s) => s.drive.closed.length === 1);
  const busy = { ...r, clock: 0, drive: { ...r.drive, plan: [...r.drive.plan.slice(0, r.drive.next), { id: 'oncoming', at: r.drive.distance }, ...r.drive.plan.slice(r.drive.next)], next: r.drive.next } };
  const waiting = tick(busy, STEP);
  assert.deepEqual([waiting.phase, waiting.owed, waiting.drive.active.length], ['cruise', 1, 1]);
  assert.equal(until(waiting, (s) => s.drive.active.length === 0).phase, 'cruise', 'the gate lead starts over when the situation ends');
});

test('at a gate the car takes no action but letting go of the brake', () => {
  const reading = toRead(run());
  assert.equal(gearUp(reading), reading);
  assert.equal(drive(reading, { type: 'brake', on: true }), reading);
  const held = { ...reading, drive: { ...reading.drive, brake: true } };
  assert.equal(drive(held, { type: 'brake', on: false }).drive.brake, false);
});

test('steer moves between the two gates only while a question is read, and forgets the picked option', () => {
  const r = run();
  assert.equal(steer(r, 1), r, 'no gate to steer to while driving');
  const reading = toRead(r);
  const picked = choose(reading, 1);
  assert.deepEqual([picked.picked, steer(picked, 1).picked, steer(picked, 1).lane], [1, null, 1]);
  assert.equal(steer(steer(reading, 1), 1).lane, 1);
  assert.deepEqual([reading.lane, steer(reading, -1).lane, steer(reading, 1).lane], [null, 0, 1], 'no choice at first: left is Đúng, right is Sai');
});

test('tick moves cruise → read → result → cruise on time, and the clock counts down', () => {
  const arrived = toRead(run());
  const reading = steer(arrived, wrongOf(arrived) === 1 ? -1 : 1);
  assert.equal(tick(reading, 1).clock, reading.read - 1);
  const result = tick(reading, reading.read);
  assert.deepEqual([result.phase, result.answered], ['result', 1]);
  assert.equal(tick(result, RESULT).phase, 'result');
  const next = tick(result, result.clock);
  assert.deepEqual([next.phase, next.index, next.clock, next.read], ['cruise', 1, 0, readSeconds(next.order[1], next.shown[1], 1)]);
});

test('when the reading time runs out the gate lane is the judgement, with no early bonus', () => {
  const reading = toRead(run({ seed: seedWhere((r) => r.shown[0] === r.order[0].answer) }));
  const timedOut = tick(steer(reading, -1), reading.read + 5);
  assert.deepEqual(timedOut.last, { id: reading.order[0].id, shown: reading.order[0].answer, said: 1, truth: 1, right: true, points: 100, critical: false, finish: 0 });
  const unanswered = tick(reading, reading.read + 5);
  assert.deepEqual(unanswered.last, { id: reading.order[0].id, shown: reading.order[0].answer, said: null, truth: 1, right: false, points: 0, critical: false, finish: 0 });
  assert.deepEqual([unanswered.missed, unanswered.drive.score], [[{ id: reading.order[0].id, shown: reading.order[0].answer, said: null }], 95]);
});

for (const [name, shown, said, right] of [
  ['Đúng on the right option is right', 3, 1, true], ['Sai on the right option is wrong', 3, 2, false],
  ['Đúng on a wrong option is wrong', 2, 1, false], ['Sai on a wrong option is right', 2, 2, true],
]) {
  test(`judging: ${name}`, () => {
    const order = [question(7, 3, { answer: 3 })];
    const reading = toRead(run({ order, seed: seedWhere((r) => r.shown[0] === shown, { order }) }));
    const done = pick(reading, said);
    assert.deepEqual(done.last, { id: 7, shown, said, truth: shown === 3 ? 1 : 2, right, points: right ? 150 : 0, critical: false, finish: 0 });
    assert.deepEqual(done.missed, right ? [] : [{ id: 7, shown, said }]);
  });
}

test('untimed: the gate waits until the learner goes, and earns no early bonus', () => {
  const reading = toRead(run({ untimed: true }));
  const waited = tick(reading, 1000);
  assert.deepEqual([waited.phase, waited.answered, waited.clock], ['read', 0, Infinity]);
  assert.equal(pick(waited, rightOf(waited)).last.points, 100);
});

test('going early earns up to 50 on top of the streak points', () => {
  const reading = toRead(run());
  assert.equal(pick(reading, rightOf(reading)).last.points, 150);
  assert.equal(pick(tick(reading, reading.read / 2), rightOf(reading)).last.points, 125);
});

test('choose: the first pick only moves to its gate, even the gate already in; the same pick again goes; a new question forgets the pick; go answers in the gate lane', () => {
  const reading = toRead(run());
  const here = choose(reading, 1);
  assert.deepEqual([here.lane, here.phase, here.answered, here.picked], [0, 'read', 0, 1]);
  const steered = choose(here, 2);
  assert.deepEqual([steered.lane, steered.phase, steered.answered, steered.picked], [1, 'read', 0, 2]);
  assert.equal(choose(steer(steered, -1), 2).answered, 0, 'steered away by arrow, the pick only moves back');
  const crossed = choose(steered, 2);
  assert.equal(crossed.last.said, 2);
  assert.equal(toRead(tick(crossed, crossed.clock)).picked, null);
  assert.equal(go(reading), reading, 'no choice yet: Đi ngay waits');
  assert.equal(go(steer(reading, 1)).last.said, 2);
});

test('the verdict stays 1.5 s after a right answer and 3.5 s after a wrong one', () => {
  const reading = toRead(run());
  assert.equal(pick(reading, rightOf(reading)).clock, RESULT);
  assert.equal(pick(reading, wrongOf(reading)).clock, WRONG);
});

const driving = (r) => r;
for (const [name, phase, act] of [
  ['choose outside the options', toRead, (r) => choose(r, 9)], ['choose a third gate', toRead, (r) => choose(r, 3)], ['choose 0', toRead, (r) => choose(r, 0)], ['choose a fraction', toRead, (r) => choose(r, 1.5)],
  ['choose while driving', driving, (r) => choose(r, 1)], ['go while driving', driving, go], ['go while showing a result', (r) => go(toRead(r)), go], ['go once over', stopRun, go], ['drive once over', stopRun, gearUp],
]) {
  test(`${name} changes nothing`, () => {
    const r = phase(run());
    assert.equal(act(r), r);
  });
}

test('answered rises once per question and last is that question; streaks multiply; a miss takes the theory fault off the Điểm thi and costs the streak', () => {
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
  assert.deepEqual([r.streak, r.right, r.level], [7, 7, 2]);
  const before = r.score;
  r = answerWith(r, false);
  assert.deepEqual([r.last.right, r.last.points, r.streak, r.bestStreak, r.drive.score], [false, 0, 0, 7, 95]);
  assert.ok(r.score >= before);
  assert.deepEqual(r.drive.faults.map((f) => [f.text, f.points]), [[THEORY_TEXT, 5]]);
  assert.deepEqual(r.missed, [{ id: r.last.id, shown: r.last.shown, said: r.last.said }]);
});

test('five misses take the Điểm thi under 80: the run ends as failed, the misses kept in the order met', () => {
  const many = Array.from({ length: 8 }, (_, i) => question(i + 1, 2));
  let r = run({ questions: many, report: NO_HISTORY, criticalFails: false, untimed: true });
  const met = [];
  for (let i = 0; i < 5; i += 1) {
    const reading = r.phase === 'read' ? r : toRead(r);
    met.push({ id: reading.order[reading.index].id, shown: reading.shown[reading.index], said: wrongOf(reading) });
    r = answerWith(reading, false);
  }
  assert.deepEqual([r.end, r.phase, r.drive.score, r.answered], ['failed', 'over', 75, 5]);
  assert.deepEqual(r.missed, met);
});

for (const [criticalFails, practice, end] of [[true, false, 'critical'], [false, false, null], [true, true, null]]) {
  test(`a missed critical question under criticalFails ${criticalFails}${practice ? ' in practice' : ''} ${end ? 'ends the run at once' : 'is a theory fault'}`, () => {
    const reading = toRead(run({ questions: [question(1, 4, { answer: 4, critical: true }), question(2, 2)], criticalFails, practice }));
    const r = pick(reading, wrongOf(reading));
    assert.deepEqual([r.end, r.drive.score, r.last.critical], [end, end ? 100 : 95, criticalFails]);
  });
}

test('the drive ends the run: a crash with the oncoming car is a đình chỉ', () => {
  let r = until(run(), (s) => s.drive.active.length > 0);
  r = drive(drive(r, { type: 'lane', delta: -1 }), { type: 'lane', delta: -1 });
  r = until(r, (s) => s.end);
  assert.deepEqual([r.end, r.phase], ['stopped', 'over']);
  assert.equal(tick(r, 1), r);
});

test('in practice nothing ends the run early: every question is asked, and the run ends when the drive is done, saying how it went', () => {
  const qs = [question(1, 4, { answer: 4, critical: true }), question(2, 2), question(3, 2), question(4, 2), question(5, 2)];
  let r = run({ order: qs, practice: true, untimed: true });
  for (let i = 0; i < 5; i += 1) r = answerWith(r, false);
  assert.deepEqual([r.end, r.answered, r.drive.score, r.missed.length], [null, 5, 75, 5]);
  r = until(r, (s) => s.end, 20000);
  assert.deepEqual([r.end, r.phase, r.answered], ['failed', 'over', 5]);
});

test('a clean drive with every question right ends as passed when its plan is done, with no gate left over', () => {
  let r = run({ order: QUESTIONS.slice(0, 2), untimed: true });
  r = answerWith(answerWith(r, true), true);
  r = until(r, (s) => s.end, 20000);
  assert.deepEqual([r.end, r.answered, r.owed, r.phase], ['passed', 2, 0, 'over']);
});

test('reaching the target adds a one-off finish bonus to the score, not to the answer points', () => {
  const many = Array.from({ length: 6 }, (_, i) => question(i + 1, 3, { answer: 2 }));
  const always = () => 0.99;
  const gates = (r) => r.score - r.drive.closed.filter((e) => e.clean).length * EVENT_POINTS;
  let r = run({ order: many, random: always, untimed: true, target: 2 });
  r = answerWith(r, true);
  assert.deepEqual([r.last.finish, gates(r)], [0, 100]);
  r = answerWith(r, true);
  assert.deepEqual([r.last.finish, r.last.points, gates(r)], [FINISH_BONUS, 100, 400]);
  assert.deepEqual([r.drive.locked, r.bonusAt > 0 && r.bonusAt < r.drive.distance, r.drive.score], [true, true, 100], 'Về đích locks the Điểm thi');
  assert.deepEqual([r.end, stopRun(r).end, stopRun(r).phase], [null, 'passed', 'over'], 'Dừng chạy on Đường thưởng keeps the result');
  r = answerWith(r, false);
  assert.equal(r.drive.score, 100, 'a wrong answer on Đường thưởng takes nothing');
  r = answerWith(r, true);
  assert.equal(r.last.finish, 0, 'once a run');
  const empty = run({ questions: [], report: NO_HISTORY });
  const bonus = until({ ...empty, bonusAt: 0, drive: { ...empty.drive, plan: [{ id: 'oncoming', at: 1e5 }] } }, (s) => s.end, 20000);
  assert.deepEqual([bonus.end, bonus.phase, Math.floor(bonus.drive.distance / 10)], ['passed', 'over', BONUS_METRES / 10], 'Đường thưởng ends the run after its metres');
  assert.equal(answerWith(run({ order: many, random: always, untimed: true }), true).last.finish, 0, 'no target, no bonus');
});

test('stopRun ends the run as quit; nothing moves after the end', () => {
  const quit = stopRun(run());
  assert.deepEqual([quit.end, quit.phase], ['quit', 'over']);
  for (const over of [quit]) {
    assert.equal(tick(over, 10), over);
    assert.equal(stopRun(over), over);
    assert.equal(choose(over, 1), over);
  }
});

test('the run never changes the run it was given', () => {
  const r = run();
  const frozen = structuredClone(r);
  go(choose(steer(toRead(r), 1), 1));
  stopRun(r);
  assert.deepEqual(r, frozen);
});

test('a run with no question only drives, and a tick without a real time does nothing', () => {
  const empty = run({ questions: [], report: NO_HISTORY });
  const done = until(empty, (s) => s.end, 20000);
  assert.deepEqual([done.end, done.answered, done.read], ['passed', 0, 0]);
  const r = run();
  for (const bad of [NaN, -1, undefined]) assert.equal(tick(r, bad), r, String(bad));
});
