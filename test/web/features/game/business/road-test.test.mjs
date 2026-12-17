import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  act, BOX, CHECKS, EDGE, GAME_ROAD, GAME_WINDOW, GEAR_KMH, GEAR_SLACK, GEAR_SPEED_TEXT, gameRoad, gearAdvice, isSituation, lock, MOVE_OFF_GEAR, roadOf, roadProblems, SCENE_LEAD, SETTLE_SECONDS, SIGNAL_GRACE, startDrive, SURPRISE_LEAD, THEORY_CAUSE, THEORY_TEXT,
  theoryFault, tick, WAIT_SECONDS, windowOf,
} from '../../../../../src/web/features/game/business/road-test.js';
import { dataIds, readData, seeded } from '../../../../helpers.mjs';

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
    { id: 'any-gearSpeed', in: 'any', check: 'gearSpeed', text: 'gear', points: 1, every: 3 },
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
const hasStart = (road) => road.commands.some((c) => c.id === 'start');
const hasEvent = (road, id) => [...road.commands, ...road.situations].some((e) => e.id === id);

/** A drive on `road` over a fixed `plan` instead of the drawn one, with a far last event (when the plan has no finish) so the drive goes on. */
function drive(road, plan, gearbox = 'manual') {
  const last = { id: hasStart(road) ? 'finish' : road.situations[0].id, at: 1e6 };
  const full = plan.some((e) => e.id === 'finish') ? plan : [...plan, last];
  return tick({ ...startDrive({ road, gearbox, random: seeded(1) }), plan: full, next: 0, active: [] }, 0.01);
}

/** A clean start (when the road has one) and cruising at 30 km/h in gear 3 in the edge lane, with `events` ahead, 200 m apart from 100 m, and a far last one so the drive goes on. */
function cruising(road, events, gearbox = 'manual') {
  const start = hasStart(road) ? [{ id: 'start', at: 0 }] : [];
  let s = drive(road, [...start, ...events.map((e, i) => ({ at: 100 + 200 * i, ...e }))], gearbox);
  s = doing(s, { type: 'belt' }, blinker('left'), { type: 'handbrake' }, gear(1));
  s = doing(run(s, 0.5), gear(1));
  s = doing(run(s, 0.5), gear(1), blinker('left'));
  return until(s, (x) => x.speed >= 30 && x.distance > 16);
}

const tapBrake = (state) => act(run(act(state, brake(true)), 0.3), brake(false));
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
  if (check === 'gearSpeed') return run(doing(until(doing(cruising(road, []), gear(1), gear(1)), (x) => x.speed >= 50), gear(-1), gear(-1), gear(-1), gear(-1)), 4);
  if (check === 'ignored') return broken(road, ['laneChange', 'overtake', 'hazard', 'finish'].find((id) => hasEvent(road, id) && !own(road, id, 'ignored')), 'ignored');
  let s = cruising(road, []);
  for (let t = 0; t < 4; t += STEP) s = tick(act(s, brake(s.speed > 15)), STEP);
  return s;
}

for (const [name, road] of ROADS) {
  test(`${name}: the road is well-formed`, () => assert.deepEqual(roadProblems(road), []));
  for (const fault of gameRoad(road).faults) {
    test(`${name}: ${fault.id} (${fault.in}, ${fault.check}) is judged`, () => {
      const s = broken({ ...road, passMark: 1 }, fault.in, fault.check);
      const logged = s.faults.find((f) => f.id === fault.id);
      assert.ok(logged, `${ids(s).join(', ')}`);
      assert.deepEqual({ text: logged.text, points: logged.points }, { text: fault.text, points: fault.points });
      assert.ok(Number.isInteger(logged.at) && logged.at >= 0);
      assert.ok(typeof logged.cause === 'string' && logged.cause.length > 5, 'a plain-words cause');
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

const KINDS = [...COMMANDS.slice(1, -1), ...SITUATIONS];
const planOf = (seed, road = FULL, length = 0) => startDrive({ road, gearbox: 'manual', random: seeded(seed), length }).plan;
/** Where an entry's line would be without the surprise: a surprise shows up later by the lead it loses. */
const lineOf = (e) => e.at - (e.surprise ? SCENE_LEAD - SURPRISE_LEAD : 0);

test('the plan: start first and finish last, a whole first round of every kind with the oncoming car right after the overtake, never twice in a row, gaps shrinking, the same for the same seed', () => {
  const p = planOf(3, FULL, 20);
  assert.deepEqual([p[0], p.at(-1).id], [{ id: 'start', at: 0 }, 'finish']);
  const middle = p.slice(1, -1).map((e) => e.id);
  assert.equal(middle.length, 20);
  assert.deepEqual([...middle.slice(0, KINDS.length)].sort(), [...KINDS].sort());
  assert.equal(middle[middle.indexOf('overtake') + 1], 'oncoming');
  assert.ok(middle.every((id, i) => id !== middle[i - 1]));
  assert.ok(p.slice(1).every((e) => e.id !== 'laneChange' || [-1, 1].includes(e.dir)));
  const lines = p.slice(1, -1).map(lineOf);
  const gaps = lines.slice(1).map((at, i) => at - lines[i]);
  assert.equal(lines[0], 50);
  assert.ok(p.at(-1).at - p.at(-2).at >= 80 + 60, 'free road before the finish to announce it');
  assert.ok(gaps[0] > gaps.at(-1) && gaps.every((g) => g >= 80 && g < 130));
  assert.deepEqual(planOf(3, FULL, 20), p);
  assert.notDeepEqual(planOf(4, FULL, 20), p);
  const game = planOf(3, GAME_ROAD).map((e) => e.id);
  assert.ok(game.every((id) => [...SITUATIONS, 'overtake', 'laneChange'].includes(id)) && game.includes('overtake') && game.includes('laneChange'), 'no start, no finish; the game adds vượt xe and chuyển làn');
  const lone = { ...GAME_ROAD, situations: [GAME_ROAD.situations[0]] };
  assert.deepEqual(planOf(1, lone).map((e) => e.id).sort(), ['laneChange', 'light', 'overtake']);
});

test('the plan: about a third of pedestrians, minor roads and oncoming cars are surprises, never a light or a command; a surprise shows up 45 m before its line', () => {
  const entries = [1, 2, 3, 4, 5, 6].flatMap((seed) => planOf(seed, FULL, 30));
  const surprising = entries.filter((e) => e.surprise);
  assert.ok(surprising.every((e) => ['pedestrian', 'minorRoad', 'oncoming'].includes(e.id)));
  const share = surprising.length / entries.filter((e) => ['pedestrian', 'minorRoad', 'oncoming'].includes(e.id)).length;
  assert.ok(share > 0.2 && share < 0.5, String(share));
  assert.deepEqual([windowOf(FULL, { id: 'pedestrian', surprise: true }), windowOf(FULL, { id: 'pedestrian' }), windowOf(FULL, { id: 'hazard' }), windowOf(FULL, { id: 'start' })], [SURPRISE_LEAD, SCENE_LEAD, GAME_WINDOW, 15]);
  assert.deepEqual([isSituation('oncoming'), isSituation('hazard')], [true, false]);
  const drawn = surprising[0];
  const late = reach(cruising(FULL, [{ id: drawn.id, surprise: true }]), drawn.id);
  const on = eventOf(late, drawn.id);
  assert.equal(Math.round(on.to - on.from), SURPRISE_LEAD);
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
  assert.ok(run(doing(top, brake(false), gear(1)), 1).parked, 'a manual car does not move off in top gear');
  const second = doing(until(act(s, brake(true)), (x) => x.parked), brake(false), gear(-1), gear(-1), gear(-1), gear(-1), gear(-1), gear(1), gear(1));
  assert.equal(second.gear, MOVE_OFF_GEAR);
  assert.ok(!second.parked, 'moving off in gear 1 or 2');
  const third = doing(second, brake(true));
  assert.ok(run(doing(until(third, (x) => x.parked), brake(false), gear(1)), 1).parked, 'gear 3 from standing: still');
  const automatic = until(act(doing({ ...top, gearbox: 'automatic' }, brake(false)), gear(1)), (x) => x.speed > 0, 2);
  assert.ok(automatic.speed > 0, 'an automatic moves off at any speed step');
});

test('the plan holds `length` middle events, at least one whole round', () => {
  assert.equal(planOf(2, GAME_ROAD, 10).length, 10);
  assert.equal(planOf(2, FULL, 1).length, 2 + KINDS.length);
});

test('closed: every command and situation that ends, in order, clean when no fault came while it was on', () => {
  const s = pass(pass(cruising(FULL, [{ id: 'oncoming' }, { id: 'pedestrian' }]), 'oncoming'), 'pedestrian');
  assert.deepEqual(s.closed, [{ id: 'start', name: 'start', clean: true }, { id: 'oncoming', name: 'oncoming', clean: false }, { id: 'pedestrian', name: 'pedestrian', clean: false }]);
  const loose = { ...FULL, faults: FULL.faults.filter((f) => f.check !== 'slow') };
  const passive = pass(cruising(loose, [{ id: 'oncoming' }]), 'oncoming');
  assert.deepEqual([passive.closed.at(-1).clean, ids(passive)], [false, []], 'no fault in the table, but no +50 without slowing down');
  const braked = pass(tapBrake(reach(cruising(loose, [{ id: 'oncoming' }]), 'oncoming')), 'oncoming');
  assert.equal(braked.closed.at(-1).clean, true);
  const middle = pass(tapBrake(doing(reach(cruising(loose, [{ id: 'oncoming' }]), 'oncoming'), blinker('left'), lane(-1))), 'oncoming');
  assert.deepEqual([middle.closed.at(-1).clean, ids(middle)], [false, []], 'in the middle lane: no crash, no +50');
  const turning = reach(cruising(loose, [{ id: 'turnRight' }]), 'turnRight');
  assert.equal(pass(act(turning, blinker('right')), 'turnRight').closed.at(-1).clean, false, 'a turn without slowing is not clean');
  assert.equal(pass(tapBrake(act(turning, blinker('right'))), 'turnRight').closed.at(-1).clean, true);
});

test('signalOff is judged 20 m after the start window: switched off in time, no fault and the start closes then', () => {
  const s = drive(FULL, [{ id: 'start', at: 0 }]);
  const leaving = until(doing(s, { type: 'belt' }, blinker('left'), { type: 'handbrake' }, gear(1), gear(1), gear(1)), (x) => x.distance > 16);
  assert.ok(has(leaving, 'start'), 'still on in the grace');
  assert.deepEqual(ids(leaving), []);
  const off = until(act(leaving, blinker('left')), (x) => !has(x, 'start'));
  assert.deepEqual(ids(off), []);
  const kept = until(leaving, (x) => !has(x, 'start'));
  assert.deepEqual(ids(kept), ['start-signalOff']);
  assert.ok(kept.faults[0].at >= 15 + SIGNAL_GRACE - 1);
});

test('lock (Về đích): no fault, no wrong answer is taken off or ends the drive; the plan done says how it stood', () => {
  const locked = lock(cruising({ ...FULL, passMark: 100 }, [{ id: 'oncoming' }]));
  const crashed = pass(doing(reach(locked, 'oncoming'), lane(-1), lane(-1)), 'oncoming');
  assert.deepEqual([crashed.end, ids(crashed), crashed.score], [null, [], 100]);
  assert.equal(theoryFault(locked), locked);
  const done = until({ ...locked, plan: [], next: 0, active: [] }, (x) => x.end, 1);
  assert.equal(done.end, 'passed');
});

test('practice: every fault is taken off but nothing ends the drive early; at the end of the plan it says how it went', () => {
  const practise = (road, plan) => ({ ...drive(road, plan), practice: true });
  const strict = { ...FULL, passMark: 100 };
  const late = run(practise(strict, [{ id: 'start', at: 0 }]), 31);
  assert.deepEqual([late.end, ids(late)], [null, ['start-late']]);
  const finish = (state) => until(state, (x) => x.end);
  const going = (road) => run(doing({ ...practise(road, []), plan: [{ id: 'oncoming', at: 30 }], next: 0 }, { type: 'handbrake' }, gear(1), gear(1)), 1);
  assert.equal(finish(going(FULL)).end, 'passed');
  assert.equal(finish(theoryFault(going(strict))).end, 'failed');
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
  const movedOff = run(doing(stopHere(reach(cruising(FULL, [{ id: 'hazard' }]), 'hazard')), brake(false), gear(-1), gear(-1), gear(1)), 0.3);
  assert.ok(!has(movedOff, 'hazard') && ids(movedOff).includes('hazard-triangle'));
});

test('the Đúng/Sai seam: a wrong answer takes 5% of the scale (at least 1), nothing after the end', () => {
  const s = startDrive({ road: FULL, gearbox: 'manual', random: seeded(1) });
  const wrong = theoryFault(s);
  assert.deepEqual(wrong.faults, [{ id: 'theory', text: THEORY_TEXT, cause: THEORY_CAUSE, points: 5, at: 0 }]);
  assert.equal(wrong.score, 95);
  assert.equal(theoryFault(startDrive({ road: { ...FULL, start: 20, passMark: 15 }, gearbox: 'manual', random: seeded(1) })).score, 19);
  assert.equal(theoryFault({ ...s, road: { ...FULL, start: 10 } }).faults[0].points, 1);
  const over = { ...s, end: 'passed' };
  assert.equal(theoryFault(over), over);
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

const TT12_B = REAL.find(([name]) => name === 'b tt12-2025')[1];
const TT108_B = REAL.find(([name]) => name === 'b tt108-2026')[1];
const E_SCALE = REAL.find(([, road]) => road.start === 20)[1];
const added = (road) => gameRoad(road).faults.filter((f) => !road.faults.includes(f)).map((f) => [f.in, f.check, f.text, f.points, f.every]);

test('gameRoad: vượt xe and chuyển làn join a road without them, before its finish, judged as a traffic breach (game rule); a road that has them keeps its own', () => {
  const ids = (road) => gameRoad(road).commands.map((c) => c.id);
  assert.deepEqual(ids(TT12_B), ['start', 'gearUp', 'gearDown', 'overtake', 'laneChange', 'finish']);
  assert.deepEqual(ids(GAME_ROAD), ['overtake', 'laneChange']);
  assert.deepEqual(ids(TT108_B), TT108_B.commands.map((c) => c.id));
  assert.ok(gameRoad(TT12_B).commands.filter((c) => !TT12_B.commands.includes(c)).every((c) => c.name.endsWith('(luật trò chơi)')));
  const breach = 'Vi phạm quy tắc giao thông (luật trò chơi)';
  assert.deepEqual(added(TT12_B), [['overtake', 'warn', breach, 10, undefined], ['overtake', 'signal', breach, 10, undefined], ['overtake', 'ignored', breach, 10, undefined],
    ['laneChange', 'ignored', breach, 10, undefined], ['laneChange', 'twoLanes', breach, 10, undefined], ['any', 'gearSpeed', GEAR_SPEED_TEXT, 2, 3]]);
  assert.deepEqual(added(TT108_B).map(([where, check]) => `${where} ${check}`), ['any gearSpeed'], 'its own commands keep its own faults');
  assert.ok(added(E_SCALE).every(([, , , points, every]) => points === (every ? 1 : 2)), 'a scale of 20: 2 a breach, 1 a gear that does not fit');
  assert.deepEqual(added(FULL), []);
  assert.deepEqual(gameRoad(gameRoad(TT12_B)), gameRoad(TT12_B));
  assert.deepEqual(roadProblems(gameRoad(TT12_B)), []);
});

for (const [name, drive, advice] of [
  ['gear 3 at 30', { gear: 3, speed: 30 }, null],
  ['gear 3 at its slack', { gear: 3, speed: 30 - GEAR_SLACK }, null],
  ['gear 3 at 19', { gear: 3, speed: 19 }, 'down'],
  ['gear 1 at 45', { gear: 1, speed: 45 }, 'up'],
  ['neutral at 40', { gear: 0, speed: 40 }, null],
  ['standing in gear 5', { gear: 5, speed: 0, parked: true }, null],
  ['automatic D at 5', { gearbox: 'automatic', gear: 5, speed: 5 }, null],
]) {
  test(`gearAdvice: ${name} is ${advice}`, () => assert.equal(gearAdvice({ gearbox: 'manual', parked: false, ...drive }), advice));
}

test('a gear that does not fit the speed: once every 3 seconds on a manual car, never on top of the low-gear fault, never on an automatic', () => {
  const gearIds = (s) => ids(s).filter((id) => ['any-lowGear', 'any-gearSpeed'].includes(id));
  const slow = (road, gearbox) => {
    let s = cruising(road, [], gearbox);
    for (let t = 0; t < 4; t += STEP) s = tick(act(s, brake(s.speed > 12)), STEP);
    return s;
  };
  assert.deepEqual(gearIds(slow(FULL)), ['any-lowGear']);
  assert.deepEqual(gearIds(slow({ ...FULL, faults: without(FULL.faults, 'any-lowGear') })), ['any-gearSpeed']);
  assert.deepEqual(gearIds(slow(FULL, 'automatic')), []);
  assert.equal(anyScenario(FULL, 'gearSpeed').faults.filter((f) => f.id === 'any-gearSpeed').length, 1);
});
