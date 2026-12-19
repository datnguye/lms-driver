import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sitePages } from '../../src/site/pages.js';
import { BANK, CHAPTERS, CLASSES, COURSE, CURRENT, LOGO, MODULES, MOTO, NEXT, PAGES, SIGN_DATA, fault, hasAll, hasNone, lessonOf, simRule } from './fixtures.mjs';

test('the sa hình page: each rule set with its days, exercises with a goal only when the rule sets word it the same, general faults once when they agree', () => {
  const html = PAGES['hang/b/sa-hinh/'];
  assert.match(html, /Từ 01\/06\/2025 tới 28\/02\/2027<\/b> \(Thông tư 12\/2025\/TT-BCA\): 18 phút, bắt đầu 100 điểm, đạt từ 80\./);
  hasAll(html, ['<b>Bài 1 · Xuất phát</b></a> <span class="muted">Qua vạch trong 20 giây</span>', '<b>Bài 2 · Tăng số</b></a></li>', '<td>Lỗi &lt;stall&gt;</td><td class="num">−5</td>', 'href="../../../#/m/b/sim"']);
  hasNone(html, ['Dừng cách vạch', 'id="r-0"']);
});

test('sa hình pages carry the Beta tag only while the simulator is beta; guide pages have their headings', () => {
  for (const where of ['hang/b/sa-hinh/', 'hang/b/sa-hinh/bai-1/']) assert.ok(PAGES[where].includes('>Beta</span>'), where);
  hasNone(PAGES['hang/a1/sa-hinh/'], ['>Beta<']);
  hasAll(PAGES['hang/b/lo-trinh/'], ['<h1>Lộ trình lấy bằng lái hạng B</h1>', '<p>1 bước, từ lúc chưa đăng ký học tới khi cầm bằng.</p>']);
  hasAll(PAGES['hang/b/ngay-thi/'], ['<h1>Chuẩn bị ngày thi bằng lái hạng B</h1>']);
  hasAll(PAGES['hang/b/'], ['<h2 id="h-guide">Hướng dẫn lấy bằng</h2>']);
});

test('an exercise the same under every rule set: one block with h2 sections, manual and automatic steps when they differ, look, traps, its faults, neighbours, a link into the app', () => {
  const one = PAGES['hang/b/sa-hinh/bai-1/'];
  hasAll(one, ['<h2>Các bước (số sàn)</h2><ol class="steps"><li>Đạp côn</li><li>Vào số 1</li></ol>', '<h2>Các bước (số tự động)</h2><ol class="steps"><li>Giữ phanh</li></ol>', '<li>Nhìn &lt;gương&gt;</li>', 'hỏi thầy mốc', '<dt><b>Quên &lt;xi nhan&gt;</b></dt><dd>Đặt tay sẵn</dd>', '<td>Lỗi &lt;belt&gt;</td>', 'href="../../../../hang/b/sa-hinh/bai-2/">Bài 2', 'href="../../../../#/m/b/sim/1"', '<a href="../../../../hang/b/sa-hinh/">Sa hình</a> › <span aria-current="page">Bài 1</span>', 'content="Bài 1 Xuất phát sa hình hạng B: Qua vạch trong 20 giây"']);
  hasNone(one, ['id="r-0"', '>Bài 0', '<h3>']);
});

test('an exercise worded differently by rule set: a dated panel per rule set with h3 sections; the automatic note replaces automatic steps; no faults, no table', () => {
  const two = PAGES['hang/b/sa-hinh/bai-2/'];
  hasAll(two, ['<section class="panel" aria-labelledby="r-0"><h2 id="r-0">Từ 01/06/2025 tới 28/02/2027 (Thông tư 12/2025/TT-BCA)</h2>', '<p>Dừng cách vạch 50 cm</p>', '<p>Dừng cách vạch 100 cm</p>', '<h3>Các bước (số sàn)</h3>', '<b>Xe số tự động:</b> Không chấm &lt;số tự động&gt;', 'các bước, mốc căn, lỗi hay mắc và điểm bị trừ.']);
  hasNone(two, ['Các bước (số tự động)', 'Lỗi bị trừ ở bài', 'Bài 3']);
});

test('a manual-only class (automatic null) has the manual steps only, never an automatic note', () => {
  const manualOnly = (rule) => ({ ...rule, automatic: null });
  const pages = sitePages({ modules: [{ ...MODULES[0], simulator: { rules: [manualOnly(simRule(CURRENT, 500)), manualOnly(simRule(NEXT, 1000))] } }], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null });
  const html = ['hang/b/sa-hinh/bai-1/', 'hang/b/sa-hinh/bai-2/'].map((at) => pages.find((p) => p.path === at).html).join('');
  hasAll(html, ['<h2>Các bước (số sàn)</h2><ol class="steps"><li>Đạp côn</li><li>Vào số 1</li></ol>']);
  hasNone(html, ['số tự động', 'Giữ phanh']);
});

test('a car course with its own lookNote says that line under Mốc căn tham khảo instead of the schools line', () => {
  const pages = sitePages({ modules: [{ ...MODULES[0], courses: [{ ...COURSE, lookNote: 'Mốc trang gợi ý <C>' }] }], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null });
  const one = pages.find((p) => p.path === 'hang/b/sa-hinh/bai-1/').html;
  hasAll(one, ['<p class="muted">Mốc trang gợi ý &lt;C&gt;</p>']);
  hasNone(one, ['các trường hay dạy']);
});

test('a motorbike or figure exercise has one step list per rule set and the drawn look heading', () => {
  const figure = { ...MODULES[2], courses: [{ ...MOTO, kind: 'figure' }] };
  const html = [PAGES['hang/a1/sa-hinh/bai-1/'], sitePages({ modules: [MODULES[0], MODULES[1], figure], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'hang/a1/sa-hinh/bai-1/').html];
  for (const one of html) {
    hasAll(one, ['<h3>Các bước</h3><ol class="steps"><li>Chờ lệnh</li></ol>', '<h3>Các bước</h3><ol class="steps"><li>Bật xi nhan</li></ol>', 'Cách đi tham khảo']);
    hasNone(one, ['số tự động', 'hỏi thầy mốc']);
  }
  assert.ok(html[0].includes('Theo cách các trường hay dạy, trên sân mẫu.'), 'the motorbike course: as schools teach');
  assert.match(html[1], /<h3>Cách đi tham khảo<\/h3><ul class="dots">[\s\S]*?<\/ul><p class="muted">Cách đi trang gợi ý trên sân mẫu, chưa kiểm với trường nào\.<\/p>\n<h3>Hay sai và cách tránh<\/h3>/, 'the figure course: the page\'s own advice, under Cách đi tham khảo only');
  assert.equal(html[1].split('chưa kiểm với trường nào').length, html[1].split('<h3>Cách đi tham khảo</h3>').length, 'once per look block');
  assert.ok(!html[1].includes('các trường hay dạy'));
});

test('with two courses every sa hình page is built from the default one', () => {
  const other = { name: 'Sân khác', exercises: COURSE.exercises.map((e) => ({ ...e, lesson: lessonOf('Mục tiêu khác', [{ text: 'Bước khác' }]) })) };
  const pages = sitePages({ modules: [{ ...MODULES[0], courses: [COURSE, other] }], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null });
  const html = ['hang/b/sa-hinh/', 'hang/b/sa-hinh/bai-1/'].map((at) => pages.find((p) => p.path === at).html).join('');
  hasAll(html, ['Qua vạch trong 20 giây', 'Đạp côn', 'trên sân mẫu loại 2.']);
  hasNone(html, ['Mục tiêu khác', 'Bước khác', 'Sân khác', 'sân khác']);
});

test('an exercise only the newer rule set has gets that rule set alone, undated', () => {
  const late = { ...simRule(NEXT, 1000), exercises: [...simRule(NEXT, 1000).exercises, { no: 3, id: 'new', name: 'Bài mới', faults: [] }] };
  const course = { ...COURSE, exercises: [...COURSE.exercises, { no: 3, lesson: lessonOf('Mới', [{ text: 'Đi' }]) }] };
  const pages = sitePages({ modules: [{ ...MODULES[0], simulator: { rules: [simRule(CURRENT, 500), late] }, courses: [course] }], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null });
  const html = pages.find((p) => p.path === 'hang/b/sa-hinh/bai-3/').html;
  hasAll(html, ['<p>Mới</p>', '<h2>Các bước (số sàn)</h2>']);
  hasNone(html, ['id="r-']);
});

const truckRule = (rule, bay, speed, minutes) => ({ ...simRule(rule, 500), automatic: null, minutes, general: [fault('stall', 5, { text: 'Chết máy' }), fault(`speed${speed}`, 1)], exercises: [{ no: 1, id: 'start', name: 'Xuất phát', faults: [fault('belt', 5)] }, bay, { no: 3, id: 'gear', name: 'Tăng số', faults: [fault(`gear${speed}`, 5), ...(speed === 24 ? [fault('late', 5)] : [])] }] });
const truck = (id, { bay, speed, minutes, steps }) => ({
  id, chapters: CHAPTERS, rules: [CURRENT], questions: [BANK[1]], simulator: { beta: true, rules: [truckRule(CURRENT, bay, speed, minutes)] },
  courses: [{ name: 'Sân', lookNote: `Mốc cho xe thi hạng ${id.toUpperCase()} trên sân mẫu`, exercises: [
    { no: 1, lesson: lessonOf('Qua vạch', [{ text: 'Đạp côn' }, { text: `Xe <${speed}>` }]) },
    { no: 2, lesson: lessonOf(`Lùi ${bay.id}`, [{ text: 'Lùi' }]) },
    { no: 3, lesson: lessonOf('Tăng số', steps.map((text) => ({ text }))) },
  ] }],
});
const ALONG = { no: 2, id: 'along', name: 'Ghép dọc', faults: [] };
const ACROSS = { no: 2, id: 'across', name: 'Ghép ngang', faults: [] };
const TRUCKS = [truck('c1', { bay: ALONG, speed: 20, minutes: 20, steps: ['Lên số'] }), truck('c', { bay: ACROSS, speed: 20, minutes: 20, steps: ['Lên số'] }), truck('d', { bay: ACROSS, speed: 24, minutes: 15, steps: ['Vào bài', 'Lên số'] })];
const TRUCK_CLASSES = { ...CLASSES, classes: [...CLASSES.classes.slice(0, 3), ...['c1', 'c', 'd'].map((id) => ({ id, name: id.toUpperCase(), group: 'truck', covers: 'Xe lớn', age: 21, old: [] }))] };
const SHARED_LIST = sitePages({ modules: [...MODULES, ...TRUCKS], classes: TRUCK_CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null });
const SHARED = Object.fromEntries(SHARED_LIST.map((p) => [p.path, p.html]));

test('classes with the same test share one list page: every class linked, what differs under its classes, one button per class', () => {
  const html = SHARED['hang/c1/sa-hinh/'];
  hasAll(html, ['<h1>Thi sa hình hạng C1, C, D: 3 bài', 'Hạng <a href="../../../hang/c1/">C1</a>, <a href="../../../hang/c/">C</a>, <a href="../../../hang/d/">D</a> thi cùng các bài này.', '<br><b>Hạng C1, C:</b> 20 phút, bắt đầu 100 điểm, đạt từ 80.<br><b>Hạng D:</b> 15 phút', '<b>Bài 1 · Xuất phát</b></a> <span class="muted">Qua vạch</span>', 'hang/c1/sa-hinh/bai-2/"><b>Bài 2 · Ghép dọc</b> (hạng C1)</a>', 'hang/c/sa-hinh/bai-2/"><b>Bài 2 · Ghép ngang</b> (hạng C, D)</a>', '<tr><td>Chết máy</td><td class="num">−5</td></tr><tr><td>Hạng C1, C: Lỗi &lt;speed20&gt;</td><td class="num">−1</td></tr><tr><td>Hạng D: Lỗi &lt;speed24&gt;</td><td class="num">−1</td></tr>', 'href="../../../#/m/d/sim"', '<b>Học sa hình, chọn hạng:</b>', 'aria-label="Học sa hình hạng D">D</a>', '<span aria-current="page">Sa hình hạng C1, C, D</span>']);
  for (const id of ['c1', 'c', 'd']) assert.ok(SHARED[`hang/${id}/`].includes('href="../../hang/c1/sa-hinh/"'), `${id} links the shared page`);
});

test('a shared exercise says once what the classes have in common and names the classes where a step, a list or the faults differ', () => {
  hasAll(SHARED['hang/c1/sa-hinh/bai-1/'], ['(sa hình hạng C1, C, D)', '<ol class="steps"><li>Đạp côn</li><li><b>Hạng C1, C:</b> Xe &lt;20&gt;<br><b>Hạng D:</b> Xe &lt;24&gt;</li></ol>', '<p class="muted">Mốc cho xe thi hạng C1, C, D trên sân mẫu</p>', 'aria-label="Học bài này hạng C">C</a>', 'href="../../../../hang/c1/sa-hinh/bai-2/">Bài 2 (hạng C1)', 'href="../../../../hang/c/sa-hinh/bai-2/">Bài 2 (hạng C, D)']);
  hasAll(SHARED['hang/c1/sa-hinh/bai-3/'], ['<p><b>Hạng C1, C:</b></p><ol class="steps"><li>Lên số</li></ol><p><b>Hạng D:</b></p><ol class="steps"><li>Vào bài</li><li>Lên số</li></ol>', '<p><b>Hạng D:</b></p><table class="fault-table"><tbody><tr><td>Lỗi &lt;gear24&gt;']);
});

test('an exercise that differs between the classes has a page for each kind, beside the shared neighbours', () => {
  hasAll(SHARED['hang/c1/sa-hinh/bai-2/'], ['Bài 2 · Ghép dọc', '(sa hình hạng C1)', 'href="../../../../hang/c1/sa-hinh/bai-3/">Bài 3<']);
  hasNone(SHARED['hang/c1/sa-hinh/bai-2/'], ['thi cùng bài này', 'Học bài này hạng']);
  hasAll(SHARED['hang/c/sa-hinh/bai-2/'], ['Bài 2 · Ghép ngang', '(sa hình hạng C, D)', 'href="../../../../hang/c1/sa-hinh/bai-1/">', '<a href="../../../../hang/c1/sa-hinh/">Sa hình hạng C1, C, D</a>']);
});

test('the address a class had before its page was merged moves to the shared page and is marked so the sitemap leaves it out', () => {
  assert.deepEqual(SHARED_LIST.filter((p) => p.moved).map((p) => p.path), ['hang/c/sa-hinh/', 'hang/d/sa-hinh/', 'hang/c/sa-hinh/bai-1/', 'hang/d/sa-hinh/bai-1/', 'hang/d/sa-hinh/bai-2/', 'hang/c/sa-hinh/bai-3/', 'hang/d/sa-hinh/bai-3/']);
  hasAll(SHARED['hang/d/sa-hinh/bai-2/'], ['<meta http-equiv="refresh" content="0; url=../../../../hang/c/sa-hinh/bai-2/">', '<link rel="canonical" href="https://example.org/hang/c/sa-hinh/bai-2/">', '<a href="../../../../hang/c/sa-hinh/bai-2/">']);
});
