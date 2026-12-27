import { examsToCover, timeTaken } from '../../core/business/exam.js';
import { isValidAttempt, ruleById } from '../../core/business/progress.js';
import { MASTERY_STREAK, coverage } from '../weak/business/weak.js';
import { visualLink } from '../visual/view.js';
import { ICON, esc, fmtDateTime, meter, mmss } from '../../core/presentation/format.js';
import { FAIL_TEXT, attemptHref, critCount, dialogButtons, ruleLine, upcomingNotice } from '../../core/presentation/views.js';

export const HISTORY_PAGE = 3;
export const HISTORY_MORE = 10;

function historyHtml(ctx, m, report) {
  const history = ctx.progress.history(m);
  if (!history.length) return `<div class="empty">Chưa có bài thi nào. Làm đề đầu tiên để xem kết quả ở đây.</div>${report.seen.size ? `<div class="row" style="margin-top:12px"><button class="quiet" id="clear-history">${ICON.trash}Xóa tiến độ học</button></div>` : ''}`;
  return `<div class="table-wrap"><table><thead><tr><th>Thời gian</th><th class="hide-sm">Bộ luật</th><th class="num">Đúng</th><th class="num hide-sm">Làm trong</th><th>Kết quả</th></tr></thead><tbody>${history.slice(0, ctx.ui.historyShown).map((h) => {
    const at = esc(fmtDateTime(h.at));
    const rule = ruleById(m, h.rule);
    return `<tr><td class="nowrap">${isValidAttempt(m, h.exam) ? `<a href="${attemptHref(m, h.exam)}" aria-label="Xem chi tiết bài thi ${at}">${at}</a>` : at}</td><td class="hide-sm">${esc(rule?.name ?? h.rule)}</td><td class="num">${esc(h.correct)}/${esc(h.total)}</td><td class="num hide-sm">${rule ? mmss(timeTaken(rule, h.startedAt, h.at)) : '—'}</td><td>${h.passed ? '<span class="tag ok">✓ Đạt</span>' : `<span class="tag bad">✕ Không đạt</span> <span class="muted">${esc(FAIL_TEXT[h.failReason]?.(h) ?? '')}${h.exam?.timedOut ? ' · hết giờ' : ''}</span>`}</td></tr>`;
  }).join('')}</tbody></table></div>
      <div class="row" style="margin-top:12px">${history.length > ctx.ui.historyShown ? `<button class="quiet" id="history-more">${ICON.down}Xem thêm ${Math.min(HISTORY_MORE, history.length - ctx.ui.historyShown)} lần</button>` : ''}<button class="quiet" id="clear-history">${ICON.trash}Xóa lịch sử</button></div>`;
}

/** How many questions of chapter `c` an exam of `rule` takes; a step shared by several chapters says so. */
const inDraw = (rule, c) => {
  if (!rule.draw) return '—';
  const step = rule.draw.find((d) => [d.chapter].flat().includes(c.id));
  return Array.isArray(step?.chapter) ? `${step.count} (chung chương ${step.chapter.join(', ')})` : step?.count ?? 0;
};

/** Học từ đầu on the theory page: the main button until the first mock exam. */
function learnCard(ctx, m, stages) {
  const next = stages.find((stage) => stage.left.length);
  const total = m.questions.length;
  const learned = total - stages.reduce((sum, stage) => sum + stage.left.length, 0);
  return `<section class="panel" aria-labelledby="h-learn"><h2 id="h-learn">Học từ đầu</h2>
    <p class="muted">${stages.length} chặng ngắn đi hết ${total} câu, bấm đáp án là biết đúng sai ngay.</p>
    ${meter(learned, total, `Đã học ${learned}/${total} câu`)}<p class="path-state">Đã học <b>${learned}/${total}</b> câu</p>
    <div class="row">${next ? `<a class="btn ${ctx.progress.history(m).length ? '' : 'primary'}" href="#/m/${m.id}/learn/${next.no}">${ICON.cap}Học chặng ${next.no}</a>` : ''}<a href="#/m/${m.id}/learn">Xem các chặng</a></div>${visualLink(m)}</section>`;
}

/** Lý thuyết `#/m/<id>/theory`: the mock exam, weak questions, history and the chapters, nothing else. */
export function theoryView(ctx, m) {
  const { progress } = ctx;
  const today = progress.today();
  const rule = progress.selectedRule(m);
  const report = progress.weak(m);
  const stages = progress.stages(m, report);
  const learning = !progress.history(m).length && stages.some((stage) => stage.left.length);
  const resume = progress.running(m) ? `<a class="btn primary" href="#/m/${m.id}/exam">${ICON.play}Làm tiếp đề đang thi</a> ` : '';
  const start = rule.draw
    ? `${resume}<button class="${resume || learning ? '' : 'primary'}" id="start-exam">${ICON.play}Thi đề mới${rule.effective > today ? ' theo luật mới' : ''}</button>`
    : `<button class="primary" disabled aria-describedby="no-draw">${ICON.play}Thi đề mới</button><p id="no-draw" class="muted" style="margin-top:8px">Cơ quan chưa công bố cấu trúc đề theo ${esc(rule.name)}. Ôn tập vẫn dùng được.</p>`;
  return `<h1>Lý thuyết · ${esc(m.short)}</h1>
    ${upcomingNotice(ctx, m, true)}
    ${ruleLine(ctx, m)}
    <div class="grid-2">
      <div class="stack-col">${learnCard(ctx, m, stages)}<section class="panel" aria-labelledby="h-exam"><h2 id="h-exam">Thi thử lý thuyết</h2>
        <p class="muted">Đề rút từ bộ ${m.questions.length} câu theo cấu trúc đề của ${esc(rule.name)}, ưu tiên câu bạn hay sai và câu ít làm.${rule.provisional ? ' <b>Số câu mỗi chương là tạm tính</b> theo tỉ lệ đề hiện nay, vì cơ quan chưa công bố cấu trúc đề và bộ câu hỏi mới; đề thật có thể có nội dung mới.' : ''} Trượt nếu ${rule.criticalFails ? 'sai câu điểm liệt hoặc ' : ''}đúng dưới ${rule.passMark} câu. Nộp bài xong mới biết kết quả.</p>
        <div class="row">${start}</div></section>
      <section class="panel weak-card" aria-labelledby="h-weak"><h2 id="h-weak">Câu hay sai</h2>${weakCard(m, report)}<p class="stats-link game-link"><a href="#/m/${m.id}/play">${ICON.motorbike}Trò chơi</a></p><p class="muted small">Nhận biết biển báo bằng trò chơi.</p></section></div>
    <section class="panel" aria-labelledby="h-study"><h2 id="h-study">Ôn tập theo chương</h2>${coverSummary(m, report, rule)}
      <div class="table-wrap"><table class="cover-table"><thead><tr><th>Chương</th><th class="num hide-sm">Số câu</th><th class="num hide-sm">Trong đề${rule.provisional ? ' (tạm tính)' : ''}</th><th class="cover-col">Đã làm</th><th><span class="sr-only">Ôn tập</span></th></tr></thead><tbody>
      ${m.chapters.map((c) => chapterCoverRow(report, `<td>${esc(c.short)}</td>`, m.questions.filter((q) => q.chapter === c.id), inDraw(rule, c), c.short, `#/m/${m.id}/study/${c.id}`, `Ôn ${esc(c.name)}`)).join('')}
      ${chapterCoverRow(report, '<td><span class="tag crit">⚠ Câu điểm liệt</span></td>', m.questions.filter((q) => q.critical), critCount(rule) || '—', 'câu điểm liệt', `#/m/${m.id}/study/critical`, 'Ôn câu điểm liệt')}
      </tbody></table></div></section>
    </div>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-hist"><div class="hist-head"><h2 id="h-hist" tabindex="-1">Lịch sử thi${progress.history(m).length ? ` <span class="nowrap">(${progress.history(m).length} lần)</span>` : ''}</h2><p class="stats-link"><a id="stats-link" href="#/m/${m.id}/stats">${ICON.chart}Phân tích</a></p></div>${historyHtml(ctx, m, report)}</section>`;
}

/** Đã làm for one row: a bar and n/total (✓ when every question was met), and how many were right. */
function coverCell(questions, report, name) {
  const { total, seen, right } = coverage(questions, report);
  if (!seen) return '<span class="muted">Chưa làm</span>';
  return `<span class="cover">${meter(seen, total, `${esc(name)}: đã làm ${seen}/${total} câu`)}<span class="cover-n${seen === total ? ' full' : ''}">${seen === total ? '✓ ' : ''}${seen}/${total}</span></span><span class="muted small">đã học ${right}${seen < total ? `<span class="nowrap"> · còn ${total - seen}</span>` : ''}</span>`;
}

function chapterCoverRow(report, head, questions, inExam, name, href, label) {
  return `<tr>${head}<td class="num hide-sm">${questions.length}</td><td class="num hide-sm">${inExam}</td><td class="cover-col">${coverCell(questions, report, name)}</td><td><a href="${href}" aria-label="${label}">Ôn tập</a></td></tr>`;
}

/** The coverage line, with about how many more exams under the rule set being practised until every question has come up. */
function coverSummary(m, report, rule) {
  const { total, seen, right } = coverage(m.questions, report);
  const exams = examsToCover(rule, m.questions, report.seen);
  const toGo = exams ? ` Còn khoảng <b>${exams} đề</b> nữa (ước tính) thì gặp đủ mọi câu.` : '';
  return seen ? `<p>${seen < total ? `Bạn đã làm qua <b>${seen}/${total}</b> câu, đã học ${right}; còn <b>${total - seen} câu</b> chưa gặp lần nào.${toGo}` : `✓ Bạn đã làm qua mọi ${total} câu, đã học ${right}.`} Tính từ đề thi thử, các chặng đã học và các lần luyện.</p>` : `<p class="muted">Chưa làm câu nào.${toGo} Học từ đầu hoặc thi thử để thấy mỗi chương đã làm được bao nhiêu.</p>`;
}

function weakCard(m, report) {
  if (!report.seen.size) return '<p class="muted">Phân tích câu hay sai có sau bài thi hoặc chặng đầu tiên.</p>';
  if (!report.questions.length) return '<p>✓ Bạn đã thuộc mọi câu từng sai.</p>';
  return `<p><b>${report.questions.length} câu</b> bạn hay sai · ${report.mastered} câu đã thuộc. Một câu thuộc khi ${MASTERY_STREAK} lần trả lời gần nhất đều đúng.</p><div class="row"><a class="btn primary" href="#/m/${m.id}/weak">${ICON.target}Luyện câu hay sai</a></div>`;
}

export function clearDialog(count) {
  const learned = 'tiến độ <b>Học từ đầu</b> và các lần luyện câu hay sai';
  return `<h2 id="dlg-title">${count ? 'Xóa lịch sử thi?' : 'Xóa tiến độ học?'}</h2><p>Mất ${count ? `${count} bài thi đã lưu trên trình duyệt này, cùng ${learned}` : `${learned} trên trình duyệt này`}. Không hoàn tác được.</p>
    ${dialogButtons(`<button id="dlg-cancel">${ICON.back}Giữ lại</button>`, `<button class="primary" id="dlg-clear">${ICON.trash}${count ? `Xóa ${count} bài thi` : 'Xóa tiến độ học'}</button>`)}`;
}
