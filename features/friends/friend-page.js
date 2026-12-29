import { packIds, raceQuery, readDailyRival, readDuel, readRace, versus } from './business/challenge.js';
import { DAILY_QUESTIONS } from '../daily/business/game-daily.js';
import { findMap } from '../game/business/game-maps.js';
import { questionOf } from '../../core/business/exam.js';
import { signOf } from '../../core/business/signs.js';
import { ruleById } from '../../core/business/progress.js';
import { roadOf } from '../game/business/road-test.js';
import { ICON, askFriendButton, esc, fmtDate, fmtNumber, mmss } from '../../core/presentation/format.js';
import { runnerSetup } from '../game/game-page.js';
import { explainHtml, optionsHtml, questionHtml } from '../../core/presentation/views.js';

/** Học chung, chơi chung on the page: Câu bạn gửi, Thi cùng đề, Đua cùng lượt, the Thách bạn dialog and the words sent with each link. */

const classWord = (m) => m.short.replace(/^Hạng/, 'hạng');

/** The address of a link in this page: the page's own location and the route. */
export const pageLink = (route) => `${location.origin}${location.pathname}#/${route}`;

/** The bank `npm run site` writes a page for Google for each question of (`site/pages.js` BANK). */
const SITE_BANK = 'b';

/** Chép link câu: the question's page for Google (the answer behind Hiện đáp án, a preview without it) when its bank has one, else Câu bạn gửi in the app. */
export const askLink = (m, id) => ((m.bank ?? m.id) === SITE_BANK ? `${location.origin}${location.pathname}cau-hoi/${id}/` : pageLink(`m/${m.id}/q/${id}`));

/** Câu bạn gửi `#/m/<id>/q/<question>`: the answer hidden until the friend picks one (then right or wrong) or presses Hiện đáp án; then the explanation and the way on. */
export function askView(ctx, m, arg) {
  const q = /^\d+$/.test(arg ?? '') ? questionOf(m, Number(arg)) : null;
  if (!q) return `<div class="empty">✕ Không tìm thấy câu này trong bộ câu ${esc(m.short)}. Link có thể bị cắt khi chép. <a href="#/m/${m.id}">Về ${esc(m.short)}</a></div>`;
  const rule = ctx.progress.selectedRule(m);
  const asked = ctx.ui.asked?.id === q.id ? ctx.ui.asked : null;
  const chosen = asked?.chosen ?? null;
  const right = chosen === q.answer;
  const verdict = chosen ? (right ? '✓ Đúng' : `✕ Sai, đáp án đúng là ${q.answer}`) : `Đáp án đúng là ${q.answer}`;
  const options = asked
    ? `${optionsHtml(q, chosen, 'review')}<div class="reh-verdict ${chosen && !right ? 'bad' : ''}"><p><b>${verdict}</b></p>${explainHtml(q)}</div>`
    : `<fieldset class="options"><legend class="sr-only">Chọn đáp án câu ${q.id}</legend>${q.options.map((text, i) => `<button class="option drill" data-asked="${q.id}" data-n="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(text)}</span></button>`).join('')}</fieldset>
      <div class="row ask-reveal-row"><button id="ask-reveal" data-reveal-asked="${q.id}">${ICON.eye}Hiện đáp án</button></div>`;
  const next = asked ? `<section class="panel ask-next" aria-labelledby="h-ask-next"><h2 id="h-ask-next" tabindex="-1">Ôn tiếp ${esc(m.short)}</h2>
      <p>${rule.draw ? `Đề thi thử rút đúng cấu trúc đề thật: ${rule.questions} câu, ${rule.minutes} phút. ` : ''}Miễn phí, không cần tài khoản, tiến độ chỉ ở trong trình duyệt của bạn.</p>
      <div class="row">${rule.draw ? `<button class="primary" id="start-exam">${ICON.play}Thi thử một đề</button>` : ''}<a class="btn" href="#/m/${m.id}/game">${ICON.motorbike}Chạy Bằng Lái</a><a class="btn" href="#/m/${m.id}/learn">${ICON.book}Học từ đầu</a></div></section>` : '';
  return `<h1 id="h-ask" tabindex="-1">Bạn chọn đáp án nào?</h1>
    <p class="muted">Một người bạn gửi bạn câu ${q.id} trong bộ câu lý thuyết ${esc(m.short)}. Chọn trước, rồi xem đáp án.</p>
    <section class="panel" aria-labelledby="qt-${q.id}"><div class="row q-tags"><span class="tag">Câu ${q.id}</span>${asked && q.critical && rule.criticalFails ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}${askFriendButton(q.id)}</div>
      ${questionHtml(ctx, m, q, '')}${options}</section>${next}`;
}

/** Thi cùng đề `#/m/<id>/duel?…`: who challenged, their score, and Nhận lời thách; a broken link says so. */
export function duelView(ctx, m, duel) {
  if (!duel) return `<div class="empty">✕ Link thách thi này không đọc được: có thể bị cắt khi chép, hoặc đề không còn khớp bộ câu. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const rule = ruleById(m, duel.rule);
  const { score, seconds, nick } = duel.rival;
  const total = duel.ids.length;
  return `<h1 id="h-duel" tabindex="-1">${nick ? `${esc(nick)} thách bạn thi cùng đề` : 'Bạn được thách thi cùng đề'}</h1>
    <section class="panel duel-card" aria-labelledby="h-duel">
      <div class="duel-facts"><div class="fact"><b>${score}/${total}</b><span>câu đúng của ${esc(who(nick))}</span></div><div class="fact"><b>${mmss(seconds)}</b><span>thời gian làm</span></div></div>
      <p>Đề ${total} câu, ${rule.minutes} phút, đạt từ ${rule.passMark} câu đúng, theo ${esc(rule.name)}. Bạn làm đúng các câu đó, cùng thứ tự; nộp xong thì so điểm.</p>
      ${ctx.progress.running(m) ? '<p class="notice">Bạn đang có đề chưa nộp; nhận lời thách thì bỏ đề đó.</p>' : ''}
      <div class="row"><button class="primary" id="challenge-start">${ICON.play}Nhận lời thách</button></div>
    </section>`;
}

/** What the Thách bạn dialog says the link carries, from the link itself. */
function about(m, kind, query) {
  if (kind === 'duel') {
    const duel = readDuel(m, query);
    return `Bạn bè mở link là thi đúng đề này, cùng thứ tự câu, rồi so điểm với bạn: ${duel.rival.score}/${duel.ids.length} câu đúng, làm trong ${mmss(duel.rival.seconds)}.`;
  }
  if (kind === 'race') {
    const race = readRace(m, query);
    return `Bạn bè mở link là chạy đúng lượt này: cùng câu biển báo, cùng đường. Điểm của bạn: ${fmtNumber(race.rival.score)} điểm, Điểm thi ${race.rival.exam}/${roadOf(ruleById(m, race.rule)).start}.`;
  }
  const day = readDailyRival(query);
  return `Bạn bè mở link thấy điểm hôm nay của bạn (${fmtNumber(day.score)} điểm, đúng ${day.right}/${DAILY_QUESTIONS}) trên trang thử thách của họ.`;
}

const CARRIES = { duel: 'đề', race: 'lượt chạy', daily: 'điểm hôm nay' };

/** The Thách bạn dialog: what the link carries, the name to show (optional, kept in this browser), Gửi link. */
export function challengeDialog(m, kind, query, nick) {
  return `<h2 id="dlg-title">Thách bạn</h2><p>${esc(about(m, kind, query))}</p>
    <form id="challenge-form" class="stack-form" data-kind="${kind}" data-query="${esc(query)}"><label for="nick">Tên hiện cho bạn bè <span class="muted">(không bắt buộc)</span></label>
      <input id="nick" type="text" maxlength="20" autocomplete="nickname" value="${esc(nick)}" aria-describedby="nick-note">
      <p class="muted small" id="nick-note">Link chỉ mang ${CARRIES[kind]} và tên này. Tên chỉ lưu trong trình duyệt này.</p>
      <div class="row" style="justify-content:flex-end"><button type="button" id="dlg-cancel">${ICON.close}Đóng</button><button type="submit" class="primary" id="challenge-send">${ICON.share}Gửi link</button></div></form>`;
}

/** The words sent with a link (`navigator.share` text). */
export function shareText(m, kind, query, nick) {
  if (kind === 'duel') {
    const duel = readDuel(m, query);
    return `${nick || 'Mình'} được ${duel.rival.score}/${duel.ids.length} câu đề thi thử lý thuyết ${classWord(m)}. Bạn thi cùng đề này xem ai hơn?`;
  }
  if (kind === 'race') return `${nick || 'Mình'} chạy Chạy Bằng Lái ${classWord(m)} được ${fmtNumber(readRace(m, query).rival.score)} điểm. Đua cùng lượt này không?`;
  return `Thử thách hằng ngày ${classWord(m)} hôm nay ${nick || 'mình'} được ${fmtNumber(readDailyRival(query).score)} điểm. Tới lượt bạn!`;
}

/** Đua cùng lượt with a broken link: say so, and the way to Chạy Bằng Lái. */
export const raceMissing = (m) => `<div class="empty">✕ Link đua này không đọc được: có thể bị cắt khi chép, hoặc câu không còn trong bộ. <a href="#/m/${m.id}/game">Chạy Bằng Lái</a></div>`;

/** A finished race: no Kỷ lục, So điểm against the challenger, and Thách bạn with this run. */
function recordRace(race, rule, map, run) {
  const { score, exam, nick } = race.rival;
  const outcome = versus([run.score, run.drive.score], [score, exam]);
  const line = leadLine(outcome, nick, (gap) => `${fmtNumber(gap)} điểm`, { me: () => 'Bằng điểm, bạn hơn Điểm thi.', them: () => `Bằng điểm, ${who(nick)} hơn Điểm thi.`, tie: 'Hòa.' });
  const challenge = run.answered ? { kind: 'race', query: raceQuery({ map: map.id, rule: rule.id, ids: run.order.map((q) => q.id), seed: run.seed, score: run.score, exam: run.drive.score }, '') } : null;
  return { best: null, isNew: false, notes: [`${Who(nick)}: ${fmtNumber(score)} điểm, Điểm thi ${exam}/${roadOf(rule).start}.`, line], challenge };
}

/** The runner of a race (`readRace()`): the challenger's signs in order, seed and rule set on their map, always timed, a start screen that says who challenged. */
export function raceSetup(ctx, m, race) {
  const map = findMap(m, race.map);
  const rule = ruleById(m, race.rule);
  const { score, exam, nick } = race.rival;
  const start = (switches) => `<h1 id="game-h" tabindex="-1">${nick ? `${esc(nick)} thách bạn đua cùng lượt` : 'Bạn được thách đua cùng lượt'}</h1>
    <p class="race-rival">${esc(Who(nick))}: <b>${fmtNumber(score)} điểm</b>, Điểm thi ${exam}/${roadOf(rule).start}.</p>
    <p class="muted">Cùng ${race.ids.length} câu biển báo, cùng đường ${esc(map.name)}. Chạy xong thì so điểm.</p>
    ${switches}
    <div class="row"><button class="primary" id="game-start">${ICON.play}Nhận lời thách</button></div>`;
  return {
    ...runnerSetup(ctx, m, map), key: `${m.id}:race:${race.map}:${race.rule}:${race.seed}:${packIds(race.ids)}`, title: 'Đua cùng lượt', order: race.ids.map((id) => signOf(m, id)), seed: race.seed, rule, readSwitch: false,
    start, record: (c, module, run) => recordRace(race, rule, map, run), again: 'Chạy lại lượt này',
  };
}

/** The friend's day on the Thử thách hằng ngày page (`readDailyRival()`): their score today, another day's, or a broken link; nothing without a link. */
export function dailyRivalHtml(rival, today) {
  if (rival === undefined) return '';
  if (!rival) return '<p class="notice daily-rival">✕ Link thách này không đọc được, nhưng thử thách hôm nay vẫn chạy được.</p>';
  const name = esc(rival.nick || 'Bạn của bạn');
  if (rival.date !== today) return `<p class="notice daily-rival">${ICON.flag}${name} gửi điểm thử thách ngày ${fmtDate(rival.date)}: ${fmtNumber(rival.score)} điểm. Hôm nay là ${DAILY_QUESTIONS} câu khác.</p>`;
  return `<p class="notice daily-rival">${ICON.flag}${name} được <b>${fmtNumber(rival.score)} điểm</b>, đúng ${rival.right}/${DAILY_QUESTIONS} hôm nay. Chạy để so điểm.</p>`;
}

/** So điểm after a daily run while today's friend link is open. */
export function dailyCompare(rival, run) {
  const outcome = versus([run.score], [rival.score]);
  const line = leadLine(outcome, rival.nick, (gap) => `${fmtNumber(gap)} điểm`, { tie: 'Hòa.' });
  return [`${Who(rival.nick)}: ${fmtNumber(rival.score)} điểm, đúng ${rival.right}/${DAILY_QUESTIONS}.`, line];
}

/** Who challenged: the name they typed, else người thách (Người thách to start a sentence). */
export const who = (nick) => nick || 'người thách';
export const Who = (nick) => nick || 'Người thách';

/** The So điểm sentence for a `versus()` outcome: `unit(gap)` words the first key's gap, `second` the lines when the second key decides and on a tie. */
export function leadLine(outcome, nick, unit, second) {
  if (outcome.lead === 'tie') return second.tie;
  if (outcome.key === 0) return outcome.lead === 'me' ? `✓ Bạn hơn ${who(nick)} ${unit(outcome.gap)}.` : `✕ ${Who(nick)} hơn bạn ${unit(outcome.gap)}.`;
  return outcome.lead === 'me' ? `✓ ${second.me(outcome.gap)}` : `✕ ${second.them(outcome.gap)}`;
}
