import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { dailyQuestions } from '../../src/web/business/game-daily.js';
import { selectableRuleSets } from '../../src/web/business/exam.js';
import { localDate } from '../../src/web/business/progress.js';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = String(Number(process.env.E2E_PORT ?? 4399) + 2);
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const read = (name) => JSON.parse(fs.readFileSync(path.join(DATA, 'b', name), 'utf8'));
const NOW = new Date(2026, 11, 5, 10).getTime();
const TODAY = localDate(NOW);
const YESTERDAY = localDate(NOW - 86400000);
const B = { ...read('module.json'), id: 'b', questions: read('questions.json') };
const TODAY_TEXTS = dailyQuestions(B, selectableRuleSets(B.rules, TODAY)[0], TODAY).map((q) => q.text);
const KEY = 'lms:b:game';
const ADS = { client: 'ca-pub-0000000000000000', slots: { catalog: '111', module: '222', result: '333', study: '444', sim: '555' } };
let server;
let browser;

before(async () => {
  server = spawn(process.execPath, [path.join(ROOT, 'docs/mockup/tools/serve.mjs'), '--port', PORT, '--data', DATA], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((resolve) => server.stdout.once('data', resolve));
  browser = await chromium.launch();
});

after(async () => {
  await browser.close();
  server.kill();
});

async function dailyPage(game, { fakeClock = false } = {}) {
  const context = await browser.newContext();
  await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', site: 'thibanglai.datnguye.me', ads: ADS } }));
  await context.route(/googlesyndication|doubleclick|google\.com/, (route) => route.abort());
  if (!fakeClock) await context.addInitScript(`{ const T = ${NOW}; const R = Date; globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T + (R.now() - START)])); } static now() { return T + (R.now() - START); } }; var START = R.now(); }`);
  if (game) await context.addInitScript(([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value); }, [KEY, JSON.stringify(game)]);
  const page = await context.newPage();
  if (fakeClock) await page.clock.install({ time: NOW });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${URL}#/m/b/daily`);
  await page.waitForSelector('.loading', { state: 'detached' });
  await page.waitForSelector('#h-daily');
  return Object.assign(page, { errors });
}

const savedDaily = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').daily, KEY);

/** Wait for the first question's board and judge it Đúng with key 1 pressed twice (steer, then go). */
async function answerOne(page) {
  await page.waitForSelector('#game-board:not([hidden]) #game-go', { timeout: 20000 });
  await page.keyboard.press('1');
  await page.keyboard.press('1');
  await page.waitForFunction(() => /✓ Đúng|✕ Sai/.test(document.getElementById('live').textContent));
}

async function stopRun(page) {
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
}

const played = (date, streak) => ({ daily: { date, score: 1750, right: 16, answered: 18, streak, longest: streak } });

test('a new day: the challenge page with no ads and no consent bar even with ads on, and the start button', async () => {
  const page = await dailyPage();
  assert.match(await page.textContent('h1'), /Thử thách hằng ngày/);
  assert.match(await page.textContent('#h-daily'), /Hôm nay chưa chạy/);
  assert.ok(await page.isVisible('#daily-start'));
  assert.match(await page.textContent('.daily-card'), /Đã trả lời câu đầu là ngày được tính, kể cả khi rời trang giữa chừng\./);
  assert.equal(await page.locator('.consent-bar, ins.adsbygoogle').count(), 0);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the start screen: Về trò chơi first, only the Âm thanh switch: the shared score is always timed', async () => {
  const page = await dailyPage({ untimed: true });
  assert.ok(await page.evaluate(() => { const back = document.querySelector('main .back-row'); return Boolean(back) && back.compareDocumentPosition(document.querySelector('main h1')) === Node.DOCUMENT_POSITION_FOLLOWING; }));
  assert.match(await page.textContent('main .back-row'), /Về trò chơi/);
  assert.equal(await page.locator('#game-untimed').count(), 0);
  assert.ok(await page.isVisible('#game-sound-pick'));
  await page.click('#daily-start');
  await page.waitForSelector('.game-play');
  await page.waitForSelector('#game-read', { state: 'attached', timeout: 15000 });
  await page.context().close();
});

test('the day counts from the first answer: a reload before it leaves the day unplayed, a reload after it leaves it played', async () => {
  const page = await dailyPage(played(YESTERDAY, 4));
  await page.click('#daily-start');
  await page.waitForSelector('.game-play');
  assert.deepEqual(await savedDaily(page), played(YESTERDAY, 4).daily);
  await page.reload();
  await page.waitForSelector('#h-daily');
  assert.match(await page.textContent('#h-daily'), /Hôm nay chưa chạy/);
  assert.match(await page.textContent('.daily-streak'), /Chuỗi 4 ngày/);
  await page.click('#daily-start');
  await answerOne(page);
  await page.waitForFunction(([key, today]) => JSON.parse(localStorage.getItem(key)).daily.date === today, [KEY, TODAY]);
  assert.deepEqual({ ...await savedDaily(page), score: 0, right: 0 }, { date: TODAY, score: 0, right: 0, answered: 1, streak: 5, longest: 5 });
  await page.reload();
  await page.waitForSelector('#h-daily');
  assert.match(await page.textContent('#h-daily'), /Kết quả hôm nay/);
  assert.equal(await page.locator('#daily-start').count(), 0);
  assert.ok(await page.isVisible('#daily-replay'));
  await page.context().close();
});

test('stopping before any answer scores nothing: the day stays unplayed, no Chia sẻ ảnh, and Chạy lại is still the scored run', async () => {
  const page = await dailyPage(played(YESTERDAY, 4));
  await page.click('#daily-start');
  await page.waitForSelector('.game-play');
  await stopRun(page);
  assert.match(await page.textContent('.game-notes'), /Chưa trả lời câu nào: hôm nay chưa tính điểm/);
  assert.equal(await page.locator('#daily-share').count(), 0);
  assert.equal((await page.textContent('#game-again')).trim(), 'Chạy lại');
  assert.deepEqual(await savedDaily(page), played(YESTERDAY, 4).daily);
  await page.click('#game-again');
  await answerOne(page);
  await stopRun(page);
  assert.match(await page.textContent('.game-notes'), /✓ Đã tính điểm hôm nay · Chuỗi 5 ngày/);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the scored run ends with its score on the day; a replay after it changes nothing', async () => {
  const page = await dailyPage();
  await page.click('#daily-start');
  await page.waitForSelector('.game-play');
  assert.equal(await page.locator('#game-lives').count(), 0, 'the daily has no helmets: every question is run');
  assert.equal(await page.locator('#game-goal').count(), 0, 'no goal flag');
  assert.equal(await page.textContent('#game-count'), 'Câu 1/20');
  await answerOne(page);
  await page.waitForFunction(() => document.getElementById('game-count').textContent === 'Câu 2/20', null, { timeout: 10000 });
  await stopRun(page);
  assert.equal(await page.textContent('#game-h'), 'Đã dừng');
  assert.equal(await page.locator('.game-confetti').count(), 0);
  assert.match(await page.textContent('.game-facts'), /[01]\/20câu đúng/);
  assert.match(await page.textContent('.game-notes'), /✓ Đã tính điểm hôm nay · Chuỗi 1 ngày/);
  assert.ok(await page.isVisible('#daily-share'));
  const scored = await savedDaily(page);
  assert.equal(scored.date, TODAY);
  assert.equal(scored.answered, 1);
  assert.match(await page.textContent('#game-again'), /Chạy lại \(không tính điểm\)/);
  await page.click('#game-again');
  await page.waitForSelector('.game-play');
  await stopRun(page);
  assert.match(await page.textContent('.game-notes'), /Lượt chạy lại, không tính điểm/);
  assert.deepEqual(await savedDaily(page), scored);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the streak from yesterday is alive with the longest ever beside it; two days back it is gone, longest unsaid', async () => {
  const alive = await dailyPage({ daily: { ...played(YESTERDAY, 2).daily, longest: 5 } });
  assert.equal(await alive.textContent('.daily-streak'), 'Chuỗi 2 ngày liên tiếp (dài nhất từng có: 5 ngày)');
  await alive.context().close();
  const gone = await dailyPage(played(localDate(NOW - 2 * 86400000), 4));
  assert.equal(await gone.textContent('.daily-streak'), 'Chưa có chuỗi ngày nào. Chạy hôm nay để nhóm lửa.');
  await gone.context().close();
});

test('played today: the score, a replay that does not count, and the share picture without question text', async () => {
  const page = await dailyPage(played(TODAY, 2));
  assert.match(await page.textContent('.daily-score'), /đúng 16\/20/);
  assert.ok(await page.isVisible('#daily-replay'));
  await page.click('#daily-share');
  await page.waitForSelector('#dlg .share-img');
  const alt = await page.getAttribute('#dlg .share-img', 'alt');
  assert.match(alt, /đúng 16\/20, chuỗi 2 ngày/);
  assert.ok(TODAY_TEXTS.every((text) => !alt.includes(text)));
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#share-download')]);
  assert.equal(download.suggestedFilename(), 'thu-thach-hang-ngay.png');
  await page.context().close();
});

test("the run plays today's questions, the same for everyone", async () => {
  const page = await dailyPage();
  await page.click('#daily-start');
  await page.waitForFunction((texts) => texts.some((text) => document.body.innerText.includes(text)), TODAY_TEXTS, { timeout: 15000 });
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

const BANK = B.questions;
/** On the fake clock, wait for the board, then judge the shown option right or wrong by key 1 (Đúng) or 2 (Sai) twice. */
async function answerOnClock(page, right) {
  const reach = page.waitForSelector('#game-board:not([hidden]) #game-go', { timeout: 60000 });
  await page.clock.runFor(5000);
  await reach;
  const text = await page.textContent('.game-q-text');
  const option = await page.textContent('.game-shown-text');
  const image = await page.$eval('.game-q-img', (img) => img.getAttribute('src')).catch(() => '');
  const q = BANK.find((each) => each.text === text && each.options.includes(option) && (each.image ? image.endsWith(each.image) : !image));
  const truth = q.options.indexOf(option) + 1 === q.answer ? 1 : 2;
  const key = String(right ? truth : 3 - truth);
  await page.keyboard.press(key);
  await page.keyboard.press(key);
  await page.waitForSelector('.game-verdict');
}

/** Run the whole day: the first `right` answers right, the rest wrong; wait for the end screen. */
async function runDay(page, right) {
  await page.waitForSelector('.game-play');
  for (let i = 0; i < 20; i += 1) await answerOnClock(page, i < right);
  await page.clock.runFor(3000);
  await page.waitForSelector('#game-again');
}

test('all 20 answered ends as Xong 20 câu: confetti from 16 right, none under', async () => {
  const page = await dailyPage(undefined, { fakeClock: true });
  await page.click('#daily-start');
  await runDay(page, 15);
  assert.equal(await page.textContent('#game-h'), 'Xong 20 câu');
  assert.equal(await page.locator('.game-confetti').count(), 0);
  assert.match(await page.textContent('.game-facts'), /15\/20câu đúng/);
  if (process.env.GAME_SHOTS) await page.screenshot({ path: path.join(process.env.GAME_SHOTS, 'daily-end-15.png') });
  await page.click('#game-again');
  await runDay(page, 16);
  assert.equal(await page.textContent('#game-h'), 'Xong 20 câu');
  assert.equal(await page.locator('.game-confetti').count(), 1);
  assert.match(await page.textContent('.game-facts'), /16\/20câu đúng/);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});
