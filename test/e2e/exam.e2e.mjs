import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { FIGURE_ASPECT } from '../car-geometry.mjs';
import { launchQuiet } from './quiet.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = process.env.E2E_PORT ?? '4399';
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const QUESTIONS = JSON.parse(fs.readFileSync(path.join(DATA, 'b/questions.json'), 'utf8'));
const TIMELINE_B = JSON.parse(fs.readFileSync(path.join(DATA, 'b/module.json'), 'utf8')).journey.timeline.length;
const KEY = 'lms:b:exam';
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

async function freshPage({ index, config, bare, ...options } = {}) {
  const context = await browser.newContext(options);
  if (bare) await context.route(`**/${bare}/module.json`, (route) => route.fulfill({ json: { ...JSON.parse(fs.readFileSync(path.join(DATA, bare, 'module.json'), 'utf8')), simulator: null } }));
  if (index) await context.route('**/index.json', (route) => route.fulfill({ json: index }));
  if (config) await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', ...config } }));
  if (options.now) await context.addInitScript(`{ const T = ${options.now}; const R = Date; globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T + (R.now() - START)])); } static now() { return T + (R.now() - START); } }; var START = R.now(); }`);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(URL);
  await page.waitForSelector('.loading', { state: 'detached' });
  return Object.assign(page, { errors });
}

async function openTheory(page) {
  await page.click('a.card-link[href="#/m/b"]');
  await page.click('a.path-card[href$="/theory"]');
}

async function startExam(page) {
  await openTheory(page);
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
}

async function setExam(page, patch) {
  await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)), ...value })), [KEY, patch]);
  await page.reload();
  await page.waitForSelector('.loading', { state: 'detached' });
}

const rightAnswers = (exam, except = []) => Object.fromEntries(exam.ids.filter((id) => !except.includes(id)).map((id) => [id, QUESTIONS[id - 1].answer]));
const wrongAnswer = (id) => (QUESTIONS[id - 1].answer % QUESTIONS[id - 1].options.length) + 1;

async function submit(page) {
  await page.click('#submit');
  await page.click('#dlg-submit');
  await page.waitForSelector('#h-verdict');
  return page.textContent('#main');
}

test('a learner takes an exam and only sees the verdict after submitting', async () => {
  const page = await freshPage();
  const exam = await startExam(page);
  assert.equal(exam.ids.length, 30);
  assert.equal(exam.criticalIds.length, 1);
  assert.match(await page.textContent('#main'), /Câu 1\/30/);
  assert.doesNotMatch(await page.textContent('#main'), /ĐẠT|Điểm liệt|Vì sao/);
  await page.click('input[data-answer="1"]');
  await page.keyboard.press('ArrowRight');
  assert.match(await page.textContent('#main'), /Câu 2\/30/);
  await setExam(page, { answers: rightAnswers(exam) });
  assert.match(await submit(page), /✓ ĐẠT[\s\S]*30\/30/);
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  assert.match(await page.textContent('#main'), /Câu 1\/30/);
  assert.deepEqual(page.errors, []);
});

test('a wrong critical question fails a 29/30 exam', async () => {
  const page = await freshPage();
  const exam = await startExam(page);
  const [critical] = exam.criticalIds;
  await setExam(page, { answers: { ...rightAnswers(exam), [critical]: wrongAnswer(critical) } });
  assert.match(await submit(page), /KHÔNG ĐẠT[\s\S]*29\/30[\s\S]*Sai câu điểm liệt/);
});

test('26 right fails on score', async () => {
  const page = await freshPage();
  const exam = await startExam(page);
  const misses = exam.ids.filter((id) => !exam.criticalIds.includes(id)).slice(0, 4);
  await setExam(page, { answers: rightAnswers(exam, misses) });
  assert.match(await submit(page), /KHÔNG ĐẠT[\s\S]*26\/30[\s\S]*cần ít nhất 27/);
});

const FORM = 'https://docs.google.com/forms/d/e/X/viewform?usp=pp_url&entry.1={module}&entry.2={question}';
const MOMO = 'https://me.momo.vn/test-link';
const DONATE = { qr: 'assets/donate-qr.png', link: MOMO };
const passExam = async (page) => {
  const exam = await startExam(page);
  await setExam(page, { answers: rightAnswers(exam) });
  await submit(page);
  return exam;
};
const formValues = async (page, selector) => {
  const link = page.locator(selector);
  assert.deepEqual([await link.getAttribute('target'), await link.getAttribute('rel')], ['_blank', 'noopener noreferrer']);
  assert.match(await link.textContent(), /\(mở tab mới\)$/);
  const url = new globalThis.URL(await link.getAttribute('href'));
  assert.equal(url.href.split('?')[0], FORM.split('?')[0]);
  return [...url.searchParams.entries()].filter(([key]) => key.startsWith('entry.')).map(([, value]) => value);
};

test('Góp ý opens the empty form, Báo lỗi câu hỏi fills in the class and question; a pass invites a coffee, a fail does not', async () => {
  const page = await freshPage({ config: { feedback: FORM, donate: DONATE } });
  assert.deepEqual(await formValues(page, '#tail-foot #feedback'), ['', '']);
  assert.deepEqual(await page.$$eval('#tail-foot a:not([href^="http"], [href^="#"])', (links) => links.map((a) => [a.textContent, a.getAttribute('href')])), [['Biển báo', 'bien-bao/'], ['Hướng dẫn', 'huong-dan/']], 'the pages for Google are reachable from the app');
  const exam = await passExam(page);
  assert.equal(await page.isVisible('.donate-qr img'), false);
  await page.focus('#donate-open');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.donate-qr img').naturalWidth > 0);
  assert.match(await page.textContent('.donate-qr'), /Quét mã bằng MoMo hoặc app ngân hàng/);
  assert.equal(await page.getAttribute('#donate-download', 'download'), 'moi-ca-phe.png');
  assert.deepEqual([await page.evaluate(() => document.activeElement.id), await page.evaluate(() => document.getElementById('dlg').open)], ['donate-open', false]);
  await page.keyboard.press('Enter');
  assert.equal(await page.isVisible('.donate-qr img'), false);
  const framed = (selector) => page.locator(selector).evaluate((el) => getComputedStyle(el).borderTopColor !== 'rgba(0, 0, 0, 0)');
  assert.equal(await page.locator('.verdict-actions .primary').count(), 1, 'one main action');
  assert.deepEqual([await framed('#start-exam'), await framed('#share-result'), await framed('.verdict-actions a[href$="/theory"]')], [true, false, false], 'extras and links read as text');
  await page.click('a.btn[href$="/review"]');
  assert.deepEqual(await formValues(page, '#report-question'), ['b', String(exam.ids[0])]);
  await page.click('#rv-next');
  assert.deepEqual(await formValues(page, '#report-question'), ['b', String(exam.ids[1])]);
  await page.click('.exam-bar a.btn[href*="/h/"]');
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  const again = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
  await setExam(page, { answers: rightAnswers(again, again.ids.slice(0, 5)) });
  await submit(page);
  assert.equal(await page.locator('#donate-open').count(), 0);
  await page.goto(`${URL}#/privacy`);
  assert.match(await page.textContent('.privacy'), /Báo lỗi câu hỏi[\s\S]*không có đáp án bạn chọn[\s\S]*Góp ý[\s\S]*Mời cà phê: trên điện thoại, nút mở trang MoMo của chủ trang; trang không gửi gì kèm\./);
  assert.doesNotMatch(await page.textContent('.privacy'), /Rút lại đồng ý/, 'no consent to take back without ads');
  assert.deepEqual(page.errors, []);
});

test('on a touch phone Mời mình ly cà phê opens the MoMo link in a new tab; without a link it shows the QR', async () => {
  const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  const page = await freshPage({ ...phone, config: { donate: DONATE } });
  await page.context().route(/me\.momo\.vn/, (route) => route.fulfill({ body: 'momo' }));
  await passExam(page);
  const [tab] = await Promise.all([page.context().waitForEvent('page'), page.tap('#donate-open')]);
  assert.equal(tab.url(), MOMO);
  assert.equal(await page.locator('.donate-qr').count(), 0);
  const qrOnly = await freshPage({ ...phone, config: { donate: { ...DONATE, link: null } } });
  await passExam(qrOnly);
  await qrOnly.tap('#donate-open');
  await qrOnly.waitForFunction(() => document.querySelector('.donate-qr img').naturalWidth > 0);
});

test('without a form or a QR picture there is no Góp ý, no Báo lỗi câu hỏi and no coffee line, even on a pass', async () => {
  const page = await freshPage({ config: { feedback: null, donate: null } });
  const exam = await startExam(page);
  await setExam(page, { answers: rightAnswers(exam) });
  assert.match(await submit(page), /✓ ĐẠT/);
  await page.click('a.btn[href$="/review"]');
  assert.equal(await page.locator('#feedback, #report-question, #donate-open').count(), 0);
});

const phone = (options = {}) => freshPage({ viewport: { width: 390, height: 844 }, ...options });
const failExam = async (page, misses = 4) => {
  const exam = await startExam(page);
  await setExam(page, { answers: rightAnswers(exam, exam.ids.filter((id) => !exam.criticalIds.includes(id)).slice(0, misses)) });
  await submit(page);
  return exam;
};

test('Cá nhân lists the classes being learnt with their readiness, saves the progress, and another browser restores it once and refuses a wrong file', async () => {
  const page = await phone();
  await failExam(page);
  await page.click('#me-link');
  await page.waitForSelector('#backup-download');
  assert.equal(await page.getAttribute('#me-link', 'aria-current'), 'page');
  assert.match(await page.textContent('h1'), /Cá nhân/);
  assert.match(await page.textContent('.me-classes a.guide-card[href="#/m/b/stats"]'), /Hạng B[\s\S]*Chưa đủ 5 đề · Lần gần nhất 26\/30/);
  assert.equal(await page.textContent('[aria-labelledby="h-save"] p b'), '1 lần thi, 0 lần luyện ở 1 hạng');
  assert.match(await page.textContent('[aria-labelledby="h-restore"]'), /Chọn tệp sao lưu từ máy kia\. Trang gộp vào tiến độ đang có, không xóa gì\./);
  assert.equal(await page.textContent('.me-note'), 'Tệp chỉ tạo và đọc trong trình duyệt, không gửi đi đâu.');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#backup-download')]);
  assert.match(download.suggestedFilename(), /^on-thi-bang-lai-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();
  const other = await phone();
  await visit(other, '#/me', '#restore-file');
  assert.ok(await other.isDisabled('#backup-download'));
  assert.match(await other.textContent('[aria-labelledby="h-me-stats"]'), /Chưa có hạng nào có tiến độ/);
  await other.setInputFiles('#restore-file', file);
  await other.waitForSelector('#restore-result');
  assert.equal(await other.evaluate(() => document.activeElement.id), 'restore-result');
  assert.match(await other.textContent('#restore-result'), /✓ Đã khôi phục: thêm 1 lần thi và 0 lần luyện/);
  await other.setInputFiles('#restore-file', file);
  await other.waitForFunction(() => /thêm 0 lần thi/.test(document.getElementById('restore-result')?.textContent));
  await other.setInputFiles('#restore-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"kind":"x"}') });
  await other.waitForFunction(() => /không phải bản sao lưu/.test(document.getElementById('restore-result')?.textContent));
  await visit(other, '#/', '#g-learning');
  assert.deepEqual(await other.locator('[aria-labelledby="g-learning"] .class-card').evaluateAll((all) => all.map((c) => c.dataset.class)), ['b']);
  assert.deepEqual([...page.errors, ...other.errors], []);
});

test('Cá nhân: game data alone can be saved, and restoring a file with only game data says so', async () => {
  const page = await phone();
  await page.evaluate(() => localStorage.setItem('lms:b:game', JSON.stringify({ best: 900, right: 12 })));
  await visit(page, '#/me', '#backup-download');
  assert.equal(await page.textContent('[aria-labelledby="h-save"] p b'), 'Có dữ liệu trò chơi (kỷ lục, chuỗi ngày, Gara).');
  assert.equal(await page.isDisabled('#backup-download'), false);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#backup-download')]);
  const other = await phone();
  await visit(other, '#/me', '#restore-file');
  await other.setInputFiles('#restore-file', await download.path());
  await other.waitForSelector('#restore-result');
  assert.equal(await other.textContent('#restore-result'), '✓ Đã khôi phục dữ liệu trò chơi. Tiến độ đang có được giữ nguyên.');
  assert.equal((await other.evaluate(() => JSON.parse(localStorage.getItem('lms:b:game')))).best, 900);
  assert.deepEqual([...page.errors, ...other.errors], []);
});

test('Phân tích shows readiness, the scores, chapters weakest first and the time, and says when there is nothing yet', async () => {
  const empty = await phone();
  await visit(empty, '#/m/b/stats', '.empty');
  assert.match(await empty.textContent('.empty'), /Chưa có dữ liệu/);
  assert.equal(await empty.locator('.empty a[href="#/m/b/theory"]:has(svg.icon)').textContent(), 'Về lý thuyết');
  const page = await freshPage({ viewport: { width: 320, height: 640 } });
  await failExam(page);
  await page.click('a.btn[href="#/m/b/theory"]');
  assert.equal(await page.locator('#stats-link.btn').count(), 0, 'Phân tích is a text link, not a button');
  const [link, head] = await Promise.all(['#stats-link', '.hist-head'].map((s) => page.locator(s).boundingBox()));
  assert.ok(Math.abs(link.x + link.width - (head.x + head.width)) < 2, 'Phân tích sits at the right of Lịch sử thi');
  await page.click('#stats-link');
  await page.waitForSelector('#h-ready');
  const tiles = await page.locator('.stat-tile').evaluateAll((all) => all.map((t) => [t.querySelector('.tile-label').textContent, t.querySelector('.tile-head .tag')?.textContent ?? '', t.querySelector('.tile-value').textContent]));
  assert.deepEqual(tiles.map(([label]) => label), ['Đạt gần nhất', 'Điểm TB', 'Đã làm qua', 'Đề đã thi', 'Câu hay sai', 'Tốc độ làm bài']);
  assert.deepEqual(tiles.slice(0, 2), [['Đạt gần nhất', '✕ chưa đạt mức', '0/1'], ['Điểm TB', '✕ chưa đạt mức', '26/30']]);
  assert.equal(await page.locator('a.stat-tile[href="#/m/b/weak"] .tile-head svg.icon').count(), 1, 'Câu hay sai carries a ›');
  assert.deepEqual(await page.locator('.stat-tile').nth(0).locator('.tile-sub .nowrap').allTextContents(), ['đề gần nhất', 'cần 4/5']);
  const labels = await page.locator('.tile-label').evaluateAll((all) => all.map((l) => l.getBoundingClientRect().height));
  assert.ok(labels.every((h) => h < 24), `every label on one line at 320px: ${labels}`);
  assert.equal(await page.locator('.tile-label').evaluateAll((all) => all.filter((l) => l.scrollWidth > l.clientWidth).length), 0, 'no label cut');
  assert.deepEqual(tiles[3], ['Đề đã thi', '', '1']);
  assert.match(await page.locator('.stat-tile').nth(3).textContent(), /0 lần đạt · tỉ lệ đạt 0%/);
  assert.equal(tiles[4][2], '4');
  assert.match(await page.locator('.stat-tile').nth(5).textContent(), /\d+ giây\/câu[\s\S]*\d\d:\d\d mỗi đề · đề cho 40 giây\/câu/);
  assert.equal(await page.locator('.stat-tile').nth(4).getAttribute('href'), '#/m/b/weak');
  assert.match(await page.textContent('.ready-verdict'), /Thi đủ 5 đề để biết mức sẵn sàng \(đã thi 1\)/);
  assert.equal(await page.locator('.ready-checks li').count(), 3);
  assert.match(await page.textContent('.ready-checks'), /✕Chưa đạt: Đạt 0\/1 đề gần nhất \(cần 4\/5\)[\s\S]*Đã làm qua \d+% bộ câu \(cần 90%\)[\s\S]*điểm liệt/);
  assert.equal(await page.textContent('.ready-note'), 'Ngưỡng 4/5 và 90% là lựa chọn của trang, không phải luật thi.');
  assert.equal(await page.textContent('.chart ~ .sr-only tbody td:last-child'), 'Không đạt: Dưới 27 câu đúng');
  assert.equal(await page.locator('.chart .dot.fail').count(), 1);
  assert.equal(await page.textContent('.chart .dot.fail'), '✕');
  assert.ok((await page.locator('.chart-area').boundingBox()).height >= 150, 'the chart keeps its height on a phone');
  assert.match(await page.getAttribute('.chart', 'aria-label'), /Điểm 1 lần thi gần nhất: từ 26 tới 26, đạt 0 lần/);
  const rates = await page.locator('.accuracy tbody tr').evaluateAll((rows) => rows.map((r) => r.textContent.match(/(\d+)%/)?.[1]).filter(Boolean).map(Number));
  assert.ok(rates.length >= 2, `rates read: ${rates}`);
  assert.deepEqual(rates, [...rates].sort((a, b) => a - b), 'weakest first');
  assert.ok(await page.locator('.accuracy').evaluate((t) => t.parentElement.scrollWidth <= t.parentElement.clientWidth), 'Theo chương fits at 320px, Ôn tập included');
  assert.ok(await page.locator('.accuracy tbody tr .answered').first().isVisible(), 'đúng/lần trả lời shows on a phone too');
  assert.match(await page.locator('.accuracy tbody tr .answered').first().textContent(), /^\d+\/\d+ lần trả lời$/);
  assert.equal(await page.textContent('#h-acc + p'), 'Yếu nhất trước. Tính từ mọi lần thi, chặng và lần luyện.');
  assert.match(await page.textContent('[aria-labelledby="h-time"]'), /^Thời gian làm bàiTrung bình \d\d:\d\d mỗi đề, đề cho 20 phútNhanh nhất \d\d:\d\d, chậm nhất \d\d:\d\d$/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 320);
  const [pick, select] = await Promise.all(['.rule-pick', '#rule-pick'].map((s) => page.locator(s).boundingBox()));
  assert.ok(select.y > pick.y + 10 && Math.abs(select.width - pick.width) < 1, 'on a phone Luyện theo sits above a full-width select');
  assert.ok(await page.locator('#rule-pick').evaluate((el) => el.scrollWidth <= el.clientWidth), 'the option is not cut');
  await page.selectOption('#rule-pick', { label: 'Luật mới (thi từ 01/03/2027)' });
  await page.waitForFunction(() => /1 lần thi theo luật khác/.test(document.querySelector('.notice')?.textContent));
  assert.match(await page.textContent('.ready-checks'), /Chưa thi đề nào theo luật này/);
  assert.deepEqual(page.errors, []);
});

test('on a phone a failed result leads to Ôn lại các câu sai, stacks its buttons and shows each wrong question as a card', async () => {
  const page = await phone();
  const exam = await failExam(page);
  const buttons = page.locator('.verdict-actions > :is(a, button)');
  assert.match(await buttons.first().textContent(), /Ôn lại các câu sai/);
  assert.match(await buttons.first().getAttribute('class'), /primary/);
  assert.doesNotMatch(await page.locator('.verdict-actions a[href$="/review"]').getAttribute('class'), /primary/);
  const widths = await buttons.evaluateAll((all) => all.map((b) => Math.round(b.getBoundingClientRect().width)));
  assert.equal(new Set(widths).size, 1, `stacked full width: ${widths}`);
  assert.equal(await page.locator('[aria-labelledby="h-wrong"] a[href$="/weak"]').count(), 0, 'not repeated under the table');
  const card = page.locator('.wrong-table tbody tr').first();
  const labels = await card.locator('td[data-label]').evaluateAll((all) => all.map((td) => [getComputedStyle(td, '::before').content, td.getBoundingClientRect().top]));
  assert.deepEqual(labels.map(([content]) => content), ['"Bạn chọn "', '"· Đáp án "']);
  assert.equal(labels[0][1], labels[1][1], 'Bạn chọn and Đáp án share one line under the question');
  assert.equal(await page.locator('.wrong-link').first().evaluate((a) => getComputedStyle(a).alignItems), 'flex-start', 'the number sits on the first text line');
  const firstMissed = exam.ids.find((id) => !exam.criticalIds.includes(id));
  assert.match(await card.innerText(), new RegExp(`^${exam.ids.indexOf(firstMissed) + 1}\\s`), 'the first card is the first question missed, by its number in the exam');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
});

test('the theory page puts chapter study before the history, and the catalogue keeps the class being learnt on top', async () => {
  const page = await phone();
  await failExam(page, 1);
  await page.click('a.btn[href$="/theory"]');
  await page.waitForSelector('#h-hist');
  const time = await page.locator('[aria-labelledby="h-hist"] .table-wrap tbody a').first().boundingBox();
  assert.ok(time.height < 30, `the attempt time stays on one line (${time.height}px)`);
  assert.ok(await page.evaluate(() => document.getElementById('h-study').compareDocumentPosition(document.getElementById('h-hist')) & Node.DOCUMENT_POSITION_FOLLOWING));
  await page.click('.crumbs a[href="#/"]');
  await page.waitForSelector('#g-learning');
  assert.deepEqual(await page.locator('[aria-labelledby="g-learning"] .class-card').evaluateAll((all) => all.map((c) => c.dataset.class)), ['b']);
  assert.equal(await page.locator('.class-card[data-class="b"]').count(), 1);
});

test('at 320px the Luyện theo select shows its whole option text', async () => {
  const page = await freshPage({ viewport: { width: 320, height: 640 } });
  await visit(page, '#/m/b/theory', '#rule-pick');
  const fit = await page.locator('#rule-pick').evaluate((select) => {
    const probe = Object.assign(document.createElement('span'), { textContent: select.selectedOptions[0].textContent });
    const style = getComputedStyle(select);
    Object.assign(probe.style, { font: style.font, position: 'absolute', whiteSpace: 'nowrap' });
    document.body.append(probe);
    const text = probe.getBoundingClientRect().width;
    probe.remove();
    return [text, select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 16];
  });
  assert.ok(fit[0] <= fit[1], `option text ${fit[0]}px in ${fit[1]}px`);
});

test('at 320px nothing scrolls sideways on the theory, Câu hay sai, Ôn tập and sa hình pages', async () => {
  const page = await freshPage({ viewport: { width: 320, height: 640 } });
  await failExam(page);
  for (const [hash, selector] of [['#/m/b/theory', '#h-hist'], ['#/m/b/weak', '.weak-drill'], ['#/m/b/study/1', '.study-list'], ['#/m/b/sim', '.paths']]) {
    await visit(page, hash, selector);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(wide <= 320, `${hash} is ${wide}px wide`);
  }
});

test('on a phone the exam bar says Đã làm and the flag button says Đánh dấu', async () => {
  const page = await phone();
  await startExam(page);
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('answered'), '::before').content), '"Đã làm " / ""');
  assert.equal((await page.locator('#flag').innerText()).replace(/\s+/g, ' '), '⚐ Đánh dấu');
  await page.setViewportSize({ width: 360, height: 740 });
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('answered'), '::before').content), 'none', 'only 12/30 at 360px');
});

test('Câu hay sai drills one question at a time and moves on with Câu tiếp theo', async () => {
  const page = await phone();
  await failExam(page);
  await page.click('.verdict-actions a[href$="/weak"]');
  await page.waitForSelector('.weak-drill');
  assert.match(await page.textContent('.weak-drill'), /Câu 1\/4/);
  assert.ok(await page.evaluate(() => document.getElementById('h-weaklist').compareDocumentPosition(document.getElementById('h-chap')) & Node.DOCUMENT_POSITION_FOLLOWING));
  assert.equal(await page.textContent('.weak-drill > .q-num'), 'Câu 1/4');
  await page.click('[data-drill][data-n="1"]');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'weak-next');
  assert.match(await page.textContent('.weak-drill .reh-verdict'), /^(✓ Đúng|✕ Sai, đáp án đúng là \d)[\s\S]*Câu tiếp theo$/);
  assert.ok(await page.evaluate(() => document.querySelector('.weak-drill .options').compareDocumentPosition(document.querySelector('.reh-verdict')) & Node.DOCUMENT_POSITION_FOLLOWING), 'the verdict sits under the options');
  await page.click('#weak-next');
  assert.match(await page.textContent('.weak-drill'), /Câu 2\/4/);
  assert.equal(await page.locator('#h-chap ~ .table-wrap th.hide-sm').first().isVisible(), false, 'Làm and Sai hide on a phone');
  assert.equal(await page.locator('.weak-drill [data-drill]').count() > 0, true);
});

test('Ôn tập counts the question at the top while scrolling and picks up there next time', async () => {
  const page = await phone();
  await visit(page, '#/m/b/study/1', '.study-list');
  const total = await page.locator('.study-list > li').count();
  assert.equal(await page.textContent('#study-at'), `Câu 1/${total}`);
  await page.locator('.study-list > li').nth(9).evaluate((li) => li.scrollIntoView({ block: 'start' }));
  await page.waitForFunction(() => /^Câu ([7-9]|1[01])\//.test(document.getElementById('study-at').textContent));
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:study'))['1']);
  await visit(page, '#/m/b/theory', '#h-study');
  await page.click('#h-study ~ * a[href="#/m/b/study/1"], [aria-labelledby="h-study"] a[href="#/m/b/study/1"]');
  await page.waitForSelector('#study-resume');
  assert.match(await page.textContent('#study-resume'), new RegExp(`^Đang đọc tiếp từ câu ${kept} Về đầu chương$`));
  const note = await page.locator('#study-resume').boundingBox();
  const bar = await page.locator('.study-head').boundingBox();
  assert.ok(note.y >= bar.y + bar.height - 1 && note.y + note.height <= 844, 'the resume note is on screen, under the sticky bar');
  const at = await page.locator('.study-list > li').evaluateAll((all, id) => all.findIndex((li) => Number(li.dataset.q) === id), kept);
  assert.equal(await page.textContent('#study-at'), `Câu ${at + 1}/${total}`, 'the page opens on the kept question, not the one before');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:study'))['1']), kept, 'reopening keeps the place');
  await page.click('#study-top');
  assert.equal(await page.evaluate(() => [scrollY, JSON.parse(localStorage.getItem('lms:b:study'))['1'] ?? null].join()), '0,');
});

test('Đến câu: the Câu i/n pill opens a box to type a number of the bank or tap one of the page; it lands under the sticky bar, on its own chapter when elsewhere', async () => {
  const page = await phone();
  await visit(page, '#/m/b/study/1', '.study-list');
  const ids = await page.locator('.study-list > li').evaluateAll((all) => all.map((li) => Number(li.dataset.q)));
  const near = async (id) => {
    await page.waitForFunction(() => [...document.querySelectorAll('.study-list img')].every((img) => img.complete));
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const li = await page.locator(`#sq-${id}`).boundingBox();
    const bar = await page.locator('.study-head').boundingBox();
    return Math.abs(li.y - (bar.y + bar.height)) <= 8;
  };
  const landed = (id) => page.waitForFunction((n) => document.activeElement?.id === `sq-${n}` && !document.getElementById('dlg').open, id);
  assert.ok((await page.locator('#study-pos').boundingBox()).height >= 44);
  await page.click('#study-pos');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'study-go', 'the box opens ready to type');
  assert.equal(await page.getAttribute('.jump-grid .current', 'data-jump'), String(ids[0]), 'the question being read is marked');
  assert.equal(await page.locator('.jump-grid button').count(), ids.length);
  await page.fill('#study-go', String(ids[40]));
  await page.press('#study-go', 'Enter');
  await landed(ids[40]);
  assert.ok(await near(ids[40]), 'the question sits just under the bar');
  assert.equal(await page.textContent('#study-at'), `Câu 41/${ids.length}`);
  await page.click('#study-pos');
  assert.equal(await page.getAttribute('.jump-grid .current', 'data-jump'), String(ids[40]));
  await page.click(`[data-jump="${ids[60]}"]`);
  await landed(ids[60]);
  await page.click('#study-pos');
  await page.fill('#study-go', '601');
  await page.click('#study-jump button');
  assert.equal(await page.textContent('#study-go-err'), 'Không có câu 601: bộ có câu 1 tới 600.');
  assert.equal(await page.getAttribute('#study-go', 'aria-invalid'), 'true');
  await page.fill('#study-go', '300');
  await page.press('#study-go', 'Enter');
  await landed(300);
  assert.doesNotMatch(page.url(), /study\/1$/, 'another chapter opens');
  assert.ok(await near(300));
});

test('a reload resumes the exam and the timer submits when time runs out', async () => {
  const page = await freshPage();
  await startExam(page);
  await page.click('input[data-answer="2"]');
  await page.reload();
  await page.waitForSelector('.q-text');
  assert.match(await page.textContent('#main'), /Đã trả lời 1\/30/);
  await setExam(page, { startedAt: Date.now() - 21 * 60 * 1000 });
  await page.waitForSelector('#h-verdict', { timeout: 10000 });
  assert.match(await page.textContent('#main'), /KHÔNG ĐẠT[\s\S]*Làm trong 20:00/);
  await page.click('a[href$="#/m/b/theory"]');
  await page.waitForSelector('#h-hist');
  assert.match(await page.textContent('#main'), /20:00✕ Không đạt.*(Dưới 27 câu đúng|Sai câu điểm liệt)/);
  assert.ok(await page.$eval('#h-weak', (weak) => Boolean(weak.compareDocumentPosition(document.querySelector('#h-study')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'Câu hay sai comes before the chapters');
  assert.equal(await page.locator('.guide').count(), 0, 'the guides live on the module page');
  assert.match(await page.textContent('[aria-labelledby="h-exam"]'), /ưu tiên câu bạn hay sai và câu ít làm/);
});

const LONGEST = [...QUESTIONS].sort((a, b) => (b.image ? 400 : 0) + b.text.length + b.options.join('').length - ((a.image ? 400 : 0) + a.text.length + a.options.join('').length)).slice(0, 30).map((q) => q.id);

for (const [width, height, longest] of [[1440, 900], [1024, 768], [1024, 768, true], [390, 844], [390, 844, true]]) {
  test(`the exam page fits a ${width}x${height} window on every ${longest ? 'one of the 30 longest questions' : 'question'}`, async () => {
    const page = await freshPage({ viewport: { width, height } });
    let exam = await startExam(page);
    if (longest) {
      await setExam(page, { ids: LONGEST, criticalIds: [], current: 0 });
      exam = { ...exam, ids: LONGEST };
    }
    for (let i = 0; i < exam.ids.length; i += 1) {
      const scroll = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight, document.documentElement.scrollWidth, innerWidth]);
      assert.ok(scroll[0] <= scroll[1] + 1 && scroll[2] <= scroll[3] + 1, `question ${i + 1}: page is ${scroll[2]}x${scroll[0]} in ${scroll[3]}x${scroll[1]}`);
      assert.ok(await page.isVisible('#next') && await page.isVisible('#submit'), `question ${i + 1}: controls off screen`);
      const pointed = await page.waitForFunction(() => {
        const body = document.querySelector('.q-body');
        const more = document.getElementById('more-below');
        const edge = body.getBoundingClientRect().bottom - (more.hidden ? 0 : more.offsetHeight + 8);
        const below = [...body.querySelectorAll('.option')].map((o, n) => (o.getBoundingClientRect().bottom > edge + 1 ? n + 1 : 0)).filter(Boolean);
        return !below.length || (!more.hidden && more.textContent.includes(`Còn đáp án ${below.join(', ')} bên dưới`));
      }, null, { timeout: 2000 }).then(() => true, () => false);
      assert.ok(pointed, `question ${i + 1}: an answer stays hidden without a pointer`);
      if (i < exam.ids.length - 1) await page.click('#next');
    }
  });
}

for (const [width, height] of [[320, 640], [360, 740]]) {
  test(`the phone exam bar stays one row at ${width}px and the strip shows the current question`, async () => {
    const page = await freshPage({ viewport: { width, height } });
    await startExam(page);
    await setExam(page, { current: 20 });
    const [bar, scrollWidth] = await page.evaluate(() => [document.querySelector('.exam-bar').getBoundingClientRect().height, document.documentElement.scrollWidth]);
    assert.ok(bar <= 48 && scrollWidth <= width, `bar ${bar}px tall, page ${scrollWidth}px wide`);
    const [strip, chip] = await Promise.all(['.nav-wrap', '.nav-wrap [aria-current]'].map((sel) => page.locator(sel).boundingBox()));
    assert.ok(chip.x >= strip.x && chip.x + chip.width <= strip.x + strip.width + 1, "question 21 off the strip");
  });
}

test('on a phone the question gets most of the screen and one bottom bar holds the navigation', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await startExam(page);
  assert.ok(!(await page.isVisible('header.top')));
  assert.equal(await page.getAttribute('.exam-back', 'href'), '#/m/b/theory');
  const box = (sel) => page.locator(sel).boundingBox();
  const [body, prev, flag, next, strip] = await Promise.all(['.q-body', '#prev', '#flag', '#next', '.nav-wrap'].map(box));
  assert.ok(body.height / 844 >= 0.75 && body.width >= 380, `question area ${body.width}x${body.height}`);
  for (const b of [prev, flag, next]) assert.ok(b.width >= 44 && b.height >= 44 && Math.abs(b.y - prev.y) < 1, `control ${JSON.stringify(b)}`);
  assert.ok(strip.x > next.x && strip.y < prev.y + prev.height, 'number strip sits beside the arrows');
  assert.deepEqual(await Promise.all(['#prev', '#flag', '#next'].map((sel) => page.locator(sel).evaluate((el) => el.textContent.trim()))), ['← Câu trước', '⚐ Đánh dấu', 'Câu sau →']);
});

test('on a touch phone a swipe across the question moves to the next or previous one, and never picks an answer', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await startExam(page);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  const { y } = await page.locator('.option').first().boundingBox();
  const row = y + 15;
  const swipe = async (from, to, ...second) => {
    await touch('touchStart', from);
    if (second.length) await touch('touchStart', from, ...second);
    for (const part of [0.25, 0.5, 0.75, 1]) await touch('touchMove', from.map((v, i) => v + (to[i] - v) * part), ...second);
    await touch('touchEnd');
  };
  const steps = [
    ['right on the first question', [100, row], [300, row], 1],
    ['left', [300, row], [100, row], 2],
    ['left again', [300, row], [100, row + 30], 3],
    ['up and down', [200, row + 200], [170, row], 3],
    ['from the screen edge', [10, row], [250, row], 3],
    ['right', [100, row], [300, row], 2],
    ['with two fingers', [300, row], [100, row], 2, [200, row + 100]],
    ['on the page those fingers zoomed', [100, row], [300, row], 2],
  ];
  await page.touchscreen.tap(200, row);
  for (const [name, from, to, question, ...second] of steps) {
    await swipe(from, to, ...second);
    assert.match(await page.textContent('.q-num'), new RegExp(`^Câu ${question}/30`), `swipe ${name}`);
  }
  assert.equal(await page.textContent('#answered'), '1/30', 'only the tap answered');
  assert.deepEqual(page.errors, []);
});

test('review opens on the wrong questions, one at a time with the right answer; it fits the window, and on a phone it scrolls with the buttons at the bottom', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  const exam = await startExam(page);
  const misses = exam.ids.slice(3, 5);
  await setExam(page, { answers: rightAnswers(exam, misses) });
  await submit(page);
  await page.click(`[data-review="4"]`);
  await page.waitForSelector('#rv-next');
  assert.match(await page.textContent('.q-num'), /Câu 5\/30/);
  assert.equal(await page.getAttribute('#only-wrong', 'aria-pressed'), 'true');
  assert.equal(await page.locator('.review-item, .q-body').count(), 1);
  assert.equal(await page.locator('.option.right').count(), 1);
  assert.equal(await page.locator('.explain').count(), QUESTIONS[exam.ids[4] - 1].explain ? 1 : 0, 'the explanation shows when the question has one');
  assert.equal(await page.locator('.nav-grid .right').count() + await page.locator('.nav-grid .wrong').count(), 30);
  await page.click('#rv-prev');
  assert.match(await page.textContent('.q-num'), /Câu 4\/30/);
  assert.ok(await page.isDisabled('#rv-prev'));
  assert.equal(await page.isVisible('#more-below'), false);
  const actions = await page.locator('.q-actions').boundingBox();
  assert.ok(actions.y + actions.height <= 844 + 1, 'the buttons stay on screen');
  await page.click('a.btn[href*="/h/"]:not([href$="/review"])');
  await page.click('a.btn[href$="/review"]');
  assert.match(await page.textContent('.q-num'), /Câu 4\/30/, 'Xem lại bài opens on the first wrong one');
  await page.setViewportSize({ width: 1024, height: 768 });
  const size = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
  assert.ok(size[0] <= size[1] + 1, `review page is ${size[0]} tall in ${size[1]}`);
});

test('review shows the explanation of a missed question next to Hỏi Google', async () => {
  const page = await freshPage();
  const exam = await startExam(page);
  const missed = exam.ids.find((id) => QUESTIONS[id - 1].explain);
  await setExam(page, { answers: { ...rightAnswers(exam, [missed]), [missed]: wrongAnswer(missed) } });
  await submit(page);
  await page.click('a.btn[href$="/review"]');
  await page.click(`[data-goto="${exam.ids.indexOf(missed)}"]`);
  assert.match(await page.textContent('.q-body .explain'), new RegExp(`Vì sao: ${QUESTIONS[missed - 1].explain.why.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.ok(await page.isVisible('#ask-google'));
  assert.deepEqual(page.errors, []);
});

test('a missed question asks Google in a new tab with its picture and words; a right one does not', async () => {
  const page = await freshPage({ viewport: { width: 320, height: 700 } });
  const exam = await startExam(page);
  const [pictured, plain] = [true, false].map((want) => exam.ids.find((id) => Boolean(QUESTIONS[id - 1].image) === want));
  const right = exam.ids.find((id) => ![pictured, plain].includes(id));
  await setExam(page, { answers: { ...rightAnswers(exam, [pictured, plain]), [pictured]: wrongAnswer(pictured) } });
  await submit(page);
  await page.click('a.btn[href$="/review"]');
  const open = (id) => page.click(`[data-goto="${exam.ids.indexOf(id)}"]`);
  const asked = [];
  await page.context().route(/google\.com/, (route) => { asked.push(route.request()); return route.fulfill({ body: 'ok' }); });
  const ask = async (id) => {
    await open(id);
    const [tab] = await Promise.all([page.context().waitForEvent('page'), page.click('#ask-google')]);
    await tab.waitForLoadState();
    const url = await tab.evaluate(() => location.href);
    assert.equal(await tab.evaluate(() => document.referrer), '');
    await tab.close();
    return { host: new globalThis.URL(url).host, ...Object.fromEntries(new globalThis.URL(url).searchParams) };
  };
  const lens = await ask(pictured);
  assert.equal(lens.host, 'lens.google.com');
  assert.equal(lens.url, await page.locator('.q-img').evaluate((img) => img.src));
  assert.ok(lens.q.includes(QUESTIONS[pictured - 1].text) && lens.q.includes(`Tôi chọn: ${wrongAnswer(pictured)}.`));
  const search = await ask(plain);
  assert.equal(search.host, 'www.google.com');
  assert.ok(search.q.includes(QUESTIONS[plain - 1].text) && search.q.includes('Tôi bỏ trống.'));
  assert.equal(asked.length, 2);
  assert.equal(await page.getAttribute('#only-wrong', 'aria-pressed'), 'true', 'review from the result starts on the wrong ones');
  for (const width of [320, 360, 390, 521, 1024]) {
    await page.setViewportSize({ width, height: 700 });
    const [panel, prev, next, link] = await Promise.all(['.exam > section', '#rv-prev', '#rv-next', '#ask-google'].map((sel) => page.locator(sel).boundingBox()));
    assert.ok(next.x + next.width <= panel.x + panel.width && next.width >= 44, `next fits at ${width}`);
    assert.ok(Math.abs(next.y - link.y) < 2 && link.x + link.width <= next.x, `one row at ${width}`);
    assert.equal(width <= 520, prev.width < 60 && next.width < 60, `arrows only on phones, at ${width}`);
  }
  await page.setViewportSize({ width: 390, height: 700 });
  assert.equal(await page.getByRole('button', { name: /Câu sai trước/ }).count(), 1);
  await page.click('#only-wrong');
  await open(right);
  assert.equal(await page.locator('#ask-google').count(), 0);
  assert.deepEqual(page.errors, []);
});

test('the result can be shared as a 1080x1080 picture with the site address', async () => {
  const page = await freshPage();
  await page.addInitScript(() => {
    const drawn = [];
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { drawn.push(String(text)); return fill.call(this, text, ...rest); };
    globalThis.drawnText = drawn;
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    globalThis.drawnImages = 0;
    CanvasRenderingContext2D.prototype.drawImage = function (...args) { globalThis.drawnImages += 1; return draw.apply(this, args); };
  });
  await page.reload();
  await page.waitForSelector('.loading', { state: 'detached' });
  const exam = await startExam(page);
  await setExam(page, { answers: rightAnswers(exam) });
  await submit(page);
  assert.equal(await page.locator('#share-result svg.icon').count(), 1);
  await page.click('#share-result');
  await page.waitForSelector('dialog[open] .share-img');
  assert.equal(await page.locator('#share-download svg.icon').count(), 1);
  for (const where of ['#share-result', 'dialog[open]']) assert.doesNotMatch(await page.textContent(where), /\p{Extended_Pictographic}/u, `emoji in ${where}`);
  const image = await page.$eval('.share-img', (img) => ({ alt: img.alt, src: img.src.slice(0, 22), width: img.naturalWidth, height: img.naturalHeight }));
  assert.deepEqual(image, { alt: 'Ảnh kết quả: Lý thuyết · Hạng B, đạt, 30/30 câu đúng', src: 'data:image/png;base64,', width: 1080, height: 1080 });
  const drawn = await page.evaluate(() => globalThis.drawnText.join(' | '));
  const goat = (await page.textContent('.bubble')).trim();
  assert.ok(drawn.replace(/ \| /g, ' ').includes(goat), 'the goat line is on the picture');
  assert.equal(await page.evaluate(() => globalThis.drawnImages), 2, 'the goat and the logo are drawn');
  assert.match(drawn, /Lý thuyết · Hạng B[\s\S]*ĐẠT[\s\S]*30\/30 câu đúng[\s\S]*Thông tư 12\/2025\/TT-BCA[\s\S]*Đúng 30\/30 câu và không sai câu điểm liệt\.[\s\S]*Ôn thi bằng lái \| thibanglai\.datnguye\.me/);
  assert.doesNotMatch(drawn, /http|www\./);
  assert.match(drawn, /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2} · Làm trong 00:\d{2}/);
  assert.match(await page.textContent('#main'), /30\/30 câu đúng\s*Làm trong 00:\d{2}/);
  for (const id of exam.ids) assert.ok(!drawn.includes(QUESTIONS[id - 1].text.slice(0, 30)), `question ${id} is on the picture`);
  assert.equal(await page.locator('#share-native').count(), 0);
  assert.match(await page.textContent('dialog[open]'), /Trình duyệt này không chia sẻ ảnh thẳng được/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#share-download')]);
  assert.equal(download.suggestedFilename(), 'ket-qua-on-thi-bang-lai.png');
  assert.deepEqual(page.errors, []);
});

test('where files can be shared, the picture goes to the system share sheet', async () => {
  const page = await freshPage();
  await page.addInitScript(() => {
    globalThis.shared = [];
    navigator.canShare = (data) => Boolean(data?.files?.length);
    navigator.share = async (data) => { globalThis.shared.push(data.files.map((f) => [f.name, f.type])); };
  });
  await page.reload();
  await page.waitForSelector('.loading', { state: 'detached' });
  const exam = await startExam(page);
  await setExam(page, { answers: rightAnswers(exam, exam.criticalIds) });
  await submit(page);
  await page.click('#share-result');
  await page.waitForSelector('#share-native');
  assert.match(await page.getAttribute('.share-img', 'alt'), /không đạt, 29\/30 câu đúng/);
  await page.click('#share-native');
  await page.waitForFunction(() => globalThis.shared.length === 1);
  assert.deepEqual(await page.evaluate(() => globalThis.shared), [[['ket-qua-on-thi-bang-lai.png', 'image/png']]]);
});

test('a broken saved exam shows nothing running instead of crashing', async () => {
  const page = await freshPage();
  await startExam(page);
  await setExam(page, { rule: 'gone' });
  assert.match(await page.textContent('#main'), /Không có bài thi đang làm/);
  assert.deepEqual(page.errors, []);
});

test('a second tab cannot change or resubmit a submitted exam', async () => {
  const page = await freshPage();
  const exam = await startExam(page);
  await setExam(page, { answers: rightAnswers(exam) });
  const second = await page.context().newPage();
  await second.goto(`${URL}#/m/b/exam`);
  await second.waitForSelector('.q-text');
  await submit(page);
  await second.click('input[data-answer="1"]');
  await second.click('#submit').catch(() => {});
  const history = await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:history')));
  assert.equal(history.length, 1);
  assert.equal(history[0].correct, 30);
});

test('before 01/03/2027 the new rules are announced; after, they apply with an estimated draw that says so', async () => {
  const before = await freshPage({ now: Date.parse('2027-02-28T09:00:00+07:00') });
  await before.click('a.card-link[href="#/m/b"]');
  await before.waitForSelector('.next-step');
  assert.match(await before.textContent('#main'), /Từ 01\/03\/2027 đề thi đổi: 50 câu trong 33 phút, đạt từ 45, bỏ câu điểm liệt/);
  assert.match(await before.textContent('.notice'), /Thông tư 108\/2026/, 'the module page gives the whole notice');
  await before.click('a.path-card[href$="/theory"]');
  await before.waitForSelector('#h-exam');
  assert.equal(await before.textContent('.notice'), '◷ Từ 01/03/2027 đề thi đổi: 50 câu trong 33 phút, đạt từ 45, bỏ câu điểm liệt.', 'Lý thuyết gives one short line');
  const after = await freshPage({ now: Date.parse('2027-03-01T09:00:00+07:00') });
  await after.click('a.card-link[href="#/m/b"]');
  await after.waitForSelector('.rules-card');
  assert.match(await after.textContent('.rules-card'), /Thông tư 108\/2026[\s\S]*Đang áp dụng/);
  await after.click('a.path-card[href$="/theory"]');
  await after.waitForSelector('#h-exam');
  assert.match(await after.textContent('[aria-labelledby="h-exam"]'), /Số câu mỗi chương là tạm tính/);
  assert.equal(await after.locator('#rule-pick').count(), 0, 'one rule set left, nothing to choose');
  await after.click('#start-exam');
  await after.waitForSelector('.q-text');
  assert.match(await after.textContent('#main'), /Câu 1\/50/);
  assert.deepEqual(after.errors, []);
});

test('every history row opens that attempt\'s result and review', async () => {
  const page = await freshPage();
  const first = await startExam(page);
  await setExam(page, { answers: rightAnswers(first) });
  await submit(page);
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  const second = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
  await setExam(page, { answers: rightAnswers(second, second.ids.slice(0, 5)) });
  await submit(page);
  await page.goto(`${URL}#/m/b/theory`);
  await page.waitForSelector('#h-hist');
  const rows = page.locator('[aria-labelledby="h-hist"] .table-wrap tbody a');
  assert.equal(await rows.count(), 2);
  await rows.nth(1).click();
  await page.waitForSelector('#h-verdict');
  assert.match(await page.textContent('#main'), /✓ ĐẠT[\s\S]*30\/30/);
  await page.click('a.btn[href$="/review"]');
  await page.waitForSelector('#rv-next');
  assert.match(await page.textContent('#main'), /Xem lại bài · 30\/30/);
  await page.click('a.btn[href*="/h/"]:not([href$="/review"])');
  await rows.first().waitFor({ state: 'detached' }).catch(() => {});
  await page.goto(`${URL}#/m/b/theory`);
  await page.locator('[aria-labelledby="h-hist"] .table-wrap tbody a').first().click();
  await page.waitForSelector('#h-verdict');
  assert.match(await page.textContent('#main'), /KHÔNG ĐẠT[\s\S]*25\/30/);
  assert.deepEqual(page.errors, []);
});

test('the history shows three attempts, then ten more at a time on demand', async () => {
  const page = await freshPage();
  await page.evaluate(() => localStorage.setItem('lms:b:history', JSON.stringify(Array.from({ length: 23 }, (_, i) => {
    const startedAt = 1_780_000_000_000 - i * 86_400_000;
    return { at: startedAt + 600_000, startedAt, rule: 'tt12-2025', correct: 0, total: 30, passed: false, failReason: 'score', passMark: 27, exam: { rule: 'tt12-2025', ids: Array.from({ length: 30 }, (_, n) => n + 1), criticalIds: [], answers: {}, startedAt, timedOut: false } };
  }))));
  await page.goto(`${URL}#/m/b/theory`);
  await page.waitForSelector('#h-hist');
  const rows = page.locator('[aria-labelledby="h-hist"] .table-wrap tbody tr');
  assert.match(await page.textContent('#h-hist'), /Lịch sử thi \(23 lần\)/);
  assert.equal(await rows.count(), 3);
  assert.equal(await page.textContent('#history-more'), 'Xem thêm 10 lần');
  await page.click('#history-more');
  assert.equal(await rows.count(), 13);
  assert.equal(await page.evaluate(() => document.activeElement.closest('tr') === document.querySelectorAll('[aria-labelledby="h-hist"] .table-wrap tbody tr')[3]), true);
  assert.equal(await page.textContent('#live'), 'Đang hiện 13/23 lần thi');
  await page.click('#history-more');
  assert.equal(await rows.count(), 23);
  assert.equal(await page.locator('#history-more').count(), 0);
  await page.goto(`${URL}#/`);
  await page.goto(`${URL}#/m/b/theory`);
  await page.waitForSelector('#h-hist');
  assert.equal(await rows.count(), 3);
  assert.equal(await page.textContent('#live'), '', 'a new page starts with nothing said');
  assert.deepEqual(page.errors, []);
});

test('a question image opens larger in a dialog and closes with Escape', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  const exam = await startExam(page);
  const withImage = exam.ids.findIndex((id) => QUESTIONS[id - 1].image);
  await page.click(`[data-goto="${withImage}"]`);
  await page.click('[data-zoom]');
  await page.waitForSelector('dialog[open] .zoom-img');
  await page.waitForFunction(() => ['.q-img', '.zoom-img'].every((s) => { const img = document.querySelector(s); return img.complete && img.naturalWidth > 0; }));
  const [small, large] = await page.evaluate(() => [document.querySelector('.q-img').getBoundingClientRect().width, document.querySelector('.zoom-img').getBoundingClientRect().width]);
  assert.ok(large > small, `zoomed ${large} is not larger than ${small}`);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('dialog[open]'), false);
  assert.deepEqual(page.errors, []);
});

test('answering and flagging update in place without rebuilding the question', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  const exam = await startExam(page);
  const withImage = exam.ids.findIndex((id) => QUESTIONS[id - 1].image);
  await page.click(`[data-goto="${withImage}"]`);
  await page.evaluate(() => { document.querySelector('.q-img').dataset.marker = 'same'; });
  await page.click('input[data-answer="1"]');
  await page.click('#flag');
  const state = await page.evaluate((i) => ({
    marker: document.querySelector('.q-img')?.dataset.marker,
    chosen: [...document.querySelectorAll('.q-body .option')].map((o) => o.classList.contains('chosen')),
    answered: document.getElementById('answered').textContent,
    cell: document.querySelector(`[data-goto="${i}"]`).className,
    flag: document.getElementById('flag').getAttribute('aria-pressed'),
    flagLabel: document.querySelector('#flag .lbl')?.textContent.trim(),
    flagBox: ['prev', 'flag', 'next'].map((id) => document.getElementById(id).getBoundingClientRect()).map((r) => [r.left, r.right, r.width]),
    theme: document.querySelectorAll('#theme svg').length,
  }), withImage);
  const [prevBox, flagBox, nextBox] = state.flagBox;
  assert.equal(state.flagLabel, 'Bỏ đánh dấu');
  assert.ok(flagBox[0] >= prevBox[1] && flagBox[1] <= nextBox[0], `flag button sits between the arrows: ${JSON.stringify(state.flagBox)}`);
  assert.ok(await page.isVisible('#flag .lbl'), 'the flag says what it does on a phone');
  assert.equal(state.marker, 'same');
  assert.equal(state.chosen[0], true);
  assert.ok(state.chosen.slice(1).every((c) => !c));
  assert.equal(state.answered, '1/30');
  assert.match(state.cell, /answered/);
  assert.match(state.cell, /flagged/);
  assert.equal(state.flag, 'true');
  assert.equal(state.theme, 1);
  assert.deepEqual(page.errors, []);
});

/** Stands in for adsbygoogle.js: every push fills each empty slot with an iframe, as AdSense does. */
const ADS_STUB = `window.__adsScript = true;
(() => {
  const queue = window.adsbygoogle;
  const fill = () => document.querySelectorAll('ins.adsbygoogle:not([data-filled])').forEach((ins, n) => {
    ins.dataset.filled = '1';
    const frame = document.createElement('iframe');
    frame.src = 'https://ad-frame.test/' + ins.dataset.adSlot + '?' + Date.now() + n;
    ins.append(frame);
  });
  queue.push = (...items) => { fill(); return Array.prototype.push.apply(queue, items); };
  fill();
})();`;
const ADS = { client: 'ca-pub-0000000000000000', slots: { catalog: '111', module: '222', result: '333', study: '444', sim: '555' } };

/** Hộp hỏi ý › Quản lý cài đặt: keep ads but not personalized ones. */
async function pickStandard(page) {
  await page.click('#consent-manage');
  await page.uncheck('#consent-personal');
  await page.click('#consent-save');
}

/** A page whose config enables ads, with every Google request stubbed and counted. */
async function adsPage(options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  const google = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', ads: ADS } }));
  const frames = [];
  await context.route(/googlesyndication\.com/, (route) => { google.push(route.request().url()); return route.fulfill({ contentType: 'text/javascript', body: ADS_STUB }); });
  await context.route(/ad-frame\.test/, (route) => { frames.push(route.request().url()); return route.fulfill({ contentType: 'text/html', body: '<p>ad</p>' }); });
  await page.goto(URL);
  await page.waitForSelector('.loading', { state: 'detached' });
  return Object.assign(page, { errors, google, frames });
}

test('with ads configured, nothing from Google loads before a choice and the bar never shows on exam pages', async () => {
  const page = await adsPage();
  assert.ok(await page.isVisible('dialog#consent[open]'));
  assert.equal(await page.locator('.ad-slot').count(), 0);
  await page.evaluate(() => { location.hash = '#/m/b/theory'; });
  await page.waitForSelector('#start-exam');
  await page.evaluate(() => document.querySelector('#start-exam').click());
  await page.waitForSelector('.q-text');
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
  assert.deepEqual(page.google, []);
  assert.deepEqual(page.errors, []);
});

test('standard ads load non-personalized, only on content pages, one slot per page visit, none on the exam', async () => {
  const page = await adsPage();
  await pickStandard(page);
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
  assert.equal(await page.locator('.ad-slot').count(), 0, 'the catalog is navigation, no ad there');
  await page.click('a.card-link[href="#/m/b"]');
  await page.waitForSelector('.ad-slot ins[data-ad-slot="222"]');
  assert.ok(await page.isVisible('.guide-card'), 'the module page carries the exam guides');
  assert.equal(await page.evaluate(() => window.adsbygoogle.requestNonPersonalizedAds), 1);
  assert.equal(page.google.length, 1);
  const pushes = await page.evaluate(() => window.adsbygoogle.length);
  await page.click('#theme');
  assert.equal(await page.evaluate(() => window.adsbygoogle.length), pushes, 'a re-render must not request again');
  await page.evaluate(() => { location.hash = '#/m/b/study/99'; });
  await page.waitForSelector('.empty');
  assert.equal(await page.locator('.ad-slot').count(), 0, 'no ad on an empty state');
  await page.evaluate(() => { location.hash = '#/m/b/theory'; });
  await page.waitForSelector('#h-hist');
  assert.equal(await page.locator('.ad-slot').count(), 0, 'no ad on the theory page');
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  assert.equal(await page.locator('.ad-slot').count(), 0);
  assert.equal(await page.isVisible('#tail'), false);
  assert.deepEqual(page.errors, []);
});

test('refusing after accepting reloads the page and leaves no Google script', async () => {
  const page = await adsPage();
  await page.click('[data-consent="accept"]');
  await page.click('a.card-link[href="#/m/b"]');
  await page.waitForSelector('.ad-slot');
  assert.equal(await page.evaluate(() => window.adsbygoogle.requestNonPersonalizedAds), 0);
  await page.click('[data-consent-settings="foot"]');
  await Promise.all([page.waitForEvent('load'), page.click('[data-consent="reject"]')]);
  await page.waitForSelector('.loading', { state: 'detached' });
  assert.equal(await page.locator('.ad-slot').count(), 0);
  assert.equal(await page.evaluate(() => Boolean(window.__adsScript) || Boolean(document.querySelector('script[src*="googlesyndication"]'))), false);
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
});

test('the privacy page explains data use and offers the ad settings', async () => {
  const page = await adsPage({ viewport: { width: 390, height: 844 } });
  await page.click('#consent a[href="#/privacy"]');
  await page.waitForSelector('.privacy');
  assert.match(await page.textContent('.privacy'), /Tiến độ, đáp án, lịch sử thi và điểm sa hình của bạn chỉ nằm trong trình duyệt[\s\S]*Ảnh kết quả[\s\S]*tự chia sẻ hay tải về[\s\S]*Bản sao lưu cũng vậy: tạo và đọc trong trình duyệt, chỉ rời máy khi bạn tự gửi tệp\.[\s\S]*Hỏi Google[\s\S]*gửi cho Google[\s\S]*cookie[\s\S]*Rút lại đồng ý/);
  assert.ok(await page.isVisible('.privacy [data-consent-settings="page"]'));
  assert.equal(await page.locator('#feedback').count(), 0);
  assert.doesNotMatch(await page.textContent('.privacy'), /Báo lỗi câu hỏi/);
  const size = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  assert.ok(size[0] <= size[1] + 1);
});

/** A page whose config turns on Thống kê lượt truy cập, with gtag.js and every Analytics hit stubbed and counted. */
async function analyticsPage(hash = '') {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  const google = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', analytics: 'G-TEST1' } }));
  await context.route(/googletagmanager\.com|google-analytics\.com/, (route) => { google.push(route.request().url()); return route.fulfill({ contentType: 'text/javascript', body: '' }); });
  await page.goto(`${URL}${hash}`);
  await page.waitForSelector('.loading', { state: 'detached' });
  return Object.assign(page, { errors, google });
}

/** What the page queued for gtag.js, as plain arrays. */
const queued = (page) => page.evaluate(() => JSON.parse(JSON.stringify((window.dataLayer ?? []).map((entry) => Array.from(entry)))));
const pageViews = async (page) => (await queued(page)).filter(([command, name]) => command === 'event' && name === 'page_view').length;

test('Hộp hỏi ý blocks the page until a choice, Esc does not close it, and refusing loads nothing from Google', async () => {
  const page = await analyticsPage();
  assert.ok(await page.isVisible('dialog#consent[open]'));
  assert.ok(await page.evaluate(() => document.querySelector('#consent').matches(':modal')), 'a blocking dialog');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.consent), 'accept');
  assert.match(await page.textContent('#consent-title'), /để đếm lượt truy cập, giúp mình biết trang nào có ích/);
  await page.keyboard.press('Escape');
  assert.ok(await page.isVisible('dialog#consent[open]'), 'Esc never closes it before a choice');
  await page.click('[data-consent="reject"]');
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
  await openTheory(page);
  assert.deepEqual(page.google, []);
  assert.deepEqual(await queued(page), []);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('lms:consent')).analytics), false);
  assert.deepEqual(page.errors, []);
});

test('accepting loads gtag.js once and sends one page_view per page, never with the part after ? of a shared link', async () => {
  const page = await analyticsPage('#/m/b/daily?d=2026-12-07&s=90&w=18&n=An');
  assert.equal(await page.isVisible('dialog#consent[open]'), false, 'no box on a game page');
  await page.evaluate(() => { location.hash = '#/m/b'; });
  await page.waitForSelector('dialog#consent[open]');
  await page.click('[data-consent="accept"]');
  assert.equal(page.google.filter((url) => url.includes('/gtag/js?id=G-TEST1')).length, 1);
  assert.equal(await pageViews(page), 1);
  await page.click('#theme');
  assert.equal(await pageViews(page), 1, 'a re-render sends nothing');
  await page.evaluate(() => { location.hash = '#/m/b/daily?d=2026-12-07&s=90&w=18&n=An'; });
  await page.waitForSelector('#daily-start');
  await page.evaluate(() => { location.hash = '#/m/b/daily?d=2026-12-07&s=80&w=17&n=Binh'; });
  await page.waitForTimeout(100);
  assert.equal(await pageViews(page), 2, 'only the part after ? changed: no new page_view');
  const config = (await queued(page)).find(([command]) => command === 'config');
  assert.deepEqual(config[2], { page_location: `${URL}#/m/b`, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const locations = (await queued(page)).flatMap((entry) => entry.flatMap((arg) => (arg?.page_location ? [arg.page_location] : [])));
  assert.ok(locations.includes(`${URL}#/m/b/daily`));
  assert.ok(locations.every((at) => !at.includes('?')), locations.join(' '));
  assert.equal(page.google.length, 1);
  assert.deepEqual(page.errors, []);
});

test('Cài đặt quyền riêng tư reopens the box over the saved choice; Esc or leaving keeps it, taking statistics back reloads', async () => {
  const page = await analyticsPage();
  await page.click('[data-consent="accept"]');
  await page.click('[data-consent-settings="foot"]');
  assert.ok(await page.isVisible('dialog#consent[open]'));
  assert.ok(await page.isChecked('#consent-analytics'));
  assert.equal(await page.locator('#consent-ads').count(), 0, 'no ad box without ads');
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.consentSettings), 'foot');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('lms:consent')).analytics), true);
  await page.click('[data-consent-settings="foot"]');
  await page.click('#consent a[href="#/privacy"]');
  await page.waitForSelector('.privacy');
  assert.equal(await page.isVisible('dialog#consent[open]'), false, 'leaving the page closes the box and changes nothing');
  assert.match(await page.textContent('.privacy'), /Thống kê lượt truy cập: khi bạn đồng ý, Google Analytics đặt cookie _ga[\s\S]*cuộn gần hết trang/);
  assert.doesNotMatch(await page.textContent('.privacy'), /Trung tâm quảng cáo/);
  await page.click('.privacy [data-consent-settings="page"]');
  await page.uncheck('#consent-analytics');
  await Promise.all([page.waitForEvent('load'), page.click('#consent-save')]);
  await page.waitForSelector('.loading', { state: 'detached' });
  assert.deepEqual(await queued(page), []);
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
  assert.deepEqual(page.errors, []);
});

test('with ads and statistics, Quản lý cài đặt ties Quảng cáo phù hợp với tôi to Quảng cáo của Google and focus returns to the page', async () => {
  const page = await adsPage();
  await page.click('#consent-manage');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'consent-ads');
  await page.uncheck('#consent-ads');
  assert.ok(await page.isDisabled('#consent-personal'));
  assert.equal(await page.isChecked('#consent-personal'), false);
  await page.check('#consent-ads');
  assert.equal(await page.isDisabled('#consent-personal'), false);
  await page.click('#consent-save');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  assert.deepEqual(await page.evaluate(() => { const { analytics, ads } = JSON.parse(localStorage.getItem('lms:consent')); return { analytics, ads }; }), { analytics: false, ads: 'standard' });
  assert.deepEqual(page.errors, []);
});

test('re-rendering a page with an ad never reloads the ad', async () => {
  const page = await adsPage();
  await pickStandard(page);
  await openTheory(page);
  await page.click('a[href$="/study/1"]');
  await page.waitForSelector('#tail-ad iframe');
  await page.waitForTimeout(200);
  const loads = page.frames.length;
  await page.evaluate(() => { document.querySelector('#tail-ad iframe').dataset.marker = 'same'; });
  await page.click('#theme');
  await page.click('[data-reveal]');
  await page.click('#reveal-all');
  await page.waitForTimeout(200);
  assert.equal(page.frames.length, loads, 'the ad iframe loaded again without navigation');
  assert.equal(await page.evaluate(() => document.querySelector('#tail-ad iframe')?.dataset.marker), 'same');
  assert.equal(await page.getAttribute('#tail-ad ins', 'data-ad-slot'), '444');
  assert.deepEqual(page.errors, []);
});

test('weak questions gather misses across exams, drill them until mastered, and summarise chapters', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await openTheory(page);
  await page.waitForSelector('#h-weak');
  assert.match(await page.textContent('#h-weak + *'), /có sau bài thi hoặc chặng đầu tiên/);
  assert.match(await page.textContent('[aria-labelledby="h-study"]'), /Chưa làm câu nào\. Còn khoảng 60 đề nữa \(ước tính\) thì gặp đủ mọi câu\./);
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  const exam = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
  const [miss] = exam.ids.filter((id) => !exam.criticalIds.includes(id));
  await setExam(page, { answers: { ...rightAnswers(exam, [miss]), [miss]: wrongAnswer(miss) } });
  await submit(page);
  await page.click('a[href$="/weak"]');
  await page.waitForSelector('#h-weaklist');
  assert.match(await page.textContent('#h-weaklist'), /Câu hay sai \(1\)/);
  assert.match(await page.textContent('.weak-drill'), new RegExp(`Câu 1/1[\\s\\S]*Câu ${miss}[\\s\\S]*Sai 1/1 lần[\\s\\S]*Lần trước bạn chọn ${wrongAnswer(miss)}`));
  assert.ok(await page.locator('#h-chap ~ .table-wrap .rate').count() >= 1);
  const right = QUESTIONS[miss - 1].answer;
  await page.click(`[data-drill="${miss}"][data-n="${right}"]`);
  assert.match(await page.textContent('.weak-drill'), /✓ Đúng[\s\S]*✓ Xong lượt luyện/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'drill-again');
  await page.click('#drill-again');
  await page.click(`[data-drill="${miss}"][data-n="${right}"]`);
  assert.match(await page.textContent('.weak-drill'), /✓ Đã thuộc/);
  await page.reload();
  await page.waitForSelector('#h-weaklist');
  assert.match(await page.textContent('#main'), /Bạn đã thuộc mọi câu từng sai/);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(scrollWidth <= 390, `page ${scrollWidth}px wide`);
  assert.deepEqual(page.errors, []);
});

const MODULE_B = JSON.parse(fs.readFileSync(path.join(DATA, 'b/module.json'), 'utf8'));
const VOICE_COUNT = 2 + Object.keys(MODULE_B.simulator.voice.names).length + Object.keys(MODULE_B.simulator.voice.clips).length + 2 + 3;

const COURSE_B = JSON.parse(fs.readFileSync(path.join(DATA, 'b/course.json'), 'utf8'));
const right = (q) => q.options.findIndex((o) => o.fault === null);
const wrong = (q) => q.options.findIndex((o) => o.fault !== null);

const PAINT = 'path[stroke="var(--paint)"][stroke-width="0.2"], path[stroke="#f0c419"][stroke-width="0.3"], path[stroke="#f0c419"][stroke-width=".12"], rect[fill="var(--paint)"], rect[fill="var(--rail-bed)"], circle.light, rect[stroke="#c8302a"], rect[stroke="var(--hazard)"], path[fill="var(--hazard)"]';
const KERB_ZONE = 50;

/** Exercise numbers whose centre is on the road, whose disc reaches a road edge line, or that sit on a line, crosswalk, rail deck, light, bay, pocket or hazard diamond of the map (the paint each exercise teaches); the backing-up zone of bài 7 is road, so only its centre test applies. */
const pinsOnPaint = (page) => page.$$eval('a.ex-pin', (pins, [paint, zone]) => {
  const svg = document.querySelector('.course-wrap svg.course');
  const marks = [...svg.querySelectorAll(paint)].filter((el) => el.getAttribute('stroke') !== '#c8302a' || el.getBBox().width * el.getBBox().height < zone).map((el) => el.getBoundingClientRect());
  const roads = [...svg.querySelectorAll('[fill="var(--asphalt)"]')];
  const edges = [...svg.querySelectorAll('path[fill="var(--paint)"][stroke="var(--paint)"]')];
  const toSvg = (x, y) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
  return pins.filter((pin) => {
    const r = pin.getBoundingClientRect();
    const [cx, cy, radius] = [r.x + r.width / 2, r.y + r.height / 2, r.width / 2];
    const rim = Array.from({ length: 24 }, (_, i) => toSvg(cx + radius * Math.cos((i * Math.PI) / 12), cy + radius * Math.sin((i * Math.PI) / 12)));
    return roads.some((el) => el.isPointInFill(toSvg(cx, cy)))
      || rim.some((p) => edges.some((el) => el.isPointInFill(p) || el.isPointInStroke(p)))
      || marks.some((m) => Math.hypot(Math.max(m.left - cx, 0, cx - m.right), Math.max(m.top - cy, 0, cy - m.bottom)) < radius);
  }).map((pin) => pin.textContent);
}, [PAINT, KERB_ZONE]);

/** Every question of the rehearsal shows the car inside its figure, answered with the first option until the verdict. */
async function carInEveryFigure(page) {
  const missing = [];
  for (let i = 1; !(await page.locator('#h-rr').count()); i += 1) {
    const inside = await page.$eval('.reh-fig svg', (svg) => {
      const car = svg.querySelector('.car');
      if (!car) return false;
      const [box, frame] = [car.getBoundingClientRect(), svg.getBoundingClientRect()];
      return box.left >= frame.left && box.right <= frame.right && box.top >= frame.top && box.bottom <= frame.bottom;
    });
    if (!inside) missing.push(i);
    await page.click('[data-pick="0"]');
    await page.click('#reh-next');
  }
  return missing;
}

/** Checked at 390 px and again at 320 px, the narrowest phone, then back at 390. */
async function assertPinsReadable(page) {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await pinsReadableNow(page, width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
}

async function pinsReadableNow(page, width) {
  const [pin, slope] = await Promise.all([page.locator('a.ex-pin', { hasText: /^3$/ }).boundingBox(), page.locator('svg.course text.c-label', { hasText: 'Dốc' }).boundingBox()]);
  assert.ok(slope.x >= pin.x + pin.width || slope.x + slope.width <= pin.x || slope.y + slope.height <= pin.y || slope.y >= pin.y + pin.height, `number 3 leaves Dốc 10% readable at ${width} px`);
  const pins = await page.$$eval('a.ex-pin', (all) => all.map((a) => { const r = a.getBoundingClientRect(); return [a.textContent, r.x, r.y, r.width]; }));
  const touching = pins.flatMap(([a, ax, ay, size], i) => pins.slice(i + 1).filter(([, bx, by]) => Math.hypot(ax - bx, ay - by) < size).map(([b]) => `${a}-${b}`));
  assert.deepEqual(touching, [], `no exercise number covers another at ${width} px`);
}

const SIM_ORDER = ['page-head', 'map-panel', 'rule-line', 'paths', 'ex-panel'];
/** The Sa hình page's blocks in document order: Sơ đồ sân right under the picks, the exercise list last. */
const simOrder = (page) => page.$$eval(SIM_ORDER.map((c) => `.${c}`).join(', '), (all, names) => all.map((e) => names.find((c) => e.classList.contains(c))), SIM_ORDER);

async function openSim(page) {
  await page.click('a.card-link[href="#/m/b"]');
  await page.click('a.path-card[href$="/sim"]');
  await page.waitForSelector('#h-course');
}

test('the catalog card opens the module page: one next step, the two tracks, the guides and the rule sets of both parts', async () => {
  const page = await freshPage();
  await page.click('a.card-link[href="#/m/b"]');
  await page.waitForSelector('.next-step');
  assert.match(await page.textContent('.next-step'), /Nên làm tiếp[\s\S]*Xem lộ trình lấy bằng[\s\S]*Học chặng 1/);
  assert.equal(await page.getAttribute('.next-step a.btn', 'href'), '#/m/b/learn/1');
  assert.match(await page.textContent('.crumbs'), /Danh mục › Hạng B$/);
  assert.match(await page.textContent('a.path-card[href$="/sim"]'), /Sa hình[\s\S]*Đã học 0\/11 bài/);
  assert.equal(await page.locator('.hub-stats a[href="#/m/b/stats"]').evaluate((a) => getComputedStyle(a).fontWeight), '600');
  await page.click('.rules-card summary');
  assert.match(await page.textContent('.rules-card'), /Một văn bản quy định cả hai phần thi[\s\S]*Lý thuyết[\s\S]*Sa hình[\s\S]*80\/100/);
  await page.click('.guide-card summary');
  assert.ok(await page.isVisible('.guide'));
  assert.deepEqual(await page.$$eval('a.guide-card', (all) => all.map((a) => a.getAttribute('href'))), ['#/m/b/journey', '#/m/b/day']);
  assert.deepEqual(page.errors, []);
});

test('Sa hình: the gearbox, two steps, eleven exercises with the map, the examiner lines playable, no driving controls', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await openSim(page);
  assert.match(await page.textContent('h1'), /^Sa hình · Hạng B$/);
  assert.match(await page.textContent('.crumbs'), /Danh mục › Hạng B › Sa hình$/);
  assert.ok(await page.isVisible('svg.course[role="img"]'));
  assert.equal(await page.locator('a.ex-pin').count(), 11);
  await assertPinsReadable(page);
  assert.equal(await page.locator('.ex-links > li').count(), 11);
  assert.match(await page.textContent('main'), /Từ 01\/03\/2027 sa hình đổi: thêm 3 lỗi chung, ngã tư dừng cách vạch tới 1000 mm/);
  await page.click('.general summary');
  assert.match(await page.textContent('.general .fault-table'), /Chết máy\s*−5/);
  await page.click('.voice-card summary');
  assert.equal(await page.locator('.voice-list [data-play]').count(), VOICE_COUNT);
  assert.equal(await page.locator('.voice-list li:not(:has(button.play[aria-label^="Nghe: "]))').count(), 0);
  assert.match(await page.textContent('.voice-card'), /Piper .*CC BY 4\.0/);
  assert.equal(await page.locator('#main input:not([name="gearbox"]):not([name="course"])').count(), 0, 'nothing on the page drives the car');
  await page.click('[data-play="start"]');
  assert.match(await page.textContent('#live'), /Bắt đầu: Bắt đầu thi\./);
  await page.click('[data-play="tut"]');
  assert.match(await page.textContent('#live'), /Tiếng tút/);
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(scrollWidth <= 390, `page ${scrollWidth}px wide`);
  assert.deepEqual(page.errors, []);
});

test('a lesson shows one step at a time on the figure, jumps to any step, runs by itself, and is remembered as learnt', async () => {
  const page = await freshPage();
  await openSim(page);
  await page.click('a.ex-pin[href$="/sim/3"]');
  await page.waitForSelector('#step-fig svg.course');
  assert.match(await page.textContent('.crumbs'), /Danh mục › Hạng B › Sa hình › Bài 3$/);
  assert.match(await page.textContent('.step-now'), /^Bước 1\/6/);
  assert.equal(await page.locator('#step-fig .car').count(), 1);
  await page.click('#step-next');
  assert.match(await page.textContent('.step-now'), /^Bước 2\/6/);
  assert.equal(await page.locator('#step-fig .mark-ring').count(), 1);
  assert.ok(await page.$eval('#step-fig .mark-ring', (ring) => Boolean(ring.compareDocumentPosition(document.querySelector('#step-fig .car')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'a car course draws the ring under the car');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'step-next');
  await page.click('[data-step="5"]');
  assert.match(await page.textContent('.step-now'), /^Bước 6\/6/);
  assert.equal(await page.getAttribute('[data-step="5"]', 'aria-current'), 'step');
  assert.ok(await page.isDisabled('#step-next'));
  await page.click('#step-play');
  assert.match(await page.textContent('#step-play'), /Tạm dừng/);
  assert.match(await page.textContent('.step-now'), /^Bước 1\/6/);
  await page.click('#step-play');
  assert.match(await page.textContent('#step-play'), /Tự chạy/);
  assert.match(await page.textContent('#h-faults ~ .fault-table'), /Tụt dốc quá 50 cm\s*Đình chỉ/);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:sim')).seen), [3]);
  await page.click('a.btn[href="#/m/b/sim"]');
  assert.match(await page.textContent('#ex-3'), /Đã học/);
  assert.match(await page.textContent('a.path-card[href$="/sim/1"]'), /Đã học 1\/11 bài[\s\S]*Học tiếp bài 1/);
  assert.deepEqual(page.errors, []);
});

test('the gearbox is remembered per module and changes the steps; automatic does not score bài 10', async () => {
  const page = await freshPage();
  await openSim(page);
  assert.ok(await page.isChecked('input[name="gearbox"][value="manual"]'));
  await page.check('input[name="gearbox"][value="automatic"]');
  assert.match(await page.textContent('#ex-10'), /Không chấm với số tự động/);
  await page.reload();
  await page.waitForSelector('#h-course');
  assert.ok(await page.isChecked('input[name="gearbox"][value="automatic"]'));
  assert.equal(await page.evaluate(() => localStorage.getItem('lms:b:gearbox')), '"automatic"');
  await page.click('a.ex-pin[href$="/sim/10"]');
  await page.waitForSelector('#h-steps');
  assert.match(await page.textContent('#h-steps'), /số tự động/);
  assert.match(await page.textContent('#h-faults ~ p'), /QCVN 15:2026 2\.1\.15\.11/);
  assert.equal(await page.locator('#h-traps').count(), 0);
  assert.ok(!/côn/.test(await page.textContent('.step-list')));
  assert.deepEqual(page.errors, []);
});

test('Sân: another course keeps the gearbox, redraws the map and its note, is named on the lesson, and is remembered', { skip: MODULE_B.simulator.courses.length < 2 }, async () => {
  const { courses } = MODULE_B.simulator;
  const [first, second] = courses.map((c) => JSON.parse(fs.readFileSync(path.join(DATA, 'b', c.file), 'utf8')));
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  const consoleErrors = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await openSim(page);
  assert.equal((await page.textContent('.course-pick legend')).trim(), 'Sân');
  await page.check('input[name="gearbox"][value="automatic"]');
  await page.click('a.path-card[href$="/sim/rehearse"]');
  await page.waitForSelector('#reh-h');
  assert.equal(await page.textContent('.reh-course'), first.name);
  await page.click('[data-pick="0"]');
  await page.click('#reh-next');
  assert.match(await page.textContent('.reh-bar'), /Câu 2\//);
  await page.click('.crumbs a[href="#/m/b/sim"]');
  await page.waitForSelector('#h-course');
  assert.deepEqual(await page.$$eval('.course-pick label', (all) => all.map((l) => l.textContent.trim())), [first.name, second.name]);
  assert.ok(await page.isChecked(`input[name="course"][value="${courses[0].id}"]`));
  assert.ok((await page.textContent('.course-note')).startsWith(first.note));
  await page.check(`input[name="course"][value="${courses[1].id}"]`);
  await page.waitForSelector(`input[name="course"][value="${courses[1].id}"]:checked`);
  assert.equal(await page.evaluate(() => document.activeElement.value), courses[1].id);
  assert.ok((await page.textContent('#live')).includes(`Đã chọn ${second.name}. Lần diễn tập đang làm đã bắt đầu lại.`));
  assert.equal(await page.textContent('.course-now + .course-reset'), 'Lần diễn tập đang làm đã bắt đầu lại.');
  assert.ok(await page.isChecked('input[name="gearbox"][value="automatic"]'));
  assert.ok((await page.textContent('.course-note')).startsWith(second.note));
  assert.equal(await page.textContent('.course-now'), `Sơ đồ, thẻ bài và diễn tập theo ${second.name}.`);
  assert.deepEqual(await simOrder(page), SIM_ORDER, 'the map sits right under the Sân choice');
  assert.equal(await page.$eval('.course-now', (p) => p.nextElementSibling.nextElementSibling.classList.contains('map-panel')), true, 'after the course-now line and its restart note');
  assert.match(await page.textContent('.course-note + .course-note'), /^Bấm số trên sơ đồ để mở bài\.\s+có thể có tình huống nguy hiểm$/);
  await page.check(`input[name="course"][value="${courses[0].id}"]`);
  await page.waitForSelector(`input[name="course"][value="${courses[0].id}"]:checked`);
  assert.equal(await page.textContent('#live'), `Đã chọn ${first.name}.`, 'switching back finds no rehearsal to restart');
  await page.click('a.path-card[href$="/sim/rehearse"]');
  await page.waitForSelector('#reh-h');
  assert.match(await page.textContent('.reh-bar'), /Câu 1\//, 'switching back does not resume the old rehearsal');
  await page.click('.crumbs a[href="#/m/b/sim"]');
  await page.waitForSelector('#h-course');
  await page.click('a.ex-pin[href$="/sim/1"]');
  await page.waitForSelector('#h-steps');
  await page.click('#step-next');
  assert.match(await page.textContent('.step-now'), /^Bước 2\//);
  await page.click('.crumbs a[href="#/m/b/sim"]');
  await page.waitForSelector('#h-course');
  await page.check(`input[name="course"][value="${courses[1].id}"]`);
  await page.waitForSelector(`input[name="course"][value="${courses[1].id}"]:checked`);
  await page.click('a.ex-pin[href$="/sim/1"]');
  await page.waitForSelector('#h-steps');
  assert.match(await page.textContent('.step-now'), /^Bước 1\//, 'another course opens a lesson at its first step');
  await page.click('.crumbs a[href="#/m/b/sim"]');
  await page.waitForSelector('#h-course');
  assert.equal(await page.getAttribute('.course-wrap svg.course', 'aria-label'), `Sơ đồ sân sát hạch: ${second.name}`);
  await assertPinsReadable(page);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.deepEqual(await pinsOnPaint(page), [], `no exercise number hides the paint of the course at ${width} px`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('a.path-card[href$="/sim/rehearse"]');
  await page.waitForSelector('#reh-h');
  assert.match(await page.textContent('.reh-bar'), /Câu 1\//, 'another course starts the rehearsal again');
  assert.equal(await page.textContent('.reh-course'), second.name);
  assert.deepEqual(await carInEveryFigure(page), [], 'every rehearsal figure of the second course shows the car');
  await page.click('.crumbs a[href="#/m/b/sim"]');
  await page.waitForSelector('#h-course');
  await page.check('input[name="gearbox"][value="manual"]');
  await page.click('a.path-card[href$="/sim/rehearse"]');
  await page.waitForSelector('#reh-h');
  assert.deepEqual(await carInEveryFigure(page), [], 'every manual rehearsal figure of the second course shows the car');
  await page.click('.crumbs a[href="#/m/b/sim"]');
  await page.waitForSelector('#h-course');
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(scrollWidth <= 390, `page ${scrollWidth}px wide`);
  await page.setViewportSize({ width: 320, height: 700 });
  assert.deepEqual(await page.$$eval('.page-head .seg', (groups) => groups.filter((g) => g.querySelector('legend').getBoundingClientRect().bottom > g.querySelector('.chip-radio').getBoundingClientRect().top).map((g) => g.querySelector('legend').textContent)), [], 'at 320 px each group label sits above its chips');
  assert.deepEqual(await page.$$eval('.page-head .seg input[type=radio]', (all) => [...new Set(all.map((i) => { const r = i.getBoundingClientRect(); return `${r.width}x${r.height}`; }))]), ['18x18'], 'at 320 px no chip squashes its radio circle');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForSelector('#h-course');
  assert.ok(await page.isChecked(`input[name="course"][value="${courses[1].id}"]`));
  assert.equal(await page.evaluate(() => localStorage.getItem('lms:b:course')), JSON.stringify(courses[1].id));
  await page.click('a.ex-pin[href$="/sim/1"]');
  await page.waitForSelector('#h-steps');
  assert.ok((await page.textContent('.facts-row')).includes(second.name));
  assert.ok((await page.textContent('#h-look ~ p')).includes(`trên ${second.name[0].toLowerCase()}${second.name.slice(1)}.`));
  await page.goto(`${URL}#/m/b/sim/3`);
  await page.waitForSelector('#step-fig svg.course');
  await page.goto(`${URL}#/m/a1/sim`);
  await page.waitForSelector('.page-head');
  assert.equal(await page.locator('.course-pick').count(), 0, 'a module with one course has no Sân group');
  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(page.errors, []);
});

test('a rehearsal scores a wrong pick with the fault table, explains, goes on, and ends with the verdict', async () => {
  const page = await freshPage();
  await page.goto(`${URL}#/m/b/sim/3`);
  await page.click('a.btn.primary[href$="/rehearse/3"]');
  await page.waitForSelector('#reh-h');
  const questions = COURSE_B.rehearsal.filter((q) => q.no === 3);
  assert.match(await page.textContent('.reh-bar'), /Diễn tập bài 3[\s\S]*Câu 1\/2[\s\S]*Điểm 100\/100/);
  await page.click(`[data-pick="${wrong(questions[0])}"]`);
  assert.match(await page.textContent('.reh-verdict'), /Máy chấm: (Đình chỉ|−\d+)/);
  assert.equal(await page.locator('.reh-opt[disabled]').count(), questions[0].options.length);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'reh-next');
  await page.click('#reh-next');
  await page.click(`[data-pick="${right(questions[1])}"]`);
  assert.match(await page.textContent('.reh-verdict'), /Đúng, không bị trừ điểm/);
  await page.click('#reh-next');
  await page.waitForSelector('#h-rr');
  assert.match(await page.textContent('.result-card'), /Không đạt|Đạt/);
  assert.match(await page.textContent('.miss-list'), /Xem lại bài 3/);
  assert.equal(await page.evaluate(() => localStorage.getItem('lms:b:sim')), JSON.stringify({ seen: [3], rehearsal: null, checks: {} }), 'only a full rehearsal is kept');
  await page.click('#reh-again');
  assert.match(await page.textContent('.reh-bar'), /Câu 1\/2[\s\S]*Điểm 100\/100/);
  assert.deepEqual(page.errors, []);
});

test('a full rehearsal answered right passes and is kept for the sa hình and module pages', async () => {
  const page = await freshPage();
  await page.goto(`${URL}#/m/b/sim/rehearse`);
  await page.waitForSelector('#reh-h');
  for (const q of COURSE_B.rehearsal) {
    await page.click(`[data-pick="${right(q)}"]`);
    await page.click('#reh-next');
  }
  await page.waitForSelector('#h-rr');
  assert.match(await page.textContent('#h-rr'), /✓ Đạt · 100\/100/);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:sim')).rehearsal.pass), true);
  await page.goto(`${URL}#/m/b/sim`);
  await page.waitForSelector('#h-course');
  assert.match(await page.textContent('a.path-card[href$="/rehearse"]'), /Lần gần nhất 100\/100 · ✓ Đạt/);
  assert.deepEqual(page.errors, []);
});

test('the exam day lists the order, what to bring with ticks kept, staying calm and every đình chỉ fault', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${URL}#/m/b/day`);
  await page.waitForSelector('#h-stop');
  assert.match(await page.textContent('.crumbs'), /Danh mục › Hạng B › Ngày thi$/);
  assert.equal(await page.locator('.timeline li').count(), 3);
  assert.match(await page.textContent('#h-stop ~ .miss-list'), /Tụt dốc quá 50 cm · bài 3[\s\S]*Lên vỉa hè · mọi nơi trên sân/);
  await page.locator('[data-check]').first().check();
  await page.reload();
  await page.waitForSelector('#h-stop');
  assert.ok(await page.locator('[data-check]').first().isChecked());
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(scrollWidth <= 390, `page ${scrollWidth}px wide`);
  assert.deepEqual(page.errors, []);
});

test('ads sit on the module, sa hình, lesson and exam-day pages, never on the rehearsal', async () => {
  const page = await adsPage();
  await pickStandard(page);
  await openSim(page);
  await page.waitForSelector('.ad-slot ins[data-ad-slot="555"]');
  assert.equal(await page.locator('.ad-slot').count(), 1);
  await page.evaluate(() => { location.hash = '#/m/b/sim/2'; });
  await page.waitForSelector('#step-fig');
  assert.equal(await page.getAttribute('#tail-ad ins', 'data-ad-slot'), '555');
  await page.evaluate(() => { location.hash = '#/m/b/sim/rehearse'; });
  await page.waitForSelector('#reh-h');
  assert.equal(await page.locator('.ad-slot').count(), 0);
  assert.equal(await page.isVisible('dialog#consent[open]'), false);
  await page.evaluate(() => { location.hash = '#/m/b/day'; });
  await page.waitForSelector('.ad-slot ins[data-ad-slot="222"]');
  assert.deepEqual(page.errors, []);
});

test('a module without sa hình or exam day says so with a way back, and its module page shows sa hình as coming', async () => {
  const page = await freshPage({ bare: 'b1' });
  await page.evaluate(() => { location.hash = '#/m/b1/sim'; });
  await page.waitForSelector('.empty');
  assert.match(await page.textContent('.empty'), /Module này chưa có sa hình\./);
  assert.equal(await page.getAttribute('.empty a', 'href'), '#/m/b1');
  assert.equal(await page.locator('.ad-slot').count(), 0);
  await page.evaluate(() => { location.hash = '#/m/b1/day'; });
  await page.waitForSelector('.empty');
  assert.match(await page.textContent('.empty'), /chưa có trang ngày thi/);
  await page.evaluate(() => { location.hash = '#/m/b1'; });
  await page.waitForSelector('.path-card.off');
  assert.match(await page.textContent('.path-card.off'), /Sa hình[\s\S]*Sắp có/);
  assert.deepEqual(await page.$$eval('a.guide-card', (all) => all.map((a) => a.getAttribute('href'))), []);
  assert.deepEqual(page.errors, []);
});

const NO_C_SIM = !JSON.parse(fs.readFileSync(path.join(DATA, 'c/module.json'), 'utf8')).simulator;

test('the sa hình of C: ten exercises, manual only even when automatic was saved, bài 7 the parallel bay, bài 9 framed per step and per question, a full rehearsal with the car in every figure; every map keeps its numbers apart down to 320 px', { skip: NO_C_SIM }, async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await page.evaluate(() => localStorage.setItem('lms:c:gearbox', JSON.stringify('automatic')));
  await page.goto(`${URL}#/m/c`);
  await page.waitForSelector('.next-step');
  assert.match(await page.textContent('a.path-card[href="#/m/c/sim"]'), /10 bài liên hoàn · 20 phút · đạt từ 80\/100[\s\S]*Đã học 0\/10 bài/);
  await page.goto(`${URL}#/m/c/sim`);
  await page.waitForSelector('#h-course');
  assert.equal(await page.textContent('#h-ex'), '10 bài sát hạch');
  assert.deepEqual(await simOrder(page), SIM_ORDER, 'a one-course module shows its map first too');
  assert.equal(await page.locator('input[name="gearbox"]').count(), 0);
  assert.match(await page.textContent('.paths'), /côn, phanh, số[\s\S]*Diễn tập 10 bài/);
  assert.match(await page.textContent('.course-note'), /hạng C nhỏ nhất[\s\S]*chưa kiểm được/);
  assert.doesNotMatch(await page.textContent('.voice-list li:has([data-play="chime"])'), /bài 10/);
  for (const id of ['c1', 'c', 'd1', 'd2', 'd']) {
    await page.goto(`${URL}#/m/${id}/sim`);
    await page.waitForSelector('.course-wrap a.ex-pin');
    await assertPinsReadable(page);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.deepEqual(await pinsOnPaint(page), [], `${id}: no exercise number hides the paint of the course at ${width} px`);
      assert.ok(await page.$eval('.map-panel .course-wrap', (w) => w.getBoundingClientRect().height <= innerHeight * 0.6 + 1 && Math.abs(w.querySelector('svg.course').getBoundingClientRect().height - w.getBoundingClientRect().height) < 1), `${id}: the map stays within 60% of the screen height at ${width} px, its numbers on the drawing`);
    }
  }
  const rows = () => page.$$eval('.ex-links li', (all) => all.slice(0, 2).map((li) => { const r = li.getBoundingClientRect(); return [r.top, r.left, r.height]; }));
  await page.setViewportSize({ width: 1024, height: 900 });
  const [[top1, left1, high1], [top2, left2, high2]] = await rows();
  assert.ok(Math.abs(top1 - top2) < 1 && left1 < left2, 'from 901 px the exercise rows split into two columns, in order left to right');
  assert.ok(await page.$$eval('.ex-links li', (all) => all.every((li) => Math.abs(li.firstElementChild.getBoundingClientRect().bottom - li.getBoundingClientRect().bottom) < 1)) && Math.abs(high1 - high2) < 1, 'each link fills its row');
  await page.setViewportSize({ width: 900, height: 900 });
  const [[, oneLeft], [, twoLeft]] = await rows();
  assert.ok(Math.abs(oneLeft - twoLeft) < 1, 'at 900 px the rows stay in one column');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(`${URL}#/m/c/sim`);
  await page.waitForSelector('.course-wrap a.ex-pin');
  const [mapWidth, gapLeft, gapRight] = await page.$eval('.map-panel .course-wrap', (w) => {
    const map = w.getBoundingClientRect();
    const panel = w.parentElement.getBoundingClientRect();
    return [map.width, map.left - panel.left, panel.right - map.right];
  });
  assert.ok(mapWidth >= 479, `a sideways phone keeps the map at least 480 px wide: ${mapWidth}`);
  assert.ok(Math.abs(gapLeft - gapRight) <= 1, `the narrowed map sits in the middle of its card: ${gapLeft} vs ${gapRight}`);
  await pinsReadableNow(page, 844);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${URL}#/m/c/sim`);
  await page.waitForSelector('#h-course');
  await page.click('#ex-7');
  await page.waitForSelector('#h-steps');
  assert.match(await page.textContent('h1'), /Bài 7 · Ghép xe ngang vào nơi đỗ/);
  assert.equal(await page.textContent('#h-steps'), 'Các bước (số sàn)');
  assert.match(await page.textContent('#h-look + ul'), /dư khoảng 2\/3 thân xe/);
  await page.goto(`${URL}#/m/c/sim/10`);
  await page.waitForSelector('#h-steps');
  assert.match(await page.textContent('.ex-foot'), /Diễn tập 10 bài/);
  const course = JSON.parse(fs.readFileSync(path.join(DATA, 'c/course.json'), 'utf8'));
  await page.goto(`${URL}#/m/c/sim/9`);
  await page.waitForSelector('#h-steps');
  assert.equal(await page.getAttribute('#step-fig svg', 'viewBox'), course.exercises[8].lesson.steps[0].view.join(' '), 'the step frame, not the exercise frame');
  await drivesInFrame(page, '#/m/c/sim/9', 0, true);
  await page.goto(`${URL}#/m/c/sim/rehearse/9`);
  await page.waitForSelector('#reh-h');
  assert.equal(await page.getAttribute('.reh-fig svg', 'viewBox'), course.rehearsal.find((q) => q.no === 9).view.join(' '), 'the question frame, not the exercise frame');
  await page.goto(`${URL}#/m/c/sim/rehearse`);
  await page.waitForSelector('#reh-h');
  assert.match(await page.textContent('h1'), /Diễn tập 10 bài/);
  assert.deepEqual(await carInEveryFigure(page), []);
  assert.deepEqual(page.errors, []);
});

/** How much wider than tall each step or rehearsal figure is shown, over the most it may be: FIGURE_ASPECT (1.7) or its frame's own shape when wider. */
const figureStretch = (page) => page.$$eval('.step-fig svg.course, .reh-fig svg.course', (all, aspect) => all.map((svg) => {
  const { width, height } = svg.getBoundingClientRect();
  const [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
  return Math.round((width / height / Math.max(aspect, w / h)) * 100) / 100;
}), FIGURE_ASPECT);

test(`a Thẻ bài or Diễn tập figure is never shown wider than ${FIGURE_ASPECT} times its height (or its frame), even on a short or sideways screen`, { skip: NO_C_SIM }, async () => {
  const page = await freshPage({ viewport: { width: 844, height: 390 } });
  for (const size of [{ width: 844, height: 390 }, { width: 1366, height: 650 }]) {
    await page.setViewportSize(size);
    for (const [hash, selector] of [['#/m/b/sim/2', '#step-fig svg'], ['#/m/b/sim/rehearse/7', '.reh-fig svg'], ['#/m/c/sim/9', '#step-fig svg'], ['#/m/c/sim/rehearse/9', '.reh-fig svg']]) {
      await page.goto(`${URL}${hash}`);
      await page.waitForSelector(selector);
      for (const stretch of await figureStretch(page)) assert.ok(stretch <= 1.01, `${hash} at ${size.width}x${size.height}: ${stretch}`);
    }
    await page.goto(`${URL}#/m/b/sim/10`);
    await page.waitForSelector('#step-fig svg');
    const [shown, room] = await page.$eval('#step-fig svg', (svg, aspect) => {
      const [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
      const box = getComputedStyle(svg.parentElement);
      const column = svg.parentElement.clientWidth - Number.parseFloat(box.paddingLeft) - Number.parseFloat(box.paddingRight);
      return [svg.getBoundingClientRect().width, Math.min(column, 0.46 * innerHeight * Math.max(aspect, w / h))];
    }, FIGURE_ASPECT);
    assert.ok(Math.abs(shown - room) < 1, `B bài 10, a frame wider than ${FIGURE_ASPECT}:1, keeps its own shape at ${size.width}x${size.height}: ${shown} px, not ${room}`);
    await page.goto(`${URL}#/m/a/sim/1`);
    await page.waitForSelector('#step-fig svg');
    assert.ok(await page.$eval('#step-fig svg', (svg) => Math.abs(svg.getBoundingClientRect().width - svg.parentElement.clientWidth) < 1), `sân xe mô tô keeps its full width at ${size.width}x${size.height}`);
  }
  assert.deepEqual(page.errors, []);
});

test('the motorbike sa hình of A1: no gearbox or voice, the course drawn, a lesson card, a full rehearsal scored by the fault table', async () => {
  const course = JSON.parse(fs.readFileSync(path.join(DATA, 'a1/course.json'), 'utf8'));
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${URL}#/m/a1`);
  await page.waitForSelector('.next-step');
  assert.match(await page.textContent('a.path-card[href="#/m/a1/sim"]'), /4 bài liên hoàn · 10 phút · đạt từ 80\/100[\s\S]*Đã học 0\/4 bài/);
  assert.match(await page.locator('.guide-card .guide').nth(1).textContent(), /sân xe mô tô[\s\S]*không thi đường trường/);
  await page.goto(`${URL}#/m/a1/sim`);
  await page.waitForSelector('#h-course');
  assert.equal(await page.locator('fieldset.gearbox, .voice-card, .legend-inline').count(), 0);
  assert.ok(await page.locator('#h-course ~ .course-wrap svg.course.moto .mk-bar').count() > 0);
  assert.deepEqual(await simOrder(page), SIM_ORDER, 'the motorbike map sits on top as well');
  assert.equal(await page.locator('.ex-links li').count(), course.exercises.length);
  assert.equal(await page.locator('.ex-links .ex-sub').count(), 0, 'no per-exercise time line on the motorbike course');
  assert.match(await page.textContent('.notice'), /Từ 01\/03\/2027 sa hình đổi: 3 phút, thêm 5 lỗi chung \(Thông tư 108\/2026\/TT-BCA\)\./);
  assert.deepEqual(await page.$$eval('.path-card .muted', (all) => all.map((p) => p.textContent)), ['Ga, phanh, hướng nhìn theo thứ tự, cách đi tham khảo, lỗi hay mắc.', 'Đọc tình huống, chọn việc phải làm; chọn sai bị trừ điểm như máy chấm.']);
  assert.match(await page.textContent('#h-course ~ .course-wrap svg'), /XUẤT PHÁT[\s\S]*Lối vào[\s\S]*Lối ra[\s\S]*Hình số 8[\s\S]*Vạch thẳng[\s\S]*Vạch cản[\s\S]*Gồ ghề/);
  await page.click('#ex-1');
  await page.waitForSelector('#h-steps');
  assert.equal(await page.textContent('#h-steps'), 'Các bước');
  assert.equal(await page.locator('[data-play]').count(), 0);
  const today = course.exercises[0].lesson.steps.filter((s) => !s.rule || s.rule === 'tt12-2025');
  assert.deepEqual(await page.$$eval('.step-list .step-btn span:last-child', (all) => all.map((s) => s.textContent)), today.map((s) => s.text), 'only the steps of the rule set in force');
  assert.equal(await page.textContent('#h-look'), 'Cách đi tham khảo');
  assert.equal(await page.textContent('#h-traps ~ .muted'), 'Theo cách các trường hay dạy, trên sân mẫu.', 'the traps carry the school-taught label too');
  assert.match(await page.textContent('#h-faults ~ .fault-table'), /Chạm chân xuống đất[\s\S]*Đình chỉ/);
  assert.equal(await page.textContent('#h-faults'), 'Lỗi bị trừ (cả lượt thi)');
  const ring = () => page.getAttribute('#step-fig .mark-ring circle', 'cx');
  const first = await ring();
  assert.equal(Number(first), today[0].mark[0]);
  await page.click('#step-next');
  assert.match(await page.textContent('.step-now'), /^Bước 2\//);
  assert.equal(Number(await ring()), today[1].mark[0], 'the ring moves to the step');
  assert.ok(await page.isVisible('#step-play'), 'every step has a mark, so it can run by itself');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
  await page.goto(`${URL}#/m/a1/theory`);
  await page.selectOption('#rule-pick', { label: 'Luật mới (thi từ 01/03/2027)' });
  await page.goto(`${URL}#/m/a1/sim/1`);
  await page.waitForSelector('#h-steps');
  assert.match(await page.textContent('.step-now'), /^Bước 1\/7 · Dừng xe trước vạch xuất phát, bật xi nhan trái[\s\S]*chỉnh gương chiếu hậu và ngoái đầu/, 'under the new rule set its own start step comes first');
  await page.goto(`${URL}#/m/a1/journey`);
  await page.waitForSelector('.exam-list', { state: 'attached' });
  const simStep = page.locator('details', { has: page.locator('.exam-list') });
  assert.deepEqual(await simStep.locator('dt').evaluateAll((all) => all.map((d) => d.textContent).filter((t) => ['Làm gì', 'Đạt khi'].includes(t))), ['Làm gì', 'Đạt khi'], 'the journey says what to do and the pass mark once');
  assert.match(await simStep.textContent(), /Sát hạch viên chấm cùng thiết bị/);
  await page.goto(`${URL}#/m/a1/sim/rehearse`);
  await page.waitForSelector('#reh-h');
  const tt108 = course.rehearsal.filter((q) => !q.rule || q.rule === 'tt108-2026');
  assert.match(await page.textContent('.reh-bar'), new RegExp(`Câu 1/${tt108.length}`));
  const newScenes = [];
  for (const q of tt108) {
    newScenes.push(await page.textContent('.reh-scene'));
    await page.click(`[data-pick="${right(q)}"]`);
    await page.click('#reh-next');
  }
  assert.ok(newScenes.includes(course.rehearsal.find((q) => q.rule === 'tt108-2026').scene), 'Luật mới asks the TT108 questions');
  await page.goto(`${URL}#/m/a1/theory`);
  await page.selectOption('#rule-pick', { label: 'Luật hiện tại (thi trước 01/03/2027)' });
  await page.goto(`${URL}#/m/a1/sim/rehearse`);
  await page.waitForSelector('#reh-h');
  const current = course.rehearsal.filter((q) => !q.rule);
  assert.match(await page.textContent('.reh-bar'), new RegExp(`Câu 1/${current.length}`), 'Luật hiện tại never asks the TT108 questions');
  await page.click(`[data-pick="${wrong(current[0])}"]`);
  assert.match(await page.textContent('.reh-verdict'), /Máy chấm: −5/);
  assert.match(await page.textContent('.reh-score'), /95/);
  await page.click('#reh-next');
  for (const q of current.slice(1)) {
    assert.ok(!course.rehearsal.filter((x) => x.rule).some((x) => x.scene === q.scene));
    await page.click(`[data-pick="${right(q)}"]`);
    await page.click('#reh-next');
  }
  await page.waitForSelector('#h-rr');
  assert.match(await page.textContent('#h-rr'), /✓ Đạt · 95\/100/);
  assert.deepEqual(page.errors, []);
});

const visit = async (page, hash, selector) => {
  await page.evaluate((to) => { location.hash = to; }, hash);
  await page.waitForSelector(selector);
};
/**
 * Clicks each `[selector, ms]` of `clicks` that many ms after the start and samples #step-fig every animation frame for `ms`: the car's and the
 * trailer's transform, the frame, their centres as fractions of the figure, the figure's height and its smallest label (sân hình) in px.
 */
const sample = (page, clicks, ms = 2400) => page.evaluate(([todo, until]) => new Promise((done) => {
  const frames = [];
  const t0 = performance.now();
  const centre = (el, box) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return [(r.x + r.width / 2 - box.x) / box.width, (r.y + r.height / 2 - box.y) / box.height];
  };
  const tick = () => {
    const t = performance.now() - t0;
    while (todo.length && todo[0][1] <= t) document.querySelector(todo.shift()[0]).click();
    const svg = document.querySelector('#step-fig svg');
    const box = svg.getBoundingClientRect();
    const [car, trailer] = ['.car', '.trailer'].map((s) => svg.querySelector(s));
    const labels = svg.matches('.figure') ? [...svg.querySelectorAll('.mk-text')].map((e) => e.getBoundingClientRect().height).filter((h) => h > 0) : [];
    frames.push({ t, state: [car.getAttribute('transform'), svg.getAttribute('viewBox'), trailer?.getAttribute('transform') ?? null], at: centre(car, box), tow: centre(trailer, box), height: Math.round(box.height), label: Math.min(99, ...labels) });
    if (t < until) requestAnimationFrame(tick);
    else done(frames);
  };
  tick();
}), [clicks, ms]);

/** Under reduced motion: the figure as drawn at step `to` of the card at `hash` ([car, viewBox, trailer]), then back at step `from` with motion on. */
async function stepState(page, hash, from, to) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page, hash, '#step-fig');
  await page.click(`[data-step="${to}"]`);
  const [end] = await sample(page, [], 0);
  await page.click(`[data-step="${from}"]`);
  const [start] = await sample(page, [], 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  return { start: start.state, end: end.state };
}

/** Every frame: the figure keeps its size, the car and trailer centres stay in it, no frame-to-frame jump over a quarter of it, labels at least 9 px. */
function staysInFrame(frames, what) {
  assert.equal(new Set(frames.map((f) => f.height)).size, 1, `${what}: the figure keeps its size while the frame glides`);
  const out = frames.filter((f) => [f.at, f.tow].some((c) => c && c.some((v) => v < 0 || v > 1)));
  assert.deepEqual(out.map((f) => Math.round(f.t)), [], `${what}: the car and its trailer never leave the picture`);
  const jump = Math.max(...frames.slice(1).map((f, i) => Math.hypot(f.at[0] - frames[i].at[0], f.at[1] - frames[i].at[1])));
  assert.ok(jump < 0.25, `${what}: the car never jumps (largest move in one frame: ${jump.toFixed(2)} of the figure)`);
  assert.ok(Math.min(...frames.map((f) => f.label)) >= 8.9, `${what}: labels stay at least 9 px in every frame`);
}

/** From step `from` of the card at `hash`, Bước sau: the car (and trailer) and the frame (when `glides`) pass through several values and end where the step is drawn without motion. */
async function drivesInFrame(page, hash, from, glides) {
  const { start, end } = await stepState(page, hash, from, from + 1);
  const frames = await sample(page, [['#step-next', 0]]);
  staysInFrame(frames, hash);
  const between = (i) => new Set(frames.map((f) => f.state[i])).size;
  assert.ok(between(0) > 3, `${hash}: the car drives through several places, not a jump`);
  if (end[2]) assert.ok(between(2) > 3, `${hash}: the trailer follows`);
  assert.equal(start[1] !== end[1], glides, `${hash}: the new step has ${glides ? 'another' : 'the same'} frame`);
  if (glides) assert.ok(between(1) > 3, `${hash}: the frame glides through several frames`);
  assert.deepEqual(frames.at(-1).state, end, `${hash}: the car and the frame end at the new step`);
}

test('Bước sau drives the car to the new step while the frame glides with it: a sân hình, bài 9 of sân C, sân miền Đông', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await drivesInFrame(page, '#/m/ce/sim/1', 3, true);
  await drivesInFrame(page, '#/m/ce/sim/2', 4, true);
  await visit(page, '#/m/b/sim', '#h-course');
  await page.check('input[name="course"][value="mien-dong"]');
  await page.waitForSelector('input[name="course"][value="mien-dong"]:checked');
  await drivesInFrame(page, '#/m/b/sim/6', 0, false);
  assert.deepEqual(page.errors, []);
});

test('the car never jumps: a second Bước sau mid-drive drives on from where it is, Tạm dừng stops at the new step, the same step again moves nothing', async () => {
  const page = await freshPage({ viewport: { width: 1440, height: 900 } });
  const twice = await stepState(page, '#/m/ce/sim/1', 3, 5);
  const frames = await sample(page, [['#step-next', 0], ['#step-next', 400]], 3000);
  staysInFrame(frames, 'Bước sau twice');
  assert.deepEqual(frames.at(-1).state, twice.end, 'it ends at the second step');
  const paused = await stepState(page, '#/m/ce/sim/1', 3, 4);
  const played = await sample(page, [['#step-play', 0], ['#step-play', 3000]], 3300);
  assert.ok(new Set(played.filter((f) => f.t > 2700 && f.t < 3000).map((f) => f.state[0])).size > 1, 'Tự chạy drives the car');
  assert.deepEqual([...new Set(played.filter((f) => f.t >= 3000).map((f) => f.state.join()))], [paused.end.join()], 'Tạm dừng: the figure is at the new step at once');
  const still = await sample(page, [['[data-step="4"]', 0]], 500);
  assert.deepEqual([...new Set(still.map((f) => f.state.join()))], [paused.end.join()], 'the step shown, pressed again: nothing moves');
  assert.deepEqual(page.errors, []);
});

const answer = async (page, q, wrongly = false) => {
  await page.click(`[data-pick="${wrongly ? wrong(q) : right(q)}"]`);
  await page.click('#reh-next');
};
const optionKeys = (page) => page.$$eval('[data-pick]', (all) => all.map((b) => b.dataset.pick).join(''));

test('Tự chạy on a fresh lesson moves to step 2 by itself, keeps the focus and says the step', async () => {
  const page = await freshPage();
  await visit(page, '#/m/b/sim/3', '#step-play');
  await page.click('#step-play');
  await page.waitForFunction(() => /^Bước 2\//.test(document.querySelector('.step-now').textContent));
  assert.equal(await page.evaluate(() => document.activeElement.id), 'step-play');
  assert.match(await page.textContent('#live'), /^Bước 2\/6/);
  await page.click('[data-step="2"]');
  assert.match(await page.textContent('#live'), /^Bước 3\/6.* · Tút$/);
  assert.match(await page.textContent('[data-step="2"]'), /tút$/);
  assert.deepEqual(page.errors, []);
});

test('the lesson links to the exercises around it, each opening at its top with the focus on the page', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 700 } });
  await visit(page, '#/m/b/sim/3', '#step-fig');
  assert.deepEqual(await page.$$eval('.ex-head a', (all) => all.map((a) => a.getAttribute('href'))), ['#/m/b/sim/2', '#/m/b/sim/4']);
  await page.click('.ex-foot a[href="#/m/b/sim/4"]');
  await page.waitForFunction(() => /Bài 4/.test(document.querySelector('h1').textContent));
  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
  assert.deepEqual(page.errors, []);
});

test('a step reached on one exercise does not carry over: Bước sau on the next exercise goes to its step 2', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 700 } });
  await visit(page, '#/m/b/sim/3', '#step-fig');
  await page.click('#step-next');
  await page.click('#step-next');
  await page.click('.ex-foot a[href="#/m/b/sim/4"]');
  await page.waitForFunction(() => /Bài 4/.test(document.querySelector('h1').textContent));
  assert.match(await page.textContent('.step-now'), /^Bước 1\//);
  await page.click('#step-next');
  assert.match(await page.textContent('.step-now'), /^Bước 2\//);
});

test('with reduced motion the car jumps to the next step; without, it drives there', async () => {
  for (const [reducedMotion, still] of [['reduce', true], ['no-preference', false]]) {
    const page = await freshPage({ reducedMotion });
    await visit(page, '#/m/b/sim/6', '#step-next');
    const car = () => page.getAttribute('#step-fig .car', 'transform');
    await page.click('#step-next');
    const first = await car();
    await page.waitForTimeout(300);
    assert.equal(first === await car(), still, reducedMotion);
  }
});

test('a page with no exercise or no question says so with a way back and no ad', async () => {
  const page = await adsPage();
  await pickStandard(page);
  await visit(page, '#/m/b/sim', '#h-course');
  await page.check('input[name="gearbox"][value="automatic"]');
  for (const [hash, text] of [['rehearse/10', 'Không có câu diễn tập cho bài này.'], ['rehearse/12', 'Không có câu diễn tập cho bài này.'], ['rehearse/0', 'Không có câu diễn tập cho bài này.'], ['99', 'Không có bài này.']]) {
    await visit(page, `#/m/b/sim/${hash}`, `.empty:has-text("${text}")`);
    assert.equal(await page.getAttribute('.empty a.btn', 'href'), '#/m/b/sim');
    assert.equal(await page.locator('.ad-slot').count(), 0, hash);
  }
  await visit(page, '#/m/b/sim/10', '#step-fig');
  assert.equal(await page.locator('a[href$="/rehearse/10"]').count(), 0);
  assert.deepEqual(page.errors, []);
});

for (const [hash, trail] of [
  ['#/', ['Danh mục']],
  ['#/privacy', ['#/', 'Quyền riêng tư']],
  ['#/m/b', ['#/', 'Hạng B']],
  ['#/m/b/theory', ['#/', '#/m/b', 'Lý thuyết']],
  ['#/m/b/exam', ['#/', '#/m/b', '#/m/b/theory', 'Thi thử']],
  ['#/m/b/study/1', ['#/', '#/m/b', '#/m/b/theory', 'Ôn tập']],
  ['#/m/b/weak', ['#/', '#/m/b', '#/m/b/theory', 'Câu hay sai']],
  ['#/m/b/h/1', ['#/', '#/m/b', '#/m/b/theory', 'Kết quả']],
  ['#/m/b/h/1/review', ['#/', '#/m/b', '#/m/b/theory', 'Xem lại bài']],
  ['#/m/b/sim', ['#/', '#/m/b', 'Sa hình']],
  ['#/m/b/sim/3', ['#/', '#/m/b', '#/m/b/sim', 'Bài 3']],
  ['#/m/b/sim/rehearse/3', ['#/', '#/m/b', '#/m/b/sim', 'Diễn tập']],
  ['#/m/b/day', ['#/', '#/m/b', 'Ngày thi']],
  ['#/m/b/journey', ['#/', '#/m/b', 'Lộ trình lấy bằng']],
  ['#/m/b/learn', ['#/', '#/m/b', '#/m/b/theory', 'Học từ đầu']],
  ['#/m/b/learn/2', ['#/', '#/m/b', '#/m/b/learn', 'Chặng 2']],
]) {
  test(`the breadcrumb of ${hash} links every item but the page being read`, async () => {
    const page = await freshPage();
    await page.goto(`${URL}${hash}`);
    const items = () => page.$$eval('.crumbs > *', (all) => all.map((el) => el.getAttribute('href') ?? (el.getAttribute('aria-current') === 'page' ? el.textContent : 'not current')));
    await page.waitForFunction((last) => document.querySelector('.crumbs [aria-current="page"]')?.textContent === last, trail.at(-1));
    assert.deepEqual(await items(), trail);
  });
}

test('every action button and button link has an SVG icon', async () => {
  const bare = (page) => page.$$eval('#theme, main button, main a.btn, dialog[open] button, dialog[open] a.btn', (all) => all
    .filter((el) => !el.matches('.option, .reh-opt, .step-btn, [data-goto], .study-head .chips .btn, #prev, #next, #flag, #rv-prev, #rv-next, [data-consent], [data-consent-settings], #consent-manage, #consent-save') && !el.querySelector('svg'))
    .map((el) => el.outerHTML.slice(0, 120)));
  const page = await freshPage();
  const exam = await startExam(page);
  assert.deepEqual(await bare(page), [], 'exam');
  await page.click('a.exam-back, .brand');
  assert.deepEqual(await bare(page), [], 'leave dialog');
  await page.click('#dlg-cancel');
  await page.click('#submit');
  assert.deepEqual(await bare(page), [], 'submit dialog');
  await page.click('#dlg-cancel');
  await setExam(page, { answers: rightAnswers(exam, exam.ids.slice(0, 5)) });
  await submit(page);
  assert.deepEqual(await bare(page), [], 'result');
  await page.click('#share-result');
  await page.waitForSelector('#share-download');
  assert.deepEqual(await bare(page), [], 'share dialog');
  await page.keyboard.press('Escape');
  await page.click('a.btn[href$="/review"]');
  await page.waitForSelector('#rv-next');
  assert.deepEqual(await bare(page), [], 'review');
  for (const [hash, selector] of [['#/', '.class-card'], ['#/privacy', '.privacy'], ['#/m/b', '.next-step'], ['#/m/b/theory', '#clear-history'], ['#/m/b/study/1', '#reveal-all'], ['#/m/b/study/5/warning', '#reveal-all'], ['#/m/b/weak', '#drill-reset'], ['#/m/b/learn', '.stage-list'], ['#/m/b/learn/1', '[data-learn]'], ['#/m/b/journey', '.journey'], ['#/m/b/sim', '#h-course'], ['#/m/b/sim/3', '#step-fig'], ['#/m/b/sim/rehearse', '#reh-h'], ['#/m/b/day', '#h-stop']]) {
    await visit(page, hash, selector);
    assert.deepEqual(await bare(page), [], hash);
  }
  await visit(page, '#/m/b/theory', '#clear-history');
  await page.click('#clear-history');
  assert.deepEqual(await bare(page), [], 'clear dialog');
  assert.deepEqual(page.errors, []);
});

test('a rehearsal keeps its place when left, marks a đình chỉ fault, gives no tút for a wrong pick, and reorders the options on a new attempt', async () => {
  const context = { reducedMotion: 'reduce' };
  const page = await freshPage(context);
  await page.evaluate(() => {
    window.tones = 0;
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function (...args) { window.tones += 1; return create.apply(this, args); };
  });
  const questions = COURSE_B.rehearsal.filter((q) => q.no === 3);
  const stopping = questions[0].options.findIndex((o) => ['rollback', 'slopeTimeout'].includes(o.fault));
  assert.ok(stopping >= 0, 'the first question of bài 3 has a đình chỉ option');
  await visit(page, '#/m/b/sim/rehearse/3', '#reh-h');
  const order = await optionKeys(page);
  const before = await page.evaluate(() => window.tones);
  await page.click(`[data-pick="${stopping}"]`);
  assert.equal(await page.evaluate(() => window.tones), before, 'tút means accepted, never a mistake');
  assert.match(await page.textContent('#live'), /^Sai\. Máy chấm Đình chỉ: /);
  assert.match(await page.textContent('.reh-bar'), /Đã bị đình chỉ/);
  await page.click('#reh-next');
  await visit(page, '#/m/b/sim/3', '#step-fig');
  await visit(page, '#/m/b/sim/rehearse/3', '#reh-h');
  assert.match(await page.textContent('.reh-bar'), /Câu 2\/2[\s\S]*Đã bị đình chỉ/);
  await answer(page, questions[1]);
  assert.match(await page.textContent('.result-card'), /Không đạt · 100\/100[\s\S]*lỗi đình chỉ/);
  await page.click('#reh-again');
  assert.notEqual(await optionKeys(page), order);
  assert.deepEqual(page.errors, []);
});

test('a pass with mistakes says what to review, each once; Xem lỗi chung opens the general faults', async () => {
  const page = await freshPage();
  await visit(page, '#/m/b/sim/rehearse', '#reh-h');
  for (const q of COURSE_B.rehearsal) await answer(page, q, q.no === 0);
  assert.match(await page.textContent('.result-card'), /✓ Đạt · 90\/100[\s\S]*Đạt, nhưng còn 1 chỗ bị trừ điểm: ôn lại bên dưới\. Sai 1\/17 câu\./);
  assert.equal(await page.locator('.miss-list li').count(), 1);
  await page.click('.miss-list a');
  await page.waitForSelector('.general[open] .fault-table');
  assert.equal(await page.evaluate(() => document.activeElement.matches('.general summary')), true);
  assert.deepEqual(page.errors, []);
});

test('changing the gearbox or the rule set starts the rehearsal again', async () => {
  const page = await freshPage();
  await visit(page, '#/m/b/sim/rehearse', '#reh-h');
  await answer(page, COURSE_B.rehearsal[0]);
  assert.match(await page.textContent('.reh-bar'), /Câu 2\//);
  await page.evaluate(() => localStorage.setItem('lms:b:gearbox', '"automatic"'));
  await visit(page, '#/m/b/sim', '#h-course');
  await visit(page, '#/m/b/sim/rehearse', '#reh-h');
  assert.match(await page.textContent('.reh-bar'), /Câu 1\/15/);
  assert.deepEqual(page.errors, []);
});

test('the exam day plays the welcome line and keeps a tick with its own item', async () => {
  const page = await freshPage();
  await visit(page, '#/m/b/day', '#h-stop');
  await page.click('[data-play="welcome"]');
  assert.match(await page.textContent('#live'), /Câu chào khi vào xe: Xe số 17/);
  await page.locator('[data-check]').first().check();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:sim')).checks), { [MODULE_B.day.bring[0]]: true });
  assert.match(await page.textContent('#h-order ~ p'), /Thông tư 108\/2026/);
  assert.deepEqual(page.errors, []);
});

const shownClasses = (page) => page.$$eval('.class-card', (all) => all.filter((card) => !card.hidden).map((card) => card.dataset.class).join(' '));

test('every class opens: its own exam from the bank it shares, with that bank\'s pictures', async () => {
  const page = await freshPage();
  assert.equal(await page.locator('.class-card.off').count(), 0);
  assert.match(await page.textContent('[data-class="b1"]'), /300 câu lý thuyết/);
  await page.goto(`${URL}#/m/c1/theory`);
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  assert.equal(await page.locator('.nav-grid li').count(), 35);
  await page.goto(`${URL}#/m/de/study/6`);
  await page.waitForSelector('.q-img');
  assert.match(await page.getAttribute('.q-img', 'src'), /\/b\/images\//);
  assert.ok(await page.$eval('.q-img', (img) => img.complete && img.naturalWidth > 0));
  assert.deepEqual(page.errors, []);
});

test('b1 keeps the bank numbers: its guide and table name the shared chapter 3–4 step, an answer sticks, a stage shows its own question', async () => {
  const page = await freshPage();
  await page.goto(`${URL}#/m/b1`);
  assert.match(await page.textContent('.guide'), /1 câu [^,]+ hoặc /, 'the step over chapters 3 and 4 names both');
  await page.goto(`${URL}#/m/b1/theory`);
  assert.match(await page.textContent('.cover-table'), /1 \(chung chương 3, 4\)/);
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  assert.equal(await page.locator('.nav-grid li').count(), 25);
  await page.click('[data-answer="1"]');
  assert.ok(await page.isChecked('[data-answer="1"]'), 'an answer on b1, whose ids skip numbers, is kept');
  await page.goto(`${URL}#/m/b1/learn/1`);
  await page.waitForSelector('[data-learn]');
  const asked = Number(await page.getAttribute('[data-learn]', 'data-learn'));
  assert.match(await page.textContent('.q-text'), new RegExp(QUESTIONS[asked - 1].text.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'the stage shows the question it asks about');
  assert.deepEqual(page.errors, []);
});

test('Rủ bạn ôn cùng shares the class page through the share sheet; without one it copies the link; failing that it shows the link', async () => {
  const shared = await freshPage({ index: ['b', 'a1'] });
  await shared.evaluate(() => { window.sent = []; navigator.share = async (data) => { window.sent.push(data); }; });
  await shared.click('a.card-link[href="#/m/b"]');
  await shared.click('#share-link');
  const [sent] = await shared.evaluate(() => window.sent);
  assert.match(sent.url, /^https:\/\/[^/]+\/hang\/b\/$/);
  assert.match(sent.text, /bằng lái hạng B miễn phí/);
  assert.equal(await shared.textContent('#share-status'), '');
  await shared.evaluate(() => { navigator.share = async () => { throw new DOMException('cancel', 'AbortError'); }; });
  await shared.click('#share-link');
  assert.equal(await shared.textContent('#share-status'), '', 'cancelling the sheet says nothing');

  const copied = await freshPage({ index: ['b', 'a1'] });
  await copied.evaluate(() => { delete Navigator.prototype.share; window.copied = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => { window.copied.push(text); } } }); });
  await copied.click('a.card-link[href="#/m/a1"]');
  await copied.click('#share-link');
  assert.match(await copied.textContent('#share-status'), /Đã chép link/);
  assert.match((await copied.evaluate(() => window.copied))[0], /\/hang\/a1\/$/);

  const shown = await freshPage({ index: ['b', 'a1'] });
  await shown.evaluate(() => { delete Navigator.prototype.share; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new DOMException('no', 'NotAllowedError'); } } }); });
  await shown.click('a.card-link[href="#/m/b"]');
  await shown.click('#share-link');
  await shown.waitForSelector('#dlg[open] #share-url');
  assert.match(await shown.inputValue('#share-url'), /\/hang\/b\/$/);
  assert.equal(await shown.evaluate(() => document.activeElement.id), 'share-url');
  assert.deepEqual(await shown.$eval('#share-url', (box) => [box.selectionStart, box.selectionEnd]), [0, (await shown.inputValue('#share-url')).length], 'the link is selected');

  const refused = await freshPage({ index: ['b', 'a1'] });
  await refused.evaluate(() => { navigator.share = async () => { throw new DOMException('policy', 'NotAllowedError'); }; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }); });
  await refused.click('a.card-link[href="#/m/b"]');
  await refused.click('#share-link');
  assert.match(await refused.textContent('#share-status'), /Đã chép link/, 'a refusing share sheet falls through to copying');
  for (const page of [shared, copied, shown, refused]) assert.deepEqual(page.errors, []);
});

const PHONES = {
  ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
};

test('Cài lên điện thoại shows the steps for this device, a Cài ngay card when the browser can install, and nothing once installed', async () => {
  const steps = async (page) => { await page.click('.install-card summary'); return page.textContent('.install-card'); };
  const desk = await freshPage({ index: ['b', 'a1'] });
  assert.match(await steps(desk), /Chrome[\s\S]*Edge[\s\S]*thanh địa chỉ[\s\S]*Muốn cài lên điện thoại/);
  const iphone = await freshPage({ index: ['b', 'a1'], userAgent: PHONES.ios, viewport: { width: 390, height: 844 } });
  const ios = await steps(iphone);
  assert.match(ios, /Safari[\s\S]*Chia sẻ[\s\S]*Thêm vào MH chính[\s\S]*tiến độ riêng/);
  assert.doesNotMatch(ios, /Chrome|⋮/);
  assert.equal(await iphone.locator('.install-steps li').count(), 3);
  const pixel = await freshPage({ index: ['b', 'a1'], userAgent: PHONES.android, viewport: { width: 390, height: 844 } });
  const android = await steps(pixel);
  assert.match(android, /Chrome[\s\S]*⋮[\s\S]*Cài đặt ứng dụng/);
  assert.doesNotMatch(android, /Safari|MH chính/);
  const [list, card] = await Promise.all([pixel.locator('.install-steps').boundingBox(), pixel.locator('.install-card').boundingBox()]);
  assert.ok(list.x - card.x >= 16, 'the numbers sit inside the card');

  await pixel.evaluate(() => { const offer = new Event('beforeinstallprompt', { cancelable: true }); offer.prompt = async () => { window.prompted = true; }; dispatchEvent(offer); });
  assert.ok(await pixel.isVisible('.install-now #install-app'), 'Cài ngay shows without opening anything');
  assert.equal(await pixel.locator('.install-card').count(), 0);
  await pixel.click('#install-app');
  assert.ok(await pixel.evaluate(() => window.prompted));
  assert.equal(await pixel.locator('#install-app').count(), 0, 'offered once');
  const wide = await freshPage({ index: ['b', 'a1'], viewport: { width: 1280, height: 900 } });
  await wide.evaluate(() => { const offer = new Event('beforeinstallprompt', { cancelable: true }); offer.prompt = async () => {}; dispatchEvent(offer); });
  await wide.click('a.card-link[href="#/m/b"]');
  await wide.waitForSelector('.guide-grid .install-now');
  const tops = await wide.$$eval('.guide-grid > :not(.wide)', (cards) => cards.map((c) => Math.round(c.getBoundingClientRect().top)));
  assert.equal(tops[2], tops[0], `the install card lines up with its row: ${tops}`);
  await pixel.click('a.card-link[href="#/m/b"]');
  await pixel.waitForSelector('.guide-grid');
  assert.equal(await pixel.locator('.guide-grid .install-card').count(), 1);
  await pixel.evaluate(() => dispatchEvent(new Event('appinstalled')));
  assert.equal(await pixel.locator('.install-card, .install-now').count(), 0);
  for (const page of [desk, iphone, pixel]) assert.deepEqual(page.errors, []);
});

test('the light/dark button sits at the right edge of the top row on a phone and on a desktop', async () => {
  for (const width of [390, 1440]) {
    const page = await freshPage({ viewport: { width, height: 800 } });
    const [button, bar] = await Promise.all([page.locator('#theme').boundingBox(), page.locator('header.top').boundingBox()]);
    assert.ok(bar.x + bar.width - (button.x + button.width) <= 24, `${width}px: ${bar.x + bar.width - (button.x + button.width)}px from the right`);
  }
});

test('while the data loads, the loader and the whole intro fit one screen on a phone and a desktop', async () => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    await context.route('**/index.json', () => new Promise(() => {}));
    const page = await context.newPage();
    await page.goto(URL);
    await page.waitForSelector('.loading');
    const [scroll, inner] = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
    assert.ok(scroll <= inner + 1, `${width}x${height}: loading page is ${scroll} tall`);
    assert.ok(await page.isVisible('.intro a[href="cau-hoi/"]'), 'the last intro line shows');
    await page.evaluate(() => { const offer = new Event('beforeinstallprompt', { cancelable: true }); offer.prompt = async () => {}; dispatchEvent(offer); location.hash = '#/news'; });
    await page.waitForTimeout(300);
    assert.ok(await page.isVisible('.loading') && !(await page.locator('h1', { hasText: 'Danh mục' }).count()), 'an early install offer or hash change draws no empty page');
    await context.close();
  }
});

test('the catalogue shows all 15 classes, finds one by keyboard without accents, and keeps pins', async () => {
  const page = await freshPage({ index: ['b', 'a1'] });
  assert.equal(await page.locator('.class-card').count(), 15);
  assert.match(await page.textContent('.proof'), /^Bộ 600 câu chính thức của Cục CSGT, giữ nguyên văn\. Đề theo Thông tư 12\/2025\/TT-BCA\. Nguồn và người làm$/);
  assert.match(await page.textContent('[data-class="b"] .card-tracks'), /600 câu lý thuyết\s*11 bài sa hình/);
  assert.match(await page.textContent('[data-class="c"]'), /Sắp có/);
  assert.equal(await page.locator('.class-card.off .card-link').count(), 0, 'a class with no data cannot be opened');
  await page.keyboard.press('Control+k');
  await page.keyboard.type('xe tai');
  assert.equal(await shownClasses(page), 'b c1 c', 'hạng B also drives small trucks');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.getAttribute(':focus', 'aria-label'), 'Ghim Hạng C1');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Escape');
  assert.equal(await page.inputValue('#class-q'), '');
  await page.keyboard.type('máy bay');
  assert.ok(await page.isVisible('#class-none'));
  await page.click('#class-clear');
  await page.click('[data-pin="c1"]');
  assert.equal(await page.getAttribute(':focus', 'aria-label'), 'Bỏ ghim Hạng C1');
  await page.reload();
  await page.waitForSelector('#g-pinned');
  assert.match(await page.textContent('[aria-labelledby="g-pinned"]'), /Hạng C1 Sắp có/);
  await page.fill('#class-q', 'c1');
  await page.press('#class-q', 'Enter');
  assert.equal(await page.getAttribute(':focus', 'aria-label'), 'Bỏ ghim Hạng C1', 'Enter on a class with no data only moves to its pin');
  await page.fill('#class-q', 'bằng lái xe b');
  await page.$eval('#class-q', (box) => box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true })));
  assert.doesNotMatch(page.url(), /#\/m\//, 'the Enter that ends a Vietnamese composition opens nothing');
  await page.press('#class-q', 'Enter');
  await page.waitForSelector('.next-step');
  assert.match(page.url(), /#\/m\/b$/);
  assert.deepEqual(page.errors, []);
});

test('a beginner learns a stage: told at once, missed questions come back last, progress survives a reload', async () => {
  const page = await freshPage({ viewport: { width: 390, height: 844 } });
  await page.click('a.card-link[href="#/m/b"]');
  await page.click('.next-step a.btn');
  await page.waitForSelector('[data-learn]');
  const asked = () => page.getAttribute('[data-learn]', 'data-learn').then(Number);
  const reply = async (choice) => { const id = await asked(); await page.click(`[data-n="${choice(id)}"]`); return id; };
  const missed = await reply(wrongAnswer);
  assert.match(await page.textContent('.reh-verdict'), /✕ Sai, đáp án đúng là \d · câu này quay lại ở cuối chặng[\s\S]*Vì sao:/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'learn-next');
  await page.click('#learn-next');
  const second = await reply((id) => QUESTIONS[id - 1].answer);
  assert.notEqual(second, missed);
  assert.match(await page.textContent('.learn-bar'), /Đã học 1\/20 câu/);
  await page.reload();
  await page.waitForSelector('[data-learn]');
  for (let i = 0; i < 18; i += 1) {
    assert.notEqual(await asked(), missed);
    await reply((id) => QUESTIONS[id - 1].answer);
    await page.click('#learn-next');
  }
  assert.equal(await asked(), missed);
  await reply((id) => QUESTIONS[id - 1].answer);
  await page.click('#learn-next');
  assert.match(await page.textContent('[aria-labelledby="h-done"]'), /✓ Xong chặng 1[\s\S]*Học chặng 2/);
  await visit(page, '#/m/b/learn', '.stage-list');
  assert.match(await page.textContent('#main'), /Đã học 20\/600 câu/);
  await visit(page, '#/m/b/theory', '#h-study');
  assert.match(await page.textContent('[aria-labelledby="h-study"]'), /Bạn đã làm qua 20\/600 câu, đã học 20; còn 580 câu chưa gặp lần nào\. Còn khoảng 47 đề nữa \(ước tính\) thì gặp đủ mọi câu\./);
  assert.match(await page.textContent('.cover-table tbody tr:last-child'), /Câu điểm liệt[\s\S]*20\/60[\s\S]*đã học 20\s·\scòn 40/);
  assert.match(await page.textContent('.cover-table tbody tr:first-child'), /20\/180/, 'the critical questions just learned belong to chapter 1');
  assert.match(await page.textContent('.cover-table tbody tr:nth-child(2)'), /Chưa làm/);
  await visit(page, '#/m/b/learn/4', '[data-learn]');
  const missedHere = await reply(wrongAnswer);
  if (QUESTIONS[missedHere - 1].explain) assert.equal(await page.locator('#ask-google').count(), 0, 'an explained question needs no Google');
  else assert.match(await page.getAttribute('#ask-google', 'href'), /^https:\/\/(www|lens)\.google\.com\//, 'a missed question with no explanation can ask Google');
  await page.evaluate((drill) => localStorage.setItem('lms:b:drill', JSON.stringify(drill)), QUESTIONS.filter((q) => q.chapter === 2 && !q.critical).slice(1).map((q) => ({ id: q.id, chosen: q.answer, at: 1 })));
  await visit(page, '#/m/b/learn/11', '[data-learn]');
  await reply((id) => QUESTIONS[id - 1].answer);
  await page.click('#learn-next');
  assert.equal(await page.getAttribute('[aria-labelledby="h-done"] a.btn.primary', 'href'), '#/m/b/learn/12', 'on to the next stage, not back to the first');
  await visit(page, '#/m/b/learn/16', '[data-zoom]');
  await page.click('[data-zoom]');
  await page.keyboard.press('1');
  assert.equal(await page.locator('.reh-verdict').count(), 0, 'keys do nothing behind a dialog');
  await page.keyboard.press('Escape');
  await visit(page, '#/m/b/theory', '#clear-history');
  await page.click('#clear-history');
  assert.match(await page.textContent('#dlg'), /Xóa tiến độ học\?/);
  await page.click('#dlg-clear');
  assert.match(await page.textContent('#main'), /Đã học 0\/600 câu/);
  assert.equal(await page.textContent('#live'), 'Đã xóa tiến độ học');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'h-hist');
  await visit(page, '#/m/b/learn/99', '.empty');
  await visit(page, '#/m/b/learn/2', '[data-learn]');
  const keyed = await asked();
  await page.keyboard.press(String(wrongAnswer(keyed)));
  assert.match(await page.textContent('.reh-verdict'), /✕ Sai/);
  await visit(page, '#/m/b/weak', `[data-drill="${keyed}"]`);
  await page.click(`[data-drill="${keyed}"][data-n="1"]`);
  assert.match(await page.textContent('.weak-drill .explain'), /Vì sao:/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
  assert.deepEqual(page.errors, []);
});

test('road signs are studied by group, and a critical question explains itself once revealed', async () => {
  const page = await freshPage();
  await visit(page, '#/m/b/study/5', '.study-list');
  await page.click('a.btn[href="#/m/b/study/5/marking"]');
  await page.waitForFunction(() => document.querySelectorAll('.study-list > li').length === 10);
  await page.click('#reveal-all');
  assert.equal(await page.locator('.study-list .option.right').count(), 10);
  await visit(page, '#/m/b/study/critical', '[data-reveal="24"]');
  assert.equal(await page.locator('.explain').count(), 0);
  await page.click('[data-reveal="24"]');
  assert.match(await page.textContent('.explain'), /Vì sao:[\s\S]*Mẹo nhớ:[\s\S]*Căn cứ: Luật/);
  assert.deepEqual(page.errors, []);
});

test('the journey explains every exam part, leads to its practice, and follows the rules the learner picks', async () => {
  const page = await freshPage({ now: Date.parse('2026-12-05T09:00:00+07:00') });
  await page.click('a.card-link[href="#/m/b"]');
  await page.click('a.guide-card[href$="/journey"]');
  const timeline = await page.textContent('.timeline');
  assert.match(timeline, /Khai giảng[\s\S]*Tối đa 90 ngày[\s\S]*Sở Xây dựng kiểm dữ liệu DAT[\s\S]*Tới 7 ngày[\s\S]*Ít nhất 7 ngày làm việc trước kỳ thi[\s\S]*không bắt chờ 20 ngày[\s\S]*Thi sát hạch/);
  assert.equal(await page.locator('.timeline > li').count(), TIMELINE_B);
  const road = page.locator('.journey > li').nth(7);
  await road.locator('summary').click();
  assert.match(await road.textContent(), /Thi đường trường[\s\S]*ít nhất 2 km/);
  assert.ok((await page.locator('#rule-pick').boundingBox()).width < (await page.locator('main').boundingBox()).width / 2, 'on a wide screen the select fits its text');
  await page.selectOption('#rule-pick', { label: 'Luật mới (thi từ 01/03/2027)' });
  assert.match(await road.textContent(), /ít nhất 5 km với 12 bài/);
  assert.ok(await road.locator('dl').isVisible(), 'the open step stays open');
  await page.click('#theme');
  assert.ok(await road.locator('dl').isVisible(), 'also when the theme changes');
  const course = page.locator('.journey > li').nth(6);
  await course.locator('summary').click();
  assert.equal(await course.locator('.exam-list a').count(), 11);
  await course.locator('.exam-list a').nth(2).click();
  await page.waitForSelector('#step-fig');
  await visit(page, '#/m/a1/journey', '.journey');
  assert.equal(await page.locator('.journey > li').count(), 8);
  assert.deepEqual(page.errors, []);
});

test('the new rules can be practised before their date, are remembered, and can be left again', async () => {
  const page = await freshPage({ now: Date.parse('2026-12-05T09:00:00+07:00') });
  await openTheory(page);
  await page.selectOption('#rule-pick', { label: 'Luật mới (thi từ 01/03/2027)' });
  await page.reload();
  await page.waitForSelector('#start-exam');
  assert.match(await page.textContent('#main'), /50 câu · 33 phút · đạt từ 45\/50[\s\S]*tạm tính/);
  await visit(page, '#/m/b/learn/1', '[data-learn]');
  assert.match(await page.textContent('#main'), /Luật mới bỏ câu điểm liệt/);
  assert.equal(await page.locator('.tag.crit').count(), 0);
  await visit(page, '#/m/b/theory', '#start-exam');
  await page.click('#start-exam');
  await page.waitForSelector('.q-text');
  const exam = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
  assert.deepEqual([exam.ids.length, exam.criticalIds.length], [50, 0]);
  await setExam(page, { answers: rightAnswers(exam) });
  assert.match(await submit(page), /✓ ĐẠT[\s\S]*50\/50/);
  await visit(page, '#/m/b/theory', '#rule-pick');
  await page.selectOption('#rule-pick', { label: 'Luật hiện tại (thi trước 01/03/2027)' });
  assert.match(await page.textContent('#main'), /30 câu · 20 phút/);
  assert.deepEqual(page.errors, []);
});

test('a learner who has met every question sees the chapter table say so', async () => {
  const page = await freshPage();
  await page.evaluate((drill) => localStorage.setItem('lms:b:drill', JSON.stringify(drill)), QUESTIONS.map((q) => ({ id: q.id, chosen: q.answer, at: 1 })));
  await visit(page, '#/m/b/theory', '#h-study');
  assert.match(await page.textContent('[aria-labelledby="h-study"] p'), /✓ Bạn đã làm qua mọi 600 câu, đã học 600\./);
  assert.equal(await page.locator('.cover-n.full').count(), 7);
  assert.deepEqual(page.errors, []);
});

const NEWS_URL = 'https://news.test/';
const NEWS_NOW = Date.parse('2026-12-05T10:00:00+07:00');
const NEWS = {
  sources: [{ id: 'tt', name: 'Tuổi Trẻ', ok: true }, { id: 'vne', name: 'VnExpress', ok: true }],
  latest: false,
  items: [
    { source: 'vne', title: 'Tin hôm nay về sát hạch', link: 'https://bao.example/a', image: null, summary: 'Mô tả <b>không</b> phải HTML', published: Date.parse('2026-12-05T08:56:00+07:00') },
    { source: 'tt', title: 'Tin hôm qua của Tuổi Trẻ', link: 'https://csgt.example/b', image: 'https://anh.test/b.jpg', summary: '', published: Date.parse('2026-12-04T20:15:00+07:00') },
  ],
};

async function newsPage(reply) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(`{ const T = ${NEWS_NOW}; const R = Date; globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [T + (R.now() - START)])); } static now() { return T + (R.now() - START); } }; var START = R.now(); }`);
  await context.route('**/config.json', (route) => route.fulfill({ json: { data: 'lms-data/', news: NEWS_URL, ads: ADS } }));
  await context.route(/googlesyndication\.com|ad-frame\.test|anh\.test/, (route) => route.fulfill({ status: 204, body: '' }));
  const calls = [];
  await context.route(NEWS_URL, (route) => { calls.push(1); return reply(route, calls.length); });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(URL);
  await page.waitForSelector('.loading', { state: 'detached' });
  return Object.assign(page, { errors, calls });
}

test('the menu leads to Tin tức: today and yesterday, filtered by source, each opening the source in a new tab', async () => {
  const page = await newsPage((route) => route.fulfill({ json: NEWS }));
  await pickStandard(page);
  assert.equal(await page.getAttribute('.menu a.here', 'href'), '#/');
  await visit(page, '#/m/b', '.next-step');
  assert.equal(await page.getAttribute('.menu a.here', 'aria-current'), 'true');
  await page.keyboard.press('Tab');
  await page.click('.menu a[href="#/news"]');
  await page.waitForSelector('.news-card');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'main', 'focus is kept on the page when the news arrives');
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('main')).outlineStyle), 'none', 'without a ring around the whole page');
  assert.deepEqual(await page.$eval('.news-card img', (img) => [img.loading, img.alt, img.referrerPolicy]), ['lazy', '', 'no-referrer']);
  assert.match(await page.textContent('.news-card h3 a'), /\(mở tab mới\)/);
  assert.equal(await page.getAttribute('.menu a.here', 'href'), '#/news');
  assert.equal((await page.textContent('.crumbs')).trim(), 'Tin tức', 'Tin tức sits beside Danh mục in the menu, not under it');
  assert.deepEqual(await page.$$eval('.section-h', (all) => all.map((h) => h.textContent)), ['Hôm nay', 'Hôm qua']);
  assert.match(await page.textContent('.news-card'), /Tin hôm nay về sát hạch[\s\S]*Mô tả <b>không<\/b> phải HTML[\s\S]*VnExpress · 08:56/);
  assert.deepEqual(await page.$$eval('[data-source]', (all) => all.map((b) => b.textContent)), ['Mọi nguồn', 'Tuổi Trẻ', 'VnExpress']);
  assert.deepEqual(await page.$eval('.news-card h3 a', (a) => [a.target, a.rel, a.href]), ['_blank', 'noopener noreferrer', 'https://bao.example/a']);
  await page.click('[data-source="Tuổi Trẻ"]');
  assert.deepEqual(await page.$$eval('.news-card h3', (all) => all.map((h) => h.textContent)), ['Tin hôm qua của Tuổi Trẻ (mở tab mới)']);
  assert.equal(await page.locator('.ad-slot').count(), 0);
  await visit(page, '#/privacy', '.privacy');
  assert.match(await page.textContent('.privacy'), /Tin tức: trang lấy tin qua máy chủ tin của trang/);
  await page.click('.menu a[href="#/news"]');
  await page.waitForSelector('.news-card');
  assert.equal(page.calls.length, 2, 'loaded again on every visit');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
  assert.deepEqual(page.errors, []);
});

test('Tin tức says when it cannot load, retries, and shows the newest three when two days had none', async () => {
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  const page = await newsPage(async (route, n) => { if (n === 1) { await held; return route.fulfill({ status: 502, body: '' }); } return route.fulfill({ json: { ...NEWS, latest: true } }); });
  await pickStandard(page);
  await visit(page, '#/news', '[role="status"]');
  assert.match(await page.textContent('[role="status"]'), /Đang tải tin…/);
  release();
  await page.waitForSelector('[role="alert"]');
  assert.match(await page.textContent('[role="alert"]'), /Chưa tải được tin lúc này/);
  await page.click('#news-retry');
  await page.waitForSelector('.news-card');
  assert.match(await page.textContent('#main'), /Tin mới nhất[\s\S]*Hôm nay và hôm qua chưa có tin mới\. Đây là 3 tin gần nhất\.[\s\S]*05\/12\/2026 08:56/);
  assert.deepEqual(page.errors, []);
});

test('without a news server there is no menu, and the news page says so', async () => {
  const page = await freshPage();
  assert.equal(await page.locator('.menu').count(), 0);
  await visit(page, '#/news', '.empty');
  assert.match(await page.textContent('.empty'), /Trang chưa bật tin tức/);
});

test('the A1 lesson drives the motorbike to each step, and with reduced motion it jumps there', async () => {
  for (const [reducedMotion, still] of [['reduce', true], ['no-preference', false]]) {
    const page = await freshPage({ reducedMotion });
    await visit(page, '#/m/a1/sim/1', '#step-fig');
    assert.equal(await page.locator('.facts-row:empty').count(), 0, 'no empty info row');
    const bike = () => page.getAttribute('#step-fig .car', 'transform');
    assert.equal(await page.locator('#step-fig .car').count(), 1, 'the motorbike is on the figure');
    assert.equal(await page.locator('#step-fig .mark-ring').count(), 1);
    const before = await bike();
    await page.click('#step-next');
    const first = await bike();
    await page.waitForTimeout(300);
    const later = await bike();
    assert.notEqual(later, before, `${reducedMotion}: Bước sau moves the motorbike`);
    assert.equal(first === later, still, reducedMotion);
    assert.deepEqual(page.errors, []);
  }
});

test('the figure sa hình of B1 and the E classes: who scores follows the rule set, the trailer follows the tractor, an exercise keeps its own faults, illustrative sizes are said', async () => {
  const b1 = JSON.parse(fs.readFileSync(path.join(DATA, 'b1/course.json'), 'utf8'));
  const be = JSON.parse(fs.readFileSync(path.join(DATA, 'be/course.json'), 'utf8'));
  const page = await freshPage({ viewport: { width: 390, height: 844 }, now: Date.parse('2026-12-05T09:00:00+07:00') });
  await visit(page, '#/m/be', '.next-step');
  assert.match(await page.locator('.guide-card .guide').nth(1).textContent(), /Bạn đi 1 bài trên sân trong 5 phút\. Sát hạch viên chấm trực tiếp, không ngồi trên xe:[\s\S]*đạt sa hình mới được thi đường trường\.[\s\S]*chọn sai bị trừ điểm như sát hạch viên chấm\./);
  assert.equal(await page.locator('.rules-card .facts').nth(1).locator('.fact').first().textContent(), '1 bàitrên sân', 'a sân hình has no liên hoàn');
  await visit(page, '#/m/b1', '.next-step');
  assert.match(await page.locator('.guide-card .guide').nth(1).textContent(), /hạng này không thi đường trường/);
  await visit(page, '#/m/ce/sim', '#h-course');
  assert.equal(await page.locator('fieldset.gearbox, .voice-card, .legend-inline').count(), 0);
  assert.equal(await page.locator('#h-course ~ .course-wrap svg.course.figure .mk-pole').count(), 5);
  assert.match(await page.textContent('.course-note'), /Kích thước xe trên hình là minh họa, chưa kiểm\./);
  assert.deepEqual(await page.$$eval('#h-course ~ .course-wrap svg .mk-text', (all) => all.filter((t) => getComputedStyle(t).display === 'none' || t.getBoundingClientRect().height < 9).map((t) => t.textContent)), [], 'every label shows on the map, at least 9 px tall');
  assert.ok(await page.$$eval('#h-course ~ .course-wrap svg .mk-text[style*="font-size"]', (all) => all.length) > 0, 'the 133 m course at 390 px draws its labels larger than painted');
  assert.ok((await page.$$eval('#h-course ~ .course-wrap svg .mk-pole', (all) => all.map((p) => p.getBoundingClientRect().width + Number.parseFloat(getComputedStyle(p).strokeWidth)))).every((w) => w >= 5.9), 'yet each cọc chuẩn shows at least 6 px across, its px stroke included');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(100);
  assert.deepEqual(await simOrder(page), SIM_ORDER, 'the figure map sits on top');
  assert.ok(await page.$eval('.map-panel .course-wrap', (w) => w.getBoundingClientRect().width > 900), 'the 133 m map spans the page on a desktop, up to 60% of its height');
  assert.deepEqual(await page.$$eval('#h-course ~ .course-wrap svg .mk-text[style*="font-size"]', (all) => all.map((t) => t.textContent)), [], 'so every label shows at its own size');
  await page.setViewportSize({ width: 1024, height: 768 });
  await visit(page, '#/m/be/sim', '#h-course');
  await page.waitForTimeout(100);
  assert.ok(await page.$eval('.map-panel .course-wrap', (w) => w.getBoundingClientRect().width > 900), 'the 105 m map spans the page at 1024 px');
  assert.deepEqual(await page.$$eval('#h-course ~ .course-wrap svg .mk-text[style*="font-size"]', (all) => all.map((t) => t.textContent)), [], 'so its labels show at their own size at 1024 px');
  await visit(page, '#/m/ce/sim', '#h-course');
  await page.waitForTimeout(100);
  assert.deepEqual(await page.$$eval('#h-course ~ .course-wrap svg .mk-text[style*="font-size"]', (all) => all.map((t) => t.textContent)), [], 'the 133 m map held to 60% of a 768 px screen still shows its labels at their own size');
  await visit(page, '#/m/be/sim', '#h-course');
  assert.deepEqual(await page.$$eval('.ex-links .ex-sub', (all) => all.map((s) => s.textContent)), ['5 phút'], 'the only exercise is timed by the whole test');
  await visit(page, '#/m/be/sim/1', '#step-fig');
  assert.equal(await page.textContent('.facts-row li'), '5 phút', 'and so is its card, as on the CE card');
  assert.deepEqual(await page.$$eval('.ex-foot a', (all) => all.map((a) => a.getAttribute('href'))), ['#/m/be/sim/rehearse/1', '#/m/be/sim'], 'one exercise, so one Diễn tập button');
  await visit(page, '#/m/be/sim/rehearse/1', '#reh-h');
  while (!(await page.locator('#h-rr').count())) {
    await page.click('[data-pick="0"]');
    await page.click('#reh-next');
  }
  await visit(page, '#/m/be/sim', '#h-course');
  assert.match(await page.textContent('a.path-card[href$="/rehearse"]'), /Lần gần nhất/, 'on a one-exercise course, Diễn tập bài 1 is the full rehearsal');
  await visit(page, '#/m/b1/sim', '#h-course');
  await page.waitForTimeout(100);
  assert.deepEqual(await page.$$eval('#h-course ~ .course-wrap svg .mk-text[style*="font-size"]', (all) => all.map((t) => t.textContent)), [], 'the 0.7 m labels of the 25 m B1 map show at their own size');
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, '#/m/ce/sim', '#h-course');
  assert.ok(await page.$$eval('#h-course ~ .course-wrap svg .mk-gate', (all) => all.every((g) => Number.isInteger(Math.round((Number(g.getAttribute('pathLength')) + 0.4) * 1000) / 1000))), 'each gate ends on a dash');
  assert.deepEqual(await page.$$eval('.ex-links .ex-sub', (all) => all.map((s) => s.textContent)), ['5 phút', '5 phút'], 'each exercise has its own time');
  assert.deepEqual(await page.$$eval('.path-card .muted', (all) => all.map((p) => p.textContent)), ['Các bước theo thứ tự, cách đi tham khảo, lỗi hay mắc.', 'Đọc tình huống, chọn việc phải làm; chọn sai bị trừ điểm như sát hạch viên chấm.']);
  await visit(page, '#/m/ce/sim/2', '#step-fig');
  assert.deepEqual(await page.$$eval('#step-fig .mk-text', (all) => all.filter((t) => t.getBoundingClientRect().height < 9).map((t) => t.textContent)), [], 'a phone reads the ghép dọc labels');
  assert.ok(await page.$eval('#step-fig svg', (svg) => svg.viewBox.baseVal.width < 35), 'each ghép dọc step is framed about 30 m round the rig, not the whole reversing area');
  assert.equal((await page.textContent('#h-faults ~ h3')).trim(), 'Lỗi riêng của bài 2');
  assert.match(await page.textContent('#h-faults ~ h3 + .fault-table'), /Chưa ghép được xe vào nơi đỗ[\s\S]*Đình chỉ/);
  assert.match(await page.textContent('.fig-key'), /kích thước minh họa, chưa kiểm[\s\S]*vạch đi qua/);
  assert.deepEqual(await page.$$eval('#h-look ~ .muted, #h-traps ~ .muted', (all) => all.map((p) => p.textContent)), Array(2).fill('Cách đi trang gợi ý trên sân mẫu, chưa kiểm với trường nào.'), 'a sân hình says its advice is the page\'s own');
  assert.equal(await page.textContent('.facts-row .bad-t'), `${await page.locator('#h-faults ~ .fault-table td.stop').count()} lỗi đình chỉ`, 'the count matches the Đình chỉ rows on the card');
  assert.equal(await page.locator('#step-fig .car').count(), 1);
  assert.ok(await page.$eval('#step-fig .mark-ring', (ring) => Boolean(ring.compareDocumentPosition(document.querySelector('#step-fig .trailer')) & Node.DOCUMENT_POSITION_PRECEDING)), 'the ring is drawn over the rig');
  const trailer = () => page.getAttribute('#step-fig .trailer', 'transform');
  const before = await trailer();
  await page.click('#step-next');
  await page.waitForTimeout(300);
  assert.notEqual(await trailer(), before, 'the trailer moves with the tractor');
  await visit(page, '#/m/b1/sim/rehearse', '#reh-h');
  assert.equal(await page.locator('svg.course.figure .car').count(), 1);
  const now = b1.rehearsal.filter((q) => !q.rule || q.rule === 'tt12-2025');
  await page.click(`[data-pick="${now[0].options.findIndex((o) => o.fault)}"]`);
  assert.match(await page.textContent('.reh-verdict'), /^Sát hạch viên chấm: −/);
  await page.goto(`${URL}#/m/b1/theory`);
  await page.selectOption('#rule-pick', { label: 'Luật mới (thi từ 01/03/2027)' });
  await visit(page, '#/m/b1/sim/rehearse', '#reh-h');
  await page.click(`[data-pick="${b1.rehearsal.filter((q) => !q.rule || q.rule === 'tt108-2026')[0].options.findIndex((o) => o.fault)}"]`);
  assert.match(await page.textContent('.reh-verdict'), /^Sát hạch viên chấm: Đình chỉ/, 'under Thông tư 108 an examiner still scores B1');
  await page.goto(`${URL}#/m/be/theory`);
  await page.selectOption('#rule-pick', { label: 'Luật mới (thi từ 01/03/2027)' });
  await visit(page, '#/m/be', '.next-step');
  assert.match(await page.locator('.guide-card .guide').nth(1).textContent(), /Sát hạch viên chấm trực tiếp, không ngồi trên xe/);
  await visit(page, '#/m/be/sim/rehearse', '#reh-h');
  await page.click(`[data-pick="${be.rehearsal.filter((q) => !q.rule || q.rule === 'tt108-2026')[0].options.findIndex((o) => o.fault)}"]`);
  assert.match(await page.textContent('.reh-verdict'), /^Sát hạch viên chấm: −10/, 'under Thông tư 108 an examiner still scores the E classes');
  assert.deepEqual(page.errors, []);
});

test('the A1 rehearsal puts the motorbike on the figure', async () => {
  const page = await freshPage();
  await visit(page, '#/m/a1/sim/rehearse', '#reh-h');
  assert.equal(await page.locator('svg.course.moto .car').count(), 1);
  assert.deepEqual(page.errors, []);
});
