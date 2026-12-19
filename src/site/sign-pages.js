/** The road sign pages for Google (Bộ câu biển báo as pages: one per sign, one per group) and the Hướng dẫn articles that compare signs, questions and exercises. */
import { ICON, esc, fmtDate } from '../web/core/presentation/format.js';
import { cut, page, plainList, qList } from './page.js';

const signPath = (sign) => `bien-bao/${esc(sign.id)}/`;
const guidePath = (guide) => `huong-dan/${esc(guide.id)}/`;
const signImage = (sign) => `hinh/bien-bao/${encodeURIComponent(sign.image)}`;
const signTitle = (sign) => `${sign.code} ${sign.name}`;

/** `W.215(b,c)` written out: `W.215b, W.215c`. */
const spelledOut = (source) => source.replace(/([A-Z]+\.\d+)\(([a-z](?:,\s*[a-z])*)\)/g, (_, number, letters) => letters.split(/,\s*/).map((letter) => `${number}${letter}`).join(', '));

/** Whether an explanation's source names the sign number itself, not a longer one around it (P.127 in P.127a or DP.127). */
const cites = (source, code) => spelledOut(source).split(code).some((rest, i, parts) => i > 0 && !/[\p{L}\d]$/u.test(parts[i - 1]) && !/^[\p{L}\d]/u.test(rest));

const isAbout = (q, sign) => q.id === sign.from || sign.code.split(' và ').every((code) => cites(q.explain?.source ?? '', code));

/** The signs question `q` is about: the ones cut from its picture and the ones its explanation cites. */
export const signsOf = (signs, q) => signs.filter((sign) => isAbout(q, sign));

export const signLinks = (up, signs) => signs.map((sign) => `<a href="${up}${signPath(sign)}">${esc(signTitle(sign))}</a>`).join(', ');

const signList = (up, signs) => `<ul class="sign-list">${signs.map((sign) => `<li><img src="${up}${signImage(sign)}" alt="" loading="lazy"><div><a href="${up}${signPath(sign)}"><b>${esc(signTitle(sign))}</b></a><p class="muted">${esc(sign.look)}</p></div></li>`).join('')}</ul>`;

function signIndexPage({ signs, signGroups, guides, site, logo, news }) {
  return {
    path: 'bien-bao/',
    html: page({
      path: 'bien-bao/', site, logo, news,
      title: `${signs.length} biển báo giao thông: hình, ý nghĩa, chỗ dễ nhầm | Ôn thi bằng lái`,
      description: `${signs.length} biển báo giao thông đường bộ hay gặp trong đề thi bằng lái, chia ${signGroups.length} nhóm, mỗi biển có hình, ý nghĩa và câu hỏi thi liên quan.`,
      crumbs: [['Biển báo']],
      body: (up) => `<h1>${signs.length} biển báo giao thông trong đề thi bằng lái</h1>
<p>Các biển báo có trong hình của bộ 600 câu hỏi, chia ${signGroups.length} nhóm. Mỗi biển có một trang: hình vẽ, ý nghĩa, vài câu nói đúng và nói sai về biển, các câu hỏi thi có biển đó. Ý nghĩa do trang tự viết, đối chiếu quy chuẩn báo hiệu đường bộ ghi ngay dưới phần ý nghĩa.</p>
${signGroups.map((g) => `<section class="panel" aria-labelledby="g-${esc(g.id)}"><h2 id="g-${esc(g.id)}"><a href="${up}bien-bao/${esc(g.id)}/">${esc(g.name)}</a></h2><p>${esc(g.intro)}</p><p class="muted">${signs.filter((s) => s.group === g.id).length} biển</p></section>`).join('\n')}
${guideLinks(up, guides.filter((guide) => guide.sections.some((s) => s.signs)))}`,
    }),
  };
}

function signGroupPage({ signs, site, logo, news }, group) {
  const own = signs.filter((s) => s.group === group.id);
  const path = `bien-bao/${esc(group.id)}/`;
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `${group.name}: ${own.length} biển, hình và ý nghĩa | Ôn thi bằng lái`,
      description: cut(`${group.name}: ${own.map((s) => s.name).join(', ')}.`, 160),
      crumbs: [['Biển báo', 'bien-bao/'], [group.name]],
      body: (up) => `<h1>${esc(group.name)}</h1>
<p>${esc(group.intro)}</p>
<p class="muted">${own.length} biển. Bấm một biển để xem ý nghĩa và câu hỏi thi có biển đó.</p>
${signList(up, own)}`,
    }),
  };
}

/** The other signs an article puts beside `sign`, with the part of the article that tells them apart. */
function comparisons({ guides, signs }, sign) {
  return guides.flatMap((guide) => guide.sections.filter((s) => s.signs?.includes(sign.id)).map((section) => ({ guide, section, others: signs.filter((s) => section.signs.includes(s.id) && s !== sign) })));
}

function signPage(ctx, sign) {
  const { bank, signs, signGroups, site, logo, news } = ctx;
  const group = signGroups.find((g) => g.id === sign.group);
  const own = signs.filter((s) => s.group === sign.group);
  const at = own.indexOf(sign);
  const questions = bank.filter((q) => isAbout(q, sign));
  const { chapter } = bank.find((q) => q.id === sign.from);
  const near = comparisons(ctx, sign);
  const path = signPath(sign);
  return {
    path,
    html: page({
      path, site, logo, news, image: signImage(sign),
      title: `Biển ${signTitle(sign)}: ý nghĩa và câu hỏi thi | Ôn thi bằng lái`,
      description: cut(`Biển ${signTitle(sign)}. ${sign.why}`, 160),
      crumbs: [['Biển báo', 'bien-bao/'], [group.name, `bien-bao/${esc(group.id)}/`], [`Biển ${sign.code}`]],
      body: (up) => `<h1>Biển ${esc(sign.code)}: ${esc(sign.name)}</h1>
<img class="q-img" src="${up}${signImage(sign)}" alt="Hình biển ${esc(signTitle(sign))}">
<p><b>Hình vẽ:</b> ${esc(sign.look)}.</p>
<section class="panel guide" aria-labelledby="h-mean"><h2 id="h-mean">Ý nghĩa</h2><p>${esc(sign.why)}</p><p class="muted"><b>Căn cứ:</b> ${esc(sign.source)}</p></section>
<section class="panel" aria-labelledby="h-say"><h2 id="h-say">Nói vậy đúng hay sai?</h2><ul class="q-list">${sign.statements.map((s) => `<li><b>${s.right ? '✓ Đúng' : '✕ Sai'}:</b> ${esc(s.text)}</li>`).join('')}</ul></section>
${near.map(({ guide, section, others }, i) => `<section class="panel" aria-labelledby="h-near-${i}"><h2 id="h-near-${i}">Dễ nhầm: ${esc(section.heading)}</h2>${signList(up, others)}<p><a href="${up}${guidePath(guide)}#${esc(section.id)}">Cách phân biệt</a></p></section>`).join('\n')}
<section class="panel" aria-labelledby="h-ask"><h2 id="h-ask">Câu hỏi thi có biển này</h2>${qList(up, questions)}</section>
<div class="row">${own[at - 1] ? `<a class="btn" href="${up}${signPath(own[at - 1])}">${ICON.back}Biển trước</a>` : ''}${own[at + 1] ? `<a class="btn" href="${up}${signPath(own[at + 1])}">Biển sau${ICON.chev}</a>` : ''}</div>
<div class="row"><a class="btn primary" href="${up}#/m/${esc(ctx.bankModule.id)}/study/${esc(chapter)}">${ICON.book}Ôn chương này</a><a class="btn" href="${up}#/m/${esc(ctx.bankModule.id)}/game">${ICON.play}Luyện biển báo trong trò chơi</a></div>`,
    }),
  };
}

const guideList = (up, guides) => `<ul class="q-list">${guides.map((guide) => `<li><a href="${up}${guidePath(guide)}"><b>${esc(guide.title)}</b></a> <span class="muted">${esc(guide.summary)}</span></li>`).join('')}</ul>`;

/** A panel with the articles to read next. */
const guideLinks = (up, guides) => (guides.length ? `<section class="panel" aria-labelledby="h-read"><h2 id="h-read">Đọc thêm</h2>${guideList(up, guides)}</section>` : '');

function guideIndexPage({ guides, site, logo, news }) {
  return {
    path: 'huong-dan/',
    html: page({
      path: 'huong-dan/', site, logo, news,
      title: 'Hướng dẫn ôn thi bằng lái: câu điểm liệt, sa hình, biển báo | Ôn thi bằng lái',
      description: cut(`Bài hướng dẫn ôn thi bằng lái do trang tự viết: ${guides.map((g) => g.title).join('; ')}.`, 160),
      crumbs: [['Hướng dẫn']],
      body: (up) => `<h1>Hướng dẫn ôn thi bằng lái</h1>
<p>Các bài do trang tự viết từ bộ câu hỏi, bảng lỗi và quy chuẩn chính thức. Mỗi bài ghi căn cứ và ngày kiểm chứng.</p>
${guideList(up, guides)}`,
    }),
  };
}

function missing(section, id) {
  throw new Error(`guides.json: section ${section.id} names ${id}, which does not exist`);
}

const exerciseLinks = (up, module, section) => `<ul class="q-list">${section.exercises.map((no) => `<li><a href="${up}hang/${esc(module.id)}/sa-hinh/bai-${esc(no)}/"><b>Bài ${esc(no)} · ${esc((module.simulator.rules.at(-1).exercises.find((e) => e.no === no) ?? missing(section, no)).name)}</b></a></li>`).join('')}</ul>`;

/** An article's section: its text, then the list, signs, questions (tagged critical only when some are not) and class B exercises it names by number, in that order. */
function guideSection(up, { bank, bankModule, signs }, section) {
  const pick = (all, ids) => ids.map((id) => all.find((item) => item.id === id) ?? missing(section, id));
  const asked = pick(bank, section.questions ?? []);
  const questions = asked.every((q) => q.critical) ? asked.map((q) => ({ ...q, critical: false })) : asked;
  return `<section class="panel" aria-labelledby="${esc(section.id)}"><h2 id="${esc(section.id)}">${esc(section.heading)}</h2>${section.text.map((t) => `<p>${esc(t)}</p>`).join('')}${section.items ? plainList(section.items) : ''}${section.signs ? signList(up, pick(signs, section.signs)) : ''}${questions.length ? qList(up, questions) : ''}${section.exercises ? exerciseLinks(up, bankModule, section) : ''}</section>`;
}

function guidePage(ctx, guide) {
  const { site, logo, news, guides } = ctx;
  const path = guidePath(guide);
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `${guide.title} | Ôn thi bằng lái`,
      description: cut(guide.summary, 160),
      crumbs: [['Hướng dẫn', 'huong-dan/'], [guide.title]],
      body: (up) => `<h1>${esc(guide.title)}</h1>
<p>${esc(guide.summary)}</p>
${guide.sections.map((section) => guideSection(up, ctx, section)).join('\n')}
<div class="row"><a class="btn primary" href="${up}#/m/${esc(ctx.bankModule.id)}/${esc(guide.practice.route)}">${ICON.play}${esc(guide.practice.text)}</a></div>
<p class="muted"><b>Căn cứ:</b> ${esc(guide.sources.join('; '))}. Kiểm chứng ngày ${esc(fmtDate(guide.checked))}.</p>
${guideLinks(up, guides.filter((g) => g !== guide))}`,
    }),
  };
}

/** Every road sign page: the list of groups, each group, each sign. */
export const signPages = (ctx) => [signIndexPage(ctx), ...ctx.signGroups.map((g) => signGroupPage(ctx, g)), ...ctx.signs.map((s) => signPage(ctx, s))];

/** Every Hướng dẫn page: the list, then each article. */
export const guidePages = (ctx) => [guideIndexPage(ctx), ...ctx.guides.map((g) => guidePage(ctx, g))];
