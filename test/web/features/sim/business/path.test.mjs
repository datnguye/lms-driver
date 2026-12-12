import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPath, pathIndex, poseAt } from '../../../../../src/web/features/sim/business/path.js';
import { wrapAngle } from '../../../../../src/web/features/sim/business/course.js';
import { lesson } from '../../../../../src/web/features/sim/business/rehearsal.js';
import { corners, createRoad, crossedLine, inRect, tubeGap, wheelGaps } from '../../../../car-geometry.mjs';
import { fixtureSimModule, realSimModule } from '../../../../helpers.mjs';

const SIM = realSimModule();
const [TT12] = SIM?.simulator.rules ?? [];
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

/** The checks every real car course passes, so the car on Thẻ bài never drives over a kerb on any of them. */
function courseTests(course) {
  const path = buildPath(course);
  const exercise = (no) => course.exercises.find((e) => e.no === no);
  const steps = (no, gearbox = 'manual') => lesson(course, TT12, no, gearbox).steps.map((s) => ({ ...s, pose: poseAt(path, pathIndex(path, s.at)) }));

  test(`${course.id}: the sample path takes the front axle over every exercise start line in the course order`, () => {
    const crossed = [];
    path.poses.slice(1).forEach((pose, i) => {
      const [a, b] = [corners(course.car, path.poses[i]).axle, corners(course.car, pose).axle];
      for (const e of course.exercises) if (e.lines.start && crossedLine(a, b, e.lines.start) && crossed.at(-1) !== e.no) crossed.push(e.no);
    });
    assert.deepEqual(crossed, course.order.filter((no) => exercise(no).lines.start));
  });

  test(`${course.id}: every wheel stays off the limit lines and the air tubes along the whole path`, () => {
    const road = createRoad(course);
    for (const pose of path.poses) {
      const gaps = wheelGaps(course, road, pose);
      for (const side of ['left', 'right']) assert.ok(gaps[side] === null || gaps[side] > 0, `${side} ${gaps[side]} at ${pose.x}, ${pose.y}`);
      assert.ok(tubeGap(course, pose) > 0, `tube at ${pose.x}, ${pose.y}`);
    }
  });

  test(`${course.id}: the rehearsal questions follow the sample path, in exam order`, () => {
    const at = course.rehearsal.map((q) => pathIndex(path, q.at));
    at.slice(1).forEach((index, i) => assert.ok(index >= at[i], `question ${i + 1} (bài ${course.rehearsal[i + 1].no}) sits before question ${i} on the path`));
  });

  for (const no of Array.from({ length: 11 }, (_, i) => i + 1)) {
    test(`${course.id}: exercise ${no}: every lesson step sits on the path within the view, and so does every mark`, () => {
      const [x, y, w, h] = exercise(no).view;
      const inView = ([px, py]) => px >= x && px <= x + w && py >= y && py <= y + h;
      for (const gearbox of ['manual', 'automatic']) {
        for (const step of steps(no, gearbox)) {
          assert.ok(inView([step.pose.x, step.pose.y]), `${step.text} at ${step.pose.x}, ${step.pose.y}`);
          if (Array.isArray(step.at)) assert.ok(Math.hypot(step.pose.x - step.at[0], step.pose.y - step.at[1]) < 1, `${step.text} off the path`);
          if (step.mark) assert.ok(inView(step.mark), `mark of ${step.text}`);
        }
      }
    });
  }

  for (const no of [2, 3, 5, 9]) {
    test(`${course.id}: exercise ${no}: a lesson step stops the nose under 50 cm before the stop line`, () => {
      const line = exercise(no).lines.stop[0];
      const [x1, y1, x2, y2] = line;
      const gap = ({ pose }) => {
        const front = corners(course.car, pose).front;
        return ((x1 + x2) / 2 - front[0]) * Math.cos(pose.h) + ((y1 + y2) / 2 - front[1]) * Math.sin(pose.h) - 0.1;
      };
      assert.ok(steps(no).some((s) => gap(s) > 0 && gap(s) <= TT12.stopTolerance.default / 1000), steps(no).map(gap).join(', '));
    });
  }

  for (const no of [7, 8]) {
    test(`${course.id}: exercise ${no}: a lesson step parks wholly inside the exam bay, parallel, rear axle past the yellow line`, () => {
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
}

for (const course of SIM?.courses ?? []) courseTests(course);

test('Sân miền Đông: the sample path crosses the signalled crossroads four times, north, west, left and right, with the hazards after the first pass and between bài 9 and bài 10, as the video shows', { skip: !SIM?.courses.some((c) => c.id === 'mien-dong') }, () => {
  const course = SIM.courses.find((c) => c.id === 'mien-dong');
  const inBox = (pose) => inRect([pose.x, pose.y], course.exercises.find((e) => e.no === 5).box);
  const path = buildPath(course);
  const { poses } = path;
  const entries = poses.flatMap((pose, i) => (inBox(pose) && !(i && inBox(poses[i - 1])) ? [i] : []));
  const exits = poses.flatMap((pose, i) => (inBox(pose) && !inBox(poses[i + 1] ?? {}) ? [i] : []));
  const degrees = (h) => Math.round((wrapAngle(h) * 180) / Math.PI);
  const APPROACH = 25;
  assert.deepEqual(entries.map((from, k) => [degrees(poses[from - APPROACH].h), degrees(poses[exits[k] + APPROACH].h - poses[from - APPROACH].h)]), [[-90, 0], [180, 0], [90, -90], [0, 90]]);
  const [first, second] = course.hazards.map((h) => pathIndex(path, h.at));
  const start = (no) => pathIndex(path, course.exercises.find((e) => e.no === no).lesson.steps[0].at);
  assert.ok(first > exits[0] && first < start(6) && first < entries[1], `hazard 1 at ${first} comes right after the first pass, before bài 6`);
  assert.ok(second > start(9) && second < start(10), `hazard 2 at ${second} sits between bài 9 and bài 10`);
});
