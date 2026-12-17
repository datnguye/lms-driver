import { isText } from '../../../core/business/classes.js';
import { shuffle } from '../../../core/business/random.js';

/**
 * Đường trường in Chạy Bằng Lái as pure functions: the car (lane, speed, gear, blinkers, brakes, belt, horn, hazard lights, warning triangle, distance),
 * the plan of Lệnh của sát hạch viên and Tình huống drawn at the start, and the judge that takes each Lỗi off the Điểm thi with the rule set's own text.
 * The numbers below are game rules (the circulars give none); every number that is an exam rule comes from the rule set's `road`.
 */

export const LANES = 3;
export const EDGE = LANES - 1;
export const GEAR_KMH = [0, 10, 20, 30, 40, 50];
const TOP_GEAR = GEAR_KMH.length - 1;
const ACCEL = 8;
const COAST = 4;
const BRAKE = 30;
export const GAME_WINDOW = 80;
export const SCENE_LEAD = 60;
export const BOX = 12;
export const WAIT_SECONDS = 4;
export const SETTLE_SECONDS = 10;
export const TWO_LANES_SECONDS = 1.5;
export const SLOW_KMH = 5;
export const SIGNAL_GRACE = 20;
export const SURPRISE_LEAD = 45;
const SURPRISE_SHARE = 1 / 3;
const SURPRISES = ['pedestrian', 'minorRoad', 'oncoming'];
export const MOVE_OFF_GEAR = 2;
/** Km/h a manual gear holds either side of its own speed in `GEAR_KMH` before the gear does not fit the speed (game rule). */
export const GEAR_SLACK = 10;
const GAME_FAULT_SHARE = 0.1;
const GEAR_FAULT_SHARE = 0.02;
const GEAR_EVERY = 3;
const GAP = { first: 50, most: 110, least: 80, step: 4, jitter: 20, finish: 60 };
const THEORY_SHARE = 0.05;
export const THEORY_TEXT = 'Trả lời sai câu biển báo (luật trò chơi)';
/** Nguyên nhân: what the learner did wrong in plain words, by `in.check` or by `check`; the verbatim text of the rule set stays beside it. */
const CAUSES = {
  'start.signal': 'Xuất phát không xi nhan trái', 'start.handbrake': 'Xuất phát chưa nhả phanh tay', 'overtake.signal': 'Vượt xe không xi nhan trái', 'turnLeft.signal': 'Rẽ trái không xi nhan',
  'turnRight.signal': 'Rẽ phải không xi nhan', 'gearUp.change': 'Không tăng số kịp', 'gearDown.change': 'Không giảm số kịp', 'pedestrian.yield': 'Không dừng cho người đi bộ',
  'minorRoad.yield': 'Không nhường xe trên đường chính', 'hazard.ignored': 'Không dừng xe khi có nguy hiểm',
  belt: 'Chưa thắt dây an toàn', signal: 'Dừng xe không xi nhan phải', handbrake: 'Dừng xe không kéo phanh tay', gears: 'Không lên số kịp', late: 'Xuất phát quá chậm',
  signalOff: 'Quên tắt xi nhan trái', warn: 'Vượt xe không còi hay nháy pha', twoLanes: 'Chuyển hai làn một lúc', slow: 'Không giảm tốc', lane: 'Không vào làn rẽ',
  neutral: 'Dừng xe không về số N hay P', triangle: 'Không đặt biển cảnh báo', edge: 'Dừng xe không sát lề phải', gearDown: 'Không giảm số trước khi dừng', pastLine: 'Dừng quá vạch dừng',
  red: 'Vượt đèn đỏ', accident: 'Ở làn trái khi gặp xe ngược chiều', laneSignal: 'Đổi làn không xi nhan', lowGear: 'Số cao mà chạy chậm', gearSpeed: 'Số không hợp tốc độ', ignored: 'Không làm theo lệnh',
};
export const THEORY_CAUSE = 'Trả lời sai câu Đúng/Sai';
const causeOf = (where, check) => CAUSES[`${where}.${check}`] ?? CAUSES[check];

const COMMANDS = ['start', 'gearUp', 'gearDown', 'overtake', 'laneChange', 'turnLeft', 'turnRight', 'hazard', 'finish'];
const SITUATIONS = ['light', 'pedestrian', 'minorRoad', 'oncoming'];
const STOPS = ['hazard', 'finish'];
const WAITS = ['light', 'pedestrian', 'minorRoad'];
const TURN = ['signal', 'slow', 'lane'];
const TURNS = ['turnLeft', 'turnRight'];
/** The checks the judge knows, by the command or situation a fault is `in` (`any`: anywhere on the drive). */
export const CHECKS = {
  start: ['belt', 'signal', 'handbrake', 'gears', 'late', 'signalOff'], gearUp: ['change'], gearDown: ['change'], overtake: ['warn', 'signal', 'ignored'], laneChange: ['twoLanes', 'ignored'],
  turnLeft: TURN, turnRight: TURN, hazard: ['signal', 'neutral', 'handbrake', 'triangle', 'ignored'], finish: ['signal', 'gearDown', 'edge', 'neutral', 'handbrake', 'ignored'],
  light: ['red', 'pastLine'], pedestrian: ['yield'], minorRoad: ['slow', 'yield'], oncoming: ['slow', 'accident'], any: ['laneSignal', 'lowGear', 'gearSpeed', 'ignored', 'accident'],
};
const COMMAND_PARAMS = { start: ['gear'], gearUp: ['gears', 'kmh'], gearDown: ['gears', 'kmh'] };
const FAULT_PARAMS = { late: ['seconds'], lowGear: ['gear', 'kmh', 'every'], gearSpeed: ['every'] };
const NEEDS = { gearUp: 'gearDown', gearDown: 'gearUp', overtake: 'laneChange' };

const BREACH = 'Vi phạm quy tắc giao thông (luật trò chơi)';
/** Hạng A1, A and B1 have no road test: the game's own traffic situations, faults and pass mark, all game rules. */
export const GAME_ROAD = {
  source: 'Luật trò chơi: hạng này không thi đường trường', start: 100, passMark: 80, commands: [],
  situations: [
    { id: 'light', name: 'Đèn tín hiệu', do: 'Đèn đỏ: dừng trước vạch dừng, đèn xanh mới đi', window: null },
    { id: 'pedestrian', name: 'Người đi bộ qua đường', do: 'Dừng trước vạch, chờ người đi bộ qua hết', window: null },
    { id: 'oncoming', name: 'Xe đi ngược chiều', do: 'Đi về bên phải, không ở làn trái khi gặp xe', window: null },
  ],
  faults: [
    { id: 'red', in: 'light', check: 'red', text: BREACH, points: 10 },
    { id: 'yield', in: 'pedestrian', check: 'yield', text: BREACH, points: 10 },
    { id: 'lane-signal', in: 'any', check: 'laneSignal', text: BREACH, points: 10 },
    { id: 'accident', in: 'any', check: 'accident', text: 'Va chạm với xe ngược chiều (luật trò chơi)', points: 'stop' },
  ],
};

/** The road the drive follows under a rule set: its own `road`, else the game's. */
export const roadOf = (rule) => rule.road ?? GAME_ROAD;

/** Vượt xe and chuyển làn on a road that has none (game rule), and the faults that judge them. */
const GAME_MOVES = [
  { id: 'overtake', name: 'Vượt xe (luật trò chơi)', do: 'Bấm còi hoặc nháy đèn pha, bật xi nhan trái rồi sang làn trái để vượt', window: null },
  { id: 'laneChange', name: 'Chuyển làn (luật trò chơi)', do: 'Bật xi nhan về phía được lệnh rồi chuyển sang làn bên cạnh, mỗi lần một làn', window: null },
];
const GAME_MOVE_CHECKS = { overtake: ['warn', 'signal', 'ignored'], laneChange: ['ignored', 'twoLanes'] };
export const GEAR_SPEED_TEXT = 'Tay số không phù hợp với tốc độ (luật trò chơi)';

/**
 * The road as the game drives it (game rule): `road` with vượt xe and chuyển làn when it has none (before its finish), each judged by the game's own faults (10% of the scale, at least 1, `BREACH`)
 * and never by the rule set's `any` faults, which are for its own commands; and `gearSpeed` when it has none (2% of the scale, at least 1, every 3 seconds).
 */
export function gameRoad(road) {
  const ids = road.commands.map((c) => c.id);
  const moves = GAME_MOVES.filter((m) => !ids.includes(m.id));
  const finish = ids.includes('finish') ? road.commands.length - 1 : road.commands.length;
  const commands = [...road.commands.slice(0, finish), ...moves, ...road.commands.slice(finish)];
  const share = (part) => Math.max(1, Math.round(road.start * part));
  const added = moves.flatMap(({ id }) => GAME_MOVE_CHECKS[id].map((check) => ({ id: `game-${id}-${check}`, in: id, check, text: BREACH, points: share(GAME_FAULT_SHARE) })));
  const gearSpeed = road.faults.some((f) => f.check === 'gearSpeed') ? [] : [{ id: 'game-gear-speed', in: 'any', check: 'gearSpeed', text: GEAR_SPEED_TEXT, points: share(GEAR_FAULT_SHARE), every: GEAR_EVERY }];
  return { ...road, commands, faults: [...road.faults, ...added, ...gearSpeed] };
}

/** Whether a manual car's gear does not fit its speed (game rule): moving in gear 1–5 more than `GEAR_SLACK` km/h off that gear's speed; `up` or `down` is the way to change. */
export function gearAdvice({ gearbox, gear, speed, parked }) {
  if (gearbox !== 'manual' || parked || !gear) return null;
  const off = speed - GEAR_KMH[gear];
  if (Math.abs(off) <= GEAR_SLACK) return null;
  return off > 0 ? 'up' : 'down';
}

export const isSituation = (id) => SITUATIONS.includes(id);

/** The metres a plan entry stays on before its line or end: the rule set's `window`, else the game's (a surprise situation shows up later). */
export function windowOf(road, entry) {
  if (entry.surprise) return SURPRISE_LEAD;
  return [...road.commands, ...road.situations].find((e) => e.id === entry.id)?.window ?? (isSituation(entry.id) ? SCENE_LEAD : GAME_WINDOW);
}

const positive = (value) => typeof value === 'number' && value > 0;
const missing = (entry, names) => names.filter((name) => !positive(entry[name]));

function eventProblems(entry, known) {
  const where = `road, ${entry.id}`;
  const problems = known.includes(entry.id) ? [] : [`road: ${entry.id} không phải lệnh hay tình huống trang biết`];
  if (!isText(entry.name) || !isText(entry.do)) problems.push(`${where}: cần name và do`);
  if (!(entry.window === null || positive(entry.window))) problems.push(`${where}: window phải là số mét hoặc null`);
  if (!(entry.signal === undefined || entry.signal === null || positive(entry.signal))) problems.push(`${where}: signal phải là số mét hoặc null`);
  const need = missing(entry, COMMAND_PARAMS[entry.id] ?? []);
  if (need.length) problems.push(`${where}: cần ${need.join(', ')}`);
  return problems;
}

function faultProblems(fault, ids) {
  const where = `road, lỗi ${fault.id}`;
  const problems = [];
  if (!(ids.includes(fault.in) && CHECKS[fault.in].includes(fault.check))) problems.push(`${where}: in ${fault.in} không có check ${fault.check}`);
  if (!isText(fault.text)) problems.push(`${where}: thiếu text`);
  if (!(fault.points === 'stop' || (Number.isInteger(fault.points) && fault.points > 0))) problems.push(`${where}: points phải là số điểm hoặc stop`);
  const need = missing(fault, FAULT_PARAMS[fault.check] ?? []);
  if (need.length) problems.push(`${where}: cần ${need.join(', ')}`);
  return problems;
}

/** Why a rule set's `road` cannot be driven, as sentences for the page; an empty list means well-formed. */
export function roadProblems(road) {
  if (!road || ![road.commands, road.situations, road.faults].every(Array.isArray)) return ['road: cần commands, situations, faults là danh sách'];
  const problems = isText(road.source) ? [] : ['road: thiếu source'];
  if (!(positive(road.start) && Number.isInteger(road.passMark) && road.passMark >= 1 && road.passMark <= road.start)) problems.push('road: start phải lớn hơn 0, passMark từ 1 đến start');
  const ids = [...road.commands, ...road.situations].map((e) => e.id);
  if (new Set(ids).size !== ids.length || new Set(road.faults.map((f) => f.id)).size !== road.faults.length) problems.push('road: id lệnh, tình huống và lỗi phải duy nhất');
  if (new Set(road.faults.map((f) => `${f.in} ${f.check}`)).size !== road.faults.length) problems.push('road: mỗi cặp in, check chỉ một lỗi');
  const commands = road.commands.map((c) => c.id);
  if (commands.length && (commands[0] !== 'start' || commands.at(-1) !== 'finish')) problems.push('road: lệnh đầu là start, lệnh cuối là finish');
  problems.push(...Object.entries(NEEDS).filter(([id, need]) => commands.includes(id) && !commands.includes(need)).map(([id, need]) => `road: có ${id} thì phải có ${need}`));
  problems.push(...road.commands.flatMap((c) => eventProblems(c, COMMANDS)), ...road.situations.flatMap((s) => eventProblems(s, SITUATIONS)));
  problems.push(...road.faults.flatMap((f) => faultProblems(f, [...ids, 'any'])));
  return problems;
}

/** The first round: shuffled, with the oncoming car right after an overtake (the car still out of the right lane). */
function firstRound(kinds, random) {
  const round = shuffle(kinds, random);
  if (!round.includes('overtake') || !round.includes('oncoming')) return round;
  const rest = round.filter((id) => id !== 'oncoming');
  rest.splice(rest.indexOf('overtake') + 1, 0, 'oncoming');
  return rest;
}

/**
 * The middle of the drive: every command but start and finish and every situation in rounds, each shuffled, with no kind twice in a row, `length` events but at least one whole round;
 * a third of the pedestrians, minor roads and oncoming cars are surprises (shown later, same line); the gaps shrink as the drive goes on.
 */
function drawPlan(road, random, length) {
  const kinds = [...road.commands.filter((c) => !['start', 'finish'].includes(c.id)), ...road.situations].map((e) => e.id);
  const order = firstRound(kinds, random);
  const count = Math.max(length, kinds.length);
  while (order.length < count) {
    const next = shuffle(kinds, random);
    order.push(...(next[0] === order.at(-1) ? [...next.slice(1), next[0]] : next));
  }
  let at = GAP.first;
  const plan = order.slice(0, count).map((id, i) => {
    const surprise = SURPRISES.includes(id) && random() < SURPRISE_SHARE;
    const entry = { id, at: at + (surprise ? windowOf(road, { id }) - SURPRISE_LEAD : 0), ...(surprise && { surprise }), ...(id === 'laneChange' && { dir: random() < 0.5 ? -1 : 1 }) };
    at += Math.max(GAP.least, GAP.most - GAP.step * i) + Math.floor(random() * GAP.jitter);
    return entry;
  });
  return road.commands.some((c) => c.id === 'start') ? [{ id: 'start', at: 0 }, ...plan, { id: 'finish', at: at + GAP.finish }] : plan;
}

/**
 * A new drive on `road` (from `roadOf`) with `gearbox` `manual` (N, 1–5), `automatic` (P, then D at five speeds: gear up and down read as faster and slower) or `none` (xe máy: five speeds).
 * Điểm thi (`score`) starts at `road.start`; the car stands at the right edge, gear N or P, handbrake on, belt off. `random` draws the plan, so a seeded one gives the same drive; the plan's middle holds at least `length` events.
 * `practice` (Thử thách hằng ngày): every fault is still taken off, but nothing ends the drive before the plan is done; `end` then says how it went.
 * `closed`: the commands and situations already over, in order, `{ id, name, clean }` (`clean`: no fault while it was on).
 */
export function startDrive({ road: given, gearbox, random, practice = false, length = 0 }) {
  const road = gameRoad(given);
  const state = {
    road, gearbox, practice, lane: EDGE, speed: 0, gear: 0, parked: true, blinker: null, brake: false, handbrake: true, belt: false, hazard: false, distance: 0, time: 0,
    score: road.start, faults: [], end: null, plan: drawPlan(road, random, length), next: 0, active: [], closed: [], lowGear: 0, gearSpeed: 0, lastLane: null,
  };
  return openDue(state);
}

const faultOf = (road, where, check) => road.faults.find((f) => f.in === where && f.check === check) ?? road.faults.find((f) => f.in === 'any' && f.check === check) ?? null;

/** Take the fault for `check` in event `where` off the Điểm thi, when the rule set has one; a `stop` fault or a score under the pass mark ends the drive. */
function fault(state, where, check) {
  const found = faultOf(state.road, where, check);
  if (!found || state.end || state.locked) return state;
  return charge(state, { id: found.id, text: found.text, cause: causeOf(where, check), points: found.points });
}

/** How the drive stands: `stopped` after a đình chỉ fault, `failed` under the pass mark, else `passed`. */
const verdict = ({ faults, score, road }) => (faults.some((f) => f.points === 'stop') ? 'stopped' : score < road.passMark ? 'failed' : 'passed');

function charge(state, { id, text, cause, points }) {
  const score = points === 'stop' ? state.score : state.score - points;
  const next = { ...state, score, faults: [...state.faults, { id, text, cause, points, at: Math.round(state.distance) }] };
  const end = verdict(next);
  return { ...next, end: state.practice || end === 'passed' ? null : end };
}

const patch = (state, event, fields) => ({ ...state, active: state.active.map((e) => (e === event ? { ...e, ...fields } : e)) });

const checks = (state, where, list) => list.reduce((s, [check, broken]) => (broken ? fault(s, where, check) : s), state);

function laneDir(state, dir) {
  if (state.lane === 0) return 1;
  if (state.lane === EDGE) return -1;
  return dir;
}

/** The plan entry as the sát hạch viên gives it now: a gear command the car cannot do turns the other way, an overtake from the left lane becomes a lane change. */
function issue(state, entry) {
  if (entry.id === 'gearUp' && state.gear >= TOP_GEAR) return { id: 'gearDown' };
  if (entry.id === 'gearDown' && state.gear <= 1) return { id: 'gearUp' };
  if (entry.id === 'overtake' && state.lane === 0) return { id: 'laneChange', dir: 1 };
  if (entry.id === 'laneChange') return { id: 'laneChange', dir: laneDir(state, entry.dir) };
  return { id: entry.id };
}

function open(state, entry) {
  const { id, dir } = issue(state, entry);
  const spec = [...state.road.commands, ...state.road.situations].find((e) => e.id === id);
  const situation = isSituation(id);
  return {
    id, kind: situation ? 'situation' : 'command', name: spec.name, do: spec.do, spec, dir, from: state.distance, to: state.distance + windowOf(state.road, { id, surprise: entry.surprise }), issued: state.time,
    speed: state.speed, gear: state.gear, lowest: state.gear, braked: false, warned: false, done: false, doneAt: null, departed: false, reached: false, signalled: false,
    stop: null, neutral: false, handbraked: false, triangle: false, waited: 0, passedLine: false, faultsBefore: state.faults.length,
  };
}

function openDue(state) {
  let next = state;
  while (next.next < next.plan.length && next.plan[next.next].at <= next.distance) next = { ...next, active: [...next.active, open(next, next.plan[next.next])], next: next.next + 1 };
  return next;
}

function speedAfter(state, seconds) {
  if (state.parked) return 0;
  if (state.brake) return Math.max(0, state.speed - BRAKE * seconds);
  const target = GEAR_KMH[state.gear];
  return state.speed > target ? Math.max(target, state.speed - COAST * seconds) : Math.min(target, state.speed + ACCEL * seconds);
}

const slowed = (event, state) => event.braked || state.speed <= event.speed - SLOW_KMH;
const geared = (state) => state.gearbox === 'manual';
const neutral = (state) => state.gear === 0;

/** What the event sees of this moment of the drive. */
function watch(event, state) {
  const next = { ...event, braked: event.braked || state.brake, lowest: state.parked ? event.lowest : Math.min(event.lowest, state.gear) };
  if (event.id === 'start') return { ...next, reached: event.reached || state.gear >= event.spec.gear };
  if (event.id === 'gearUp' || event.id === 'gearDown') return { ...next, done: event.done || changed(event, state) };
  if (STOPS.includes(event.id)) return watchStop(next, state);
  if (WAITS.includes(event.id) && state.parked) return { ...next, waited: event.waited + state.dt };
  return next;
}

/** Tăng số or giảm số: `gears` tay số (manual only) and at least `kmh` km/h up or down since the command. */
function changed(event, state) {
  const up = event.id === 'gearUp';
  const { gears, kmh } = event.spec;
  const gear = !geared(state) || (up ? state.gear >= event.gear + gears : state.gear <= event.gear - gears);
  return gear && (up ? state.speed >= event.speed + kmh : state.speed <= event.speed - kmh);
}

function watchStop(event, state) {
  const metres = event.spec.signal;
  const signalled = event.signalled || (state.blinker === 'right' && (metres ? state.distance <= event.from + metres : !event.stop));
  if (!state.parked) return { ...event, signalled };
  const stop = event.stop ?? { at: state.time, lane: state.lane };
  return { ...event, signalled, stop, neutral: event.neutral || neutral(state), handbraked: event.handbraked || state.handbrake };
}

/** Judge an event that is due and say whether it closes: `[state, closed, fields]` (`fields`: what the event keeps of the judging when it stays on). */
function judge(event, state) {
  if (event.id === 'start') return judgeStart(event, state);
  if (event.id === 'gearUp' || event.id === 'gearDown') return event.done ? [state, true] : due(state, event, 'change');
  if (event.id === 'overtake') return event.done ? [state, true] : due(state, event, 'ignored');
  if (event.id === 'laneChange') return event.done ? [state, state.time - event.doneAt > TWO_LANES_SECONDS] : due(state, event, 'ignored');
  if (TURNS.includes(event.id)) return judgeTurn(event, state);
  if (STOPS.includes(event.id)) return judgeStop(event, state);
  if (event.id === 'oncoming') return state.distance < event.to ? [state, false] : [checks(state, 'oncoming', [['accident', state.lane === 0], ['slow', !slowed(event, state)]]), true];
  if (event.id === 'light') return judgeLight(event, state);
  return judgeYield(event, state);
}

function due(state, event, check) {
  return state.distance < event.to ? [state, false] : [fault(state, event.id, check), true];
}

function judgeStart(event, state) {
  const late = faultOf(state.road, 'start', 'late');
  if (!event.departed) return late && state.time - event.issued >= late.seconds ? [fault(state, 'start', 'late'), true] : [state, false];
  if (state.distance < event.to) return [state, false];
  const judged = event.geared ? state : checks(state, 'start', [['gears', geared(state) && !event.reached]]);
  if (state.blinker === 'left' && state.distance < event.to + SIGNAL_GRACE) return [judged, false, { geared: true }];
  return [checks(judged, 'start', [['signalOff', state.blinker === 'left']]), true];
}

function judgeTurn(event, state) {
  if (state.distance < event.to) return [state, false];
  const side = event.id === 'turnLeft' ? 'left' : 'right';
  const judged = checks(state, event.id, [['signal', state.blinker !== side], ['slow', !slowed(event, state)], ['lane', state.lane !== (side === 'left' ? 0 : EDGE)]]);
  return [{ ...judged, blinker: judged.blinker === side ? null : judged.blinker }, true];
}

function judgeStop(event, state) {
  if (!event.stop) return due(state, event, 'ignored');
  const hazard = event.id === 'hazard';
  const settled = !state.parked || state.time - event.stop.at >= SETTLE_SECONDS || (event.neutral && event.handbraked && (!hazard || event.triangle));
  if (!settled) return [state, false];
  const judged = checks(state, event.id, [
    ['signal', !event.signalled], ['neutral', state.gearbox !== 'none' && !event.neutral], ['handbrake', !event.handbraked], ['triangle', !event.triangle],
    ['edge', event.stop.lane !== EDGE], ['gearDown', geared(state) && event.lowest >= event.gear],
  ]);
  return [judged, true];
}

function judgeLight(event, state) {
  if (event.waited >= WAIT_SECONDS) return [state, true];
  if (state.distance > event.to + BOX) return [fault(state, 'light', 'red'), true];
  return [state, false];
}

function judgeYield(event, state) {
  if (event.waited >= WAIT_SECONDS) return [state, true];
  if (state.distance <= event.to) return [state, false];
  return [checks(state, event.id, [['yield', true], ['slow', !slowed(event, state)]]), true];
}

/** Đỗ quá vạch at a red light: stopped between the line and the far side of the junction. */
function pastLine(state) {
  const event = state.active.find((e) => e.id === 'light' && !e.passedLine && state.parked && state.distance > e.to);
  if (!event) return state;
  return patch(fault(state, 'light', 'pastLine'), event, { passedLine: true });
}

/** What the bubble asks that no fault of the table checks, needed for a clean close (game rule): slow down and keep to the right lane for an oncoming car, slow down to turn. */
function reacted(event, state) {
  if (event.id === 'oncoming') return slowed(event, state) && state.lane === EDGE;
  return !TURNS.includes(event.id) || slowed(event, state);
}

function runEvents(state) {
  let next = state;
  const active = [];
  for (const event of state.active) {
    const seen = watch(event, next);
    const [judged, closed, fields] = judge(seen, next);
    next = judged;
    if (closed) next = { ...next, closed: [...next.closed, { id: seen.id, name: seen.name, clean: next.faults.length === seen.faultsBefore && reacted(seen, next) }] };
    else active.push({ ...seen, ...fields });
  }
  return { ...next, active };
}

/** The `any` fault for `check` once every `every` seconds that `on` lasts, its seconds kept in the state under the check's name. */
function everyFaults(state, check, on, seconds) {
  const rule = faultOf(state.road, 'any', check);
  if (!rule || !on) return { ...state, [check]: 0 };
  let next = { ...state, [check]: state[check] + seconds };
  while (next[check] >= rule.every && !next.end) next = { ...fault(next, 'any', check), [check]: next[check] - rule.every };
  return next;
}

/** Lỗi of a manual gear that does not fit the speed: `lowGear` (the rule set's high gear too slowly), else `gearSpeed` (`gearAdvice`, game rule). */
function gearFaults(state, seconds) {
  const low = faultOf(state.road, 'any', 'lowGear');
  const lugging = Boolean(low) && geared(state) && !state.parked && state.gear >= low.gear && state.speed < low.kmh;
  return everyFaults(everyFaults(state, 'lowGear', lugging, seconds), 'gearSpeed', !lugging && gearAdvice(state) !== null, seconds);
}

/** The plan is done (on a road test, the finish judged): đạt with the Điểm thi still at the pass mark, or, in practice, how it went. */
const finished = (state) => (state.end || state.active.length || state.next < state.plan.length ? state : { ...state, end: verdict(state) });

/** Thắt dây an toàn, xi nhan trái and phanh tay as the car leaves the start line, judged on the car just before it moved. */
const departure = (state, before) => checks(state, 'start', [['belt', !before.belt], ['signal', before.blinker !== 'left'], ['handbrake', before.handbrake]]);

/** Let `seconds` pass: the car moves, the events see it and are judged, the plan issues what the car has reached, and the drive may end. */
export function tick(state, seconds) {
  if (state.end || !(seconds > 0)) return state;
  const speed = speedAfter(state, seconds);
  const distance = state.distance + ((state.speed + speed) / 2 / 3.6) * seconds;
  const moved = { ...state, speed, distance, time: state.time + seconds, parked: speed === 0, dt: seconds };
  const leaving = state.distance === 0 && distance > 0 && state.active.some((e) => e.id === 'start');
  const started = leaving ? departure(patch(moved, moved.active.find((e) => e.id === 'start'), { departed: true }), state) : moved;
  const { dt, ...ran } = runEvents(pastLine(gearFaults(started, seconds)));
  return finished(ran.end ? ran : openDue(ran));
}

function steer(state, delta) {
  const lane = Math.min(EDGE, Math.max(0, state.lane + delta));
  if (state.parked || lane === state.lane) return state;
  const side = delta < 0 ? 'left' : 'right';
  const moved = { ...state, lane, lastLane: { time: state.time, delta } };
  const overtake = state.active.find((e) => e.id === 'overtake' && !e.done);
  if (overtake && delta < 0) {
    const judged = checks(moved, 'overtake', [['warn', !overtake.warned], ['signal', state.blinker !== 'left']]);
    return patch(judged, overtake, { done: true });
  }
  const change = state.active.find((e) => e.id === 'laneChange' && e.dir === delta);
  const twice = change?.done && state.lastLane?.delta === delta && state.time - state.lastLane.time <= TWO_LANES_SECONDS;
  const judged = checks(moved, 'laneChange', [['laneSignal', state.blinker !== side], ['twoLanes', twice]]);
  return change && !change.done ? patch(judged, change, { done: true, doneAt: state.time }) : judged;
}

const mark = (state, id, field) => patch(state, state.active.find((e) => e.id === id), { [field]: true });

/**
 * One thing the learner does: `{ type: 'lane', delta }` (±1, not while stopped), `{ type: 'gear', delta }` (±1 within N/P and 5; a gear up moves a stopped car off, even in top gear, but a manual one only into gear 1 or 2),
 * `{ type: 'blinker', side }` (left or right, toggles), `{ type: 'brake', on }`, `handbrake`, `belt`, `hazard` (toggles), `horn` and `flash` (còi, nháy đèn pha), `triangle` (đặt biển cảnh báo, only when stopped).
 */
export function act(state, action) {
  if (state.end) return state;
  switch (action.type) {
    case 'lane': return steer(state, action.delta);
    case 'gear': {
      const gear = Math.min(TOP_GEAR, Math.max(0, state.gear + action.delta));
      return { ...state, gear, parked: state.parked && (action.delta <= 0 || (geared(state) && gear > MOVE_OFF_GEAR)) };
    }
    case 'blinker': return { ...state, blinker: state.blinker === action.side ? null : action.side };
    case 'brake': return { ...state, brake: action.on };
    case 'handbrake': return { ...state, handbrake: !state.handbrake };
    case 'belt': return { ...state, belt: !state.belt };
    case 'hazard': return { ...state, hazard: !state.hazard };
    case 'horn':
    case 'flash': return mark(state, 'overtake', 'warned');
    case 'triangle': return state.parked ? mark(state, 'hazard', 'triangle') : state;
    default: return state;
  }
}

/** The Điểm thi a wrong Đúng/Sai answer takes off `road` (game rule): 5% of the scale, at least 1. */
export const theoryPoints = (road) => Math.max(1, Math.round(road.start * THEORY_SHARE));

/** The seam with the Đúng/Sai gates of the run (game rule): a wrong answer takes 5% of the scale off the Điểm thi (5 of 100, 1 of 20), named `THEORY_TEXT`. */
export function theoryFault(state) {
  if (state.end || state.locked) return state;
  return charge(state, { id: 'theory', text: THEORY_TEXT, cause: THEORY_CAUSE, points: theoryPoints(state.road) });
}

/** Chốt (Về đích, game rule): the drive's exam result is final; from now on no fault is taken off and nothing ends the drive early. */
export const lock = (state) => ({ ...state, locked: true });
