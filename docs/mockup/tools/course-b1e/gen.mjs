/**
 * Sa hình for B1 and the E classes (BE, C1E, CE, D1E, D2E, DE): course.json per class and the module.json `simulator` block, written into
 * lms-data (LMS_DATA, default ../lms-data). Geometry follows QCVN 15:2026 2.1.14 and 2.1.15.13–14 for the page's illustrative vehicles
 * (VEHICLES); every course is checked with the page's own buildPath (trailer included) and a failed check throws.
 * Run: node docs/mockup/tools/course-b1e/gen.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { samplePath } from '../../../../src/web/features/sim/business/course.js';
import { buildPath, pathIndex } from '../../../../src/web/features/sim/business/path.js';
import { edgeMargin, FIGURE_ASPECT, hugs, inkBox, mapPole, mapSize, NUMBER_CLEAR_PX, OUT_CLEAR, PAINT_OUT, paintRuns, PHONE_FIGURE, textBox } from '../../../../test/car-geometry.mjs';
import { RULES } from './rules.mjs';

const DATA = path.resolve(import.meta.dirname, '..', '..', '..', '..', process.env.LMS_DATA ?? '../lms-data');
const r2 = (v) => Math.round(v * 100) / 100;
const pt = ([x, y]) => `${r2(x)} ${r2(y)}`;
const poly = (pts) => `M${pts.map(pt).join(' L')}`;
const circle = ([x, y], r) => `M${r2(x + r)} ${r2(y)} A${r} ${r} 0 1 1 ${r2(x - r)} ${r2(y)} A${r} ${r} 0 1 1 ${r2(x + r)} ${r2(y)} Z`;
const unit = ([x, y]) => { const d = Math.hypot(x, y); return [x / d, y / d]; };
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const fail = (msg) => { throw new Error(msg); };
/** A failure another choice may avoid (a wider swing, another bearing for the cọc numbers): callers that can choose again catch it. */
const retry = (msg) => { throw new RangeError(msg); };

/**
 * Illustrative vehicles (the page's pick, not verified). B1: within QCVN 2.2.4 (at most 3,0 × 1,5 m). BE, C1E, D1E, D2E, DE (2.2.12): the
 * matching class's QCVN minimum car (B: the sân B car) towing a drawbar trailer hitched at its tail, its axle mid-body. CE (2.2.11): a tractor
 * towing a semi-trailer, the kingpin 1,2 m ahead of the tractor's tail, the axles near the trailer's rear.
 */
const VEHICLES = {
  b1: { type: 'trike', length: 2.5, width: 1.4 },
  be: { type: 'trailer', length: 4.4, width: 1.7, turnRadius: 5.1, trailer: { length: 5.0, width: 2.0, hitch: 2.2, tow: 3.7, axle: 0 } },
  c1e: { type: 'trailer', length: 5.4, width: 1.7, turnRadius: 5.7, trailer: { length: 5.5, width: 2.2, hitch: 2.7, tow: 4.0, axle: 0 } },
  ce: { type: 'trailer', length: 6.0, width: 2.5, turnRadius: 6.5, trailer: { length: 10.0, width: 2.5, hitch: 1.8, tow: 7.4, axle: 3.4 } },
  d1e: { type: 'trailer', length: 5.2, width: 1.9, turnRadius: 6.1, trailer: { length: 5.0, width: 2.0, hitch: 2.6, tow: 3.7, axle: 0 } },
  d2e: { type: 'trailer', length: 6.2, width: 2.0, turnRadius: 7.0, trailer: { length: 5.0, width: 2.0, hitch: 3.1, tow: 3.7, axle: 0 } },
  de: { type: 'trailer', length: 8.9, width: 2.4, turnRadius: 7.9, trailer: { length: 5.0, width: 2.2, hitch: 4.45, tow: 3.7, axle: 0 } },
};
/** aE: the whole combination, tractor front to trailer rear. */
const overall = (v) => v.length / 2 + v.trailer.hitch + v.trailer.tow - v.trailer.axle + v.trailer.length / 2;
const vn = (v) => String(r2(v)).replace('.', ',');
const widest = (v) => Math.max(v.width, v.trailer.width);

function corners({ x, y, h }, l, w) {
  const f = [Math.cos(h), Math.sin(h)];
  const n = [-f[1], f[0]];
  return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([a, b]) => [x + a * f[0] + b * n[0], y + a * f[1] + b * n[1]]);
}
function rectDist({ x, y, h }, l, w, p) {
  const d = sub(p, [x, y]);
  const u = Math.abs(d[0] * Math.cos(h) + d[1] * Math.sin(h)) - l;
  const v = Math.abs(-d[0] * Math.sin(h) + d[1] * Math.cos(h)) - w;
  return Math.hypot(Math.max(u, 0), Math.max(v, 0));
}
/** Both bodies of a pose (tractor, then trailer when there is one) as [pose, half length, half width]. */
const bodies = (veh, p, t) => [[p, veh.length / 2, veh.width / 2], ...(t ? [[t, veh.trailer.length / 2, veh.trailer.width / 2]] : [])];

/** A course's poses (repo buildPath) with the trailer beside each, and a position finder for `{ segment, frac }`. */
function walk(course, veh) {
  const path = buildPath(course);
  const trailer = veh.trailer ? path.poses.map((p) => p.trailer) : null;
  for (let i = 1; i < path.poses.length; i += 1) {
    const [a, b] = [path.poses[i - 1], path.poses[i]];
    const turn = Math.abs(Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)));
    if (a.seg === b.seg && turn > 0.25) fail(`${course.name}: heading jumps ${turn.toFixed(2)} rad at pose ${i}`);
  }
  const at = (segment, test) => {
    const from = path.marks[segment];
    const to = path.marks[segment + 1] ?? path.poses.length;
    const i = path.poses.slice(from, to).findIndex(test);
    if (i < 0) fail(`${course.name}: no pose in segment ${segment} for a step`);
    const frac = Math.round((i / (to - from)) * 10000) / 10000;
    return { segment, frac };
  };
  const pose = (pos) => { const i = pathIndex(path, pos); return [path.poses[i], trailer?.[i]]; };
  const nearest = (segment, point, keep = () => true) => {
    const from = path.marks[segment];
    const to = path.marks[segment + 1] ?? path.poses.length;
    let best = from;
    let gap = Infinity;
    for (let i = from; i < to; i += 1) {
      if (!keep(path.poses[i])) continue;
      const d = Math.min(...bodies(veh, path.poses[i], trailer?.[i]).map(([q, l, hw]) => rectDist(q, l, hw, point)));
      if (d < gap) [best, gap] = [i, d];
    }
    return { segment, frac: Math.round(((best - from) / (to - from)) * 10000) / 10000 };
  };
  return { path, trailer, at, pose, nearest };
}

function checkMarks(course, veh, w) {
  const steps = course.exercises.flatMap((e) => e.lesson.steps.map((s) => ({ ...s, view: s.view ?? e.view })));
  const asked = course.rehearsal.map((q) => ({ ...q, view: q.view ?? course.exercises.find((e) => e.no === q.no).view }));
  for (const s of [...steps, ...asked]) {
    const [p, t] = w.pose(s.at);
    const inView = ([x, y]) => x >= s.view[0] && y >= s.view[1] && x <= s.view[0] + s.view[2] && y <= s.view[1] + s.view[3];
    if (!inView([p.x, p.y])) fail(`${course.name}: "${(s.text ?? s.scene).slice(0, 40)}" outside its view`);
    if (s.mark) {
      const near = Math.min(...bodies(veh, p, t).map(([q, l, hw]) => rectDist(q, l, hw, s.mark)));
      if (near > 2) fail(`${course.name}: mark of "${s.text.slice(0, 40)}" is ${near.toFixed(2)} m from the vehicle`);
      if (!inView(s.mark)) fail(`${course.name}: mark of "${s.text.slice(0, 40)}" outside its view`);
    }
  }
}

/** Ring of the step's mark as drawn (radius 1,6 m plus its stroke). */
const RING = 1.8;
const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
/** A label as Sơ đồ sân of `course` draws it on a 390 px phone. */
const onMap = (course, t) => ({ ...t, size: mapSize(t.size, course.size[0]) });
const inset = ([x0, y0, x1, y1], m) => [x0 + m, y0 + m, x1 - m, y1 - m];
const holds = (f, b) => b[0] >= f[0] && b[1] >= f[1] && b[2] <= f[2] && b[3] <= f[3];

/**
 * A step or question frame inside the exercise's `band` [x, y, w, h, tall]: `tall` m tall (the band's height when not given; taller, up to
 * the band, when the rest does not fit, or 1 m taller at a time while no frame of that height does) and at most FIGURE_ASPECT times as wide, holding the whole vehicle `pad` m clear (0,1 m when 0,3
 * leaves no such frame), the step's mark ring and the points `keep`, every label and cọc chuẩn whole and edgeMargin inside or OUT_CLEAR
 * outside, every line or gate run along an edge PAINT_IN_PX inside or PAINT_OUT outside it (hugs), as near centred on them as the labels allow.
 */
function frameFor(course, veh, w, band, pos, mark, keep = [], pad = 0.3) {
  const [p, t] = w.pose(pos);
  const pts = [...bodies(veh, p, t).flatMap(([q, l, hw]) => corners(q, l + pad, hw + pad)), ...(mark ? [add(mark, [-RING, 0]), add(mark, [RING, 0]), add(mark, [0, -RING]), add(mark, [0, RING])] : []), ...keep];
  const spread = (k) => Math.max(...pts.map((q) => q[k])) - Math.min(...pts.map((q) => q[k])) + 0.05;
  const H = r2(Math.min(Math.max(band[4] ?? band[3], spread(1), spread(0) / FIGURE_ASPECT), band[3]));
  const W = Math.floor(Math.min(band[2], FIGURE_ASPECT * H) * 100) / 100;
  const range = (k, size) => {
    const vs = pts.map((q) => q[k]);
    const lo = Math.max(band[k], Math.max(...vs) - size);
    const hi = Math.min(band[k] + band[k + 2] - size, Math.min(...vs));
    return { lo, hi, want: Math.min(hi, Math.max(lo, (Math.min(...vs) + Math.max(...vs)) / 2 - size / 2)) };
  };
  const [X, Y] = [range(0, W), range(1, H)];
  if (X.lo > X.hi + 0.005 || Y.lo > Y.hi + 0.005) retry(`${course.name}: the vehicle at ${r2(p.x)},${r2(p.y)} does not fit a ${W} × ${r2(H)} m frame`);
  const boxes = unitBoxes(course);
  const inks = unitBoxes(course, inkBox);
  const m = edgeMargin(W, H);
  const runs = paintRuns(course);
  const cut = (x, y) => { const f = [x, y, x + W, y + H]; return boxes.some((b, i) => overlaps(inset(f, -OUT_CLEAR), inks[i]) && !holds(inset(f, m - 1e-9), b)) || runs.some((r) => hugs(f, r)); };
  const tries = ({ lo, hi, want }, k, size) => [...new Set([want, lo, hi, ...[...boxes, ...inks].flatMap((b) => [b[k] - m - 0.01, b[k + 2] + m + 0.01 - size, b[k + 2] + OUT_CLEAR + 0.01, b[k] - OUT_CLEAR - 0.01 - size, b[k + 2] + 0.2, b[k] - 0.2 - size]), ...runs.filter((r) => r[0] === k).flatMap(([, at]) => [at - m - 0.01, at + m + 0.01 - size, at + PAINT_OUT + 0.01, at - PAINT_OUT - 0.01 - size])]
    .map((v) => Math.round(v * 100) / 100).filter((v) => v >= lo - 0.005 && v <= hi + 0.005))];
  const ys = tries(Y, 1, H);
  const best = tries(X, 0, W).flatMap((x) => ys.map((y) => [x, y])).filter(([x, y]) => !cut(x, y)).sort((a, b) => Math.hypot(a[0] - X.want, a[1] - Y.want) - Math.hypot(b[0] - X.want, b[1] - Y.want))[0];
  if (best === undefined && pad > 0.1) return frameFor(course, veh, w, band, pos, mark, keep, 0.1);
  if (best === undefined && H < band[3]) return frameFor(course, veh, w, [...band.slice(0, 4), Math.min(band[3], H + 1)], pos, mark, keep);
  if (best === undefined) retry(`${course.name}: no frame near ${r2(p.x)},${r2(p.y)} keeps every label whole`);
  return [best[0], best[1], W, r2(H)];
}

const isNumber = (t) => /^\d$/.test(t.text);
const union = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
/** What a frame holds whole or not at all: each label, and each cọc chuẩn together with its number (a number without its cone means nothing). */
function unitBoxes(course, box = textBox) {
  const numbers = course.texts.filter(isNumber);
  const poles = poleCentres(course).map(([x, y], i) => {
    const box = [x - POLE, y - POLE, x + POLE, y + POLE];
    const number = numbers.find((t) => t.text === String(i + 1));
    return number ? union(box, textBox(number)) : box;
  });
  return [...course.texts.filter((t) => !isNumber(t)).map(box), ...poles];
}

/** The centres of the drawn cọc chuẩn (each mark `M{x + r} {y} A…`). */
const poleCentres = (course) => course.marks.filter((m) => m.kind === 'pole').map(({ d }) => d.match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number)).map(([x, y]) => [x - POLE, y]);
const boxGap = ([px, py], [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));
/** Every point of the paint (lines, gates, cọc chuẩn), 0,2 m apart. */
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const crosses = ([a, b], [c, d]) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
const ring = (pts) => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
/** Distance from a body (pose, half length, half width) to an upright box; 0 when they overlap. */
function bodyBoxGap(q, l, hw, box) {
  const body = corners(q, l, hw);
  const rim = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
  if (ring(body).some((e) => ring(rim).some((f) => crosses(e, f)))) return 0;
  return Math.min(...rim.map((c) => rectDist(q, l, hw, c)), ...body.map((c) => boxGap(c, box)));
}
const paintOf = (course) => course.marks.flatMap((m) => samplePath(m.d, 0.2));
/** Points `[x, y]` within `reach` m of `at` on a 0,2 m grid, nearest first. */
function around([x, y], reach) {
  const out = [];
  for (let dx = -reach; dx <= reach + 1e-9; dx += 0.2) for (let dy = -reach; dy <= reach + 1e-9; dy += 0.2) out.push([r2(x + dx), r2(y + dy)]);
  return out.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
}

/** How far, in px on that phone's Sơ đồ sân, an exercise number's centre keeps from a label as drawn there: the 20 px number's radius less the empty descender room under capitals. */
const PIN_CLEAR_PX = 9;
/**
 * Where the number of an exercise sits on Sơ đồ sân: the nearest spot to `prefer` where the pin, as it covers the map on the narrowest
 * screen (20 px on a 254 px map at 320 px, so 4% of the course width), stays inside the map and 0,5 m clear of every paint and label, and off every label as Sơ đồ sân of a 390 px phone draws it.
 */
function pinAt(course, prefer) {
  const r = 0.04 * course.size[0];
  const [W, H] = course.size;
  const paint = paintOf(course);
  const boxes = course.texts.map(textBox);
  const shown = course.texts.map((t) => textBox(onMap(course, t)));
  const free = ([x, y]) => x >= r && y >= r && x <= W - r && y <= H - r && paint.every(([a, b]) => Math.hypot(a - x, b - y) >= r + 0.5) && boxes.every((b) => boxGap([x, y], b) >= r + 0.5) && shown.every((b) => boxGap([x, y], b) >= (PIN_CLEAR_PX * W) / PHONE_FIGURE);
  return around(prefer, 15).find(free) ?? retry(`${course.name}: no room for an exercise number near ${prefer}`);
}

/** Every step and question of exercise `no` gets its own frame inside `bands[no]`; the steps between the first and the last, and the questions, also hold the points `keeps[no]`. */
function frameAll(course, veh, w, bands, keeps = {}) {
  for (const e of course.exercises) e.lesson.steps.forEach((s, i, all) => { s.view = frameFor(course, veh, w, bands[e.no], s.at, s.mark, i && i < all.length - 1 ? keeps[e.no] : []); });
  for (const q of course.rehearsal) q.view = frameFor(course, veh, w, bands[q.no], q.at, null, keeps[q.no]);
}

/** Rounded polyline: each inner corner cut `c` m each side (at most half the leg, or all of an end leg) and joined by Q. */
function rounded(pts, c) {
  let d = `M${pt(pts[0])}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [u, v, w] = [pts[i - 1], pts[i], pts[i + 1]];
    const lu = Math.hypot(...sub(u, v)) / (i === 1 ? 1 : 2);
    const lw = Math.hypot(...sub(w, v)) / (i === pts.length - 2 ? 1 : 2);
    const k = Math.min(c, lu, lw);
    d += ` L${pt(add(v, unit(sub(u, v)), k))} Q${pt(v)} ${pt(add(v, unit(sub(w, v)), k))}`;
  }
  return `${d} L${pt(pts.at(-1))}`;
}

/* ------------------------------------------------------------------ B1: hình chữ chi */

/** Hình chữ chi (QCVN 2.1.14): four parallelograms, each LCM = 1,5a long along the horizontal, the opening at each vertex BCM = b + 0,6 m measured vertically; the bend angle is the page's pick, the steepest of 30°–15° the trike clears. */
function b1Course() {
  const v = VEHICLES.b1;
  const width = v.width + 0.6;
  const leg = 1.5 * v.length;
  const reach = 0.35 * v.length;
  const track = v.width - 0.2;
  for (const deg of [30, 25, 20, 15]) {
    for (const cut of [0.6, 0.8, 1, 1.2, 1.4, 1.6]) {
      const th = (deg * Math.PI) / 180;
      const half = width / 2;
      const x0 = 4;
      const yc = 2.4 + leg * Math.tan(th) + half;
      const vx = Array.from({ length: 5 }, (_, k) => [x0 + k * leg, yc - (k % 2) * leg * Math.tan(th)]);
      const x4 = vx[4][0];
      const start = [x0 - reach - 0.5, yc];
      const stop = [x4 + 1 + reach, yc];
      const back = [x0 - reach - 0.8, yc];
      const size = [r2(stop[0] + v.length / 2 + 2.5), r2(yc + half + 4)];
      const course = {
        kind: 'figure',
        name: 'Sân mẫu hạng B1',
        note: `Sơ đồ vẽ theo QCVN 15:2026/BCA 2.1.14: bốn hình bình hành nối tiếp, mỗi hình dài 1,5a theo phương nằm ngang, đỉnh rộng b + 0,6 m đo theo phương đứng (cách hiểu của trang: QCVN chỉ ghi chiều rộng ở đỉnh), với xe ba bánh minh họa dài ${vn(v.length)} m, rộng ${vn(v.width)} m (QCVN 2.2.4: xe thi dài tối đa 3,0 m, rộng tối đa 1,5 m). Góc gấp ${deg}° là cách hiểu của trang (QCVN không ghi); không phải sân của một trung tâm cụ thể.`,
        size,
        vehicle: { type: 'trike', length: v.length, width: v.width, illustrative: true },
        marks: [
          { kind: 'line', d: poly(vx.map(([x, y]) => [x, y - half])) },
          { kind: 'line', d: poly(vx.map(([x, y]) => [x, y + half])) },
          { kind: 'gate', d: poly([[x0, yc - half], [x0, yc + half]]) },
          { kind: 'gate', d: poly([[x4, yc - half], [x4, yc + half]]) },
        ],
        texts: [
          { text: 'XUẤT PHÁT', at: [r2(x0), r2(yc + half + 1.2)], size: 0.7 },
          { text: 'KẾT THÚC', at: [r2(x4), r2(yc + half + 1.2)], size: 0.7 },
          { text: 'Hình chữ chi', at: [r2((x0 + x4) / 2), r2(yc + half + 2.7)], size: 1 },
        ],
        path: { segments: [{ dir: 1, pieces: [{ d: rounded([start, ...vx, stop], cut) }] }, { dir: -1, pieces: [{ d: rounded([stop, ...[...vx].reverse(), back], cut) }] }] },
        exercises: [],
        rehearsal: [],
      };
      const w = walk(course, v);
      const centre = (x) => { const k = Math.min(3, Math.max(0, Math.floor((x - x0) / leg))); const [a, b] = [vx[k], vx[k + 1]]; return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
      const inside = w.path.poses.every((p) => {
        const f = [Math.cos(p.h), Math.sin(p.h)];
        const n = [-f[1], f[0]];
        const wheels = [add([p.x, p.y], f, reach), add(add([p.x, p.y], f, -reach), n, track / 2), add(add([p.x, p.y], f, -reach), n, -track / 2)];
        return wheels.every(([x, y]) => x < x0 + 0.05 || x > x4 - 0.05 || Math.abs(y - centre(x)) <= half - 0.15);
      });
      if (!inside) continue;
      fillB1(course, w, { x0, x4, yc, half, vx, size });
      course.exercises[0].at = pinAt(course, [x0 - 2.6, yc - half - 0.8]);
      frameAll(course, v, w, { 1: [0, 0, size[0], r2(yc + half + 2.05)] });
      checkMarks(course, v, w);
      return { course, deg, cut };
    }
  }
  return fail('b1: no angle keeps the wheels inside the lines');
}

function fillB1(course, w, { x0, x4, yc, half, vx, size }) {
  const view = [0, 0, size[0], size[1]];
  const startLine = [r2(x0), r2(yc)];
  const endLine = [r2(x4), r2(yc)];
  const corner = (k) => [r2(vx[k][0]), r2(vx[k][1])];
  const fwd = (test) => w.at(0, test);
  const rev = (test) => w.at(1, test);
  course.exercises = [{
    no: 1,
    at: null,
    view,
    lesson: {
      goal: 'Tiến qua hình chữ chi tới khi bánh sau qua vạch kết thúc 1 m, rồi lùi theo hướng ngược lại tới khi bánh trước qua vạch bắt đầu; bánh xe không đè vạch giới hạn.',
      steps: [
        { text: 'Dừng xe trước vạch xuất phát, chờ hiệu lệnh của sát hạch viên.', at: { segment: 0, frac: 0 }, mark: startLine, rule: 'tt12-2025' },
        { text: 'Đội mũ bảo hiểm, cài quai đúng quy cách; quan sát phía trước, phía sau và hai bên; dừng xe trước vạch xuất phát, chờ hiệu lệnh của sát hạch viên.', at: { segment: 0, frac: 0 }, mark: startLine, rule: 'tt108-2026' },
        { text: 'Có hiệu lệnh: tiến vào hình, giữ cả ba bánh giữa hai vạch giới hạn.', at: fwd((p) => p.x > x0 + 0.3), mark: startLine },
        { text: 'Tới mỗi khúc gấp, đánh lái sớm và nhẹ theo làn.', at: fwd((p) => p.x > vx[1][0] - 0.6), mark: corner(1) },
        { text: 'Tiến tới khi bánh sau qua vạch kết thúc 1 m thì dừng.', at: { segment: 0, frac: 1, back: 1 }, mark: endLine },
        { text: 'Lùi theo hướng ngược lại, chậm và đều, bánh xe vẫn giữa hai vạch.', at: rev((p) => p.x < vx[2][0] + 0.3), mark: corner(2) },
        { text: 'Lùi tới khi bánh trước qua vạch bắt đầu thì dừng: xong bài.', at: 'end', mark: startLine },
      ],
      look: [
        'Đi chậm đều từ đầu tới cuối hình; ở khúc gấp, bánh sau phía trong đi cắt góc hơn bánh trước.',
        'Lúc lùi, quay người nhìn về phía sau theo làn, chỉnh lái từng chút.',
      ],
      traps: [
        ['Đánh lái muộn ở khúc gấp, bánh sau phía trong đè vạch', 'Đánh lái sớm hơn một chút, đi hơi rộng ra phía ngoài trước góc.'],
        ['Lùi nhanh nên xe lệch, bánh ra ngoài vạch', 'Lùi thật chậm, sửa lái ngay khi xe bắt đầu lệch.'],
      ],
    },
  }];
  course.rehearsal = [
    { no: 1, at: { segment: 0, frac: 0 }, rule: 'tt108-2026', scene: 'Bạn ngồi lên xe chờ hiệu lệnh xuất phát; mũ bảo hiểm đã đội nhưng quai chưa cài.', why: 'Không đội mũ bảo hiểm hoặc đội mũ nhưng không cài quai đúng quy cách là đình chỉ (Thông tư 108/2026, áp dụng từ 01/03/2027). Cài quai trước khi xuất phát.', options: [{ text: 'Cài quai mũ cho chắc rồi mới chờ hiệu lệnh.', fault: null }, { text: 'Bài ngắn, để quai lỏng cũng được.', fault: 'helmet' }] },
    { no: 1, at: { segment: 0, frac: 0 }, rule: 'tt108-2026', scene: 'Sát hạch viên sắp phát hiệu lệnh xuất phát.', why: 'Không quan sát phía trước, phía sau và hai bên trước khi xuất phát là đình chỉ (Thông tư 108/2026, áp dụng từ 01/03/2027).', options: [{ text: 'Quan sát phía trước, phía sau và hai bên rồi mới cho xe chạy.', fault: null }, { text: 'Nhìn thẳng phía trước là đủ, trong sân không có xe khác.', fault: 'observe' }] },
    { no: 1, at: fwd((p) => p.x > x0 + 0.3), scene: 'Có hiệu lệnh xuất phát. Bạn muốn đi nhanh cho kịp giờ.', why: 'Điều khiển xe bị rung giật mạnh bị trừ 5 điểm mỗi lần. Tăng ga từ từ cho xe lăn bánh êm.', options: [{ text: 'Tăng ga từ từ, cho xe lăn bánh êm vào hình.', fault: null }, { text: 'Rồ ga rồi buông phanh thật nhanh.', fault: 'jerk' }] },
    { no: 1, at: fwd((p) => p.x > vx[1][0] - 0.6), scene: 'Tới khúc gấp đầu tiên, bánh sau phía trong đang sát vạch giới hạn.', why: 'Bánh xe đè vào vạch giới hạn hình sát hạch bị trừ 10 điểm mỗi lần. Đánh lái sớm và đi hơi rộng để bánh sau không cắt góc.', options: [{ text: 'Đi hơi rộng ra phía ngoài, đánh lái sớm và nhẹ.', fault: null }, { text: 'Giữ thẳng tới sát góc rồi đánh lái gấp.', fault: 'line' }] },
    { no: 1, at: rev((p) => p.x < vx[2][0] + 0.3), scene: 'Đang lùi qua khúc giữa, đuôi xe lệch dần về một bên.', why: 'Bánh xe đè vào vạch giới hạn hình sát hạch bị trừ 10 điểm mỗi lần; bánh xe đi ra ngoài vạch giới hạn là đình chỉ. Lùi chậm và sửa lái ngay khi xe bắt đầu lệch.', options: [{ text: 'Lùi chậm lại, chỉnh lái nhẹ đưa xe về giữa làn.', fault: null }, { text: 'Lùi nhanh cho qua đoạn khó.', fault: 'out' }, { text: 'Kệ xe lệch, miễn chưa ra khỏi hình.', fault: 'line' }] },
  ];
}

/* ------------------------------------------------------------------ E: 05 cọc chuẩn, C1E/CE: ghép xe dọc */

/** Painted labels and shape names of the E courses, in metres: big enough to read on a phone (the frames are about 25–35 m wide). */
const LABEL = 1.6;
const TITLE = 2.4;
/** Room between the labels of ghép xe dọc and the edge of its frames: over edgeMargin of a frame up to 97 m wide (CE bài 2: 93 m). */
const PARK_ROOM = 3;
/** How tall a Thẻ bài or Diễn tập frame of ghép xe dọc is, in metres: FIGURE_ASPECT times that wide (about 30 m, as the 05 cọc frames), so the rig and its cab–trailer angle read on a phone. */
const PARK_FRAME = 18;
/** Cọc chuẩn drawn enlarged (QCVN 2.1.11: 20–25 mm across), so the learner sees it; bodies keep CLEAR m off the drawn cone. */
const POLE = 0.5;
const CLEAR = 0.1;
/** Room between a cọc number's box and its cọc: the map thickens a small cọc outline to 6 px, which would eat a thinner gap. */
const NUMBER_CLEAR = 0.6;
/** The farthest a cọc number's edge sits from its cone's centre, in metres, so it still reads as that cone's. */
const NUMBER_REACH = 3;
/**
 * The bearings a cọc number may sit on from its cone, degrees clockwise from +x on the drawn course, nearest first to 190° (left, a little up:
 * the bearing that fits most courses; no single one fits all six, as the rig stops above and below cones). All five numbers share one.
 */
const NUMBER_BEARINGS = Array.from({ length: 72 }, (_, k) => k * 5).sort((a, b) => Math.abs(a - 190) - Math.abs(b - 190) || a - b);
/** Room between XUẤT PHÁT, KẾT THÚC and the top or bottom of the 05 cọc frames: over edgeMargin of a frame up to 30 m tall, and tall enough that the frame by the start line also holds cọc 1 that far in. */
const LABEL_ROOM = 1.6;
/** Room between the bottom of the 05 cọc frames and the top of the shape name's box, so the marks over it (ẩ) stay OUT_CLEAR below those frames. */
const TITLE_GAP = 0.5;

/** Hình 05 cọc chuẩn (QCVN 2.1.15.13): cones A–E 1,4aE apart, and LCF = 1,4aE read as the start and finish line to cone A (phỏng đoán). The path weaves out on alternating sides, loops round cone E and weaves back on the other sides. `room` m stays clear above XUẤT PHÁT and below the shape name. */
function poles(v, room, A) {
  const aE = overall(v);
  const bE = widest(v);
  const s = 1.4 * aE;
  const R = v.turnRadius + 1;
  const R1 = R;
  const xL = aE + 2;
  const x = Array.from({ length: 5 }, (_, i) => xL + s + i * s);
  const top = room - LABEL_ROOM;
  const yc = top + Math.max(R + 2.5, A + bE / 2 + 1.4 + LABEL + LABEL_ROOM);
  const side = (i, back) => yc + ((i % 2 === 0) !== back ? -A : A);
  const k = 0.45 * s;
  const xs = xL - v.length / 2 - 0.5;
  let d = `M${pt([xs, side(0, false)])} L${pt([x[0], side(0, false)])}`;
  for (let i = 0; i < 4; i += 1) d += ` C${pt([x[i] + k, side(i, false)])} ${pt([x[i + 1] - k, side(i + 1, false)])} ${pt([x[i + 1], side(i + 1, false)])}`;
  const c1 = [x[4], yc - A - R1];
  const c2 = [x[4], yc + A + R1];
  const xb = x[4] + Math.sqrt((R1 + R) ** 2 - (A + R1) ** 2);
  const cb = [xb, yc];
  const t1 = add(c1, unit(sub(cb, c1)), R1);
  const t2 = add(c2, unit(sub(cb, c2)), R1);
  d += ` A${r2(R1)} ${r2(R1)} 0 0 0 ${pt(t1)} A${r2(R)} ${r2(R)} 0 1 1 ${pt(t2)} A${r2(R1)} ${r2(R1)} 0 0 0 ${pt([x[4], side(4, true)])}`;
  for (let i = 4; i > 0; i -= 1) d += ` C${pt([x[i] - k, side(i, true)])} ${pt([x[i - 1] + k, side(i - 1, true)])} ${pt([x[i - 1], side(i - 1, true)])}`;
  const xe = xL - 0.5 - (aE - v.length / 2);
  d += ` L${pt([xe, side(0, true)])}`;
  const marks = [
    ...x.map((cx) => ({ kind: 'pole', d: circle([cx, yc], POLE) })),
    { kind: 'gate', d: poly([[xL, yc - A - bE / 2 - 1], [xL, yc - 0.3]]) },
    { kind: 'gate', d: poly([[xL, yc + 0.3], [xL, yc + A + bE / 2 + 1]]) },
  ];
  const bottom = yc + Math.max(R, A + bE / 2 + 1.4 + LABEL + LABEL_ROOM - 0.3);
  const texts = [
    { text: 'XUẤT PHÁT', at: [r2(xL), r2(yc - A - bE / 2 - 1.4 - LABEL / 2)], size: LABEL },
    { text: 'KẾT THÚC', at: [r2(xL), r2(yc + A + bE / 2 + 1.4 + LABEL / 2)], size: LABEL },
    { text: 'Hình 05 cọc chuẩn', at: [r2(x[2]), r2(bottom + 0.3 + TITLE_GAP + TITLE / 2)], size: TITLE },
  ];
  return { d, marks, texts, x, yc, xL, xb, R, A, right: xb + R + 3, top, drawn: bottom + 0.3, bottom: bottom + 0.3 + TITLE_GAP + TITLE + room, poleAt: (i) => [r2(x[i]), r2(yc)], front: v.length / 2, startMark: [r2(xL), r2(yc - A)], finishMark: [r2(xL), r2(yc + A)] };
}

/** Hình 05 cọc chuẩn with room enough above XUẤT PHÁT and below its name for the frame of the whole shape (bài 1). */
function roomyPoles(v, A) {
  const g = poles(v, LABEL_ROOM, A);
  return poles(v, Math.max(LABEL_ROOM, edgeMargin(g.right, g.bottom) + 0.1), A);
}

/** Ghép xe dọc (QCVN 2.1.15.14.2): the bay aE + 1 × b + 1,0 with a backing area 1,5aE deep before its mouth; the trailer axle path is a cubic into the bay, the tractor's centre worked back from it through the coupling. */
function* parkings(v, y0, xLeft) {
  const aE = overall(v);
  const bE = widest(v);
  const { hitch, tow } = v.trailer;
  const D = aE + 1;
  const Wb = bE + 1;
  const Fd = 1.5 * aE;
  const yTop = y0 + 1;
  const yB = yTop + Fd;
  const xB = xLeft + 2 * aE + Wb;
  const yPark = yB + 0.5 + v.length / 2 + hitch + tow;
  for (let yL = yTop + bE / 2 + 0.8; yL < yB - bE; yL += 0.5) for (let dd = yPark - yL; dd > 2; dd -= 0.5) {
    const bez = (t) => { const u = 1 - t; return [u ** 3 * (xB + dd) + (3 * u * u * t + 3 * u * t * t) * xB + t ** 3 * xB, u ** 3 * yL + (3 * u * u * t + 3 * u * t * t) * yL + t ** 3 * (yL + dd)]; };
    const axle = [];
    for (let t = 0; t <= 1.00001; t += 0.0005) axle.push(bez(t));
    for (let y = yL + dd + 0.02; y <= yPark + 1e-6; y += 0.02) axle.push([xB, y]);
    const coupling = axle.slice(0, -1).map((a, i) => add(a, unit(sub(a, axle[i + 1])), tow));
    const centre = coupling.slice(0, -1).map((h, i) => add(h, unit(sub(h, coupling[i + 1])), hitch));
    const thin = [centre[0]];
    for (const c of centre) if (Math.hypot(...sub(c, thin.at(-1))) >= 0.2) thin.push(c);
    thin.push([xB, yPark - tow - hitch]);
    const cusp = [xB + dd + tow + hitch, yL];
    const start = [xLeft + aE - v.length / 2 + 0.5, yL];
    const Rt = v.turnRadius + 1;
    const yTurn = yTop + 0.3 + Math.hypot(Rt + v.width / 2, v.length / 2);
    const parked = thin.at(-1);
    if (yTurn > parked[1]) continue;
    const xFin = Math.max(xB + Rt + aE + 2, cusp[0] + v.length / 2 + 2);
    const xStop = xFin + 0.5 + aE - v.length / 2;
    const out = `M${pt(parked)} L${pt([xB, yTurn])} A${r2(Rt)} ${r2(Rt)} 0 0 1 ${pt([xB + Rt, yTurn - Rt])} L${pt([xStop, yTurn - Rt])}`;
    const pieces = [
      { dir: 1, pieces: [{ d: `M${pt(start)} L${pt(cusp)}` }] },
      { dir: -1, pieces: [{ d: poly(thin) }] },
      { dir: 1, pieces: [{ d: out }] },
    ];
    let minRadius = Infinity;
    for (let i = 1; i < thin.length - 1; i += 1) {
      const [p, q, r] = [thin[i - 1], thin[i], thin[i + 1]];
      const cross = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
      minRadius = Math.min(minRadius, (Math.hypot(...sub(q, p)) * Math.hypot(...sub(r, q)) * Math.hypot(...sub(r, p))) / (2 * Math.abs(cross) || 1e-9));
    }
    if (minRadius < v.turnRadius - v.width / 2) continue;
    yield { pieces, xB, yB, yTop, yPark, Wb, D, Fd, xFin, yTurn, Rt, cusp, start, parked, dd, minRadius, right: xStop + v.length / 2 + 1, yL };
  }
}

function parkMarks(p, xLeft) {
  const { xB, yB, yTop, yPark, Wb, D, xFin } = p;
  const [l, r] = [xB - Wb / 2, xB + Wb / 2];
  return [
    { kind: 'line', d: poly([[xLeft, yTop], [xFin, yTop]]) },
    { kind: 'line', d: poly([[xLeft, yB], [l, yB], [l, yB + D], [r, yB + D], [r, yB], [xFin, yB]]) },
    { kind: 'gate', d: poly([[l, yPark], [r, yPark]]) },
    { kind: 'gate', d: poly([[xFin, yTop], [xFin, yB]]) },
  ];
}

function checkPoles(name, v, w, segs, g) {
  w.path.poses.forEach((p, i) => {
    if (!segs.includes(p.seg)) return;
    for (const [q, l, hw] of bodies(v, p, w.trailer[i])) for (const cx of g.x) if (rectDist(q, l, hw, [cx, g.yc]) < POLE + CLEAR) throw new RangeError(`${name}: pole at ${r2(cx)} hit at pose ${i}`);
  });
}

/** Where the trailer's wheels are: its axle, `axle` m behind the body's centre. */
const wheelsOf = (t, v) => [t.x - v.trailer.axle * Math.cos(t.h), t.y - v.trailer.axle * Math.sin(t.h)];

function checkParking(name, v, w, p) {
  const { xB, yB, yTop, Wb, D } = p;
  const [l, r] = [xB - Wb / 2, xB + Wb / 2];
  const ok = ([x, y]) => (y > yTop + 0.05 && y < yB - 0.05) || (x > l + 0.05 && x < r - 0.05 && y >= yB - 0.05 && y < yB + D - 0.05);
  const first = w.path.marks[1];
  w.path.poses.forEach((q, i) => {
    if (i < first) return;
    for (const [b, hl, hw] of bodies(v, q, w.trailer[i])) {
      const xs = corners(b, hl, hw);
      if (!xs.every(([x, y]) => x < p.start[0] - 1 || x > p.xFin || ok([x, y]))) throw new RangeError(`${name}: bài 2 pose ${i} leaves the khoảng lùi or the bay`);
      if ([[l, yB], [r, yB]].some((c) => rectDist(b, hl, hw, c) < 0.05)) throw new RangeError(`${name}: bài 2 pose ${i} runs over a bay corner`);
    }
  });
  const [x, y] = wheelsOf(w.trailer[w.path.marks[3] - 1], v);
  if (Math.abs(x - xB) > 0.3 || Math.abs(y - p.yPark) > 0.3) throw new RangeError(`${name}: replayed trailer wheels end at ${r2(x)},${r2(y)}, not on the park line ${r2(xB)},${r2(p.yPark)}`);
}

/** Bài 1 (05 cọc) for every E class; `last` is where the exercise ends (`end`, or the end of segment 0 when bài 2 follows) and `then` what comes after the finish line. */
function poleLesson(g, w, last, then) {
  const pass = (i) => w.nearest(0, [g.x[i], g.yc], (p) => Math.cos(p.h) > 0.5);
  const loopAt = w.at(0, (p) => p.x > g.xb + g.R - 0.5);
  const backAt = w.nearest(0, [g.x[2], g.yc], (p) => Math.cos(p.h) < -0.5);
  const nearFinish = w.at(0, (p) => Math.cos(p.h) < -0.5 && p.x < g.x[0] && p.x - g.front < g.xL + 1.5);
  return {
    lesson: {
      goal: 'Tiến qua hình có 05 cọc chuẩn và vòng trở lại, đi qua hết vạch kết thúc bài; thân xe, bánh xe và rơ moóc không chạm cọc chuẩn.',
      steps: [
        { text: 'Dừng xe trước vạch xuất phát, chờ hiệu lệnh của sát hạch viên.', at: { segment: 0, frac: 0 }, mark: g.startMark, rule: 'tt12-2025' },
        { text: 'Thắt dây an toàn; dừng xe trước vạch xuất phát, bật xi nhan trái, chờ hiệu lệnh của sát hạch viên.', at: { segment: 0, frac: 0 }, mark: g.startMark, rule: 'tt108-2026' },
        { text: 'Có hiệu lệnh: hạ phanh đỗ, cho xe qua vạch xuất phát rồi tắt xi nhan trái.', at: w.at(0, (p) => p.x > g.xL + 1), mark: g.startMark, rule: 'tt108-2026' },
        { text: 'Lượn qua cọc 1: đầu xe đi rộng hơn cọc để rơ moóc, đi phía trong, không cắt vào cọc.', at: pass(0), mark: g.poleAt(0) },
        { text: 'Lượn tiếp qua các cọc, mỗi cọc một bên so le.', at: pass(2), mark: g.poleAt(2) },
        { text: 'Qua cọc 5 thì vòng rộng trở lại, không để rơ moóc quét vào cọc.', at: loopAt, mark: [r2(g.xb + g.R), r2(g.yc)] },
        { text: 'Lượn qua các cọc theo chiều về, mỗi cọc ở phía ngược với lúc đi.', at: backAt, mark: g.poleAt(2) },
        { text: 'Trước khi kết thúc, bật xi nhan phải.', at: nearFinish, mark: g.finishMark, rule: 'tt108-2026' },
        { text: `Đi thẳng tới khi bánh xe sau của rơ moóc qua vạch kết thúc bài thì dừng${then}.`, at: last, mark: g.finishMark, rule: 'tt12-2025' },
        { text: `Đi thẳng tới khi cả đoàn xe qua vạch kết thúc bài thì dừng${then}.`, at: last, mark: g.finishMark, rule: 'tt108-2026' },
      ],
      look: [
        'Rơ moóc đi phía trong đường của đầu xe ở mỗi khúc lượn: canh đầu xe rộng ra một chút trước mỗi cọc.',
        'Nhìn gương hai bên để thấy bánh rơ moóc so với cọc.',
        'Đi chậm, đều; không dừng giữa hình nếu không cần.',
      ],
      traps: [
        ['Đầu xe vừa qua cọc đã đánh lái, rơ moóc cắt vào cọc', 'Chờ đầu xe qua cọc thêm một đoạn rồi mới đánh lái.'],
        ['Vòng quanh cọc cuối quá hẹp', 'Mở rộng vòng ngay từ khi qua cọc 5.'],
      ],
    },
    nearFinish,
  };
}

/**
 * Cọc 1–5 painted on one bearing from their cones (the step texts name them so): the first of NUMBER_BEARINGS on which every number finds
 * room and `place` (exercise pins and frames, which must hold each cone with its number) succeeds. Each number is the nearest spot on that
 * bearing that keeps 0,3 m off the tractor and trailer at every step and question pose (the poses a learner stops on; the rig may run over a
 * number between them, as over paint on the course) and with no rig between it and its cone at those poses, 0,6 m to NUMBER_REACH from the
 * cone, clear of the paint and every step's ring, and off the other labels and NUMBER_CLEAR_PX off its own cone as Sơ đồ sân of a 390 px
 * phone draws them all (onMap, mapPole). No bearing fits: a RangeError, so the caller tries a wider swing.
 */
function numberPoles(course, veh, w, g, place) {
  const rings = course.exercises.flatMap((e) => e.lesson.steps.map((s) => s.mark));
  const paint = paintOf(course);
  const stops = [...course.exercises.flatMap((e) => e.lesson.steps), ...course.rehearsal].map((s) => w.pose(s.at));
  const numberAt = (cx, i, deg) => {
    const near = stops.filter(([p]) => Math.hypot(p.x - cx, p.y - g.yc) < 25).flatMap(([p, t]) => bodies(veh, p, t));
    const label = (at) => ({ text: String(i + 1), at, size: LABEL });
    const between = (at) => Array.from({ length: 9 }, (_, k) => add([cx, g.yc], sub(at, [cx, g.yc]), k / 8));
    const clear = (at) => {
      const b = textBox(label(at));
      const shown = textBox(onMap(course, label(at)));
      return boxGap([cx, g.yc], shown) >= mapPole(POLE, course.size[0]) + (NUMBER_CLEAR_PX * course.size[0]) / PHONE_FIGURE && boxGap([cx, g.yc], b) >= POLE + NUMBER_CLEAR && boxGap([cx, g.yc], b) <= NUMBER_REACH && !course.texts.some((t) => overlaps(textBox(onMap(course, t)), shown)) && rings.every((m) => boxGap(m, b) > RING + 0.1)
        && !paint.some(([x, y]) => boxGap([x, y], b) < 0.2) && near.every(([qq, l, hw]) => bodyBoxGap(qq, l, hw, b) > 0.3 && between(at).every((q) => rectDist(qq, l, hw, q) > 0.3));
    };
    const [dx, dy] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    const at = Array.from({ length: 41 }, (_, k) => [r2(cx + dx * k * 0.2), r2(g.yc + dy * k * 0.2)]).find(clear);
    return at && label(at);
  };
  const painted = course.texts.length;
  for (const deg of NUMBER_BEARINGS) {
    course.texts.length = painted;
    const numbers = g.x.map((cx, i) => numberAt(cx, i, deg));
    if (numbers.some((t) => !t)) continue;
    course.texts.push(...numbers);
    try { place(); return deg; } catch (e) { if (!(e instanceof RangeError)) throw e; }
  }
  return retry(`${course.name}: no bearing holds every cọc number`);
}

function poleQuestions(v, w, g, finishAt, nearFinish) {
  return [
    { no: 1, at: { segment: 0, frac: 0 }, rule: 'tt108-2026', scene: 'Bạn ngồi vào ghế lái, chờ hiệu lệnh xuất phát; dây an toàn chưa cài.', why: 'Không thắt dây an toàn bị trừ 10 điểm (Thông tư 108/2026, áp dụng từ 01/03/2027). Cài dây trước khi xuất phát.', options: [{ text: 'Thắt dây an toàn rồi mới chờ hiệu lệnh.', fault: null }, { text: 'Bài trong sân, không cần thắt dây.', fault: 'belt' }] },
    { no: 1, at: { segment: 0, frac: 0 }, rule: 'tt108-2026', scene: 'Bạn dừng xe trước vạch xuất phát, chờ hiệu lệnh.', why: 'Không bật, tắt đèn xi nhan tại vị trí xuất phát, kết thúc bị trừ 5 điểm mỗi lần (Thông tư 108/2026, áp dụng từ 01/03/2027). Bật xi nhan trái khi dừng chờ, qua vạch xuất phát thì tắt.', options: [{ text: 'Bật xi nhan trái rồi chờ hiệu lệnh; qua vạch xuất phát thì tắt.', fault: null }, { text: 'Chờ có hiệu lệnh, xe chạy rồi mới bật xi nhan.', fault: 'signal' }] },
    { no: 1, at: w.at(0, (p) => Math.cos(p.h) > 0.5 && p.trailer.x + (v.trailer.length / 2) * Math.cos(p.trailer.h) > g.x[1] + 1), scene: 'Đầu xe đã qua cọc 2; rơ moóc đang ngang cọc.', why: 'Chạm 01 cọc chuẩn nhưng không đổ bị trừ điểm mỗi lần. Rơ moóc đi phía trong đường của đầu xe, nên đánh lái sớm là rơ moóc cắt vào cọc.', options: [{ text: 'Đi thêm một đoạn cho rơ moóc qua cọc rồi mới đánh lái.', fault: null }, { text: 'Đánh lái ngay sang cọc kế tiếp.', fault: 'pole' }] },
    { no: 1, at: nearFinish, rule: 'tt108-2026', scene: 'Đoàn xe đang lượn về, sắp tới vạch kết thúc.', why: 'Không bật, tắt đèn xi nhan tại vị trí xuất phát, kết thúc bị trừ 5 điểm mỗi lần (Thông tư 108/2026, áp dụng từ 01/03/2027). Trước khi kết thúc bật xi nhan phải.', options: [{ text: 'Bật xi nhan phải trước khi qua vạch kết thúc.', fault: null }, { text: 'Bài sắp xong, đi thẳng qua vạch không cần xi nhan.', fault: 'signal' }] },
    { no: 1, at: finishAt, scene: 'Đầu xe đã qua vạch kết thúc, rơ moóc chưa qua.', why: 'Không hoàn thành bài sát hạch là đình chỉ. Đi tiếp cho cả đoàn xe qua hết vạch kết thúc rồi mới dừng.', options: [{ text: 'Đi tiếp tới khi cả rơ moóc qua vạch kết thúc rồi dừng.', fault: null }, { text: 'Dừng ngay khi đầu xe qua vạch.', fault: 'unfinished' }] },
  ];
}

const combination = (v, id) => (id === 'ce' ? `ô tô đầu kéo kéo sơ mi rơ moóc (QCVN 2.2.11: dài từ 6,4 m, rộng từ 2,48 m), dài ${vn(overall(v))} m` : `xe kéo rơ moóc (QCVN 2.2.12: rơ moóc từ 5000 kg), dài ${vn(overall(v))} m`);

function eCourse(id, title) {
  const v = VEHICLES[id];
  for (let A = widest(v) / 2 + 0.8; A < (1.4 * overall(v)) / 3; A += 0.2) {
    const g = roomyPoles(v, A);
    const course = {
      kind: 'figure',
      name: `Sân mẫu hạng ${title}`,
      note: `Sơ đồ vẽ theo QCVN 15:2026/BCA 2.1.15.13: 05 cọc chuẩn cách nhau 1,4aE (aE: chiều dài đoàn xe); vạch xuất phát và kết thúc cách cọc đầu cũng 1,4aE (LCF, phỏng đoán: chưa xem được Hình 18). Đoàn xe minh họa: ${combination(v, id)}. Cọc chuẩn vẽ phóng to (cọc thật Ø 20–25 mm). Đường lượn và vòng trở lại là cách hiểu của trang, không phải sân của một trung tâm cụ thể.`,
      size: [r2(g.right), r2(g.bottom)],
      vehicle: vehicleOut(v),
      marks: g.marks,
      texts: g.texts,
      path: { segments: [{ dir: 1, pieces: [{ d: g.d }] }] },
      exercises: [],
      rehearsal: [],
    };
    const w = walk(course, v);
    try { checkPoles(id, v, w, [0], g); } catch (e) { if (e instanceof RangeError) continue; throw e; }
    const view = [0, 0, course.size[0], course.size[1]];
    const finishAt = w.at(0, (p) => p.x < g.xL - 0.2 && p.y > g.yc);
    const { lesson, nearFinish } = poleLesson(g, w, 'end', '');
    course.exercises = [{ no: 1, at: null, view, lesson }];
    course.rehearsal = poleQuestions(v, w, g, finishAt, nearFinish);
    let bearing;
    try {
      bearing = numberPoles(course, v, w, g, () => {
        course.exercises[0].at = pinAt(course, [g.xL - 0.04 * course.size[0] - 0.5, g.yc]);
        frameAll(course, v, w, { 1: [0, r2(g.top), course.size[0], r2(g.drawn - g.top)] });
      });
    } catch (e) { if (e instanceof RangeError) continue; throw e; }
    checkMarks(course, v, w);
    return { course, A, bearing };
  }
  return fail(`${id}: no amplitude clears the poles and holds every cọc number`);
}

function c1eCourse(id, title) {
  const v = VEHICLES[id];
  for (let A = widest(v) / 2 + 0.8; A < (1.4 * overall(v)) / 3; A += 0.2) {
    const g = roomyPoles(v, A);
    for (const p of parkings(v, g.bottom + 1, 1)) {
      const big = mapSize(LABEL, Math.max(g.right, p.right + 1));
      const finish = { text: 'KẾT THÚC', at: [r2(p.xFin + 0.4 + 0.36 * big * 8), r2(p.yTurn - p.Rt + RING + 1 + big / 2)], size: LABEL };
      const right = Math.max(p.right + 1, textBox({ ...finish, size: big })[2] + PARK_ROOM);
      const course = {
        kind: 'figure',
        name: `Sân mẫu hạng ${title}`,
        note: `Sơ đồ vẽ theo QCVN 15:2026/BCA 2.1.15.14: 05 cọc chuẩn cách nhau 1,4aE (aE: chiều dài đoàn xe), vạch xuất phát và kết thúc cách cọc đầu cũng 1,4aE (LCF, phỏng đoán: chưa xem được Hình 19); nơi ghép xe dọc dài aE + 1, rộng b + 1,0, khoảng lùi 1,5aE. Đoàn xe minh họa: ${combination(v, id)}. Cọc chuẩn vẽ phóng to (cọc thật Ø 20–25 mm). Đường lượn, vòng trở lại, vị trí đỗ và lối ra là cách hiểu của trang, không phải sân của một trung tâm cụ thể.`,
        size: [r2(Math.max(g.right, right)), r2(p.yB + p.D + 0.4 + big + PARK_ROOM)],
        vehicle: vehicleOut(v),
        marks: [...g.marks, ...parkMarks(p, 1)],
        texts: [
          ...g.texts,
          { text: 'Lối vào', at: [r2(PARK_ROOM + 0.36 * big * 7), r2(p.yL + widest(v) / 2 + 0.6 + big / 2)], size: LABEL },
          finish,
          { text: 'Nơi đỗ', at: [r2(p.xB), r2(p.yB + p.D + 0.4 + big / 2)], size: LABEL },
          { text: 'Ghép xe dọc', at: [r2(p.xB + p.Wb / 2 + 1.5 + 0.36 * mapSize(TITLE, Math.max(g.right, p.right + 1)) * 11), r2(p.yB + p.D / 2)], size: TITLE },
        ],
        path: { segments: [{ dir: 1, pieces: [{ d: g.d }] }, ...p.pieces] },
        exercises: [],
        rehearsal: [],
      };
      const w = walk(course, v);
      try { checkPoles(id, v, w, [0], g); } catch (e) { if (e instanceof RangeError) break; throw e; }
      try { checkParking(id, v, w, p); } catch (e) { if (e instanceof RangeError) continue; throw e; }
      const view1 = [0, 0, r2(g.right), r2(g.bottom)];
      const view2 = [0, r2(p.yTop - 2), r2(right), r2(course.size[1] - p.yTop + 2)];
      const finishAt = w.at(0, (q) => q.x < g.xL - 0.2 && q.y > g.yc);
      const bayMouth = [r2(p.xB), r2(p.yB)];
      const mouth = [[p.xB - p.Wb / 2, p.yB + 0.3], [p.xB + p.Wb / 2, p.yB + 0.3]];
      const turning = w.at(2, (q) => q.y > p.yL + 2);
      const rearAt = (pos) => { const [, t] = w.pose(pos); return [r2(t.x - (v.trailer.length / 2) * Math.cos(t.h)), r2(t.y - (v.trailer.length / 2) * Math.sin(t.h))]; };
      const entering = w.nearest(2, [p.xB, p.yB]);
      const one = poleLesson(g, w, { segment: 0, frac: 1, back: 1 }, ', chờ sang bài 2');
      course.exercises = [
        { no: 1, at: null, view: view1, lesson: one.lesson },
        {
          no: 2,
          at: null,
          view: view2,
          lesson: {
            goal: 'Lùi đoàn xe vào nơi ghép xe dọc, dừng khi bánh xe sau nằm trên vị trí đỗ quy định, rồi tiến ra qua vạch kết thúc bài.',
            steps: [
              { text: 'Tiến vào khoảng lùi, đi thẳng qua nơi đỗ, giữ xe và rơ moóc thẳng hàng.', at: w.at(1, (q) => q.x > p.xB - 2), mark: [r2(p.xB), r2(p.yL)] },
              { text: 'Dừng khi đuôi rơ moóc qua nơi đỗ một đoạn.', at: { segment: 1, frac: 1, back: 1 }, mark: rearAt({ segment: 1, frac: 1, back: 1 }) },
              { text: 'Lùi chậm, đánh lái cho đuôi rơ moóc quay vào nơi đỗ. Lùi rơ moóc thì đuôi rơ moóc đi ngược chiều đánh lái: muốn đuôi sang phải thì trước hết đánh lái sang trái.', at: turning, mark: rearAt(turning) },
              { text: 'Khi rơ moóc đã thẳng hướng nơi đỗ, trả lái cho đầu xe đi theo sau rơ moóc.', at: entering, mark: bayMouth },
              { text: 'Lùi thẳng tới khi bánh xe sau nằm trên vị trí đỗ quy định thì dừng.', at: { segment: 2, frac: 1, back: 1 }, mark: [r2(p.xB), r2(p.yPark)] },
              { text: 'Tiến ra khỏi nơi đỗ, qua vạch kết thúc bài rồi dừng.', at: 'end', mark: [r2(p.xFin), r2(p.yTurn - p.Rt)] },
            ],
            look: [
              'Lùi thật chậm; nhìn gương phía rơ moóc đang quay vào để thấy góc giữa xe và rơ moóc.',
              'Góc gập giữa xe và rơ moóc tăng rất nhanh khi lùi: sửa lái sớm, từng chút.',
              'Chưa chắc thì dừng lại nhìn gương; dừng không bị trừ điểm, chỉ tốn thời gian.',
            ],
            traps: [
              ['Đánh lái theo thói quen xe con, đuôi rơ moóc đi sai phía', 'Nhớ: muốn đuôi rơ moóc sang phía nào thì trước hết đánh lái phía ngược lại.'],
              ['Để góc gập quá lớn, xe và rơ moóc gập vào nhau', 'Thấy góc gập tăng nhanh thì trả lái ngay, cho đầu xe đi theo rơ moóc.'],
            ],
          },
        },
      ];
      course.rehearsal = [
        ...poleQuestions(v, w, g, finishAt, one.nearFinish),
        { no: 2, at: { segment: 2, frac: 0.02 }, rule: 'tt12-2025', scene: 'Bạn bắt đầu lùi; đuôi rơ moóc cần quay vào nơi đỗ ở phía sau bên phải.', why: 'Chưa ghép được xe vào nơi đỗ là đình chỉ (Thông tư 12/2025). Lùi rơ moóc thì đuôi rơ moóc đi ngược chiều đánh lái.', options: [{ text: 'Lùi chậm, trước hết đánh lái sang trái cho đuôi rơ moóc quay sang phải.', fault: null }, { text: 'Thấy khó, tiến thẳng qua vạch kết thúc cho xong.', fault: 'notParked' }] },
        { no: 2, at: entering, rule: 'tt108-2026', scene: 'Rơ moóc đang vào nơi đỗ, bánh sát mép bó vỉa.', why: 'Lái xe lên bó vỉa là đình chỉ (Thông tư 108/2026, áp dụng từ 01/03/2027). Dừng lại, chỉnh lái rồi lùi tiếp.', options: [{ text: 'Dừng, chỉnh lái nhẹ rồi lùi tiếp vào giữa nơi đỗ.', fault: null }, { text: 'Lùi tiếp, bánh có cán lên bó vỉa cũng được.', fault: 'kerb' }] },
        { no: 2, at: { segment: 2, frac: 1, back: 1 }, rule: 'tt12-2025', scene: 'Bánh xe sau đã tới vị trí đỗ quy định.', why: 'Đỗ xe không đúng vị trí quy định bị trừ 5 điểm (Thông tư 12/2025). Dừng khi bánh xe sau nằm trên vị trí đỗ.', options: [{ text: 'Dừng xe ngay tại đó.', fault: null }, { text: 'Lùi thêm cho sát cuối nơi đỗ.', fault: 'parkWrong' }] },
      ];
      const r = 0.04 * course.size[0];
      let bearing;
      try {
        bearing = numberPoles(course, v, w, g, () => {
          course.exercises[0].at = pinAt(course, [g.xL - r - 0.5, g.yc]);
          course.exercises[1].at = pinAt(course, [p.xB - p.Wb / 2 - r - 0.5, p.yB + r + 0.5]);
          frameAll(course, v, w, { 1: [0, r2(g.top), r2(g.right), r2(g.drawn - g.top)], 2: [...view2, PARK_FRAME] }, { 2: mouth });
        });
      } catch (e) { if (e instanceof RangeError) continue; throw e; }
      checkMarks(course, v, w);
      const holdsMouth = (view) => mouth.every(([x, y]) => x >= view[0] && x <= view[0] + view[2] && y >= view[1] && y <= view[1] + view[3]);
      if (!course.exercises[1].lesson.steps.slice(1, -1).every((s) => holdsMouth(s.view))) fail(`${id}: a bài 2 step between the first and the last leaves out the bay mouth`);
      return { course, A, bearing, parking: { dd: r2(p.dd), minRadius: r2(p.minRadius), lane: r2(p.yL - p.yTop) } };
    }
  }
  return fail(`${id}: no amplitude clears the poles and holds every cọc number`);
}

const vehicleOut = (v) => ({ type: v.type, length: v.length, width: v.width, trailer: { ...v.trailer }, illustrative: true });

/** The proposal's data rules that the shape checks above do not cover: rule-gated steps and questions, faults by rule set. */
function checkRules(id, course, { rules }) {
  const ids = rules.map((r) => r.id);
  for (const e of course.exercises) for (const r of ids) if (!e.lesson.steps.some((s) => !s.rule || s.rule === r)) fail(`${id}: bài ${e.no} has no step for ${r}`);
  course.rehearsal.forEach((q, i) => {
    if (i && q.no < course.rehearsal[i - 1].no) fail(`${id}: question ${i + 1} out of exam order`);
    if (q.options.filter((o) => o.fault === null).length !== 1) fail(`${id}: question ${i + 1} needs one right option`);
    for (const r of rules.filter((x) => !q.rule || x.id === q.rule)) {
      const known = [...r.general, ...r.extra, ...r.exercises.find((e) => e.no === q.no).faults].map((f) => f.id);
      for (const o of q.options) if (o.fault && !known.includes(o.fault)) fail(`${id}: question ${i + 1} fault ${o.fault} not in ${r.id}`);
    }
  });
  for (const no of course.exercises.map((e) => e.no)) if (!course.rehearsal.some((q) => q.no === no)) fail(`${id}: bài ${no} has no question`);
  for (const r of rules) {
    const all = [...r.general, ...r.extra];
    for (const e of r.exercises) { const seen = new Set(all.map((f) => f.id)); for (const f of e.faults) { if (seen.has(f.id)) fail(`${id}: ${r.id} bài ${e.no} repeats ${f.id}`); seen.add(f.id); } }
    if (new Set(all.map((f) => f.id)).size !== all.length) fail(`${id}: ${r.id} repeats a general fault`);
  }
}

const WIDTH = 100;
const inline = (v) => JSON.stringify(v, null, 1).replace(/\n\s*/g, ' ').replace(/\[ /g, '[').replace(/ \]/g, ']');

/** JSON with every array or object that fits in WIDTH columns on one line (as course-cd writes). */
function pretty(v, indent = '') {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const flat = inline(v);
  if (indent.length + flat.length <= WIDTH) return flat;
  const inner = `${indent}  `;
  if (Array.isArray(v)) return `[\n${v.map((x) => inner + pretty(x, inner)).join(',\n')}\n${indent}]`;
  return `{\n${Object.entries(v).map(([k, x]) => `${inner}${JSON.stringify(k)}: ${pretty(x, inner)}`).join(',\n')}\n${indent}}`;
}

/** course.json beside module.json, whose `simulator` becomes the block (key order kept). */
function write(id, course, simulator) {
  checkRules(id, course, simulator);
  fs.writeFileSync(path.join(DATA, id, 'course.json'), `${pretty(course)}\n`);
  const file = path.join(DATA, id, 'module.json');
  const module = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, `${JSON.stringify({ ...module, simulator }, null, 2)}\n`);
}

const log = [];
const b1 = b1Course();
write('b1', b1.course, RULES.b1);
log.push(`b1: góc ${b1.deg}°, cắt góc ${b1.cut} m`);
for (const [id, title] of [['be', 'BE'], ['d1e', 'D1E'], ['d2e', 'D2E'], ['de', 'DE']]) {
  const e = eCourse(id, title);
  write(id, e.course, RULES[id]);
  log.push(`${id}: aE ${r2(overall(VEHICLES[id]))} m, cọc cách ${r2(1.4 * overall(VEHICLES[id]))} m, lượn ±${r2(e.A)} m, số cọc hướng ${e.bearing}°`);
}
for (const [id, title] of [['c1e', 'C1E'], ['ce', 'CE']]) {
  const e = c1eCourse(id, title);
  write(id, e.course, RULES[id]);
  log.push(`${id}: aE ${r2(overall(VEHICLES[id]))} m, lượn ±${r2(e.A)} m, số cọc hướng ${e.bearing}°, làn tới cách vạch trên ${e.parking.lane} m, cung lùi ${e.parking.dd} m, bán kính tâm xe nhỏ nhất khi lùi ${e.parking.minRadius} m`);
}
console.log(log.join('\n'));
