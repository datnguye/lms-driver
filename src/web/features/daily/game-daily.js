import { cleanDaily, DAILY_QUESTIONS, dailyCheers, dailyQuestions, dailyStatus, scoreDaily } from './business/game-daily.js';
import { JOURNEY, findMap } from '../game/business/game-maps.js';
import { seeded } from '../../core/business/random.js';
import { dailyQuery } from '../friends/business/challenge.js';
import { ICON, challengeButton, esc, fmtDate, fmtNumber } from '../../core/presentation/format.js';
import { dailyCompare, dailyRivalHtml } from '../friends/friend-page.js';
import { runnerSetup } from '../game/game-page.js';

const flame = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1.5 3.5 6 6 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2.5 1 4 2.5 4.5C11 9 10.5 5.5 12 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

function streakLine({ streak, longest }) {
  if (!streak) return `<p class="daily-streak">${flame}<span>Chưa có chuỗi ngày nào. Chạy hôm nay để nhóm lửa.</span></p>`;
  return `<p class="daily-streak lit">${flame}<span><b>Chuỗi ${streak} ngày</b> liên tiếp${longest > streak ? ` (dài nhất từng có: ${longest} ngày)` : ''}</span></p>`;
}

/** Thử thách hằng ngày `#/m/<id>/daily`: today's 20 questions (the same for everyone on this class), whether today's scored run is done, the streak, the sound and reading switches, and the buttons. */
function dailyView(ctx, m, switches, today, rival) {
  const status = dailyStatus(ctx.progress.game(m).daily, today);
  const done = status.played;
  const body = done
    ? `<p class="daily-score"><b>${fmtNumber(done.score)}</b> điểm · đúng ${done.right}/${DAILY_QUESTIONS}</p>
      ${streakLine(status)}
      <p class="muted">Hôm nay đã tính điểm rồi. Chạy lại thì cứ chạy, dê không chấm nữa; mai quay lại để giữ lửa.</p>
      ${switches}
      <div class="row">${done.answered ? `<button class="primary" id="daily-share">${ICON.share}Chia sẻ ảnh</button>${challengeButton('daily', dailyQuery(done, ''))}` : ''}<button ${done.answered ? '' : 'class="primary" '}id="daily-replay">${ICON.refresh}Chạy lại (không tính điểm)</button></div>`
    : `${streakLine(status)}
      ${switches}
      <div class="row game-go-row"><button class="primary" id="daily-start">${ICON.play}Chạy thử thách hôm nay</button></div>
      <p class="muted small">Lượt chạy đầu tiên trong ngày được tính điểm và giữ chuỗi, kể từ câu trả lời đầu tiên. Thử thách luôn chạy đủ ${DAILY_QUESTIONS} câu và lái tới hết đường: lỗi và câu sai (cả câu điểm liệt) vẫn trừ Điểm thi nhưng không bao giờ hết lượt sớm. Đã trả lời câu đầu là ngày được tính, kể cả khi rời trang giữa chừng.</p>`;
  return `<h1 id="game-h" tabindex="-1">Thử thách hằng ngày · ${esc(m.short)}</h1>
    <p class="muted">${fmtDate(today)} · ${DAILY_QUESTIONS} câu, ai ôn ${esc(m.short.replace(/^Hạng/, 'hạng'))} hôm nay cũng chạy đúng ${DAILY_QUESTIONS} câu này. Không ai được chép bài.</p>
    ${dailyRivalHtml(rival, today)}
    <section class="panel daily-card" aria-labelledby="h-daily"><h2 id="h-daily">${done ? 'Kết quả hôm nay' : 'Hôm nay chưa chạy'}</h2>${body}</section>`;
}

let scoredDate = null;

/** A daily run starts: the first of `date` is the scored one until a scored day is saved; a replay scores nothing. */
function beginDaily(ctx, m, date) {
  scoredDate = dailyStatus(ctx.progress.game(m).daily, date).played ? null : date;
}

/** An answer of the scored run saves the day at once, so leaving or reloading after it cannot buy a second first run. */
function answerDaily(ctx, m, run) {
  if (scoredDate) ctx.progress.game(m, { daily: scoreDaily(ctx.progress.game(m).daily, scoredDate, run) });
}

/** A daily run ended: the scored run puts its score on the day; with no answer the day stays unplayed; a replay only says the day's score. */
function recordDay(ctx, m, run, compare) {
  const saved = ctx.progress.game(m).daily;
  const date = scoredDate;
  scoredDate = null;
  if (!date) return { best: null, isNew: false, share: false, notes: [`Lượt chạy lại, không tính điểm (điểm hôm nay: ${fmtNumber(cleanDaily(saved)?.score ?? 0)})`, ...compare] };
  if (!run.answered) return { best: null, isNew: false, share: false, notes: ['Chưa trả lời câu nào: hôm nay chưa tính điểm.', ...compare] };
  const daily = scoreDaily(saved, date, run);
  ctx.progress.game(m, { daily });
  return { best: null, isNew: false, share: true, notes: [`✓ Đã tính điểm hôm nay · Chuỗi ${daily.streak} ngày`, ...compare], challenge: { kind: 'daily', query: dailyQuery(daily, '') } };
}

/** The runner set up for today (`rival`: the friend's day from a Thách bạn link, `readDailyRival()`): the day's 20 questions in their order on Phố cổ and the same drive for everyone (seeded), all of them (`practice`: nothing ends it early), always timed (the score is shared), this page as the start screen, no Kỷ lục, Xong 20 câu at the end (confetti from 16 right), back to the challenge. */
export function dailySetup(ctx, m, rival) {
  const today = ctx.progress.today();
  const compare = (run) => (rival?.date === today ? dailyCompare(rival, run) : []);
  return {
    ...runnerSetup(ctx, m, findMap(m, JOURNEY)), key: `${m.id}:daily`, title: 'Thử thách hằng ngày', order: dailyQuestions(m, ctx.progress.selectedRule(m), today), readSwitch: false, practice: true, target: null, doneHeading: `Xong ${DAILY_QUESTIONS} câu`, cheers: dailyCheers, random: seeded(`${m.id}:${today}:road`), started: () => beginDaily(ctx, m, today), answered: answerDaily,
    start: (switches) => dailyView(ctx, m, switches, today, rival), record: (c, module, run) => recordDay(c, module, run, compare(run)), back: { href: `#/m/${m.id}/daily`, label: 'Về thử thách', here: true }, again: dailyStatus(ctx.progress.game(m).daily, today).played ? 'Chạy lại (không tính điểm)' : 'Chạy lại',
  };
}
