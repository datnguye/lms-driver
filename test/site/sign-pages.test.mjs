import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sitePages } from '../../src/site/pages.js';
import { BANK, CLASSES, GUIDES, LOGO, MODULES, PAGES, SIGN_DATA, hasAll, hasNone, q } from './fixtures.mjs';

test('the sign list page has every group with its intro and count, and the articles that compare signs', () => {
  hasAll(PAGES['bien-bao/'], ['<h1>4 biển báo giao thông', '<a href="../bien-bao/cam-xe/">Biển cấm &lt;xe&gt;</a></h2><p>Nhóm &lt;cấm&gt;</p><p class="muted">3 biển</p>', '<p class="muted">1 biển</p>', 'href="../huong-dan/bien/"']);
  hasNone(PAGES['bien-bao/'], ['huong-dan/liet/']);
  hasNone(sitePages({ modules: MODULES, classes: CLASSES, ...SIGN_DATA, guides: [], site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'bien-bao/').html, ['Đọc thêm']);
  hasAll(PAGES['bien-bao/cam-xe/'], ['<h1>Biển cấm &lt;xe&gt;</h1>', '<img src="../../hinh/bien-bao/a%20b.webp" alt="" loading="lazy"><div><a href="../../bien-bao/1/"><b>P.127 Tốc độ &lt;tối đa&gt;</b></a><p class="muted">Hình 1</p>']);
  hasNone(PAGES['bien-bao/cam-xe/'], ['bien-bao/4/']);
});

test('a sign page: picture, what it draws and means, statements marked with words, the signs it is mistaken for, its exam questions, neighbours in its group', () => {
  const one = PAGES['bien-bao/1/'];
  hasAll(one, ['<h1>Biển P.127: Tốc độ &lt;tối đa&gt;</h1>', 'content="https://example.org/hinh/bien-bao/a%20b.webp"', '<b>Hình vẽ:</b> Hình 1.', '<p>Vì 1.</p>', '<b>Căn cứ:</b> QCVN', '<b>✓ Đúng:</b>', '<b>✕ Sai:</b>', 'Dễ nhầm: Tốc độ &lt;nào&gt;', 'href="../../huong-dan/bien/#toc-do"', '<b>P.127a Biển 2</b>', 'href="../../cau-hoi/3/"', 'href="../../bien-bao/2/">Biển sau', 'href="../../#/m/b/study/2"', 'href="../../#/m/b/game"']);
  hasNone(one, ['Biển trước', 'bien-bao/3/', 'cau-hoi/1/']);
  hasAll(PAGES['bien-bao/3/'], ['Biển trước']);
  hasNone(PAGES['bien-bao/3/'], ['Biển sau', 'Dễ nhầm:']);
});

test('a sign is in a question when it is cut from its picture or every one of its numbers is cited, never when a longer number starts the same', () => {
  const cited = (source) => sitePages({ modules: [{ ...MODULES[0], questions: [...BANK.slice(0, 2), BANK[2], q(4, { explain: { why: 'Vì', tip: null, source } })] }], classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'cau-hoi/4/').html;
  for (const [source, signs] of [['biển P.127', [1]], ['biển P.127a', [2]], ['biển P.127, P.127a', [1, 2]], ['biển P.101', []], ['biển P.101 và S.505a', [3]], ['biển DP.127', []], ['biển P.127(a,b)', [2]]]) {
    assert.deepEqual([...cited(source).matchAll(/bien-bao\/(\d+)\//g)].map(([, id]) => Number(id)), signs, source);
  }
  const three = PAGES['cau-hoi/3/'];
  const hidden = three.slice(three.indexOf('<details'), three.indexOf('</details>'));
  assert.ok(hidden.includes('<b>Biển báo trong câu:</b> <a href="../../bien-bao/1/">') && !three.replace(hidden, '').includes('bien-bao/1/'), 'the sign names may tell the answer, so they stay behind Hiện đáp án');
  assert.ok(PAGES['cau-hoi/chuong-2/'].includes('href="../../bien-bao/">Xem từng biển báo'));
  hasNone(sitePages({ modules: MODULES, classes: CLASSES, ...SIGN_DATA, signs: [], guides: [], site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'cau-hoi/chuong-2/').html, ['Xem từng biển báo']);
});

const withSection = (patch) => sitePages({ modules: MODULES, classes: CLASSES, ...SIGN_DATA, guides: [{ ...GUIDES[1], sections: [{ id: 'nhom', heading: 'Nhóm', text: ['Đọc'], ...patch }] }], site: 'example.org', logo: LOGO, news: null }).find((p) => p.path === 'huong-dan/liet/').html;

test('the article list and an article: sections with anchors, text, list, signs, questions and exercises in the order given, sources, the check day, the other articles', () => {
  hasAll(PAGES['huong-dan/'], ['<a href="../huong-dan/bien/"><b>Biển &lt;dễ nhầm&gt;</b></a> <span class="muted">Học &lt;cặp&gt;</span>', 'href="../huong-dan/liet/"']);
  const signs = PAGES['huong-dan/bien/'];
  hasAll(signs, ['<h2 id="mo-dau">Mở đầu</h2><p>Một &lt;đoạn&gt;</p><p>Hai</p></section>', '<b>Căn cứ:</b> QCVN &lt;41&gt;; Luật. Kiểm chứng ngày 19/12/2026.', 'href="../../#/m/b/game"><svg', 'Chơi &lt;biển&gt;</a>', 'href="../../huong-dan/liet/"']);
  assert.ok(signs.indexOf('bien-bao/2/') < signs.indexOf('bien-bao/1/'));
  const critical = PAGES['huong-dan/liet/'];
  hasAll(critical, ['<li>Ý &lt;một&gt;</li>', '<a href="../../hang/b/sa-hinh/bai-2/"><b>Bài 2 · Tăng số</b></a>']);
  assert.ok(critical.indexOf('cau-hoi/2/') < critical.indexOf('cau-hoi/1/'));
  assert.ok(critical.includes('Điểm liệt<'), 'tagged while the section mixes critical questions with others');
  hasNone(withSection({ questions: [1] }), ['Điểm liệt<']);
});

test('an article that names a sign, question or exercise that does not exist stops the build and says which', () => {
  for (const key of ['signs', 'questions', 'exercises']) assert.throws(() => withSection({ [key]: [99] }), /guides\.json: section nhom names 99/, key);
});
