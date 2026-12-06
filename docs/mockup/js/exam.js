function optionsHtml(m, q, chosen, mode) {
  return `<fieldset class="options">${mode === 'review' ? '' : '<legend class="sr-only">Chọn đáp án</legend>'}${q.options.map((o, i) => {
    const n = i + 1;
    const right = mode === 'review' && n === q.answer;
    const wrong = mode === 'review' && n === chosen && n !== q.answer;
    const cls = ['option', chosen === n ? 'chosen' : '', right ? 'right' : '', wrong ? 'wrong' : ''].join(' ');
    const verdict = right ? '<span class="verdict">✓ Đáp án đúng</span>' : wrong ? '<span class="verdict">✕ Bạn chọn</span>' : '';
    const tag = mode === 'exam' ? 'label' : 'div';
    const input = mode === 'exam' ? `<input type="radio" name="q-${q.id}" value="${n}" ${chosen === n ? 'checked' : ''} data-answer="${n}">` : '';
    return `<${tag} class="${cls}${mode === 'exam' ? '' : ' static'}">${input}<span class="key">${n}.</span><span>${esc(o)}</span>${verdict}</${tag}>`;
  }).join('')}</fieldset>`;
}
function questionHtml(m, q, label) {
  return `<div class="q-num">${label}</div><p class="q-text" id="qt-${q.id}">${esc(q.text)}</p>${q.image ? `<button class="q-img-btn" data-zoom aria-label="Phóng to hình câu ${q.id}"><img class="q-img" srcset="${IMG(m, q.image)} 2x" src="${IMG(m, q.image)}" alt="Hình minh họa cho câu ${q.id}"><span class="zoom-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/></svg></span></button>` : ''}`;
}

function examView(m) {
  const e = S.exam;
  if (!e || e.module !== m.id || e.submitted) return `<div class="empty">Không có bài thi đang làm. <a href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a></div>`;
  const q = qById(m, e.ids[e.current]);
  const answered = e.ids.filter((id) => e.answers[id]).length;
  return `<div class="exam-bar">
      <a class="exam-back" href="#/m/${m.id}/theory">‹ ${esc(m.short)}</a>
      <h1 class="grow" style="margin:0;font-size:1.2rem">Thi thử · ${esc(m.short)}</h1>
      <span class="muted"><span class="lbl">Đã trả lời </span><span class="lbl-sm">Đã làm </span><b>${answered}/${e.ids.length}</b></span>
      <span class="timer ${e.secondsLeft <= 60 ? 'low' : ''}" role="timer" aria-label="Thời gian còn lại ${mmss(e.secondsLeft)}">⏱ ${mmss(e.secondsLeft)}</span>
      <button class="primary" id="submit">${ICON.check}Nộp bài</button>
    </div>
    <div class="exam">
      <section class="panel" aria-labelledby="qt-${q.id}">
        <div class="q-body">${questionHtml(m, q, `Câu ${e.current + 1}/${e.ids.length}`)}
        ${optionsHtml(m, q, e.answers[q.id], 'exam')}
        <p class="muted hint">Phím tắt: <span class="kbd">1</span>–<span class="kbd">4</span> chọn đáp án, <span class="kbd">←</span> <span class="kbd">→</span> chuyển câu, <span class="kbd">F</span> đánh dấu.</p><button class="more-below" id="more-below" hidden></button></div>
        <div class="q-actions">
          <button id="prev" ${e.current === 0 ? 'disabled' : ''}>←<span class="lbl"> Câu trước</span></button>
          <button id="flag" aria-pressed="${e.flagged.has(q.id)}">${e.flagged.has(q.id) ? '⚑<span class="lbl"> Bỏ đánh dấu</span>' : '⚐<span class="lbl"> Đánh dấu</span>'}</button>
          <span class="grow"></span>
          <button id="next" class="${e.current === e.ids.length - 1 ? '' : 'primary'}" ${e.current === e.ids.length - 1 ? 'disabled' : ''}><span class="lbl">Câu sau </span>→</button>
        </div>
      </section>
      <aside class="panel" aria-labelledby="h-nav">
        <h2 id="h-nav" style="font-size:1rem">Danh sách câu</h2>
        <div class="nav-wrap">${navGrid(m, e, 'exam')}</div>
        <div class="legend"><span>▣ đã trả lời</span><span>□ chưa trả lời</span><span>⚑ đánh dấu</span></div>
      </aside>
    </div>`;
}
function navGrid(m, e, mode) {
  return `<ol class="nav-grid">${e.ids.map((id, i) => {
    const q = qById(m, id);
    const state = mode === 'review' ? `${e.answers[id] === q.answer ? 'right' : 'wrong'}${i === e.current ? ' current' : ''}` : [e.answers[id] ? 'answered' : '', e.flagged.has(id) ? 'flagged' : '', i === e.current ? 'current' : ''].join(' ');
    const word = mode === 'review' ? (e.answers[id] === q.answer ? 'đúng' : 'sai') : `${e.answers[id] ? 'đã trả lời' : 'chưa trả lời'}${e.flagged.has(id) ? ', đánh dấu' : ''}`;
    return `<li><button class="${state}" data-goto="${i}" aria-label="Câu ${i + 1}, ${word}" ${i === e.current ? 'aria-current="step"' : ''}>${i + 1}</button></li>`;
  }).join('')}</ol>`;
}

const taken = (m, e) => ruleById(m, e.rule).minutes * 60 - e.secondsLeft;
