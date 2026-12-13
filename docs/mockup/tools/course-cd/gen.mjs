/** Sa hình for C1, C, D1, D2, D: one layout template re-laid per class from the QCVN 15:2026 minimum exam vehicle, written into lms-data (LMS_DATA, default ../lms-data): `simulator` in module.json, course.json, and voice/ copied from b/voice.
 *  Run: node docs/mockup/tools/course-cd/gen.mjs [class ...] */
import fs from 'node:fs';
import path from 'node:path';
import { voiceCatalogue } from '../../../../src/web/core/business/catalog.js';
import { roadOutline } from '../../../../src/web/features/sim/business/course.js';
import { buildPath, pathIndex } from '../../../../src/web/features/sim/business/path.js';
import { chevronsOf } from '../../../../test/car-geometry.mjs';
import { scenery, views } from './finish.mjs';
import { lessons } from './lessons.mjs';
import { simulator, voiceFiles } from './rules.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..', '..');
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const readJson = (...parts) => JSON.parse(fs.readFileSync(path.join(DATA, ...parts), 'utf8'));

/** QCVN 15:2026 2.2.6–2.2.10 minimum vehicle (a, b, wheelbase, Rqv); track and rear tyre (B1, dual) are the page's choice. */
const CLASSES = {
  c1: { name: 'C1', a: 5.4, b: 1.7, wb: 2.7, R: 5.7, tyre: 0.4, park: 'reverse', minutes: 20, speed: 20, veh: 'xe tải' },
  c: { name: 'C', a: 8.0, b: 2.2, wb: 4.2, R: 7.2, tyre: 0.5, park: 'parallel', minutes: 20, speed: 20, veh: 'xe tải' },
  d1: { name: 'D1', a: 5.2, b: 1.9, wb: 3.1, R: 6.1, tyre: 0.4, park: 'parallel', minutes: 15, speed: 24, veh: 'xe khách' },
  d2: { name: 'D2', a: 6.2, b: 2.0, wb: 3.1, R: 7.0, tyre: 0.4, park: 'parallel', minutes: 15, speed: 24, veh: 'xe khách' },
  d: { name: 'D', a: 8.9, b: 2.4, wb: 4.2, R: 7.9, tyre: 0.5, park: 'parallel', minutes: 20, speed: 20, veh: 'xe khách' },
};

const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
const r1 = (v) => Math.round(v * 10) / 10;
const pt = (x, y) => [r2(x), r2(y)];
const vn = (v, d = 1) => String(Number(v.toFixed(d))).replace('.', ',');

/** Kinematic bicycle on the rear axle; poses are the car centre [x, y, heading, steer] every 0.2 m of rear-axle travel. */
function driver(car, x, y, h) {
  const st = { x, y, h, poses: [] };
  const push = (k) => st.poses.push([r3(st.x + (car.wheelbase / 2) * Math.cos(st.h)), r3(st.y + (car.wheelbase / 2) * Math.sin(st.h)), r3(st.h), r3(Math.atan(car.wheelbase * k))]);
  st.drive = (dir, k, dist) => {
    const n = Math.max(1, Math.round(dist / 0.2));
    const ds = dist / n;
    if (!st.poses.length) push(k);
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < 20; j += 1) {
        st.x += (dir * ds * Math.cos(st.h)) / 20;
        st.y += (dir * ds * Math.sin(st.h)) / 20;
        st.h += (dir * ds * k) / 20;
      }
      push(k);
    }
    return st;
  };
  st.turn = (dir, k, angle) => st.drive(dir, k, Math.abs(angle / k));
  return st;
}

function build(id) {
  const k = CLASSES[id];
  const a = k.a;
  const b = k.b;
  const track = r2(b - k.tyre - 0.1);
  const car = { length: a, width: b, wheelbase: k.wb, track, tyre: k.tyre, turnRadius: k.R, number: 17 };
  const Rr = Math.sqrt(k.R ** 2 - k.wb ** 2) - track / 2;
  const W = r2(2.2 * b + 0.1);
  const half = W / 2;
  const Rc = Math.ceil(k.R) + 1;
  const Rn = k.R + 1.2;
  const Bqc = 2.2 * b;
  const Rcl = r2(Rn - Bqc / 2);
  const gap = r1((a + k.wb) / 2 + 0.4);
  const fillet = r1(Math.min(0.8 * (half * Math.SQRT2 - track / 2 - k.tyre / 2) / (Math.SQRT2 - 1), 4.1));
  const signOff = half + 2.2;
  const Xl = Math.max(12, Math.ceil(signOff + 4));
  const Yt = 12;
  const Y2 = r2(Yt + 4 * Rcl);

  const xr2 = Xl + Rc + 10;
  const xr1 = xr2 + 1.4;
  const stop8 = xr1 + 5.5;
  const yellow8 = r2(stop8 + gap);
  const zoneW = yellow8 + 12;

  const ex7 = { no: 7, yellow: true, lines: {} };
  let zoneE;
  let trajectories;
  let parkSegs;
  const bayDepthN = id === 'c1' ? a + 1 : 1.25 * b;
  if (k.park === 'parallel') {
    const Lg = r2((5 * a) / 3);
    const ext = r2(0.7 * a);
    const Lp = r2(Lg + 2 * ext);
    const mouth = Y2 - half - 0.05;
    const depthP = 1.25 * b + 0.5;
    const pocketsX = [0, 1].map((i) => r2(zoneW + 6) + i * r2(Lp + 2));
    const pockets = pocketsX.map((x) => [x, mouth - depthP, x + Lp, mouth].map(r2));
    const bays = pockets.map(([x1, , x2]) => [x1 + ext, mouth - 1.25 * b, x2 - ext, mouth].map(r2));
    const order = [1, 0];
    const exam = 1;
    const eb = bays[order[exam]];
    const cx = (eb[0] + eb[2]) / 2;
    const lf = half + 0.05 + (1.25 * b) / 2;
    const theta = Math.acos(1 - lf / (2 * Rr));
    const xF = cx + k.wb / 2;
    const xS = xF - 2 * Rr * Math.sin(theta);
    const ngIn = driver(car, xS, Y2, Math.PI).turn(-1, 1 / Rr, theta).turn(-1, -1 / Rr, theta).poses;
    const Ro = 1.3 * Rr;
    const tOut = Math.acos(1 - lf / (2 * Ro));
    const ngOut = driver(car, xF, Y2 - lf, Math.PI).turn(1, -1 / Ro, tOut).turn(1, 1 / Ro, tOut).poses;
    trajectories = { ngIn, ngOut };
    parkSegs = [{ dir: -1, pieces: [{ traj: 'ngIn' }] }, { dir: 1, pieces: [{ traj: 'ngOut' }] }];
    const parkD = (5 * a) / 6 - k.wb / 2 + 0.4;
    Object.assign(ex7, {
      pockets: order.map((i) => pockets[i]),
      bays: order.map((i) => bays[i]),
      examBay: exam,
      tubes: order.flatMap((i) => {
        const [x1, y1, x2, y2] = pockets[i];
        return [[x1 + 0.05, y1 + 0.05, x1 + 0.05, y2 - 0.8], [x2 - 0.05, y1 + 0.05, x2 - 0.05, y2 - 0.8], [x1 + 0.05, y1 + 0.05, x2 - 0.05, y1 + 0.05]].map((l) => l.map(r2));
      }),
      zone: [pockets[order[exam]]],
    });
    ex7.lines.park = order.map((i) => {
      const [, y1, x2, y2] = bays[i];
      return [x2 - parkD, y1, x2 - parkD, y2].map(r2);
    });
    zoneE = pockets[1][2] + 1;
    ex7.open = order.map((i) => [pockets[i][0], pockets[i][1], pockets[i][2], pockets[i][3] + 0.5]);
    ex7.meta = { cx, mouthY: mouth, stopGap: r1(xS + (a - k.wb) / 2 - eb[0]), theta, xS };
  } else {
    const Ld = a + 1;
    const Rd = b + 0.6;
    const dm = b / 2 + 0.95;
    const mouth = Y2 - dm;
    const spacing = r1(Rd + 4);
    const lae = dm + 0.2;
    let lo = 0.1;
    let hi = Math.PI / 2;
    const reverseEnd = (phi) => driver(car, 0, Y2, Math.PI).turn(1, -1 / Rr, phi).turn(-1, 1 / Rr, Math.PI / 2 - phi);
    for (let i = 0; i < 60; i += 1) {
      const mid = (lo + hi) / 2;
      const s = reverseEnd(mid);
      if (Y2 - s.y > lae) lo = mid; else hi = mid;
    }
    const phi = (lo + hi) / 2;
    const probe = reverseEnd(phi);
    const firstBay = zoneW + 26;
    const baysX = [2, 1, 0].map((i) => firstBay + i * spacing);
    const cx = baysX[1];
    const xs = cx - probe.x;
    const parkL = (a - k.wb) / 2 + 0.4;
    const lf = dm + Ld - parkL;
    const app = driver(car, xs, Y2, Math.PI).turn(1, -1 / Rr, phi);
    const docApproach = app.poses;
    const inn = driver(car, app.x, app.y, app.h).turn(-1, 1 / Rr, Math.PI / 2 - phi);
    const straightIn = Y2 - lf - inn.y;
    inn.drive(-1, 0, Math.abs(straightIn));
    const docIn = inn.poses;
    const lg = dm + 0.4;
    const out = driver(car, inn.x, inn.y, Math.PI / 2);
    out.drive(1, 0, lf - lg);
    out.turn(1, 1 / Rr, Math.PI / 2);
    const back = out.y - Y2;
    const Rs = 2 * Rr;
    const th = Math.acos(1 - back / (2 * Rs));
    out.turn(1, 1 / Rs, th).turn(1, -1 / Rs, th);
    const docOut = out.poses;
    trajectories = { docApproach, docIn, docOut };
    parkSegs = [{ dir: -1, pieces: [{ traj: 'docIn' }] }, { dir: 1, pieces: [{ traj: 'docOut' }] }];
    const bays = baysX.map((x) => [x - Rd / 2, mouth - Ld, x + Rd / 2, mouth].map(r2));
    const minX = Math.min(...docOut.map((p) => p[0]), ...docApproach.map((p) => p[0]));
    const finishX = r2(Math.min(minX - a / 2 - 3, zoneW));
    const deep = Math.max(...[...docApproach, ...docIn].map((p) => p[1])) + a / 2 + 1;
    const backupDepth = Math.max(1.25 * a, deep - mouth);
    const xEast = bays[0][2] + 8;
    const backup = [finishX, mouth, xEast, mouth + backupDepth].map(r2);
    Object.assign(ex7, {
      bays,
      examBay: 1,
      backup,
      tubes: bays.flatMap(([x1, y1, x2, y2]) => [[x1 + 0.05, y2 - 0.8, x1 + 0.05, y1 + 0.05], [x2 - 0.05, y2 - 0.8, x2 - 0.05, y1 + 0.05], [x1 + 0.05, y1 + 0.05, x2 - 0.05, y1 + 0.05]].map((l) => l.map(r2))),
      zone: [backup, ...bays],
    });
    ex7.lines.park = bays.map(([x1, y1, x2]) => [x1, y1 + parkL + 0.5, x2, y1 + parkL + 0.5].map(r2));
    ex7.lines.finish = [finishX, mouth, finishX, mouth + backupDepth].map(r2);
    zoneE = xEast;
    ex7.open = [backup, ...bays.map(([x1, y1, x2, y2]) => [x1, y1, x2, y2 + 0.5].map(r2))];
    ex7.meta = { cx, mouthY: mouth, phi, backupDepth, Rr };
  }
  const yellow7 = r2(zoneE + 1);
  ex7.lines.start = [yellow7, Y2 - half + 0.05, yellow7, Y2 + half - 0.05].map(r2);
  const x0 = r2(yellow7 + Rcl + W / 2 + 6);
  const yellow6 = r2(x0 + 4);
  const H3x = r2(x0 + 16);

  const x1 = Xl + Rc + 12;
  const yellow2 = r2(x1 + a + 4);
  const stop2 = r2(yellow2 + gap);
  const foot = r2(stop2 + 4.5 + 6);
  const stop3 = foot + 8;
  const yellow3 = r2(stop3 - gap);
  const slopeEnd = foot + 38;
  const H1x = slopeEnd + 12;
  const XrBottom = slopeEnd + 28 + Rc;
  const Xj = r2(Math.max(XrBottom - 2 * a, H3x + 10 + Rc + 1.5 * W));
  const Xr = r2(Xj + 2 * a);

  const Ya = r2(Y2 + Rc + 6);
  const straight = [Xl, Ya + 1, Xl, Ya + 106].map(r2);
  const finishY = r2(Ya + 110);
  const Yb = r2(finishY + 8 + Rc);

  const sensor4 = r2(Yb - Rc - 3);
  const trackTop = r2(sensor4 - 3 - a);
  const c1y = r2(trackTop - 1.5 * a);
  const exit4 = r2(c1y - 1.5 * a);
  const H2y = r2(exit4 - 10);
  const yellow5 = r2(H2y - 12);
  const stop5 = r2(yellow5 - gap);
  const boxB = r2(stop5 - 3.5);
  const box = [Xj - 1.5 * W, boxB - 2 * W, Xj + 0.5 * W, boxB].map(r2);
  const yc = r2(boxB - 0.5 * W);
  if (box[1] < Y2 + 1.5 * W + 8) throw new Error(`${id}: crossroads too high (${box[1]} vs ${Y2})`);

  const route = [
    `M${Xl + Rc + 1} ${Yb}`, `H${Xr - Rc}`, `A${Rc} ${Rc} 0 0 0 ${Xr} ${Yb - Rc}`, `V${c1y}`, `H${Xj}`, `V${Yt + Rc}`, `A${Rc} ${Rc} 0 0 0 ${r2(Xj - Rc)} ${Yt}`, `H${x0}`,
    `A${Rcl} ${Rcl} 0 0 0 ${r2(x0 - Rcl)} ${r2(Yt + Rcl)}`, `A${Rcl} ${Rcl} 0 0 0 ${x0} ${r2(Yt + 2 * Rcl)}`, `A${Rcl} ${Rcl} 0 0 1 ${r2(x0 + Rcl)} ${r2(Yt + 3 * Rcl)}`, `A${Rcl} ${Rcl} 0 0 1 ${x0} ${Y2}`,
    `H${Xl + Rc}`, `A${Rc} ${Rc} 0 0 0 ${Xl} ${r2(Y2 + Rc)}`, `V${r2(Yb - Rc)}`, `A${Rc} ${Rc} 0 0 0 ${Xl + Rc} ${Yb}`, `H${Xl + Rc + 1}`,
  ].join(' ');
  const branchY = yc;
  const branches = [`M${r2(box[0] - 18)} ${branchY} H${r2(box[2] + 18)}`];
  const twoLane = [
    { from: pt(slopeEnd + 4, Yb), to: pt(Xr - Rc, Yb), taperIn: 8, taperOut: 8 },
    { from: pt(Xj, exit4 - 2), to: pt(Xj, yellow5 + 3), taperIn: 4, taperOut: 4 },
    { from: pt(Xj, boxB - 1.5), to: pt(yellow6 + 3, Yt), taperIn: 0, taperOut: 8 },
    ...(k.park === 'parallel' ? [{ from: pt(yellow7 + 6, Y2), to: pt(zoneW - 2, Y2), taperIn: 6, taperOut: 6 }] : []),
  ];

  const across = (x, y, horiz, extra = 0) => (horiz ? [x, y - half - extra, x, y + half + extra] : [x - half - extra, y, x + half + extra, y]).map(r2);
  const stripes = (from, to, centre, vertical) => {
    const n = Math.floor((W - 0.4) / 1.0);
    const first = centre - ((n - 1) * 1.0) / 2;
    return Array.from({ length: n }, (_, i) => {
      const c = first + i;
      return (vertical ? [c - 0.25, from, c + 0.25, to] : [from, c - 0.25, to, c + 0.25]).map(r2);
    });
  };
  const exercises = [
    { no: 1, at: pt(x1, Yb), lines: { start: across(x1, Yb, true) } },
    { no: 2, at: pt(stop2 + 2, Yb), yellow: true, lines: { start: across(yellow2, Yb, true, -0.05), stop: [across(stop2, Yb, true, 0.05)] }, crosswalk: stripes(stop2 + 1.5, stop2 + 4.5, Yb, false) },
    { no: 3, at: pt(foot + 16, Yb), yellow: true, lines: { start: across(yellow3, Yb, true, -0.05), stop: [across(stop3, Yb, true, 0.05)] }, slope: { foot: pt(foot, Yb), dir: [1, 0], up: 15, top: 8, down: 15, grade: 0.1, width: W } },
    {
      no: 4,
      at: pt(Xr - a, c1y + 4),
      lines: { start: across(Xr, sensor4, false), track: [-1, 1].map((s) => { const x = Xr + track / 2 + (s * (k.tyre + 0.3)) / 2; return [x, trackTop, x, trackTop + a].map(r3); }) },
      corners: [pt(Xr, c1y), pt(Xj, c1y)],
    },
    {
      no: 5,
      at: pt(Xj - W, yc),
      yellow: true,
      lines: { start: across(Xj, yellow5, false, -0.05), stop: [across(Xj, stop5, false, 0.05)], exit: across(Xj, box[1], false, -0.05) },
      box,
      crosswalk: stripes(boxB + 0.4, boxB + 3.0, Xj, true),
      lights: [{ at: pt(box[2] - 0.3, boxB - 1.2), face: [0, 1] }],
    },
    { no: 6, at: pt(x0 - 2, Yt + 2 * Rcl), yellow: true, lines: { start: across(yellow6, Yt, true, -0.05) } },
    ex7,
    { no: 8, at: pt(xr1 + 3, Y2 + W + 1), yellow: true, lines: { start: across(yellow8, Y2, true, -0.05), stop: [across(stop8, Y2, true, 0.05)] }, rails: [xr1, xr2].map((x) => [x, Y2 - half - 2, x, Y2 + half + 2].map(r2)), deck: [xr2 - 0.7, Y2 - half - 0.15, xr1 + 0.7, Y2 + half + 0.15].map(r2) },
    { no: 9, at: pt(Xl + W + 2, Ya + 50), lines: { start: across(Xl, Ya, false) }, straight },
    { no: 10, at: pt(Xl + W + 2, finishY), lines: { finish: across(Xl, finishY, false, 0.05) } },
  ];
  const ex7open = ex7.open;
  const ex7meta = ex7.meta;
  delete ex7.open;
  delete ex7.meta;
  ex7.at = pt(ex7meta.cx, ex7meta.mouthY - bayDepthN - 2.5);

  const signsY = (y) => r2(y);
  const signs = [
    { no: 2, kind: 'pedestrian', x: r2(yellow2 - 1.1), y: signsY(Yb + signOff) },
    { no: 2, kind: 'stop', x: r2(stop2 - 1.2), y: signsY(Yb + signOff) },
    { no: 3, kind: 'slopeUp', x: r2(foot - 2), y: signsY(Yb + signOff) },
    { no: 3, kind: 'stop', x: r2(stop3 - 1.4), y: signsY(Yb + signOff) },
    { no: 3, kind: 'slopeDown', x: r2(foot + 25), y: signsY(Yb + signOff) },
    { no: 5, kind: 'junction', x: r2(Xj + signOff + 6.8), y: r2(yellow5 + 2) },
    { no: 5, kind: 'signals', x: r2(Xj + signOff + 3.4), y: r2(yellow5 + 2) },
    { no: 5, kind: 'straight', x: r2(Xj + signOff), y: r2(yellow5 + 2) },
    { no: 7, kind: 'parking', x: r2(yellow7 + 3), y: r2(Y2 - signOff) },
    { no: 8, kind: 'railNoBarrier', x: r2(yellow8 + 3.5), y: r2(Y2 - signOff) },
    { no: 8, kind: 'stop', x: r2(stop8 + 2), y: r2(Y2 - signOff) },
    { no: 8, kind: 'railCross', x: r2(xr1 + 2.8), y: r2(Y2 - signOff) },
    { no: 9, kind: 'gearUp', x: r2(Xl - signOff), y: r2(straight[1] + 20) },
    { no: 9, kind: 'gearDown', x: r2(Xl - signOff), y: r2(straight[1] + 45) },
    { no: 9, kind: 'gearEnd', x: r2(Xl - signOff), y: r2(straight[1] + 70) },
  ];
  const hazards = [
    { at: pt(H1x, Yb), line: across(H1x, Yb, true) },
    { at: pt(Xj, H2y), line: across(Xj, H2y, false) },
    { at: pt(H3x, Yt), line: across(H3x, Yt, true) },
  ];
  const textSize = r2(Math.min(1.1, (0.8 * W) / 3.9));
  const examBay = ex7.bays[ex7.examBay];
  const texts = [
    { text: 'XUẤT PHÁT', at: pt(x1 - 2.2, Yb), size: textSize, deg: -90 },
    { text: 'KẾT THÚC', at: pt(Xl, finishY - 2.2), size: textSize, deg: 180 },
    { text: '7', at: pt((examBay[0] + examBay[2]) / 2, (examBay[1] + examBay[3]) / 2), size: 1, deg: k.park === 'reverse' ? 90 : 0 },
  ];
  const open = [...ex7open, box];
  const size = [Math.ceil(Xr + signOff + 8), Math.ceil(Yb + signOff + 6)];

  const startX = r2(x1 - 2.2 - textSize / 2 - 0.3 - a / 2);
  const pathStart = pt(startX, Yb);
  const pathEnd = pt(Xl, finishY + 6);
  const segments = k.park === 'parallel'
    ? [{ dir: 1, pieces: [{ route: [pathStart, 'ngIn'] }] }, ...parkSegs, { dir: 1, pieces: [{ route: ['ngOut', pathEnd] }] }]
    : [{ dir: 1, pieces: [{ route: [pathStart, 'docApproach'] }, { traj: 'docApproach' }] }, ...parkSegs, { dir: 1, pieces: [{ route: ['docOut', pathEnd] }] }];
  const geo = { startX, k, a, b, W, half, Rc, Rcl, Rn, gap, x1, yellow2, stop2, foot, stop3, yellow3, Xr, Xj, sensor4, trackTop, c1y, exit4, yellow5, stop5, boxB, box, x0, yellow6, Yt, Y2, yellow7, ex7meta, yellow8, stop8, xr1, Xl, Ya, straight, finishY, Yb, track, trajectories, pathEnd };
  const course = {
    name: `Sân mẫu hạng ${k.name}`,
    note: `Sân mẫu loại 2 theo QCVN 15:2026, kích thước bài tính theo xe sát hạch hạng ${k.name} nhỏ nhất (dài ${vn(a)} m, rộng ${vn(b)} m, bán kính quay vòng ${vn(k.R)} m); không phải sơ đồ của một trung tâm cụ thể. Khẩu lệnh máy chấm chép theo video thi hạng B, chưa kiểm được với xe hạng ${k.name} (phỏng đoán).`,
    lookNote: `Mốc trang gợi ý cho xe sát hạch hạng ${k.name} trên sân mẫu, chưa kiểm với trường nào; hỏi thầy mốc của đúng xe bạn thi.`,
    type: 2,
    size,
    car,
    order: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    route,
    branches,
    lanes: { width: W, line: 0.1, twoLane },
    tubeWidth: 0.1,
    open,
    exercises,
    signs,
    hazards,
    texts,
    scenery: { trees: [], buildings: [] },
    path: { fillet, segments, trajectories },
    rehearsal: [],
  };
  return { course, geo };
}

/** Slide each hazard along its road until no direction chevron of the drawn map sits within 6 m of it (lms-driver's course-map test), the least gap on sân mẫu B. */
function clearHazards(course) {
  const chevrons = chevronsOf(course);
  const clear = ([x, y]) => chevrons.every(([cx, cy]) => Math.hypot(cx - x, cy - y) >= 6);
  course.hazards = course.hazards.map(({ at, line }) => {
    const along = line[0] === line[2] ? [1, 0] : [0, 1];
    const shift = [0, ...Array.from({ length: 40 }, (_, i) => (i % 2 ? -1 : 1) * 0.5 * Math.ceil((i + 1) / 2))].find((d) => clear([at[0] + along[0] * d, at[1] + along[1] * d]));
    if (shift === undefined) throw new Error(`hazard at ${at}: no spot within 10 m keeps 6 m from every chevron`);
    const move = ([x, y]) => [r2(x + along[0] * shift), r2(y + along[1] * shift)];
    return { at: move(at), line: [...move(line.slice(0, 2)), ...move(line.slice(2))] };
  });
}

/** Move each exercise's pin off the road onto the clearest grass within 4–18 m of where it was: away from the road, open areas, signs, rails, hazards, chevrons and the other pins (never nearer than 9% of the course width, so two 20 px pins stay apart on a 320 px phone). */
function placePins(course) {
  const [W, H] = course.size;
  const half = course.lanes.width / 2;
  const roads = roadOutline(course, 0.5).flatMap(({ pts, ext }) => pts.map(([x, y], i) => [x, y, half + ext[i] + course.lanes.line]));
  const chevrons = chevronsOf(course);
  const rects = [...course.open, ...course.exercises.flatMap((e) => [e.backup, ...(e.pockets ?? []), ...(e.bays ?? []), e.deck, e.box].filter(Boolean))];
  const rails = course.exercises.flatMap((e) => e.rails ?? []);
  const toRect = ([x, y], [a, b, c, d]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d));
  const toLine = ([x, y], [a, b, c, d]) => toRect([x, y], [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]);
  const placed = [];
  const clearance = (p) => Math.min(
    ...roads.map(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) - r),
    ...rects.map((r) => toRect(p, r)),
    ...rails.map((r) => toLine(p, r) - 0.5),
    ...course.signs.map((sg) => Math.hypot(p[0] - sg.x, p[1] - sg.y) - 1.5),
    ...course.hazards.map(({ at }) => Math.hypot(p[0] - at[0], p[1] - at[1]) - 1.6),
    ...chevrons.map(([x, y]) => Math.hypot(p[0] - x, p[1] - y) - 1),
    ...placed.map(([x, y]) => Math.hypot(p[0] - x, p[1] - y) - 8),
  );
  const apart = 0.09 * W;
  for (const e of course.exercises) {
    const seed = e.at;
    let best = null;
    for (let r = 4; r <= 18; r += 1) {
      for (let i = 0; i < 32; i += 1) {
        const p = pt(seed[0] + r * Math.cos((i * Math.PI) / 16), seed[1] + r * Math.sin((i * Math.PI) / 16));
        if (p[0] < 6 || p[1] < 6 || p[0] > W - 6 || p[1] > H - 6) continue;
        if (placed.some(([x, y]) => Math.hypot(p[0] - x, p[1] - y) < apart)) continue;
        const score = Math.min(clearance(p), 7);
        if (!best || score > best.score + 0.01) best = { p, score };
      }
    }
    e.at = best.p;
    placed.push(best.p);
  }
}

/** Rehearsal questions in exam order: by where they sit on the sample path. */
function inPathOrder(course) {
  const built = buildPath(course);
  course.rehearsal = course.rehearsal.map((q) => [pathIndex(built, q.at), q]).sort((a, b) => a[0] - b[0]).map(([, q]) => q);
}

/** C, D classes sit the course in a manual car only: drop every automatic-gearbox text and the manual-only marks. */
function manualOnly(course) {
  const strip = ({ auto, whyAuto, manual, ...rest }) => rest;
  for (const e of course.exercises) if (e.lesson) e.lesson.steps = e.lesson.steps.map(strip);
  course.rehearsal = course.rehearsal.map((q) => ({ ...strip(q), options: q.options.map(strip) }));
}

const WIDTH = 100;
const inline = (v) => JSON.stringify(v, null, 1).replace(/\n\s*/g, ' ').replace(/\[ /g, '[').replace(/ \]/g, ']');

/** JSON with every array or object that fits in WIDTH columns on one line. */
function pretty(v, indent = '') {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const flat = inline(v);
  if (indent.length + flat.length <= WIDTH) return flat;
  const inner = `${indent}  `;
  if (Array.isArray(v)) return `[\n${v.map((x) => inner + pretty(x, inner)).join(',\n')}\n${indent}]`;
  return `{\n${Object.entries(v).map(([k, x]) => `${inner}${JSON.stringify(k)}: ${pretty(x, inner)}`).join(',\n')}\n${indent}}`;
}

/** Write one class into lms-data; each voice file is a copy of the b/voice file that reads the same text (same car number 17). */
function write(id, course, sim, bText) {
  const file = path.join(DATA, id, 'module.json');
  const module = JSON.parse(fs.readFileSync(file, 'utf8'));
  module.simulator = sim;
  fs.writeFileSync(file, `${JSON.stringify(module, null, 2)}\n`);
  fs.writeFileSync(path.join(DATA, id, 'course.json'), `${pretty(course)}\n`);
  const own = Object.fromEntries(voiceCatalogue(sim, course.car).map((c) => [c.id, c.text]));
  const files = voiceFiles(CLASSES[id]);
  if (Object.keys(own).sort().join() !== Object.keys(files).sort().join()) throw new Error(`${id}: voice files do not cover the catalogue`);
  fs.mkdirSync(path.join(DATA, id, 'voice'), { recursive: true });
  for (const [to, from] of Object.entries(files)) {
    if (own[to] !== bText[from]) throw new Error(`${id}/${to}: "${own[to]}" is not b/${from}: "${bText[from]}"`);
    fs.copyFileSync(path.join(DATA, 'b', 'voice', `${from}.mp3`), path.join(DATA, id, 'voice', `${to}.mp3`));
  }
}

const bSim = readJson('b', 'module.json').simulator;
const bText = Object.fromEntries(voiceCatalogue(bSim, readJson('b', 'course.json').car).map((c) => [c.id, c.text]));
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLASSES)) {
  const { course, geo } = build(id);
  clearHazards(course);
  placePins(course);
  lessons(course, geo);
  manualOnly(course);
  inPathOrder(course);
  scenery(course);
  views(course, { 7: geo.x0 - geo.Rcl - geo.half - 0.6 });
  write(id, course, simulator(id, CLASSES[id], bSim), bText);
  console.log(id, course.size, 'W', course.lanes.width, 'fillet', course.path.fillet);
}
