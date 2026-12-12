import assert from 'node:assert/strict';
import { test } from 'node:test';
import { roadOutline } from '../../../../src/web/features/sim/business/course.js';
import { courseSvg } from '../../../../src/web/features/sim/course-map.js';
import { realSimModule } from '../../../helpers.mjs';

const hill = (dir) => ({
  size: [40, 40], car: { length: 4.4 }, lanes: { width: 3.9 }, scenery: { trees: [], buildings: [] }, texts: [], open: [], order: [3], hazards: [], signs: [],
  exercises: [{ no: 3, lines: {}, slope: { foot: [20, 20], dir, up: 5, top: 2, down: 5, grade: 0.1, width: 3.9 } }],
});
const ROADS = [{ pts: [[0, 20], [40, 20]], ext: [0, 0] }];

for (const [name, dir, box] of [
  ['east', [1, 0], [20, 18.05, 12, 3.9]],
  ['west', [-1, 0], [8, 18.05, 12, 3.9]],
  ['north', [0, -1], [18.05, 8, 3.9, 12]],
]) {
  test(`a hill running ${name} is shaded over the lane with Dốc above it`, () => {
    const svg = courseSvg(hill(dir), ROADS, 'Sân');
    const [, x, y, width, height] = svg.match(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.-]+)" height="([\d.-]+)" fill="url\(#slope\)"/).map(Number);
    assert.deepEqual([x, y, width, height], box);
    const [, labelX, labelY, anchor] = svg.match(/<text x="([\d.-]+)" y="([\d.-]+)" class="c-label" text-anchor="(\w+)"/);
    assert.deepEqual([Number(labelX), Number(labelY), anchor], dir[0] < 0 ? [x, Number((y - 0.6).toFixed(2)), 'start'] : [x + width, Number((y - 0.6).toFixed(2)), 'end']);
  });
}

test('a right-angle bend in the road keeps square corners on both edges', () => {
  const svg = courseSvg(hill([1, 0]), [{ pts: [[0, 20], [10, 20], [20, 20], [20, 10], [20, 0]], ext: [0, 0, 0, 0, 0] }], 'Sân');
  assert.match(svg, /<path d="M0 18.05 L10 18.05 L18.05 18.05 L18.05 10 L18.05 0 L21.95 0 L21.95 10 L21.95 21.95 L10 21.95 L0 21.95Z" fill="var\(--asphalt\)"/);
});

const line = (count, at) => Array.from({ length: count }, (_, i) => at(i));
const arrows = (pts, paint = {}) => courseSvg({ ...hill([1, 0]), exercises: [{ ...hill([1, 0]).exercises[0], ...paint }] }, [{ pts, ext: pts.map(() => 0) }], 'Sân').match(/<g class="arrows">(.*?)<\/g>/)[1].match(/<path /g)?.length ?? 0;

test('a direction arrow sits on every straight stretch of the route, never on a sharp bend', () => {
  assert.equal(arrows(line(40, (i) => [i, 20])), 1);
  assert.equal(arrows(line(40, (i) => (i <= 30 ? [i, 20] : [30, 20 + i - 30]))), 0);
});

test('no direction arrow is drawn on a crossroads box or a zebra crossing', () => {
  assert.equal(arrows(line(40, (i) => [i, 20]), { box: [25, 15, 29, 25] }), 0);
  assert.equal(arrows(line(40, (i) => [i, 20]), { crosswalk: [[31, 18, 31.5, 22]] }), 0);
  assert.equal(arrows(line(40, (i) => [i, 20]), { crosswalk: [[35, 18, 35.5, 22]] }), 1);
});

for (const [name, lines] of [
  ['start line', { start: [31, 22, 31, 18] }],
  ['stop line', { stop: [[31, 18, 31, 22]] }],
  ['finish line', { finish: [31, 18, 31, 22] }],
  ['exit line', { exit: [31, 18, 31, 22] }],
  ['stop line under the trailing arms of the chevron', { stop: [[27.5, 18, 27.5, 22]] }],
  ['start line a car length ahead, where the car stands at the first step', { start: [35, 18, 35, 22] }],
]) {
  test(`no direction arrow is drawn on an exercise's ${name}`, () => {
    assert.equal(arrows(line(40, (i) => [i, 20]), { lines }), 0);
  });
}

test('a stop line a car length ahead leaves the direction arrow in place', () => {
  assert.equal(arrows(line(40, (i) => [i, 20]), { lines: { stop: [[35, 18, 35, 22]] } }), 1);
});

const bounds = ([x1, y1, x2, y2]) => [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
const lines = (e) => [e.lines.start, ...(e.lines.stop ?? []), e.lines.finish, e.lines.exit].filter(Boolean).map(bounds);
const chevronsOf = (course) => [...courseSvg(course, roadOutline(course, 1), 'Sân').match(/<g class="arrows">(.*?)<\/g>/)[1].matchAll(/translate\(([\d.-]+) ([\d.-]+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);

for (const course of realSimModule()?.courses ?? []) {
  test(`${course.id}: no hazard diamond sits on a direction arrow`, () => {
    const chevrons = chevronsOf(course);
    const touching = course.hazards.filter(({ at }) => chevrons.some(([x, y]) => Math.hypot(x - at[0], y - at[1]) < 4));
    assert.deepEqual(touching, []);
  });

  test(`${course.id}: no direction arrow sits on crossroads, zebra or exercise-line paint`, () => {
    const chevrons = chevronsOf(course);
    const paint = course.exercises.flatMap((e) => [...(e.box ? [e.box] : []), ...(e.crosswalk ?? []), ...lines(e)]);
    assert.deepEqual(chevrons.filter(([x, y]) => paint.some(([a, b, c, d]) => x > a - 1.6 && x < c + 1.6 && y > b - 1.6 && y < d + 1.6)), []);
  });
}
