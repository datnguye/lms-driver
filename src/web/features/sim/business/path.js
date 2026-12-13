/** Đường đi mẫu: the sample path from course.json as pure functions, for placing the car on the lesson and rehearsal figures. */
import { filletPath, nearestIndex, resample, samplePath, wrapAngle } from './course.js';

const STEP = 0.2;
const ROUTE_SAMPLE = 0.5;
const JOIN = 0.01;
const JUMP = 1;

function pieceStart(traj, ref) { return typeof ref === 'string' ? traj[ref][0] : ref; }
function pieceEnd(traj, ref) { return typeof ref === 'string' ? traj[ref].at(-1) : ref; }

/** Poses every 0.2 m along the course's path segments: route stretches (filleted centreline, when the course has a route), straight lines, SVG paths `d`, and precomputed trajectories. */
export function buildPath(course) {
  const { fillet, segments, trajectories } = course.path;
  const route = course.route && resample(filletPath(samplePath(course.route, ROUTE_SAMPLE, false), fillet), STEP);
  const poses = [];
  const marks = [];
  segments.forEach(({ dir, pieces }, seg) => {
    marks.push(poses.length);
    for (const piece of pieces) {
      if (piece.traj) {
        poses.push(...trajectories[piece.traj].map(([x, y, h]) => ({ x, y, h, dir, seg, fixed: true })));
        continue;
      }
      const pts = piece.d ? samplePath(piece.d, STEP) : piece.route
        ? route.slice(nearestIndex(route, pieceEnd(trajectories, piece.route[0])), nearestIndex(route, pieceStart(trajectories, piece.route[1])) + 1)
        : resample(piece.line, STEP);
      const joins = poses.length && Math.hypot(pts[0][0] - poses.at(-1).x, pts[0][1] - poses.at(-1).y) <= JOIN;
      poses.push(...pts.slice(joins ? 1 : 0).map(([x, y]) => ({ x, y, dir, seg })));
    }
  });
  poses.forEach((p, i) => {
    if (p.fixed) return;
    const a = poses[i - 1]?.seg === p.seg ? poses[i - 1] : p;
    const b = poses[i + 1]?.seg === p.seg ? poses[i + 1] : p;
    p.h = Math.atan2(b.y - a.y, b.x - a.x) + (p.dir < 0 ? Math.PI : 0);
  });
  if (course.vehicle?.type === 'trailer') trailerPoses(poses, course.vehicle).forEach((t, i) => { poses[i].trailer = t; });
  return { poses, marks };
}

/**
 * Rơ moóc kéo theo: the trailer body's pose `{ x, y, h }` at every tractor pose. The coupling sits `hitch` m behind the tractor's centre, the trailer axle `tow` m behind the coupling and `axle` m behind the body's centre, dragged toward the coupling.
 * A forward run drags it on from where the run before left it (in line at the start and after a jump over 1 m); a reverse run is worked backward from its last pose, in line there, since pushing a trailer forward in time is unstable.
 */
export function trailerPoses(poses, { trailer: { hitch, tow, axle } }) {
  const out = [];
  const wheels = [];
  const jump = (i) => !i || Math.hypot(poses[i].x - poses[i - 1].x, poses[i].y - poses[i - 1].y) > JUMP;
  const place = (i, from) => {
    const { x, y, h } = poses[i];
    const coupling = [x - hitch * Math.cos(h), y - hitch * Math.sin(h)];
    const d = from ? Math.hypot(from[0] - coupling[0], from[1] - coupling[1]) : 0;
    const back = d ? [(from[0] - coupling[0]) / d, (from[1] - coupling[1]) / d] : [-Math.cos(h), -Math.sin(h)];
    wheels[i] = [coupling[0] + back[0] * tow, coupling[1] + back[1] * tow];
    out[i] = { x: wheels[i][0] - back[0] * axle, y: wheels[i][1] - back[1] * axle, h: Math.atan2(-back[1], -back[0]) };
    return wheels[i];
  };
  for (let i = 0; i < poses.length;) {
    let j = i;
    while (j + 1 < poses.length && poses[j + 1].dir === poses[i].dir && !jump(j + 1)) j += 1;
    const reverse = poses[i].dir < 0;
    let from = reverse || jump(i) ? null : wheels[i - 1];
    for (let n = 0; n <= j - i; n += 1) from = place(reverse ? j - n : i + n, from);
    i = j + 1;
  }
  return out;
}

/** The pose index of a position: a point `[x, y]` (nearest pose), `{ segment, frac, back }`, or `"end"`. */
export function pathIndex(path, at) {
  if (at === 'end') return path.poses.length - 1;
  if (Array.isArray(at)) return nearestIndex(path.poses.map((p) => [p.x, p.y]), at);
  const from = path.marks[at.segment];
  const to = path.marks[at.segment + 1] ?? path.poses.length;
  return from + Math.round((to - from) * (at.frac ?? 0)) - (at.back ?? 0);
}

/** The pose `f` poses along the path (fractional, interpolated, clamped to the path). */
export function poseAt(path, f) {
  const { poses } = path;
  const k = Math.max(0, Math.min(poses.length - 1, f));
  const i = Math.floor(k);
  const a = poses[i];
  const b = poses[Math.min(poses.length - 1, i + 1)];
  const u = k - i;
  const mix = (p, q) => ({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, h: p.h + wrapAngle(q.h - p.h) * u });
  return a.trailer ? { ...mix(a, b), trailer: mix(a.trailer, b.trailer) } : mix(a, b);
}
