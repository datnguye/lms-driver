import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { buildCatalog } from '../../src/web/core/business/catalog.js';
import { fillServiceWorker, homeMeta, robots, sitePages, sitemap } from '../../src/site/pages.js';
import { dataIds, readData } from '../helpers.mjs';
import { CLASSES, JOURNEY, LOGO, MODULES, PAGES, SIGN_DATA, build, hasAll, hasNone } from './fixtures.mjs';

test('one page for the bank, each chapter, each question, the class list, each class with a module, its guides, each road sign and its group, each article', () => {
  assert.deepEqual(Object.keys(PAGES), ['cau-hoi/', 'cau-hoi/chuong-1/', 'cau-hoi/chuong-2/', 'cau-hoi/1/', 'cau-hoi/2/', 'cau-hoi/3/', 'hang/', 'hang/a1/', 'hang/b1/', 'hang/b/', 'hang/b/lo-trinh/', 'hang/b/ngay-thi/', 'hang/a1/sa-hinh/', 'hang/a1/sa-hinh/bai-1/', 'hang/b/sa-hinh/', 'hang/b/sa-hinh/bai-1/', 'hang/b/sa-hinh/bai-2/', 'bien-bao/', 'bien-bao/cam-xe/', 'bien-bao/nguy-hiem/', 'bien-bao/1/', 'bien-bao/2/', 'bien-bao/3/', 'bien-bao/4/', 'huong-dan/', 'huong-dan/bien/', 'huong-dan/liet/', 'gioi-thieu/']);
});

test('every page has its meta, canonical, relative assets, the logo home, the menu into the app, crumbs and the footer with privacy, the device\'s theme and no script', () => {
  for (const [where, html] of Object.entries(PAGES)) {
    const up = '../'.repeat(where.split('/').filter(Boolean).length);
    for (const part of ['<html lang="vi" data-theme="auto">', `<link rel="canonical" href="https://example.org/${where}">`, `<meta property="og:url" content="https://example.org/${where}">`, '<meta property="og:title" content="', '<meta property="og:image" content="https://example.org/', `href="${up}manifest.webmanifest"`, `href="${up}assets/brand/apple-touch-icon.png"`, '<meta name="theme-color" content="#0b4f9e">', '<meta name="description" content="', `href="${up}assets/style.css"`, `<a class="brand" href="${up}">${LOGO}`, `href="${up}#/"`, `href="${up}#/news"`, 'aria-current="page"', 'CC BY-ND 4.0', 'Trang độc lập, không thuộc cơ quan nhà nước', `<a href="${up}gioi-thieu/">Giới thiệu</a>`, `<a href="${up}huong-dan/">Hướng dẫn</a>`, `<a href="${up}bien-bao/">Biển báo</a>`, `<a href="${up}#/privacy">Quyền riêng tư</a>`]) assert.ok(html.includes(part), `${where}: ${part}`);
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
  const bare = sitePages({ modules: [{ ...MODULES[0], journey: { ...JOURNEY, timeline: undefined } }], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'hang/b/lo-trinh/');
  assert.ok(!bare.html.includes('Từ lúc học tới ngày thi'));
});

test('the exam day page lists the order with its note, what to bring, the car checks and staying calm, linking into the app', () => {
  const html = PAGES['hang/b/ngay-thi/'];
  for (const part of ['<li><b>Lý thuyết</b>: Trên máy</li>', 'Hỏi &lt;trung tâm&gt;', '<li>Căn cước &lt;gốc&gt;</li>', '<li>Chỉnh ghế</li>', '<dt><b>Chết máy</b></dt><dd>Bình tĩnh nổ lại</dd>', 'href="../../../#/m/b/day"']) assert.ok(html.includes(part), part);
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
  hasAll(PAGES['gioi-thieu/'], ['(3 hạng)', 'href="../cau-hoi/">Bộ 3 câu hỏi</a>', 'nguyên văn bộ chính thức (Cục &lt;CSGT&gt;)', 'href="../hang/b/sa-hinh/"', 'href="../hang/b/lo-trinh/"', 'href="../hang/b/ngay-thi/"', 'href="https://forms.example/f?m=&amp;q=">mẫu góp ý</a>', 'href="https://github.com/datnguye">GitHub</a>', 'href="../#/privacy"', '<a href="../bien-bao/">4 biển báo</a>', '<a href="../huong-dan/">Bài hướng dẫn</a>']);
  hasNone(build(null, null)['gioi-thieu/'], ['mẫu góp ý']);
  const bare = sitePages({ modules: [{ ...MODULES[0], journey: null, day: null, simulator: null }], classes: CLASSES, ...SIGN_DATA, guides: [], site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'gioi-thieu/');
  hasNone(bare.html, ['hang/b/sa-hinh/', 'hang/b/lo-trinh/', 'hang/b/ngay-thi/']);
});

test('the home page intro links the class list, the bank, the road signs, the articles and the B guides, all pages that exist', () => {
  const home = fs.readFileSync(path.join(import.meta.dirname, '../../src/web/index.html'), 'utf8');
  assert.ok(home.includes('<p>Ngoài lý thuyết: <a href="hang/b/lo-trinh/">'), 'the guides fit one line');
  for (const href of ['hang/', 'cau-hoi/', 'bien-bao/', 'huong-dan/', 'hang/b/lo-trinh/', 'hang/b/sa-hinh/', 'hang/b/ngay-thi/']) assert.ok(home.includes(`<a href="${href}">`) && PAGES[href], href);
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

test('only the question pages stay out of search: noindex, still linked from their chapter', () => {
  for (const [where, html] of Object.entries(PAGES)) assert.equal(html.includes('<meta name="robots" content="noindex">'), /^cau-hoi\/\d+\/$/.test(where), where);
  assert.ok(PAGES['cau-hoi/chuong-1/'].includes('cau-hoi/1/'));
});

test('sitemap lists the home page and every page meant for search; robots points at it', () => {
  assert.equal(sitemap([{ path: 'cau-hoi/' }, { path: 'hang/c/', moved: true }, { path: 'cau-hoi/1/', noindex: true }, { path: 'hang/b/' }], 'example.org'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>https://example.org/</loc></url>\n<url><loc>https://example.org/cau-hoi/</loc></url>\n<url><loc>https://example.org/hang/b/</loc></url>\n</urlset>\n');
  assert.equal(robots('example.org'), 'User-agent: *\nAllow: /\nSitemap: https://example.org/sitemap.xml\n');
});

test('on the real lms-data every internal link points at a page that exists', { skip: !dataIds.length }, () => {
  const entries = dataIds.map((id) => {
    const module = readData(id, 'module.json');
    return { id, module, questions: readData(module.bank ?? id, 'questions.json'), courses: module.simulator ? module.simulator.courses.map((c) => readData(id, c.file)) : [] };
  });
  const catalog = buildCatalog({ classes: readData('classes.json'), signs: readData('signs.json'), entries });
  const pages = sitePages({ modules: catalog.modules, classes: catalog.classes, signs: readData('signs.json'), signGroups: readData('sign-groups.json'), guides: readData('guides.json'), site: 'example.org', logo: '', news: null });
  assert.deepEqual(readData('sign-groups.json').map((g) => g.id).sort(), [...new Set(readData('signs.json').map((s) => s.group))].sort());
  const paths = new Set(pages.map((p) => p.path));
  assert.equal(pages.filter((p) => /^cau-hoi\/\d+\/$/.test(p.path)).length, 600);
  for (const { path, html } of pages) {
    const up = '../'.repeat(path.split('/').filter(Boolean).length);
    for (const [, href] of html.matchAll(/href="([^"#]+\/)"/g)) {
      if (href.startsWith('https://') || href === up) continue;
      assert.ok(paths.has(href.slice(up.length)), `${path} → ${href}`);
    }
    for (const [, href, anchor] of html.matchAll(/href="([^"#]+\/)#([a-z][^"/]*)"/g)) assert.ok(pages.find((p) => p.path === href.slice(up.length)).html.includes(`id="${anchor}"`), `${path} → ${href}#${anchor}`);
  }
  const links = (p) => [...p.html.matchAll(/href="((?:\.\.\/)+[^"#]+\/)"/g)].map(([, href]) => href.replace(/^(\.\.\/)+/, ''));
  const moved = new Set(pages.filter((p) => p.moved).map((p) => p.path));
  assert.ok(moved.size > 0 && pages.filter((p) => !p.moved).every((p) => links(p).every((to) => !moved.has(to))), 'no page links a merged address');
  const bodies = pages.filter((p) => !p.moved && /sa-hinh\/bai-/.test(p.path)).map((p) => p.html.match(/<h2[^]*<\/main>/)[0].replace(/<div class="row">[^]*/, ''));
  assert.equal(new Set(bodies).size, bodies.length, 'no two exercise pages say the same');
});
