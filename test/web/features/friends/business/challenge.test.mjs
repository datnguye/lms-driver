import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NICK_MAX, SCORE_MAX, cleanNick, dailyQuery, duelQuery, packIds, raceQuery, readDailyRival, readDuel, readRace, readRival, unpackIds, versus, withNick } from '../../../../../src/web/features/friends/business/challenge.js';
import { drawExam } from '../../../../../src/web/core/business/exam.js';
import { GATES } from '../../../../../src/web/features/game/business/game.js';
import { realSimModule, seeded, signFixture } from '../../../../helpers.mjs';

const OLD = { id: 'old', minutes: 20, passMark: 3, criticalFails: true, draw: [{ from: 'critical', count: 1 }, { chapter: 1, count: 2 }, { chapter: 2, count: 1 }] };
const NEXT = { id: 'next', minutes: 33, passMark: 3, criticalFails: false, draw: [{ chapter: 1, count: 2 }, { chapter: 2, count: 1 }] };
const BLANK = { id: 'blank', minutes: 33, passMark: 45, criticalFails: false, draw: null };
const ROAD = { id: 'road', minutes: 20, passMark: 3, road: { start: 120 } };
const q = (id, chapter, critical = false) => ({ id, chapter, critical, options: ['a', 'b'], answer: 1 });
const MODULE = {
  id: 'fx',
  rules: [OLD, NEXT, BLANK, ROAD],
  chapters: [{ id: 1, short: 'Quy tắc giao thông' }, { id: 2, short: 'Biển báo' }],
  questions: [q(1, 1, true), q(2, 1), q(3, 1), q(4, 1), q(5, 2), q(6, 2, true), q(600, 2)],
  signs: [2, 5, 141].map((id) => signFixture(id)),
};
/** A valid Thi cùng đề under OLD: critical 1, two of chapter 1, one of chapter 2. */
const DUEL = { rule: 'old', ids: [3, 1, 600, 2], score: 3, seconds: 754 };
const edit = (query, changes) => {
  const params = new URLSearchParams(query);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) params.delete(key);
    else params.set(key, value);
  }
  return params.toString();
};

for (const [name, raw, clean] of [
  ['a plain name stays', 'Lan', 'Lan'],
  ['spaces trimmed and collapsed', '  Minh   Anh \n', 'Minh Anh'],
  ['control and invisible characters dropped', 'Ha\u0000i​‮', 'Hai'],
  ['cut at 20 characters', 'Nguyễn Thị Minh Khai Tân Bình', 'Nguyễn Thị Minh Khai'],
  ['no trailing space after the cut', 'Nguyễn Thị Minh Kha i', 'Nguyễn Thị Minh Kha'],
  ['markup is kept as text, to be escaped where shown', '<b>x</b>', '<b>x</b>'],
  ['not text: none', 42, ''],
  ['nothing: none', undefined, ''],
]) {
  test(`cleanNick: ${name}`, () => {
    assert.equal(cleanNick(raw), clean);
    assert.ok([...cleanNick(raw)].length <= NICK_MAX);
  });
}

test('packIds and unpackIds: two base-36 characters a question, in order', () => {
  assert.equal(packIds([1, 35, 36, 600, 1295]), '010z10gozz');
  assert.deepEqual(unpackIds('010z10gozz'), [1, 35, 36, 600, 1295]);
  for (const bad of ['', '1', '01A0', '01-0', null, 7]) assert.equal(unpackIds(bad), null, String(bad));
});

test('duelQuery → readDuel: the same exam, its critical question, the sender score and name', () => {
  const query = duelQuery(DUEL, '  Lan ');
  assert.equal(query, `rule=old&q=${packIds(DUEL.ids)}&s=3&t=754&n=Lan`);
  assert.deepEqual(readDuel(MODULE, query), { rule: 'old', ids: [3, 1, 600, 2], criticalIds: [1], rival: { score: 3, seconds: 754, nick: 'Lan' } });
  assert.deepEqual(readDuel(MODULE, duelQuery(DUEL, '')).rival.nick, '', 'no name, none in the link');
  assert.ok(!duelQuery(DUEL, '').includes('n='));
});

test('withNick: the typed name joins the query, replacing any, and none leaves it out', () => {
  assert.equal(withNick('rule=old&s=3', ' Lan '), 'rule=old&s=3&n=Lan');
  assert.equal(withNick('rule=old&s=3&n=Lan', 'Minh Anh'), 'rule=old&s=3&n=Minh+Anh');
  assert.equal(withNick('rule=old&n=Lan', ''), 'rule=old');
  assert.equal(readDuel(MODULE, withNick(duelQuery(DUEL, ''), 'Hà & <b>')).rival.nick, 'Hà & <b>');
});

test('readDuel: a rule set without criticalFails has no critical question of the exam, even with a critical question in it', () => {
  assert.deepEqual(readDuel(MODULE, duelQuery({ rule: 'next', ids: [1, 2, 6], score: 0, seconds: 0 }, '')).criticalIds, []);
});

for (const [name, changes] of [
  ['no query', null],
  ['an unknown rule set', { rule: 'nope' }],
  ['a rule set without a draw', { rule: 'blank' }],
  ['no questions', { q: null }],
  ['odd characters', { q: '03<script>' }],
  ['a question not in the bank', { q: packIds([3, 1, 599, 2]) }],
  ['a question twice', { q: packIds([3, 3, 600, 2]) }],
  ['too few questions', { q: packIds([3, 1, 600]) }],
  ['too many questions', { q: packIds([3, 1, 600, 2, 4]) }],
  ['the right count in the wrong chapters', { q: packIds([3, 1, 600, 5]) }],
  ['no critical question under a rule that has one', { q: packIds([3, 4, 600, 2]) }],
  ['a score over the question count', { s: '5' }],
  ['a negative score', { s: '-1' }],
  ['a score that is not a number', { s: '3e1' }],
  ['no score', { s: null }],
  ['more time than the rule set gives', { t: String(20 * 60 + 1) }],
  ['no time', { t: null }],
]) {
  test(`readDuel: ${name} is not a link`, () => {
    assert.equal(readDuel(MODULE, changes ? edit(duelQuery(DUEL, 'Lan'), changes) : undefined), null);
  });
}

test('readDuel: an exam drawn from the real bank round-trips under every rule set with a draw', { skip: !realSimModule() && 'no lms-data' }, () => {
  const module = realSimModule();
  for (const rule of module.rules.filter((r) => r.draw)) {
    const exam = drawExam(rule, module.questions, { questions: [], seen: new Map() }, seeded(5));
    const read = readDuel(module, duelQuery({ rule: rule.id, ids: exam.ids, score: rule.passMark, seconds: 60 }, 'Lan'));
    assert.deepEqual([read.ids, read.criticalIds], [exam.ids, exam.criticalIds], rule.id);
  }
});

for (const [name, rival, clean] of [
  ['a kept rival is cleaned like a link', { score: 3, seconds: 754, nick: ' Lan\u0000 ' }, { score: 3, seconds: 754, nick: 'Lan' }],
  ['no rival', undefined, null],
  ['a score over the total', { score: 5, seconds: 1, nick: '' }, null],
  ['a time over the rule set', { score: 1, seconds: 1201, nick: '' }, null],
  ['a fraction', { score: 1.5, seconds: 1, nick: '' }, null],
]) {
  test(`readRival: ${name}`, () => assert.deepEqual(readRival(rival, OLD, 4), clean));
}

const RACE = { map: 'pho-co', rule: 'road', ids: [2, 5, 141], seed: 2 ** 32 - 1, score: 1250, exam: 95 };

test('raceQuery → readRace: the map, rule set, signs, seed and the sender score', () => {
  const query = raceQuery(RACE, 'Minh');
  assert.equal(new URLSearchParams(query).get('seed'), '1z141z3');
  assert.deepEqual(readRace(MODULE, query), { map: 'pho-co', rule: 'road', ids: [2, 5, 141], seed: 2 ** 32 - 1, rival: { score: 1250, exam: 95, nick: 'Minh' } });
  assert.equal(readRace(MODULE, raceQuery({ ...RACE, rule: 'old', exam: 100 }, '')).rival.exam, 100, 'the game road has 100 points');
});

for (const [name, changes] of [
  ['no query', null],
  ['an unknown map', { map: 'mars' }],
  ['a map the module lacks', { map: 'dai-lo' }],
  ['an unknown rule set', { rule: 'x' }],
  ['a sign not in the bank', { b: packIds([2, 8]) }],
  ['a sign twice', { b: packIds([2, 2]) }],
  ['a link from before Bộ câu biển báo (question ids in `q`)', { b: null, q: packIds([2, 5]) }],
  ['no signs', { b: null }],
  ['no seed', { seed: null }],
  ['a seed of 2³²', { seed: (2 ** 32).toString(36) }],
  ['a seed with odd characters', { seed: '-1' }],
  ['a score over the cap', { s: String(SCORE_MAX + 1) }],
  ['an Điểm thi over the road start', { e: '121' }],
  ['no Điểm thi', { e: null }],
]) {
  test(`readRace: ${name} is not a link`, () => {
    assert.equal(readRace(MODULE, changes ? edit(raceQuery(RACE, 'Minh'), changes) : ''), null);
  });
}

test('readRace: more signs than a run has is not a link', () => {
  const ids = Array.from({ length: GATES + 1 }, (_, i) => i + 1);
  const module = { ...MODULE, signs: ids.map((id) => signFixture(id)) };
  assert.equal(readRace(module, raceQuery({ ...RACE, ids }, '')), null);
  assert.deepEqual(readRace(module, raceQuery({ ...RACE, ids: ids.slice(1) }, '')).ids, ids.slice(1));
});

test('dailyQuery → readDailyRival: the day, points, right answers and name', () => {
  const query = dailyQuery({ date: '2026-12-06', score: 2400, right: 17 }, 'Hà');
  assert.deepEqual(readDailyRival(query), { date: '2026-12-06', score: 2400, right: 17, nick: 'Hà' });
  assert.equal(readDailyRival(''), undefined, 'no link at all');
  assert.equal(readDailyRival(undefined), undefined);
});

for (const [name, changes] of [
  ['a date that is not one', { d: '6/12/2026' }],
  ['a day not on the calendar', { d: '2026-02-30' }],
  ['a month not on the calendar', { d: '2026-13-01' }],
  ['no date', { d: null }],
  ['more than 20 right', { w: '21' }],
  ['no points', { s: null }],
  ['points over the cap', { s: String(SCORE_MAX + 1) }],
]) {
  test(`readDailyRival: ${name} is not a link`, () => {
    assert.equal(readDailyRival(edit(dailyQuery({ date: '2026-12-06', score: 2400, right: 17 }, ''), changes)), null);
  });
}

for (const [name, mine, theirs, outcome] of [
  ['more right answers win', [27, -754], [25, -600], { lead: 'me', key: 0, gap: 2 }],
  ['fewer lose', [24, -300], [25, -600], { lead: 'them', key: 0, gap: 1 }],
  ['the same score: the faster wins', [25, -500], [25, -600], { lead: 'me', key: 1, gap: 100 }],
  ['the same score: the slower loses', [25, -700], [25, -600], { lead: 'them', key: 1, gap: 100 }],
  ['everything the same: a tie', [25, -600], [25, -600], { lead: 'tie', key: -1, gap: 0 }],
]) {
  test(`versus: ${name}`, () => assert.deepEqual(versus(mine, theirs), outcome));
}
