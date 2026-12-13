const inDraw = (rule, c) => {
  if (!rule.draw) return '—';
  const step = rule.draw.find((d) => [d.chapter].flat().includes(c.id));
  return Array.isArray(step?.chapter) ? `${step.count} (chung chương ${step.chapter.join(', ')})` : step?.count ?? 0;
};

function guideHtml(m, rule) {
  const critical = m.questions.filter((q) => q.critical).length;
  const parts = rule.draw ? rule.draw.map((d) => (d.from === 'critical' ? `${d.count} câu điểm liệt` : `${d.count} câu ${esc(m.chapters.filter((c) => [d.chapter].flat().includes(c.id)).map((c) => c.short).join(' hoặc '))}`)) : [];
  return `<div class="guide">
    <p>Đề gồm <b>${rule.questions} câu</b> rút ngẫu nhiên từ bộ ${m.questions.length} câu hỏi chính thức${parts.length ? ` (${parts.join(', ')}${rule.provisional ? '; số câu mỗi phần là tạm tính' : ''})` : ''}, làm trong <b>${rule.minutes} phút</b> trên máy tính ở trung tâm sát hạch. Đúng từ <b>${rule.passMark} câu</b> trở lên là đạt${rule.criticalFails ? `; sai bất kỳ câu điểm liệt nào là trượt, dù đủ điểm` : ''}.</p>
    <ul>
      <li><b>Học từ đầu theo từng chặng, rồi thi thử.</b> Xong các chặng đầu thì làm một đề để biết mình còn yếu chỗ nào.</li>
      ${critical && rule.criticalFails ? `<li><b>Học thuộc ${critical} câu điểm liệt.</b> Phần lớn là các hành vi bị nghiêm cấm (đua xe trái phép, lái xe khi có nồng độ cồn, giao xe cho người không đủ điều kiện…); một câu sai là hỏng cả bài.</li>` : ''}
      <li><b>Xem lại câu sai sau mỗi đề.</b> Mở bài trong <b>Lịch sử thi</b>, lọc <b>Chỉ câu sai</b>, đọc lại đáp án đúng; câu sai nhiều lần là câu cần ôn kỹ nhất.</li>
      <li><b>Canh giờ.</b> Trung bình khoảng ${Math.round((rule.minutes * 60) / rule.questions)} giây mỗi câu; câu chưa chắc thì đánh dấu ⚑, làm hết đề rồi quay lại.</li>
    </ul></div>`;
}

function rulePick(m) {
  const rule = selectedRule(m); const choices = [currentRule(m, S.today), ...upcomingRules(m, S.today).filter((r) => r.draw)];
  return choices.length > 1 ? `<label class="row rule-pick">Luyện theo <select id="rule-pick">${choices.map((r) => `<option value="${r.id}" ${r === rule ? 'selected' : ''}>${r.effective > S.today ? `Luật mới (thi từ ${fmtDate(r.effective)})` : `Luật hiện tại (thi trước ${fmtDate(choices[1].effective)})`}</option>`).join('')}</select></label>` : '';
}
function ruleLine(m, sim) {
  const rule = selectedRule(m);
  return `<div class="row rule-line"><p class="muted">${esc(rule.name)} · ${sim ? `${simRule(m).exercises.length} bài · ${simRule(m).minutes} phút · đạt từ ${simRule(m).passMark}/${simRule(m).start}` : `${rule.questions} câu · ${rule.minutes} phút · đạt từ ${rule.passMark}/${rule.questions}`}</p>${rulePick(m)}</div>`;
}
function simGuide(m) {
  return `<div class="guide">
    <p>Bạn lái <b>${simRule(m).exercises.length} bài liên hoàn</b> trên sân, theo thứ tự trung tâm bố trí, trong <b>${simRule(m).minutes} phút</b>. Xe gắn thiết bị chấm: bắt đầu <b>${simRule(m).start} điểm</b>, mỗi lỗi bị trừ, còn từ <b>${simRule(m).passMark} điểm</b> là đạt. Mắc một lỗi <b>đình chỉ</b> là trượt ngay. Phải đạt lý thuyết mới được thi sa hình, đạt sa hình mới được thi đường trường.</p>
    <ul>
      <li><b>Học từng bài trước.</b> Mỗi bài có các bước theo thứ tự, mốc căn và lỗi hay mắc.</li>
      <li><b>Diễn tập tới khi đạt đều.</b> Nghe khẩu lệnh như thi thật, chọn việc phải làm; chọn sai bị trừ điểm như máy chấm.</li>
      <li><b>Tập trên xe gắn cảm biến thật (xe chip)</b> ở sân tập, để quen tiếng tính tong, tiếng tút và cảm giác căn vạch. Trang này không thay giờ tập lái.</li>
    </ul></div>`;
}
function nextStep(m) {
  const recent = S.history.slice(0, 5); const passes = recent.filter((h) => h.passed).length;
  if (S.exam && !S.exam.submitted) return [ICON.play, 'Bạn đang có một đề chưa nộp.', 'Làm tiếp đề đang thi', `#/m/${m.id}/exam`];
  if (!S.history.length) {
    const first = stagesOf(m).find((st) => st.opening && stageLeft(st).length);
    if (first) return [ICON.cap, first.no === 1 ? 'Mới bắt đầu? Học từng chặng ngắn, bấm đáp án là biết đúng sai ngay.' : 'Học tiếp để sẵn sàng thi thử đề đầu tiên.', `Học chặng ${first.no}`, `#/m/${m.id}/learn/${first.no}`];
    return [ICON.play, 'Bạn đã học xong phần mở đầu. Thi thử đề đầu tiên để biết mình đang ở đâu.', 'Vào lý thuyết', `#/m/${m.id}/theory`];
  }
  if (passes < 4 && S.weak.rows.length) return [ICON.target, `Lý thuyết: bạn đạt ${passes}/${recent.length} đề gần nhất. Luyện lại ${S.weak.rows.length} câu hay sai trước khi thi tiếp.`, 'Luyện câu hay sai', `#/m/${m.id}/weak`];
  const unseen = hasSim(m) && simExercises(m).find((e) => !S.seen?.[e.no])?.no;
  if (hasSim(m) && unseen) return [ICON.wheel, `Lý thuyết đã khá vững. Học tiếp sa hình: còn ${simExercises(m).length - seenCount()} bài chưa xem.`, `Học bài ${unseen}`, `#/m/${m.id}/sim/${unseen}`];
  if (hasSim(m) && !S.rehLast?.pass) return [ICON.play, 'Bạn đã xem đủ các bài. Diễn tập trọn bài thi sa hình tới khi đạt.', 'Diễn tập sa hình', `#/m/${m.id}/sim/rehearse`];
  if (!m.day) return [ICON.play, 'Bạn đang vững. Thi thêm một đề để giữ phong độ.', 'Thi đề mới', `#/m/${m.id}/theory`];
  return [ICON.calendar, 'Bạn đã sẵn sàng. Xem lại những việc cần làm trong ngày thi.', 'Chuẩn bị ngày thi', `#/m/${m.id}/day`];
}
function meter(value, max, label) { return `<span class="meter" role="img" aria-label="${esc(label)}"><i style="width:${Math.round((value / max) * 100)}%"></i></span>`; }
function hubView(m) {
  const rule = selectedRule(m);
  const choices = [currentRule(m, S.today), ...upcomingRules(m, S.today).filter((r) => r.draw)];
  const recent = S.history.slice(0, 5); const passes = recent.filter((h) => h.passed).length;
  const seen = seenCount(); const reh = S.rehLast;
  const [icon, why, label, href] = nextStep(m);
  return `<h1>${esc(m.name)}</h1>
    ${upcomingNotice(m)}
    ${ruleLine(m)}
    <section class="next-step" aria-labelledby="h-next"><span class="next-ico" aria-hidden="true">${ICON.spark}</span><div><h2 id="h-next">Nên làm tiếp</h2><p>${esc(why)}</p>${m.journey && !S.history.length ? `<a href="#/m/${m.id}/journey">Chưa đăng ký học? Xem lộ trình lấy bằng</a>` : ''}</div><a class="btn primary" href="${href}">${icon}${esc(label)}</a></section>
    <div class="grid-2 paths">
      <a class="panel path-card" href="#/m/${m.id}/theory" aria-labelledby="h-p-theory">
        <span class="path-ico" aria-hidden="true">${ICON.book}</span>
        <h2 id="h-p-theory">Lý thuyết</h2>
        <p class="muted">Đề ${rule.questions} câu · ${rule.minutes} phút · đạt từ ${rule.passMark}/${rule.questions}</p>
        ${recent.length ? `${meter(passes, recent.length, `Đạt ${passes}/${recent.length} đề gần nhất`)}<p class="path-state">Đạt <b>${passes}/${recent.length}</b> đề gần nhất · ${S.weak.rows.length} câu hay sai</p>` : '<p class="path-state">Chưa thi lần nào</p>'}
        <span class="path-go">Học từ đầu, thi thử, câu hay sai ${ICON.chev}</span></a>
      ${hasSim(m) ? `<a class="panel path-card" href="#/m/${m.id}/sim" aria-labelledby="h-p-sim">
        <span class="path-ico" aria-hidden="true">${ICON.wheel}</span>
        <h2 id="h-p-sim">Sa hình ${BETA}</h2>
        <p class="muted">${simRule(m).exercises.length} bài liên hoàn · ${simRule(m).minutes} phút · đạt từ ${simRule(m).passMark}/${simRule(m).start}</p>
        ${meter(seen, simExercises(m).length, `Đã học ${seen}/${simExercises(m).length} bài`)}<p class="path-state">Đã học <b>${seen}/${simExercises(m).length}</b> bài${reh ? ` · diễn tập ${reh.score}/${simRule(m).start}` : ''}</p>
        <span class="path-go">Học từng bài, diễn tập bài thi ${ICON.chev}</span></a>` : isMoto(m) ? `<a class="panel path-card" href="#/m/${m.id}/sim" aria-labelledby="h-p-sim"><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><h2 id="h-p-sim">Sa hình ${BETA}</h2><p class="muted">${simRule(m).exercises.length} bài${isFigure(m) ? '' : ' liên hoàn'} · ${simRule(m).minutes} phút · đạt từ ${simRule(m).passMark}/${simRule(m).start}</p>${meter(0, simRule(m).exercises.length, `Đã học 0/${simRule(m).exercises.length} bài`)}<p class="path-state">Đã học <b>0/${simRule(m).exercises.length}</b> bài</p><span class="path-go">Học từng bài, diễn tập bài thi ${ICON.chev}</span></a>` : `<div class="panel path-card off"><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><h2>Sa hình</h2><p class="muted">Sắp có</p></div>`}
    </div>
    <p class="stats-link hub-stats"><a href="#/m/${m.id}/stats">${ICON.chart}Phân tích kết quả ôn thi lý thuyết${ICON.chev}</a><a href="#/m/${m.id}/play">${ICON.motorbike}Trò chơi${ICON.chev}</a></p>
    <h2 class="section-h">Hướng dẫn</h2>
    <div class="guide-grid">
      ${m.journey ? `<a class="panel guide-card wide" href="#/m/${m.id}/journey"><span class="path-ico" aria-hidden="true">${ICON.cap}</span><span><b>Lộ trình lấy bằng ${esc(m.short)}</b><span class="muted">Từ chọn trường, học, đăng ký thi tới từng phần thi và nhận bằng</span></span>${ICON.chev}</a>` : ''}
      <details class="panel guide-card"><summary><span class="path-ico" aria-hidden="true">${ICON.book}</span><span><b>Cách thi lý thuyết ${esc(m.short)}</b><span class="muted">${rule.questions} câu, ${rule.minutes} phút, những điều cần nhớ</span></span>${ICON.down}</summary>${guideHtml(m, rule)}</details>
      ${hasSim(m) ? `<details class="panel guide-card"><summary><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><span><b>Cách thi sa hình ${esc(m.short)} ${BETA}</b><span class="muted">Chấm điểm, đình chỉ, cách ôn</span></span>${ICON.down}</summary>${simGuide(m)}</details>` : isMoto(m) ? `<details class="panel guide-card"><summary><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><span><b>Cách thi sa hình ${esc(m.short)} ${BETA}</b><span class="muted">Chấm điểm, đình chỉ, cách ôn</span></span>${ICON.down}</summary>${motoGuide(m, simRule(m))}</details>` : ''}
      ${installGuide(false)}
      ${m.day ? `<a class="panel guide-card" href="#/m/${m.id}/day"><span class="path-ico" aria-hidden="true">${ICON.calendar}</span><span><b>Chuẩn bị ngày thi</b><span class="muted">Thứ tự, mang theo gì, giữ bình tĩnh</span></span>${ICON.chev}</a>` : ''}
    </div>
    <div class="row share-row"><p class="muted">Có bạn cũng đang học? Gửi link cho bạn.</p><button id="share-link">${ICON.share}Rủ bạn ôn cùng</button><p id="share-status" class="muted" role="status">${S.shareNote ?? ''}</p></div>
    <details class="panel rules-card"><summary><b>Bộ luật thi</b><span class="muted">${esc(rule.name)} · ${ruleStatus(m, rule)}</span>${ICON.down}</summary>
      <p class="muted small" style="margin:12px 0 0">Một văn bản quy định cả hai phần thi.</p>
      <h3 class="facts-h">${ICON.book}Lý thuyết</h3><div class="facts"><div class="fact"><b>${rule.questions}</b><span>câu mỗi đề</span></div><div class="fact"><b>${rule.minutes} phút</b><span>thời gian làm bài</span></div><div class="fact"><b>${rule.passMark}/${rule.questions}</b><span>đúng để đạt</span></div><div class="fact"><b>${rule.criticalFails ? critCount(rule) : 'Không'}</b><span>${rule.criticalFails ? 'câu điểm liệt mỗi đề, sai là trượt' : 'còn câu điểm liệt'}</span></div></div>
      ${m.simulator ? `<h3 class="facts-h">${ICON.wheel}Sa hình</h3><div class="facts"><div class="fact"><b>${simRule(m).exercises.length} bài</b><span>${isFigure(m) ? 'trên sân' : 'liên hoàn trên sân'}</span></div><div class="fact"><b>${simRule(m).minutes} phút</b><span>tổng thời gian</span></div><div class="fact"><b>${simRule(m).passMark}/${simRule(m).start}</b><span>điểm để đạt</span></div><div class="fact"><b>Đình chỉ</b><span>mắc lỗi đình chỉ là trượt ngay</span></div></div>` : ''}</details>
    ${adSlot()}`;
}
