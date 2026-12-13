/** Trees away from the roads and the exercise numbers, and a view box per exercise that holds its steps, marks, rehearsal places and painted lines. */
import { buildPath, pathIndex, poseAt } from '../../../../src/web/features/sim/business/path.js';
import { roadOutline } from '../../../../src/web/features/sim/business/course.js';
import { chevronsOf, cutBy, hazardBox, signBox } from '../../../../test/car-geometry.mjs';
import { letteringBox } from '../../../../src/web/features/sim/course-map.js';

const r1 = (v) => Math.round(v * 10) / 10;

/** A road lettering's box plus 0.2 m, widened along its text (across the road) by a lane width either side, so a frame pulled out to hold the lettering takes in the road's far edge too. */
function roadText(t, lane) {
  const [x0, y0, x1, y1] = letteringBox(t);
  const across = Math.abs(Math.sin((t.deg * Math.PI) / 180)) > 0.5 ? [0.2, lane + 0.2] : [lane + 0.2, 0.2];
  return [x0 - across[0], y0 - across[1], x1 + across[0], y1 + across[1]];
}

/** Clip `[x0, y0, x1, y1]` to the course and grow it until no sign, hazard diamond or road lettering shows cut through on the figure at any width up to FIGURE_ASPECT; returned as a `view` [x, y, width, height]. */
function fit(course, frame) {
  const clip = ([x0, y0, x1, y1]) => [Math.max(0, x0), Math.max(0, y0), Math.min(course.size[0], x1), Math.min(course.size[1], y1)];
  const boxes = [...course.signs.map(signBox), ...course.hazards.map(hazardBox), ...course.texts.map((t) => roadText(t, course.lanes.width))].map(clip);
  const cut = ([x0, y0, x1, y1]) => (b) => cutBy([x0, y0, x1 - x0, y1 - y0], b);
  const snap = ([x0, y0, x1, y1]) => [...[x0, y0].map((v) => Math.floor(v * 10) / 10), ...[x1, y1].map((v) => Math.ceil(v * 10) / 10)];
  let f = snap(clip(frame));
  for (let hit = boxes.find(cut(f)); hit; hit = boxes.find(cut(f))) {
    f = snap(clip([Math.min(f[0], hit[0]), Math.min(f[1], hit[1]), Math.max(f[2], hit[2]), Math.max(f[3], hit[3])]));
  }
  const [x0, y0, x1, y1] = f;
  return [x0, y0, r1(x1 - x0), r1(y1 - y0)];
}

export function scenery(course) {
  const [W, H] = course.size;
  const pts = roadOutline(course, 2).flatMap((r) => r.pts);
  const rects = [...course.open, ...course.exercises.flatMap((e) => [e.backup, ...(e.pockets ?? []), ...(e.bays ?? []), e.deck, e.box].filter(Boolean))];
  const clear = (x, y, gap) => pts.every(([px, py]) => Math.hypot(px - x, py - y) > gap) && rects.every(([a, b, c, d]) => x < a - gap || x > c + gap || y < b - gap || y > d + gap)
    && course.signs.every((s) => Math.hypot(s.x - x, s.y - y) > 4) && course.exercises.flatMap((e) => e.rails ?? []).every(([a, b, , d]) => Math.abs(x - a) > 4 || y < b - 3 || y > d + 3);
  const pins = course.exercises.map((e) => e.at);
  const pinClear = 0.045 * W + 2.6;
  const trees = [];
  for (let y = 8; y < H - 4; y += 17) {
    for (let x = 6 + ((y * 7) % 13); x < W - 4; x += 19 + ((x * y) % 9)) {
      if (clear(x, y, course.lanes.width * 2 + 3) && pins.every(([px, py]) => Math.hypot(px - x, py - y) >= pinClear) && trees.every(([tx, ty]) => Math.hypot(tx - x, ty - y) > 14)) trees.push([Math.round(x), Math.round(y)]);
    }
  }
  const building = [[30, 18, 6], [22, 14, 6]].map((size) => {
    for (let y = 20; y < H - 20; y += 2) {
      for (let x = 20; x < W - 20; x += 2) {
        if (clear(x, y, Math.max(size[0], size[1]) / 2 + course.lanes.width * 2 + 2)) return { at: [x, y], size };
      }
    }
    return null;
  }).find(Boolean);
  const buildings = building ? [building] : [];
  course.scenery = { trees: trees.filter(([x, y]) => !buildings.some(({ at, size }) => Math.abs(x - at[0]) < size[0] / 2 + 3 && Math.abs(y - at[1]) < size[1] / 2 + 3)), buildings };
}

/** Shifts in y (m) tried, smallest first, for a frame that follows the car down the gear-change straight. */
const NUDGES = [0, ...Array.from({ length: 12 }, (_, i) => (i % 2 ? -1 : 1) * 0.5 * Math.ceil((i + 1) / 2))];

/** `rightEdge[no]`: the furthest right exercise `no`'s frame may reach, so a road beside it shows whole or not at all. A frame that follows the car on the gear-change straight shifts up to 3 m in y so no direction chevron or rail shows cut through. */
export function views(course, rightEdge) {
  const path = buildPath(course);
  const avoid = [...chevronsOf(course).map(([x, y]) => [x - 2, y - 2, x + 2, y + 2]), ...course.exercises.flatMap((e) => e.rails ?? []).map(([x, y0, , y1]) => [x - 0.06, y0, x + 0.06, y1])];
  const pose = (at) => poseAt(path, pathIndex(path, at));
  const reach = course.car.length / 2 + 1;
  for (const e of course.exercises) {
    const xs = [];
    const ys = [];
    const add = (x, y, pad = 0) => { xs.push(x - pad, x + pad); ys.push(y - pad, y + pad); };
    for (const s of e.lesson.steps) {
      const p = pose(s.at);
      add(p.x, p.y, reach);
      if (s.mark) add(...s.mark, 2);
    }
    for (const q of course.rehearsal.filter((q) => q.no === e.no)) {
      const p = pose(q.at);
      add(p.x, p.y, reach);
    }
    for (const line of Object.values(e.lines).flatMap((l) => (Array.isArray(l[0]) ? l : [l]))) { add(line[0], line[1]); add(line[2], line[3]); }
    for (const r of [...(e.bays ?? []), ...(e.pockets ?? []), e.box].filter(Boolean)) { add(r[0], r[1]); add(r[2], r[3]); }
    if (e.corners) e.corners.forEach(([x, y]) => add(x, y, 3));
    if (e.slope) add(e.slope.foot[0] + 38, e.slope.foot[1]);
    let [x0, y0, x1, y1] = [Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) + 4, Math.max(...ys) + 4];
    if (x1 - x0 < 30) { const c = (x0 + x1) / 2; [x0, x1] = [c - 15, c + 15]; }
    if (y1 - y0 < 20) { const c = (y0 + y1) / 2; [y0, y1] = [c - 10, c + 10]; }
    if (y1 - y0 < (x1 - x0) / 2.2) { const c = (y0 + y1) / 2; const h = (x1 - x0) / 2.2; [y0, y1] = [c - h / 2, c + h / 2]; }
    if (x1 - x0 < (y1 - y0) / 1.4) { const c = (x0 + x1) / 2; const w = (y1 - y0) / 1.4; [x0, x1] = [c - w / 2, c + w / 2]; }
    const over = x1 - (rightEdge[e.no] ?? x1);
    if (over > 0) [x0, x1] = [x0 - over, x1 - over];
    e.view = fit(course, [x0, y0, x1, y1]);
    if (e.straight) {
      const follow = (at) => {
        const p = pose(at);
        const left = Math.max(0, p.x - 15);
        const frames = NUDGES.map((dy) => fit(course, [left, p.y - 12 + dy, left + 30, p.y + 12 + dy]));
        const frame = frames.find((f) => !avoid.some((b) => cutBy(f, b)));
        if (!frame) throw new Error(`bài ${e.no}: no frame within 3 m of ${at} clears the chevrons and rails`);
        return frame;
      };
      for (const s of e.lesson.steps) s.view = follow(s.at);
      for (const q of course.rehearsal.filter((q) => q.no === e.no)) q.view = follow(q.at);
    }
  }
}
