import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { launchQuiet } from './quiet.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PORT = String(Number(process.env.E2E_PORT ?? 4399) + 4);
const URL = `http://127.0.0.1:${PORT}/`;
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const KEY = 'lms:a1:game';
const SAVED = { best: 12000, right: 60, cleared: [], unlocks: { bike: 'xe-so', outfit: 'mu-do', trail: 'khong', seen: [] } };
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

/** Open `hash` with `saved` as the game of the module in it (a1, the xe máy, unless the hash names another). */
async function openAt(hash, saved = SAVED) {
  const context = await browser.newContext();
  const key = `lms:${hash.split('/')[2]}:game`;
  await context.addInitScript(([k, value]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, value); }, [key, JSON.stringify(saved)]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${URL}${hash}`);
  await page.waitForSelector('.loading', { state: 'detached' });
  return Object.assign(page, { errors });
}

const savedGame = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
const painted = (page) => page.evaluate(() => [...document.querySelectorAll('canvas[data-sprite]')].every((c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v)));

test('Trò chơi lists every game with its state, and Gara opens from it', async () => {
  const page = await openAt('#/m/a1/play');
  for (const [id, n] of [['game', 1], ['daily', 1], ['garage', 1], ['signs', 0], ['ride', 0]]) assert.equal(await page.locator(`#play-${id}`).count(), n, id);
  assert.match(await page.textContent('main'), /Câu Đúng\/Sai do trang tự soạn từ biển báo trong bộ 600 câu, đối chiếu quy chuẩn biển báo; không phải câu của đề thi\./);
  assert.match(await page.textContent('#play-game'), /Kỷ lục 12\.000 điểm/);
  assert.match(await page.textContent('#play-daily'), /Hôm nay chưa làm/);
  assert.match(await page.textContent('#play-garage'), /Đã mở 6\/17 món · 3 món mới/);
  assert.match(await page.textContent('#play-game'), /Lái qua đèn, người đi bộ, xe ngược chiều/);
  assert.equal(await page.locator('dialog#consent[open]').count(), 0);
  await page.click('#play-garage');
  await page.waitForSelector('.garage-hero');
  assert.ok(page.url().endsWith('#/m/a1/garage'));
  assert.deepEqual(page.errors, []);
});

test('an old link to Ghép biển báo or Sa hình mini opens the module page', async () => {
  for (const old of ['signs', 'ride']) {
    const page = await openAt(`#/m/b/${old}`);
    await page.waitForSelector('#h-p-theory');
    assert.deepEqual(page.errors, [], old);
  }
});

test('Gara: open items have Chọn, locked ones say how to open them; a choice is saved and kept after reload', async () => {
  const page = await openAt('#/m/a1/garage');
  assert.ok(await painted(page));
  assert.equal(await page.locator('[data-garage="mo-to"]').count(), 0);
  const moto = page.locator('.garage-item.locked', { hasText: 'Mô tô phân khối lớn' });
  assert.match(await moto.textContent(), /Chưa mở\. Đạt kỷ lục 20\.000 điểm ở Chạy Bằng Lái/);
  assert.doesNotMatch(await moto.textContent(), /còn/);
  assert.equal(await moto.locator('.garage-progress span').textContent(), '12.000/20.000');
  assert.deepEqual(await moto.locator('.garage-progress progress').evaluate((bar) => [bar.value, bar.max]), [12000, 20000]);
  assert.match(await page.locator('.garage-item', { hasText: 'Xe ga' }).textContent(), /Mới/);
  await page.click('[data-garage="xe-ga"]');
  await page.waitForSelector('.garage-item.current:has-text("Xe ga")');
  assert.equal((await savedGame(page)).unlocks.bike, 'xe-ga');
  assert.equal(await page.locator('.garage-item .tag.new').count(), 3, 'Mới stays for the whole visit');
  await page.reload();
  await page.waitForSelector('.garage-hero');
  assert.equal(await page.locator('.garage-item .tag.new').count(), 0, 'a new visit: already seen');
  assert.match(await page.textContent('.garage-look'), /Xe ga/);
  assert.match(await page.locator('.garage-item.current', { hasText: 'Xe ga' }).textContent(), /✓ Đang dùng/);
  assert.deepEqual(page.errors, []);
});

test('Gara: Về trò chơi comes first, and the Trò chơi page no longer counts the items seen there as new', async () => {
  const page = await openAt('#/m/a1/garage');
  assert.ok(await page.evaluate(() => document.querySelector('main .back-row')?.compareDocumentPosition(document.querySelector('main h1')) === Node.DOCUMENT_POSITION_FOLLOWING));
  await page.click('main .back-row a');
  await page.waitForSelector('#play-garage');
  assert.doesNotMatch(await page.textContent('#play-garage'), /món mới/);
  assert.deepEqual(page.errors, []);
});

test('Gara: a saved choice that is still locked falls back to the starting item', async () => {
  const page = await openAt('#/m/a1/garage', { ...SAVED, unlocks: { bike: 'mo-to', outfit: 'mu-ca-ham', trail: 'cau-vong' } });
  assert.match(await page.textContent('.garage-look'), /Xe số.*Mũ bảo hiểm đỏ.*Không vệt/s);
  await page.context().close();
});

test('Gara of hạng B: the ô tô con models and the trails, no outfits; a car model is picked, painted and driven; a xe máy saved there falls back to Sedan', async () => {
  const page = await openAt('#/m/b/play');
  assert.match(await page.textContent('#play-garage'), /Đã mở 3\/10 món · 1 món mới/);
  assert.match(await page.textContent('#play-garage'), /Mẫu xe và vệt đường cho dê/);
  await page.click('#play-garage');
  await page.waitForSelector('.garage-hero');
  assert.match(await page.textContent('main > .muted'), /Chọn mẫu ô tô con và vệt đường cho dê: hạng B lái ô tô con, nên ở đây là mẫu ô tô con; trang phục chỉ dành cho dê lái xe máy\./);
  assert.deepEqual(await page.$$eval('.section-h', (nodes) => nodes.map((n) => n.textContent)), ['Xe', 'Vệt đường']);
  assert.deepEqual(await page.$$eval('#garage-bike + .garage-grid h3', (nodes) => nodes.map((n) => n.textContent.replace(' Mới', ''))), ['Sedan', 'Hatchback', 'SUV', 'Xe 7 chỗ', 'Bán tải', 'Xe thể thao']);
  assert.match(await page.textContent('.garage-look'), /Xe\s*Sedan/);
  assert.ok(await painted(page));
  await page.click('[data-garage="hatchback"]');
  await page.waitForSelector('.garage-item.current:has-text("Hatchback")');
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('lms:b:game')))).unlocks.bike, 'hatchback');
  assert.deepEqual(page.errors, []);
  await page.context().close();
});
