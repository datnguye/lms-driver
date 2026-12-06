import { questionOf } from '../../core/business/exam.js';
import { ICON, esc, mmss } from '../../core/presentation/format.js';
import { dialogButtons, optionsHtml, questionHtml } from '../../core/presentation/views.js';

export const MORE_BELOW = '<button class="more-below" id="more-below" hidden></button>';

/** The flag button's content; the words hide on phones, where the button is icon-only. */
export const flagLabel = (flagged) => (flagged ? '⚑<span class="lbl"> Bỏ đánh dấu</span>' : '⚐<span class="lbl"> Đánh dấu</span>');

export function navGrid(m, exam, mode) {
  return `<ol class="nav-grid">${exam.ids.map((id, i) => {
    const right = exam.answers[id] === questionOf(m, id).answer;
    const flagged = exam.flagged.includes(id);
    const state = mode === 'review' ? `${right ? 'right' : 'wrong'}${i === exam.current ? ' current' : ''}` : [exam.answers[id] ? 'answered' : '', flagged ? 'flagged' : '', i === exam.current ? 'current' : ''].join(' ');
    const word = mode === 'review' ? (right ? 'đúng' : 'sai') : `${exam.answers[id] ? 'đã trả lời' : 'chưa trả lời'}${flagged ? ', đánh dấu' : ''}`;
    return `<li><button class="${state}" data-goto="${i}" aria-label="Câu ${i + 1}, ${word}${i === exam.current ? ', đang xem' : ''}" ${i === exam.current ? 'aria-current="step"' : ''}>${i + 1}</button></li>`;
  }).join('')}</ol>`;
}

export function examView(ctx, m) {
  const exam = ctx.progress.running(m);
  if (!exam) return `<div class="empty">Không có bài thi đang làm. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const q = questionOf(m, exam.ids[exam.current]);
  const left = ctx.progress.secondsLeft(m, exam);
  const answered = exam.ids.filter((id) => exam.answers[id]).length;
  const last = exam.current === exam.ids.length - 1;
  return `<div class="exam-bar">
      <a class="exam-back" href="#/m/${m.id}/theory">‹ ${esc(m.short)}</a>
      <h1 class="grow" style="margin:0;font-size:1.2rem">Thi thử · ${esc(m.short)}</h1>
      <span class="muted"><span class="lbl">Đã trả lời </span><b id="answered">${answered}/${exam.ids.length}</b></span>
      <span class="timer ${left <= 60 ? 'low' : ''}" role="timer" aria-label="Thời gian còn lại ${mmss(left)}">⏱ ${mmss(left)}</span>
      <button class="primary" id="submit">${ICON.check}Nộp bài</button>
    </div>
    <div class="exam">
      <section class="panel" aria-labelledby="qt-${q.id}">
        <div class="q-body">${questionHtml(ctx, m, q, `Câu ${exam.current + 1}/${exam.ids.length}`)}
        ${optionsHtml(q, exam.answers[q.id], 'exam')}
        <p class="muted hint">Phím tắt: <span class="kbd">1</span>–<span class="kbd">4</span> chọn đáp án, <span class="kbd">←</span> <span class="kbd">→</span> chuyển câu, <span class="kbd">F</span> đánh dấu.</p>${MORE_BELOW}</div>
        <div class="q-actions">
          <button id="prev" ${exam.current === 0 ? 'disabled' : ''}>←<span class="lbl"> Câu trước</span></button>
          <button id="flag" aria-pressed="${exam.flagged.includes(q.id)}">${flagLabel(exam.flagged.includes(q.id))}</button>
          <span class="grow"></span>
          <button id="next" class="${last ? '' : 'primary'}" ${last ? 'disabled' : ''}><span class="lbl">Câu sau </span>→</button>
        </div>
      </section>
      <aside class="panel" aria-labelledby="h-nav">
        <h2 id="h-nav" style="font-size:1rem">Danh sách câu</h2>
        <div class="nav-wrap">${navGrid(m, exam, 'exam')}</div>
        <div class="legend"><span>▣ đã trả lời</span><span>□ chưa trả lời</span><span>⚑ đánh dấu</span></div>
      </aside>
    </div>`;
}

export function submitDialog(ctx, m, exam) {
  const unanswered = exam.ids.filter((id) => !exam.answers[id]).length;
  return `<h2 id="dlg-title">Nộp bài?</h2>
    <p>${unanswered ? `Bạn còn <b>${unanswered} câu chưa trả lời</b>; câu bỏ trống tính là sai.` : 'Bạn đã trả lời đủ mọi câu.'} Còn ${mmss(ctx.progress.secondsLeft(m, exam))}.</p>
    <p class="muted">Nộp xong không sửa được đáp án.</p>
    ${dialogButtons(`<button id="dlg-cancel">${ICON.back}Làm tiếp</button>`, `<button class="primary" id="dlg-submit">${ICON.check}Nộp bài, xem kết quả</button>`)}`;
}

export function leaveDialog(href) {
  return `<h2 id="dlg-title">Rời bài đang thi?</h2><p>Bài vẫn tính giờ khi bạn rời đi; quay lại bằng <b>Làm tiếp đề đang thi</b> ở trang lý thuyết. Hết giờ thì bài tự nộp.</p>
    ${dialogButtons(`<button id="dlg-cancel">${ICON.back}Ở lại làm bài</button>`, `<button class="primary" id="dlg-leave" data-href="${esc(href)}">${ICON.close}Rời trang</button>`)}`;
}
