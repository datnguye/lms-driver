import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = String(Number(process.env.E2E_PORT ?? 4399) + 1);
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const QUESTIONS = JSON.parse(fs.readFileSync(path.join(DATA, 'b/questions.json'), 'utf8'));
const A1 = JSON.parse(fs.readFileSync(path.join(DATA, 'a1/questions.json'), 'utf8'));
const SHOTS = process.env.GAME_SHOTS;
const GAME = '#/m/b/game';
const BOARD = '#game-board:not([hidden]) #game-go';
const ADS = { client: 'ca-pub-0000000000000000', slots: { catalog: '111', module: '222', study: '444', sim: '555' } };
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const AUDIO_SPY = 'window.__audio = []; navigator.audioSession = { type: "auto" }; const Real = window.AudioContext; window.AudioContext = class extends Real { constructor(...a) { super(...a); window.__audio.push(this); } };';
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

/** A fresh browser on the game page; `storage` is put into localStorage before the app starts; `Math.random` always gives `random` (0.99 puts no item on the road, 0 an ổ gà in the bike's lane every cruise). */
async function gamePage({ storage = {}, ads = false, hash = GAME, random = 0.99, ...options } = {}) {
  const context = await browser.newContext(options);
  if (ads) await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', ads: ADS } }));
  await context.route(/googlesyndication\.com/, (route) => route.abort());
  await context.addInitScript(`${AUDIO_SPY} Math.random = () => ${random}; if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(${JSON.stringify(storage)})) localStorage.setItem(k, JSON.stringify(v)); }`);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(URL + hash);
  await page.waitForSelector('.loading', { state: 'detached' });
  return Object.assign(page, { errors });
}

/** The question on the board, found in the bank by its verbatim text, its image and the verbatim option it shows; `shown` is that option's number. */
async function boardQuestion(page, bank = QUESTIONS) {
  await page.waitForSelector(BOARD, { timeout: 15000 });
  const text = await page.textContent('.game-q-text');
  const option = await page.textContent('.game-shown-text');
  const image = await page.$eval('.game-q-img', (img) => img.getAttribute('src')).catch(() => '');
  const question = bank.find((q) => q.text === text && q.options.includes(option) && (q.image ? image.endsWith(q.image) : !image));
  assert.ok(question, 'the board shows a bank question and one of its options verbatim');
  return { ...question, shown: question.options.indexOf(option) + 1 };
}

const wrongOf = (q) => (q.answer % q.options.length) + 1;
/** The gate of the right judgement: Đúng (1) when the shown option is the answer, else Sai (2). */
const rightGate = (q) => (q.shown === q.answer ? 1 : 2);
const wrongGate = (q) => 3 - rightGate(q);
/** The option `Math.random` always giving 0.99 shows at the gate: the last wrong one. */
const lastWrong = (q) => q.options.map((_, i) => i + 1).filter((n) => n !== q.answer).at(-1);
const storageOf = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const live = (page) => page.textContent('#live');
const audioState = (page) => page.evaluate(() => window.__audio[0]?.state ?? 'none');

async function start(page) {
  await page.click('#game-start');
  await page.waitForSelector('.game-play');
}

/** Judge the board's question right or wrong with key 1 (Đúng) or 2 (Sai) pressed twice (steer, then go); returns the question. */
async function answer(page, right, bank = QUESTIONS) {
  const q = await boardQuestion(page, bank);
  const key = String(right ? rightGate(q) : wrongGate(q));
  await page.keyboard.press(key);
  await page.keyboard.press(key);
  await page.waitForSelector('.game-verdict');
  return q;
}
const firstIs = (page, selector) => page.$eval(selector, (node) => node.firstElementChild.matches('.back-row') && Boolean(node.firstElementChild.querySelector('a[href$="/play"]')));

const weakDrill = (id, chosen) => [1, 2, 3].map((i) => ({ id, chosen, at: 1_700_000_000_000 + i }));

test('the module hub and Lý thuyết link to Trò chơi, which opens Chạy Bằng Lái; no ads and no consent bar there', async () => {
  const page = await gamePage({ ads: true, hash: '#/m/b' });
  assert.ok(await page.isVisible('.consent-bar'), 'the bar shows on the hub');
  await page.click('.hub-stats a[href="#/m/b/play"]');
  await page.waitForSelector('#play-game');
  assert.equal(await page.locator('.consent-bar, .ad-slot').count(), 0);
  await page.click('#play-game');
  await page.waitForSelector('#game-start');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-start', 'Bắt đầu chạy has the focus');
  assert.match(await page.textContent('.crumbs'), /Hạng B › Trò chơi › Chạy Bằng Lái/);
  assert.equal(await page.locator('.consent-bar, .ad-slot').count(), 0);
  assert.match(await page.textContent('.game-start'), /hết 3 mũ là hết lượt/);
  assert.match(await page.textContent('.game-start'), /Về đích khi đúng 20 câu trong một lượt/);
  assert.equal(await page.getAttribute('.game-map[href="#/m/b/game/pho-co"]', 'aria-current'), 'page');
  await page.click('.game-start .back-row a[href="#/m/b/play"]');
  await page.waitForSelector('#play-game');
  await page.goto(`${URL}#/m/b/theory`);
  await page.click('.weak-card a[href="#/m/b/play"]');
  await page.waitForSelector('#play-game');
  await page.goto(`${URL}${GAME}`);
  await page.waitForSelector('#game-start');
  assert.deepEqual((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((v) => v.id), []);
  assert.deepEqual(page.errors, []);
});

test('a chapter map draws only its chapter, a locked or unknown map shows Chọn bản đồ', async () => {
  const MODULE = JSON.parse(fs.readFileSync(path.join(DATA, 'b/module.json'), 'utf8'));
  const chapter = MODULE.chapters.find((c) => /văn hóa/i.test(c.short));
  const ids = new Set(QUESTIONS.filter((q) => q.chapter === chapter.id).map((q) => q.text));
  const page = await gamePage({ hash: '#/m/b/game/lang-que' });
  assert.match(await page.textContent('.crumbs'), /Trò chơi › Làng quê/);
  await start(page);
  const q = await boardQuestion(page);
  assert.ok(ids.has(q.text), 'the first question is from Văn hóa');
  for (const hash of ['#/m/b/game/cao-toc', '#/m/b/game/nowhere']) {
    await page.goto(`${URL}${hash}`);
    await page.waitForSelector('.game-maps');
    assert.equal(await page.locator('#game-start').count(), 0, hash);
    assert.match(await page.textContent('.game-map.is-locked'), /Về đích 3 bản đồ khác để mở \(còn 3\)/);
  }
  assert.deepEqual(page.errors, []);
});

test('a run shows the question and one option verbatim with Đúng and Sai gates, judges by key, records only a Đúng as a drill, loses a helmet on a wrong judgement and steers with arrows', async () => {
  const page = await gamePage();
  await start(page);
  assert.equal(await page.locator('#tail').isVisible(), false, 'no footer while running');
  const q = await boardQuestion(page);
  assert.equal(q.shown, lastWrong(q), 'Math.random 0.99 shows the last wrong option');
  assert.deepEqual(await page.$$eval('.game-board [data-option]', (nodes) => nodes.map((n) => n.textContent.replace('(làn đang đứng)', '').replace(/Chạm lần nữa để điChọn lại hoặc Space để đi/, ''))), ['✓Đúng', '✕Sai']);
  assert.equal(await page.getAttribute('#game-canvas', 'aria-hidden'), 'true');
  assert.equal(await live(page), `Câu 1. Đáp án: ${q.options[q.shown - 1]}. Đúng hay sai?`);
  assert.deepEqual((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((v) => v.id), []);
  assert.equal(await page.textContent('#game-goal'), 'Đích 0/20');
  await page.keyboard.press('2');
  assert.equal(await page.locator('.game-option.here').getAttribute('data-option'), '2', 'the first press only steers');
  assert.equal(await page.locator('.game-verdict').count(), 0, 'and does not cross the gate, even in the lane the bike is in');
  assert.equal(await page.locator('.game-option.picked').getAttribute('data-option'), '2');
  assert.equal(await page.locator('.game-option.picked .game-pick-hint').innerText(), 'Chọn lại hoặc Space để đi');
  assert.equal(await live(page), 'Đã chọn Sai. Chọn lại để đi.');
  await page.keyboard.press('2');
  await page.waitForSelector('.game-verdict.ok');
  assert.match(await live(page), /^✓ Đúng \+\d+/);
  assert.equal(await page.isVisible('#game-flash'), false, 'a plain right answer shows on the board only');
  assert.equal(await page.textContent('#game-goal'), 'Đích 1/20');
  assert.ok(Number(await page.textContent('#game-score')) >= 100);
  assert.equal(await storageOf(page, 'lms:b:drill'), null, 'a Sai judgement chooses no option, so no drill');
  await page.waitForSelector('#game-board[hidden]', { state: 'attached' });
  const second = await boardQuestion(page);
  assert.equal(await page.locator('.game-option.here').getAttribute('data-option'), '2');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('.game-option.here').getAttribute('data-option'), '1');
  assert.equal(await live(page), 'Làn Đúng');
  await page.keyboard.press('Space');
  await page.waitForSelector('.game-verdict.bad');
  assert.deepEqual((await storageOf(page, 'lms:b:drill')).map((d) => [d.id, d.chosen]), [[second.id, second.shown]], 'a Đúng chooses the shown option');
  assert.equal(await page.getAttribute('#game-lives', 'aria-label'), 'Còn 2 mũ bảo hiểm');
  assert.deepEqual(page.errors, []);
});

test('a wrong answer by tapping an option costs a helmet', async () => {
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026' }, viewport: { width: 390, height: 844 }, hasTouch: true });
  await start(page);
  const q = await boardQuestion(page);
  await page.click(`[data-option="${wrongGate(q)}"]`);
  assert.equal(await page.locator('.game-verdict').count(), 0, 'one tap steers to the lane');
  assert.equal(await page.locator('.game-option.picked .game-pick-hint').innerText(), 'Chạm lần nữa để đi');
  await page.click(`[data-option="${wrongGate(q)}"]`);
  await page.waitForSelector('.game-verdict.bad');
  assert.equal(await page.getAttribute('#game-lives', 'aria-label'), 'Còn 2 mũ bảo hiểm');
  assert.equal(await page.locator('#game-lives .lost').count(), 1);
  const right = q.options[q.answer - 1];
  assert.equal(await page.textContent('.game-verdict'), '✕ Sai, đáp án này sai');
  assert.equal(await page.textContent('.game-fix-text'), right, 'the board shows the right option verbatim');
  assert.equal(await live(page), `✕ Sai, đáp án này sai. Đáp án đúng: ${right}. Còn 2 mũ bảo hiểm`);
});

test('Esc and a hidden tab pause the run, the reading time stands still, and only Chạy tiếp goes on', async () => {
  const page = await gamePage();
  await start(page);
  await boardQuestion(page);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#game-paused:not([hidden])');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-resume');
  assert.equal(await page.isVisible('#game-board'), false, 'the question is hidden while paused');
  const focused = () => page.evaluate(() => document.activeElement.id);
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'game-stop');
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'game-resume', 'Tab from Dừng chạy stays in the dialog');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await focused(), 'game-stop');
  assert.equal(await page.$eval('header.top', (node) => node.inert), true, 'the header is out of reach');
  await page.keyboard.press('Shift+Tab');
  const bar = await page.getAttribute('#game-read', 'style');
  await page.waitForTimeout(600);
  assert.equal(await page.getAttribute('#game-read', 'style'), bar, 'the reading time does not run while paused');
  assert.deepEqual((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((v) => v.id), []);
  await page.click('#game-resume');
  assert.equal(await page.isVisible('#game-paused'), false);
  assert.ok(await page.isVisible('#game-board'), 'and back once going on');
  assert.equal(await page.$eval('header.top', (node) => node.inert), false);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForSelector('#game-paused:not([hidden])');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(300);
  assert.ok(await page.isVisible('#game-paused'), 'never goes on by itself');
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  assert.equal(await page.$eval('header.top', (node) => node.inert), true, 'a re-render while paused keeps the new header out of reach');
  await page.evaluate(() => { location.hash = '#/m/b/play'; });
  await page.waitForSelector('#play-game');
  assert.equal(await page.locator('[inert]').count(), 0, 'leaving while paused frees the skip link and the rest');
  assert.equal(await page.$eval('.skip', (node) => node.inert), false);
});

test('music starts on Bắt đầu chạy, past the silent switch, suspends on pause and on mute, and mute is remembered', async () => {
  const page = await gamePage();
  assert.equal(await audioState(page), 'none', 'no sound before the learner starts');
  await start(page);
  await page.waitForFunction(() => window.__audio[0]?.state === 'running');
  assert.equal(await page.evaluate(() => navigator.audioSession.type), 'playback', 'the iPhone silent switch does not mute the game');
  await page.keyboard.press('p');
  await page.waitForFunction(() => window.__audio[0].state === 'suspended');
  await page.click('#game-resume');
  await page.waitForFunction(() => window.__audio[0].state === 'running');
  await page.keyboard.press('m');
  await page.waitForFunction(() => window.__audio[0].state === 'suspended');
  assert.equal(await page.getAttribute('#game-sound', 'aria-pressed'), 'false');
  assert.equal((await storageOf(page, 'lms:b:game')).muted, true);
  await page.click('#game-sound');
  await page.waitForFunction(() => window.__audio[0].state === 'running');
  await page.goto(`${URL}#/m/b/theory`);
  assert.equal(await page.locator('#h-weak').count(), 1);
});

test('Chờ tôi đọc xong: no reading time, the question waits for an answer', async () => {
  const page = await gamePage();
  assert.equal(await page.textContent('#game-untimed-hint'), 'Không giới hạn thời gian đọc: xe dừng trước vạch tới khi bạn bấm Đi ngay.');
  await page.check('#game-untimed');
  assert.equal((await storageOf(page, 'lms:b:game')).untimed, true);
  await start(page);
  const q = await boardQuestion(page);
  assert.equal(await page.locator('#game-read').count(), 0);
  await page.waitForTimeout(5000);
  assert.equal(await page.locator('.game-verdict').count(), 0, 'not answered by itself');
  await page.click('#game-go');
  await page.waitForSelector('.game-verdict');
  assert.equal(await page.textContent('.game-verdict'), rightGate(q) === 2 ? '✓ Đúng +100' : '✕ Sai, đây là đáp án đúng');
});

test('three wrong answers end the run: Vì sao sai? explains each with Hỏi Google, Kỷ lục stays after a reload, Câu hay sai counts them', async () => {
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026' } });
  await start(page);
  await answer(page, true);
  const missed = [];
  for (let i = 0; i < 3; i += 1) missed.push(await answer(page, false));
  await page.waitForSelector('#game-again', { timeout: 5000 });
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-h');
  const text = await page.textContent('.game-over');
  assert.match(text, /Hết lượt[\s\S]*Hết mũ bảo hiểm\.[\s\S]*✓ Kỷ lục mới[\s\S]*Đúng 1\/4[\s\S]*Chuỗi dài nhất/);
  assert.equal(await page.textContent('#game-h'), 'Hết lượt');
  assert.ok(await firstIs(page, '.game-over'), 'Về trò chơi comes first on the end screen');
  assert.equal(await page.locator('.game-confetti').count(), 0);
  assert.equal(await page.locator('.game-miss').count(), 3);
  assert.deepEqual(await page.$$eval('.game-miss .q-text', (nodes) => nodes.map((n) => n.textContent)), missed.map((q) => q.text));
  assert.equal(await page.locator('.game-miss a[href*="google.com/"][target="_blank"]').count(), 3);
  assert.equal(await page.locator('.game-miss .explain').count(), missed.filter((q) => q.explain).length);
  assert.equal(await page.locator('.game-miss .verdict').count(), 6);
  assert.deepEqual(await page.$$eval('.game-miss .game-judged', (nodes) => nodes.map((n) => n.textContent)), missed.map((q) => `Bảng hiện đáp án ${q.shown}, bạn chọn ✓ Đúng.`));
  assert.ok(await page.isVisible('#tail'), 'the footer is back');
  assert.equal(await page.locator('#ask-google').count(), 0, 'no repeated id');
  assert.deepEqual((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((v) => v.id), []);
  const { best } = await storageOf(page, 'lms:b:game');
  assert.ok(best >= 100);
  await page.reload();
  await page.waitForSelector('#game-start');
  assert.match(await page.textContent('.game-best'), new RegExp(`Kỷ lục ${best}`));
  await page.goto(`${URL}#/m/b/weak`);
  await page.waitForSelector('#h-weaklist');
  assert.match(await page.textContent('#h-weaklist'), /Câu hay sai \(3\)/);
  assert.deepEqual(page.errors, []);
});

test('a wrong critical question under a rule set with critical fails ends the run at once', async () => {
  const critical = QUESTIONS.find((q) => q.critical);
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt12-2025', 'lms:b:drill': weakDrill(critical.id, wrongOf(critical)) } });
  assert.match(await page.textContent('.game-start'), /Sai câu điểm liệt là hết lượt ngay\./);
  await start(page);
  const q = await boardQuestion(page);
  assert.equal(q.id, critical.id, 'the weak question comes first');
  assert.match(await page.textContent('.game-board'), /⚠ Điểm liệt/);
  await page.keyboard.press(String(wrongGate(q)));
  await page.keyboard.press(String(wrongGate(q)));
  await page.waitForSelector('#game-again', { timeout: 5000 });
  assert.match(await page.textContent('.game-reason'), new RegExp(`Sai câu điểm liệt \\(câu ${q.id}\\): ở bài thi thật là trượt\\.`));
});

test('Dừng chạy ends the run from the pause screen', async () => {
  const page = await gamePage();
  await start(page);
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
  assert.match(await page.textContent('.game-reason'), /Bạn đã dừng chạy\./);
  assert.equal(await page.textContent('#game-h'), 'Đã dừng');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-h', 'the end heading has the focus');
  assert.equal(await page.locator('.game-facts .fact').count(), 3, 'a first run with 0 points has no Kỷ lục tile');
  assert.doesNotMatch(await page.textContent('.game-facts'), /Kỷ lục/);
  await page.click('#game-again');
  await page.waitForSelector('.game-play');
  assert.equal(await page.getAttribute('#game-lives', 'aria-label'), 'Còn 3 mũ bảo hiểm');
});

test('a run on a map adds its right answers to the total, keeps the map Kỷ lục and names the Gara item it opens', async () => {
  const page = await gamePage({ hash: '#/m/b/game/lang-que', storage: { 'lms:b:pick': 'tt108-2026', 'lms:b:game': { best: 5000, right: 49 } } });
  await start(page);
  await answer(page, true);
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
  assert.match(await page.textContent('.game-reason'), /Bạn đã dừng chạy\./);
  assert.deepEqual(await page.$$eval('.game-unlocked li', (nodes) => nodes.map((n) => n.textContent.trim())), ['Mở khóa: Xe ga']);
  assert.equal(await page.locator('.game-unlocked a[href="#/m/b/garage"]').count(), 1);
  assert.match(await page.textContent('.game-facts'), /✓ Kỷ lục mới/, 'the map\'s own Kỷ lục, not the module\'s 5.000');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:game')));
  assert.equal(saved.right, 50);
  assert.equal(saved.best, 5000);
  assert.ok(saved.maps['lang-que'].best > 0 && saved.maps['lang-que'].cleared === false);
  assert.deepEqual(page.errors, []);
});

test('reduced motion still plays, and nothing scrolls sideways at 320 px', async () => {
  const page = await gamePage({ reducedMotion: 'reduce', viewport: { width: 320, height: 640 } });
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(await sideways(), 0, 'start screen');
  await start(page);
  await answer(page, true);
  assert.equal(await sideways(), 0, 'run');
  await page.evaluate(() => { document.getElementById('game-score').textContent = '99.999'; document.getElementById('game-mult').textContent = '×3'; document.getElementById('game-level').textContent = 'Mức 10'; });
  assert.equal(await sideways(), 0, 'a 5-digit score and Mức 10 fit at 320 px');
  assert.ok(await page.$eval('#game-level', (node) => node.getClientRects().length === 1), 'Mức 10 stays on one line');
  const box = await page.locator('#game-board').boundingBox();
  const field = await page.locator('#game-field').boundingBox();
  assert.ok(box.height <= field.height * 0.6 + 1, 'the board takes at most 60% of the field');
  const buttons = await page.$$eval('.game-option, #game-pause, #game-sound', (nodes) => nodes.map((n) => n.getBoundingClientRect().height));
  assert.ok(buttons.every((h) => h >= 44), 'every control is at least 44 px tall');
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
  await page.click('#game-again');
  const go = await page.waitForSelector(BOARD);
  assert.ok(await go.$eval('.lbl', (n) => n.getBoundingClientRect().width <= 1), 'Đi ngay is an icon at 320 px');
  assert.equal(await go.evaluate((n) => n.textContent), 'Đi ngay', 'and keeps its name');
  assert.ok(await page.$eval('.game-board-head', (head) => head.getBoundingClientRect().height <= document.getElementById('game-go').getBoundingClientRect().height + 1), 'the board head stays on one line');
  await page.$eval('.game-board-head', (head) => {
    head.querySelector('h2').textContent = 'Câu 20';
    head.querySelector('h2').insertAdjacentHTML('afterend', '<span class="tag crit">⚠ Điểm liệt</span>');
    head.querySelector('#game-go').outerHTML = '<p class="game-verdict ok">✓ Đúng +245 · Mức 5</p>';
  });
  const head = await page.$eval('.game-board-head', (node) => {
    const lines = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getClientRects().length; };
    const [title, tag, verdict] = ['h2', '.tag', '.game-verdict'].map((s) => node.querySelector(s));
    return { labels: [title, tag].map((el) => el.getClientRects().length === 1 && el.getBoundingClientRect().height < 30), verdict: lines(verdict), under: verdict.getBoundingClientRect().top >= Math.max(title.getBoundingClientRect().bottom, tag.getBoundingClientRect().bottom) - 1 };
  });
  assert.deepEqual(head, { labels: [true, true], verdict: 1, under: true }, 'Câu 20 and ⚠ Điểm liệt stay whole, the verdict takes one line of its own under them');
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
  assert.equal(await sideways(), 0, 'end screen');
  assert.deepEqual(page.errors, []);
});

const lengthOf = (q) => q.text.length + q.options[lastWrong(q) - 1].length;
const LONGEST = [...QUESTIONS].sort((x, y) => lengthOf(y) - lengthOf(x))[0];
const LONGEST_IMAGE = QUESTIONS.filter((q) => q.image).sort((x, y) => lengthOf(y) - lengthOf(x))[0];

for (const [width, height] of [[390, 844], [320, 568]]) {
  test(`at ${width}×${height} the Đúng and Sai buttons are whole on screen for the longest question, with and without an image; the keys help is the touch line only`, async () => {
    for (const long of [LONGEST, LONGEST_IMAGE]) {
      const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026', 'lms:b:drill': weakDrill(long.id, wrongOf(long)) }, viewport: { width, height }, hasTouch: true, isMobile: true });
      assert.equal(await page.isVisible('.game-keys-board'), false, 'no keyboard help on a touch screen');
      assert.match(await page.textContent('.game-keys'), /chạm Đúng hay Sai để sang làn đó/);
      if (long === LONGEST) {
        assert.ok(await page.isVisible('#game-to-maps'));
        assert.ok(await firstIs(page, '.game-start'), 'Về trò chơi comes first on the start screen');
      }
      await start(page);
      const q = await boardQuestion(page);
      assert.equal(q.id, long.id);
      if (q.image) await page.locator('.game-q-img').evaluate((img) => img.decode());
      await page.waitForTimeout(100);
      const whole = () => page.$$eval('.game-option', (nodes) => nodes.map((n) => { const box = n.getBoundingClientRect(); const board = document.getElementById('game-board').getBoundingClientRect(); return box.top >= Math.max(0, board.top) && box.bottom <= Math.min(innerHeight, board.bottom) && box.left >= 0 && box.right <= innerWidth; }));
      assert.deepEqual(await whole(), [true, true], `${q.id}: Đúng and Sai whole on screen and in the board`);
      assert.equal(await page.evaluate(() => document.scrollingElement.scrollTop), 0, 'the page does not scroll');
      const shownSeen = await page.$eval('.game-shown-text', (node) => { const box = node.getBoundingClientRect(); const area = node.closest('.game-answer').getBoundingClientRect(); return box.top >= area.top - 1 && box.top < area.bottom - 16 && area.bottom <= document.querySelector('.game-options').getBoundingClientRect().top; });
      assert.ok(shownSeen, 'the judged option always shows, right above the buttons');
      const board = await page.$eval('#game-board', (node) => node.getBoundingClientRect().height / document.getElementById('game-field').getBoundingClientRect().height);
      assert.ok(board <= 0.6 + 0.01, `the board leaves the road at least 40% of the field (${board})`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-board-${width}-${q.image ? 'image' : 'long'}.png`) });
      await page.keyboard.press(String(wrongGate(q)));
      await page.keyboard.press(String(wrongGate(q)));
      await page.waitForSelector('.game-verdict');
      assert.deepEqual(await whole(), [true, true], 'and with the verdict');
      const fix = await page.$eval('.game-fix', (node) => { const box = node.getBoundingClientRect(); const text = node.parentElement.getBoundingClientRect(); return box.top < text.bottom - 16 && box.bottom > text.top + 16; });
      assert.ok(fix, 'the right option scrolls into view');
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-board-${width}-${q.image ? 'image' : 'long'}-verdict.png`) });
      assert.deepEqual(page.errors, []);
      await page.context().close();
    }
  });
}

test('from 700 px up the question image sits to the right of the question text', async () => {
  const sign = QUESTIONS.find((q) => q.image && q.options.length === 2);
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026', 'lms:b:drill': weakDrill(sign.id, wrongOf(sign)) }, viewport: { width: 1024, height: 768 } });
  await start(page);
  assert.equal((await boardQuestion(page)).id, sign.id);
  await page.locator('.game-q-img').evaluate((img) => img.decode());
  const box = (selector) => page.$eval(selector, (el) => el.getBoundingClientRect().toJSON());
  const [img, text, shown] = [await box('.game-q-img'), await box('.game-q-text'), await box('.game-shown')];
  assert.ok(img.left >= text.right && img.top < text.bottom, 'the image is right of the question text');
  assert.ok(shown.top >= text.bottom - 1, 'the shown option is under them');
  assert.deepEqual(page.errors, []);
});

test('a run that clears a map ends as Về đích! with a fanfare and confetti, and Bản đồ tiếp opens the next map', async () => {
  const page = await gamePage({ hash: '#/m/a1/game/lang-que', storage: { 'lms:a1:pick': 'tt108-2026' } });
  await page.clock.install();
  await start(page);
  for (let i = 0; i < 10; i += 1) {
    const reach = page.waitForSelector(BOARD, { timeout: 60000 });
    await page.clock.runFor(5000);
    await reach;
    await answer(page, true, A1);
  }
  await page.clock.runFor(3000);
  await page.waitForSelector('#game-again');
  assert.equal(await page.textContent('#game-h'), 'Về đích!');
  assert.match(await live(page), /^Về đích! /);
  assert.equal(await page.locator('.game-confetti[aria-hidden="true"]').count(), 1);
  assert.match(await page.textContent('.game-facts'), /\d+Điểm/);
  const next = page.locator('a.btn.primary[href="#/m/a1/game/deo-nui"]');
  assert.match(await next.textContent(), /Bản đồ tiếp: Đèo núi/);
  assert.equal(await page.getAttribute('#game-again', 'class'), '');
  await next.click();
  await page.waitForSelector('#game-start');
  assert.match(await page.textContent('.crumbs'), /Đèo núi/);
  assert.deepEqual(page.errors, []);
});

/** Run the fake clock until the board asks, then answer it right or wrong. */
async function answerOnClock(page, right, bank = QUESTIONS) {
  const reach = page.waitForSelector(BOARD, { timeout: 60000 });
  await page.clock.runFor(5000);
  await reach;
  return answer(page, right, bank);
}

test('a combo that comes with a level-up shows both on the flash; the verdict and Mức name the new level and are read out', async () => {
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026' } });
  await page.clock.install();
  await start(page);
  for (const right of [true, false, true, true]) await answerOnClock(page, right);
  await answerOnClock(page, true);
  assert.equal(await page.textContent('#game-flash'), 'Chuỗi 3! ×2 · Mức 2');
  assert.match(await page.textContent('.game-verdict'), /^✓ Đúng \+\d+ · Mức 2$/);
  assert.match(await live(page), /^✓ Đúng \+\d+ · Mức 2\. Chuỗi 3! ×2$/);
  assert.equal(await page.textContent('#game-level'), 'Mức 2');
  assert.equal(await page.textContent('#game-mult'), '×2');
  assert.deepEqual(page.errors, []);
});

test('reaching the map target mid-run flashes Về đích! ✓, and the end screen keeps Về đích! with the reason after a later loss', async () => {
  const page = await gamePage({ hash: '#/m/a1/game/lang-que', storage: { 'lms:a1:pick': 'tt108-2026', 'lms:a1:game': { best: 0, maps: { 'lang-que': { best: 100, cleared: false } } } } });
  await page.clock.install();
  await start(page);
  await answerOnClock(page, true, A1);
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
  assert.equal(await page.textContent('#game-h'), 'Đã dừng', 'short of the target');
  assert.match(await page.textContent('.game-facts'), /✓ Kỷ lục mớitrước: 100/, 'the new record names the one it beat');
  await page.click('#game-again');
  await page.waitForSelector('.game-play');
  let flashed = '';
  let score = 0;
  for (let i = 0; i < 10 && flashed !== 'Về đích! ✓ +200'; i += 1) {
    score = Number((await page.textContent('#game-score')).replace(/\./g, ''));
    await answerOnClock(page, true, A1);
    flashed = await page.textContent('#game-flash');
  }
  assert.equal(flashed, 'Về đích! ✓ +200');
  assert.match(await page.getAttribute('#game-flash', 'class'), /finish/);
  const points = Number((await page.textContent('.game-verdict')).match(/\+(\d+)/)[1]);
  assert.equal(Number((await page.textContent('#game-score')).replace(/\./g, '')), score + points + 200, 'the bonus lands on the score, not on the verdict');
  assert.equal(await page.textContent('#game-goal'), 'Đích ✓ · đường thưởng');
  assert.equal(await page.locator('#game-again').count(), 0, 'mid-run, before the last question');
  assert.match(await live(page), /\. Về đích! \+200 điểm$/);
  await page.clock.runFor(1500);
  assert.ok(await page.isVisible('#game-flash'), 'the finish pill stays 2 s');
  await page.clock.runFor(700);
  assert.equal(await page.isVisible('#game-flash'), false);
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.waitForSelector('#game-again');
  assert.equal(await page.textContent('#game-h'), 'Về đích!');
  assert.match(await page.textContent('.game-reason'), /Bạn đã dừng chạy\./);
  assert.equal(await page.locator('.game-confetti').count(), 1);
  assert.deepEqual(page.errors, []);
});

test('a combo on the answer that reaches the target shows both on the finish flash', async () => {
  const page = await gamePage({ hash: '#/m/a1/game/lang-que', storage: { 'lms:a1:pick': 'tt108-2026' } });
  await page.clock.install();
  await start(page);
  for (const right of [true, true, false, true, true, true, true, true]) await answerOnClock(page, right, A1);
  assert.equal(await page.isVisible('#game-flash'), false, 'one right answer short of the target');
  await answerOnClock(page, true, A1);
  assert.equal(await page.textContent('#game-flash'), 'Chuỗi 6! ×3 · Về đích! ✓ +200');
  assert.match(await page.getAttribute('#game-flash', 'class'), /finish/);
  const pill = await page.$eval('#game-flash', (node) => { const box = node.getBoundingClientRect(); const field = node.parentElement.getBoundingClientRect(); return box.left >= field.left && box.right <= field.right; });
  assert.ok(pill, 'the longer finish pill stays inside the field');
  assert.deepEqual(page.errors, []);
});

test('↑ is Đi ngay; a 40 px drag on the road changes lane; on a phone a tap on the road goes', async () => {
  const page = await gamePage();
  await start(page);
  await boardQuestion(page);
  const field = await page.locator('#game-field').boundingBox();
  const [x, y] = [field.x + field.width / 2, field.y + field.height - 20];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y);
  await page.mouse.up();
  assert.match(await live(page), /^Làn Đúng$/);
  await page.keyboard.press('ArrowUp');
  await page.waitForSelector('.game-verdict');
  const phone = await gamePage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  assert.match(await phone.textContent('.game-keys'), /chạm lần nữa hoặc chạm mặt đường để đi ngay/);
  await start(phone);
  const q = await boardQuestion(phone);
  const road = await phone.locator('#game-field').boundingBox();
  await phone.touchscreen.tap(road.x + road.width / 2, road.y + road.height - 20);
  await phone.waitForTimeout(300);
  assert.equal(await phone.locator('.game-verdict').count(), 0, 'a tap on the road before a pick does nothing');
  await phone.tap(`[data-option="${rightGate(q)}"]`);
  await phone.mouse.move(road.x + road.width / 2, road.y + road.height - 20);
  await phone.mouse.down();
  await phone.mouse.move(road.x + road.width / 2 + (rightGate(q) === 1 ? 40 : -40), road.y + road.height - 20);
  await phone.mouse.up();
  assert.equal(await phone.locator('.game-option.picked').count(), 0, 'a swipe forgets the pick');
  await phone.touchscreen.tap(road.x + road.width / 2, road.y + road.height - 20);
  await phone.waitForTimeout(300);
  assert.equal(await phone.locator('.game-verdict').count(), 0, 'so a road tap after it does nothing');
  await phone.tap(`[data-option="${rightGate(q)}"]`);
  await phone.touchscreen.tap(road.x + road.width / 2, road.y + road.height - 20);
  await phone.waitForSelector('.game-verdict.ok');
  assert.deepEqual([...page.errors, ...phone.errors], []);
});

test('at 390 and 320 px the crumbs of a long map name show whole, wrapping instead of scrolling sideways', async () => {
  const crumbsAt = async (width) => {
    const page = await gamePage({ hash: '#/m/b/game/dai-lo', viewport: { width, height: 844 } });
    assert.match(await page.textContent('.crumbs'), /Trò chơi › Đại lộ biển báo/);
    const crumbs = await page.$eval('.crumbs', (node) => ({ wide: node.scrollWidth - node.clientWidth, lines: Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight)) }));
    assert.ok(crumbs.wide <= 0, `no sideways scroll at ${width} px`);
    assert.deepEqual(page.errors, []);
    return crumbs.lines;
  };
  assert.equal(await crumbsAt(390), 1);
  assert.ok(await crumbsAt(320) > 1, 'wraps at 320 px');
});

/** On the fake clock, ride from the answer into the cruise, where the ổ gà shows in the bike's lane; `dodge` steers out of it; ride on until it reaches the bike. */
async function meetPothole(page, dodge) {
  await page.clock.runFor(1600);
  const lane = Number((await live(page)).match(/^Ổ gà ở làn (\d)$/)[1]);
  assert.equal(await page.locator('.game-option').count(), 0, 'between two questions');
  const score = Number((await page.textContent('#game-score')).replace(/\./g, ''));
  if (dodge) await page.keyboard.press(lane === 1 ? 'ArrowRight' : 'ArrowLeft');
  await page.clock.runFor(2500);
  return score;
}

const scoreOf = async (page) => Number((await page.textContent('#game-score')).replace(/\./g, ''));

test('between two questions an ổ gà comes in the bike\'s lane and is read out; hitting it costs 50 points and a step of the streak, steering away dodges it', async () => {
  const page = await gamePage({ random: 0, storage: { 'lms:b:pick': 'tt108-2026' } });
  await page.clock.install();
  await start(page);
  await answerOnClock(page, true);
  const before = await meetPothole(page, false);
  assert.equal(await live(page), 'Vấp ổ gà −50 điểm, mất chuỗi');
  assert.equal(await scoreOf(page), before - 50);
  for (let i = 0; i < 2; i += 1) {
    await answerOnClock(page, true);
    const kept = await meetPothole(page, true);
    assert.equal(await live(page), 'Đã né ổ gà');
    assert.equal(await scoreOf(page), kept);
  }
  await answerOnClock(page, true);
  assert.equal(await page.textContent('#game-mult'), '×2');
  await meetPothole(page, false);
  assert.equal(await live(page), 'Vấp ổ gà −50 điểm, chuỗi giảm');
  assert.equal(await page.textContent('#game-mult'), '');
  assert.equal(await page.getAttribute('#game-lives', 'aria-label'), 'Còn 3 mũ bảo hiểm', 'no helmet lost on the road');
  assert.deepEqual(page.errors, []);
});

test('a level reached on a wrong answer flashes nothing, though Mức rises and the verdict names it', async () => {
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026' } });
  await page.clock.install();
  await start(page);
  for (const right of [true, true, false, true]) await answerOnClock(page, right);
  await answerOnClock(page, false);
  assert.equal(await page.isVisible('#game-flash'), false);
  assert.match(await page.textContent('.game-verdict'), /^✕ Sai, đáp án này sai · Mức 2$/);
  assert.equal(await page.textContent('#game-level'), 'Mức 2');
  assert.deepEqual(page.errors, []);
});

for (const width of [390, 320]) {
  test(`at ${width} px the HUD holds 12.345 ×3 Mức 10 ⚑ 19/20, pause and sound on one row, and the field keeps its size`, async () => {
    const page = await gamePage({ viewport: { width, height: 700 }, hasTouch: true, isMobile: true });
    await start(page);
    await boardQuestion(page);
    const field = () => page.$eval('#game-field', (node) => node.getBoundingClientRect().height);
    const size = await field();
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      document.getElementById('game-score').textContent = '12.345';
      document.getElementById('game-mult').textContent = '×3';
      document.getElementById('game-level').textContent = 'Mức 10';
      const goal = document.getElementById('game-goal');
      goal.innerHTML = goal.innerHTML.replace('0/20', '19/20');
    });
    assert.equal(await page.$eval('.game-hud', (node) => node.innerText.replace(/\s+/g, ' ').trim()), '12.345 ×3 Mức 10 Đích 19/20');
    const hud = await page.$eval('.game-hud', (node) => {
      const box = node.getBoundingClientRect();
      const kids = [...node.children].map((child) => child.getBoundingClientRect());
      return { height: box.height, inside: kids.every((kid) => kid.left >= box.left - 0.5 && kid.right <= box.right + 0.5), lines: [...node.querySelectorAll('p')].every((p) => p.getClientRects().length === 1), buttons: [...node.querySelectorAll('button')].map((b) => [b.getBoundingClientRect().width, b.getBoundingClientRect().height, b.getAttribute('aria-label')]) };
    });
    assert.ok(hud.height <= 45, `one 44 px row, not ${hud.height}`);
    assert.ok(hud.inside && hud.lines, 'nothing spills out or wraps');
    assert.deepEqual(hud.buttons, [[44, 44, 'Tạm dừng'], [44, 44, 'Âm thanh']]);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
    assert.equal(await field(), size, 'the canvas never changes size mid-run');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-hud-${width}.png`), clip: { x: 0, y: 0, width, height: 160 } });
    assert.deepEqual(page.errors, []);
  });
}

for (const width of [521, 641, 1024, 1440]) {
  test(`at ${width} px the HUD stays one row with pause and sound as icons, from the start to 12.345 ×3 Mức 10 and the goal reached`, async () => {
    const page = await gamePage({ viewport: { width, height: 900 } });
    await start(page);
    await boardQuestion(page);
    const measure = () => page.evaluate(() => {
      const hud = document.querySelector('.game-hud').getBoundingClientRect();
      const field = document.getElementById('game-field').getBoundingClientRect();
      return { hud: hud.height, field: [field.width, field.height] };
    });
    const before = await measure();
    assert.deepEqual(await page.$$eval('.game-hud button', (nodes) => nodes.map((b) => [b.getBoundingClientRect().width, b.getBoundingClientRect().height, b.getAttribute('aria-label'), b.querySelector('.lbl').getBoundingClientRect().width])), [[44, 44, 'Tạm dừng', 0], [44, 44, 'Âm thanh', 0]], 'icon-only, names kept');
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      document.getElementById('game-score').textContent = '12.345';
      document.getElementById('game-mult').textContent = '×3';
      document.getElementById('game-level').textContent = 'Mức 10';
      const goal = document.getElementById('game-goal');
      goal.innerHTML = goal.innerHTML.replace('0/20', '✓<span class="sr-only"> · đường thưởng</span>');
    });
    assert.equal(await page.textContent('#game-goal'), 'Đích ✓ · đường thưởng', 'the bonus road is still read out');
    assert.deepEqual(await measure(), before, 'the HUD and the field keep their size');
    assert.ok(await page.$eval('.game-hud', (node) => [...node.children].every((kid) => kid.getBoundingClientRect().right <= node.getBoundingClientRect().right + 0.5) && [...node.querySelectorAll('p')].every((p) => p.getClientRects().length === 1)), 'nothing spills out or wraps');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-hud-${width}.png`), clip: { x: 0, y: 0, width, height: 160 } });
    assert.deepEqual(page.errors, []);
  });
}

test('Chờ tôi đọc xong puts nothing on the road', async () => {
  const page = await gamePage({ random: 0, storage: { 'lms:b:game': { untimed: true } } });
  await page.clock.install();
  await start(page);
  await answerOnClock(page, true);
  await page.clock.runFor(4000);
  assert.doesNotMatch(await live(page), /ổ gà/i);
  assert.deepEqual(page.errors, []);
});
