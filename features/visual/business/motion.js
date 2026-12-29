/** Where every vehicle of a scene is, the slider at `v` (0 to 100). Angles in degrees, 0 to the right, clockwise. */
export const CENTRE = [200, 135];
/** Half the width of a road into a junction, and the lanes on it, from its middle outwards. */
export const ROADS = { cross: { half: 40, lanes: [19, 33] }, wide: { half: 57, lanes: [9, 28, 48] }, ring: { half: 32, lanes: [15] } };
export const RING = { outer: 88, inner: 38, lane: 63 };
export const LENGTHS = { you: 34, youMoto: 24, youTrike: 26, car: 34, side: 40, truck: 46, bus: 54, moto: 24, bike: 22, ambulance: 40, police: 34, fire: 52, army: 46, container: 82, rig: 16, trike: 26, walker: 10, train: 200 };
const ARMS = { S: 0, W: 90, N: 180, E: 270 };
const RAD = Math.PI / 180;
const FAR = 250;
const CURVE_STEPS = 12;
/** Pixels in the longest straight piece of a way, so an arrow can end anywhere along it. */
const PIECE = 12;

const steps = (count, at) => Array.from({ length: count + 1 }, (_, i) => at(i / count));
const bend = ([x0, y0], [x1, y1], [x2, y2]) => steps(CURVE_STEPS, (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2]);

/** Points on a smooth line through `points` (Catmull-Rom). */
function smooth(points) {
  return points.slice(1).flatMap((to, i) => {
    const from = points[i];
    const before = points[i - 1] ?? from;
    const after = points[i + 2] ?? to;
    const mix = (t, k) => 0.5 * (2 * from[k] + (to[k] - before[k]) * t + (2 * before[k] - 5 * from[k] + 4 * to[k] - after[k]) * t * t + (3 * from[k] - before[k] - 3 * to[k] + after[k]) * t ** 3);
    return steps(CURVE_STEPS, (t) => [mix(t, 0), mix(t, 1)]);
  });
}

/** A way through a crossing for someone who comes from the bottom; `turn` is the exit, clockwise from where they came. */
function crossing(turn, x, half, start) {
  const from = [x, start];
  if (turn === 180) return [from, [x, -FAR]];
  if (turn === 270) return [from, ...bend([x, half + 8], [x, x], [half + 8, x]), [FAR, x]];
  if (turn === 90) return [from, ...bend([x, 26], [x, -x], [-26, -x]), [-FAR, -x]];
  return [from, ...bend([x, 14], [x, -12], [0, -12]), ...bend([0, -12], [-x, -12], [-x, 14]), [-x, FAR]];
}

/** The same through a roundabout: round the island anticlockwise. */
function rounding(turn, x, start) {
  const enter = 90 - 20;
  const leave = 90 + 20 - (360 - turn);
  const arc = steps(CURVE_STEPS * 2, (t) => (enter + (leave - enter) * t) * RAD).map((a) => [RING.lane * Math.cos(a), RING.lane * Math.sin(a)]);
  const out = (90 - (360 - turn)) * RAD;
  const side = [x * Math.cos(out + Math.PI / 2), x * Math.sin(out + Math.PI / 2)];
  return [[x, start], [x, RING.outer], ...arc, ...[RING.outer, FAR].map((r) => [r * Math.cos(out) + side[0], r * Math.sin(out) + side[1]])];
}

const rotate = ([x, y], degrees) => [CENTRE[0] + x * Math.cos(degrees * RAD) - y * Math.sin(degrees * RAD), CENTRE[1] + x * Math.sin(degrees * RAD) + y * Math.cos(degrees * RAD)];

function wayPoints(road, { kind, from, to, lane = 0, back = 0 }) {
  const { half, lanes } = ROADS[road];
  const turn = (ARMS[to] - ARMS[from] + 360) % 360;
  const start = (road === 'ring' ? RING.outer + 4 : half + 13) + LENGTHS[kind] / 2 + back;
  return (road === 'ring' ? rounding(turn, lanes[lane], start) : crossing(turn, lanes[lane], half, start)).map((point) => rotate(point, ARMS[from]));
}

/** `points` with the direction faced and the distance covered at each. */
function measured(points, backwards) {
  const fine = points.flatMap((p, i) => (i ? steps(Math.max(1, Math.ceil(Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) / PIECE)), (t) => [points[i - 1][0] + (p[0] - points[i - 1][0]) * t, points[i - 1][1] + (p[1] - points[i - 1][1]) * t]) : [p]));
  const kept = fine.filter((p, i) => !i || Math.hypot(p[0] - fine[i - 1][0], p[1] - fine[i - 1][1]) > 0.01);
  return kept.slice(1).map((to, i) => ({ from: kept[i], to, long: Math.hypot(to[0] - kept[i][0], to[1] - kept[i][1]), h: Math.atan2(to[1] - kept[i][1], to[0] - kept[i][0]) / RAD + (backwards ? 180 : 0) }));
}

/** The whole way of a mover as straight pieces. */
export function wayOf(scene, mover) {
  if (mover.from) return measured(wayPoints(scene.road, mover), false);
  return [...measured(smooth(mover.reverse ?? []), true), ...measured(smooth(mover.path ?? []), false)];
}

/** The pose a part `f` (0 to 1) along `way`. */
export function poseOn(way, f) {
  let left = f * way.reduce((sum, piece) => sum + piece.long, 0);
  const piece = way.find((p, i) => { if (left <= p.long || i === way.length - 1) return true; left -= p.long; return false; });
  const t = Math.min(1, left / piece.long);
  return { x: piece.from[0] + (piece.to[0] - piece.from[0]) * t, y: piece.from[1] + (piece.to[1] - piece.from[1]) * t, h: piece.h };
}

/** The turns of a scene whose movers go in order: each the names that go together, and why. */
export function turnsOf({ movers = [] }) {
  const turns = [];
  for (const mover of movers.filter((m) => !m.stay)) {
    if (mover.with) turns.at(-1).names.push(mover.name);
    else turns.push({ names: [mover.name], why: mover.why });
  }
  return turns;
}

/** Which turn runs at `v`; -1 before the first. */
export const turnAt = (scene, v) => (v > 0 ? Math.min(turnsOf(scene).length - 1, Math.floor((v / 100) * turnsOf(scene).length)) : -1);

/** How far along `way` the last place inside the figure is: whoever goes last stays in the picture. */
function stayIn(way) {
  const total = way.reduce((sum, piece) => sum + piece.long, 0);
  const last = way.findLastIndex(({ to: [x, y] }) => x > 24 && x < 376 && y > 24 && y < 246);
  return way.slice(0, last + 1).reduce((sum, piece) => sum + piece.long, 0) / total;
}

/** The trailer of a lorry whose cab is `f` along `way`: its back wheels are pulled along, so they cut the corner. */
export const TRAILER = 62;
export function trailerAt(way, f) {
  const [{ from, h }] = way;
  let back = [from[0] - TRAILER * Math.cos(h * RAD), from[1] - TRAILER * Math.sin(h * RAD)];
  let turned = h;
  let cab = { x: from[0], y: from[1] };
  for (const part of steps(60, (t) => t * f)) {
    cab = poseOn(way, part);
    turned = Math.atan2(cab.y - back[1], cab.x - back[0]) / RAD;
    back = [cab.x - TRAILER * Math.cos(turned * RAD), cab.y - TRAILER * Math.sin(turned * RAD)];
  }
  return { x: (cab.x + back[0]) / 2, y: (cab.y + back[1]) / 2, h: turned };
}

function along(go, v) {
  const next = go.findIndex(([at]) => at >= v);
  if (next === 0) return go[0][1];
  if (next < 0) return go.at(-1)[1];
  const [[a, from], [b, to]] = [go[next - 1], go[next]];
  return from + ((v - a) / (b - a)) * (to - from);
}

/** Whether a timetable keeps its mover on the spot around `v`. */
const standsAt = (go, v) => along(go, Math.max(0, v - 1)) === along(go, Math.min(100, v + 1));

/** Whether a mover goes backwards at `f`: away from where its nose points. */
function backsUp(way, f) {
  const at = poseOn(way, Math.min(f, 0.99));
  const next = poseOn(way, Math.min(f, 0.99) + 0.01);
  return (next.x - at.x) * Math.cos(at.h * RAD) + (next.y - at.y) * Math.sin(at.h * RAD) < 0;
}

/** The blinker of a vehicle: the scene's own, or the side it turns to through a crossing, until it has turned. */
function signalOf({ kind, signal, from, to }, road, f) {
  if (signal || !from || kind === 'bike' || road === 'ring' || f > 0.45) return signal;
  return { 0: 'left', 90: 'left', 270: 'right' }[(ARMS[to] - ARMS[from] + 360) % 360];
}

/** Every mover with its way, how far along it is (`f`), its pose, its `signal`, whether it still `waits` for its turn, stands with the brake on (`held`), or goes `backwards`. */
export function frame(scene, v) {
  const count = turnsOf(scene).length;
  let turn = -1;
  return (scene.movers ?? []).map((mover) => {
    if (!mover.with && !mover.stay) turn += 1;
    const begin = mover.in ?? 0;
    const part = Math.min(1, Math.max(0, (v / 100) * count - turn));
    const way = wayOf(scene, mover);
    const end = mover.kind === 'you' || turn === count - 1 ? stayIn(way) : 1;
    const f = mover.stay ? 0 : Math.min(end, mover.go ? along(mover.go, v) : begin + (1 - begin) * part);
    const waits = mover.stay || (mover.go ? f === mover.go[0][1] : part === 0);
    return { ...mover, way, f, pose: poseOn(way, f), ...(mover.kind === 'rig' ? { trailer: trailerAt(way, f) } : {}), signal: signalOf(mover, scene.road, f), waits, held: mover.go ? standsAt(mover.go, v) : waits, backwards: backsUp(way, f) };
  });
}
