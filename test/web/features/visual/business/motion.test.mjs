import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CENTRE, LENGTHS, frame, poseOn, turnAt, turnsOf, wayOf } from '../../../../../src/web/features/visual/business/motion.js';
import { SCENES } from '../../../../../src/web/features/visual/business/scenes.js';

const cross = (...movers) => ({ road: 'cross', movers });
const goes = (from, to, more = {}) => ({ kind: 'car', name: `${from}${to}`, from, to, why: 'vì', ...more });
const facing = (h) => ((Math.round(h) % 360) + 360) % 360;
const last = (way) => way.at(-1);

for (const [from, to, heading, side] of [['S', 'N', 270, 'x'], ['S', 'E', 0, 'y'], ['S', 'W', 180, 'y'], ['S', 'S', 90, 'x'], ['W', 'E', 0, 'y'], ['E', 'S', 90, 'x']]) {
  for (const road of ['cross', 'ring']) {
    test(`${road}: a car from ${from} to ${to} leaves facing ${heading} on the right-hand side`, () => {
      const { x, y, h } = poseOn(wayOf({ road }, goes(from, to)), 1);
      assert.equal(facing(h), heading);
      const off = side === 'x' ? x - CENTRE[0] : y - CENTRE[1];
      assert.ok(heading === 270 || heading === 0 ? off > 0 : off < 0, `${off}`);
    });
  }
}

test('a way is a chain of short pieces, and a part of it is a place on the chain', () => {
  const way = wayOf(cross(), goes('S', 'N'));
  assert.ok(way.every((piece, i) => piece.long <= 12.01 && (!i || piece.from === way[i - 1].to)));
  assert.deepEqual([poseOn(way, 0).x, poseOn(way, 0).y], way[0].from);
  assert.deepEqual([poseOn(way, 1).x, poseOn(way, 1).y].map(Math.round), last(way).to.map(Math.round));
  const pushed = poseOn(way, 1 + 1e-9);
  assert.deepEqual([pushed.x, pushed.y], last(way).to);
});

test('a way driven backwards keeps the nose where it was', () => {
  const [first] = wayOf({ road: 'straight' }, { reverse: [[100, 10], [50, 10]] });
  assert.equal(facing(first.h), 0);
  assert.ok(first.to[0] < first.from[0]);
});

test('turns: those who go together share one, who must stop has none, and the slider walks through them', () => {
  const scene = cross(goes('S', 'N'), goes('N', 'S', { with: true }), goes('E', 'W', { stay: true }), goes('W', 'E', { in: 0.2 }));
  assert.deepEqual(turnsOf(scene).map((t) => t.names), [['SN', 'NS'], ['WE']]);
  assert.deepEqual([0, 10, 60, 100].map((v) => turnAt(scene, v)), [-1, 0, 1, 1]);
  assert.deepEqual(frame(scene, 50).map((m) => [m.f, Boolean(m.waits)]), [[1, false], [1, false], [0, true], [0.2, true]]);
  assert.deepEqual([turnsOf({}), frame({}, 10)], [[], []]);
});

test('a mover with its own timetable stands before, moves between and stands after', () => {
  const at = (v) => frame({ road: 'straight', movers: [{ kind: 'car', name: 'A', path: [[50, 50], [150, 50]], go: [[10, 0], [20, 1]] }] }, v)[0];
  assert.deepEqual([0, 15, 90].map((v) => [at(v).f, at(v).waits]), [[0, true], [0.5, false], [1, false]]);
});

test('brake lamps follow whoever stands, wherever on the way; a run that ends moving is not braking', () => {
  const held = (id, opt, v) => frame(SCENES[id][opt], v).find((m) => m.kind === 'you').held;
  for (const [id, opt, v, want] of [['rail', 'clear', 20, false], ['rail', 'clear', 50, true], ['rail', 'clear', 80, false], ['rail', 'train', 70, true], ['rail', 'gate', 80, true], ['highway', 'in', 0, false], ['turn', 'right', 100, false], ['turn', 'back', 10, true]]) assert.equal(held(id, opt, v), want, `${id}/${opt} ${v}`);
});

test('a vehicle turning through a crossing signals its side until it has turned; one reversing is told apart', () => {
  const signals = (from, to, rest) => frame(cross(goes(from, to, rest)), rest?.v ?? 20)[0].signal;
  assert.deepEqual([signals('S', 'W'), signals('S', 'E'), signals('S', 'S'), signals('S', 'N'), signals('S', 'W', { v: 90 }), signals('S', 'W', { kind: 'bike' })], ['left', 'right', 'left', undefined, undefined, undefined]);
  assert.deepEqual([20, 60].map((v) => frame(SCENES.care.back, v)[0].backwards), [true, false]);
  assert.equal(frame(SCENES.turn.back, 100)[0].backwards, true);
});

const BODY = 14;
/** The corners of a vehicle, a little inside its paint. */
function corners({ kind, pose: { x, y, h } }) {
  const [cos, sin] = [Math.cos((h * Math.PI) / 180), Math.sin((h * Math.PI) / 180)];
  const [long, wide] = [LENGTHS[kind] / 2 - 2, Math.min(BODY, LENGTHS[kind]) / 2];
  return [[long, wide], [long, -wide], [-long, -wide], [-long, wide]].map(([a, b]) => [x + a * cos - b * sin, y + a * sin + b * cos]);
}
/** Two boxes touch unless a side of one has the whole other box beyond it. */
function touch(a, b) {
  const apart = (one, two) => one.some(([x, y], i) => { const [nx, ny] = [one[(i + 1) % 4][1] - y, x - one[(i + 1) % 4][0]]; const at = (list) => list.map(([px, py]) => px * nx + py * ny); return Math.min(...at(two)) > Math.max(...at(one)) || Math.max(...at(two)) < Math.min(...at(one)); });
  return !apart(a, b) && !apart(b, a);
}

test('in every scene nobody runs into another vehicle', () => {
  const near = [];
  for (const [id, scenes] of Object.entries(SCENES)) {
    for (const [opt, scene] of Object.entries(scenes)) {
      for (let v = 0; v <= 100; v += 1) {
        const all = frame(scene, v).filter(({ pose: { x, y } }) => x > 0 && x < 400 && y > 0 && y < 270);
        all.forEach((a, i) => all.slice(i + 1).forEach((b) => { if (touch(corners(a), corners(b))) near.push(`${id}/${opt} ${v}: ${a.name}, ${b.name}`); }));
      }
    }
  }
  assert.deepEqual(near, []);
});
