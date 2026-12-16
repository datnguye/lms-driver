import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRepository } from '../../../../src/web/core/data/repository.js';
import { LoadError } from '../../../../src/web/core/data/load-error.js';
import { fakeFetch } from '../../../helpers.mjs';

const DATA = 'https://data.example/lms';
const table = (extra = {}) => ({ 'config.json': { data: DATA }, [`${DATA}/index.json`]: ['a', 'b', 'c'], [`${DATA}/a/module.json`]: { order: 1 }, [`${DATA}/a/questions.json`]: [], [`${DATA}/b/module.json`]: '{broken', [`${DATA}/b/questions.json`]: [], ...extra });

test('load reads config, index and every module, keeping per-module failures', async () => {
  const { base, ads, analytics, entries } = await createRepository(fakeFetch(table())).load();
  assert.equal(base, `${DATA}/`);
  assert.equal(ads, null);
  assert.equal(analytics, null);
  assert.deepEqual(entries[0], { id: 'a', module: { order: 1 }, questions: [], courses: [] });
  assert.equal(entries[1].id, 'b');
  assert.match(entries[1].error, /JSON/);
  assert.deepEqual(entries[2], { id: 'c', error: `${DATA}/c/module.json: HTTP 404` });
});

test('a module naming a bank reads that module\'s questions', async () => {
  const bank = [{ id: 1 }];
  const fetch = fakeFetch(table({ [`${DATA}/c/module.json`]: { order: 3, bank: 'a' }, [`${DATA}/a/questions.json`]: bank }));
  const read = [];
  const { entries } = await createRepository((url) => { read.push(url); return fetch(url); }).load();
  assert.deepEqual(entries[2], { id: 'c', module: { order: 3, bank: 'a' }, questions: bank, courses: [] });
  assert.equal(read.filter((url) => url === `${DATA}/a/questions.json`).length, 1, 'a shared bank is fetched once per load');
});

test('load reads the licence classes, or why they cannot be read', async () => {
  const classes = { groups: [], classes: [] };
  assert.deepEqual((await createRepository(fakeFetch(table({ [`${DATA}/classes.json`]: classes }))).load()).classes, classes);
  assert.deepEqual((await createRepository(fakeFetch(table())).load()).classes, { error: `${DATA}/classes.json: HTTP 404` });
});

test('load reads the road signs of the games, or why they cannot be read', async () => {
  const signs = [{ id: 1 }];
  assert.deepEqual((await createRepository(fakeFetch(table({ [`${DATA}/signs.json`]: signs }))).load()).signs, signs);
  assert.deepEqual((await createRepository(fakeFetch(table())).load()).signs, { error: `${DATA}/signs.json: HTTP 404` });
});

test('the news server comes from config.json, null when absent, and is read as JSON', async () => {
  assert.equal((await createRepository(fakeFetch(table())).load()).news, null);
  const repository = createRepository(fakeFetch(table({ 'config.json': { data: DATA, news: 'https://news.example/' }, 'https://news.example/': { items: [] } })));
  assert.equal((await repository.load()).news, 'https://news.example/');
  assert.deepEqual(await repository.news('https://news.example/'), { items: [] });
});

for (const [key, value] of [['site', 'example.org'], ['feedback', 'https://form.example/?m={module}'], ['donate', { qr: 'assets/donate-qr.png', link: null }]]) {
  test(`${key} comes from config.json, null when absent`, async () => {
    assert.deepEqual((await createRepository(fakeFetch(table({ 'config.json': { data: DATA, [key]: value } }))).load())[key], value);
    assert.equal((await createRepository(fakeFetch(table())).load())[key], null);
  });
}

test('ads come from config.json when set', async () => {
  const ads = { client: 'ca-pub-1', slots: { catalog: '1' } };
  assert.deepEqual((await createRepository(fakeFetch(table({ 'config.json': { data: DATA, ads } }))).load()).ads, ads);
});

test('a base that already ends with a slash is kept', async () => {
  const { base } = await createRepository(fakeFetch(table({ 'config.json': { data: `${DATA}/` } }))).load();
  assert.equal(base, `${DATA}/`);
});

test('a missing config fails the whole load with a LoadError', async () => {
  await assert.rejects(createRepository(fakeFetch({ 'config.json': 500 })).load(), LoadError);
});

test('an unexpected error is not swallowed', async () => {
  const fetch = async (url) => (url === 'config.json' ? { ok: true, json: async () => ({ data: DATA }) } : url.endsWith('index.json') ? { ok: true, json: async () => ['a'] } : { ok: true, json: async () => { throw new RangeError('boom'); } });
  await assert.rejects(createRepository(fetch).load(), RangeError);
});

test('a module with a simulator also loads every course, and a missing course refuses the module', async () => {
  const sim = { order: 1, simulator: { courses: [{ id: 'mau', file: 'course.json' }, { id: 'mien-dong', file: 'mien-dong.json' }] } };
  const { entries } = await createRepository(fakeFetch(table({ [`${DATA}/a/module.json`]: sim, [`${DATA}/a/course.json`]: { type: 2 }, [`${DATA}/a/mien-dong.json`]: { type: 3 }, [`${DATA}/b/module.json`]: sim, [`${DATA}/b/course.json`]: { type: 2 } }))).load();
  assert.deepEqual(entries[0].courses, [{ type: 2 }, { type: 3 }]);
  assert.deepEqual(entries[1], { id: 'b', error: `${DATA}/b/mien-dong.json: HTTP 404` });
});

test('a simulator without a course list, or a course without a file, loads only the courses it can, so the catalog says why', async () => {
  const { entries } = await createRepository(fakeFetch(table({ [`${DATA}/a/module.json`]: { order: 1, simulator: { course: 'course.json' } }, [`${DATA}/b/module.json`]: { order: 2, simulator: { courses: [{ id: 'x' }, { id: 'mau', file: 'course.json' }] } }, [`${DATA}/b/course.json`]: { type: 2 } }))).load();
  assert.deepEqual(entries[0].courses, []);
  assert.deepEqual(entries[1].courses, [{ type: 2 }]);
});

test('imageUrl, signUrl, voiceUrl and isReadError', () => {
  const repository = createRepository(fakeFetch({}));
  assert.equal(repository.imageUrl(`${DATA}/`, 'b', 'a b.webp'), `${DATA}/b/images/a%20b.webp`);
  assert.equal(repository.signUrl(`${DATA}/`, '1.webp'), `${DATA}/signs/1.webp`);
  assert.equal(repository.voiceUrl(`${DATA}/`, 'b', 'next-2'), `${DATA}/b/voice/next-2.mp3`);
  assert.ok(repository.isReadError(new LoadError('x')) && repository.isReadError(new TypeError('x')) && !repository.isReadError(new RangeError('x')));
});

test('load passes the analytics measurement id through', async () => {
  const { analytics } = await createRepository(fakeFetch(table({ 'config.json': { data: DATA, analytics: 'G-ABC123' } }))).load();
  assert.equal(analytics, 'G-ABC123');
});
