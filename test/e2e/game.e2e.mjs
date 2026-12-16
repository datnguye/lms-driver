import { AxeBuilder } from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { gameStats, nextLocked, remaining, ruleText } from '../../src/web/features/garage/business/game-unlocks.js';
import { SIGNS, boardTruth, course, freeze, judgeGate, obey } from './drive.mjs';
import { launchQuiet } from './quiet.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = String(Number(process.env.E2E_PORT ?? 4399) + 1);
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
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
  browser = await launchQuiet();
});

after(async () => {
  await browser.close();
  server.kill();
});

/** A fresh browser on the game page, on a fake clock the tests run on; `storage` is put into localStorage before the app starts; `Math.random` always gives `random` (0.99: the signs in the order of the data, the plan is fixed); `signs` replaces Bộ câu biển báo (a status: it cannot be read). */
async function gamePage({ storage = {}, ads = false, hash = GAME, random = 0.99, signs = null, ...options } = {}) {
  const context = await browser.newContext(options);
  await context.clock.install();
  if (ads) await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', ads: ADS } }));
  if (signs) await context.route('**/signs.json', (route) => route.fulfill(typeof signs === 'number' ? { status: signs } : { json: signs }));
  await context.route(/googlesyndication\.com/, (route) => route.abort());
  await context.addInitScript(`${AUDIO_SPY} Math.random = () => ${random}; if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(${JSON.stringify(storage)})) localStorage.setItem(k, JSON.stringify(v)); }`);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(URL + hash);
  await page.waitForSelector('.loading', { state: 'detached' });
  await freeze(page);
  return Object.assign(page, { errors });
}

/** The axe (WCAG 2.2 AA) rules the page breaks; axe waits on timers, so the clock flows while it reads the page. */
async function axeViolations(page) {
  await page.clock.resume();
  const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  await freeze(page);
  return violations.map((v) => v.id);
}

/** The sign on the board once it shows (see `boardTruth`). */
async function boardSign(page) {
  await page.waitForSelector(BOARD, { timeout: 5000 });
  return boardTruth(page);
}

const wrongGate = ({ truth }) => 3 - truth;
const storageOf = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const live = (page) => page.textContent('#live');
const audioState = (page) => page.evaluate(() => window.__audio[0]?.state ?? 'none');

async function start(page) {
  await page.click('#game-start');
  await page.waitForSelector('.game-play');
}

const B12 = course('b', 'tt12-2025');
const B108 = course('b', 'tt108-2026');
const A1_GAME = course('a1', 'tt12-2025');

/** Drive (obeying every command) to the next Đúng/Sai gate. */
const toGate = (page, learner = B12) => obey(page, learner, { done: (now) => now.gate });

/** Drive to the next gate and judge its statement right or wrong with key 1 (Đúng) or 2 (Sai) pressed twice (pick, then go); returns what the board showed. */
async function answer(page, right, learner = B12) {
  await toGate(page, learner);
  const q = await boardSign(page);
  const key = String(right ? q.truth : wrongGate(q));
  await page.keyboard.press(key);
  await page.keyboard.press(key);
  await page.waitForSelector('.game-verdict');
  return q;
}

/** Everything the live region says from now on, in order. */
async function listen(page) {
  await page.evaluate(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById('live').textContent)).observe(document.getElementById('live'), { childList: true, characterData: true, subtree: true }); });
  return () => page.evaluate(() => window.__said);
}

async function stopRun(page) {
  await page.keyboard.press('Escape');
  await page.click('#game-stop');
  await page.clock.runFor(50);
  await page.waitForSelector('#game-again');
}
const firstIs = (page, selector) => page.$eval(selector, (node) => node.firstElementChild.matches('.back-row') && Boolean(node.firstElementChild.querySelector('a[href$="/play"]')));

const tall = (page, selector) => page.$$eval(selector, (nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().height)));

test('the module hub and Lý thuyết link to Trò chơi, which opens Chạy Bằng Lái: the road test of the rule set, Điểm thi, the car; no ads and no Hộp hỏi ý there', async () => {
  const page = await gamePage({ ads: true, hash: '#/m/b' });
  assert.ok(await page.isVisible('dialog#consent[open]'), 'Hộp hỏi ý shows on the hub');
  assert.equal(await page.locator('.hub-stats a[href="#/m/b/play"]').count(), 1);
  await page.evaluate(() => { location.hash = '#/m/b/play'; });
  await page.waitForSelector('#play-game');
  assert.equal(await page.locator('dialog#consent[open], .ad-slot').count(), 0);
  assert.match(await page.textContent('#play-game'), /Lái bài thi đường trường: làm theo lệnh của sát hạch viên/);
  await page.click('#play-game');
  await page.waitForSelector('#game-start');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-start', 'Bắt đầu chạy has the focus');
  assert.match(await page.textContent('.crumbs'), /Hạng B › Trò chơi › Chạy Bằng Lái/);
  assert.equal(await page.locator('dialog#consent[open], .ad-slot').count(), 0);
  const intro = await page.textContent('.game-start');
  assert.match(intro, /Thi đường trường theo Thông tư 12\/2025\/TT-BCA Phụ lục IV mục C\.II/);
  assert.match(intro, /Điểm thi thang 100, đạt từ 80\./);
  assert.match(intro, /Điểm thi bắt đầu 100, đạt từ 80; mỗi lỗi trừ đúng số điểm của bảng lỗi; dưới 80 hay bị đình chỉ là hết lượt, như thi thật\./);
  assert.equal(await page.getAttribute('.game-rules', 'open'), null, 'Luật chơi starts folded');
  await page.click('.game-rules > summary');
  assert.deepEqual([await page.isVisible('.game-keys-board'), await page.isVisible('.game-keys-touch')], [true, false], 'a mouse: the keyboard line only');
  assert.match(intro, /sai trừ 5 Điểm thi \(luật trò chơi\)/);
  assert.match(intro, /Xe của bạn: Ô tô con/);
  assert.match(intro, /Về đích khi đúng 10 câu trong một lượt/);
  assert.equal(await page.isChecked('input[name="gearbox"][value="manual"]'), true);
  assert.equal(await page.getAttribute('.game-map[href="#/m/b/game/pho-co"]', 'aria-current'), 'page');
  await page.click('.game-start .back-row a[href="#/m/b/play"]');
  await page.waitForSelector('#play-game');
  await page.goto(`${URL}#/m/b/theory`);
  await page.click('[data-consent="reject"]');
  await page.click('.weak-card a[href="#/m/b/play"]');
  await page.waitForSelector('#play-game');
  await page.goto(`${URL}${GAME}`);
  await page.waitForSelector('#game-start');
  assert.deepEqual(await axeViolations(page), []);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('a map draws only its group of signs, a locked or unknown map shows Chọn bản đồ', async () => {
  const page = await gamePage({ hash: '#/m/b/game/lang-que' });
  assert.match(await page.textContent('.crumbs'), /Trò chơi › Làng quê/);
  await start(page);
  await toGate(page);
  assert.equal((await boardSign(page)).sign.group, 'giao-nhau', 'the first sign is of the map');
  for (const hash of ['#/m/b/game/cao-toc', '#/m/b/game/nowhere']) {
    await page.goto(`${URL}${hash}`);
    await page.waitForSelector('.game-maps');
    assert.equal(await page.locator('#game-start').count(), 0, hash);
    assert.match(await page.textContent('.game-map.is-locked'), /Về đích 3 bản đồ khác để mở \(còn 3\)/);
  }
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

for (const [id, vehicle, gears, words] of [['b', 'Ô tô con', true, ['Số −', 'Số +']], ['a1', 'Xe máy, không số', false, ['Chậm', 'Nhanh']], ['ce', 'Xe kéo rơ moóc', true, ['Số −', 'Số +']]]) {
  test(`hạng ${id.toUpperCase()} drives a ${vehicle}: the start screen says so, the dashboard and control bar fit its gearbox`, async () => {
    const page = await gamePage({ hash: `#/m/${id}/game` });
    assert.match(await page.textContent('.game-vehicle'), new RegExp(`Xe của bạn: ${vehicle}`));
    assert.equal(await page.locator('input[name="gearbox"]').count(), gears ? 2 : 0);
    if (id === 'a1') assert.match(await page.textContent('.game-start'), /Hạng này không thi đường trường: bạn lái đường của trò chơi/);
    await start(page);
    assert.equal(await page.locator('#game-gear').count(), gears ? 1 : 0);
    if (gears) assert.equal(await page.textContent('#game-gear'), 'N');
    assert.deepEqual(await page.$$eval('[data-act^="gear"]', (nodes) => nodes.map((n) => n.textContent.trim())), words);
    assert.equal(await page.getAttribute('#game-exam', 'aria-label'), id === 'ce' ? 'Điểm thi 20 trên 20, đạt từ 15' : 'Điểm thi 100 trên 100, đạt từ 80');
    assert.deepEqual(page.errors, []);
    await page.context().close();
  });
}

test('the gearbox picked on the start screen is the one of sa hình, and số tự động drives P and D', async () => {
  const page = await gamePage();
  await page.check('input[name="gearbox"][value="automatic"]');
  await page.waitForSelector('input[name="gearbox"][value="automatic"]:checked');
  assert.equal(await storageOf(page, 'lms:b:gearbox'), 'automatic');
  await start(page);
  assert.equal(await page.textContent('#game-gear'), 'P');
  await page.keyboard.press('ArrowUp');
  await page.clock.runFor(200);
  assert.equal(await page.textContent('#game-gear'), 'D');
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the start command: the bubble names it verbatim with the metres left and a first-time tip, the buttons it needs show, and doing it is clean; then a gear-up obeyed in time earns +50', async () => {
  const page = await gamePage();
  await start(page);
  const said = await listen(page);
  await page.clock.runFor(300);
  assert.ok(await page.$eval('#game-cmd', (node) => node.classList.contains('new')), 'a new command pops in');
  assert.match(await page.textContent('#game-cmd'), /Sát hạch viên\s*Xuất phát\s*còn 30 giây\s*Bấm Thắt dây, xi nhan ◁, Phanh tay \(nhả\) rồi Số \+ tới số 3; vào làn rồi tắt xi nhan\./);
  assert.deepEqual(await page.$$eval('#game-context button', (nodes) => nodes.map((n) => n.textContent.replace(/^\w\s?/, '').trim())), ['Thắt dây', 'Nhả phanh tay']);
  await page.click('[data-act="belt"]');
  await page.click('[data-act="blinker-left"]');
  await page.click('[data-act="handbrake"]');
  assert.equal(await page.getAttribute('[data-act="blinker-left"]', 'aria-pressed'), 'true');
  await page.clock.runFor(50);
  assert.match(await page.textContent('#game-cmd'), /Xi nhan ◁ đang bật/);
  for (let i = 0; i < 3; i += 1) await page.click('[data-act="gear-up"]');
  assert.equal(await page.locator('#game-context button').count(), 0, 'nothing more to do: the context buttons go');
  assert.deepEqual((await said()).slice(0, 4), ['Đã thắt dây an toàn', 'Xi nhan trái', 'Nhả phanh tay', 'Số 1']);
  await obey(page, B12, { skip: ['start'], done: (now) => now.gate });
  assert.ok((await said()).includes('✓ Xuất phát +50'));
  assert.equal(await page.textContent('#game-exam-score'), '100');
  await judgeGate(page, true);
  const command = await obey(page, B12, { done: (now) => now.cmd?.name === 'Tăng số, tăng tốc độ' });
  assert.ok(command.cmd.m > 95 && command.cmd.m <= 100, `${command.cmd.m} m: the 100 m of the rule set`);
  await page.keyboard.press('ArrowUp');
  await obey(page, B12, { done: (now) => !now.cmd });
  await page.waitForFunction(() => /✓ Tăng số, tăng tốc độ \+50/.test(document.getElementById('live').textContent));
  assert.equal(await page.textContent('#game-exam-score'), '100');
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('signs.json cannot be read: the games say so, the rest of the module still works', async () => {
  for (const hash of ['#/m/b/game', '#/m/b/daily', '#/m/b/race?map=pho-co']) {
    const page = await gamePage({ hash, signs: 404 });
    assert.match(await page.textContent('main'), /Chưa tải được bộ câu biển báo/, hash);
    assert.deepEqual(await axeViolations(page), []);
    await page.goto(`${URL}#/m/b/theory`);
    await page.waitForSelector('#start-exam');
    assert.deepEqual(page.errors, []);
    await page.context().close();
  }
});

test('the pictures of every sign of the run are asked for at the start, before any gate', async () => {
  const page = await gamePage();
  const asked = new Set();
  page.on('request', (request) => { if (/\/signs\/\d+\.webp$/.test(request.url())) asked.add(request.url()); });
  await start(page);
  await page.waitForTimeout(500);
  assert.equal(asked.size, 12);
  await page.context().close();
});

test('a gate: the sign and one statement about it, Đúng and Sai by key; nothing goes into Câu hay sai; a wrong answer takes 5 off the Điểm thi; the car waits while it is read', async () => {
  const page = await gamePage();
  await start(page);
  await toGate(page);
  const q = await boardSign(page);
  assert.equal(await page.isVisible('#game-cmd'), false, 'no command while a question is read');
  assert.equal(await live(page), `Câu 1. ${q.sign.look}. ${q.sign.statements[q.shown - 1].text} Đúng hay sai?`);
  const metres = await page.textContent('#game-metres');
  await page.clock.runFor(2000);
  assert.equal(await page.textContent('#game-metres'), metres, 'the car stands still at the gate');
  assert.equal(await page.getAttribute('#game-dash', 'class'), 'game-dash frozen', 'the dashboard dims while the car waits');
  assert.equal(await page.locator('.game-option.here').count(), 0, 'no gate chosen at first');
  await page.keyboard.press('ArrowRight');
  assert.equal(await live(page), 'Cổng Sai');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await live(page), 'Cổng Đúng');
  await page.keyboard.press(String(wrongGate(q)));
  assert.match(await live(page), /^Đã chọn (Đúng|Sai)\. Chọn lại để đi\.$/);
  assert.equal(await page.textContent('.game-option.picked .game-pick-hint .keys'), 'Chọn lại hoặc Space để đi');
  await page.keyboard.press(' ');
  await page.waitForSelector('.game-verdict');
  assert.equal(await page.textContent('.game-fix-text'), q.sign.why, 'a wrong judgement shows why');
  assert.equal(await page.getAttribute('.game-board .game-sign', 'alt'), q.sign.look, 'the alt says what is drawn');
  assert.ok((await live(page)).includes(`. Vì sao: ${q.sign.why.replace(/\.$/, '')}. Trừ 5 Điểm thi, còn 95`));
  assert.equal(await page.textContent('#game-exam-score'), '95');
  assert.equal(await storageOf(page, 'lms:b:drill'), null);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('a gate left alone until the reading time runs out is unanswered: wrong for the game', async () => {
  const page = await gamePage();
  await start(page);
  await toGate(page);
  const q = await boardSign(page);
  while (!(await page.$('.game-verdict'))) await page.clock.runFor(250);
  assert.equal(await page.textContent('.game-verdict'), q.truth === 1 ? '✕ Hết giờ, đáp án là Đúng' : '✕ Hết giờ, đáp án là Sai');
  assert.equal(await page.textContent('#game-exam-score'), '95');
  await page.clock.runFor(450);
  await page.click('#game-on');
  await stopRun(page);
  assert.match(await page.textContent('.game-judged'), /bạn chưa chọn\./);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the finish command is announced 50 m ahead, so the 5 m to signal right are reachable', async () => {
  const page = await gamePage();
  await start(page);
  await obey(page, B12, { right: (n) => n < 2 || n > 4, done: (now) => now.ahead });
  assert.match(await page.textContent('#game-cmd'), /Sát hạch viên · sắp tới\s*Kết thúc\s*sau \d+ m\s*Chuẩn bị bật xi nhan ▷ ngay khi có lệnh\./);
  assert.match(await live(page), /Sát hạch viên, sắp tới: Kết thúc\./);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('running a red light under Thông tư 12 takes 10 and the run goes on; Vì sao trừ điểm? names the verbatim fault, where, the metre and the source', async () => {
  const page = await gamePage();
  await start(page);
  await page.evaluate(() => { window.__flashes = []; new MutationObserver(() => window.__flashes.push(document.getElementById('game-flash').textContent)).observe(document.getElementById('game-flash'), { childList: true, characterData: true, subtree: true }); });
  await obey(page, B12, { skip: ['light'], done: (now) => now.cmd?.name === 'Người đi bộ qua đường' });
  assert.equal(await page.textContent('#game-exam-score'), '90');
  assert.ok((await page.evaluate(() => window.__flashes)).includes('−10 Vượt đèn đỏ'), 'the flash says what went wrong');
  await stopRun(page);
  assert.equal(await page.textContent('#game-h'), 'Đã dừng');
  const faults = await page.$$eval('.game-fault', (nodes) => nodes.map((n) => n.textContent));
  assert.equal(faults.length, 1);
  assert.match(faults[0], /^−10Vượt đèn đỏVi phạm quy tắc giao thông đường bộ, bị trừ 10 điểmĐèn tín hiệu giao thông · ở mét \d+/);
  assert.match(await page.textContent('#game-faults'), /Chữ của lỗi chép nguyên văn từ Thông tư 12\/2025\/TT-BCA Phụ lục IV mục C\.II/);
  assert.match(await page.textContent('.game-facts'), /90\/100Điểm thi/);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('running a red light under Thông tư 108 is a đình chỉ: the run ends as Đình chỉ with the verbatim fault', async () => {
  const page = await gamePage({ storage: { 'lms:b:pick': 'tt108-2026' } });
  await start(page);
  await obey(page, B108, { skip: ['light'] });
  await page.clock.runFor(3000);
  await page.waitForSelector('#game-again');
  assert.equal(await page.textContent('#game-h'), 'Đình chỉ');
  assert.equal(await page.textContent('.game-reason'), 'Vượt đèn đỏ: Vi phạm tín hiệu đèn điều khiển giao thông (đi qua ngã tư khi đèn tín hiệu màu đỏ), bị đình chỉ sát hạch.');
  assert.match(await page.textContent('#game-faults'), /Đình chỉVượt đèn đỏVi phạm tín hiệu đèn điều khiển giao thông/);
  assert.equal(await page.getAttribute('.game-exam-end', 'class'), 'game-exam-end ', 'no colour on a đình chỉ');
  assert.match(await page.textContent('.game-over'), /Lượt chơi, không phải bài thi thật/);
  assert.deepEqual(await axeViolations(page), []);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('Esc and a hidden tab pause the run: the car, the reading time and the questions stand still, and only Chạy tiếp goes on', async () => {
  const page = await gamePage();
  await start(page);
  await toGate(page);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#game-paused:not([hidden])');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-resume');
  assert.equal(await page.isVisible('#game-board'), false, 'the question is hidden while paused');
  assert.equal(await page.textContent('#game-paused p'), 'Xe và thời gian đọc đứng yên tới khi bạn chạy tiếp.');
  const focused = () => page.evaluate(() => document.activeElement.id);
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'game-stop');
  await page.keyboard.press('Tab');
  assert.equal(await focused(), 'game-resume', 'Tab from Dừng chạy stays in the dialog');
  assert.equal(await page.$eval('header.top', (node) => node.inert), true, 'the header is out of reach');
  assert.equal(await page.$eval('.game-controls', (node) => node.closest('[inert]') !== null), true, 'so are the controls');
  const bar = await page.getAttribute('#game-read', 'style');
  await page.clock.runFor(1000);
  assert.equal(await page.getAttribute('#game-read', 'style'), bar, 'the reading time does not run while paused');
  assert.deepEqual(await axeViolations(page), []);
  await page.click('#game-resume');
  assert.equal(await page.isVisible('#game-paused'), false);
  assert.ok(await page.isVisible('#game-board'), 'and back once going on');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForSelector('#game-paused:not([hidden])');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.clock.runFor(300);
  assert.ok(await page.isVisible('#game-paused'), 'never goes on by itself');
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  assert.equal(await page.$eval('header.top', (node) => node.inert), true, 'a re-render while paused keeps the new header out of reach');
  await page.evaluate(() => { location.hash = '#/m/b/play'; });
  await page.waitForSelector('#play-game');
  assert.equal(await page.locator('[inert]').count(), 0, 'leaving while paused frees the skip link and the rest');
  await page.context().close();
});

test('Back or a link during a run holds it paused with how to leave, Dừng chạy ends it and then Back leaves', async () => {
  const page = await gamePage();
  await start(page);
  const url = page.url();
  await page.evaluate(() => history.back());
  await page.waitForSelector('#game-leave-note:not([hidden])');
  assert.ok(await page.isVisible('#game-paused'));
  assert.equal(page.url(), url, 'Back stays on the run');
  await page.click('#game-resume');
  assert.equal(await page.isVisible('#game-leave-note'), false);
  await page.click('.crumbs a');
  await page.waitForSelector('#game-leave-note:not([hidden])');
  assert.ok(await page.isVisible('.game-play'), 'a link does not drop the run');
  assert.equal(page.url(), url);
  await page.click('#game-stop');
  await page.clock.runFor(50);
  await page.waitForSelector('#game-again');
  await page.waitForFunction(() => !history.state?.gameGuard);
  await page.context().close();
});

test('music starts on Bắt đầu chạy, past the silent switch, suspends on pause and on mute, and mute is remembered', async () => {
  const page = await gamePage();
  assert.equal(await audioState(page), 'none', 'no sound before the learner starts');
  await start(page);
  await page.waitForFunction(() => window.__audio[0]?.state === 'running');
  assert.equal(await page.evaluate(() => navigator.audioSession.type), 'playback', 'the iPhone silent switch does not mute the game');
  await page.evaluate(() => window.__audio[0].suspend());
  await page.waitForFunction(() => window.__audio[0].state === 'running', null, { timeout: 5000 });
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
  await page.context().close();
});

test('Chờ tôi đọc xong: no reading time, the gate waits for an answer', async () => {
  const page = await gamePage();
  assert.equal(await page.textContent('#game-untimed-hint'), 'Câu Đúng/Sai không giới hạn thời gian đọc; xe vẫn đứng chờ ở mọi cổng.');
  await page.check('#game-untimed');
  assert.equal((await storageOf(page, 'lms:b:game')).untimed, true);
  await start(page);
  await toGate(page);
  const q = await boardSign(page);
  assert.equal(await page.locator('#game-read').count(), 0);
  await page.clock.runFor(60000);
  assert.equal(await page.locator('.game-verdict').count(), 0, 'not answered by itself');
  assert.equal(await page.locator('.game-option.here').count(), 0, 'no gate chosen at first');
  await page.click('#game-go', { force: true });
  assert.equal(await page.locator('.game-verdict').count(), 0, 'Đi ngay waits for a choice');
  assert.equal(await page.getAttribute('#game-go', 'aria-disabled'), 'true');
  await page.keyboard.press('1');
  assert.equal(await page.getAttribute('#game-go', 'aria-disabled'), 'false');
  await page.click('#game-go');
  await page.waitForSelector('.game-verdict');
  assert.equal(await page.textContent('.game-verdict'), q.truth === 1 ? '✓ Chính xác +100' : '✕ Chưa đúng, đáp án là Sai');
  await page.context().close();
});

test('five wrong answers take the Điểm thi under 80: Trượt, Vì sao trừ điểm? and Vì sao sai? explain each, Kỷ lục stays after a reload', async () => {
  const page = await gamePage();
  await start(page);
  await answer(page, true);
  const missed = [];
  for (let i = 0; i < 5; i += 1) missed.push(await answer(page, false));
  await page.clock.runFor(3000);
  await page.waitForSelector('#game-again');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-h');
  assert.equal(await page.textContent('#game-h'), 'Trượt');
  assert.equal(await page.textContent('.game-reason'), 'Điểm thi 75/100: trượt, dưới 80.');
  assert.ok(await page.$eval('.game-result', (node) => node.classList.contains('bad')), 'a failed run: the red result frame');
  const stats = gameStats(await storageOf(page, 'lms:b:game'));
  const nearest = nextLocked(stats, 'car');
  const have = nearest.rule.at - remaining(nearest, stats);
  assert.equal(await page.textContent('.game-next'), `Món tiếp ở Gara: ${nearest.name} · ${ruleText(nearest)}${have.toLocaleString('vi-VN')}/${nearest.rule.at.toLocaleString('vi-VN')}`, 'the locked item nearest to open, with how far it is');
  assert.match(await page.textContent('.game-facts'), /75\/100Điểm thi[\s\S]*✓ Điểm cao nhất[\s\S]*1\/6câu đúng[\s\S]*Chuỗi dài nhất/);
  assert.ok(await firstIs(page, '.game-over'), 'Về trò chơi comes first on the end screen');
  assert.deepEqual(await page.$$eval('.game-fault-text', (nodes) => nodes.map((n) => n.textContent)), Array(5).fill('Trả lời sai câu biển báo (luật trò chơi)'));
  assert.match(await page.textContent('.game-fault'), /Câu Đúng\/Sai · ở mét/);
  assert.equal(await page.locator('.game-miss').count(), 5);
  const misses = await page.$$eval('.game-miss', (nodes) => nodes.map((n) => n.textContent));
  missed.forEach(({ sign, shown }, i) => [sign.name, sign.statements[shown - 1].text, sign.why, sign.source].forEach((words) => assert.ok(misses[i].includes(words), `${sign.id}: ${words}`)));
  assert.ok(await page.isVisible('#tail'), 'the footer is back');
  assert.deepEqual(await axeViolations(page), []);
  const { best } = await storageOf(page, 'lms:b:game');
  assert.ok(best >= 100);
  await page.reload();
  await page.waitForSelector('#game-start');
  assert.match(await page.textContent('.game-goal'), new RegExp(`Kỷ lục ${best.toLocaleString('vi-VN')}`));
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('Dừng chạy ends the run from the pause screen', async () => {
  const page = await gamePage();
  await start(page);
  await stopRun(page);
  assert.match(await page.textContent('.game-reason'), /Bạn đã dừng chạy\./);
  assert.equal(await page.textContent('#game-h'), 'Đã dừng');
  assert.equal(await page.getAttribute('.game-result', 'class'), 'game-result', 'a run stopped: a neutral result frame');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'game-h', 'the end heading has the focus');
  assert.equal(await page.locator('.game-facts .fact').count(), 4, 'a first run with 0 points has no Kỷ lục tile');
  assert.equal(await page.locator('#game-faults').count(), 0, 'no fault, no Vì sao trừ điểm?');
  await page.click('#game-again');
  await page.waitForSelector('.game-play');
  assert.equal(await page.textContent('#game-exam-score'), '100');
  await page.context().close();
});

test('a run on a map adds its right answers to the total, keeps the map Kỷ lục and names the Gara item it opens', async () => {
  const page = await gamePage({ hash: '#/m/a1/game/lang-que', storage: { 'lms:a1:game': { best: 5000, right: 49 } } });
  await start(page);
  await answer(page, true, A1_GAME);
  await stopRun(page);
  assert.deepEqual(await page.$$eval('.game-unlocked li', (nodes) => nodes.map((n) => n.textContent.trim())), ['Mở khóa: Xe ga']);
  assert.equal(await page.locator('.game-next').count(), 0, 'no Món tiếp ở Gara when the run opened one');
  assert.equal(await page.locator('.game-unlocked a[href="#/m/a1/garage"]').count(), 1);
  assert.match(await page.textContent('.game-facts'), /✓ Kỷ lục mới/, 'the map\'s own Kỷ lục, not the module\'s 5.000');
  const saved = await storageOf(page, 'lms:a1:game');
  assert.equal(saved.right, 50);
  assert.equal(saved.best, 5000);
  assert.ok(saved.maps['lang-que'].best > 0 && saved.maps['lang-que'].cleared === false);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('reduced motion still plays, and nothing scrolls sideways at 320 px', async () => {
  const page = await gamePage({ reducedMotion: 'reduce', viewport: { width: 320, height: 640 } });
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.equal(await sideways(), 0, 'start screen');
  await start(page);
  await answer(page, true);
  assert.equal(await sideways(), 0, 'run');
  await page.evaluate(() => { document.getElementById('game-score').textContent = '99.999'; document.getElementById('game-mult').textContent = '×3'; });
  assert.equal(await sideways(), 0, 'a 5-digit score fits at 320 px');
  const gate = await tall(page, '.game-option, #game-pause, #game-sound');
  await page.clock.runFor(4000);
  const buttons = [...gate, ...(await tall(page, '.game-controls button'))];
  assert.ok(buttons.length === 9 && buttons.every((h) => h >= 44), `every control is at least 44 px tall (${buttons})`);
  await stopRun(page);
  assert.equal(await sideways(), 0, 'end screen');
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

/** The sign whose picture, longest statement and why leave the least room on the board, alone in Bộ câu biển báo with the widest and the tallest plates. */
const roomOf = (sign) => sign.why.length + Math.max(...sign.statements.map(({ text }) => text.length));
const LONGEST = [...SIGNS].sort((x, y) => roomOf(y) - roomOf(x))[0];
const WIDEST = SIGNS.find((sign) => sign.code === 'R.412');
const PLATE = SIGNS.find((sign) => /S\.50/.test(sign.code));
const rect = (page, selector) => page.$eval(selector, (n) => n.getBoundingClientRect().toJSON());
const inView = (page, selector) => page.$$eval(selector, (nodes) => nodes.map((n) => { const box = n.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth && box.height >= 44; }));

for (const [width, height] of [[390, 844], [390, 667], [320, 568], [844, 390]]) {
  test(`at ${width}×${height} the control bar and the context buttons are whole on screen; at a gate, even with the longest texts, the board covers the field, the dashboard and control bar give way, and Đúng and Sai are whole thumb targets`, async () => {
    for (const long of [LONGEST, PLATE, WIDEST]) {
      const page = await gamePage({ signs: [long], viewport: { width, height }, hasTouch: true, isMobile: true });
      assert.equal(await page.isVisible('.game-keys-board'), false, 'no keyboard help on a touch screen');
      assert.match(await page.textContent('.game-keys'), /thanh nút dưới đường \(xi nhan, số, phanh giữ tay\), vuốt ngang để đổi làn; nút cần lúc nào hiện lúc đó\. Ở cổng: chạm Đúng hay Sai, rồi chạm nút đó lần nữa hoặc Đi ngay để đi\./);
      if (long === LONGEST && width < 640) {
        assert.ok(await page.isVisible('#game-to-maps'));
        assert.ok(await firstIs(page, '.game-start'), 'Về trò chơi comes first on the start screen');
      }
      await start(page);
      await page.clock.runFor(300);
      assert.deepEqual(await inView(page, '.game-controls button, #game-context button'), Array(7).fill(true), 'five controls and Thắt dây, Phanh tay: whole, 44 px or more');
      const hud = await rect(page, '.game-hud');
      assert.equal(await page.isVisible('header.top'), width > 520 && height > 500, 'a phone, or a window 500 px tall or less, runs without the page header');
      if (long === LONGEST) await page.focus('.game-controls button:last-child');
      const canvas = await page.$eval('#game-canvas', (c) => [c.width, c.height]);
      if (SHOTS && long === LONGEST) await page.screenshot({ path: path.join(SHOTS, `game-drive-${width}x${height}.png`) });
      await toGate(page);
      const q = await boardSign(page);
      assert.equal(q.sign.id, long.id);
      await page.locator('.game-board .game-sign').evaluate((img) => img.decode());
      await page.clock.runFor(100);
      if (long === LONGEST) assert.equal(await page.evaluate(() => document.activeElement.id), 'game-qn', 'the focus leaves the hidden control bar for the board');
      const [field, board] = [await rect(page, '#game-field'), await rect(page, '#game-board')];
      assert.ok(Math.abs(board.top - field.top) <= 1 && Math.abs(board.bottom - field.bottom) <= 1 && Math.abs(board.left - field.left) <= 1 && Math.abs(board.right - field.right) <= 1, `the board covers the field (${JSON.stringify([board, field])})`);
      assert.deepEqual([await page.isVisible('#game-dash'), await page.isVisible('.game-controls')], [false, false], 'the dashboard and the control bar give the board their height');
      assert.deepEqual(await rect(page, '.game-hud'), hud, 'the top row does not move or change height');
      assert.deepEqual(await page.$eval('#game-canvas', (c) => [c.width, c.height]), canvas, 'the canvas keeps its size under the board');
      const whole = () => page.$$eval('.game-option', (nodes) => nodes.map((n) => { const box = n.getBoundingClientRect(); const board = document.getElementById('game-board').getBoundingClientRect(); return box.top >= Math.max(0, board.top) && box.bottom <= Math.min(innerHeight, board.bottom) && box.left >= 0 && box.right <= innerWidth && box.height >= 56; }));
      assert.deepEqual(await whole(), [true, true], `${long.id}: Đúng and Sai whole on screen, in the board, 56 px or more`);
      const clipped = () => page.$$eval('.game-board-text, .game-answer', (nodes) => nodes.filter((n) => n.scrollHeight > n.clientHeight + 1).length);
      assert.equal(await clipped(), 0, 'the sign and the statement show whole, without scrolling');
      assert.equal(await page.evaluate(() => document.scrollingElement.scrollTop), 0, 'the page does not scroll');
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-board-${width}x${height}-${long.id}.png`) });
      await page.keyboard.press(String(wrongGate(q)));
      await page.keyboard.press(String(wrongGate(q)));
      await page.waitForSelector('.game-verdict');
      assert.deepEqual(await whole(), [true, true], 'and with the verdict');
      assert.equal(await clipped(), 0, 'nor does Vì sao need scrolling');
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-verdict-${width}x${height}-${long.id}.png`) });
      await page.clock.runFor(3400);
      assert.ok(await page.isVisible('.game-fix'), 'Vì sao stays long enough to read');
      await page.click('#game-on');
      assert.equal(await page.isVisible('#game-board'), false, 'Đi tiếp drives on at once');
      assert.deepEqual(await inView(page, '.game-controls button'), Array(5).fill(true), 'the control bar is back once the car drives on');
      assert.deepEqual(await rect(page, '.game-hud'), hud, 'still the same top row');
      assert.deepEqual(page.errors, []);
      await page.context().close();
    }
  });
}

for (const [width, height, sign] of [[1280, 800, LONGEST], [1366, 625, LONGEST], [1366, 657, SIGNS[0]], [1280, 620, WIDEST], [820, 1180, LONGEST], [820, 1180, WIDEST], [700, 1000, WIDEST], [1440, 900, WIDEST]]) {
  test(`at ${width}×${height} the board shows sign ${sign.code}, its statement beside it and Vì sao whole, with room to read`, async () => {
    const page = await gamePage({ signs: [sign], viewport: { width, height } });
    await start(page);
    await toGate(page);
    const q = await boardSign(page);
    await page.locator('.game-board .game-sign').evaluate((img) => img.decode());
    const [plate, statement, options] = [await rect(page, '.game-board .game-sign'), await rect(page, '.game-shown'), await rect(page, '.game-options')];
    assert.ok(plate.right <= statement.left && Math.max(plate.bottom, statement.bottom) <= options.top, 'the sign beside the statement, Đúng and Sai under them');
    assert.ok(statement.width >= options.width * 0.45, `${statement.width} px for the statement`);
    await page.keyboard.press(String(wrongGate(q)));
    await page.keyboard.press(' ');
    await page.waitForSelector('.game-fix');
    assert.equal(await page.$eval('.game-answer', (node) => node.scrollHeight > node.clientHeight + 1), false, 'Vì sao shows whole too');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `game-verdict-${width}x${height}-${sign.id}.png`) });
    const [head, answer, buttons] = [await rect(page, '.game-board-head'), await rect(page, '.game-answer'), await rect(page, '.game-options')];
    assert.ok(answer.top >= head.bottom - 1 && answer.bottom <= buttons.top + 1, 'and stays between the header and the buttons');
    await page.keyboard.press(' ');
    assert.ok(await page.isVisible('.game-fix'), 'a double Space never skips Vì sao');
    await page.clock.runFor(450);
    await page.keyboard.press(' ');
    assert.equal(await page.isVisible('#game-board'), false, 'Space drives on');
    assert.deepEqual(page.errors, []);
    await page.context().close();
  });
}

test('a clean run that clears a map: chuỗi and Mức flashes, Về đích! +200, an Đạt drive, then the end screen with confetti and Bản đồ tiếp', async () => {
  const page = await gamePage({ hash: '#/m/a1/game/lang-que' });
  await start(page);
  const said = await listen(page);
  await page.evaluate(() => { window.__flashes = []; new MutationObserver(() => window.__flashes.push(document.getElementById('game-flash').textContent)).observe(document.getElementById('game-flash'), { childList: true, characterData: true, subtree: true }); });
  while (!(await page.textContent('#game-goal')).includes('✓')) await answer(page, true, A1_GAME);
  assert.match(await page.textContent('#game-goal'), /Đích ✓ · đường thưởng còn \d+ m/);
  await obey(page, A1_GAME, { skip: ['light', 'pedestrian', 'oncoming'], right: () => false });
  const flashes = (await page.evaluate(() => window.__flashes)).join('\n');
  assert.match(flashes, /Về đích! ✓ \+200/);
  assert.match(flashes, /✓ Đèn tín hiệu \+50/);
  await page.clock.runFor(3000);
  await page.waitForSelector('#game-again');
  const heard = (await said()).join('\n');
  assert.match(heard, /Chuỗi 3! ×2/);
  assert.match(heard, /· Mức 2/);
  assert.match(heard, /Về đích! \+200 điểm\. Điểm thi chốt 100 trên 100/);
  assert.match(heard, /Tình huống: Đèn tín hiệu\. Đèn đỏ: Phanh, dừng trước vạch, chờ đèn xanh\./);
  assert.equal(await page.textContent('#game-h'), 'Về đích!');
  assert.equal(await page.getAttribute('.game-result', 'class'), 'game-result ok', 'a cleared map: the green result frame');
  assert.equal(await page.textContent('.game-reason'), 'Điểm thi 100/100: đạt (từ 80).');
  assert.equal(await page.locator('.game-confetti[aria-hidden="true"]').count(), 1);
  assert.equal(await page.locator('#game-faults').count(), 0);
  const next = page.locator('a.btn.primary[href="#/m/a1/game/deo-nui"]');
  assert.match(await next.textContent(), /Bản đồ tiếp: Đèo núi/);
  await next.click();
  await page.waitForSelector('#game-start');
  assert.match(await page.textContent('.crumbs'), /Đèo núi/);
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('controls: Phanh held by the pointer stops the car, a 40 px drag changes lane (at a gate: the gate), and on a touch tablet a tap on the road goes once a gate is picked', async () => {
  const page = await gamePage({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  await start(page);
  for (const key of ['b', 'q', 'k', 'ArrowUp', 'ArrowUp', 'ArrowUp']) await page.keyboard.press(key);
  await page.clock.runFor(2500);
  const brake = await page.locator('#game-brake').boundingBox();
  await page.mouse.move(brake.x + brake.width / 2, brake.y + brake.height / 2);
  await page.mouse.down();
  await page.clock.runFor(1500);
  assert.equal(await page.getAttribute('#game-brake', 'aria-pressed'), 'true');
  assert.equal(await page.textContent('#game-kmh'), '0', 'held down, Phanh stops the car');
  await page.mouse.up();
  await page.clock.runFor(50);
  assert.equal(await page.getAttribute('#game-brake', 'aria-pressed'), 'false');
  await page.keyboard.press('Escape');
  await page.click('#game-resume');
  await page.keyboard.down(' ');
  await page.clock.runFor(100);
  assert.equal(await page.getAttribute('#game-brake', 'aria-pressed'), 'true', 'after Chạy tiếp, Space is the brake again');
  assert.equal(await page.isVisible('#game-paused'), false, 'and not a click on Tạm dừng');
  await page.keyboard.up(' ');
  await page.clock.runFor(50);
  assert.equal(await page.getAttribute('#game-brake', 'aria-pressed'), 'false');
  await page.keyboard.press('ArrowUp');
  assert.equal(await live(page), 'Số 4 cao quá để xuất phát: về số 1 rồi Số +.', 'a manual car does not move off in gear 4');
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) await page.keyboard.press(key);
  await page.clock.runFor(1500);
  const field = await page.locator('#game-field').boundingBox();
  const [x, y] = [field.x + field.width / 2, field.y + field.height / 2];
  await page.keyboard.press('q');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y);
  await page.mouse.up();
  assert.match(await live(page), /Làn 2/);
  await toGate(page);
  const q = await boardSign(page);
  await page.touchscreen.tap(x, field.y + field.height - 20);
  await page.clock.runFor(300);
  assert.equal(await page.locator('.game-verdict').count(), 0, 'a tap on the road before a pick does nothing');
  await page.tap(`[data-option="${q.truth}"]`);
  await page.touchscreen.tap(x, field.y + field.height - 20);
  await page.waitForSelector('.game-verdict.ok');
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('at 390 and 320 px the crumbs of a long map name show whole, wrapping instead of scrolling sideways', async () => {
  const crumbsAt = async (width) => {
    const page = await gamePage({ hash: '#/m/b/game/dai-lo', viewport: { width, height: 844 } });
    assert.match(await page.textContent('.crumbs'), /Trò chơi › Đại lộ biển báo/);
    const crumbs = await page.$eval('.crumbs', (node) => ({ wide: node.scrollWidth - node.clientWidth, lines: Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight)) }));
    assert.ok(crumbs.wide <= 0, `no sideways scroll at ${width} px`);
    assert.deepEqual(page.errors, []);
    await page.context().close();
    return crumbs.lines;
  };
  assert.equal(await crumbsAt(390), 1);
  assert.ok(await crumbsAt(320) > 1, 'wraps at 320 px');
});
