import assert from 'node:assert/strict';
import { test } from 'node:test';
import { act, BOX, CHECKS, EDGE, GAME_ROAD, GEAR_KMH, ROUNDS, roadOf, roadProblems, SETTLE_SECONDS, startDrive, THEORY_TEXT, theoryFault, tick, WAIT_SECONDS } from '../../../src/web/business/road-test.js';
import { dataIds, readData, seeded } from '../../helpers.mjs';

const STEP = 0.1;
const COMMANDS = ['start', 'gearUp', 'gearDown', 'overtake', 'laneChange', 'turnLeft', 'turnRight', 'hazard', 'finish'];
const SITUATIONS = ['light', 'pedestrian', 'minorRoad', 'oncoming'];
const event = (id, extra = {}) => ({ id, name: id, do: `làm ${id}`, window: null, ...extra });

/** A road with a fault for every check of every command and situation, plus the two that are only judged anywhere. */
const FULL = {
  source: 'test', start: 100, passMark: 1,
  commands: COMMANDS.map((id) => event(id, { start: { window: 15, gear: 3 }, gearUp: { window: 100, gears: 1, kmh: 5 }, gearDown: { window: 100, gears: 1, kmh: 5 }, finish: { signal: 5 } }[id])),
  situations: SITUATIONS.map((id) => event(id)),
  faults: [
    ...Object.entries(CHECKS).filter(([where]) => where !== 'any').flatMap(([where, checks]) => checks.map((check) => ({ id: `${where}-${check}`, in: where, check, text: `${where} ${check}`, points: 1, ...(check === 'late' && { seconds: 30 }) }))),
    { id: 'any-laneSignal', in: 'any', check: 'laneSignal', text: 'lane', points: 1 },
    { id: 'any-lowGear', in: 'any', check: 'lowGear', text: 'low', points: 2, gear: 3, kmh: 20, every: 3 },
  ],
};
const REAL = dataIds.flatMap((id) => readData(id, 'module.json').rules.filter((rule) => rule.road).map((rule) => [`${id} ${rule.id}`, rule.road]));
const ROADS = [['every check', FULL], ['game road', GAME_ROAD], ...REAL];

const run = (state, seconds) => {
  let s = state;
  for (let t = 0; t < seconds - 1e-9 && !s.end; t += STEP) s = tick(s, STEP);
  return s;
};
const until = (state, done, limit = 300) => {
  let s = state;
  for (let t = 0; t < limit && !s.end && !done(s); t += STEP) s = tick(s, STEP);
  return s;
};
const doing = (state, ...actions) => actions.reduce(act, state);
const gear = (delta) => ({ type: 'gear', delta });
const lane = (delta) => ({ type: 'lane', delta });
const blinker = (side) => ({ type: 'blinker', side });
const brake = (on) => ({ type: 'brake', on });
const has = (state, id) => state.active.some((e) => e.id === id);
const ids = (state) => state.faults.map((f) => f.id);
const own = (road, where, check) => road.faults.some((f) => f.in === where && f.check === check);
const hasEvent = (road, id) => [...road.commands, ...road.situations].some((e) => e.id === id);

/** A drive on `road` over a fixed `plan` instead of the drawn one, with a far last event (when the plan has no finish) so the drive goes on. */
function drive(road, plan, gearbox = 'manual') {
  const last = { id: road.commands.length ? 'finish' : road.situations[0].id, at: 1e6 };
  const full = plan.some((e) => e.id === 'finish') ? plan : [...plan, last];
  return tick({ ...startDrive({ road, gearbox, random: seeded(1) }), plan: full, next: 0, active: [] }, 0.01);
}

/** A clean start (when the road has one) and cruising at 30 km/h in gear 3 in the edge lane, with `events` ahead, 200 m apart from 100 m, and a far last one so the drive goes on. */
function cruising(road, events, gearbox = 'manual') {
  const start = road.commands.length ? [{ id: 'start', at: 0 }] : [];
  let s = drive(road, [...start, ...events.map((e, i) => ({ at: 100 + 200 * i, ...e }))], gearbox);
  s = doing(s, { type: 'belt' }, blinker('left'), { type: 'handbrake' }, gear(1));
  s = doing(run(s, 0.5), gear(1));
  s = doing(run(s, 0.5), gear(1), blinker('left'));
  return until(s, (x) => x.speed >= 30 && x.distance > 16);
}

const stopHere = (state) => until(doing(state, brake(true)), (s) => s.parked);
const reach = (state, id) => until(state, (s) => has(s, id));
const pass = (state, id) => until(reach(state, id), (s) => !has(s, id));
const eventOf = (state, id) => state.active.find((e) => e.id === id);

/** Do `where` badly so that `check` is broken; the state at the end. */
function broken(road, where, check) {
  if (where === 'start') return startScenario(road, check);
  if (where === 'any') return anyScenario(road, check);
  const s = reach(cruising(road, [{ id: where, ...(where === 'laneChange' && { dir: -1 }) }]), where);
  if (['ignored', 'red', 'yield', 'change'].includes(check) || (check === 'slow' && where !== 'oncoming' && !where.startsWith('turn'))) return pass(s, where);
  if (where === 'overtake') return act(s, lane(-1));
  if (where === 'laneChange') return doing(s, blinker('left'), lane(-1), lane(-1));
  if (where.startsWith('turn')) return pass(act(s, lane(-1)), where);
  if (where === 'oncoming') return pass(check === 'accident' ? doing(s, lane(-1), lane(-1)) : s, where);
  if (where === 'light') return run(stopHere(until(s, (x) => x.distance > eventOf(x, 'light').to + 2)), 0.2);
  return run(stopHere(where === 'finish' ? act(s, lane(-1)) : s), SETTLE_SECONDS + 0.5);
}

function startScenario(road, check) {
  const s = drive(road, [{ id: 'start', at: 0 }]);
  if (check === 'late') return run(s, 31);
  if (['belt', 'signal', 'handbrake'].includes(check)) return run(act(s, gear(1)), 1);
  const leaving = doing(s, { type: 'belt' }, blinker('left'), { type: 'handbrake' }, gear(1));
  return until(check === 'signalOff' ? doing(leaving, gear(1), gear(1)) : leaving, (x) => !has(x, 'start'));
}

function anyScenario(road, check) {
  if (check === 'laneSignal') return act(cruising(road, []), lane(-1));
  if (check === 'accident') return broken(road, 'oncoming', 'accident');
  if (check === 'ignored') return broken(road, ['laneChange', 'overtake', 'hazard', 'finish'].find((id) => hasEvent(road, id) && !own(road, id, 'ignored')), 'ignored');
  let s = cruising(road, []);
  for (let t = 0; t < 4; t += STEP) s = tick(act(s, brake(s.speed > 15)), STEP);
  return s;
}

for (const [name, road] of ROADS) {
  test(`${name}: the road is well-formed`, () => assert.deepEqual(roadProblems(road), []));
  for (const fault of road.faults) {
    test(`${name}: ${fault.id} (${fault.in}, ${fault.check}) is judged`, () => {
      const s = broken({ ...road, passMark: 1 }, fault.in, fault.check);
      const logged = s.faults.find((f) => f.id === fault.id);
      assert.ok(logged, `${ids(s).join(', ')}`);
      assert.deepEqual({ text: logged.text, points: logged.points }, { text: fault.text, points: fault.points });
      assert.ok(Number.isInteger(logged.at) && logged.at >= 0);
      if (fault.points === 'stop') assert.equal(s.end, 'stopped');
    });
  }
}

/** A learner who does every command and situation right. */
function autopilot(state) {
  const s = state;
  const [e] = s.active;
  const settle = (x) => (x.gear < 3 && x.speed >= GEAR_KMH[x.gear] - 0.5 && !x.parked ? act(x, gear(1)) : x);
  if (e?.id === 'start' && s.distance > 0 && s.blinker === 'left') return act(s, blinker('left'));
  if (!e || e.id === 'start') return settle(s.brake && !s.active.length ? act(s, brake(false)) : s);
  if (e.id === 'gearUp' || e.id === 'gearDown') return e.done || e.moved ? s : { ...act(s, gear(e.id === 'gearUp' ? 1 : -1)), active: s.active.map((x) => (x === e ? { ...x, moved: true } : x)) };
  if (e.id === 'overtake' || e.id === 'laneChange') {
    if (e.done) return s.blinker ? act(s, blinker(s.blinker)) : s;
    const side = e.id === 'overtake' || e.dir < 0 ? 'left' : 'right';
    return act(doing(s, { type: 'horn' }, ...(s.blinker === side ? [] : [blinker(side)])), lane(side === 'left' ? -1 : 1));
  }
  if (e.id === 'turnLeft' || e.id === 'turnRight') {
    const side = e.id === 'turnLeft' ? 'left' : 'right';
    const lit = s.blinker === side ? s : act(s, blinker(side));
    const moved = lit.lane === (side === 'left' ? 0 : EDGE) ? lit : act(lit, lane(side === 'left' ? -1 : 1));
    return act(moved, brake(moved.speed > e.speed - 8));
  }
  if (e.id === 'hazard' || e.id === 'finish') {
    if (!s.parked) {
      const lit = s.blinker === 'right' ? s : act(s, blinker('right'));
      const edge = lit.lane === EDGE ? lit : act(lit, lane(1));
      const down = e.lowest < e.gear || edge.gear <= 1 ? edge : act(edge, gear(-1));
      return act(down, brake(true));
    }
    const stopped = doing(s, ...Array.from({ length: s.gear }, () => gear(-1)), ...(s.handbrake ? [] : [{ type: 'handbrake' }]), ...(e.id === 'hazard' ? [{ type: 'hazard' }, { type: 'triangle' }] : []));
    return stopped;
  }
  if (e.id === 'oncoming') return s.lane ? act(s, brake(s.speed > e.speed - 8)) : doing(s, ...(s.blinker === 'right' ? [] : [blinker('right')]), lane(1));
  if (s.parked) return s.gear > 1 ? act(s, gear(-1)) : s;
  return act(s, brake(s.distance > e.to - 25));
}

function cleanDrive(road, gearbox, seed) {
  let s = startDrive({ road, gearbox, random: seeded(seed) });
  if (road.commands.length) s = doing(s, { type: 'belt' }, blinker('left'), { type: 'handbrake' });
  s = act(s, gear(1));
  for (let t = 0; t < 1500 && !s.end; t += STEP) {
    const before = s.active.length;
    s = tick(autopilot(s), STEP);
    if (s.active.length < before && !s.active.length) s = doing(s, brake(false), ...(s.handbrake ? [{ type: 'handbrake' }] : []), ...(s.hazard ? [{ type: 'hazard' }] : []), ...(s.blinker ? [blinker(s.blinker)] : []), gear(s.parked ? 1 : 0));
  }
  return s;
}

for (const [name, road] of ROADS) {
  for (const gearbox of ['manual', 'automatic', 'none']) {
    test(`${name}, ${gearbox}: a clean drive over the drawn plan passes with no fault`, () => {
      const s = cleanDrive(road, gearbox, 7);
      assert.deepEqual(ids(s), []);
      assert.equal(s.end, 'passed');
      assert.equal(s.score, road.start);
    });
  }
}

test('the plan: start first and finish last on a road test, every other kind ROUNDS times, never twice in a row, gaps shrinking, the same for the same seed', () => {
  const plan = (seed, road = FULL) => startDrive({ road, gearbox: 'manual', random: seeded(seed) }).plan;
  const p = plan(3);
  assert.deepEqual([p[0], p.at(-1).id], [{ id: 'start', at: 0 }, 'finish']);
  const middle = p.slice(1, -1).map((e) => e.id);
  for (const id of [...COMMANDS.slice(1, -1), ...SITUATIONS]) assert.equal(middle.filter((x) => x === id).length, ROUNDS, id);
  assert.ok(middle.every((id, i) => id !== middle[i - 1]));
  assert.ok(p.slice(1).every((e) => e.id !== 'laneChange' || [-1, 1].includes(e.dir)));
  const gaps = p.slice(2).map((e, i) => e.at - p[i + 1].at);
  assert.ok(gaps[0] > gaps.at(-1) && gaps.every((g) => g >= 110));
  assert.deepEqual(plan(3), p);
  assert.notDeepEqual(plan(4), p);
  assert.ok(plan(3, GAME_ROAD).every((e) => SITUATIONS.includes(e.id)));
  const lone = { ...GAME_ROAD, situations: [GAME_ROAD.situations[0]] };
  assert.deepEqual(plan(1, lone).map((e) => e.id), Array(ROUNDS).fill('light'));
});

test('a new drive: Điểm thi at the start of the scale, parked at the edge in N with the handbrake on and the start command issued', () => {
  const s = startDrive({ road: FULL, gearbox: 'manual', random: seeded(1) });
  assert.deepEqual({ lane: s.lane, speed: s.speed, gear: s.gear, parked: s.parked, handbrake: s.handbrake, belt: s.belt, score: s.score, end: s.end }, { lane: EDGE, speed: 0, gear: 0, parked: true, handbrake: true, belt: false, score: 100, end: null });
  assert.deepEqual(s.active.map((e) => [e.id, e.kind, e.name, e.to]), [['start', 'command', 'start', 15]]);
  assert.equal(startDrive({ road: GAME_ROAD, gearbox: 'none', random: seeded(1) }).active.length, 0);
});

test('the car: speed follows the gear, N coasts to a stop, the brake stops it, a stopped car waits for a gear up; nothing moves without time', () => {
  let s = doing(drive(FULL, []), { type: 'handbrake' }, gear(1), gear(1));
  s = run(s, 4);
  assert.equal(s.speed, GEAR_KMH[2]);
  s = run(act(s, gear(-1)), 3);
  assert.equal(s.speed, GEAR_KMH[1]);
  s = until(act(s, gear(-1)), (x) => x.parked);
  assert.deepEqual([s.speed, s.gear], [0, 0]);
  s = run(doing(s, gear(1), brake(true)), 1);
  assert.ok(s.parked);
  s = run(act(s, brake(false)), 1);
  assert.ok(s.parked, 'waits for a gear up');
  s = run(act(s, gear(1)), 1);
  assert.ok(s.speed > 0 && s.distance > 0);
  assert.equal(tick(s, 0), s);
  assert.equal(tick(s, Number.NaN), s);
  assert.equal(doing(s, gear(1), gear(1), gear(1), gear(1), gear(1)).gear, 5);
  assert.equal(doing(s, gear(-1), gear(-1), gear(-1)).gear, 0);
  const top = until(act(doing(s, gear(1), gear(1), gear(1), gear(1)), brake(true)), (x) => x.parked);
  const off = doing(top, brake(false), gear(-1));
  assert.ok(off.parked, 'a gear down keeps a stopped car still');
  assert.ok(run(doing(top, brake(false), gear(1)), 1).speed > 0, 'a gear up in top gear moves a stopped car off');
});

test('the plan holds at least `length` middle events, in whole rounds', () => {
  const plan = startDrive({ road: GAME_ROAD, gearbox: 'none', random: seeded(2), length: 10 }).plan;
  assert.equal(plan.length, 12);
  assert.equal(startDrive({ road: FULL, gearbox: 'manual', random: seeded(2), length: 1 }).plan.length, 2 + ROUNDS * 11);
});

test('closed: every command and situation that ends, in order, clean when no fault came while it was on', () => {
  const s = pass(pass(cruising(FULL, [{ id: 'oncoming' }, { id: 'pedestrian' }]), 'oncoming'), 'pedestrian');
  assert.deepEqual(s.closed, [{ id: 'start', name: 'start', clean: true }, { id: 'oncoming', name: 'oncoming', clean: false }, { id: 'pedestrian', name: 'pedestrian', clean: false }]);
  const clean = pass(cruising(FULL, [{ id: 'oncoming' }]), 'oncoming');
  assert.deepEqual(clean.closed.at(-1), { id: 'oncoming', name: 'oncoming', clean: false });
});

test('practice: every fault is taken off but nothing ends the drive early; at the end of the plan it says how it went', () => {
  const practise = (road, plan) => ({ ...drive(road, plan), practice: true });
  const strict = { ...FULL, passMark: 100 };
  const late = run(practise(strict, [{ id: 'start', at: 0 }]), 31);
  assert.deepEqual([late.end, ids(late)], [null, ['start-late']]);
  const critical = theoryFault(practise(FULL, []), { critical: true });
  assert.deepEqual([critical.end, critical.score], [null, 95]);
  const finish = (state) => until(state, (x) => x.end);
  const going = (road) => run(doing({ ...practise(road, []), plan: [{ id: 'oncoming', at: 30 }], next: 0 }, { type: 'handbrake' }, gear(1), gear(1)), 1);
  assert.equal(finish(going(FULL)).end, 'passed');
  assert.equal(finish(theoryFault(going(strict), { critical: false })).end, 'failed');
  const crashed = finish(doing(going(GAME_ROAD), blinker('left'), lane(-1), lane(-1)));
  assert.deepEqual([crashed.end, ids(crashed)], ['stopped', ['accident']]);
});

test('the controls toggle, the lane stays on the road and not while stopped, a triangle only goes down when stopped, an unknown action does nothing', () => {
  const s = cruising(FULL, []);
  assert.equal(act(s, lane(1)), s);
  assert.equal(act(drive(FULL, []), lane(-1)).lane, EDGE);
  assert.equal(doing(s, blinker('left'), blinker('right')).blinker, 'right');
  assert.equal(doing(s, blinker('left'), blinker('left')).blinker, null);
  assert.equal(doing(s, { type: 'hazard' }).hazard, true);
  assert.equal(doing(s, { type: 'belt' }).belt, false);
  assert.equal(act(s, { type: 'triangle' }), s);
  assert.equal(act(s, { type: 'flash' }).active.length, 0);
  assert.equal(act(s, { type: 'wave' }), s);
  const lanes = doing(s, blinker('left'), lane(-1), lane(-1), lane(-1));
  assert.deepEqual([lanes.lane, ids(lanes)], [0, []]);
});

test('the sát hạch viên gives the command the car can do: no gear up from 5, no gear down from 1, an overtake from the left lane is a lane change to the right, a lane change from the middle goes as drawn', () => {
  const at = (state, id, extra = {}) => reach({ ...state, plan: [{ id, at: state.distance + 1, ...extra }], next: 0 }, id === 'overtake' ? 'laneChange' : id.replace(/gear(Up|Down)/, (m) => (m === 'gearUp' ? 'gearDown' : 'gearUp')));
  const top = doing(cruising(FULL, []), gear(1), gear(1));
  assert.equal(eventOf(at(top, 'gearUp'), 'gearDown').id, 'gearDown');
  const low = doing(cruising(FULL, []), gear(-1), gear(-1));
  assert.ok(eventOf(at(low, 'gearDown'), 'gearUp'));
  const left = doing(cruising(FULL, []), blinker('left'), lane(-1), lane(-1));
  assert.equal(eventOf(at(left, 'overtake'), 'laneChange').dir, 1);
  assert.equal(eventOf(at(left, 'laneChange', { dir: -1 }), 'laneChange').dir, 1);
  const middle = doing(cruising(FULL, []), blinker('left'), lane(-1));
  const drawn = reach({ ...middle, plan: [{ id: 'laneChange', at: middle.distance + 1, dir: 1 }], next: 0 }, 'laneChange');
  assert.equal(eventOf(drawn, 'laneChange').dir, 1);
});

test('a red light turns green after the car waits, so stopping before the line is no fault; a long wait at a pedestrian crossing also clears it', () => {
  for (const id of ['light', 'pedestrian', 'minorRoad']) {
    let s = reach(cruising(FULL, [{ id }]), id);
    s = stopHere(until(s, (x) => x.distance > eventOf(x, id).to - 20));
    s = run(s, WAIT_SECONDS + 0.2);
    assert.ok(!has(s, id), id);
    assert.deepEqual(ids(s), [], id);
  }
  const past = broken(FULL, 'light', 'pastLine');
  assert.deepEqual(ids(run(past, WAIT_SECONDS + 1)), ['light-pastLine']);
  assert.ok(past.distance < eventOf(past, 'light').to + BOX);
});

test('the start: no late fault once moving, gears not judged on an automatic, a road without a late rule waits for ever', () => {
  const auto = startScenario(FULL, 'gears');
  assert.ok(ids(auto).includes('start-gears'));
  const automatic = until(act(run(doing(drive(FULL, [{ id: 'start', at: 0 }], 'automatic'), { type: 'belt' }, blinker('left'), { type: 'handbrake' }, gear(1)), 0.5), blinker('left')), (x) => !has(x, 'start'));
  assert.deepEqual(ids(automatic), []);
  const noLate = { ...FULL, faults: FULL.faults.filter((f) => f.check !== 'late') };
  const waiting = run(drive(noLate, [{ id: 'start', at: 0 }]), 40);
  assert.deepEqual([waiting.end, has(waiting, 'start')], [null, true]);
});

test('ending: under the pass mark fails, a stop fault stops, the finish judged passes, and an ended drive ignores ticks and actions', () => {
  const strict = { ...FULL, passMark: 100 };
  const failed = startScenario(strict, 'belt');
  assert.equal(failed.end, 'failed');
  assert.equal(failed.faults.length, 1, 'nothing more once ended');
  assert.equal(tick(failed, 1), failed);
  assert.equal(act(failed, gear(1)), failed);
  const passed = until(doing(cruising(FULL, [{ id: 'finish' }]), blinker('right')), (x) => has(x, 'finish'));
  const done = run(doing(stopHere(passed), gear(-1), gear(-1), gear(-1), { type: 'handbrake' }), 0.3);
  assert.deepEqual([done.end, ids(done)], ['passed', ['finish-gearDown']]);
  const movedOff = run(doing(stopHere(reach(cruising(FULL, [{ id: 'hazard' }]), 'hazard')), brake(false), gear(1)), 0.3);
  assert.ok(!has(movedOff, 'hazard') && ids(movedOff).includes('hazard-triangle'));
});

test('the Đúng/Sai seam: a wrong answer takes 5% of the scale (at least 1), a wrong điểm liệt ends the drive, nothing after the end', () => {
  const s = startDrive({ road: FULL, gearbox: 'manual', random: seeded(1) });
  const wrong = theoryFault(s, { critical: false });
  assert.deepEqual(wrong.faults, [{ id: 'theory', text: THEORY_TEXT, points: 5, at: 0 }]);
  assert.equal(wrong.score, 95);
  assert.equal(theoryFault(startDrive({ road: { ...FULL, start: 20, passMark: 15 }, gearbox: 'manual', random: seeded(1) }), { critical: false }).score, 19);
  assert.equal(theoryFault({ ...s, road: { ...FULL, start: 10 } }, { critical: false }).faults[0].points, 1);
  const critical = theoryFault(s, { critical: true });
  assert.equal(critical.end, 'critical');
  assert.equal(theoryFault(critical, { critical: false }), critical);
});

test('roadOf: the rule set\'s road, else the game\'s', () => {
  assert.equal(roadOf({ road: FULL }), FULL);
  assert.equal(roadOf({}), GAME_ROAD);
});

const without = (list, id) => list.filter((e) => e.id !== id);
for (const [name, road, fragment] of [
  ['not a table', null, 'cần commands'],
  ['faults not a list', { ...FULL, faults: {} }, 'cần commands'],
  ['no source', { ...FULL, source: '' }, 'thiếu source'],
  ['pass mark above the scale', { ...FULL, passMark: 101 }, 'passMark'],
  ['a scale of zero', { ...FULL, start: 0 }, 'passMark'],
  ['a repeated command', { ...FULL, commands: [FULL.commands[0], ...FULL.commands] }, 'duy nhất'],
  ['a repeated fault id', { ...FULL, faults: [...FULL.faults, { ...FULL.faults[0], check: 'signal' }] }, 'duy nhất'],
  ['two faults for one check', { ...FULL, faults: [...FULL.faults, { ...FULL.faults[0], id: 'again' }] }, 'mỗi cặp'],
  ['no finish last', { ...FULL, commands: FULL.commands.slice(0, -1) }, 'lệnh cuối là finish'],
  ['no start first', { ...FULL, commands: FULL.commands.slice(1) }, 'lệnh đầu là start'],
  ['gear up without gear down', { ...FULL, commands: without(FULL.commands, 'gearDown'), faults: FULL.faults.filter((f) => f.in !== 'gearDown') }, 'có gearUp thì phải có gearDown'],
  ['overtake without lane change', { ...FULL, commands: without(FULL.commands, 'laneChange'), faults: FULL.faults.filter((f) => f.in !== 'laneChange') }, 'có overtake thì phải có laneChange'],
  ['an unknown command', { ...FULL, commands: [FULL.commands[0], event('reverse'), ...FULL.commands.slice(1)] }, 'reverse không phải'],
  ['a situation that is a command', { ...FULL, situations: [...FULL.situations, event('finish')] }, 'finish không phải'],
  ['a command with no name', { ...FULL, commands: FULL.commands.map((c) => (c.id === 'hazard' ? { ...c, name: '' } : c)) }, 'hazard: cần name và do'],
  ['a window of zero', { ...FULL, situations: FULL.situations.map((c) => ({ ...c, window: 0 })) }, 'window'],
  ['a signal in words', { ...FULL, commands: FULL.commands.map((c) => (c.id === 'finish' ? { ...c, signal: 'năm mét' } : c)) }, 'signal'],
  ['a gear command with no km/h', { ...FULL, commands: FULL.commands.map((c) => (c.id === 'gearUp' ? { ...c, kmh: 0 } : c)) }, 'gearUp: cần kmh'],
  ['a fault in nowhere', { ...FULL, faults: [...FULL.faults, { id: 'x', in: 'parking', check: 'edge', text: 'x', points: 5 }] }, 'in parking'],
  ['a check the event does not know', { ...FULL, faults: [...FULL.faults, { id: 'x', in: 'light', check: 'edge', text: 'x', points: 5 }] }, 'check edge'],
  ['a fault with no text', { ...FULL, faults: FULL.faults.map((f, i) => (i ? f : { ...f, text: '' })) }, 'thiếu text'],
  ['a fault worth half a point', { ...FULL, faults: FULL.faults.map((f, i) => (i ? f : { ...f, points: 0.5 })) }, 'points'],
  ['a low-gear fault with no speed', { ...FULL, faults: FULL.faults.map((f) => (f.check === 'lowGear' ? { ...f, kmh: undefined } : f)) }, 'cần kmh'],
]) {
  test(`roadProblems: ${name}`, () => assert.ok(roadProblems(road).some((p) => p.includes(fragment)), roadProblems(road).join('\n')));
}
