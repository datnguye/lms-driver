import { isTable } from './catalog.js';
import { byNeed } from './exam.js';
import { cleanDaily } from './game-daily.js';
import { readMaps } from './game-maps.js';
import { itemOf, KINDS } from './game-unlocks.js';
import { readSigns } from './sign-match.js';

/** Chạy Bằng Lái rules as pure functions: question order, the option shown at each Đúng/Sai gate, lanes, reading time, level, score, streak, helmets, items on the road, the end of a run. Time comes in as seconds from the page; every call returns a new run. */

export const LIVES = 3;
export const MAX_LEVEL = 10;
const ROAD_LANES = 3;
const GATE_LANES = 2;
/** The gate the learner said Đúng through (lane 1); Sai is lane 2. */
export const SAID_TRUE = 1;
const RESULT_SECONDS = { right: 1.5, wrong: 3.5 };
const EARLY_BONUS = 50;
const POINTS = 100;
const ANSWERS_PER_LEVEL = 5;
export const ITEM_POINTS = 50;
/** An item meets the bike this share of the cruise after it appears (2.4 s at level 1, 1.2 s from level 10), the rest of the cruise lets it pass by. */
export const ITEM_LEAD = 0.8;
const ITEM_KINDS = ['pothole', 'cone', 'fuel'];
const ITEM_CHANCE = 0.75;
const AIM_CHANCE = 0.6;
const TWO_ITEMS_LEVEL = 3;
const TWO_ITEMS_CHANCE = 0.5;
/** Points for reaching the map's target (Về đích), once a run. */
export const FINISH_BONUS = 200;
const PEAK = { low: 1, high: 6 };

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Thời gian đọc: a second per 15 characters of the text and the `shown` option (1-based), 1.5 s more with an image, within 5–40 s, shortened 3% a level down to 85%. */
export function readSeconds(question, shown, level) {
  const length = question.text.length + question.options[shown - 1].length;
  const base = clamp(length / 15 + (question.image ? 1.5 : 0), 5, 40);
  return base * Math.max(0.85, 1 - 0.03 * (level - 1));
}

/** Mức: one more every 5 answers in the run, up to 10. */
export const levelOf = (answered) => Math.min(MAX_LEVEL, 1 + Math.floor(answered / ANSWERS_PER_LEVEL));

/** Seconds on the open road between two questions. */
export const cruiseSeconds = (level) => Math.max(1.5, 3 - (level - 1) / 6);

/** The Chuỗi đúng multiplier: ×2 from 3 right in a row, ×3 from 6. */
export const multiplier = (streak) => (streak >= 6 ? 3 : streak >= 3 ? 2 : 1);

/** Road speed against level 1, ×1.6 at level 10; the page multiplies by 0.4 while reading, by `cruiseSpeed()` while cruising and 0.6 under reduced motion. */
export const scrollFactor = (level) => 1 + (level - 1) / 15;

const bump = (p) => p / 2 - Math.sin(2 * Math.PI * p) / (4 * Math.PI);

/** The road speed `elapsed` seconds into a cruise of `seconds`, against the normal speed: it eases from ×1 up to ×`peak` mid-cruise and back to ×1 (a sin² bump). */
export const cruiseSpeed = (elapsed, seconds, peak) => 1 + (peak - 1) * Math.sin((Math.PI * elapsed) / seconds) ** 2;

/** How far the road moves in the first `elapsed` seconds of that cruise, in seconds of the normal speed (the integral of `cruiseSpeed`). */
export const cruiseDistance = (elapsed, seconds, peak) => elapsed + (peak - 1) * seconds * bump(elapsed / seconds);

/** The cruise peak (×2 to ×4) that makes the road cover `distance` (seconds of the normal speed) while an item comes from its lead to the bike, so it enters at the top of the road. */
export const cruisePeak = (distance, seconds) => clamp(1 + (distance - seconds * ITEM_LEAD) / (seconds * bump(ITEM_LEAD)), PEAK.low, PEAK.high);

/** The Chuỗi đúng after hitting an obstacle: the multiplier one step down (×3 → 3 right in a row, ×2 or ×1 → none). */
export const streakAfterHit = (streak) => (streak >= 6 ? 3 : 0);

const readTime = (question, shown, level, untimed) => (untimed ? Infinity : readSeconds(question, shown, level));

/** The option shown at the gate of `question`: the right one half the time, else one of the wrong ones, each as likely. */
function shownOf(question, random) {
  if (random() < 0.5) return question.answer;
  const wrong = question.options.map((_, i) => i + 1).filter((n) => n !== question.answer);
  return wrong[Math.floor(random() * wrong.length)];
}

const otherLane = (random) => 1 + Math.floor(random() * (ROAD_LANES - 1));

/**
 * The items drawn for the cruise before question `index` (none before the first): three in four cruises an ổ gà (`pothole`), a nón giao thông (`cone`) or can xăng (`fuel`),
 * in the bike's lane three in five times (`shift` 0), else `shift` lanes to its right, wrapping; from Mức 3 one in two of those cruises a second item `shift` lanes from the first, so a lane always stays free.
 */
function itemsFor(index, random) {
  if (!index || random() >= ITEM_CHANCE) return [];
  const level = levelOf(index);
  const due = cruiseSeconds(level) * ITEM_LEAD;
  const item = (shift) => ({ kind: ITEM_KINDS[Math.floor(random() * ITEM_KINDS.length)], shift, due });
  const first = item(random() < AIM_CHANCE ? 0 : otherLane(random));
  if (level < TWO_ITEMS_LEVEL || random() >= TWO_ITEMS_CHANCE) return [first];
  return [first, item(otherLane(random))];
}

/** The drawn items on the road as the cruise starts with the bike in `lane`: `due` seconds until it meets the bike, `lead` the `due` it appeared with, `aimed` when it came in the bike's lane. */
function placeItems(drawn, lane) {
  let at = lane;
  return drawn.map(({ kind, shift, due }) => {
    at = (at + shift) % ROAD_LANES;
    return { kind, lane: at, due, lead: due, aimed: at === lane };
  });
}

/**
 * A new run over every question, weak ones first, then the least answered, or over a fixed `order` (Thử thách hằng ngày); `report` from `weakReport()`, `criticalFails` from the rule set being practised.
 * `shown`: the option each question's Đúng/Sai gate quotes, drawn with the road items from `random` at the start, so a seeded `random` gives everyone the same run.
 * `lives`: helmets at the start (3), or null for none: then no answer, critical or not, ends the run before its last question. Chờ tôi đọc xong (`untimed`) puts no item on the road.
 * `target`: right answers that reach the map's đích, worth `FINISH_BONUS` once, or null.
 */
export function startRun({ questions, order: fixed, report, criticalFails, untimed, random, lives = LIVES, target = null }) {
  const order = fixed ?? byNeed(questions, report, random);
  const empty = !order.length;
  const shown = order.map((question) => shownOf(question, random));
  const plan = order.map((_, index) => (untimed ? [] : itemsFor(index, random)));
  return {
    order, shown, plan, items: [], met: null, index: 0, phase: empty ? 'over' : 'cruise', clock: cruiseSeconds(1), read: empty ? 0 : readTime(order[0], shown[0], 1, untimed), lane: 1, picked: null, lanes: ROAD_LANES, level: 1, lives,
    score: 0, streak: 0, bestStreak: 0, answered: 0, right: 0, missed: [], last: null, end: empty ? 'done' : null, untimed, criticalFails, target,
  };
}

/** Change lane by `delta`; it forgets the picked option, so the next pick or road tap starts over. */
export function steer(run, delta) {
  return run.end ? run : { ...run, lane: clamp(run.lane + delta, 0, run.lanes - 1), picked: null };
}

/** Cross the gate in the bike's lane: `said` is Đúng (`SAID_TRUE`) or Sai about the shown option, right when it matches whether that option is the answer. */
function answer(run, bonus) {
  const question = run.order[run.index];
  const shown = run.shown[run.index];
  const said = run.lane + 1;
  const right = (said === SAID_TRUE) === (shown === question.answer);
  const critical = Boolean(run.criticalFails && question.critical);
  const streak = right ? run.streak + 1 : 0;
  const points = right ? POINTS * multiplier(streak) + bonus : 0;
  const finish = right && run.right + 1 === run.target ? FINISH_BONUS : 0;
  const helmets = run.lives !== null;
  const lives = right || !helmets ? run.lives : run.lives - 1;
  const answered = run.answered + 1;
  const end = (!right && critical && helmets && 'critical') || (lives === 0 && 'lives') || (run.index + 1 === run.order.length && 'done') || null;
  return {
    ...run, phase: end ? 'over' : 'result', clock: RESULT_SECONDS[right ? 'right' : 'wrong'], level: levelOf(answered), lives, score: run.score + points + finish, streak, bestStreak: Math.max(run.bestStreak, streak),
    answered, right: run.right + Number(right), missed: right ? run.missed : [...run.missed, { id: question.id, shown, said }], last: { id: question.id, shown, said, right, points, critical, finish }, end,
  };
}

/** Đi ngay: cross the gate now in the current lane; the early bonus is the share of reading time left, none when untimed. */
export function go(run) {
  if (run.phase !== 'read') return run;
  return answer(run, run.untimed ? 0 : Math.round(EARLY_BONUS * run.clock / run.read));
}

/** Pick gate `option` on the board (1 Đúng, 2 Sai): the first pick steers to its lane, even the lane the bike is in; picking it again while still in that lane is Đi ngay. */
export function choose(run, option) {
  if (run.phase !== 'read' || !Number.isInteger(option) || option < 1 || option > run.lanes) return run;
  return run.picked === option && run.lane === option - 1 ? go(run) : { ...run, lane: option - 1, picked: option };
}

function nextPhase(run) {
  if (run.phase === 'cruise') return { ...run, phase: 'read', clock: run.read, lanes: GATE_LANES, lane: Math.min(run.lane, GATE_LANES - 1), picked: null };
  if (run.phase === 'read') return answer(run, 0);
  const index = run.index + 1;
  const lane = Math.min(run.lane, ROAD_LANES - 1);
  return { ...run, phase: 'cruise', index, clock: cruiseSeconds(run.level), read: readTime(run.order[index], run.shown[index], run.level, run.untimed), lanes: ROAD_LANES, lane, items: placeItems(run.plan[index], lane) };
}

/**
 * Move the items `seconds` closer; those that reach the bike leave the road in `met`: the one in the bike's lane is hit (an obstacle costs 50, at most the score, and a step of the streak; can xăng earns 50),
 * the others are passed, `dodged` when they came in the bike's lane.
 */
function ride(run, seconds) {
  const items = run.items.map((item) => ({ ...item, due: item.due - seconds }));
  const reached = items.filter((item) => item.due <= 0);
  if (!reached.length) return { ...run, items };
  const hit = reached.find((item) => item.lane === run.lane);
  const obstacle = Boolean(hit) && hit.kind !== 'fuel';
  const points = !hit ? 0 : obstacle ? -Math.min(ITEM_POINTS, run.score) : ITEM_POINTS;
  return {
    ...run, items: items.filter((item) => item.due > 0), score: run.score + points, streak: obstacle ? streakAfterHit(run.streak) : run.streak,
    met: { items: reached.map((item) => ({ kind: item.kind, lane: item.lane, hit: item === hit, dodged: item !== hit && item.aimed })), points },
  };
}

/** Let `seconds` pass: at most one phase change per call (a frame is far shorter than any phase), so `answered` rises by one at most; every item meets the bike before its cruise ends. */
export function tick(run, seconds) {
  if (run.end || !(seconds >= 0)) return run;
  const moved = run.items.length ? ride(run, Math.min(seconds, run.clock)) : run;
  return seconds < moved.clock ? { ...moved, clock: moved.clock - seconds } : nextPhase(moved);
}

/** Dừng chạy. */
export function stopRun(run) {
  return run.end ? run : { ...run, phase: 'over', end: 'stopped' };
}

const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const RIDE_TOP = 100;

/** Gara's saved choice: a string per kind, and `seen`, the item ids already shown; `selection()` decides what is usable. */
function readUnlocks(value) {
  const kinds = KINDS.filter((kind) => typeof value[kind] === 'string').map((kind) => [kind, value[kind]]);
  const seen = Array.isArray(value.seen) ? [...new Set(value.seen.filter((id) => itemOf(id)))] : [];
  return { ...Object.fromEntries(kinds), seen };
}

/**
 * Lưu trò chơi (`lms:<id>:game`): each mode's sub-key cleaned on its own, a broken one back to its default and the rest kept:
 * `best`, `right`, `muted`, `untimed`, `maps` always; `daily`, `signs`, `ride` (`{ best }` out of 100) and `unlocks` only when valid.
 */
export function readGame(value) {
  const ok = isTable(value) ? value : {};
  const daily = cleanDaily(ok.daily);
  const signs = readSigns(ok.signs);
  const ride = isTable(ok.ride) && Number.isFinite(ok.ride.best) && ok.ride.best >= 0 && ok.ride.best <= RIDE_TOP ? { best: ok.ride.best } : null;
  return {
    best: whole(ok.best), right: whole(ok.right), muted: ok.muted === true, untimed: ok.untimed === true, maps: readMaps(ok.maps),
    ...(daily && { daily }), ...(signs && { signs }), ...(ride && { ride }), ...(isTable(ok.unlocks) && { unlocks: readUnlocks(ok.unlocks) }),
  };
}
