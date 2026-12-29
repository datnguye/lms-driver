import { AxeBuilder } from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { launchQuiet } from './quiet.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = String(Number(process.env.E2E_PORT ?? 4399) + 9);
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const read = (file) => JSON.parse(fs.readFileSync(path.join(DATA, 'b', file), 'utf8'));
const LESSONS = read('module.json').visual;
const ANSWERS = new Map(read('questions.json').map((q) => [q.id, q.answer]));
const numberOf = (id) => LESSONS.findIndex((lesson) => lesson.id === id) + 1;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const PHONE = [390, 844];
const DESKTOP = [1440, 900];
let server;
let browser;

before(async () => {
  server = spawn(process.execPath, [path.join(ROOT, 'docs/mockup/tools/serve.mjs'), '--port', PORT, '--data', DATA], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve) => server.stdout.once('data', resolve));
  browser = await launchQuiet();
});

after(async () => {
  await browser.close();
  server.kill();
});

/** A fresh browser at `hash`, with its page errors collected. */
async function open(hash, [width, height], { noCanvas = false, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  if (noCanvas) await context.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  await page.goto(`${URL}${hash}`);
  await page.waitForSelector('main:not(:has(.loading)) :is(h1, .empty)');
  return page;
}
const lessonHash = (id) => `#/m/b/visual/${numberOf(id)}`;
const figure = (page) => page.getAttribute('#visual-fig svg', 'aria-label');
const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.className);

test('from Lý thuyết a learner opens a lesson, guesses, steps through it, drags the slider and answers its questions to the end', async () => {
  const page = await open('#/m/b/theory', PHONE);
  await page.click('main a[href="#/m/b/visual"]');
  await page.waitForSelector('.visual-list');
  assert.match(await page.textContent('.crumbs'), /Lý thuyết › Học bằng hình$/);
  await page.click(`a[href="${lessonHash('rail')}"]`);
  await page.waitForSelector('#visual-v');
  const before = await figure(page);
  await page.click('[data-visual-guess="1"]');
  assert.match(await page.textContent('#visual-why'), /Chưa đúng/);
  assert.equal(await focused(page), 'visual-why');
  assert.notEqual(await figure(page), before);
  await page.click('#visual-next');
  assert.equal(await focused(page), 'h-step');
  assert.match(await page.textContent('[aria-labelledby="h-step"]'), /Bước 2\/4/);
  await page.fill('#visual-v', '10');
  assert.equal(await page.textContent('#visual-out'), '10%');
  const { questions } = LESSONS[numberOf('rail') - 1];
  for (let i = 0; i < questions.length; i += 1) {
    const id = Number(await page.getAttribute('[data-learn]', 'data-learn'));
    await page.click(`[data-learn="${id}"][data-n="${ANSWERS.get(id)}"]`);
    assert.match(await page.textContent('.visual-q .reh-verdict'), /✓ Đúng/);
    await page.click('#learn-next');
  }
  assert.match(await page.textContent('.visual-done'), /Xong bài 9/);
  assert.equal(await focused(page), 'h-done');
  await page.reload();
  await page.waitForSelector('.visual-done');
  await page.click('.crumbs a[href="#/m/b/visual"]');
  assert.match(await page.textContent(`a[href="${lessonHash('rail')}"]`), /✓ Xong/);
  assert.deepEqual(page.errors, []);
});

test('a wrong answer explains itself and the question comes back at the end of the lesson; keys 1 to 4 answer', async () => {
  const page = await open(lessonHash('ring'), DESKTOP);
  const id = Number(await page.getAttribute('[data-learn]', 'data-learn'));
  await page.keyboard.press('1');
  assert.ok(await page.isVisible('#visual-why'), 'the key takes the guess first');
  assert.equal(await page.locator('.visual-q .reh-verdict').count(), 0);
  await page.keyboard.press(String(3 - ANSWERS.get(id)));
  assert.match(await page.textContent('.visual-q .reh-verdict'), /Sai, đáp án đúng là \d · câu này quay lại ở cuối bài/);
  await page.click('#learn-next');
  assert.notEqual(Number(await page.getAttribute('[data-learn]', 'data-learn')), id);
  assert.deepEqual(page.errors, []);
});

test('Cho chạy moves the figure to the end by itself, and leaving the lesson stops it', async () => {
  const page = await open(lessonHash('equal'), DESKTOP);
  await page.click('#visual-play');
  assert.match(await page.textContent('#visual-play'), /Dừng/);
  await page.waitForFunction(() => /Cho chạy/.test(document.getElementById('visual-play').textContent), null, { timeout: 15000 });
  assert.equal(await page.inputValue('#visual-v'), '100');
  await page.click('#visual-play');
  await page.click('.crumbs a[href="#/m/b/visual"]');
  await page.waitForSelector('.visual-list');
  await page.waitForTimeout(300);
  assert.deepEqual(page.errors, []);
});

test('a browser that cannot draw the textures shows the lessons in plain colours', async () => {
  const page = await open(lessonHash('turn'), DESKTOP, { noCanvas: true });
  assert.equal(await page.locator('#visual-paints pattern').count(), 0);
  assert.match(await page.evaluate(() => getComputedStyle(document.querySelector('#visual-fig .r-road')).fill), /^url\(.*\) rgb/);
  assert.deepEqual(page.errors, []);
});

test('a step travels to its state while the words tell it at once; what moves by itself rests within five seconds; reduced motion jumps', async () => {
  const drawn = (page) => page.evaluate(() => document.getElementById('visual-fig').innerHTML);
  const page = await open(lessonHash('engine'), DESKTOP);
  await page.click('#visual-next');
  const [said, going] = [await figure(page), await drawn(page)];
  await page.waitForTimeout(1500);
  assert.equal(await figure(page), said);
  assert.notEqual(await drawn(page), going);
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  assert.ok(await running() > 0);
  await page.waitForTimeout(3500);
  assert.equal(await running(), 0);
  const still = await open(lessonHash('engine'), DESKTOP, { reducedMotion: 'reduce' });
  await still.click('#visual-next');
  const there = await drawn(still);
  await still.waitForTimeout(300);
  assert.equal(await drawn(still), there);
  assert.equal(await still.evaluate(() => document.getAnimations().length), 0);
  assert.deepEqual([...page.errors, ...still.errors], []);
});

test('on a phone the figure stays in sight, a third of the screen at most, and never covers what has the focus', async () => {
  const page = await open(lessonHash('main'), PHONE);
  const measure = () => page.evaluate(() => ({ fig: document.getElementById('visual-fig').getBoundingClientRect(), at: document.activeElement.getBoundingClientRect() }));
  await page.focus('#visual-next');
  await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, document.querySelector('[data-visual-guess="2"]').offsetTop); });
  await page.focus('[data-visual-guess="1"]');
  const { fig, at } = await measure();
  assert.ok(fig.height <= PHONE[1] * 0.36 && fig.top >= 0, `figure ${fig.top}, ${fig.height}px`);
  assert.ok(at.top >= fig.bottom, `focus at ${at.top}, figure ends at ${fig.bottom}`);
});

test('an option that stands still takes the slider away and keeps the focus; reduced motion offers no play button', async () => {
  const page = await open(lessonHash('seat'), DESKTOP);
  await page.check('input[value="hands"]');
  assert.equal(await page.locator('#visual-v').count(), 0);
  assert.equal(await focused(page), 'visual-opt-hands');
  const calm = await open(lessonHash('equal'), DESKTOP, { reducedMotion: 'reduce' });
  assert.equal(await calm.isVisible('#visual-play'), false);
  assert.deepEqual([...page.errors, ...calm.errors], []);
});

test('Ôn tập leads to its own chapter of lessons; a lesson that is not there says so', async () => {
  const page = await open('#/m/b/study/6', PHONE);
  await page.click('main a[href="#/m/b/visual"]');
  await page.waitForSelector('#visual-6[open]');
  await page.goto(`${URL}#/m/b/visual/99`);
  await page.waitForSelector('.empty');
  assert.match(await page.textContent('.empty'), /Không có bài này/);
  assert.deepEqual(page.errors, []);
});

test('every licence class has its lessons, reached from its own Lý thuyết', async () => {
  const page = await open('#/', PHONE);
  const counts = {};
  for (const id of JSON.parse(fs.readFileSync(path.join(DATA, 'index.json'), 'utf8'))) {
    await page.goto(`${URL}#/m/${id}/theory`);
    await page.click(`main a[href="#/m/${id}/visual"]`);
    await page.waitForSelector('.visual-list');
    counts[id] = await page.locator('.visual-list a').count();
    await page.goto(`${URL}#/m/${id}/visual/${counts[id]}`);
    await page.waitForSelector(`text=Bài ${counts[id]}/${counts[id]}`);
    assert.ok(await page.evaluate(() => { const trail = document.querySelector('.crumbs'); return trail.scrollWidth <= trail.clientWidth; }), `${id}: the crumbs are cut`);
  }
  const { a, a1, b1, ...cars } = counts;
  assert.deepEqual([a, a1, b1], [16, 16, 17]);
  assert.deepEqual([...new Set(Object.values(cars))], [LESSONS.length]);
  assert.deepEqual(page.errors, []);
});

test('the learner rides their own vehicle: a car, a motorbike in A1, a three-wheeler in B1', async () => {
  const page = await open(lessonHash('curve'), DESKTOP);
  for (const [id, ride] of [['b', 'car'], ['a1', 'moto'], ['b1', 'trike']]) {
    const no = JSON.parse(fs.readFileSync(path.join(DATA, id, 'module.json'), 'utf8')).visual.findIndex((lesson) => lesson.id === 'curve') + 1;
    await page.goto(`${URL}#/m/${id}/visual/${no}`);
    await page.waitForSelector(`.crumbs a[href="#/m/${id}/visual"]`);
    assert.ok(await page.evaluate(async (kind) => {
      const { RIDES } = await import('/features/visual/figures/draw.js');
      const own = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      own.innerHTML = RIDES[kind];
      return document.getElementById('visual-fig').innerHTML.includes(own.innerHTML);
    }, ride), id);
  }
});

test('a class without lessons says so', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route('**/a1/module.json', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...await response.json(), visual: undefined } });
  });
  await page.goto(`${URL}#/m/a1/visual`);
  await page.waitForSelector('.empty');
  assert.match(await page.textContent('.empty'), /chưa có Học bằng hình/);
});

for (const [id, lessons] of [['b', LESSONS], ...['a1', 'b1'].map((own) => [own, JSON.parse(fs.readFileSync(path.join(DATA, own, 'module.json'), 'utf8')).visual])]) {
  test(`${id}: the list and every lesson fit a phone and have no accessibility problem`, async () => {
    const page = await open(`#/m/${id}/visual`, PHONE);
    const found = [];
    for (let no = 0; no <= lessons.length; no += 1) {
      await page.goto(`${URL}#/m/${id}/visual${no ? `/${no}` : ''}`);
      await page.waitForSelector(no ? `text=Bài ${no}/${lessons.length}` : '.visual-list');
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) found.push(`${no}: scrolls sideways`);
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      found.push(...violations.map((v) => `${no}: ${v.id} ${v.nodes[0].target}`));
    }
    assert.deepEqual(found, []);
    assert.deepEqual(page.errors, []);
  });
}
