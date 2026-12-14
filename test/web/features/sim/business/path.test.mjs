import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPath, pathIndex, poseAt } from '../../../../../src/web/features/sim/business/path.js';
import { wrapAngle } from '../../../../../src/web/features/sim/business/course.js';
import { lesson } from '../../../../../src/web/features/sim/business/rehearsal.js';
import { chevronsOf, corners, createRoad, crossedLine, cutBy, FIGURE_ASPECT, hazardBox, inRect, signBox, tubeGap, wheelGaps } from '../../../../car-geometry.mjs';
import { letteringBox } from '../../../../../src/web/features/sim/course-map.js';
import { fixtureSimModule, realCarModules, realSimModule } from '../../../../helpers.mjs';

const SIM = realSimModule();
const FX = fixtureSimModule();

test('fixture: positions resolve to a point, a segment fraction less some poses, or the end', () => {
  const path = buildPath(FX.courses[0]);
  const near = pathIndex(path, [33, 118]);
  assert.ok(Math.abs(path.poses[near].x - 33) < 0.2);
  assert.equal(pathIndex(path, { segment: 1 }), path.marks[1]);
  assert.equal(pathIndex(path, { segment: 0, frac: 0.5, back: 2 }), Math.round(path.marks[1] / 2) - 2);
  assert.equal(pathIndex(path, { segment: 3, frac: 1 }), path.poses.length);
  assert.equal(pathIndex(path, 'end'), path.poses.length - 1);
});

test('a reverse stretch of route faces the car against its travel; poses interpolate and clamp to the path', () => {
  const course = { route: 'M0 0 H100', path: { fillet: 4, trajectories: {}, segments: [{ dir: 1, pieces: [{ route: [[0, 0], [50, 0]] }] }, { dir: -1, pieces: [{ line: [[50, 0], [40, 0]] }] }] } };
  const path = buildPath(course);
  assert.deepEqual(path.marks, [0, 251]);
  assert.ok(Math.abs(Math.cos(path.poses[260].h) - 1) < 1e-9);
  assert.equal(path.poses[260].dir, -1);
  assert.deepEqual(poseAt(path, 1.5), { x: 0.30000000000000004, y: 0, h: 0 });
  assert.deepEqual(poseAt(path, -3), poseAt(path, 0));
  assert.deepEqual(poseAt(path, 1e6), poseAt(path, path.poses.length - 1));
});

const tangent = ([x, y]) => [-y, x];
for (const [name, d, along] of [
  ['a straight H', 'M0 0 H4', () => [1, 0]],
  ['a quarter arc, clockwise on the figure', 'M2 0 A2 2 0 0 1 0 2', tangent],
  ['a smooth C and S', 'M2 0 C2 1.1 1.1 2 0 2 S-2 1.1 -2 0', tangent],
]) {
  test(`a course with no route samples a d piece every 0.2 m, heading along ${name}`, () => {
    const { poses } = buildPath({ path: { segments: [{ dir: 1, pieces: [{ d }] }] } });
    poses.slice(1, -1).forEach((p, i) => assert.ok(Math.abs(Math.hypot(p.x - poses[i].x, p.y - poses[i].y) - 0.2) < 0.02, `step ${i}`));
    for (const p of poses.slice(1, -1)) {
      const [ux, uy] = along([p.x, p.y]);
      assert.ok(Math.cos(p.h) * ux + Math.sin(p.h) * uy > 0.99 * Math.hypot(ux, uy), `${p.x}, ${p.y}`);
    }
  });
}

test('two d segments that do not join keep their own heading where they meet', () => {
  const path = buildPath({ path: { segments: [{ dir: 1, pieces: [{ d: 'M0 0 H2' }] }, { dir: 1, pieces: [{ d: 'M5 5 V7' }] }] } });
  assert.deepEqual(path.marks, [0, 11]);
  assert.deepEqual([path.poses[10].h, path.poses[11].h, path.poses[11].x, path.poses[11].y], [0, Math.PI / 2, 5, 5]);
});

test('rơ moóc kéo theo: in line at the start, inside the tractor on a bend, in line where a reverse run ends and after a jump; poses carry it interpolated', () => {
  const vehicle = { type: 'trailer', length: 4, trailer: { length: 4, width: 2, hitch: 2, tow: 3, axle: 0.5 } };
  const path = buildPath({ vehicle, path: { segments: [{ dir: 1, pieces: [{ d: 'M0 0 H10 A10 10 0 0 1 20 10' }] }, { dir: -1, pieces: [{ d: 'M20 10 V4' }] }, { dir: 1, pieces: [{ d: 'M50 50 H60' }] }] } });
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  const inLine = (i) => {
    const { x, y, h, trailer } = path.poses[i];
    near(wrapAngle(trailer.h - h), 0);
    near(trailer.x, x - 4.5 * Math.cos(h));
    near(trailer.y, y - 4.5 * Math.sin(h));
  };
  for (const i of [0, path.marks[2] - 1, path.marks[2]]) inLine(i);
  const bend = path.poses[path.marks[1] - 1].trailer;
  assert.ok(Math.hypot(bend.x - 10, bend.y - 10) < 10, 'the trailer cuts inside the tractor\'s arc');
  const half = poseAt(path, 0.5).trailer;
  near(half.x, (path.poses[0].trailer.x + path.poses[1].trailer.x) / 2);
});

test('only a vehicle of type trailer draws a trailer: a stray trailer on a trike is ignored', () => {
  const path = buildPath({ vehicle: { type: 'trike', length: 2, width: 1, trailer: {} }, path: { segments: [{ dir: 1, pieces: [{ d: 'M0 0 H2' }] }] } });
  assert.ok(path.poses.every((p) => p.trailer === undefined));
});

const GEAR_PLATES = { 'Bắt đầu tăng số': 'gearUp', 'Bắt đầu giảm số': 'gearDown', 'Kết thúc giảm số': 'gearEnd' };
const TO_SIGN = /[Tt]ới biển «([^»]+)»/;
const TAIL = /^Đuôi xe (?:qua chuồng thi khoảng (\d+) m|ngang mép cuối chuồng thi|còn trong chuồng thi, cách mép cuối chuồng khoảng (\d+) m)/;

/** The checks every real car course passes, so the car on Thẻ bài never drives over a kerb on any of them: stop exercises are those with a stop line, parking ones those with bays. */
function courseTests(module, course) {
  const [TT12] = module.simulator.rules;
  const gearboxes = TT12.automatic === null ? ['manual'] : ['manual', 'automatic'];
  const name = `${module.id}/${course.id}`;
  const path = buildPath(course);
  const exercise = (no) => course.exercises.find((e) => e.no === no);
  const steps = (no, gearbox = 'manual') => lesson(course, TT12, no, gearbox).steps.map((s) => ({ ...s, pose: poseAt(path, pathIndex(path, s.at)) }));

  test(`${name}: the sample path takes the front axle over every exercise start line in the course order`, () => {
    const crossed = [];
    path.poses.slice(1).forEach((pose, i) => {
      const [a, b] = [corners(course.car, path.poses[i]).axle, corners(course.car, pose).axle];
      for (const e of course.exercises) if (e.lines.start && crossedLine(a, b, e.lines.start) && crossed.at(-1) !== e.no) crossed.push(e.no);
    });
    assert.deepEqual(crossed, course.order.filter((no) => exercise(no).lines.start));
  });

  test(`${name}: every wheel stays off the limit lines and the air tubes along the whole path`, () => {
    const road = createRoad(course);
    for (const pose of path.poses) {
      const gaps = wheelGaps(course, road, pose);
      for (const side of ['left', 'right']) assert.ok(gaps[side] === null || gaps[side] > 0, `${side} ${gaps[side]} at ${pose.x}, ${pose.y}`);
      assert.ok(tubeGap(course, pose) > 0, `tube at ${pose.x}, ${pose.y}`);
    }
  });

  test(`${name}: the rehearsal questions follow the sample path, in exam order`, () => {
    const at = course.rehearsal.map((q) => pathIndex(path, q.at));
    at.slice(1).forEach((index, i) => assert.ok(index >= at[i], `question ${i + 1} (bài ${course.rehearsal[i + 1].no}) sits before question ${i} on the path`));
  });

  for (const { no } of course.exercises) {
    test(`${name}: exercise ${no}: every lesson step sits on the path within the view, and so does every mark`, () => {
      const inView = ([px, py], [x, y, w, h]) => px >= x && px <= x + w && py >= y && py <= y + h;
      for (const gearbox of gearboxes) {
        for (const step of steps(no, gearbox)) {
          const view = step.view ?? exercise(no).view;
          assert.ok(inView([step.pose.x, step.pose.y], view), `${step.text} at ${step.pose.x}, ${step.pose.y}`);
          if (Array.isArray(step.at)) assert.ok(Math.hypot(step.pose.x - step.at[0], step.pose.y - step.at[1]) < 1, `${step.text} off the path`);
          if (step.mark) assert.ok(inView(step.mark, view), `mark of ${step.text}`);
        }
      }
    });
  }

  test(`${name}: every frame (exercise, step, rehearsal question) holds each sign, hazard diamond and road lettering whole or not at all, up to ${FIGURE_ASPECT}:1 wide`, () => {
    const frames = [...course.exercises.flatMap((e) => [[`bài ${e.no}`, e.view], ...(e.lesson?.steps ?? []).filter((s) => s.view).map((s) => [`bài ${e.no}: ${s.text}`, s.view])]), ...course.rehearsal.filter((q) => q.view).map((q) => [`câu bài ${q.no}: ${q.scene}`, q.view])];
    const items = [...course.signs.map((s) => [`biển ${s.kind} (${s.x}, ${s.y})`, signBox(s)]), ...course.hazards.map((h) => [`tình huống (${h.at})`, hazardBox(h)]), ...course.texts.map((t) => [`chữ ${t.text}`, letteringBox(t)])];
    assert.deepEqual(frames.flatMap(([frame, view]) => items.filter(([, box]) => cutBy(view, box)).map(([item]) => `${frame} cuts ${item}`)), []);
  });

  for (const e of course.exercises.filter((x) => x.straight)) {
    const chevrons = chevronsOf(course).map(([x, y]) => [x - 2, y - 2, x + 2, y + 2]);
    const placed = [...steps(e.no).map((s) => [s.text, s.pose, s.view]), ...course.rehearsal.filter((q) => q.no === e.no).map((q) => [q.scene, poseAt(path, pathIndex(path, q.at)), q.view])];

    test(`${name}: exercise ${e.no}: no step or question frame cuts a direction arrow or a rail`, () => {
      const items = [...chevrons, ...course.exercises.flatMap((x) => x.rails ?? []).map(([x0, y0, x1, y1]) => [Math.min(x0, x1) - 0.06, Math.min(y0, y1) - 0.06, Math.max(x0, x1) + 0.06, Math.max(y0, y1) + 0.06])];
      assert.deepEqual(placed.filter(([, , view]) => items.some((b) => cutBy(view ?? e.view, b))).map(([text]) => text), []);
    });

    test(`${name}: exercise ${e.no}: every step and question naming «… tới biển …» stands the nose within 1 m of the sign it names`, () => {
      const told = placed.map(([text, pose]) => [text, pose, text.match(TO_SIGN)?.[1]]).filter(([, , plate]) => plate);
      assert.ok(told.length, 'no step or question says «Tới biển …»');
      const off = told.flatMap(([text, pose, plate]) => {
        const sign = course.signs.find((s) => s.no === e.no && s.kind === GEAR_PLATES[plate]);
        const gap = (sign.x - pose.x) * Math.cos(pose.h) + (sign.y - pose.y) * Math.sin(pose.h) - course.car.length / 2;
        return Math.abs(gap) <= 1 ? [] : [`${text}: the nose is ${(-gap).toFixed(2)} m past the sign`];
      });
      assert.deepEqual(off, []);
    });

    test(`${name}: exercise ${e.no}: the car of every step and question stands at least 2 m clear of every direction arrow`, () => {
      const onArrow = ([, pose]) => {
        const box = corners(course.car, pose).box;
        const [x0, y0, x1, y1] = [Math.min(...box.map((p) => p[0])) - 2, Math.min(...box.map((p) => p[1])) - 2, Math.max(...box.map((p) => p[0])) + 2, Math.max(...box.map((p) => p[1])) + 2];
        return chevrons.some(([a, b, c, d]) => a < x1 && c > x0 && b < y1 && d > y0);
      };
      assert.deepEqual(placed.filter(onArrow).map(([text]) => text), []);
    });
  }

  test(`${name}: at the first step of bài ${course.order[0]} the car stands wholly behind the painted XUẤT PHÁT`, () => {
    const lettering = course.texts.find((t) => t.text === 'XUẤT PHÁT');
    const [x0, y0, x1, y1] = letteringBox(lettering);
    const car = corners(course.car, steps(course.order[0])[0].pose).box;
    const overlaps = Math.min(...car.map((p) => p[0])) < x1 && Math.max(...car.map((p) => p[0])) > x0 && Math.min(...car.map((p) => p[1])) < y1 && Math.max(...car.map((p) => p[1])) > y0;
    assert.ok(!overlaps, `the car body reaches the lettering at ${lettering.at}`);
  });

  test(`${name}: a vệt bánh xe tip that gives the track's length puts the rear wheels on it a wheelbase behind the front ones`, () => {
    const tips = course.exercises.flatMap((e) => e.lesson.look).filter((t) => /^Vệt bánh xe dài/.test(t));
    assert.deepEqual(tips.filter((t) => !t.includes(`bánh sau lên vệt khi bánh trước đã vào khoảng ${String(course.car.wheelbase).replace('.', ',')} m`)), []);
  });

  for (const { no } of course.exercises.filter((e) => e.lines.stop)) {
    test(`${name}: exercise ${no}: a lesson step stops the nose under 50 cm before the stop line`, () => {
      const line = exercise(no).lines.stop[0];
      const [x1, y1, x2, y2] = line;
      const gap = ({ pose }) => {
        const front = corners(course.car, pose).front;
        return ((x1 + x2) / 2 - front[0]) * Math.cos(pose.h) + ((y1 + y2) / 2 - front[1]) * Math.sin(pose.h) - 0.1;
      };
      assert.ok(steps(no).some((s) => gap(s) > 0 && gap(s) <= TT12.stopTolerance.default / 1000), steps(no).map(gap).join(', '));
    });
  }

  for (const { no } of course.exercises.filter((e) => e.bays)) {
    test(`${name}: exercise ${no}: a lesson step parks wholly inside the exam bay, parallel, rear axle past the yellow line`, () => {
      const e = exercise(no);
      const bay = e.bays[e.examBay];
      const [px1, py1, px2, py2] = e.lines.park[e.examBay];
      const parked = steps(no).map((s) => s.pose).find((pose) => corners(course.car, pose).box.every((p) => inRect(p, bay)));
      assert.ok(parked, 'never inside the exam bay');
      const long = bay[2] - bay[0] > bay[3] - bay[1] ? 0 : Math.PI / 2;
      assert.ok(Math.abs(Math.sin(parked.h - long)) < Math.sin((4 * Math.PI) / 180));
      const side = ([px, py]) => Math.sign((px2 - px1) * (py - py1) - (py2 - py1) * (px - px1));
      assert.equal(side(corners(course.car, parked).rearAxle), -side([(bay[0] + bay[2]) / 2, (bay[1] + bay[3]) / 2]));
    });
  }

  for (const e of course.exercises.filter((x) => x.pockets)) {
    test(`${name}: exercise ${e.no}: the step that says where the tail stops matches the drawn car`, () => {
      const bay = e.bays[e.examBay];
      const told = steps(e.no).filter((s) => TAIL.test(s.text));
      assert.ok(told.length, 'no step says where the tail stops');
      for (const { text, pose } of told) {
        const [, past, inside] = text.match(TAIL);
        const h = [Math.cos(pose.h), Math.sin(pose.h)];
        const along = ([x, y]) => x * h[0] + y * h[1];
        const beyond = along([pose.x, pose.y]) - course.car.length / 2 - Math.max(along([bay[0], bay[1]]), along([bay[2], bay[3]]));
        const expected = past ? Number(past) : inside ? -Number(inside) : 0;
        assert.ok(Math.abs(beyond - expected) < (past || inside ? 0.75 : 0.5), `${text}: the tail is ${beyond.toFixed(2)} m past the end of the exam bay`);
      }
    });
  }

  for (const e of TT12.automatic === null ? course.exercises.filter((x) => x.yellow && x.lines.stop) : []) {
    test(`${name}: exercise ${e.no}: the yellow line sits (length + wheelbase)/2 + 0.4 m before the stop line`, () => {
      const mid = ([x1, y1, x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];
      const [[ax, ay], [bx, by]] = [mid(e.lines.start), mid(e.lines.stop[0])];
      assert.ok(Math.abs(Math.hypot(ax - bx, ay - by) - ((course.car.length + course.car.wheelbase) / 2 + 0.4)) <= 0.1);
    });
  }
}

for (const module of realCarModules()) for (const course of module.courses) courseTests(module, course);

test('Sân miền Đông: the sample path turns left after the start, heads south through bài 2 and bài 3, east into bài 4 and north into the crossroads, then crosses the signalled crossroads four times, north, west, left and right, with the hazards after the first pass and between bài 9 and bài 10, as the video shows', { skip: !SIM?.courses.some((c) => c.id === 'mien-dong') }, () => {
  const course = SIM.courses.find((c) => c.id === 'mien-dong');
  const inBox = (pose) => inRect([pose.x, pose.y], course.exercises.find((e) => e.no === 5).box);
  const path = buildPath(course);
  const { poses } = path;
  const entries = poses.flatMap((pose, i) => (inBox(pose) && !(i && inBox(poses[i - 1])) ? [i] : []));
  const exits = poses.flatMap((pose, i) => (inBox(pose) && !inBox(poses[i + 1] ?? {}) ? [i] : []));
  const degrees = (h) => Math.round((wrapAngle(h) * 180) / Math.PI);
  const APPROACH = 25;
  assert.deepEqual(entries.map((from, k) => [degrees(poses[from - APPROACH].h), degrees(poses[exits[k] + APPROACH].h - poses[from - APPROACH].h)]), [[-90, 0], [180, 0], [90, -90], [0, 90]]);
  const stepHeading = (no, k) => degrees(poses[pathIndex(path, course.exercises.find((e) => e.no === no).lesson.steps[k].at)].h);
  assert.deepEqual([stepHeading(1, 0), stepHeading(2, 0), stepHeading(4, 1)], [180, 90, 0]);
  const [first, second] = course.hazards.map((h) => pathIndex(path, h.at));
  const start = (no) => pathIndex(path, course.exercises.find((e) => e.no === no).lesson.steps[0].at);
  assert.ok(first > exits[0] && first < start(6) && first < entries[1], `hazard 1 at ${first} comes right after the first pass, before bài 6`);
  assert.ok(second > start(9) && second < start(10), `hazard 2 at ${second} sits between bài 9 and bài 10`);
});
