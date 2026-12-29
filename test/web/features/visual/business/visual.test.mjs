import { test } from 'node:test';
import assert from 'node:assert/strict';
import { visualFixture } from '../../../../helpers.mjs';
import { glideStep, playStep, sliderOf, sliderSay, sliderText, visualLessons, visualProblems } from '../../../../../src/web/features/visual/business/visual.js';

const QUESTIONS = [{ id: 1, chapter: 3 }, { id: 2, chapter: 3 }, { id: 3, chapter: 4 }];
const LESSON = visualFixture([1, 2]);
const POWER = { ...LESSON, id: 'power', start: { opt: 'off' }, options: { label: 'Máy', items: [{ id: 'off', label: 'Tắt' }, { id: 'run', label: 'Chạy' }] }, guess: { ...LESSON.guess, at: { opt: 'run' } }, slider: null, steps: [{ title: 'Bước', text: 'Làm.', at: {} }], questions: [3] };

test('the slider speaks in its own unit', () => {
  for (const [unit, v, text] of [['deg', 90, '90°'], ['percent', 5, '5%'], ['percent', 9.72, '10%'], ['deg', 345.81, '346°'], ['kmh', 40, '40 km/h'], ['kmh', 40.4, '40 km/h'], ['steer', 0.3, 'thẳng'], ['steer', 90, '90° sang phải'], ['steer', -90, '90° sang trái'], ['steer', 0, 'thẳng']]) assert.equal(sliderText({ unit }, v), text);
  assert.equal(sliderSay(LESSON, { v: 50, opt: 'wiped' }), '50%, Mức dầu: ✓ Đúng mức');
});

test('there is no slider when the lesson has none or the option stands still', () => {
  const still = { ...LESSON, options: { label: 'x', items: [{ id: 'a', still: true }, { id: 'b' }] } };
  assert.deepEqual([sliderOf(LESSON, LESSON.start), sliderOf(still, { opt: 'b' })], [LESSON.slider, LESSON.slider]);
  assert.deepEqual([sliderOf(still, { opt: 'a' }), sliderOf(POWER, { opt: 'off' })], [null, null]);
});

test('lessons get their number, chapter and the questions still to learn, the one answered longest ago first', () => {
  const lessons = visualLessons({ questions: QUESTIONS, visual: [LESSON, POWER] }, { learned: new Set([3]), lastAt: new Map([[1, 9]]) });
  assert.deepEqual(lessons.map(({ no, chapter, left }) => [no, chapter, left]), [[1, 3, [2, 1]], [2, 4, []]]);
});

test('playing goes on by a small step, round again in a loop, and ends after a single run', () => {
  assert.ok(playStep(LESSON, 'once', 10, 50) > 10);
  assert.equal(playStep(LESSON, 'once', 10, 0), 10);
  assert.equal(playStep(LESSON, 'once', 99.9, 50), null);
  assert.ok(playStep(LESSON, 'loop', 99.9, 50) < 1);
});

test('the drawing travels from one state to another without turning back, slowly at both ends, longer the further it goes', () => {
  for (const [from, to] of [[0, 100], [80, 20]]) {
    const way = Array.from({ length: 13 }, (_, i) => glideStep(LESSON, from, to, i * 100)).filter((v) => v !== null);
    assert.equal(way[0], from);
    assert.ok(way.every((v, i) => !i || (v - way[i - 1]) * (to - from) > 0));
    assert.ok(Math.abs(way[1] - way[0]) < Math.abs(way[4] - way[3]));
  }
  assert.equal(glideStep(LESSON, 0, 100, 1250), null);
  assert.equal(glideStep(LESSON, 0, 10, 600), null);
  assert.notEqual(glideStep(LESSON, 0, 100, 600), null);
});

test('good lessons, and a module without any, have no problems', () => {
  assert.deepEqual(visualProblems([LESSON, POWER], QUESTIONS), []);
  assert.deepEqual(visualProblems(undefined, QUESTIONS), []);
});

const guess = (patch) => ({ guess: { ...LESSON.guess, ...patch } });
const slider = (patch) => ({ slider: { ...LESSON.slider, ...patch } });
const BROKEN = [
  ['an unknown figure', { id: 'constructor' }, 'không có hình'], ['a missing text', { goal: '' }, 'thiếu chữ'], ['a vehicle nobody rides', { ride: 'tank' }, 'xe của bạn'],
  ['a slider without words', slider({ label: '' }), 'thanh kéo'], ['a slider without numbers', slider({ step: '5' }), 'thanh kéo'], ['a slider upside down', slider({ min: 100 }), 'thanh kéo'], ['a slider that stands', slider({ step: 0 }), 'thanh kéo'], ['an unknown unit', slider({ unit: 'toString' }), 'thanh kéo'], ['a slider past what the figure draws', slider({ max: 120 }), 'thanh kéo'], ['a slider before it', slider({ min: -5 }), 'thanh kéo'], ['an undefined slider', { slider: undefined }, 'thanh kéo'],
  ['options without words', { options: { ...LESSON.options, label: '' } }, 'lựa chọn'], ['a single option', { options: { label: 'x', items: LESSON.options.items.slice(1) } }, 'lựa chọn'], ['an option without a label', { options: { label: 'x', items: [{ id: 'first' }, { id: 'wiped', label: 'b' }] } }, 'lựa chọn'], ['an option the figure cannot draw', { options: { label: 'x', items: [...LESSON.options.items, { id: 'tomorrow', label: 'c' }] } }, 'lựa chọn'], ['no options', { options: undefined }, 'lựa chọn'],
  ['no start', { start: null }, 'trạng thái đầu'], ['a start that is no state', { start: 5 }, 'trạng thái đầu'], ['a start without an option', { start: { v: 0 } }, 'trạng thái đầu'], ['a start without a value', { start: { opt: 'first' } }, 'trạng thái đầu'], ['a start off the slider', { start: { v: 101, opt: 'first' } }, 'trạng thái đầu'], ['a start in words', { start: { v: '50', opt: 'first' } }, 'trạng thái đầu'], ['a value without a slider', { slider: null }, 'trạng thái đầu'], ['a start before the slider', { start: { v: -1, opt: 'first' } }, 'trạng thái đầu'],
  ['no guess', { guess: undefined }, 'câu đoán'], ['a guess without why', guess({ why: '' }), 'câu đoán'], ['a guess with one option', guess({ options: ['Có'] }), 'câu đoán'], ['a guess with four options', guess({ options: ['1', '2', '3', '4'] }), 'câu đoán'], ['a half answer', guess({ answer: 1.5 }), 'câu đoán'], ['answer 0', guess({ answer: 0 }), 'câu đoán'], ['an answer past the options', guess({ answer: 3 }), 'câu đoán'], ['a guess at an unknown option', guess({ at: { opt: 'x' } }), 'câu đoán'],
  ['no steps', { steps: [] }, 'các bước'], ['a step without text', { steps: [{ title: 'a', at: {} }] }, 'các bước'], ['a step without a state', { steps: [{ title: 'a', text: 'b' }] }, 'các bước'], ['an empty step', { steps: [null] }, 'các bước'],
  ['no questions', { questions: [] }, 'câu hỏi'], ['a question outside the bank', { questions: [99] }, 'câu hỏi'],
];
for (const [name, patch, want] of BROKEN) {
  test(`visualProblems refuses ${name}`, () => {
    const [problem, ...rest] = visualProblems([{ ...LESSON, ...patch }], QUESTIONS);
    assert.match(problem, new RegExp(`^visual bài 1: .*${want}`));
    assert.deepEqual(rest, []);
  });
}

test('visualProblems refuses what is no list, an empty lesson, a figure used twice and a question in two lessons', () => {
  for (const visual of [{}, []]) assert.deepEqual(visualProblems(visual, QUESTIONS), ['visual: phải là danh sách bài']);
  assert.match(visualProblems([null], QUESTIONS)[0], /không có hình/);
  assert.match(visualProblems([LESSON, { ...LESSON, questions: [3] }], QUESTIONS)[0], /^visual bài 2: hình đã dùng/);
  assert.match(visualProblems([LESSON, { ...POWER, questions: [2] }], QUESTIONS)[0], /^visual bài 2: câu hỏi/);
});
