import { resultReason, score, timeTaken } from '../../core/business/exam.js';
import { ruleById } from '../../core/business/progress.js';
import { duelQuery, readRival, versus } from '../friends/business/challenge.js';
import { ICON, askFriendButton, challengeButton, esc, mmss } from '../../core/presentation/format.js';
import { HAPPY_GOAT, SAD_GOAT, askGoogleLink, attemptHref, explainHtml, feedbackLink, goatLine, optionsHtml, questionHtml } from '../../core/presentation/views.js';
import { MORE_BELOW, navGrid } from '../exam/view.js';
import { Who, leadLine, who } from '../friends/friend-page.js';

export function resultView(ctx, m, key) {
  const exam = ctx.progress.attempt(m, key);
  if (!exam) return `<div class="empty">Chưa có kết quả. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const rule = ruleById(m, exam.rule);
  const result = score(rule, m.questions, exam);
  const wrong = result.rows.filter((row) => !row.right);
  const reason = resultReason(rule, exam, result);
  const compare = duelCompare(exam, rule, result);
  const review = `<a class="btn${result.passed ? ' primary' : ''}" href="${attemptHref(m, exam)}/review" data-review="0" data-only-wrong="${wrong.length > 0}">${ICON.eye}Xem lại bài</a>`;
  const retry = ctx.progress.selectedRule(m).draw ? `<button id="start-exam">${ICON.play}Thi đề mới</button>` : '';
  return `<div class="stack">
    <section class="verdict-box ${result.passed ? 'pass' : 'fail'}" aria-labelledby="h-verdict">
      <h1 id="h-verdict" class="big" tabindex="-1">${result.passed ? '✓ ĐẠT' : '✕ KHÔNG ĐẠT'}</h1>
      <p class="score">${result.correct}/${exam.ids.length} câu đúng</p>
      <p class="muted">Làm trong <b>${mmss(timeTaken(rule, exam.startedAt, exam.at))}</b></p>
      <p>${esc(reason)}</p>
      <div class="mascot ${result.passed ? 'happy' : 'sad'}">${result.passed ? HAPPY_GOAT : SAD_GOAT}<p class="bubble">${esc(goatLine(result, exam.startedAt))}</p></div>
      <div class="row verdict-actions">${result.passed ? '' : weakLink(m, 'btn primary')}${result.passed ? review + retry : retry + review}<a class="btn" href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a><button class="quiet" id="share-result">${ICON.camera}Chia sẻ ảnh kết quả</button>${compare ? '' : challengeButton('duel', duelQuery({ rule: rule.id, ids: exam.ids, score: result.correct, seconds: timeTaken(rule, exam.startedAt, exam.at) }, ''))}</div>
      ${result.passed && ctx.catalog.donate ? donateAsk(ctx.catalog.donate, ctx.ui.touch) : ''}
    </section>${compare}
    <section class="panel" aria-labelledby="h-wrong"><h2 id="h-wrong">Câu sai (${wrong.length})</h2>
      ${wrong.length ? `<div class="table-wrap"><table class="wrong-table"><thead><tr><th class="num">Câu</th><th>Nội dung</th><th class="num">Bạn chọn</th><th class="num">Đáp án</th></tr></thead><tbody>${wrong.map((row) => {
        const n = exam.ids.indexOf(row.question.id);
        return `<tr><td class="num"><a class="wrong-link" href="${attemptHref(m, exam)}/review" data-review="${n}" data-only-wrong="true" aria-label="Xem lại câu ${n + 1}">${n + 1}</a></td><td>${row.critical ? '<span class="tag crit">⚠ Điểm liệt</span> ' : ''}${esc(row.question.text)}</td><td class="num" data-label="Bạn chọn">${esc(row.chosen ?? '—')}</td><td class="num" data-label="Đáp án">${row.question.answer}</td></tr>`;
      }).join('')}</tbody></table></div>`
      : '<p class="muted">Không sai câu nào.</p>'}
      ${wrong.length && result.passed ? `<div class="row" style="margin-top:12px">${weakLink(m, 'btn')}</div>` : ''}
    </section></div>`;
}

/** So điểm at the result of a Thi cùng đề attempt: both scores side by side, who is ahead, and Thách bạn back; none for any other attempt. */
function duelCompare(exam, rule, result) {
  const rival = readRival(exam.rival, rule, exam.ids.length);
  if (!rival) return '';
  const total = exam.ids.length;
  const mine = timeTaken(rule, exam.startedAt, exam.at);
  const outcome = versus([result.correct, -mine], [rival.score, -rival.seconds]);
  const line = leadLine(outcome, rival.nick, (gap) => `${gap} câu`, { me: (gap) => `Bằng điểm, bạn nhanh hơn ${mmss(gap)}.`, them: (gap) => `Bằng điểm, ${who(rival.nick)} nhanh hơn ${mmss(gap)}.`, tie: 'Hòa: cùng điểm, cùng thời gian.' });
  const query = duelQuery({ rule: rule.id, ids: exam.ids, score: result.correct, seconds: mine }, '');
  return `<section class="panel duel-compare" aria-labelledby="h-compare"><h2 id="h-compare">So điểm với ${esc(who(rival.nick))}</h2>
    <div class="duel-facts"><div class="fact"><b>${result.correct}/${total}</b><span>Bạn · ${mmss(mine)}</span></div><div class="fact"><b>${rival.score}/${total}</b><span>${esc(Who(rival.nick))} · ${mmss(rival.seconds)}</span></div></div>
    <p class="duel-line"><b>${esc(line)}</b></p>
    <div class="row">${challengeButton('duel', query)}</div></section>`;
}

function weakLink(m, kind) {
  return `<a class="${kind}" href="#/m/${m.id}/weak">${ICON.target}Ôn lại các câu sai</a>`;
}

export function reviewIndexes(ui, result) {
  const all = result.rows.map((_, i) => i);
  const wrong = all.filter((i) => !result.rows[i].right);
  return ui.onlyWrong && wrong.length ? wrong : all;
}

export function reviewView(ctx, m, key) {
  const exam = ctx.progress.attempt(m, key);
  if (!exam) return `<div class="empty">Chưa có bài để xem lại. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const { ui } = ctx;
  const result = score(ruleById(m, exam.rule), m.questions, exam);
  const shown = reviewIndexes(ui, result);
  const at = shown.includes(ui.reviewAt) ? ui.reviewAt : shown[0];
  const row = result.rows[at];
  const pos = shown.indexOf(at);
  return `<div class="exam-bar"><h1 class="grow" style="margin:0;font-size:1.2rem">Xem lại bài · ${result.correct}/${exam.ids.length}</h1>
      <div class="chips"><span class="tag">${result.correct}/${exam.ids.length} đúng</span><button id="only-wrong" aria-pressed="${ui.onlyWrong}" ${result.correct === result.rows.length ? 'disabled' : ''}>${ICON.close}Chỉ câu sai (${result.rows.length - result.correct})</button><a class="btn" href="${attemptHref(m, exam)}">${ICON.back}Về kết quả</a></div></div>
    <div class="exam">
      <section class="panel" aria-labelledby="qt-${row.question.id}">
        <div class="q-body" tabindex="0"><div class="row q-tags">${row.right ? '<span class="tag ok">✓ Đúng</span>' : '<span class="tag bad">✕ Sai</span>'}${row.chosen ? '' : '<span class="tag">Bỏ trống</span>'}${row.critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}<span class="tag">Câu ${row.question.id} trong bộ ${m.questions.length}</span>${feedbackLink(ctx, 'report-question', 'Báo lỗi câu hỏi', m.id, row.question.id)}${askFriendButton(row.question.id)}</div>
        ${questionHtml(ctx, m, row.question, `Câu ${at + 1}/${exam.ids.length}`)}${optionsHtml(row.question, row.chosen, 'review')}${explainHtml(row.question)}${MORE_BELOW}</div>
        <div class="q-actions">
          <button id="rv-prev" ${pos <= 0 ? 'disabled' : ''}>← <span class="lbl">${ui.onlyWrong ? 'Câu sai trước' : 'Câu trước'}</span></button>
          <span class="grow"></span>
          ${row.right ? '' : `${askGoogleLink(ctx, m, row)}<span class="grow"></span>`}
          <button id="rv-next" class="primary" ${pos >= shown.length - 1 ? 'disabled' : ''}><span class="lbl">${ui.onlyWrong ? 'Câu sai sau' : 'Câu sau'}</span> →</button>
        </div>
      </section>
      <aside class="panel" aria-labelledby="h-rgrid">
        <h2 id="h-rgrid" style="font-size:1rem">Đúng sai từng câu</h2>
        <div class="nav-wrap">${navGrid(m, { ...exam, flagged: [], current: at }, 'review')}</div>
        <div class="legend"><span>✓ đúng</span><span>✕ sai</span></div>
      </aside>
    </div>`;
}

function donateAsk({ qr, link }, touch) {
  const label = `${ICON.coffee}Mời mình ly cà phê`;
  const ask = link && touch
    ? `<a class="btn" id="donate-open" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (mở tab mới)</span></a>`
    : `<details class="donate"><summary class="btn" id="donate-open">${label}</summary><div class="donate-qr"><img src="${esc(qr)}" loading="lazy" alt="Mã VietQR chuyển tiền cho chủ trang, quét bằng MoMo hoặc app ngân hàng">
      <p class="muted small">Quét mã bằng MoMo hoặc app ngân hàng. Trên điện thoại: tải ảnh mã về, rồi mở app › <b>Quét mã</b> › chọn ảnh vừa tải. Cảm ơn bạn!</p>
      <a class="btn" id="donate-download" href="${esc(qr)}" download="moi-ca-phe.png">${ICON.download}Tải ảnh mã</a></div></details>`;
  return `<div class="donate-ask"><span class="muted">Trang giúp được bạn?</span>${ask}</div>`;
}
