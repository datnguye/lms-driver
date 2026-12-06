import { AxeBuilder } from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { packIds } from '../../src/web/features/friends/business/challenge.js';
import { boardTruth, course, freeze, judgeGate, obey } from './drive.mjs';
import { launchQuiet } from './quiet.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = String(Number(process.env.E2E_PORT ?? 4399) + 5);
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const QUESTIONS = JSON.parse(fs.readFileSync(path.join(DATA, 'b/questions.json'), 'utf8'));
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const WIDTHS = [[390, 844], [1440, 900]];
const B12 = course('b', 'tt12-2025');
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

/** A fresh browser (no progress) at `width`, clipboard allowed, no share sheet (as on most computers), opened at `hash`; `game` puts it on a fake clock with `Math.random` fixed. */
async function open(hash, [width, height], { game = false, random = 0.99 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, permissions: ['clipboard-read', 'clipboard-write'] });
  if (game) {
    await context.clock.install();
    await context.addInitScript(`Math.random = () => ${random};`);
  }
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(URL + hash);
  await page.waitForSelector('.loading', { state: 'detached' });
  if (game) await freeze(page);
  return Object.assign(page, { errors });
}

const copied = (page) => page.evaluate(() => navigator.clipboard.readText());
const hashOf = (link) => link.slice(link.indexOf('#'));
const axe = async (page) => (await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((v) => v.id);
const done = async (...pages) => {
  for (const page of pages) {
    assert.deepEqual(page.errors, []);
    await page.context().close();
  }
};

for (const size of WIDTHS) {
  test(`Chép link câu at ${size[0]} px: the link is copied and said; the friend answers first, then sees the verdict, the explanation and the way on`, async () => {
    const sender = await open('#/m/b/study/1', size);
    const button = sender.locator('[data-ask-friend="1"]');
    assert.equal(await button.getAttribute('aria-label'), 'Chép link câu 1');
    assert.ok((await button.boundingBox()).height >= 44, '44px target');
    await button.click();
    await sender.waitForSelector('#toast:not([hidden])');
    assert.equal(await sender.textContent('#toast'), 'Đã chép link, dán vào Zalo hay nhóm lớp để gửi.');
    const link = await copied(sender);
    assert.equal(new globalThis.URL(link).pathname, '/cau-hoi/1/', 'the question page for Google, its Làm thử câu này opens Câu bạn gửi');

    const friend = await open('#/m/b/q/1', size);
    const q = QUESTIONS.find((x) => x.id === 1);
    assert.equal(await friend.textContent('h1'), 'Bạn chọn đáp án nào?');
    assert.equal(await friend.textContent('.q-text'), q.text, 'verbatim');
    assert.equal(await friend.locator('.ask-next').count(), 0, 'the way on comes after the answer');
    assert.equal(await friend.locator('.option.right').count(), 0, 'no answer shown before picking');
    assert.deepEqual([await friend.locator('.explain').count(), await friend.locator('.reh-verdict').count(), await friend.locator('.tag.crit').count()], [0, 0, 0], 'no explanation, verdict or critical mark before');
    assert.equal(await friend.isVisible('#ask-reveal'), true);
    assert.deepEqual(await axe(friend), []);
    const wrong = (q.answer % q.options.length) + 1;
    await friend.keyboard.press(String(wrong));
    assert.match(await friend.textContent('.reh-verdict'), new RegExp(`✕ Sai, đáp án đúng là ${q.answer}`));
    assert.equal(await friend.evaluate(() => document.activeElement.id), 'h-ask-next');
    assert.equal(await friend.isVisible('.ask-next #start-exam'), true);
    const drill = await friend.evaluate(() => JSON.parse(localStorage.getItem('lms:b:drill')));
    assert.deepEqual(drill.map((d) => [d.id, d.chosen]), [[1, wrong]], 'kept as a luyện lại');
    assert.deepEqual(await axe(friend), []);
    await done(sender, friend);
  });
}

test('a bank with no pages for Google (A1) copies Câu bạn gửi in the app', async () => {
  const page = await open('#/m/a1/study/1', WIDTHS[0]);
  const button = page.locator('[data-ask-friend]').first();
  const id = await button.getAttribute('data-ask-friend');
  await button.click();
  await page.waitForSelector('#toast:not([hidden])');
  assert.equal(hashOf(await copied(page)), `#/m/a1/q/${id}`);
  await done(page);
});

test('Chép link copies even where a share sheet exists; with no clipboard, the link shows to copy by hand', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addInitScript('navigator.share = async (data) => { window.__shared = data; };');
  const page = await context.newPage();
  await page.goto(`${URL}#/m/b/learn/1`);
  await page.waitForSelector('.loading', { state: 'detached' });
  const button = page.locator('.q-tags [data-ask-friend]');
  assert.ok((await button.boundingBox()).height >= 44, 'Chép link on Học từ đầu, 44px');
  const id = await button.getAttribute('data-ask-friend');
  await button.click();
  await page.waitForSelector('#toast:not([hidden])');
  assert.equal(new globalThis.URL(await copied(page)).pathname, `/cau-hoi/${id}/`);
  assert.equal(await page.evaluate(() => window.__shared ?? null), null, 'no share sheet');
  await context.close();

  const bare = await open('#/m/b/learn/1', WIDTHS[0]);
  await bare.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new DOMException('no', 'NotAllowedError')); });
  await bare.click('.q-tags [data-ask-friend]');
  await bare.waitForSelector('#share-url');
  assert.match(await bare.inputValue('#share-url'), /\/cau-hoi\/\d+\/$/);
  await done(bare);
});

test('Hiện đáp án shows the right answer and the explanation without picking, and saves nothing', async () => {
  const q = QUESTIONS.find((x) => x.explain && !x.image);
  const page = await open(`#/m/b/q/${q.id}`, WIDTHS[0]);
  assert.equal(await page.locator('.option.right').count(), 0, 'hidden on open');
  await page.click('#ask-reveal');
  assert.equal(await page.textContent('.option.right'), `${q.answer}.${q.options[q.answer - 1]}✓ Đáp án đúng`);
  assert.match(await page.textContent('.reh-verdict'), new RegExp(`^Đáp án đúng là ${q.answer}Vì sao:`));
  assert.equal(await page.locator('[data-asked]').count(), 0, 'no picking after the reveal');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'h-ask-next');
  assert.equal(await page.evaluate(() => localStorage.getItem('lms:b:drill')), null, 'nothing saved');
  await done(page);
});

test('Câu bạn gửi with a question that is not in the bank says so, never breaks', async () => {
  for (const hash of ['#/m/b/q/9999', '#/m/b/q/abc', '#/m/b/q/%3Cscript%3E']) {
    const page = await open(hash, WIDTHS[0]);
    assert.match(await page.textContent('main'), /✕ Không tìm thấy câu này trong bộ câu Hạng B/);
    await done(page);
  }
});

/** Sit an exam: answer the first question right, submit, land on the result. */
async function sit(page) {
  await page.waitForSelector('.q-text');
  const text = await page.textContent('.q-text');
  const q = QUESTIONS.find((x) => x.text === text);
  await page.keyboard.press(String(q.answer));
  await page.click('#submit');
  await page.click('#dlg-submit');
  await page.waitForSelector('#h-verdict');
}

test('Thi cùng đề: the sender sends Thách bạn with a name, the friend takes the very exam, and the result compares both scores', async () => {
  const sender = await open('#/m/b/theory', WIDTHS[1]);
  await sender.click('#start-exam');
  const exam = await sender.evaluate(() => JSON.parse(localStorage.getItem('lms:b:exam')));
  await sit(sender);
  await sender.click('[data-challenge="duel"]');
  assert.equal(await sender.evaluate(() => document.activeElement.id), 'nick');
  assert.match(await sender.textContent('#dlg'), /\d+\/30 câu đúng/);
  assert.deepEqual(await axe(sender), []);
  await sender.fill('#nick', '  Lan  ');
  await sender.keyboard.press('Enter');
  await sender.waitForSelector('#toast:not([hidden])');
  const link = await copied(sender);
  assert.match(link, /#\/m\/b\/duel\?rule=tt12-2025&q=[0-9a-z]{60}&s=\d+&t=\d+&n=Lan$/);
  assert.equal(await sender.evaluate(() => JSON.parse(localStorage.getItem('lms:nick'))), 'Lan', 'the name is kept');

  await sender.click('a.btn[href$="/review"]');
  await sender.waitForSelector('.q-tags [data-ask-friend]');

  const friend = await open(hashOf(link), WIDTHS[0]);
  assert.equal(await friend.textContent('h1'), 'Lan thách bạn thi cùng đề');
  assert.match(await friend.textContent('.duel-card'), /\d+\/30/);
  assert.equal(await friend.locator('.duel-card .notice').count(), 0, 'no exam running yet');
  assert.deepEqual(await axe(friend), []);
  await friend.click('#challenge-start');
  await friend.waitForSelector('.q-text');
  await friend.evaluate((hash) => { location.hash = hash; }, hashOf(link));
  await friend.waitForSelector('.duel-card');
  assert.equal(await friend.textContent('.duel-card .notice'), 'Bạn đang có đề chưa nộp; nhận lời thách thì bỏ đề đó.');
  await friend.click('#challenge-start');
  const taken = await friend.evaluate(() => JSON.parse(localStorage.getItem('lms:b:exam')));
  assert.deepEqual([taken.rule, taken.ids, taken.criticalIds], [exam.rule, exam.ids, exam.criticalIds], 'the very exam, in order');
  await sit(friend);
  assert.equal(await friend.textContent('#h-compare'), 'So điểm với Lan');
  assert.match(await friend.textContent('.duel-line'), /^(✓ Bạn hơn Lan \d+ câu\.|✕ Lan hơn bạn \d+ câu\.|✓ Bằng điểm, bạn nhanh hơn \d\d:\d\d\.|✕ Bằng điểm, Lan nhanh hơn \d\d:\d\d\.|Hòa: cùng điểm, cùng thời gian\.)$/);
  await friend.click('.duel-compare [data-challenge]');
  await friend.click('#challenge-send');
  await friend.waitForSelector('#toast:not([hidden])');
  assert.match(await copied(friend), /#\/m\/b\/duel\?rule=tt12-2025&q=[0-9a-z]{60}&s=\d+&t=\d+$/, 'sent back, with no name');
  assert.deepEqual(await axe(friend), []);
  await done(sender, friend);
});

const GOOD_IDS = packIds([1, 2]);

test('a tampered Thi cùng đề link says it cannot be read; a name with markup shows as text', async () => {
  for (const query of [`rule=tt12-2025&q=${GOOD_IDS}&s=1&t=10`, 'rule=nope&q=01&s=0&t=0', 'q=zz&s=1', '']) {
    const page = await open(`#/m/b/duel?${query}`, WIDTHS[1]);
    assert.match(await page.textContent('main'), /✕ Link thách thi này không đọc được/);
    await done(page);
  }
  const sender = await open('#/m/b/theory', WIDTHS[1]);
  await sender.click('#start-exam');
  await sit(sender);
  const query = await sender.getAttribute('[data-challenge="duel"]', 'data-query');
  const page = await open(`#/m/b/duel?${query}&n=${encodeURIComponent('<img src=x onerror=alert(1)>')}`, WIDTHS[1]);
  assert.equal(await page.textContent('h1'), '<img src=x onerror=a thách bạn thi cùng đề', 'cut at 20 characters, shown as text');
  assert.equal(await page.locator('main img[src="x"]').count(), 0, 'no markup from the link');
  await done(sender, page);
});

/** Drive the run to its first gate and judge it right; then stop the run; returns the first question and the option shown. */
async function oneGate(page) {
  await page.click('#game-start');
  await page.waitForSelector('.game-play');
  await obey(page, B12, { done: (now) => now.gate });
  const first = await boardTruth(page, B12.bank);
  await judgeGate(page, B12.bank, true);
  await page.clock.runFor(2000);
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.clock.runFor(50);
  await page.waitForSelector('#game-again');
  return first;
}

for (const size of WIDTHS) {
  test(`Đua cùng lượt at ${size[0]} px: the friend runs the same questions, shown options and road from the link, and the end compares`, async () => {
    const sender = await open('#/m/b/game', size, { game: true, random: 0.99 });
    const first = await oneGate(sender);
    await sender.click('[data-challenge="race"]');
    await sender.click('#challenge-send');
    const link = await copied(sender);
    assert.match(link, /#\/m\/b\/race\?map=pho-co&rule=tt12-2025&q=[0-9a-z]+&seed=[0-9a-z]+&s=\d+&e=\d+$/);

    const friend = await open(hashOf(link), size, { game: true, random: 0.3 });
    assert.equal(await friend.textContent('h1'), 'Bạn được thách đua cùng lượt');
    assert.match(await friend.textContent('.race-rival'), /Người thách: \d+ điểm, Điểm thi \d+\/100\./);
    assert.equal(await friend.locator('#game-untimed').count(), 0, 'always timed');
    const again = await oneGate(friend);
    assert.deepEqual([again.question.id, again.shown], [first.question.id, first.shown], 'the same first gate');
    assert.match(await friend.textContent('.game-notes'), /Người thách: \d+ điểm/);
    assert.match(await friend.textContent('.game-notes'), /Hòa\.|hơn/);
    assert.equal(await friend.isVisible('[data-challenge="race"]'), true, 'Thách bạn back');
    assert.equal(await friend.locator('.game-over .fact >> text=Kỷ lục').count(), 0, 'no Kỷ lục on a race');
    const game = await friend.evaluate(() => JSON.parse(localStorage.getItem('lms:b:game')));
    assert.deepEqual([game?.best ?? 0, Object.keys(game?.maps ?? {})], [0, []], 'a race changes no Kỷ lục and no map');
    await done(sender, friend);
  });
}

test('a tampered Đua cùng lượt link says it cannot be read', async () => {
  for (const query of ['map=pho-co&rule=tt12-2025&q=01&seed=zzzzzzz&s=1&e=1', 'map=mars&rule=tt12-2025&q=01&seed=1&s=1&e=1', 'map=pho-co&rule=tt12-2025&q=01&seed=1&s=1&e=999']) {
    const page = await open(`#/m/b/race?${query}`, WIDTHS[0]);
    assert.match(await page.textContent('main'), /✕ Link đua này không đọc được/);
    await done(page);
  }
});

test('Thử thách hằng ngày shows the friend\'s score today, another day\'s, or that the link cannot be read', async () => {
  const today = new Date().toLocaleDateString('sv');
  const cases = [
    [`d=${today}&s=2400&w=17&n=H%C3%A0`, /Hà được 2\.400 điểm, đúng 17\/20 hôm nay\. Chạy để so điểm\./],
    ['d=2020-01-01&s=10&w=1', /Bạn của bạn gửi điểm thử thách ngày 01\/01\/2020: 10 điểm\./],
    [`d=${today}&s=10&w=99`, /✕ Link thách này không đọc được/],
  ];
  for (const [query, line] of cases) {
    const page = await open(`#/m/b/daily?${query}`, WIDTHS[0]);
    assert.match(await page.textContent('.daily-rival'), line);
    assert.equal(await page.isVisible('#daily-start'), true, 'the day still runs');
    await done(page);
  }
});

test('a daily run while today\'s friend link is open ends with So điểm, and the day\'s Thách bạn carries the score', async () => {
  const today = new Date().toLocaleDateString('sv');
  const page = await open(`#/m/b/daily?d=${today}&s=2400&w=17&n=H%C3%A0`, WIDTHS[1], { game: true });
  await page.click('#daily-start');
  await page.waitForSelector('.game-play');
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.clock.runFor(50);
  await page.waitForSelector('#game-again');
  assert.deepEqual(await page.$$eval('.game-notes li', (items) => items.map((li) => li.textContent).slice(-2)), ['Hà: 2.400 điểm, đúng 17/20.', '✕ Hà hơn bạn 2.400 điểm.']);
  await done(page);
  const played = await open('#/m/b/daily', WIDTHS[0], { game: true });
  await played.evaluate((date) => localStorage.setItem('lms:b:game', JSON.stringify({ daily: { date, score: 1850, right: 15, answered: 18, streak: 2, longest: 2 } })), today);
  await played.reload();
  await played.waitForSelector('[data-challenge="daily"]');
  await played.click('[data-challenge="daily"]');
  assert.match(await played.textContent('#dlg'), /1\.850 điểm, đúng 15\/20/);
  await played.click('#challenge-send');
  assert.match(await copied(played), new RegExp(`#/m/b/daily\\?d=${today}&s=1850&w=15$`));
  await done(played);
});
