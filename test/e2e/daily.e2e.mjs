import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { dailyQuestions } from '../../src/web/features/daily/business/game-daily.js';
import { selectableRuleSets } from '../../src/web/core/business/exam.js';
import { localDate } from '../../src/web/core/business/progress.js';
import { course, freeze, obey } from './drive.mjs';
import { launchQuiet } from './quiet.mjs';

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
  browser = await launchQuiet();
});

after(async () => {
  await browser.close();
  server.kill();
});

const LEARNER = course('b', 'tt12-2025');

/** The challenge page on a fake clock set to NOW, with `game` saved. */
async function dailyPage(game) {
  const context = await browser.newContext();
  await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', site: 'thibanglai.datnguye.me', ads: ADS } }));
  await context.route(/googlesyndication|doubleclick|google\.com/, (route) => route.abort());
  if (game) await context.addInitScript(([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value); }, [KEY, JSON.stringify(game)]);
  const page = await context.newPage();
  await page.clock.install({ time: NOW });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${URL}#/m/b/daily`);
  await page.waitForSelector('.loading', { state: 'detached' });
  await page.waitForSelector('#h-daily');
  await freeze(page);
  return Object.assign(page, { errors });
}

const savedDaily = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').daily, KEY);

/** Drive to the next gate and judge it Đúng with key 1 pressed twice (pick, then go). */
async function answerOne(page) {
  await obey(page, LEARNER, { done: (now) => now.gate });
  await page.keyboard.press('1');
  await page.keyboard.press('1');
  await page.waitForFunction(() => /✓ Chính xác|✕ Chưa đúng/.test(document.getElementById('live').textContent));
}

async function stopRun(page) {
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.clock.runFor(50);
  await page.waitForSelector('#game-again');
}

const played = (date, streak) => ({ daily: { date, score: 1750, right: 16, answered: 18, streak, longest: streak } });

test('a new day: the challenge page with no ads and no Hộp hỏi ý even with ads on, and the start button', async () => {
  const page = await dailyPage();
  assert.match(await page.textContent('h1'), /Thử thách hằng ngày/);
  assert.match(await page.textContent('#h-daily'), /Hôm nay chưa chạy/);
  assert.ok(await page.isVisible('#daily-start'));
  assert.ok(await page.$eval('#daily-start', (button) => Boolean(button.closest('.row').nextElementSibling?.textContent.startsWith('Lượt chạy đầu tiên'))), 'the start button comes before how the day is scored');
  assert.match(await page.textContent('.daily-card'), /Thử thách luôn chạy đủ 20 câu và lái tới hết đường: lỗi và câu sai \(cả câu điểm liệt\) vẫn trừ Điểm thi nhưng không bao giờ hết lượt sớm\. Đã trả lời câu đầu là ngày được tính, kể cả khi rời trang giữa chừng\./);
  assert.match(await page.textContent('.daily-card'), /Thi đường trường theo Thông tư 12\/2025\/TT-BCA/);
  assert.equal(await page.locator('dialog#consent[open], ins.adsbygoogle').count(), 0);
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
  await obey(page, LEARNER, { done: (now) => now.gate });
  assert.equal(await page.locator('#game-read').count(), 1, 'the gate has a reading time');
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
  assert.equal(await page.textContent('#game-exam-score'), '100', 'the daily drives with a Điểm thi too');
  assert.equal(await page.locator('#game-goal').count(), 0, 'no goal flag');
  assert.equal(await page.textContent('#game-count'), 'Câu 1/20');
  await answerOne(page);
  await page.clock.runFor(4000);
  assert.equal(await page.textContent('#game-count'), 'Câu 2/20');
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
  await obey(page, LEARNER, { done: (now) => now.gate });
  assert.equal(await page.textContent('.game-q-text'), TODAY_TEXTS[0]);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the whole day: 20 gates on a drive that never ends early, wrong answers only take theory points; 16 right ends as Xong 20 câu with confetti and the Điểm thi', async () => {
  const page = await dailyPage();
  await page.click('#daily-start');
  await page.waitForSelector('.game-play');
  await obey(page, LEARNER, { right: (n) => n <= 16 });
  await page.clock.runFor(3000);
  await page.waitForSelector('#game-again', { timeout: 60000 });
  assert.equal(await page.textContent('#game-h'), 'Xong 20 câu');
  assert.equal(await page.locator('.game-confetti').count(), 1);
  assert.match(await page.textContent('.game-facts'), /80\/100Điểm thi[\s\S]*16\/20câu đúng/);
  assert.equal(await page.textContent('.game-reason'), 'Điểm thi 80/100: đạt (từ 80).');
  assert.equal(await page.locator('.game-fault').count(), 4);
  if (process.env.GAME_SHOTS) await page.screenshot({ path: path.join(process.env.GAME_SHOTS, 'daily-end-16.png'), fullPage: true });
  assert.deepEqual(page.errors, []);
  await page.context().close();
});
