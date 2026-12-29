import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dataIds, readData } from '../../../helpers.mjs';
import { ownQuestions } from '../../../../src/web/core/business/catalog.js';
import { DRAWS, READOUTS } from '../../../../src/web/features/visual/business/readouts.js';
import { sliderOf, visualProblems } from '../../../../src/web/features/visual/business/visual.js';
import { RIDES } from '../../../../src/web/features/visual/figures/draw.js';
import { paintIds } from '../../../../src/web/features/visual/figures/paint.js';
import { FIGURES } from '../../../../src/web/features/visual/figures/index.js';

const skip = !dataIds.length && 'no lms-data checkout';
/** The modules that bring their own lessons, and the chapters those must cover. */
const OWN = skip ? [] : [['b', 'b', [3, 4, 6]], ['a1', 'a1', [3, 5]], ['b1', 'b', [3, 4, 6]]].map(([id, bank, chapters]) => {
  const module = readData(id, 'module.json');
  return { id, chapters, visual: module.visual, questions: ownQuestions(module, readData(bank, 'questions.json')) };
});
const statesOf = (lesson) => lesson.options.items.flatMap(({ id }) => {
  const slider = sliderOf(lesson, { opt: id });
  return slider ? Array.from({ length: 21 }, (_, i) => ({ v: slider.min + ((slider.max - slider.min) * i) / 20, opt: id })) : [{ v: lesson.start.v, opt: id }];
});

test('every figure has a readout and a list of what it draws, and draws all of it', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), Object.keys(READOUTS).sort());
  assert.deepEqual(Object.keys(DRAWS).sort(), Object.keys(READOUTS).sort());
  for (const [id, { options, range }] of Object.entries(DRAWS)) for (const opt of options) for (const v of range) assert.doesNotMatch(FIGURES[id]({ v, opt }) + READOUTS[id]({ v, opt }).join(), /NaN|undefined|Infinity/, `${id} ${opt} ${v}`);
});

test('the lessons of b use every figure', { skip }, () => {
  assert.deepEqual(OWN[0].visual.map((lesson) => lesson.id).sort(), Object.keys(FIGURES).sort());
});

test('a curve, a night road and a road situation draw the vehicle the lesson rides', () => {
  for (const [id, state] of [['curve', { v: 35, opt: 'dry' }], ['sight', { v: 40, opt: 'far' }], ['pass', { v: 0, opt: 'line' }]]) {
    for (const ride of [undefined, 'moto', 'trike']) assert.ok(FIGURES[id]({ ...state, ride }).includes(RIDES[ride ?? 'car']), `${id} ${ride}`);
  }
});

test('the page lays exactly the paints the stylesheet asks for', () => {
  const read = (file) => fs.readFileSync(new URL(`../../../../src/web/features/visual/${file}`, import.meta.url), 'utf8');
  const laid = paintIds();
  const asked = [...new Set([...read('style.css').matchAll(/url\(#p-([\w-]+)\)/g)].map(([, id]) => id))];
  assert.deepEqual(asked.sort(), laid.sort());
});

for (const { id, chapters, visual, questions } of OWN) {
  test(`${id}: the lessons hold each question of chapters ${chapters.join(', ')} exactly once, chapter by chapter, and name only its own questions`, () => {
    assert.deepEqual(visualProblems(visual, questions), []);
    const own = visual.map((lesson) => new Set(lesson.questions.map((no) => questions.find((q) => q.id === no).chapter)));
    assert.ok(own.every((set) => set.size === 1), 'a lesson keeps to one chapter');
    assert.deepEqual(own.map((set) => [...set][0]).filter((c, i, all) => c !== all[i - 1]), chapters, 'the lessons of a chapter stand together');
    assert.deepEqual(visual.flatMap((lesson) => lesson.questions).sort((a, b) => a - b), questions.filter((q) => chapters.includes(q.chapter)).map((q) => q.id));
    const named = [...JSON.stringify(visual).matchAll(/câu (\d+(?:(?:, | đến )\d+)*)/gi)].flatMap(([, list]) => list.match(/\d+/g).map(Number));
    assert.deepEqual(named.filter((no) => !questions.some((q) => q.id === no)), []);
  });

  for (const lesson of visual) {
    test(`${id} ${lesson.id}: every state draws and speaks without a hole`, () => {
      for (const state of statesOf(lesson)) {
        const said = READOUTS[lesson.id](state).flat();
        assert.ok(said.length >= 2 && said.every((text) => typeof text === 'string' && text), JSON.stringify(state));
        assert.doesNotMatch(FIGURES[lesson.id]({ ...state, ride: lesson.ride }) + said.join(), /NaN|undefined|Infinity|null/, JSON.stringify(state));
      }
    });
  }
}
