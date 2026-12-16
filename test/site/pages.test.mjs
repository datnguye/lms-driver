import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { buildCatalog } from '../../src/web/core/business/catalog.js';
import { fillServiceWorker, homeMeta, robots, sitePages, sitemap } from '../../src/site/pages.js';
import { dataIds, readData } from '../helpers.mjs';

const CURRENT = { id: 'current', name: 'Thông tư 12/2025/TT-BCA', effective: '2025-06-01', questions: 2, minutes: 20, passMark: 2, criticalFails: true, draw: null };
const NEXT = { id: 'next', name: 'Thông tư 108/2026/TT-BCA', effective: '2027-03-01', questions: 3, minutes: 33, passMark: 3, criticalFails: false, draw: null, provisional: true };
const CHAPTERS = [{ id: 1, short: 'Luật', name: 'Quy tắc <giao thông>', intro: 'Chương <luật> đầu' }, { id: 2, short: 'Biển', name: 'Biển báo', groups: [{ id: 'ban', short: 'Cấm', name: 'Biển cấm', intro: 'Hình tròn <đỏ>' }, { id: 'warn', short: 'Nguy hiểm', name: 'Biển nguy hiểm' }] }];
const q = (id, patch) => ({ id, chapter: 1, text: `Câu hỏi ${id}`, options: ['Một', 'Hai'], answer: 2, critical: false, image: null, ...patch });
const BANK = [
  q(1, { critical: true, image: 'a b.webp', explain: { why: 'Vì <luật>', tip: 'Nhớ "hai"', source: 'Điều 9' } }),
  q(2, { explain: { why: 'Vì vậy', tip: null, source: null } }),
  q(3, { chapter: 2, group: 'ban', text: 'x'.repeat(90) }),
];
const fault = (id, points, patch) => ({ id, text: `Lỗi <${id}>`, points, every: 'once', limit: null, exempt: [], ...patch });
const simRule = (rule, tol) => ({ id: rule.id, name: rule.name, effective: rule.effective, minutes: 18, start: 100, passMark: 80, speedLimit: 24, stopTolerance: { default: tol }, general: [fault('stall', 5)], extra: [], automatic: { 2: 'Không chấm <số tự động>' }, exercises: [{ no: 1, id: 'start', name: 'Xuất phát', faults: [fault('belt', 5)] }, { no: 2, id: 'gear', name: 'Tăng số', faults: [] }] });
const lessonOf = (goal, steps) => ({ goal, steps, look: ['Nhìn <gương>'], traps: [['Quên <xi nhan>', 'Đặt tay sẵn']] });
const COURSE = { name: 'Sân mẫu loại 2', exercises: [
  { no: 1, lesson: lessonOf('Qua vạch trong 20 giây', [{ text: 'Đạp côn', auto: 'Giữ phanh' }, { text: 'Vào số 1', manual: true }]) },
  { no: 2, lesson: lessonOf('Dừng cách vạch {tol} cm', [{ text: 'Lên số 2' }]) },
] };
const MOTO = { kind: 'motorbike', exercises: [{ no: 1, lesson: lessonOf('Hình số 8', [{ text: 'Chờ lệnh', rule: 'current' }, { text: 'Bật xi nhan', rule: 'next' }]) }] };
const JOURNEY = { checked: '2026-12-05', timeline: [{ label: 'Khai giảng', span: '7 ngày', text: 'Trường <gửi>' }, { label: 'Học', text: 'Lý thuyết' }], steps: [{ title: 'Điều kiện', summary: 'Đủ tuổi', source: 'Luật <2024>', items: [{ label: 'Tuổi', text: 'Đủ 18' }, { label: 'Mang theo', text: 'Căn cước', until: '2026-12-31' }, { label: 'Nhận diện', text: 'Định danh', from: '2027-01-01' }] }] };
const DAY = { note: 'Hỏi <trung tâm>', order: [['Lý thuyết', 'Trên máy'], ['Sa hình', '11 bài']], bring: ['Căn cước <gốc>'], car: ['Chỉnh ghế'], calm: [['Chết máy', 'Bình tĩnh nổ lại']] };
const MODULES = [
  { id: 'b', chapters: CHAPTERS, rules: [CURRENT, NEXT], questions: BANK, source: 'Cục <CSGT>', journey: JOURNEY, day: DAY, simulator: { beta: true, rules: [simRule(CURRENT, 500), simRule(NEXT, 1000)] }, courses: [COURSE] },
  { id: 'b1', chapters: CHAPTERS, rules: [CURRENT], questions: [BANK[1], { ...BANK[0], critical: false }] },
  { id: 'a1', chapters: CHAPTERS, rules: [CURRENT], questions: [{ ...BANK[0], id: 1, source600: 1 }], simulator: { rules: [{ ...simRule(CURRENT, 500), exercises: [{ no: 1, id: 'figure8', name: 'Hình số 8', faults: [] }], automatic: {} }, { ...simRule(NEXT, 500), exercises: [{ no: 1, id: 'figure8', name: 'Hình số 8', faults: [] }], automatic: {} }] }, courses: [MOTO] },
];
const CLASSES = {
  groups: [{ id: 'car', name: 'Ô tô' }, { id: 'moto', name: 'Xe máy' }, { id: 'truck', name: 'Xe tải' }],
  classes: [
    { id: 'a1', name: 'A1', group: 'moto', covers: 'Xe máy', age: 18, old: [] },
    { id: 'b1', name: 'B1', group: 'moto', covers: 'Ba bánh', age: 18, old: ['A3'] },
    { id: 'b', name: 'B', group: 'car', covers: 'Ô tô <9 chỗ>', age: 18, old: ['B1', 'B2'] },
    { id: 'c', name: 'C', group: 'truck', covers: 'Xe tải', age: 21, old: [] },
  ],
};
const LOGO = '<svg id="logo"></svg>';
const FORM = 'https://forms.example/f?m={module}&q={question}';
const build = (news = 'https://news.example/', feedback = FORM) => Object.fromEntries(sitePages({ modules: MODULES, classes: CLASSES, site: 'example.org', logo: LOGO, news, feedback }).map((p) => [p.path, p.html]));
const PAGES = build();

test('one page for the bank, each chapter, each question, the class list and each class with a module', () => {
  assert.deepEqual(Object.keys(PAGES), ['cau-hoi/', 'cau-hoi/chuong-1/', 'cau-hoi/chuong-2/', 'cau-hoi/1/', 'cau-hoi/2/', 'cau-hoi/3/', 'hang/', 'hang/a1/', 'hang/b1/', 'hang/b/', 'hang/a1/sa-hinh/', 'hang/a1/sa-hinh/bai-1/', 'hang/b/lo-trinh/', 'hang/b/ngay-thi/', 'hang/b/sa-hinh/', 'hang/b/sa-hinh/bai-1/', 'hang/b/sa-hinh/bai-2/', 'gioi-thieu/']);
});

test('every page has its meta, canonical, relative assets, the logo home, the menu into the app, crumbs and the footer with privacy, dark theme and no script', () => {
  for (const [where, html] of Object.entries(PAGES)) {
    const up = '../'.repeat(where.split('/').filter(Boolean).length);
    for (const part of ['<html lang="vi" data-theme="dark">', `<link rel="canonical" href="https://example.org/${where}">`, `<meta property="og:url" content="https://example.org/${where}">`, '<meta property="og:title" content="', '<meta property="og:image" content="https://example.org/', `href="${up}manifest.webmanifest"`, `href="${up}assets/brand/apple-touch-icon.png"`, '<meta name="theme-color" content="#141110">', '<meta name="description" content="', `href="${up}assets/style.css"`, `<a class="brand" href="${up}">${LOGO}`, `href="${up}#/"`, `href="${up}#/news"`, 'aria-current="page"', 'CC BY-ND 4.0', `<a href="${up}gioi-thieu/">Giới thiệu</a>`, `<a href="${up}#/privacy">Quyền riêng tư</a>`]) assert.ok(html.includes(part), `${where}: ${part}`);
    assert.doesNotMatch(html, /<script/, where);
  }
});

test('a question page: picture, options in order unmarked, the answer and explanation behind Hiện đáp án, a preview without the answer, classes, critical classes, neighbours and links into the app', () => {
  const html = PAGES['cau-hoi/1/'];
  assert.match(html, /<h1 class="q-text">Câu 1\. Câu hỏi 1<\/h1>/);
  assert.ok(html.includes('src="../../hinh/a%20b.webp"') && html.includes('content="https://example.org/hinh/a%20b.webp"'));
  assert.match(html, /<li class="option static"><span class="key">1\.<\/span><span>Một<\/span><\/li><li class="option static"><span class="key">2\.<\/span><span>Hai<\/span><\/li>/);
  const hidden = html.slice(html.indexOf('<details class="answer-reveal">'), html.indexOf('</details>'));
  assert.match(hidden, /<summary><svg[^]*<\/svg>Hiện đáp án và giải thích<\/summary>/);
  assert.match(hidden, /<p class="option static right"><span class="key">2\.<\/span><span>Hai<\/span><span class="verdict">✓ Đáp án đúng<\/span><\/p>/);
  assert.ok(hidden.includes('Đáp án: 2</b>') && hidden.includes('Vì &lt;luật&gt;'), 'the answer and the explanation are inside');
  assert.ok(!html.replace(hidden, '').includes('✓ Đáp án đúng'), 'nowhere else');
  assert.ok(html.includes('<meta property="og:description" content="Bạn chọn đáp án nào? Câu 1 trong bộ 600 câu sát hạch lái xe, có đáp án và giải thích.">'), 'the link preview keeps the answer back');
  assert.ok(html.includes('href="../../#/m/b/q/1"'), 'Làm thử câu này');
  assert.match(html, /Đáp án: 2<\/b> <span class="tag crit">⚠ Câu điểm liệt/);
  assert.ok(html.includes('Vì &lt;luật&gt;') && html.includes('Nhớ &quot;hai&quot;') && html.includes('<b>Căn cứ:</b> Điều 9'));
  assert.match(html, /Có trong đề hạng: <a href="..\/..\/hang\/a1\/">A1<\/a>, <a href="..\/..\/hang\/b1\/">B1<\/a>, <a href="..\/..\/hang\/b\/">B<\/a>\./);
  assert.match(html, /Câu điểm liệt \(đề thi tới 28\/02\/2027\) với hạng: <a href="..\/..\/hang\/a1\/">A1<\/a>, <a href="..\/..\/hang\/b\/">B<\/a>\./, 'b1 does not count it as critical; the period comes from the bank rules');
  assert.ok(!html.includes('Câu trước') && html.includes('href="../../cau-hoi/2/">Câu sau'));
  assert.ok(html.includes('href="../../#/m/b/study/1"') && html.includes('href="../../#/m/b/theory"') && html.includes('Quy tắc &lt;giao thông&gt;'));
  assert.match(html, /<title>Câu 1: Câu hỏi 1 \| Đáp án 600 câu sát hạch lái xe<\/title>/);
  assert.match(html, /content="Đáp án câu 1: Hai Vì &lt;luật&gt;"/);
});

test('a question page without picture, tip, source or critical class leaves those out; a long question is cut in the title', () => {
  const second = PAGES['cau-hoi/2/'];
  assert.ok(!second.includes('<img') && second.includes('content="https://example.org/assets/brand/og.png"') && !second.includes('Mẹo nhớ') && !second.includes('Căn cứ') && !second.includes('với hạng:'));
  assert.ok(second.includes('Câu trước') && second.includes('Câu sau'));
  const third = PAGES['cau-hoi/3/'];
  assert.ok(!third.includes('Giải thích') && !third.includes('Câu sau'));
  assert.match(third, /<title>Câu 3: x{69}… \|/);
});

test('the bank and chapter pages list chapters and questions with critical marks; the chapter button comes before the list', () => {
  assert.ok(PAGES['cau-hoi/chuong-1/'].indexOf('Ôn chương này') < PAGES['cau-hoi/chuong-1/'].indexOf('cau-hoi/1/'));
  assert.match(PAGES['cau-hoi/'], /Chương 1: Quy tắc &lt;giao thông&gt;<\/a> <span class="muted">2 câu/);
  assert.match(PAGES['cau-hoi/chuong-1/'], /href="..\/..\/cau-hoi\/1\/"><b>Câu 1\.<\/b> Câu hỏi 1<\/a> <span class="tag crit">Điểm liệt/);
  assert.ok(!PAGES['cau-hoi/chuong-2/'].includes('Điểm liệt<'));
});

test('a chapter page shows its intro; a chapter with groups lists questions under each group with its intro', () => {
  assert.ok(PAGES['cau-hoi/chuong-1/'].includes('<p>Chương &lt;luật&gt; đầu</p>') && !PAGES['cau-hoi/chuong-1/'].includes('section-h'));
  const two = PAGES['cau-hoi/chuong-2/'];
  assert.match(two, /<h2 class="section-h" id="g-ban">Biển cấm<\/h2><p>Hình tròn &lt;đỏ&gt;<\/p><ol class="q-list"><li><a href="..\/..\/cau-hoi\/3\/">/);
  assert.match(two, /<h2 class="section-h" id="g-warn">Biển nguy hiểm<\/h2><ol class="q-list"><\/ol>/);
});

test('a class page links the guides its module has, and only those', () => {
  for (const slug of ['lo-trinh', 'ngay-thi', 'sa-hinh']) assert.ok(PAGES['hang/b/'].includes(`href="../../hang/b/${slug}/"`), slug);
  assert.ok(PAGES['hang/a1/'].includes('href="../../hang/a1/sa-hinh/"') && !PAGES['hang/a1/'].includes('lo-trinh') && !PAGES['hang/b1/'].includes('Hướng dẫn lấy bằng'));
});

test('the journey page: milestones, every step with dated items shown with their days, sources, the check day and a link into the app', () => {
  const html = PAGES['hang/b/lo-trinh/'];
  assert.ok(html.includes('<b>Khai giảng</b> <span class="tag">7 ngày</span> <span class="muted">Trường &lt;gửi&gt;</span>') && html.includes('<b>Học</b> <span class="muted">'));
  assert.ok(html.includes('<b>Mang theo</b> <span class="tag">◷ Tới 31/12/2026</span>') && html.includes('<b>Nhận diện</b> <span class="tag">◷ Từ 01/01/2027</span>') && html.includes('<dt><b>Tuổi</b></dt><dd>Đủ 18</dd>'));
  assert.ok(html.includes('Luật &lt;2024&gt;') && html.includes('Kiểm chứng ngày 05/12/2026') && html.includes('href="../../../#/m/b/journey"'));
  const bare = sitePages({ modules: [{ ...MODULES[0], journey: { ...JOURNEY, timeline: undefined } }], classes: CLASSES, site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'hang/b/lo-trinh/');
  assert.ok(!bare.html.includes('Từ lúc học tới ngày thi'));
});

test('the exam day page lists the order with its note, what to bring, the car checks and staying calm, linking into the app', () => {
  const html = PAGES['hang/b/ngay-thi/'];
  for (const part of ['<li><b>Lý thuyết</b>: Trên máy</li>', 'Hỏi &lt;trung tâm&gt;', '<li>Căn cước &lt;gốc&gt;</li>', '<li>Chỉnh ghế</li>', '<dt><b>Chết máy</b></dt><dd>Bình tĩnh nổ lại</dd>', 'href="../../../#/m/b/day"']) assert.ok(html.includes(part), part);
});

const hasAll = (html, parts) => {
  for (const part of parts) assert.ok(html.includes(part), part);
};
const hasNone = (html, parts) => {
  for (const part of parts) assert.ok(!html.includes(part), part);
};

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
  const pages = sitePages({ modules: [{ ...MODULES[0], simulator: { rules: [manualOnly(simRule(CURRENT, 500)), manualOnly(simRule(NEXT, 1000))] } }], classes: CLASSES, site: 'example.org', logo: LOGO, news: null });
  const html = ['hang/b/sa-hinh/bai-1/', 'hang/b/sa-hinh/bai-2/'].map((at) => pages.find((p) => p.path === at).html).join('');
  hasAll(html, ['<h2>Các bước (số sàn)</h2><ol class="steps"><li>Đạp côn</li><li>Vào số 1</li></ol>']);
  hasNone(html, ['số tự động', 'Giữ phanh']);
});

test('a car course with its own lookNote says that line under Mốc căn tham khảo instead of the schools line', () => {
  const pages = sitePages({ modules: [{ ...MODULES[0], courses: [{ ...COURSE, lookNote: 'Mốc trang gợi ý <C>' }] }], classes: CLASSES, site: 'example.org', logo: LOGO, news: null });
  const one = pages.find((p) => p.path === 'hang/b/sa-hinh/bai-1/').html;
  hasAll(one, ['<p class="muted">Mốc trang gợi ý &lt;C&gt;</p>']);
  hasNone(one, ['các trường hay dạy']);
});

test('a motorbike or figure exercise has one step list per rule set and the drawn look heading', () => {
  const figure = { ...MODULES[2], courses: [{ ...MOTO, kind: 'figure' }] };
  const html = [PAGES['hang/a1/sa-hinh/bai-1/'], sitePages({ modules: [MODULES[0], MODULES[1], figure], classes: CLASSES, site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'hang/a1/sa-hinh/bai-1/').html];
  for (const one of html) {
    hasAll(one, ['<h3>Các bước</h3><ol class="steps"><li>Chờ lệnh</li></ol>', '<h3>Các bước</h3><ol class="steps"><li>Bật xi nhan</li></ol>', 'Cách đi tham khảo']);
    hasNone(one, ['số tự động', 'hỏi thầy mốc']);
  }
  assert.ok(html[0].includes('Theo cách các trường hay dạy, trên sân mẫu.'), 'the motorbike course: as schools teach');
  assert.match(html[1], /<h3>Cách đi tham khảo<\/h3><ul class="q-list">[\s\S]*?<\/ul><p class="muted">Cách đi trang gợi ý trên sân mẫu, chưa kiểm với trường nào\.<\/p>\n<h3>Hay sai và cách tránh<\/h3>/, 'the figure course: the page\'s own advice, under Cách đi tham khảo only');
  assert.equal(html[1].split('chưa kiểm với trường nào').length, html[1].split('<h3>Cách đi tham khảo</h3>').length, 'once per look block');
  assert.ok(!html[1].includes('các trường hay dạy'));
});

test('with two courses every sa hình page is built from the default one', () => {
  const other = { name: 'Sân khác', exercises: COURSE.exercises.map((e) => ({ ...e, lesson: lessonOf('Mục tiêu khác', [{ text: 'Bước khác' }]) })) };
  const pages = sitePages({ modules: [{ ...MODULES[0], courses: [COURSE, other] }], classes: CLASSES, site: 'example.org', logo: LOGO, news: null });
  const html = ['hang/b/sa-hinh/', 'hang/b/sa-hinh/bai-1/'].map((at) => pages.find((p) => p.path === at).html).join('');
  hasAll(html, ['Qua vạch trong 20 giây', 'Đạp côn', 'trên sân mẫu loại 2.']);
  hasNone(html, ['Mục tiêu khác', 'Bước khác', 'Sân khác', 'sân khác']);
});

test('an exercise only the newer rule set has gets that rule set alone, undated', () => {
  const late = { ...simRule(NEXT, 1000), exercises: [...simRule(NEXT, 1000).exercises, { no: 3, id: 'new', name: 'Bài mới', faults: [] }] };
  const course = { ...COURSE, exercises: [...COURSE.exercises, { no: 3, lesson: lessonOf('Mới', [{ text: 'Đi' }]) }] };
  const pages = sitePages({ modules: [{ ...MODULES[0], simulator: { rules: [simRule(CURRENT, 500), late] }, courses: [course] }], classes: CLASSES, site: 'example.org', logo: LOGO, news: null });
  const html = pages.find((p) => p.path === 'hang/b/sa-hinh/bai-3/').html;
  hasAll(html, ['<p>Mới</p>', '<h2>Các bước (số sàn)</h2>']);
  hasNone(html, ['id="r-']);
});

test('a class page: what it drives, old names, every rule set with the days it applies, chapters with counts, its own critical questions by bank number', () => {
  const b = PAGES['hang/b/'];
  assert.ok(b.includes('Ô tô &lt;9 chỗ&gt;. Từ 18 tuổi. Trước 2025 là hạng B1, B2.'));
  assert.match(b, /Từ 01\/06\/2025 tới 28\/02\/2027<\/b> \(Thông tư 12\/2025\/TT-BCA\): 2 câu, 20 phút, đạt từ 2\/2, sai câu điểm liệt là trượt\./);
  assert.match(b, /Từ 01\/03\/2027<\/b> \(Thông tư 108\/2026\/TT-BCA\): 3 câu, 33 phút, đạt từ 3\/3, không có câu điểm liệt \(cấu trúc đề tạm tính\)\./);
  assert.match(b, /Quy tắc &lt;giao thông&gt; <span class="muted">2 câu<\/span><\/li><li>Biển báo <span class="muted">1 câu/);
  assert.match(PAGES['hang/b1/'], /<b>Từ 01\/06\/2025<\/b>/, 'a single rule set has no end day');
  assert.ok(b.includes('href="../../#/m/b/theory"') && b.includes('href="../../#/m/b/learn"') && b.includes('1 câu điểm liệt hạng B (đề thi tới 28/02/2027)'));
  assert.ok(!PAGES['hang/b1/'].includes('câu điểm liệt hạng') && !PAGES['hang/a1/'].includes('Trước 2025'));
  assert.ok(PAGES['hang/a1/'].includes('href="../../cau-hoi/1/"><b>Câu 1.</b>'));
});

test('the class list groups classes with a module and hides empty groups', () => {
  const html = PAGES['hang/'];
  assert.ok(html.indexOf('Ô tô') < html.indexOf('Xe máy') && !html.includes('Xe tải') && !html.includes('hang/c/'));
});

test('without a news server the menu has no Tin tức', () => assert.ok(Object.values(build(null)).every((html) => !html.includes('#/news'))));

test('the about page names the classes, the bank and its source, links the guides the bank module has, the empty feedback form, GitHub and privacy', () => {
  hasAll(PAGES['gioi-thieu/'], ['(3 hạng)', 'href="../cau-hoi/">Bộ 3 câu hỏi</a>', 'nguyên văn bộ chính thức (Cục &lt;CSGT&gt;)', 'href="../hang/b/sa-hinh/"', 'href="../hang/b/lo-trinh/"', 'href="../hang/b/ngay-thi/"', 'href="https://forms.example/f?m=&amp;q=">mẫu góp ý</a>', 'href="https://github.com/datnguye">GitHub</a>', 'href="../#/privacy"']);
  hasNone(build(null, null)['gioi-thieu/'], ['mẫu góp ý']);
  const bare = sitePages({ modules: [{ ...MODULES[0], journey: null, day: null, simulator: null }], classes: CLASSES, site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'gioi-thieu/');
  hasNone(bare.html, ['hang/b/sa-hinh/', 'hang/b/lo-trinh/', 'hang/b/ngay-thi/']);
});

test('the home page intro links the class list, the bank and the B guides, all pages that exist', () => {
  const home = fs.readFileSync(path.join(import.meta.dirname, '../../src/web/index.html'), 'utf8');
  assert.ok(home.includes('<p>Ngoài lý thuyết: <a href="hang/b/lo-trinh/">'), 'the guides fit one line');
  for (const href of ['hang/', 'cau-hoi/', 'hang/b/lo-trinh/', 'hang/b/sa-hinh/', 'hang/b/ngay-thi/']) assert.ok(home.includes(`<a href="${href}">`) && PAGES[href], href);
});

test('the home page gets canonical and Open Graph tags with the preview picture, its description escaped', () => {
  const tags = homeMeta('example.org', 'Thi thử <mọi> hạng');
  for (const part of ['<link rel="canonical" href="https://example.org/">', '<meta property="og:url" content="https://example.org/">', '<meta property="og:image" content="https://example.org/assets/brand/og.png">', 'content="Thi thử &lt;mọi&gt; hạng"']) assert.ok(tags.includes(part), part);
  const home = fs.readFileSync(path.join(import.meta.dirname, '../../src/web/index.html'), 'utf8');
  assert.ok(home.includes('<!-- home-meta -->'), 'the build has a place to put them');
});

test('the published service worker gets its version, the app files with the root, and the data origin', () => {
  const worker = fs.readFileSync(path.join(import.meta.dirname, '../../src/web/sw.js'), 'utf8');
  const filled = fillServiceWorker(worker, { version: 'abc1234', files: ['assets/style.css'], data: 'https://raw.example/user/data/main/' });
  assert.ok(filled.includes(`const VERSION = "abc1234";`) && filled.includes('const FILES = ["./","assets/style.css"];') && filled.includes('const DATA = "https://raw.example";'));
  assert.ok(!/const (VERSION|DATA) = '__|\/\* FILES \*\//.test(filled));
});

test('sitemap lists the home page and every page; robots points at it', () => {
  assert.equal(sitemap(['cau-hoi/', 'hang/b/'], 'example.org'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>https://example.org/</loc></url>\n<url><loc>https://example.org/cau-hoi/</loc></url>\n<url><loc>https://example.org/hang/b/</loc></url>\n</urlset>\n');
  assert.equal(robots('example.org'), 'User-agent: *\nAllow: /\nSitemap: https://example.org/sitemap.xml\n');
});

test('on the real lms-data every internal link points at a page that exists', { skip: !dataIds.length }, () => {
  const entries = dataIds.map((id) => {
    const module = readData(id, 'module.json');
    return { id, module, questions: readData(module.bank ?? id, 'questions.json'), courses: module.simulator ? module.simulator.courses.map((c) => readData(id, c.file)) : [] };
  });
  const catalog = buildCatalog({ classes: readData('classes.json'), signs: readData('signs.json'), entries });
  const pages = sitePages({ modules: catalog.modules, classes: catalog.classes, site: 'example.org', logo: '', news: null });
  const paths = new Set(pages.map((p) => p.path));
  assert.equal(pages.filter((p) => /^cau-hoi\/\d+\/$/.test(p.path)).length, 600);
  for (const { path, html } of pages) {
    const up = '../'.repeat(path.split('/').filter(Boolean).length);
    for (const [, href] of html.matchAll(/href="([^"#]+\/)"/g)) {
      if (href.startsWith('https://') || href === up) continue;
      assert.ok(paths.has(href.slice(up.length)), `${path} → ${href}`);
    }
  }
});
