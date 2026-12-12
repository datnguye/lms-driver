/** The pages for Google: static HTML built from lms-data at site build, one per question of the 600 bank, chapter and licence class, so search finds what the app holds behind its # routes. */
import { feedbackUrl } from '../web/core/business/ask.js';
import { isMotorbike } from '../web/core/business/catalog.js';
import { CREDIT, ICON, betaTag, esc, fmtDate } from '../web/core/presentation/format.js';
import { lesson } from '../web/features/sim/business/rehearsal.js';
import { faultTable } from '../web/features/sim/sim-page.js';

/** The module that holds the 600 bank and its pictures. */
export const BANK = 'b';

const PREVIEW = 'assets/brand/og.png';

/** The icon, home-screen and manifest links every page shares, relative to the site root `up`. */
const appLinks = (up) => `<link rel="icon" href="${up}assets/brand/goat-licence.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}assets/brand/apple-touch-icon.png">
<link rel="manifest" href="${up}manifest.webmanifest">
<meta name="theme-color" content="#141110">`;

/** The tags the home page gets at build: canonical, Open Graph with the preview picture. */
export const homeMeta = (site, description) => `<link rel="canonical" href="https://${site}/">
<meta property="og:type" content="website">
<meta property="og:title" content="Ôn thi bằng lái">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="https://${site}/">
<meta property="og:image" content="https://${site}/${PREVIEW}">`;

/** sw.js as published: its cache version, the app files to keep on install (relative, with the root `./`) and the data origin. */
export const fillServiceWorker = (text, { version, files, data }) => text.replace("'__VERSION__'", JSON.stringify(version)).replace('/* FILES */[]', JSON.stringify(['./', ...files])).replace("'__DATA__'", JSON.stringify(new URL(data).origin));

const cut = (text, n) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);
const bankNo = (q) => q.source600 ?? q.id;

/** One page: `path` is the folder (`cau-hoi/12/`), links inside are relative so the site runs from any base. */
function page({ path, site, logo, news, title, description, preview = description, crumbs, body, image }) {
  const up = '../'.repeat(path.split('/').filter(Boolean).length);
  const url = `https://${site}/${path}`;
  const here = crumbs.at(-1);
  const trail = [...crumbs.slice(0, -1).map(([text, href]) => `<a href="${up}${href}">${esc(text)}</a>`), `<span aria-current="page">${esc(here[0])}</span>`].join(' › ');
  return `<!doctype html>
<html lang="vi" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(preview)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image ? `https://${site}/hinh/${encodeURIComponent(image)}` : `https://${site}/${PREVIEW}`}">
${appLinks(up)}
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body>
<a class="skip" href="#main">Bỏ qua, tới nội dung</a>
<header class="top">
  <a class="brand" href="${up}">${logo}Ôn thi bằng lái</a>
  <nav class="menu" aria-label="Menu"><a href="${up}#/">${ICON.grid}Danh mục</a>${news ? `<a href="${up}#/news">${ICON.news}Tin tức</a>` : ''}</nav>
  <nav class="crumbs" aria-label="Vị trí">${trail}</nav>
</header>
<main id="main" class="google-page">
${body(up)}
</main>
<footer class="site-foot google-foot">${CREDIT} · <a href="${up}gioi-thieu/">Giới thiệu</a> · <a href="${up}#/privacy">Quyền riêng tư</a></footer>
</body>
</html>
`;
}

const ruleLine = (rule) => `${rule.questions} câu, ${rule.minutes} phút, đạt từ ${rule.passMark}/${rule.questions}${rule.criticalFails ? ', sai câu điểm liệt là trượt' : ', không có câu điểm liệt'}${rule.provisional ? ' (cấu trúc đề tạm tính)' : ''}`;

function questionPage(ctx, q, i) {
  const { bank, chapters, using, site, logo, news, bankRules } = ctx;
  const chapter = chapters.find((c) => c.id === q.chapter);
  const right = q.options[q.answer - 1];
  const has = using.filter(({ own }) => own.some((x) => bankNo(x) === q.id));
  const critical = has.filter(({ own }) => own.some((x) => bankNo(x) === q.id && x.critical));
  const link = (up, { cls }) => `<a href="${up}hang/${esc(cls.id)}/">${esc(cls.name)}</a>`;
  const explain = q.explain && `<section class="panel guide" aria-labelledby="h-why"><h2 id="h-why">Giải thích</h2><p><b>Vì sao:</b> ${esc(q.explain.why)}</p>${q.explain.tip ? `<p><b>Mẹo nhớ:</b> ${esc(q.explain.tip)}</p>` : ''}${q.explain.source ? `<p class="muted"><b>Căn cứ:</b> ${esc(q.explain.source)}</p>` : ''}</section>`;
  return {
    path: `cau-hoi/${esc(q.id)}/`,
    html: page({
      path: `cau-hoi/${esc(q.id)}/`, site, logo, news, image: q.image,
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
${explain ?? ''}
</details>
<div class="row"><a class="btn primary" href="${up}#/m/${BANK}/q/${esc(q.id)}">${ICON.play}Làm thử câu này</a></div>
<section class="panel" aria-labelledby="h-where"><h2 id="h-where">Câu này trong đề thi</h2>
<p>Chương ${esc(q.chapter)}: <a href="${up}cau-hoi/chuong-${esc(q.chapter)}/">${esc(chapter.name)}</a>.</p>
<p>Có trong đề hạng: ${has.map((h) => link(up, h)).join(', ')}.</p>
${critical.length ? `<p>Câu điểm liệt${esc(criticalUntil(bankRules))} với hạng: ${critical.map((h) => link(up, h)).join(', ')}.</p>` : ''}
</section>
<div class="row">${bank[i - 1] ? `<a class="btn" href="${up}cau-hoi/${esc(bank[i - 1].id)}/">${ICON.back}Câu trước</a>` : ''}${bank[i + 1] ? `<a class="btn" href="${up}cau-hoi/${esc(bank[i + 1].id)}/">Câu sau${ICON.chev}</a>` : ''}</div>
<div class="row"><a class="btn primary" href="${up}#/m/${BANK}/study/${esc(q.chapter)}">${ICON.book}Ôn chương này</a><a class="btn" href="${up}#/m/${BANK}/theory">${ICON.play}Thi thử hạng B</a></div>`,
    }),
  };
}

const qList = (up, qs) => `<ol class="q-list">${qs.map((q) => `<li><a href="${up}cau-hoi/${esc(q.id)}/"><b>Câu ${esc(q.id)}.</b> ${esc(q.text)}</a>${q.critical ? ' <span class="tag crit">Điểm liệt</span>' : ''}</li>`).join('')}</ol>`;
const intro = (item) => (item.intro ? `<p>${esc(item.intro)}</p>` : '');

function chapterQuestions(up, chapter, qs) {
  if (!chapter.groups) return qList(up, qs);
  return chapter.groups.map((g) => `<section aria-labelledby="g-${esc(g.id)}"><h2 class="section-h" id="g-${esc(g.id)}">${esc(g.name)}</h2>${intro(g)}${qList(up, qs.filter((q) => q.group === g.id))}</section>`).join('');
}

function chapterPage({ bank, site, logo, news }, chapter) {
  const qs = bank.filter((q) => q.chapter === chapter.id);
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
<div class="row"><a class="btn primary" href="${up}#/m/${BANK}/study/${esc(chapter.id)}">${ICON.book}Ôn chương này</a></div>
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

const dayBefore = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);

/** When a rule set applies, from its own day to the day before the next one, so the page stays true without a rebuild. */
const ruleSpan = (rules, i) => `Từ ${fmtDate(rules[i].effective)}${rules[i + 1] ? ` tới ${fmtDate(dayBefore(rules[i + 1].effective))}` : ''}`;

/** Until when a miss on a critical question fails the exam, when a later rule set drops it: ` (đề thi tới 28/02/2027)`. */
function criticalUntil(rules) {
  const last = rules.findLastIndex((r) => r.criticalFails);
  return rules[last + 1] ? ` (đề thi tới ${fmtDate(dayBefore(rules[last + 1].effective))})` : '';
}

function classPage({ site, logo, news }, { cls, module, own }) {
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
${guides(module).length ? `<section class="panel" aria-labelledby="h-guide"><h2 id="h-guide">Hướng dẫn lấy bằng</h2><ul class="q-list">${guides(module).map(([slug, text]) => `<li><a href="${up}hang/${esc(cls.id)}/${slug}/">${text}</a></li>`).join('')}</ul></section>` : ''}`,
    }),
  };
}

/** The guide pages a module has, as [folder, link text]. */
const guides = (module) => [
  ...(module.journey ? [['lo-trinh', 'Lộ trình lấy bằng']] : []),
  ...(module.day ? [['ngay-thi', 'Chuẩn bị ngày thi']] : []),
  ...(module.simulator ? [['sa-hinh', 'Sa hình']] : []),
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

const plainList = (items) => `<ul class="q-list">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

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

/** One block per rule set under a dated heading of `level`, rendering inner headings one level down; one undated block at `level` when every rule set renders the same. `render(rule, inner)` returns null where the rule set has nothing. */
function perRule(rules, render, level) {
  const shown = rules.map((rule, i) => ({ rule, i, block: render(rule, level + 1) })).filter(({ block }) => block !== null);
  if (shown.every(({ block }) => block === shown[0].block)) return render(shown[0].rule, level);
  return shown.map(({ rule, i, block }) => `<section class="panel" aria-labelledby="r-${i}"><h${level} id="r-${i}">${esc(ruleSpan(rules, i))} (${esc(rule.name)})</h${level}>${block}</section>`).join('');
}

/** An exercise's goal when every rule set that has it words it the same, else null (the exercise page shows each). */
function sameGoal(module, no) {
  const goals = module.simulator.rules.filter((r) => r.exercises.some((e) => e.no === no)).map((r) => lesson(module.course, r, no, 'manual').goal);
  return goals.every((g) => g === goals[0]) ? goals[0] : null;
}

const simPath = (cls) => `hang/${esc(cls.id)}/sa-hinh/`;

function simPage({ site, logo, news }, { cls, module }) {
  const { rules } = module.simulator;
  const exercises = rules.at(-1).exercises;
  const path = simPath(cls);
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `Thi sa hình hạng ${cls.name}: ${exercises.length} bài, cách đi và lỗi bị trừ điểm | Ôn thi bằng lái`,
      description: cut(`Thi sa hình bằng lái hạng ${cls.name}: ${exercises.map((e) => e.name).join(', ')}.`, 160),
      crumbs: [['Các hạng bằng', 'hang/'], [`Hạng ${cls.name}`, `hang/${esc(cls.id)}/`], ['Sa hình']],
      body: (up) => `<h1>Thi sa hình hạng ${esc(cls.name)}: ${exercises.length} bài ${betaTag(module)}</h1>
${rules.map((r, i) => `<p><b>${esc(ruleSpan(rules, i))}</b> (${esc(r.name)}): ${esc(r.minutes)} phút, bắt đầu ${esc(r.start)} điểm, đạt từ ${esc(r.passMark)}.</p>`).join('')}
<ol class="q-list">${exercises.map((e) => `<li><a href="${up}${path}bai-${esc(e.no)}/"><b>Bài ${esc(e.no)} · ${esc(e.name)}</b></a>${sameGoal(module, e.no) ? ` <span class="muted">${esc(sameGoal(module, e.no))}</span>` : ''}</li>`).join('')}</ol>
<section class="panel" aria-labelledby="h-general"><h2 id="h-general">Lỗi chung (mọi nơi trên sân)</h2>${perRule(rules, (r) => faultTable([...r.general, ...r.extra]), 3)}</section>
<div class="row"><a class="btn primary" href="${up}#/m/${esc(module.id)}/sim">${ICON.play}Học sa hình</a></div>`,
    }),
  };
}

const steps = (h, title, card) => `<h${h}>${title}</h${h}><ol class="steps">${card.steps.map((s) => `<li>${esc(s.text)}</li>`).join('')}</ol>`;

function exerciseBlock(module, rule, no, h) {
  if (!rule.exercises.some((e) => e.no === no)) return null;
  const moto = isMotorbike(module);
  const manual = lesson(module.course, rule, no, 'manual');
  const auto = lesson(module.course, rule, no, 'automatic');
  const autoNote = rule.automatic?.[no];
  const autoSteps = moto || JSON.stringify(auto.steps) === JSON.stringify(manual.steps) ? '' : steps(h, 'Các bước (số tự động)', auto);
  const faults = rule.exercises.find((e) => e.no === no).faults;
  return `<p>${esc(manual.goal)}</p>
${steps(h, moto ? 'Các bước' : 'Các bước (số sàn)', manual)}${autoNote ? `<p class="muted"><b>Xe số tự động:</b> ${esc(autoNote)}</p>` : autoSteps}
<h${h}>${moto ? 'Cách đi tham khảo' : 'Mốc căn tham khảo'}</h${h}>${plainList(manual.look)}<p class="muted">${moto ? 'Theo cách các trường hay dạy, trên sân mẫu.' : 'Mốc theo cách các trường hay dạy, trên sân mẫu. Mỗi xe, mỗi sân lệch một chút: hỏi thầy mốc của đúng xe bạn thi.'}</p>
<h${h}>Hay sai và cách tránh</h${h}><dl>${manual.traps.map(([trap, fix]) => `<dt><b>${esc(trap)}</b></dt><dd>${esc(fix)}</dd>`).join('')}</dl>
${faults.length ? `<h${h}>Lỗi bị trừ ở bài ${esc(no)}</h${h}>${faultTable(faults)}` : ''}`;
}

function exercisePage({ site, logo, news }, { cls, module }, exercise, all) {
  const { rules } = module.simulator;
  const { no, name } = exercise;
  const path = `${simPath(cls)}bai-${esc(no)}/`;
  const before = all.find((e) => e.no === no - 1);
  const after = all.find((e) => e.no === no + 1);
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `Bài ${no} · ${name}: cách đi sa hình hạng ${cls.name} | Ôn thi bằng lái`,
      description: cut(`Bài ${no} ${name} sa hình hạng ${cls.name}: ${sameGoal(module, no) ?? 'các bước, mốc căn, lỗi hay mắc và điểm bị trừ.'}`, 160),
      crumbs: [['Các hạng bằng', 'hang/'], [`Hạng ${cls.name}`, `hang/${esc(cls.id)}/`], ['Sa hình', simPath(cls)], [`Bài ${no}`]],
      body: (up) => `<h1>Bài ${esc(no)} · ${esc(name)} <span class="muted">(sa hình hạng ${esc(cls.name)})</span> ${betaTag(module)}</h1>
${perRule(rules, (r, h) => exerciseBlock(module, r, no, h), 2)}
<div class="row">${before ? `<a class="btn" href="${up}${simPath(cls)}bai-${esc(before.no)}/">${ICON.back}Bài ${esc(before.no)}</a>` : ''}${after ? `<a class="btn" href="${up}${simPath(cls)}bai-${esc(after.no)}/">Bài ${esc(after.no)}${ICON.chev}</a>` : ''}</div>
<div class="row"><a class="btn primary" href="${up}#/m/${esc(module.id)}/sim/${esc(no)}">${ICON.play}Học bài này</a></div>`,
    }),
  };
}

function guidePages(ctx, c) {
  const { module } = c;
  const exercises = module.simulator ? module.simulator.rules.at(-1).exercises : [];
  return [
    ...(module.journey ? [journeyPage(ctx, c)] : []),
    ...(module.day ? [dayPage(ctx, c)] : []),
    ...(module.simulator ? [simPage(ctx, c), ...exercises.map((e) => exercisePage(ctx, c, e, exercises))] : []),
  ];
}

function aboutPage({ bank, site, logo, news, feedback, using, bankModule }) {
  const guide = Object.fromEntries(guides(bankModule).map(([slug]) => [slug, true]));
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
${guide['sa-hinh'] ? `<li>Sa hình hạng B: <a href="${up}hang/${BANK}/sa-hinh/">từng bài</a> với các bước, mốc căn, lỗi hay mắc, và phần diễn tập chấm theo bảng lỗi của thông tư.</li>` : ''}
${guide['lo-trinh'] ? `<li><a href="${up}hang/${BANK}/lo-trinh/">Lộ trình lấy bằng</a>: các bước từ chọn trường tới nhận bằng.</li>` : ''}
${guide['ngay-thi'] ? `<li><a href="${up}hang/${BANK}/ngay-thi/">Chuẩn bị ngày thi</a>: thi gì trước, mang gì.</li>` : ''}</ul></section>
<section class="panel" aria-labelledby="h-source"><h2 id="h-source">Dữ liệu lấy từ đâu</h2>
<p>Câu hỏi và đáp án giữ nguyên văn bộ chính thức (${esc(bankModule.source)}); trang không sửa một chữ. Luật thi, cấu trúc đề và bảng lỗi sa hình lấy từ thông tư của Bộ Công an, ghi rõ ngày áp dụng. Phần giải thích, mẹo nhớ, giới thiệu chương, lộ trình và thẻ bài sa hình do trang tự viết và ghi căn cứ; thấy chỗ sai, xin báo để sửa.</p></section>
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

/** Every page for Google from the catalog's modules (own questions) and classes.json; `logo` is the brand SVG; `news` (config.json) adds Tin tức to the menu; `feedback` (config.json) adds the form to Giới thiệu. Nothing depends on the build day. */
export function sitePages({ modules, classes, site, logo, news, feedback = null }) {
  const bankModule = modules.find((m) => m.id === BANK);
  const bank = bankModule.questions;
  const using = classes.classes.map((cls) => ({ cls, module: modules.find((m) => m.id === cls.id) })).filter((c) => c.module).map((c) => ({ ...c, own: c.module.questions }));
  const ctx = { bank, chapters: bankModule.chapters, bankRules: bankModule.rules, bankModule, using, site, logo, news, feedback, classes };
  return [
    bankPage(ctx),
    ...ctx.chapters.map((c) => chapterPage(ctx, c)),
    ...bank.map((q, i) => questionPage(ctx, q, i)),
    classesPage(ctx, using),
    ...using.map((c) => classPage(ctx, c)),
    ...using.flatMap((c) => guidePages(ctx, c)),
    aboutPage(ctx),
  ];
}

/** sitemap.xml: the home page and every page path. */
export function sitemap(paths, site) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...paths].map((p) => `<url><loc>https://${site}/${p}</loc></url>`).join('\n')}
</urlset>
`;
}

export const robots = (site) => `User-agent: *\nAllow: /\nSitemap: https://${site}/sitemap.xml\n`;
