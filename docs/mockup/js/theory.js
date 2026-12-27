function moduleView(m) {
  const rule = selectedRule(m);
  const choices = [currentRule(m, S.today), ...upcomingRules(m, S.today).filter((r) => r.draw)];
  const crit = m.questions.filter((q) => q.critical).length;
  const history = S.history.length ? `<div class="table-wrap"><table><thead><tr><th>Thời gian</th><th class="hide-sm">Bộ luật</th><th class="num">Đúng</th><th class="num hide-sm">Làm trong</th><th>Kết quả</th></tr></thead><tbody>${S.history.slice(0, S.historyShown).map((h) => `
      <tr><td class="nowrap"><a href="#/m/${m.id}/result" aria-label="Xem chi tiết bài thi ${esc(h.at)}">${esc(h.at)}</a></td><td class="hide-sm">${esc(h.rule)}</td><td class="num">${h.correct}/${h.total}</td><td class="num hide-sm">${mmss(h.taken)}</td><td>${h.passed ? '<span class="tag ok">✓ Đạt</span>' : `<span class="tag bad">✕ Không đạt</span> <span class="muted">${esc(h.reason)}</span>`}</td></tr>`).join('')}</tbody></table></div>
      <div class="row" style="margin-top:12px">${S.history.length > S.historyShown ? `<button class="quiet" id="history-more">${ICON.down}Xem thêm ${Math.min(10, S.history.length - S.historyShown)} lần</button>` : ''}<button class="quiet" id="clear-history">${ICON.trash}Xóa lịch sử</button></div>`
    : `<div class="empty">Chưa có bài thi nào. Làm đề đầu tiên để xem kết quả ở đây.</div>`;
  return `<h1>Lý thuyết · ${esc(m.short)}</h1>
    ${upcomingNotice(m, true)}
    ${ruleLine(m)}
    <div class="grid-2">
      <div class="stack-col">${learnCard(m)}<section class="panel" aria-labelledby="h-exam"><h2 id="h-exam">Thi thử lý thuyết</h2>
        <p class="muted">Đề rút từ bộ ${m.questions.length} câu theo cấu trúc đề của ${esc(rule.name)}, ưu tiên câu bạn hay sai và câu ít làm.${rule.provisional ? ' <b>Số câu mỗi chương là tạm tính</b> theo tỉ lệ đề hiện nay, vì cơ quan chưa công bố cấu trúc đề và bộ câu hỏi mới; đề thật có thể có nội dung mới.' : ''} Trượt nếu ${rule.criticalFails ? 'sai câu điểm liệt hoặc ' : ''}đúng dưới ${rule.passMark} câu. Nộp bài xong mới biết kết quả.</p>
        ${S.exam && !S.exam.submitted ? `<a class="btn primary" href="#/m/${m.id}/exam" style="margin-right:8px">${ICON.play}Làm tiếp đề đang thi</a>` : ''}${rule.draw ? `<button class="${(S.exam && !S.exam.submitted) || !S.history.length ? '' : 'primary'}" id="start-exam">${ICON.play}Thi đề mới${rule.effective > S.today ? ' theo luật mới' : ''}</button>` : `<button class="primary" disabled aria-describedby="no-draw">${ICON.play}Thi đề mới</button><p id="no-draw" class="muted" style="margin-top:8px">Cơ quan chưa công bố cấu trúc đề theo ${esc(rule.name)}. Ôn tập vẫn dùng được.</p>`}</section>
<section class="panel weak-card"  aria-labelledby="h-weak"><h2 id="h-weak">Câu hay sai</h2>
      ${S.history.length || S.learned.size ? `<p><b>${S.weak.rows.length} câu</b> bạn hay sai · ${S.weak.mastered} câu đã thuộc. Một câu thuộc khi 2 lần trả lời gần nhất đều đúng.</p><div class="row"><a class="btn primary" href="#/m/${m.id}/weak">${ICON.target}Luyện câu hay sai</a></div>` : '<p class="muted">Phân tích câu hay sai có sau bài thi hoặc chặng đầu tiên.</p>'}<p class="stats-link game-link"><a href="#/m/${m.id}/play">${ICON.motorbike}Trò chơi</a></p><p class="muted small">Nhận biết biển báo bằng trò chơi.</p></section></div>
      <section class="panel" aria-labelledby="h-study"><h2 id="h-study">Ôn tập theo chương</h2>
      ${coverSummary(m)}
      <div class="table-wrap"><table class="cover-table"><thead><tr><th>Chương</th><th class="num hide-sm">Số câu</th><th class="num hide-sm">Trong đề${rule.provisional ? ' (tạm tính)' : ''}</th><th class="cover-col">Đã làm</th><th><span class="sr-only">Ôn tập</span></th></tr></thead><tbody>
      ${m.chapters.map((c) => `<tr><td>${esc(c.short)}</td><td class="num hide-sm">${m.questions.filter((q) => q.chapter === c.id).length}</td><td class="num hide-sm">${inDraw(rule, c)}</td><td class="cover-col">${coverCell(m.questions.filter((q) => q.chapter === c.id), c.short)}</td><td><a href="#/m/${m.id}/study/${c.id}" aria-label="Ôn ${esc(c.name)}">Ôn tập</a></td></tr>`).join('')}
      <tr><td><span class="tag crit">⚠ Câu điểm liệt</span></td><td class="num hide-sm">${crit}</td><td class="num hide-sm">${critCount(rule) || '—'}</td><td class="cover-col">${coverCell(m.questions.filter((q) => q.critical), 'câu điểm liệt')}</td><td><a href="#/m/${m.id}/study/critical" aria-label="Ôn câu điểm liệt">Ôn tập</a></td></tr>
      </tbody></table></div></section>
    </div>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-hist"><div class="hist-head"><h2 id="h-hist">Lịch sử thi${S.history.length ? ` (${S.history.length} lần)` : ''}</h2><p class="stats-link"><a href="#/m/${m.id}/stats">${ICON.chart}Phân tích</a></p></div>${history}</section>`;
}

/** How much of a set of questions the learner has answered at least once, and answered right. */
function coverOf(questions) {
  const seen = questions.filter((q) => S.seenIds.has(q.id) || S.learned.has(q.id));
  return { total: questions.length, seen: seen.length, right: seen.filter((q) => S.learned.has(q.id)).length };
}
function coverCell(questions, name) {
  const { total, seen, right } = coverOf(questions);
  if (!seen) return '<span class="muted">Chưa làm</span>';
  return `<span class="cover">${meter(seen, total, `${name}: đã làm ${seen}/${total} câu`)}<span class="cover-n${seen === total ? ' full' : ''}">${seen === total ? '✓ ' : ''}${seen}/${total}</span></span><span class="muted small">đã học ${right}${seen < total ? `<span class="nowrap"> · còn ${total - seen}</span>` : ''}</span>`;
}
function coverSummary(m) {
  const { total, seen, right } = coverOf(m.questions);
  const rule = selectedRule(m);
  const done = new Set([...S.seenIds, ...S.learned]);
  const exams = rule.draw ? Math.max(...rule.draw.map((d) => Math.ceil(m.questions.filter((q) => (d.from === 'critical' ? q.critical : [d.chapter].flat().includes(q.chapter) && !(rule.criticalFails && q.critical)) && !done.has(q.id)).length / d.count))) : 0;
  const toGo = exams ? ` Còn khoảng <b>${exams} đề</b> nữa (ước tính) thì gặp đủ mọi câu.` : '';
  return seen ? `<p>${seen < total ? `Bạn đã làm qua <b>${seen}/${total}</b> câu, đã học ${right}; còn <b>${total - seen} câu</b> chưa gặp lần nào.${toGo}` : `✓ Bạn đã làm qua mọi ${total} câu, đã học ${right}.`} Tính từ đề thi thử, các chặng đã học và các lần luyện.</p>` : `<p class="muted">Chưa làm câu nào.${toGo} Học từ đầu hoặc thi thử để thấy mỗi chương đã làm được bao nhiêu.</p>`;
}

