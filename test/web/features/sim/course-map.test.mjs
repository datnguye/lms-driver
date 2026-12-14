import fs from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { roadOutline } from '../../../../src/web/features/sim/business/course.js';
import { courseSvg, figureSvg, fitLabels, gateLength, letteringBox, marksSvg, MIN_POLE, MIN_LABEL, trailerGlyph, trikeGlyph } from '../../../../src/web/features/sim/course-map.js';
import { chevronsOf, cutBy, FIGURE_ASPECT, hazardBox, signBox } from '../../../car-geometry.mjs';
import { realCarModules } from '../../../helpers.mjs';

const hill = (dir) => ({
  size: [40, 40], car: { length: 4.4 }, lanes: { width: 3.9 }, scenery: { trees: [], buildings: [] }, texts: [], open: [], order: [3], hazards: [], signs: [],
  exercises: [{ no: 3, lines: {}, slope: { foot: [20, 20], dir, up: 5, top: 2, down: 5, grade: 0.1, width: 3.9 } }],
});
const ROADS = [{ pts: [[0, 20], [40, 20]], ext: [0, 0] }];

for (const [name, dir, box] of [
  ['east', [1, 0], [20, 18.05, 12, 3.9]],
  ['west', [-1, 0], [8, 18.05, 12, 3.9]],
  ['north', [0, -1], [18.05, 8, 3.9, 12]],
  ['south', [0, 1], [18.05, 20, 3.9, 12]],
]) {
  test(`a hill running ${name} is shaded over the lane with Dốc beside it`, () => {
    const svg = courseSvg(hill(dir), ROADS, 'Sân');
    const [, x, y, width, height] = svg.match(/<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.-]+)" height="([\d.-]+)" fill="url\(#slope\)"/).map(Number);
    assert.deepEqual([x, y, width, height], box);
    const [, labelX, labelY, anchor] = svg.match(/<text x="([\d.-]+)" y="([\d.-]+)" class="c-label" text-anchor="(\w+)"/);
    const expected = !dir[0] ? [Number((x - 1).toFixed(2)), y + height / 2, 'end'] : dir[0] < 0 ? [x, Number((y - 1).toFixed(2)), 'start'] : [x + width, Number((y - 1).toFixed(2)), 'end'];
    assert.deepEqual([Number(labelX), Number(labelY), anchor], expected);
    if (!dir[0]) assert.ok(Number(labelX) < x);
  });
}

test('a right-angle bend in the road keeps square corners on both edges', () => {
  const svg = courseSvg(hill([1, 0]), [{ pts: [[0, 20], [10, 20], [20, 20], [20, 10], [20, 0]], ext: [0, 0, 0, 0, 0] }], 'Sân');
  assert.match(svg, /<path d="M0 18.05 L10 18.05 L18.05 18.05 L18.05 10 L18.05 0 L21.95 0 L21.95 10 L21.95 21.95 L10 21.95 L0 21.95Z" fill="var\(--asphalt\)"/);
});

const line = (count, at) => Array.from({ length: count }, (_, i) => at(i));
const arrows = (pts, paint = {}, texts = []) => courseSvg({ ...hill([1, 0]), texts, exercises: [{ ...hill([1, 0]).exercises[0], ...paint }] }, [{ pts, ext: pts.map(() => 0) }], 'Sân').match(/<g class="arrows">(.*?)<\/g>/)[1].match(/<path /g)?.length ?? 0;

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

test('no direction arrow touches a road lettering such as KẾT THÚC before a finish line', () => {
  assert.equal(arrows(line(40, (i) => [i, 20]), {}, [{ text: 'KẾT THÚC', at: [32.6, 20], size: 1.1, deg: 180 }]), 0);
  assert.equal(arrows(line(40, (i) => [i, 20]), {}, [{ text: 'KẾT THÚC', at: [20, 10], size: 1.1, deg: 180 }]), 1);
});

test('a stop line a car length ahead leaves the direction arrow in place', () => {
  assert.equal(arrows(line(40, (i) => [i, 20]), { lines: { stop: [[35, 18, 35, 22]] } }), 1);
});

const EAST = [0, 20, 40, 20];
const gearArrows = (sign, straight) => courseSvg({ ...hill([1, 0]), exercises: [{ no: 3, lines: {}, straight }], signs: [{ no: 3, kind: 'gearUp', y: 16, ...sign }] }, [{ pts: line(40, (i) => [i, 20]), ext: line(40, () => 0) }], 'Sân').match(/<g class="arrows">(.*?)<\/g>/)[1].match(/<path /g)?.length ?? 0;

for (const [name, sign, straight, count] of [
  ['a gear sign under 4 m behind the arrow drops it, the car body standing just before the arrow', { x: 26.1 }, EAST, 0],
  ['a gear sign 4 m or more behind keeps it, no car ever standing past the sign', { x: 25.9 }, EAST, 1],
  ['a gear sign under a car length plus 4 m ahead drops it, the car body standing over the arrow', { x: 38.3 }, EAST, 0],
  ['a gear sign on a road drawn the other way still counts from the direction of travel', { x: 38.3 }, [40, 20, 0, 20], 0],
  ['a gear sign farther than a car length plus 4 m ahead keeps it', { x: 38.5 }, EAST, 1],
  ['a gear sign whose straight runs a lane or more away keeps it', { x: 30 }, [0, 30, 40, 30], 1],
  ['a sign that is not a gear plate keeps it', { x: 30, kind: 'stop' }, EAST, 1],
  ['a gear sign of an exercise without a straight keeps it', { x: 30 }, undefined, 1],
]) {
  test(`direction arrow and gear sign: ${name}`, () => {
    assert.equal(gearArrows(sign, straight), count);
  });
}

const bounds = ([x1, y1, x2, y2]) => [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
const lines = (e) => [e.lines.start, ...(e.lines.stop ?? []), e.lines.finish, e.lines.exit].filter(Boolean).map(bounds);

for (const course of realCarModules().flatMap((module) => module.courses.map((c) => ({ ...c, id: `${module.id}/${c.id}` })))) {
  test(`${course.id}: no hazard diamond sits within 6 m of a direction arrow, so the two never read as one glyph`, () => {
    const chevrons = chevronsOf(course);
    const touching = course.hazards.filter(({ at }) => chevrons.some(([x, y]) => Math.hypot(x - at[0], y - at[1]) < 6));
    assert.deepEqual(touching, []);
  });

  test(`${course.id}: no scenery tree peeks out from under an exercise number, the pin being up to 8% of the map wide (20 px on a 254 px map)`, () => {
    const clear = 0.04 * course.size[0] + 2.6;
    const peeking = course.exercises.flatMap((e) => course.scenery.trees.filter(([x, y]) => Math.hypot(x - e.at[0], y - e.at[1]) < clear).map((t) => `bài ${e.no}: ${t}`));
    assert.deepEqual(peeking, []);
  });

  for (const e of course.exercises.filter((x) => x.straight)) {
    test(`${course.id}: the gear-change straight of bài ${e.no} keeps at least one direction arrow`, () => {
      const [x1, y1, x2, y2] = e.straight;
      const length = Math.hypot(x2 - x1, y2 - y1);
      const onStraight = ([x, y]) => {
        const along = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length;
        return along >= 0 && along <= length && Math.abs(((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / length) < course.lanes.width;
      };
      assert.ok(chevronsOf(course).some(onStraight));
    });
  }

  test(`${course.id}: no direction arrow sits on crossroads, zebra, exercise-line paint or road lettering`, () => {
    const chevrons = chevronsOf(course);
    const paint = [...course.texts.map(letteringBox), ...course.exercises.flatMap((e) => [...(e.box ? [e.box] : []), ...(e.crosswalk ?? []), ...lines(e)])];
    assert.deepEqual(chevrons.filter(([x, y]) => paint.some(([a, b, c, d]) => x > a - 1.6 && x < c + 1.6 && y > b - 1.6 && y < d + 1.6)), []);
  });
}

test('the three gear plates differ by their mark, so a figure tells which one the step means', () => {
  const kinds = ['gearUp', 'gearDown', 'gearEnd'];
  const svg = courseSvg({ ...hill([1, 0]), signs: kinds.map((kind, i) => ({ no: 9, kind, x: 5 + 5 * i, y: 5 })) }, ROADS, 'Sân');
  const marks = [...svg.matchAll(/fill="var\(--sign\)"\/><path d="M[\d.]+ 5 ([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(marks).size, 3, svg);
});

const TRIANGLE = 'l1.4 2.5 h-2.8z';
for (const [kind, reach] of [
  ['pedestrian', 1.8], ['slopeUp', 1.8], ['slopeDown', 1.8], ['junction', 1.8], ['signals', 1.8], ['railNoBarrier', 1.8],
  ['stop', 1.45], ['straight', 1.45], ['parking', 1.45], ['railCross', 1.45], ['gearUp', 1.45], ['gearDown', 1.45], ['gearEnd', 1.45],
]) {
  test(`the box of a ${kind} sign reaches ${reach} m: 1.8 m exactly when it is drawn as a warning triangle`, () => {
    const svg = courseSvg({ ...hill([1, 0]), signs: [{ no: 2, kind, x: 5, y: 5 }] }, ROADS, 'Sân');
    assert.deepEqual(signBox({ kind, x: 5, y: 5 }), [5 - reach, 5 - reach, 5 + reach, 5 + reach]);
    assert.equal(svg.includes(TRIANGLE), reach === 1.8);
  });
}

test('the box of a hazard diamond holds its mitred tips (1.6 m plus half the 0.3 m stroke times √2)', () => {
  const [x0, y0, x1, y1] = hazardBox({ at: [10, 10] });
  for (const reach of [10 - x0, 10 - y0, x1 - 10, y1 - 10]) assert.ok(reach >= 1.6 + 0.15 * Math.SQRT2, `${reach}`);
});

test(`style.css caps every Thẻ bài and Diễn tập figure of a car course or sân hình, not sân xe mô tô, at FIGURE_ASPECT (${FIGURE_ASPECT}) times its height`, () => {
  const caps = [...fs.readFileSync(new URL('../../../../src/web/features/sim/style.css', import.meta.url), 'utf8').matchAll(/(\S+) \{ max-width: calc\(\S+ \* var\(--r, ([\d.]+)\)\)/g)].map((m) => [m[1], Number(m[2])]);
  assert.deepEqual(caps.map(([, k]) => k), [FIGURE_ASPECT, FIGURE_ASPECT, FIGURE_ASPECT]);
  for (const [selector] of caps) assert.ok(selector.endsWith('.course:not(.moto)'), selector);
});

for (const [view, r] of [[[0, 0, 30, 18], FIGURE_ASPECT], [[0, 0, 20, 20], FIGURE_ASPECT], [[5, 5, 70, 24], 2.92]]) {
  test(`figureSvg lets a ${view[2]} × ${view[3]} frame show up to ${r} times as wide as tall: ${FIGURE_ASPECT}, or its own shape when wider`, () => {
    assert.match(figureSvg('<svg class="course" viewBox="0 0 9 9" aria-label="x"></svg>', view, { label: 'Bài', overlay: '' }), new RegExp(`^<svg style="--r:${r}" class="course fig"`));
  });
}

const WIDE = [10, 0, 20, 10];
const NARROW = [0, 0, 10, 10];
for (const [name, view, box, cut] of [
  ['inside the frame', WIDE, [12, 4, 14, 6], false],
  ['wholly outside the frame', WIDE, [40, 4, 42, 6], false],
  ['across the top edge', WIDE, [12, -1, 14, 1], true],
  ['across the left edge', WIDE, [9, 4, 11, 6], true],
  ['beside a narrow frame, where the figure may widen to 1.7:1', NARROW, [-3, 4, -1, 6], true],
  ['beside a narrow frame, past the widest figure', NARROW, [-5, 4, -4, 6], false],
]) {
  test(`a box ${name} ${cut ? 'shows' : 'does not show'} cut through`, () => assert.equal(cutBy(view, box), cut));
}

test('a figure course draws its gates and cọc chuẩn from its marks, and its labels, every one smaller than the shape name minor', () => {
  const svg = marksSvg({ kind: 'figure', size: [20, 10], marks: [{ kind: 'gate', d: 'M1 1 V3' }, { kind: 'pole', d: 'M5.25 5 A.25 .25 0 1 1 4.75 5 Z' }], texts: [{ text: 'XUẤT PHÁT', at: [1, 4], size: 1.6 }, { text: 'Hình 05 cọc chuẩn', at: [10, 8], size: 2.4 }] }, 'Sơ đồ');
  assert.match(svg, /<svg class="course figure"/);
  assert.match(svg, /<path class="mk-gate" d="M1 1 V3" pathLength="1.6"\/><path class="mk-pole"/);
  assert.match(svg, /class="mk-text minor"[^>]*>XUẤT PHÁT</);
  assert.match(svg, /class="mk-text"[^>]*>Hình 05 cọc chuẩn</);
  assert.match(marksSvg({ kind: 'motorbike', size: [20, 10], marks: [], texts: [{ text: 'Gồ ghề', at: [1, 4], size: 0.8 }] }, 'Sơ đồ'), /<svg class="course moto" [\s\S]*class="mk-text"[^>]*>Gồ ghề</);
});

for (const [name, d, length] of [['a 2 m gate', 'M1 1 V3', 1.6], ['a 3,9 m gate', 'M0 0 L3.9 0', 3.6], ['a gate shorter than two dashes', 'M0 0 L.5 0', 1.6]]) {
  test(`${name} gets the pathLength ${length}, so its .6/.4 dash starts and ends on a dash`, () => assert.equal(gateLength(d), length));
}

test('marksSvg gives each gate its own pathLength and no other mark one', () => {
  const svg = marksSvg({ kind: 'figure', size: [20, 10], marks: [{ kind: 'gate', d: 'M1 1 V3' }, { kind: 'line', d: 'M0 0 L5 0' }], texts: [{ text: 'A', at: [1, 4], size: 1 }] }, 'Sơ đồ');
  assert.match(svg, /<path class="mk-gate" d="M1 1 V3" pathLength="1.6"\/><path class="mk-line" d="M0 0 L5 0"\/>/);
});

/** A toggled class list that records whether `tiny` is on. */
const fakeClasses = (el) => ({ toggle(_, on) { el.tiny = on; } });
/** A rendered svg as fitLabels reads it: its width in px, its viewBox, its labels' font sizes and its cọc chuẩn radii (drawn box). */
const fakeFigure = (px, width, sizes, radii = []) => {
  const texts = sizes.map((size) => ({ style: {}, getAttribute: () => String(size) }));
  const poles = radii.map((r) => { const p = { tiny: null, style: {}, getBBox: () => ({ width: 2 * r }) }; p.classList = fakeClasses(p); return p; });
  return { clientWidth: px, viewBox: { baseVal: { width } }, texts, poles, querySelectorAll: (selector) => (selector === '.mk-pole' ? poles : texts) };
};
/** How tall each label of a fake figure renders, in px: its drawn size (style, else its attribute) times the figure's scale. */
const renderedPx = (fig) => fig.texts.map((t) => Math.round(Number.parseFloat(t.style.fontSize || t.getAttribute()) * (fig.clientWidth / fig.viewBox.baseVal.width) * 10) / 10);

test(`fitLabels draws each sân hình label that would render under ${MIN_LABEL} px tall at ${MIN_LABEL} px and leaves the rest, at the figure's own width`, () => {
  const map = fakeFigure(320, 133, [1.6, 2.4, 10]);
  const phone = fakeFigure(340, 148, [1.6]);
  const lesson = fakeFigure(390, 30, [1.6]);
  fitLabels({ querySelectorAll: (selector) => (selector === 'svg.figure' ? [map, phone, lesson] : []) });
  assert.deepEqual(renderedPx(map), [MIN_LABEL, MIN_LABEL, 24.1], 'a 133 m course at 320 px: 1,6 m would be 3,8 px, 10 m is 24 px');
  assert.deepEqual(map.texts.map((t) => t.style.fontSize === ''), [false, false, true], 'a label big enough keeps its own size');
  assert.deepEqual(renderedPx(phone), [MIN_LABEL], 'a 148 m course on a 340 px map still shows its labels');
  assert.deepEqual([renderedPx(lesson), lesson.texts[0].style.fontSize], [[20.8], ''], 'a 30 m lesson frame at 390 px: 1,6 m is 20,8 px');
});

test(`fitLabels widens each cọc chuẩn drawn under ${MIN_POLE} px across to ${MIN_POLE} px with a stroke that keeps its px width, and leaves the rest as drawn`, () => {
  const map = fakeFigure(324, 148, [], [0.5]);
  const lesson = fakeFigure(324, 30, [], [0.5]);
  fitLabels({ querySelectorAll: (selector) => (selector === 'svg.figure' ? [map, lesson] : []) });
  const [dot] = map.poles;
  assert.equal(dot.tiny, true);
  assert.equal(Number(dot.style.strokeWidth.replace('px', '')).toFixed(2), (MIN_POLE - (324 / 148)).toFixed(2), 'a 148 m course at 324 px: a 1 m cone is 2,2 px, so a 3,8 px stroke');
  assert.deepEqual([lesson.poles[0].tiny, lesson.poles[0].style.strokeWidth], [false, ''], 'a 30 m frame at 324 px: a 1 m cone is 10,8 px');
});

test('xe ba bánh thi has one front and two rear tyres; đoàn xe thi draws the tractor at its pose and the trailer at its own, with a drawbar only when the coupling is ahead of the trailer body', () => {
  const pose = { x: 10, y: 5, h: 0, trailer: { x: 4, y: 5, h: Math.PI / 2 } };
  assert.equal((trikeGlyph({ length: 2.5, width: 1.4 }, pose).match(/fill="var\(--tyre\)"/g) ?? []).length, 3);
  const drawbar = trailerGlyph({ length: 4.4, width: 1.7, trailer: { length: 5, width: 2, hitch: 2.2, tow: 3.7, axle: 0 } }, pose);
  assert.match(drawbar, /<g class="car" transform="translate\(10 5\) rotate\(0\)">[\s\S]*<g class="trailer" transform="translate\(4 5\) rotate\(90\)"><path d="M2.5 0 H3.7"/);
  const semi = trailerGlyph({ length: 6, width: 2.5, trailer: { length: 10, width: 2.5, hitch: 1.8, tow: 7.4, axle: 3.4 } }, pose);
  assert.doesNotMatch(semi, /<g class="trailer"[^>]*><path/, 'a semi-trailer sits on its kingpin, no drawbar');
});
