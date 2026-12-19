import { isTable } from '../../../core/business/catalog.js';
import { cleanDaily } from '../../daily/business/game-daily.js';
import { readMaps } from './game-maps.js';
import { itemOf, KINDS } from '../../garage/business/game-unlocks.js';
import { mulberry32, shuffle } from '../../../core/business/random.js';
import { act, lock, startDrive, theoryFault, tick as tickDrive } from './road-test.js';

/** Chạy Bằng Lái rules as pure functions: the drive (`road-test.js`) with its Điểm thi, the Đúng/Sai gates between its commands and situations (sign order, the statement shown, reading time), level, score, streak, the end of a run. Time comes in as seconds from the page; every call returns a new run. */

export const MAX_LEVEL = 10;
const GATE_LANES = 2;
/** The gate the learner said Đúng through (lane 1); Sai is lane 2. */
export const SAID_TRUE = 1;
const RIGHT_SECONDS = 1.5;
const WRONG_SECONDS = 3.5;
const EARLY_BONUS = 50;
const POINTS = 100;
const ANSWERS_PER_LEVEL = 5;
/** Points for a command or situation done without a fault. */
export const EVENT_POINTS = 50;
/** The Đúng/Sai gates a run holds at most: the map's 10 right answers and two to spare; the drive is the main part, the questions sit between its commands. */
export const GATES = 12;
/** A gate owed opens at once, lead or not, when the next command or situation is this close (metres), so it never waits behind it. */
export const GATE_ROOM = 20;
/** Points for reaching the map's target (Về đích), once a run. */
export const FINISH_BONUS = 200;
/** Metres of Đường thưởng after Về đích before the run ends (game rule). */
export const BONUS_METRES = 300;
/** Hạt giống are 32-bit: below this. */
export const SEED_LIMIT = 2 ** 32;

const LOOK_SECONDS = 5;
const CHARS_PER_SECOND = 15;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Thời gian đọc: 5 s to look at the sign and a second per 15 characters of the statement, shortened 3% a level down to 85%. */
export const readSeconds = (text, level) => (LOOK_SECONDS + text.length / CHARS_PER_SECOND) * Math.max(0.85, 1 - 0.03 * (level - 1));

/** Mức: one more every 5 answers in the run, up to 10. */
export const levelOf = (answered) => Math.min(MAX_LEVEL, 1 + Math.floor(answered / ANSWERS_PER_LEVEL));

/** Seconds on the open road between two questions. */
export const cruiseSeconds = (level) => Math.max(1.5, 3 - (level - 1) / 6);

/** The Chuỗi đúng multiplier: ×2 from 3 right in a row, ×3 from 6. */
export const multiplier = (streak) => (streak >= 6 ? 3 : streak >= 3 ? 2 : 1);

/** How long the verdict stays: 1.5 s after a right answer; after a wrong one long enough to read `why` (never under 3.5 s), until Đi tiếp when untimed. */
function verdictSeconds(right, { why }, untimed) {
  if (right) return RIGHT_SECONDS;
  return untimed ? Infinity : Math.max(WRONG_SECONDS, 2 + why.length / CHARS_PER_SECOND);
}

/** The statement on the board at gate `index`. */
const statementAt = ({ order, shown }, index) => order[index].statements[shown[index] - 1];

/** The reading time of gate `index`, 0 past the last one. */
const readOf = (run, index, level) => (index >= run.order.length ? 0 : run.untimed ? Infinity : readSeconds(statementAt(run, index).text, level));

/** The statement (1-based) shown at the gate of `sign`: a true one half the time, else a false one, each as likely. */
function shownOf(sign, random) {
  const right = random() < 0.5;
  const pool = sign.statements.flatMap((statement, i) => (statement.right === right ? [i + 1] : []));
  return pool[Math.floor(random() * pool.length)];
}

/**
 * A new run: a drive on `road` (`roadOf` of the rule set being practised) with `gearbox` (`startDrive`), and Đúng/Sai gates between its commands and situations,
 * over the road `signs` in a random order, at most `GATES`, or over a fixed `order` (Thử thách hằng ngày, every one).
 * `seed` (Hạt giống, drawn from `random` before anything else when not given): the statement each gate shows, then the drive's plan, come from it, so the same signs and seed give the same run (Đua cùng lượt), whatever `random` the page has.
 * `practice`: the drive never ends early (`startDrive`). `untimed` (Chờ tôi đọc xong): no reading time. `target`: right answers that reach the map's đích, worth `FINISH_BONUS` once, or null.
 * A gate opens `cruiseSeconds()` after a command or situation ends (sooner when the next is within `GATE_ROOM`), once none is on; the drive stands still while it is open (`read`, `result`), so no command comes while a question is read.
 */
export function startRun({ signs, order: fixed, untimed, random, seed = Math.floor(random() * SEED_LIMIT), road, gearbox, practice = false, target = null }) {
  const order = fixed ?? shuffle(signs, random).slice(0, GATES);
  const seeded = mulberry32(seed);
  const shown = order.map((sign) => shownOf(sign, seeded));
  const drive = startDrive({ road, gearbox, random: seeded, practice, length: order.length + 1 });
  return {
    seed, order, shown, drive, owed: 0, index: 0, phase: 'cruise', clock: 0, read: readOf({ order, shown, untimed }, 0, 1), lane: null, picked: null, lanes: GATE_LANES, level: 1,
    score: 0, streak: 0, bestStreak: 0, answered: 0, right: 0, missed: [], last: null, cleared: null, end: null, untimed, target, bonusAt: null,
  };
}

/** Change the gate lane by `delta` while a question is read (from no choice: left is Đúng, right is Sai); it forgets the picked gate, so the next pick or road tap starts over. */
export function steer(run, delta) {
  if (run.end || run.phase !== 'read') return run;
  return { ...run, lane: run.lane === null ? Number(delta > 0) : clamp(run.lane + delta, 0, run.lanes - 1), picked: null };
}

/** One thing the learner does in the car (`act` of road-test), only while driving: at a gate the car stands still and only a brake let go goes through; a run that is over changes nothing. */
export function drive(run, action) {
  const letGo = action.type === 'brake' && !action.on;
  return run.end || (run.phase !== 'cruise' && !letGo) ? run : over({ ...run, drive: act(run.drive, action) });
}

const over = (run) => (run.drive.end && !run.end ? { ...run, phase: 'over', end: run.drive.end } : run);

/**
 * Cross the gate in the gate lane: `said` is Đúng (`SAID_TRUE`) or Sai about the statement shown, right when it matches whether that statement is true, or null with no lane chosen (wrong);
 * a wrong one is a theory fault on the drive; `truth` is the gate of the right judgement. The answer that reaches the target locks the drive (Về đích).
 */
function answer(run, bonus) {
  const sign = run.order[run.index];
  const { id } = sign;
  const shown = run.shown[run.index];
  const said = run.lane === null ? null : run.lane + 1;
  const truth = statementAt(run, run.index).right ? SAID_TRUE : 2;
  const right = said === truth;
  const streak = right ? run.streak + 1 : 0;
  const points = right ? POINTS * multiplier(streak) + bonus : 0;
  const finish = right && run.right + 1 === run.target ? FINISH_BONUS : 0;
  const answered = run.answered + 1;
  const drive = right ? run.drive : theoryFault(run.drive);
  return over({
    ...run, drive: finish ? lock(drive) : drive, bonusAt: finish ? drive.distance : run.bonusAt, phase: 'result', clock: verdictSeconds(right, sign, run.untimed), level: levelOf(answered), score: run.score + points + finish, streak, bestStreak: Math.max(run.bestStreak, streak),
    answered, right: run.right + Number(right), missed: right ? run.missed : [...run.missed, { id, shown, said }], last: { id, shown, said, truth, right, points, finish },
  });
}

/** Past the verdict: back on the road with the next sign. */
const onward = (run) => ({ ...run, phase: 'cruise', index: run.index + 1, clock: 0, read: readOf(run, run.index + 1, run.level) });

/** Đi ngay: cross the gate now in the current lane; the early bonus is the share of reading time left, none when untimed. After a wrong answer it is Đi tiếp: drive on without waiting for the verdict to go. */
export function go(run) {
  if (run.phase === 'result' && !run.last.right) return onward(run);
  if (run.phase !== 'read' || run.lane === null) return run;
  return answer(run, run.untimed ? 0 : Math.round(EARLY_BONUS * run.clock / run.read));
}

/** Pick gate `option` on the board (1 Đúng, 2 Sai): the first pick moves to its lane, even the lane already in; picking it again while still in that lane is Đi ngay. */
export function choose(run, option) {
  if (run.phase !== 'read' || !Number.isInteger(option) || option < 1 || option > run.lanes) return run;
  return run.picked === option && run.lane === option - 1 ? go(run) : { ...run, lane: option - 1, picked: option };
}

/** Drive on: the commands and situations that end owe a gate each (while questions are left) and earn `EVENT_POINTS` when clean; a gate opens once none is on and its lead has run out or the next one is near. */
function cruise(run, seconds) {
  const drove = tickDrive(run.drive, seconds);
  const ended = drove.closed.slice(run.drive.closed.length);
  const owed = Math.min(run.owed + ended.length, run.order.length - run.index);
  const clock = ended.length ? cruiseSeconds(run.level) : Math.max(0, run.clock - seconds);
  const points = ended.filter((e) => e.clean).length * EVENT_POINTS;
  const bonusOver = run.bonusAt !== null && drove.distance >= run.bonusAt + BONUS_METRES;
  const next = over({ ...run, drive: drove, owed, clock, score: run.score + points, cleared: ended.length ? ended : run.cleared, ...(bonusOver && { phase: 'over', end: 'passed' }) });
  const near = drove.next < drove.plan.length && drove.plan[drove.next].at - drove.distance < GATE_ROOM;
  if (next.end || !owed || drove.active.length || (clock > 0 && !near)) return next;
  return { ...next, phase: 'read', owed: owed - 1, clock: next.read, lane: null, picked: null };
}

/** Let `seconds` pass: the drive moves while cruising; at most one phase change per call (a frame is far shorter than any phase), so `answered` rises by one at most. */
export function tick(run, seconds) {
  if (run.end || !(seconds >= 0)) return run;
  if (run.phase === 'cruise') return cruise(run, seconds);
  if (seconds < run.clock) return { ...run, clock: run.clock - seconds };
  if (run.phase === 'read') return answer(run, 0);
  return onward(run);
}

/** Dừng chạy; on Đường thưởng the locked result stands. */
export function stopRun(run) {
  return run.end ? run : { ...run, phase: 'over', end: run.bonusAt === null ? 'quit' : 'passed' };
}

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

/** Gara's saved choice: a string per kind, and `seen`, the item ids already shown; `selection()` decides what is usable. */
function readUnlocks(value) {
  const kinds = KINDS.filter((kind) => typeof value[kind] === 'string').map((kind) => [kind, value[kind]]);
  const seen = Array.isArray(value.seen) ? [...new Set(value.seen.filter((id) => itemOf(id)))] : [];
  return { ...Object.fromEntries(kinds), seen };
}

/**
 * Lưu trò chơi (`lms:<id>:game`): each mode's sub-key cleaned on its own, a broken one back to its default and the rest kept:
 * `best`, `right`, `muted`, `untimed`, `maps` always; `daily` and `unlocks` only when valid; any other sub-key is dropped.
 */
export function readGame(value) {
  const ok = isTable(value) ? value : {};
  const daily = cleanDaily(ok.daily);
  return {
    best: whole(ok.best), right: whole(ok.right), muted: ok.muted === true, untimed: ok.untimed === true, maps: readMaps(ok.maps),
    ...(daily && { daily }), ...(isTable(ok.unlocks) && { unlocks: readUnlocks(ok.unlocks) }),
  };
}
