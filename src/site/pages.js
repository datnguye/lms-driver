/** The pages for Google: static HTML built from lms-data at site build, one per question of the 600 bank, chapter, licence class, road sign and article, so search finds what the app holds behind its # routes. */
import { feedbackUrl } from '../web/core/business/ask.js';
import { ICON, esc, fmtDate } from '../web/core/presentation/format.js';
import { PREVIEW, cut, dayBefore, page, plainList, qList, ruleSpan } from './page.js';
import { guidePages, signLinks, signPages, signsOf } from './sign-pages.js';
import { simGroups, simPages, simPath } from './sim-pages.js';

/** The module that holds the 600 bank and its pictures. */
export const BANK = 'b';

/** The tags the home page gets at build: canonical, Open Graph with the preview picture. */
export const homeMeta = (site, description) => `<link rel="canonical" href="https://${site}/">
<meta property="og:type" content="website">
<meta property="og:title" content="Ôn thi bằng lái">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://${site}/">
<meta property="og:image" content="https://${site}/${PREVIEW}">`;

/** sw.js as published: its cache version, the app files to keep on install (relative, with the root `./`) and the data origin. */
export const fillServiceWorker = (text, { version, files, data }) => text.replace("'__VERSION__'", JSON.stringify(version)).replace('/* FILES */[]', JSON.stringify(['./', ...files])).replace("'__DATA__'", JSON.stringify(new URL(data).origin));

const bankNo = (q) => q.source600 ?? q.id;

const ruleLine = (rule) => `${rule.questions} câu, ${rule.minutes} phút, đạt từ ${rule.passMark}/${rule.questions}${rule.criticalFails ? ', sai câu điểm liệt là trượt' : ', không có câu điểm liệt'}${rule.provisional ? ' (cấu trúc đề tạm tính)' : ''}`;

function questionPage(ctx, q, i) {
  const { bank, chapters, using, site, logo, news, bankRules } = ctx;
  const signs = signsOf(ctx.signs, q);
  const chapter = chapters.find((c) => c.id === q.chapter);
  const right = q.options[q.answer - 1];
  const has = using.filter(({ own }) => own.some((x) => bankNo(x) === q.id));
  const critical = has.filter(({ own }) => own.some((x) => bankNo(x) === q.id && x.critical));
  const link = (up, { cls }) => `<a href="${up}hang/${esc(cls.id)}/">${esc(cls.name)}</a>`;
  const explain = q.explain && `<section class="panel guide" aria-labelledby="h-why"><h2 id="h-why">Giải thích</h2><p><b>Vì sao:</b> ${esc(q.explain.why)}</p>${q.explain.tip ? `<p><b>Mẹo nhớ:</b> ${esc(q.explain.tip)}</p>` : ''}${q.explain.source ? `<p class="muted"><b>Căn cứ:</b> ${esc(q.explain.source)}</p>` : ''}</section>`;
  return {
    path: `cau-hoi/${esc(q.id)}/`,
    noindex: true,
    html: page({
      path: `cau-hoi/${esc(q.id)}/`, noindex: true, site, logo, news, image: q.image && `hinh/${encodeURIComponent(q.image)}`,
      title: `Câu ${q.id}: ${cut(q.text, 70)} | Đáp án 600 câu sát hạch lái xe`,
      description: cut(`Đáp án câu ${q.id}: ${right}${q.explain ? ` ${q.explain.why}` : ''}`, 160),
      preview: `Bạn chọn đáp án nào? Câu ${q.id} trong bộ 600 câu sát hạch lái xe, có đáp án và giải thích.`,
      crumbs: [['Bộ 600 câu', 'cau-hoi/'], [`Chương ${q.chapter}`, `cau-hoi/chuong-${esc(q.chapter)}/`], [`Câu ${q.id}`]],
      body: (up) => `<h1 class="q-text">Câu ${esc(q.id)}. ${esc(q.text)}</h1>
${q.image ? `<img class="q-img" src="${up}hinh/${encodeURIComponent(q.image)}" alt="Hình minh họa cho câu ${esc(q.id)}">` : ''}
<ol class="options">${q.options.map((text, n) => `<li class="option static"><span class="key">${n + 1}.</span><span>${esc(text)}</span></li>`).join('')}</ol>
<details class="answer-reveal"><summary>${ICON.eye}Hiện đáp án${q.explain ? ' và giải thích' : ''}</summary>
<p class="option static right"><span class="key">${esc(q.answer)}.</span><span>${esc(right)}</span><span class="verdict">✓ Đáp án đúng</span></p>
<p><b>Đáp án: ${esc(q.answer)}</b>${critical.length ? ` <span class="tag crit">⚠ Câu điểm liệt${esc(criticalUntil(bankRules))}</span>` : ''}</p>
${explain ?? ''}${signs.length ? `
<p><b>Biển báo trong câu:</b> ${signLinks(up, signs)}.</p>` : ''}
</details>
<div class="row"><a class="btn primary" href="${up}#/m/${BANK}/q/${esc(q.id)}">${ICON.play}Làm thử câu này</a></div>
<section class="panel" aria-labelledby="h-where"><h2 id="h-where">Câu này trong đề thi</h2>
<p>Chương ${esc(q.chapter)}: <a href="${up}cau-hoi/chuong-${esc(q.chapter)}/">${esc(chapter.name)}</a>.</p>
<p>Có trong đề hạng: ${has.map((h) => link(up, h)).join(', ')}.</p>
${critical.length ? `<p>Câu điểm liệt${esc(criticalUntil(bankRules))} với hạng: ${critical.map((h) => link(up, h)).join(', ')}.</p>` : ''}
</section>
<div class="row">${bank[i - 1] ? `<a class="btn" href="${up}cau-hoi/${esc(bank[i - 1].id)}/">${ICON.back}Câu trước</a>` : ''}${bank[i + 1] ? `<a class="btn" href="${up}cau-hoi/${esc(bank[i + 1].id)}/">Câu sau${ICON.chev}</a>` : ''}</div>
<div class="row"><a class="btn" href="${up}#/m/${BANK}/study/${esc(q.chapter)}">${ICON.book}Ôn chương này</a><a class="btn" href="${up}#/m/${BANK}/theory">${ICON.play}Thi thử hạng B</a></div>`,
    }),
  };
}

const intro = (item) => (item.intro ? `<p>${esc(item.intro)}</p>` : '');

function chapterQuestions(up, chapter, qs) {
  if (!chapter.groups) return qList(up, qs);
  return chapter.groups.map((g) => `<section aria-labelledby="g-${esc(g.id)}"><h2 class="section-h" id="g-${esc(g.id)}">${esc(g.name)}</h2>${intro(g)}${qList(up, qs.filter((q) => q.group === g.id))}</section>`).join('');
}

function chapterPage({ bank, signs, site, logo, news }, chapter) {
  const qs = bank.filter((q) => q.chapter === chapter.id);
  const hasSigns = qs.some((q) => signs.some((s) => s.from === q.id));
  return {
    path: `cau-hoi/chuong-${esc(chapter.id)}/`,
    html: page({
      path: `cau-hoi/chuong-${esc(chapter.id)}/`, site, logo, news,
      title: `Chương ${chapter.id}: ${chapter.name} | 600 câu hỏi sát hạch lái xe và đáp án`,
      description: `${qs.length} câu hỏi chương ${chapter.name} trong bộ 600 câu sát hạch lái xe của Cục CSGT, mỗi câu có đáp án đúng.`,
      crumbs: [['Bộ 600 câu', 'cau-hoi/'], [`Chương ${chapter.id}`]],
      body: (up) => `<h1>Chương ${esc(chapter.id)}: ${esc(chapter.name)}</h1>
${intro(chapter)}
<p class="muted">${qs.length} câu. Bấm một câu để xem đáp án và giải thích, hoặc ôn cả chương trên trang học.</p>
<div class="row"><a class="btn primary" href="${up}#/m/${BANK}/study/${esc(chapter.id)}">${ICON.book}Ôn chương này</a>${hasSigns ? `<a class="btn" href="${up}bien-bao/">Xem từng biển báo</a>` : ''}</div>
${chapterQuestions(up, chapter, qs)}`,
    }),
  };
}

function bankPage({ bank, chapters, site, logo, news }) {
  return {
    path: 'cau-hoi/',
    html: page({
      path: 'cau-hoi/', site, logo, news,
      title: 'Bộ 600 câu hỏi sát hạch lái xe và đáp án | Ôn thi bằng lái',
      description: `Bộ ${bank.length} câu hỏi lý thuyết sát hạch lái xe chính thức của Cục CSGT, chia theo ${chapters.length} chương, mỗi câu có đáp án đúng.`,
      crumbs: [['Bộ 600 câu']],
      body: (up) => `<h1>Bộ ${bank.length} câu hỏi sát hạch lái xe và đáp án</h1>
<p>Bộ câu hỏi chính thức của Cục Cảnh sát giao thông, giữ nguyên lời câu hỏi và đáp án. Mỗi hạng bằng rút đề từ cả bộ hay một phần của bộ.</p>
<ul class="q-list">${chapters.map((c) => `<li><a href="${up}cau-hoi/chuong-${esc(c.id)}/">Chương ${esc(c.id)}: ${esc(c.name)}</a> <span class="muted">${bank.filter((q) => q.chapter === c.id).length} câu</span></li>`).join('')}</ul>
<div class="row"><a class="btn primary" href="${up}hang/">${ICON.grid}Chọn hạng bằng để thi thử</a></div>`,
    }),
  };
}

/** Until when a miss on a critical question fails the exam, when a later rule set drops it: ` (đề thi tới 28/02/2027)`. */
function criticalUntil(rules) {
  const last = rules.findLastIndex((r) => r.criticalFails);
  return rules[last + 1] ? ` (đề thi tới ${fmtDate(dayBefore(rules[last + 1].effective))})` : '';
}

function classPage({ site, logo, news }, c) {
  const { cls, module, own } = c;
  const critical = own.filter((q) => q.critical);
  return {
    path: `hang/${esc(cls.id)}/`,
    html: page({
      path: `hang/${esc(cls.id)}/`, site, logo, news,
      title: `Thi thử lý thuyết bằng lái hạng ${cls.name} online | Ôn thi bằng lái`,
      description: cut(`Thi thử lý thuyết bằng lái hạng ${cls.name} theo đúng cấu trúc đề sát hạch, bộ ${own.length} câu hỏi chính thức. ${cls.covers}.`, 160),
      crumbs: [['Các hạng bằng', 'hang/'], [`Hạng ${cls.name}`]],
      body: (up) => `<h1>Thi thử lý thuyết bằng lái hạng ${esc(cls.name)}</h1>
<p>${esc(cls.covers)}. Từ ${esc(cls.age)} tuổi.${cls.old.length ? ` Trước 2025 là hạng ${esc(cls.old.join(', '))}.` : ''}</p>
<div class="row"><a class="btn primary" href="${up}#/m/${esc(module.id)}/theory">${ICON.play}Thi thử hạng ${esc(cls.name)}</a><a class="btn" href="${up}#/m/${esc(module.id)}/learn">${ICON.cap}Học từ đầu</a></div>
<section class="panel" aria-labelledby="h-exam"><h2 id="h-exam">Đề thi lý thuyết</h2>
${module.rules.map((r, i) => `<p><b>${esc(ruleSpan(module.rules, i))}</b> (${esc(r.name)}): ${esc(ruleLine(r))}.</p>`).join('')}
<p class="muted">Bộ ${own.length} câu hỏi, chia theo chương:</p>
<ul class="q-list">${module.chapters.map((c) => `<li>${esc(c.name)} <span class="muted">${own.filter((q) => q.chapter === c.id).length} câu</span></li>`).join('')}</ul>
</section>
${critical.length ? `<section class="panel" aria-labelledby="h-crit"><h2 id="h-crit">${critical.length} câu điểm liệt hạng ${esc(cls.name)}${esc(criticalUntil(module.rules))}</h2>
<ol class="q-list">${critical.map((q) => `<li><a href="${up}cau-hoi/${esc(bankNo(q))}/"><b>Câu ${esc(bankNo(q))}.</b> ${esc(q.text)}</a></li>`).join('')}</ol></section>` : ''}
${classGuides(c).length ? `<section class="panel" aria-labelledby="h-guide"><h2 id="h-guide">Hướng dẫn lấy bằng</h2><ul class="q-list">${classGuides(c).map(([where, text]) => `<li><a href="${up}${where}">${text}</a></li>`).join('')}</ul></section>` : ''}`,
    }),
  };
}

/** The guide pages of a class, as [path, link text]; sa hình is under the first class that shares the test. */
const classGuides = ({ cls, module, simGroup }) => [
  ...(module.journey ? [[`hang/${esc(cls.id)}/lo-trinh/`, 'Lộ trình lấy bằng']] : []),
  ...(module.day ? [[`hang/${esc(cls.id)}/ngay-thi/`, 'Chuẩn bị ngày thi']] : []),
  ...(module.simulator ? [[simPath(simGroup), 'Sa hình']] : []),
];

const dated = (item) => [item.from && `◷ Từ ${esc(fmtDate(item.from))}`, item.until && `◷ Tới ${esc(fmtDate(item.until))}`].filter(Boolean).map((t) => ` <span class="tag">${t}</span>`).join('');

function journeyPage({ site, logo, news }, { cls, module }) {
  const { timeline, steps, checked } = module.journey;
  const path = `hang/${esc(cls.id)}/lo-trinh/`;
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `Lộ trình lấy bằng lái hạng ${cls.name}: từng bước từ học tới thi | Ôn thi bằng lái`,
      description: cut(`${steps.length} bước lấy bằng lái hạng ${cls.name}: ${steps.map((s) => s.title).join(', ')}.`, 160),
      crumbs: [['Các hạng bằng', 'hang/'], [`Hạng ${cls.name}`, `hang/${esc(cls.id)}/`], ['Lộ trình']],
      body: (up) => `<h1>Lộ trình lấy bằng lái hạng ${esc(cls.name)}</h1>
<p>${steps.length} bước, từ lúc chưa đăng ký học tới khi cầm bằng.</p>
${timeline ? `<section class="panel" aria-labelledby="h-timeline"><h2 id="h-timeline">Từ lúc học tới ngày thi</h2><ol class="steps">${timeline.map((t) => `<li><b>${esc(t.label)}</b>${t.span ? ` <span class="tag">${esc(t.span)}</span>` : ''} <span class="muted">${esc(t.text)}</span></li>`).join('')}</ol></section>` : ''}
${steps.map((step, i) => `<section class="panel" aria-labelledby="h-step-${i + 1}"><h2 id="h-step-${i + 1}">${i + 1}. ${esc(step.title)}</h2><p class="muted">${esc(step.summary)}</p>
<dl>${step.items.map((item) => `<dt><b>${esc(item.label)}</b>${dated(item)}</dt><dd>${esc(item.text)}</dd>`).join('')}</dl>
<p class="muted"><b>Căn cứ:</b> ${esc(step.source)}</p></section>`).join('\n')}
<p class="muted">Kiểm chứng ngày ${esc(fmtDate(checked))}. Lệ phí và thủ tục có thể đổi: hỏi lại trường trước khi đóng tiền.</p>
<div class="row"><a class="btn primary" href="${up}#/m/${esc(module.id)}/journey">${ICON.book}Mở lộ trình trong trang học</a></div>`,
    }),
  };
}

function dayPage({ site, logo, news }, { cls, module }) {
  const { note, order, bring, car, calm } = module.day;
  const path = `hang/${esc(cls.id)}/ngay-thi/`;
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `Chuẩn bị ngày thi bằng lái hạng ${cls.name}: mang gì, thi gì trước | Ôn thi bằng lái`,
      description: cut(`Ngày thi bằng lái hạng ${cls.name}: ${order.map(([part]) => part).join(', ')}. Cần mang gì, lên xe làm gì, gặp sự cố thì xử lý sao.`, 160),
      crumbs: [['Các hạng bằng', 'hang/'], [`Hạng ${cls.name}`, `hang/${esc(cls.id)}/`], ['Ngày thi']],
      body: (up) => `<h1>Chuẩn bị ngày thi bằng lái hạng ${esc(cls.name)}</h1>
<section class="panel" aria-labelledby="h-order"><h2 id="h-order">Thứ tự trong ngày</h2><ol class="steps">${order.map(([part, text]) => `<li><b>${esc(part)}</b>: ${esc(text)}</li>`).join('')}</ol><p class="muted">${esc(note)}</p></section>
<section class="panel" aria-labelledby="h-bring"><h2 id="h-bring">Mang theo</h2>${plainList(bring)}</section>
<section class="panel" aria-labelledby="h-car"><h2 id="h-car">Lên xe sa hình</h2>${plainList(car)}</section>
<section class="panel" aria-labelledby="h-calm"><h2 id="h-calm">Giữ bình tĩnh</h2><dl>${calm.map(([when, how]) => `<dt><b>${esc(when)}</b></dt><dd>${esc(how)}</dd>`).join('')}</dl></section>
<div class="row"><a class="btn primary" href="${up}#/m/${esc(module.id)}/day">${ICON.calendar}Đánh dấu khi chuẩn bị</a></div>`,
    }),
  };
}

const classGuidePages = (ctx, c) => [
  ...(c.module.journey ? [journeyPage(ctx, c)] : []),
  ...(c.module.day ? [dayPage(ctx, c)] : []),
];

function aboutPage({ bank, signs, site, logo, news, feedback, using, bankModule }) {
  return {
    path: 'gioi-thieu/',
    html: page({
      path: 'gioi-thieu/', site, logo, news,
      title: 'Giới thiệu | Ôn thi bằng lái',
      description: 'Ôn thi bằng lái là trang ôn thi lý thuyết và sa hình bằng lái xe miễn phí, không cần tài khoản: ai làm, dữ liệu lấy từ đâu, liên hệ thế nào.',
      crumbs: [['Giới thiệu']],
      body: (up) => `<h1>Giới thiệu Ôn thi bằng lái</h1>
<p>Ôn thi bằng lái là trang ôn thi miễn phí cho người sắp thi bằng lái xe ở Việt Nam, từ xe máy tới xe kéo rơ moóc (${using.length} hạng). Không cần tài khoản, không cài gì: mở trang là học, tiến độ nằm trong trình duyệt của bạn.</p>
<section class="panel" aria-labelledby="h-what"><h2 id="h-what">Trang có gì</h2><ul>
<li><a href="${up}cau-hoi/">Bộ ${bank.length} câu hỏi</a> chính thức, mỗi câu có đáp án, hầu hết có phần giải thích vì sao do trang viết.</li>
<li>Đề thi thử theo đúng cấu trúc, thời gian, điểm đạt và câu điểm liệt của <a href="${up}hang/">từng hạng bằng</a>.</li>
${bankModule.simulator ? `<li>Sa hình hạng B: <a href="${up}hang/${BANK}/sa-hinh/">từng bài</a> với các bước, mốc căn, lỗi hay mắc, và phần diễn tập chấm theo bảng lỗi của thông tư.</li>` : ''}
${bankModule.journey ? `<li><a href="${up}hang/${BANK}/lo-trinh/">Lộ trình lấy bằng</a>: các bước từ chọn trường tới nhận bằng.</li>` : ''}
${bankModule.day ? `<li><a href="${up}hang/${BANK}/ngay-thi/">Chuẩn bị ngày thi</a>: thi gì trước, mang gì.</li>` : ''}
<li><a href="${up}bien-bao/">${signs.length} biển báo</a>: hình, ý nghĩa, câu hỏi thi có biển đó.</li>
<li><a href="${up}huong-dan/">Bài hướng dẫn</a>: câu điểm liệt, lỗi sa hình, biển báo dễ nhầm.</li></ul></section>
<section class="panel" aria-labelledby="h-source"><h2 id="h-source">Dữ liệu lấy từ đâu</h2>
<p>Câu hỏi và đáp án giữ nguyên văn bộ chính thức (${esc(bankModule.source)}); trang không sửa một chữ. Luật thi, cấu trúc đề và bảng lỗi sa hình lấy từ thông tư của Bộ Công an, ghi rõ ngày áp dụng. Phần giải thích, mẹo nhớ, giới thiệu chương, lộ trình, thẻ bài sa hình, ý nghĩa biển báo và các bài hướng dẫn do trang tự viết và ghi căn cứ; thấy chỗ sai, xin báo để sửa.</p></section>
<section class="panel" aria-labelledby="h-who"><h2 id="h-who">Ai làm</h2>
<p>Trang do Dat Nguyen làm và duy trì như một dự án cá nhân. Trang không thuộc cơ quan nhà nước hay trường dạy lái nào và không nhận giới thiệu trường.</p></section>
<section class="panel" aria-labelledby="h-contact"><h2 id="h-contact">Liên hệ</h2>
<p>${feedback ? `Góp ý hay báo lỗi qua <a href="${esc(feedbackUrl(feedback))}">mẫu góp ý</a>, hoặc` : 'Liên hệ'} qua <a href="https://github.com/datnguye">GitHub</a>. Cách trang dùng dữ liệu của bạn: <a href="${up}#/privacy">Quyền riêng tư</a>.</p></section>`,
    }),
  };
}

function classesPage({ site, logo, news, classes }, using) {
  const names = using.map(({ cls }) => cls.name).join(', ');
  return {
    path: 'hang/',
    html: page({
      path: 'hang/', site, logo, news,
      title: `Thi thử lý thuyết ${using.length} hạng bằng lái xe | Ôn thi bằng lái`,
      description: cut(`Thi thử lý thuyết sát hạch bằng lái hạng ${names}, theo đúng cấu trúc đề của từng hạng.`, 160),
      crumbs: [['Các hạng bằng']],
      body: (up) => `<h1>Thi thử lý thuyết theo hạng bằng</h1>
${classes.groups.map((g) => {
    const list = using.filter(({ cls }) => cls.group === g.id);
    return list.length ? `<section aria-labelledby="g-${esc(g.id)}"><h2 class="section-h" id="g-${esc(g.id)}">${esc(g.name)}</h2><ul class="q-list">${list.map(({ cls }) => `<li><a href="${up}hang/${esc(cls.id)}/"><b>Hạng ${esc(cls.name)}</b> <span class="muted">${esc(cls.covers)}</span></a></li>`).join('')}</ul></section>` : '';
  }).join('')}`,
    }),
  };
}

/** Every page for Google from the catalog's modules (own questions), classes.json, signs.json, sign-groups.json and guides.json; `logo` is the brand SVG; `news` (config.json) adds Tin tức to the menu; `feedback` (config.json) adds the form to Giới thiệu. A page with `moved` only leads to the page it was merged into. Nothing depends on the build day. */
export function sitePages({ modules, classes, signs, signGroups, guides, site, logo, news, feedback = null }) {
  const bankModule = modules.find((m) => m.id === BANK);
  const bank = bankModule.questions;
  const learned = classes.classes.map((cls) => ({ cls, module: modules.find((m) => m.id === cls.id) })).filter((c) => c.module).map((c) => ({ ...c, own: c.module.questions }));
  const groups = simGroups(learned);
  const using = learned.map((c) => ({ ...c, simGroup: groups.find((g) => g.includes(c)) }));
  const ctx = { bank, chapters: bankModule.chapters, bankRules: bankModule.rules, bankModule, using, signs, signGroups, guides, site, logo, news, feedback, classes };
  return [
    bankPage(ctx),
    ...ctx.chapters.map((c) => chapterPage(ctx, c)),
    ...bank.map((q, i) => questionPage(ctx, q, i)),
    classesPage(ctx, using),
    ...using.map((c) => classPage(ctx, c)),
    ...using.flatMap((c) => classGuidePages(ctx, c)),
    ...groups.flatMap((g) => simPages(ctx, g)),
    ...signPages(ctx),
    ...guidePages(ctx),
    aboutPage(ctx),
  ];
}

/** sitemap.xml: the home page and every page meant for search: not a moved one, not a question of the bank (official text many sites repeat). */
export function sitemap(pages, site) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...pages.filter((p) => !p.moved && !p.noindex).map((p) => p.path)].map((p) => `<url><loc>https://${site}/${p}</loc></url>`).join('\n')}
</urlset>
`;
}

export const robots = (site) => `User-agent: *\nAllow: /\nSitemap: https://${site}/sitemap.xml\n`;
