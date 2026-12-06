import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mulberry32 } from '../../../../src/web/core/business/random.js';
import { blockedLanes, freeLane, newTraffic, stepTraffic } from '../../../../src/web/features/game/game-traffic.js';

const drive = (over = {}) => ({ lane: 2, speed: 20, distance: 100, ...over });
const run = (traffic, d, events, seconds) => { for (let t = 0; t < seconds; t += 0.05) stepTraffic(traffic, d, events, 0.05); };

test('blockedLanes: the learner, the oncoming lane, the car to overtake; nothing once done', () => {
  const cases = [
    [[], [2]],
    [[{ id: 'oncoming' }], [2, 0]],
    [[{ id: 'overtake', lane: 1 }], [2, 1]],
    [[{ id: 'oncoming', done: true }], [2]],
  ];
  for (const [events, want] of cases) assert.deepEqual([...blockedLanes(drive(), events)], want);
});

test('freeLane: the nearest free lane, or the lane itself when all are taken', () => {
  assert.equal(freeLane(2, new Set([2])), 1);
  assert.equal(freeLane(0, new Set([0, 1])), 2);
  assert.equal(freeLane(1, new Set([0, 1, 2])), 1);
});

test('passing cars never sit in a blocked lane once moved over, wait at a line not done, and keep their distance', () => {
  const traffic = newTraffic(mulberry32(3));
  const line = { id: 'light', line: 160, done: false };
  const d = drive({ speed: 0 });
  run(traffic, d, [line], 40);
  assert.ok(traffic.cars.length > 1, 'cars came');
  for (const car of traffic.cars) {
    assert.notEqual(car.lane, d.lane);
    assert.ok(car.metre <= line.line - 4, 'waits before the line');
  }
  const byLane = Object.groupBy(traffic.cars, (car) => car.lane);
  for (const cars of Object.values(byLane)) {
    const metres = cars.map((car) => car.metre).sort((a, b) => a - b);
    for (let i = 1; i < metres.length; i += 1) assert.ok(metres[i] - metres[i - 1] >= 9.9, 'a gap in the lane');
  }
  const queued = traffic.cars.map((car) => [car, car.metre]);
  line.done = true;
  run(traffic, d, [line], 6);
  assert.ok(queued.every(([car, was]) => car.metre > was + 20), 'they drive on once it is done');
});

test('a faster car behind a slower one in its lane settles at least 10 m back, more than a car length', () => {
  const traffic = newTraffic(() => 0.5);
  traffic.wait = Infinity;
  traffic.cars.push({ metre: 130, lane: 0, x: 0, speed: 9, cruise: 9, kind: 'car', colour: 0 }, { metre: 110, lane: 0, x: 0, speed: 14, cruise: 14, kind: 'car', colour: 1 });
  const [lead, follower] = traffic.cars;
  for (let t = 0; t < 4; t += 0.05) {
    stepTraffic(traffic, drive({ distance: lead.metre - 40 }), [], 0.05);
    assert.ok(lead.metre - follower.metre >= 9.9, `${(lead.metre - follower.metre).toFixed(1)} m apart`);
  }
});

test('a learner faster than the traffic meets it from ahead; a car whose lane the learner takes moves over, or leaves when level with the learner or with no lane free', () => {
  const ahead = newTraffic(() => 0.5);
  ahead.wait = 0;
  stepTraffic(ahead, drive({ speed: 60, lane: 0 }), [], 0.05);
  assert.ok(ahead.cars.length === 1 && ahead.cars[0].metre > 150, 'spawned ahead of a fast learner');
  const cases = [
    [{ metre: 160, lane: 2 }, [], [1]],
    [{ metre: 103, lane: 2 }, [], []],
    [{ metre: 160, lane: 2 }, [{ id: 'oncoming' }, { id: 'overtake', lane: 1 }], []],
  ];
  for (const [car, events, lanes] of cases) {
    const traffic = newTraffic(() => 0.5);
    traffic.wait = Infinity;
    traffic.cars.push({ ...car, x: car.lane, speed: 0, cruise: 0, kind: 'bike', colour: 0 });
    stepTraffic(traffic, drive(), events, 0.05);
    assert.deepEqual(traffic.cars.map((each) => each.lane), lanes, JSON.stringify(car));
  }
});
