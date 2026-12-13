import assert from 'node:assert/strict';
import { test } from 'node:test';
import { samplePath, wrapAngle } from '../../../../../src/web/features/sim/business/course.js';
import { buildPath, pathIndex } from '../../../../../src/web/features/sim/business/path.js';
import { crossedLine, cutBy, EDGE_PX, edgeMargin, FIGURE_ASPECT, hugs, inkBox, inRect, mapPole, mapSize, NUMBER_CLEAR_PX, OUT_CLEAR, PAINT_IN_PX, PAINT_OUT, paintRuns, PHONE_FIGURE, textBox } from '../../../../car-geometry.mjs';
import { dataIds, readData } from '../../../../helpers.mjs';

const courses = dataIds.flatMap((id) => {
  const { simulator } = readData(id, 'module.json');
  const course = simulator && readData(id, simulator.courses[0].file);
  return course?.kind === 'figure' ? [{ id, rules: simulator.rules, course }] : [];
});
const view = ([x, y, w, h]) => [x, y, x + w, y + h];
/** How far `box` lies inside the frame's every edge (negative once it pokes past one). */
const gap = (frame, [x0, y0, x1, y1]) => {
  const [l, t, r, b] = view(frame);
  return Math.min(x0 - l, y0 - t, r - x1, b - y1);
};
/** How far `box` lies outside the frame (negative while they overlap). */
const apart = (frame, [x0, y0, x1, y1]) => {
  const [l, t, r, b] = view(frame);
  return Math.max(l - x1, x0 - r, t - y1, y0 - b);
};
const edges = (d) => {
  const pts = samplePath(d, 0.5);
  return pts.slice(1).map((b, i) => [...pts[i], ...b]);
};
/** A point in the frame of `pose` (forward `a`, left `b`) on the course. */
const at = ({ x, y, h }, [a, b]) => [x + a * Math.cos(h) - b * Math.sin(h), y + a * Math.sin(h) + b * Math.cos(h)];
/** How far `p` lies outside the `length` × `width` body centred on `pose`. */
function bodyGap({ x, y, h }, length, width, [px, py]) {
  const [dx, dy] = [px - x, py - y];
  const u = Math.abs(dx * Math.cos(h) + dy * Math.sin(h)) - length / 2;
  const v = Math.abs(-dx * Math.sin(h) + dy * Math.cos(h)) - width / 2;
  return Math.hypot(Math.max(u, 0), Math.max(v, 0));
}
const gapTo = (vehicle, pose, p) => Math.min(bodyGap(pose, vehicle.length, vehicle.width, p), ...(pose.trailer ? [bodyGap(pose.trailer, vehicle.trailer.length, vehicle.trailer.width, p)] : []));
/** The four corners of a `length` × `width` body centred on `pose`. */
const bodyCorners = (pose, length, width) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => at(pose, [(a * length) / 2, (b * width) / 2]));
/** Tractor and trailer bodies of a pose as corner lists. */
const bodiesOf = (vehicle, pose) => [bodyCorners(pose, vehicle.length, vehicle.width), ...(pose.trailer ? [bodyCorners(pose.trailer, vehicle.trailer.length, vehicle.trailer.width)] : [])];
const sides = (pts) => pts.map((p, i) => [...p, ...pts[(i + 1) % pts.length]]);
/** Does the segment [x1, y1, x2, y2] touch the box [x0, y0, x1, y1]? */
const touchesBox = ([x1, y1, x2, y2], box) => inRect([x1, y1], box) || inRect([x2, y2], box) || sides([[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]]).some(([a, b, c, d]) => crossedLine([x1, y1], [x2, y2], [a, b, c, d]));
const boxGap = ([px, py], [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));
/** The vertices of a polyline `d` (M x y L x y …). */
const vertices = (d) => [...d.matchAll(/([\d.]+) ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const RING = 1.8;
const POLE = 0.5;
/** The centres of the drawn cọc chuẩn (`M{x + r} {y} A…`). */
const poleCentres = (course) => course.marks.filter((m) => m.kind === 'pole').map(({ d }) => d.match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number)).map(([x, y]) => [x - POLE, y]);
/** Sơ đồ sân as measured: map width and pin radius in px at a 320, 390 and 1024 px wide screen (style.css .ex-pin). */
const MAPS = [[320, 254, 10], [390, 324, 10], [1024, 538.8, 15]];
const isNumber = (t) => /^\d$/.test(t.text);
const pointGap = ([px, py], [x1, y1, x2, y2]) => {
  const t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
  return Math.hypot(px - x1 - t * (x2 - x1), py - y1 - t * (y2 - y1));
};
const boxCorners = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const segmentGap = (a, b) => Math.min(pointGap(a.slice(0, 2), b), pointGap(a.slice(2), b), pointGap(b.slice(0, 2), a), pointGap(b.slice(2), a));
/** How far the label box lies from the tractor and trailer of `pose`: 0 when a body overlaps it. */
function labelGap(vehicle, pose, box) {
  const bodies = bodiesOf(vehicle, pose).map(sides);
  if (bodies.some((body) => body.some((side) => touchesBox(side, box))) || boxCorners(box).some((c) => gapTo(vehicle, pose, c) === 0)) return 0;
  return Math.min(...bodies.flat().flatMap((side) => sides(boxCorners(box)).map((edge) => segmentGap(side, edge))));
}

test('real data has the figure courses of B1 and the E classes', { skip: !dataIds.length }, () => assert.deepEqual(courses.map((c) => c.id).sort(), ['b1', 'be', 'c1e', 'ce', 'd1e', 'd2e', 'de']));

for (const { id, rules, course } of courses) {
  const path = buildPath(course);
  const { vehicle } = course;
  const pairs = path.poses.slice(1).map((p, i) => [path.poses[i], p]).filter(([a, b]) => a.seg === b.seg);
  const exercise = (no) => course.exercises.find((e) => e.no === no);

  test(`${id}: neither the tractor nor its trailer snaps, under 0.3 rad between poses of a segment`, () => {
    for (const [a, b] of pairs) {
      assert.ok(Math.abs(wrapAngle(b.h - a.h)) < 0.3, `${b.x}, ${b.y}`);
      if (b.trailer) assert.ok(Math.abs(wrapAngle(b.trailer.h - a.trailer.h)) < 0.3, `trailer at ${b.x}, ${b.y}`);
    }
  });

  test(`${id}: the trike's wheels (as drawn) never cross a limit line`, { skip: vehicle.type !== 'trike' }, () => {
    const [l, w] = [vehicle.length / 2, vehicle.width / 2];
    const wheels = [[l - 0.3, 0], [-l + 0.35, w - 0.12], [-l + 0.35, -w + 0.12]];
    const lines = course.marks.filter((m) => m.kind === 'line').flatMap((m) => edges(m.d));
    for (const [a, b] of pairs) for (const wheel of wheels) assert.ok(!lines.some((e) => crossedLine(at(a, wheel), at(b, wheel), e)), `${b.x}, ${b.y}`);
  });

  test(`${id}: tractor and trailer keep 0.1 m off every cọc chuẩn as drawn`, { skip: !course.marks.some((m) => m.kind === 'pole') }, () => {
    const poles = course.marks.filter((m) => m.kind === 'pole').map(({ d }) => d.match(/^M([\d.]+) ([\d.]+) A([\d.]+)/).slice(1).map(Number)).map(([x, y, r]) => [x - r, y, r]);
    for (const p of path.poses) for (const [x, y, r] of poles) assert.ok(gapTo(vehicle, p, [x, y]) >= r + 0.1, `${x}, ${y} at ${p.x}, ${p.y}`);
  });

  test(`${id}: neither the tractor nor its trailer ever touches a line (bó vỉa)`, { skip: vehicle.type !== 'trailer' }, () => {
    const lines = course.marks.filter((m) => m.kind === 'line').flatMap((m) => edges(m.d));
    for (const p of path.poses) for (const body of bodiesOf(vehicle, p)) for (const side of sides(body)) assert.ok(!lines.some((e) => crossedLine(side.slice(0, 2), side.slice(2), e)), `${p.x}, ${p.y}`);
  });

  const parks = vehicle.type === 'trailer' && course.path.segments.some((s) => s.dir < 0);
  /** Where reverse run `seg` ends, and the nơi đỗ [left, mouth, right, far end] whose parking gate its trailer wheels stop on. */
  const parked = (seg) => {
    const end = path.poses[(path.marks[seg + 1] ?? path.poses.length) - 1];
    const wheels = at(end.trailer, [-vehicle.trailer.axle, 0]);
    const gate = course.marks.filter((m) => m.kind === 'gate').map((m) => vertices(m.d)).find(([a, b]) => pointGap(wheels, [...a, ...b]) < 0.3);
    const [left, right] = [Math.min(gate[0][0], gate[1][0]), Math.max(gate[0][0], gate[1][0])];
    const walls = course.marks.filter((m) => m.kind === 'line').flatMap((m) => vertices(m.d)).filter(([x]) => Math.abs(x - left) < 0.01).map(([, y]) => y);
    return { end, bay: [left, Math.min(...walls), right, Math.max(...walls)] };
  };
  const reverseRuns = course.path.segments.flatMap((s, seg) => (s.dir < 0 ? [seg] : []));

  test(`${id}: where a reverse run ends, tractor and trailer lie wholly in the nơi đỗ (between its walls, past its mouth)`, { skip: !parks }, () => {
    for (const seg of reverseRuns) {
      const { end, bay } = parked(seg);
      for (const body of bodiesOf(vehicle, end)) for (const c of body) assert.ok(inRect(c, bay), `segment ${seg}: ${c} outside ${bay}`);
    }
  });

  test(`${id}: every ghép xe dọc step but the first and the last, and every question of it, shows the mouth of the nơi đỗ`, { skip: !parks }, () => {
    const [left, mouth, right] = parked(reverseRuns[0]).bay;
    const e = course.exercises.at(-1);
    const frames = [...e.lesson.steps.slice(1, -1).map((s) => [s.text, s.view]), ...course.rehearsal.filter((q) => q.no === e.no).map((q) => [q.scene, q.view])];
    assert.deepEqual(frames.filter(([, frame]) => ![[left, mouth], [right, mouth]].every((c) => inRect(c, view(frame)))).map(([name]) => name), []);
  });

  const stops = [...course.exercises.flatMap((e) => e.lesson.steps), ...course.rehearsal].map((s) => path.poses[pathIndex(path, s.at)]);
  const frames = [...course.exercises.flatMap((e) => [[`bài ${e.no}`, e.view], ...e.lesson.steps.map((s) => [s.text, s.view ?? e.view])]), ...course.rehearsal.map((q) => [q.scene, q.view ?? exercise(q.no).view])];
  const cones = poleCentres(course);
  const items = [...course.texts.map((t) => [t.text, textBox(t)]), ...cones.map(([x, y]) => [`cọc ${x}`, [x - POLE, y - POLE, x + POLE, y + POLE]])];
  /** The cones in the order the path first comes level with them. */
  const passed = cones.map((c) => [c, path.poses.findIndex((p) => Math.abs(p.x - c[0]) < 0.5)]).sort((a, b) => a[1] - b[1]).map(([c]) => c);

  test(`${id}: every step and question frame is at most ${FIGURE_ASPECT}:1 wide and holds each label and cọc chuẩn whole or not at all`, () => {
    for (const { text, view: frame } of [...course.exercises.flatMap((e) => e.lesson.steps), ...course.rehearsal.map((q) => ({ text: q.scene, view: q.view }))]) assert.ok(frame && frame[2] / frame[3] <= FIGURE_ASPECT + 1e-9, `${text}: ${frame}`);
    assert.deepEqual(frames.flatMap(([name, view]) => items.filter(([, box]) => cutBy(view, box)).map(([item]) => `${name} cuts ${item}`)), []);
  });

  test(`${id}: every label and cọc chuẩn an exercise, step or question frame holds stays ${EDGE_PX} px clear of its edge on the ${PHONE_FIGURE} px phone figure`, () => {
    assert.deepEqual(frames.flatMap(([name, frame]) => items.filter(([, box]) => gap(frame, box) >= 0 && gap(frame, box) < edgeMargin(frame[2], frame[3]) - 1e-9).map(([item]) => `${name}: ${item}`)), []);
  });

  test(`${id}: every label (its marks too) and cọc chuẩn a frame leaves out lies at least ${OUT_CLEAR} m outside its edge, so no sliver shows there`, () => {
    const inked = [...course.texts.map((t) => [t.text, textBox(t), inkBox(t)]), ...items.slice(course.texts.length).map(([item, box]) => [item, box, box])];
    assert.deepEqual(frames.flatMap(([name, frame]) => inked.filter(([, box, ink]) => gap(frame, box) < 0 && apart(frame, ink) < OUT_CLEAR - 1e-9).map(([item]) => `${name}: ${item}`)), []);
  });

  test(`${id}: no line or gate runs along a frame edge under ${PAINT_IN_PX} px (phone figure) inside it or ${PAINT_OUT} m outside it, so no paint shows as a sliver there`, () => {
    const runs = paintRuns(course);
    assert.deepEqual(frames.flatMap(([name, frame]) => runs.filter((r) => hugs(view(frame), r)).map((r) => `${name}: ${r}`)), []);
  });

  test(`${id}: on Sơ đồ sân of the ${PHONE_FIGURE} px phone every cone number, drawn at least 9 px tall, stays ${NUMBER_CLEAR_PX} px off its cone, drawn at least 6 px across`, { skip: !cones.length }, () => {
    const W = course.size[0];
    const touching = course.texts.filter(isNumber).filter((t) => boxGap(passed[Number(t.text) - 1], textBox({ ...t, size: mapSize(t.size, W) })) < mapPole(POLE, W) + (NUMBER_CLEAR_PX * W) / PHONE_FIGURE - 1e-9);
    assert.deepEqual(touching.map((t) => t.text), []);
  });

  test(`${id}: no label crosses a line or gate, nor touches the ring of a step`, () => {
    const paint = course.marks.filter((m) => m.kind === 'line' || m.kind === 'gate').flatMap((m) => edges(m.d));
    const marks = course.exercises.flatMap((e) => e.lesson.steps.map((s) => s.mark));
    for (const t of course.texts) {
      const box = textBox(t);
      assert.ok(!paint.some((e) => touchesBox(e, box)), `${t.text} on a line`);
      assert.ok(marks.every((m) => boxGap(m, box) > RING), `${t.text} under a ring`);
    }
  });

  test(`${id}: every reverse run of the trailer ends in line, its wheels on a parking gate`, { skip: !vehicle.trailer || !course.path.segments.some((s) => s.dir < 0) }, () => {
    const gates = course.marks.filter((m) => m.kind === 'gate').flatMap((m) => edges(m.d));
    course.path.segments.forEach((s, seg) => {
      if (s.dir > 0) return;
      const end = path.poses[(path.marks[seg + 1] ?? path.poses.length) - 1];
      assert.ok(Math.abs(wrapAngle(end.trailer.h - end.h)) < 0.05, `segment ${seg}`);
      const wheels = at(end.trailer, [-vehicle.trailer.axle, 0]);
      assert.ok(Math.min(...gates.map((g) => pointGap(wheels, g))) < 0.3, `segment ${seg}: ${wheels}`);
    });
  });

  test(`${id}: every step and question frame holds the whole tractor and trailer, a step's frame its whole ring too, each step under 2 m from its mark`, () => {
    const outside = (name, pose, frame) => bodiesOf(vehicle, pose).flat().filter((c) => !inRect(c, view(frame))).map((c) => `${name}: ${c}`);
    for (const e of course.exercises) {
      for (const s of e.lesson.steps) {
        const pose = path.poses[pathIndex(path, s.at)];
        const [x, y] = s.mark;
        assert.deepEqual(outside(`${e.no} ${s.text}`, pose, s.view ?? e.view), []);
        assert.ok([[x - 1.6, y - 1.6], [x + 1.6, y + 1.6]].every((c) => inRect(c, view(s.view ?? e.view))), `${e.no} ${s.text}: ring`);
        assert.ok(gapTo(vehicle, pose, s.mark) < 2, `${e.no} ${s.text}: ${gapTo(vehicle, pose, s.mark)}`);
      }
    }
    for (const q of course.rehearsal) assert.deepEqual(outside(q.scene, path.poses[pathIndex(path, q.at)], q.view ?? exercise(q.no).view), []);
  });

  test(`${id}: no label but a cone number lies under the tractor or trailer at any pose`, () => {
    const under = course.texts.filter((t) => !isNumber(t) && path.poses.some((p) => labelGap(vehicle, p, textBox(t)) === 0));
    assert.deepEqual(under.map((t) => t.text), []);
  });

  test(`${id}: every label keeps 0.3 m off the tractor and trailer at every step and question pose`, () => {
    const near = course.texts.flatMap((t) => stops.filter((p) => labelGap(vehicle, p, textBox(t)) < 0.3).map((p) => `${t.text} at ${p.x}, ${p.y}`));
    assert.deepEqual(near, []);
  });

  test(`${id}: neither the tractor nor its trailer lies between a cone number and its cone at a step or question pose`, { skip: !cones.length }, () => {
    for (const t of course.texts.filter(isNumber)) {
      const [cx, cy] = passed[Number(t.text) - 1];
      const line = Array.from({ length: 9 }, (_, k) => [cx + ((t.at[0] - cx) * k) / 8, cy + ((t.at[1] - cy) * k) / 8]);
      for (const p of stops) assert.ok(line.every((q) => gapTo(vehicle, p, q) > 0), `${t.text} cut off its cone at ${p.x}, ${p.y}`);
    }
  });

  test(`${id}: every cone number stays at least 0.5 m clear of its cone, so the map's thickened cone outline does not touch it`, { skip: !cones.length }, () => {
    assert.deepEqual(course.texts.filter(isNumber).filter((t) => boxGap(passed[Number(t.text) - 1], textBox(t)) - POLE < 0.5).map((t) => t.text), []);
  });

  test(`${id}: cone numbers 1 to ${cones.length} sit beside the cones in the order the path passes them, the numeral's edge within 3 m of the cone centre`, { skip: !cones.length }, () => {
    const numbers = course.texts.filter(isNumber).sort((a, b) => a.text - b.text);
    assert.deepEqual(numbers.map((t) => t.text), cones.map((_, i) => String(i + 1)));
    for (const t of numbers) {
      const gaps = passed.map((c) => boxGap(c, textBox(t)));
      assert.equal(gaps.indexOf(Math.min(...gaps)), Number(t.text) - 1, `${t.text} nearest another cone`);
      assert.ok(gaps[Number(t.text) - 1] <= 3, `${t.text}: ${gaps[Number(t.text) - 1]} m from its cone`);
    }
  });

  test(`${id}: a frame shows a cone number exactly when it shows its cone`, { skip: !cones.length }, () => {
    const inside = (frame, box) => inRect([box[0], box[1]], view(frame)) && inRect([box[2], box[3]], view(frame));
    const split = frames.flatMap(([name, frame]) => course.texts.filter(isNumber).filter((t) => {
      const [x, y] = passed[Number(t.text) - 1];
      return inside(frame, textBox(t)) !== inside(frame, [x - POLE, y - POLE, x + POLE, y + POLE]);
    }).map((t) => `${name}: ${t.text}`));
    assert.deepEqual(split, []);
  });

  test(`${id}: at the cọc 2 question the trailer body spans the cone`, { skip: !cones.length }, () => {
    const q = course.rehearsal.find((r) => r.scene.includes('rơ moóc đang ngang cọc'));
    const { trailer } = path.poses[pathIndex(path, q.at)];
    const reach = (vehicle.trailer.length / 2) * Math.cos(trailer.h);
    assert.ok(trailer.x - reach < passed[1][0] && trailer.x + reach > passed[1][0], `${trailer.x} ± ${reach}`);
  });

  test(`${id}: on Sơ đồ sân each exercise number lies inside the map at 320, 390 and 1024 px, its centre 4% of the course width plus 0.5 m off all paint, cọc chuẩn and labels`, () => {
    const paint = course.marks.flatMap((m) => samplePath(m.d, 0.2));
    const need = 0.04 * course.size[0] + 0.5;
    for (const { no, at: [x, y] } of course.exercises) {
      for (const [screen, map, pin] of MAPS) {
        const r = (pin / map) * course.size[0];
        assert.ok(x >= r && y >= r && x <= course.size[0] - r && y <= course.size[1] - r, `${screen} px: bài ${no} off the map`);
      }
      assert.ok(paint.every(([a, b]) => Math.hypot(a - x, b - y) >= need), `bài ${no} near the paint`);
      assert.deepEqual(course.texts.filter((t) => boxGap([x, y], textBox(t)) < need).map((t) => `bài ${no} near ${t.text}`), []);
    }
  });

  for (const rule of rules) {
    test(`${id} ${rule.id}: lesson steps never go backwards along the path`, () => {
      for (const e of course.exercises) {
        const order = e.lesson.steps.filter((s) => !s.rule || s.rule === rule.id).map((s) => pathIndex(path, s.at));
        order.slice(1).forEach((k, i) => assert.ok(k >= order[i], `exercise ${e.no}: ${order.join(', ')}`));
      }
    });
  }
}
