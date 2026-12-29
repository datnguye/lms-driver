import { askGoogleUrl, feedbackUrl } from '../business/ask.js';
import { showConsent } from '../business/consent.js';
import { failReason, upcomingRuleSets } from '../business/exam.js';
import { CREDIT, ICON, esc, fmtDate } from './format.js';

export const critCount = (rule) => rule.draw?.find((d) => d.from === 'critical')?.count ?? 0;
export const attemptHref = (m, exam) => `#/m/${m.id}/h/${exam.startedAt}`;
export const HAPPY_GOAT = `<svg class="mascot-goat" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="confetti"><path d="M6 12 9 15M58 12 55 15M5 42 9 41M59 42 55 41M14 55 17 52M50 55 47 52"/></g><path d="M28 17C28 11 24.6 7 18 6M36 17C36 11 39.4 7 46 6"/><path d="M21.6 21C16 20 10.6 23 8.6 29 14 30.4 19 29 22.4 26M42.4 21C48 20 53.4 23 55.4 29 50 30.4 45 29 41.6 26" fill="var(--panel)"/><path d="M32 16C24 16 20.6 19 20.8 24 21.2 32 24.6 39 27.6 43H36.4C39.4 39 42.8 32 43.2 24 43.4 19 40 16 32 16Z" fill="var(--panel)"/><path d="M28 43.4 32 53 36 43.4Z" fill="currentColor"/><path d="M25 26Q27 23 29 26M35 26Q37 23 39 26"/><path d="M27 33Q32 40 37 33Z" fill="currentColor"/></svg>`;
export const SAD_GOAT = `<svg class="mascot-goat" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M28 17C28 11 24.6 7 18 6M36 17C36 11 39.4 7 46 6"/><path d="M21.6 21C16 20 10.6 23 8.6 29 14 30.4 19 29 22.4 26M42.4 21C48 20 53.4 23 55.4 29 50 30.4 45 29 41.6 26" fill="var(--panel)"/><path d="M32 16C24 16 20.6 19 20.8 24 21.2 32 24.6 39 27.6 43H36.4C39.4 39 42.8 32 43.2 24 43.4 19 40 16 32 16Z" fill="var(--panel)"/><path d="M28 43.4 32 53 36 43.4Z" fill="currentColor"/><circle cx="27" cy="26" r="1.6" fill="currentColor" stroke="none"/><circle cx="37" cy="26" r="1.6" fill="currentColor" stroke="none"/><path d="M24.5 22.5 29 21M39.5 22.5 35 21"/><path d="M28.5 38Q32 34.5 35.5 38"/><path class="tear" d="M26.5 30Q24.8 32.6 26.5 34Q28.2 32.6 26.5 30Z" fill="currentColor" stroke-width="1"/></svg>`;
const CHEERS = [
  'Dê vỗ móng tán thưởng! Đường phố vừa an toàn hơn một chút.',
  'Đạt rồi! Giờ chỉ còn mỗi việc khó nhất: tìm chỗ đậu xe.',
  'Ngon lành! Biển báo nào thấy bạn cũng phải nể ba phần.',
  'Be-e-e-e! Đây là tiếng dê ăn mừng, không phải tiếng còi xe đâu.',
  'Xuất sắc! Câu điểm liệt thấy bạn là tự động né đường.',
  'Đạt! Giữ phong độ này tới ngày thi thật nhé, dê tin bạn.',
];
const COMFORTS = [
  'Không sao, dê cũng từng húc nhầm cột đèn. Thi lại nào!',
  'Rớt thi thử còn hơn rớt thi thật. Coi như được tập dượt miễn phí.',
  'Biển báo hôm nay hơi khó tính. Ôn thêm chút là thuần phục ngay.',
  'Dê ôm bạn một cái. Giờ quay lại ôn tập thôi.',
  'Đường còn dài, xăng còn đầy. Thi đề mới nào!',
];
const CRITICAL_COMFORTS = [
  'Câu điểm liệt là ổ gà to nhất trên đường. Lần sau mình né nhé!',
  'Ui, dính ổ gà điểm liệt rồi. Ôn mục Câu điểm liệt là hết xóc.',
  'Câu điểm liệt khó tính lắm, sai một câu là dỗi cả bài. Ôn lại nó trước nha.',
];
const pickFor = (list, seed) => list[Math.abs(Number(seed) || 0) % list.length];

/** The fixed colours of every share picture: the dark theme's. */
export const CARD = { bg: '#0f1620', panel: '#17212e', inset: '#202d3d', line: '#66788c', text: '#e8eef5', muted: '#a5b4c4', accent: '#8ab8f0', band: '#1f63b5', ok: '#86cf9b', bad: '#ff9d92' };

/** The result-page goat as a standalone SVG with fixed colours, for drawing on the share picture. */
export const goatSvg = (passed) => (passed ? HAPPY_GOAT : SAD_GOAT).replace('<svg class="mascot-goat"', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"').replaceAll('currentColor', CARD.accent).replaceAll('var(--panel)', CARD.panel);

/** The goat's line for an attempt: the same one every time that attempt is opened. */
export const goatLine = (result, startedAt) => pickFor(result.passed ? CHEERS : failReason(result) === 'critical' ? CRITICAL_COMFORTS : COMFORTS, startedAt);

export const FAIL_TEXT = { critical: () => 'Sai câu điểm liệt', score: (h) => `Dưới ${h.passMark} câu đúng` };

export const here = (text) => `<span aria-current="page">${text}</span>`;
export const TOP_CRUMB = '<a href="#/">Danh mục</a> › ';
/** Danh mục › {module} › {each `[href, name]` link} › {page}: every item but the page being read is a link. */
export const trail = (m, leaf, ...links) => `${TOP_CRUMB}<a href="#/m/${m.id}">${esc(m.short)}</a> › ${links.map(([href, name]) => `<a href="${href}">${name}</a> › `).join('')}${here(leaf)}`;
/** A page under Lý thuyết; none names Lý thuyết itself. */
export const theoryTrail = (m, leaf) => (leaf ? trail(m, leaf, [`#/m/${m.id}/theory`, 'Lý thuyết']) : trail(m, 'Lý thuyết'));

/** Menu: Danh mục (the catalogue and every module) and Tin tức; none when the site has no news server. */
function menu(ctx, top) {
  if (!ctx.catalog.news) return '';
  const item = (href, icon, label, here, page) => `<a href="${href}" class="${here ? 'here' : ''}" ${here ? `aria-current="${page ? 'page' : 'true'}"` : ''}>${icon}${label}</a>`;
  return `<nav class="menu" aria-label="Menu">${item('#/', ICON.grid, 'Danh mục', ['', 'm'].includes(top), top === '')}${item('#/news', ICON.news, 'Tin tức', top === 'news', true)}</nav>`;
}

/** The page head; the crumbs come from the feature that owns the route, `Danh mục` when the module is unknown. */
export function header(ctx, m, parts, feature) {
  return `<header class="top">
    <a class="brand" href="#/">${ctx.template('logo')}Ôn thi bằng lái</a>
    ${menu(ctx, parts[0])}
    <nav class="crumbs" aria-label="Vị trí">${!m && parts[0] === 'm' ? here('Danh mục') : feature.crumbs(ctx, m, parts)}</nav>
    <div class="top-tools"><a class="btn icon-btn" id="me-link" href="#/me" aria-label="Cá nhân" title="Cá nhân" ${parts[0] === 'me' ? 'aria-current="page"' : ''}>${ICON.user}</a><button id="theme" class="icon-btn" aria-label="Đổi giao diện sáng/tối" title="Đổi giao diện sáng/tối">${ctx.ui.theme === 'dark' ? ICON.sun : ICON.moon}</button></div>
  </header>`;
}

const upcomingAdvice = (rule, chosen) => (!rule.draw ? '; chưa công bố cấu trúc đề' : rule === chosen ? '. Bạn đang học theo luật này' : '. Thi từ ngày đó thì chọn <b>Luật mới</b> để học ngay từ bây giờ');

/** The coming rule sets; `short` (Lý thuyết) gives one line without the law's name or the advice, since **Luyện theo** sits right below. */
export function upcomingNotice(ctx, m, short = false) {
  const chosen = ctx.progress.selectedRule(m);
  return upcomingRuleSets(m.rules, ctx.progress.today()).map((r) => `<p class="notice" role="note">◷ Từ <b>${fmtDate(r.effective)}</b> đề thi đổi: ${r.questions} câu trong ${r.minutes} phút, đạt từ ${r.passMark}${r.criticalFails ? '' : ', bỏ câu điểm liệt'}${short ? '' : ` (${esc(r.name)})${upcomingAdvice(r, chosen)}`}.</p>`).join('');
}

/** **Luyện theo**: the rule sets the learner may practise, when there is a choice. */
export function rulePick(ctx, m) {
  const { progress } = ctx;
  const rule = progress.selectedRule(m);
  const choices = progress.choices(m);
  const label = (r) => (r.effective > progress.today() ? `Luật mới (thi từ ${fmtDate(r.effective)})` : `Luật hiện tại (thi trước ${fmtDate(m.rules[m.rules.indexOf(r) + 1].effective)})`);
  return choices.length > 1 ? `<label class="row rule-pick">Luyện theo <select id="rule-pick">${choices.map((r) => `<option value="${esc(r.id)}" ${r === rule ? 'selected' : ''}>${label(r)}</option>`).join('')}</select></label>` : '';
}

/** The rule set being practised, in numbers, with **Luyện theo**. */
export function ruleLine(ctx, m) {
  const rule = ctx.progress.selectedRule(m);
  return `<div class="row rule-line"><p class="muted">${esc(rule.name)} · ${rule.questions} câu · ${rule.minutes} phút · đạt từ ${rule.passMark}/${rule.questions}</p>${rulePick(ctx, m)}</div>`;
}

const INSTALL_STEPS = {
  ios: ['Mở trang này bằng <b>Safari</b>.', 'Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).', 'Chọn <b>Thêm vào MH chính</b>, rồi bấm <b>Thêm</b>.'],
  android: ['Mở trang này bằng <b>Chrome</b>.', 'Bấm <b>⋮</b> ở góc trên bên phải.', 'Chọn <b>Cài đặt ứng dụng</b> (có máy ghi <b>Thêm vào màn hình chính</b>).'],
  desktop: ['Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b>.', 'Bấm biểu tượng cài đặt ở cuối thanh địa chỉ.', 'Chọn <b>Cài đặt</b>.'],
};

/** Cài lên điện thoại: Cài ngay when the browser offers it, else the steps for this device; nothing once it runs as an app. */
export function installGuide({ ui }, wide = false) {
  if (ui.installed) return '';
  const title = `<span class="path-ico" aria-hidden="true">${ICON.phone}</span><span><b>Cài lên điện thoại</b><span class="muted">Dùng như app, ôn cả khi mất sóng</span></span>`;
  if (ui.install) return `<div class="panel guide-card install-now${wide ? ' wide' : ''}">${title}<button class="primary" id="install-app">${ICON.download}Cài ngay</button></div>`;
  const note = `Mở trang một lần khi có mạng, lần sau mất sóng vẫn ôn được.${ui.platform === 'ios' ? ' App trên màn hình chính có tiến độ riêng, không chung với Safari.' : ''}${ui.platform === 'desktop' ? ' Muốn cài lên điện thoại thì mở trang này trên điện thoại.' : ''}`;
  return `<details class="panel guide-card install-card${wide ? ' wide' : ''}"><summary>${title}${ICON.down}</summary>
    <div class="guide"><ol class="install-steps">${INSTALL_STEPS[ui.platform].map((step) => `<li>${step}</li>`).join('')}</ol><p class="muted">${note}</p></div></details>`;
}

/** Why the right answer is right: shown only once the learner has answered or asked to see it. */
export function explainHtml({ explain }) {
  if (!explain) return '';
  const tip = explain.tip ? `<p><b>Mẹo nhớ:</b> ${esc(explain.tip)}</p>` : '';
  return `<div class="explain"><p><b>Vì sao:</b> ${esc(explain.why)}</p>${tip}${explain.source ? `<p class="muted small">Căn cứ: ${esc(explain.source)}</p>` : ''}</div>`;
}

export function optionsHtml(q, chosen, mode) {
  const tag = mode === 'exam' ? 'label' : 'div';
  return `<fieldset class="options">${mode === 'exam' ? '<legend class="sr-only">Chọn đáp án</legend>' : ''}${q.options.map((text, i) => {
    const n = i + 1;
    const right = mode === 'review' && n === q.answer;
    const wrong = mode === 'review' && n === chosen && n !== q.answer;
    const cls = ['option', chosen === n ? 'chosen' : '', right ? 'right' : '', wrong ? 'wrong' : '', mode === 'exam' ? '' : 'static'].join(' ');
    const verdict = right ? '<span class="verdict">✓ Đáp án đúng</span>' : wrong ? '<span class="verdict">✕ Bạn chọn</span>' : '';
    const input = mode === 'exam' ? `<input type="radio" name="q-${q.id}" value="${n}" ${chosen === n ? 'checked' : ''} data-answer="${n}">` : '';
    return `<${tag} class="${cls}">${input}<span class="key">${n}.</span><span>${esc(text)}</span>${verdict}</${tag}>`;
  }).join('')}</fieldset>`;
}

export function questionHtml(ctx, m, q, label) {
  const url = q.image && ctx.imageUrl(ctx.catalog.base, m.bank ?? m.id, q.image);
  return `${label ? `<div class="q-num">${label}</div>` : ''}<p class="q-text" id="qt-${q.id}" tabindex="-1">${esc(q.text)}</p>${url ? `<button class="q-img-btn" data-zoom aria-label="Phóng to hình câu ${q.id}"><img class="q-img" crossorigin="anonymous" srcset="${url} 2x" src="${url}" alt="Hình minh họa cho câu ${q.id}"><span class="zoom-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/></svg></span></button>` : ''}`;
}

export function askGoogleLink(ctx, m, { question, chosen }) {
  const image = question.image && new URL(ctx.imageUrl(ctx.catalog.base, m.bank ?? m.id, question.image), document.baseURI).href;
  return `<a class="btn" id="ask-google" href="${esc(askGoogleUrl(question, chosen, image))}" target="_blank" rel="noopener noreferrer" aria-label="Hỏi Google vì sao sai (mở tab mới)">${ICON.spark}Hỏi Google</a>`;
}

export const dialogButtons = (cancel, confirm) => `<div class="row" style="justify-content:flex-end">${cancel}${confirm}</div>`;

const CONSENT_WHY = { both: 'để đếm lượt truy cập và hiện quảng cáo giúp trang miễn phí', ads: 'để hiện quảng cáo giúp trang miễn phí', analytics: 'để đếm lượt truy cập, giúp mình biết trang nào có ích' };

const consentBox = (id, label, note, on, disabled = false) => `<li><label class="consent-item"><input type="checkbox" id="${id}"${on ? ' checked' : ''}${disabled ? ' disabled' : ''}><span><b>${label}</b><span class="muted">${note}</span></span></label></li>`;

/** Hộp hỏi ý: the first layer (Chấp nhận, Từ chối, Quản lý cài đặt) or, when managing, one box per item ticked as saved (all ticked at first). */
export function consentDialog({ ads, analytics }, saved, manage) {
  const was = saved ?? { analytics: true, ads: 'personalized' };
  const why = CONSENT_WHY[ads && analytics ? 'both' : ads ? 'ads' : 'analytics'];
  const body = manage
    ? `<ul class="consent-list">${analytics ? consentBox('consent-analytics', 'Thống kê lượt truy cập (Google Analytics)', 'Đếm số người mở trang và trang nào được mở; không có đáp án, điểm hay tên.', was.analytics) : ''}${ads ? consentBox('consent-ads', 'Quảng cáo của Google', 'Ô quảng cáo ở cuối các trang có bài đọc, giúp trang miễn phí.', was.ads !== 'none') + consentBox('consent-personal', 'Quảng cáo phù hợp với tôi', 'Dựa trên các trang bạn từng xem; bỏ tích thì quảng cáo không cá nhân hóa.', was.ads === 'personalized', was.ads === 'none') : ''}</ul>
    <div class="consent-actions"><button id="consent-save">Lưu lựa chọn</button><button data-consent="reject">Từ chối</button></div>`
    : '<div class="consent-actions"><button data-consent="accept">Chấp nhận</button><button data-consent="reject">Từ chối</button><button id="consent-manage">Quản lý cài đặt</button></div>';
  return `<p id="consent-title"><b>Trang dùng cookie của Google ${why}.</b> Bạn đồng ý không?</p>
    ${body}<p class="muted consent-privacy"><a href="#/privacy">Quyền riêng tư</a></p>`;
}

export function siteFooter(ctx, kind) {
  const feedback = feedbackLink(ctx, 'feedback', 'Góp ý');
  return `${CREDIT} · <a href="bien-bao/">Biển báo</a> · <a href="huong-dan/">Hướng dẫn</a> · <a href="#/privacy">Quyền riêng tư</a>${showConsent(kind, ctx.catalog, null) ? ' · <button class="linkish" data-consent-settings="foot">Cài đặt quyền riêng tư</button>' : ''}${feedback && ` · ${feedback}`}`;
}

export function feedbackLink(ctx, id, label, moduleId, questionId) {
  const url = feedbackUrl(ctx.catalog.feedback, moduleId, questionId);
  return url ? `<a id="${id}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (mở tab mới)</span></a>` : '';
}

export function zoomDialog(src, alt) {
  return `<h2 id="dlg-title" class="sr-only">${esc(alt)}</h2><img class="zoom-img" crossorigin="anonymous" src="${esc(src)}" alt="${esc(alt)}">
    ${dialogButtons('', `<button class="primary" id="dlg-close">${ICON.close}Đóng</button>`)}`;
}
