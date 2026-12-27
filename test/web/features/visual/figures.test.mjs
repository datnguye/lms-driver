import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dataIds, readData } from '../../../helpers.mjs';
import { DRAWS, READOUTS } from '../../../../src/web/features/visual/business/readouts.js';
import { sliderOf, visualProblems } from '../../../../src/web/features/visual/business/visual.js';
import { FIGURES } from '../../../../src/web/features/visual/figures/index.js';

const skip = !dataIds.length && 'no lms-data checkout';
const visual = skip ? [] : readData('b', 'module.json').visual;
const statesOf = (lesson) => lesson.options.items.flatMap(({ id }) => {
  const slider = sliderOf(lesson, { opt: id });
  return slider ? Array.from({ length: 21 }, (_, i) => ({ v: slider.min + ((slider.max - slider.min) * i) / 20, opt: id })) : [{ v: lesson.start.v, opt: id }];
});

test('every figure has a readout and a list of what it draws, and draws all of it', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), Object.keys(READOUTS).sort());
  assert.deepEqual(Object.keys(DRAWS).sort(), Object.keys(READOUTS).sort());
  for (const [id, { options, range }] of Object.entries(DRAWS)) for (const opt of options) for (const v of range) assert.doesNotMatch(FIGURES[id]({ v, opt }) + READOUTS[id]({ v, opt }).join(), /NaN|undefined|Infinity/, `${id} ${opt} ${v}`);
});

test('the lessons of b use every figure and hold each question of chapters 3, 4 and 6 exactly once', { skip }, () => {
  const questions = readData('b', 'questions.json');
  assert.deepEqual(visualProblems(visual, questions), []);
  const chapters = visual.map((lesson) => new Set(lesson.questions.map((no) => questions.find((q) => q.id === no).chapter)));
  assert.ok(chapters.every((own) => own.size === 1), 'a lesson keeps to one chapter');
  assert.deepEqual(chapters.map((own) => [...own][0]).filter((c, i, all) => c !== all[i - 1]), [3, 4, 6], 'the lessons of a chapter stand together');
  assert.deepEqual(visual.map((lesson) => lesson.id).sort(), Object.keys(FIGURES).sort());
  assert.deepEqual(visual.flatMap((lesson) => lesson.questions).sort((a, b) => a - b), questions.filter((q) => [3, 4, 6].includes(q.chapter)).map((q) => q.id));
});

for (const lesson of visual) {
  test(`${lesson.id}: every state draws and speaks without a hole`, () => {
    for (const state of statesOf(lesson)) {
      const said = READOUTS[lesson.id](state).flat();
      assert.ok(said.length >= 2 && said.every((text) => typeof text === 'string' && text), JSON.stringify(state));
      assert.doesNotMatch(FIGURES[lesson.id](state) + said.join(), /NaN|undefined|Infinity|null/, JSON.stringify(state));
    }
  });
}
