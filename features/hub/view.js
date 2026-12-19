import { courseKind, scorer } from '../../core/business/catalog.js';
import { currentRuleSet } from '../../core/business/exam.js';
import { ICON, betaTag, esc, fmtDate, meter } from '../../core/presentation/format.js';
import { critCount, installGuide, ruleLine, upcomingNotice } from '../../core/presentation/views.js';

function ruleStatus(ctx, m, rule) {
  const today = ctx.progress.today();
  const current = rule === currentRuleSet(m.rules, today);
  if (current && rule.effective > today) return '<span class="tag">◷ Chưa có hiệu lực</span>';
  if (rule.effective > today) return `<span class="tag">◷ Sắp áp dụng từ ${fmtDate(rule.effective)}</span>`;
  return current ? '<span class="tag ok">✓ Đang áp dụng</span>' : '<span class="tag">Hết hiệu lực</span>';
}

/** A short guide to the theory exam, written from the module's own rule so it stays true when the rule changes. */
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

/** The sa hình guide for a drawn course (A1, A; B1 and the E classes): no voice, who scores from the simulator rule set in use, the road test from the theory rule set of the same id. */
function drawnGuide(m, rule) {
  const moto = courseKind(m) === 'motorbike';
  const by = scorer(rule);
  const road = m.rules.find((r) => r.id === rule.id)?.road ? 'đạt sa hình mới được thi đường trường' : 'hạng này không thi đường trường';
  return `<div class="guide">
    <p>Bạn đi <b>${rule.exercises.length} bài${moto ? ' liên hoàn' : ''}</b> trên sân${moto ? ' xe mô tô' : ''} trong <b>${rule.minutes} phút</b>. ${by.who}: bắt đầu <b>${rule.start} điểm</b>, mỗi lỗi bị trừ, còn từ <b>${rule.passMark} điểm</b> là đạt. Mắc một lỗi <b>đình chỉ</b> là trượt ngay. Phải đạt lý thuyết mới được thi sa hình; ${road}.</p>
    <ul>
      <li><b>Học từng bài trước.</b> Mỗi bài có các bước theo thứ tự, cách đi tham khảo và lỗi hay mắc.</li>
      <li><b>Diễn tập tới khi đạt đều.</b> Đọc tình huống, chọn việc phải làm; chọn sai bị trừ điểm ${by.like}.</li>
      <li><b>Tập trên sân thật.</b> Trang này không thay giờ tập lái.</li>
    </ul></div>`;
}

/** A short guide to the sa hình exam, from the simulator rule set in use. */
function simGuide(rule) {
  return `<div class="guide">
    <p>Bạn lái <b>${rule.exercises.length} bài liên hoàn</b> trên sân, theo thứ tự trung tâm bố trí, trong <b>${rule.minutes} phút</b>. Xe gắn thiết bị chấm: bắt đầu <b>${rule.start} điểm</b>, mỗi lỗi bị trừ, còn từ <b>${rule.passMark} điểm</b> là đạt. Mắc một lỗi <b>đình chỉ</b> là trượt ngay. Phải đạt lý thuyết mới được thi sa hình, đạt sa hình mới được thi đường trường.</p>
    <ul>
      <li><b>Học từng bài trước.</b> Mỗi bài có các bước theo thứ tự, mốc căn và lỗi hay mắc.</li>
      <li><b>Diễn tập tới khi đạt đều.</b> Nghe khẩu lệnh như thi thật, chọn việc phải làm; chọn sai bị trừ điểm như máy chấm.</li>
      <li><b>Tập trên xe gắn cảm biến thật (xe chip)</b> ở sân tập, để quen tiếng tính tong, tiếng tút và cảm giác căn vạch. Trang này không thay giờ tập lái.</li>
    </ul></div>`;
}

/** Nên làm tiếp as words, an icon, a button label and where it goes. */
function nextStepHtml(ctx, m) {
  const step = ctx.progress.nextStep(m);
  const [icon, text, label, href] = {
    resume: [ICON.play, 'Bạn đang có một đề chưa nộp.', 'Làm tiếp đề đang thi', `#/m/${m.id}/exam`],
    stage: [ICON.cap, step.no === 1 ? 'Mới bắt đầu? Học từng chặng ngắn, bấm đáp án là biết đúng sai ngay.' : 'Học tiếp để sẵn sàng thi thử đề đầu tiên.', `Học chặng ${step.no}`, `#/m/${m.id}/learn/${step.no}`],
    theory: [ICON.play, 'Bạn đã học xong phần mở đầu. Thi thử đề đầu tiên để biết mình đang ở đâu.', 'Vào lý thuyết', `#/m/${m.id}/theory`],
    weak: [ICON.target, `Lý thuyết: bạn đạt ${step.passes}/${step.total} đề gần nhất. Luyện lại ${step.misses} câu hay sai trước khi thi tiếp.`, 'Luyện câu hay sai', `#/m/${m.id}/weak`],
    learn: [ICON.wheel, `Lý thuyết đã khá vững. Học tiếp sa hình: còn ${step.left} bài chưa xem.`, `Học bài ${step.no}`, `#/m/${m.id}/sim/${step.no}`],
    rehearse: [ICON.play, 'Bạn đã xem đủ các bài. Diễn tập trọn bài thi sa hình tới khi đạt.', 'Diễn tập sa hình', `#/m/${m.id}/sim/rehearse`],
    day: [ICON.calendar, 'Bạn đã sẵn sàng. Xem lại những việc cần làm trong ngày thi.', 'Chuẩn bị ngày thi', `#/m/${m.id}/day`],
    exam: [ICON.play, 'Bạn đang vững. Thi thêm một đề để giữ phong độ.', 'Thi đề mới', `#/m/${m.id}/theory`],
  }[step.kind];
  return `<section class="next-step" aria-labelledby="h-next"><span class="next-ico" aria-hidden="true">${ICON.spark}</span><div><h2 id="h-next">Nên làm tiếp</h2><p>${esc(text)}</p>${m.journey && ['stage', 'theory'].includes(step.kind) ? `<a href="#/m/${m.id}/journey">Chưa đăng ký học? Xem lộ trình lấy bằng</a>` : ''}</div><a class="btn primary" href="${href}">${icon}${esc(label)}</a></section>`;
}

/** Trang module `#/m/<id>`: Nên làm tiếp, the two tracks with progress, the guides, and the rule set for both parts. */
export function hubView(ctx, m) {
  const { progress } = ctx;
  const rule = progress.selectedRule(m);
  const recent = progress.recent(m);
  const sim = m.simulator ? ctx.sim.rule(m) : null;
  const state = progress.sim(m);
  const total = ctx.sim.course(m)?.exercises.length ?? 0;
  const linked = courseKind(m) === 'figure' ? '' : ' liên hoàn';
  return `<h1>${esc(m.name)}</h1>
    ${upcomingNotice(ctx, m)}
    ${ruleLine(ctx, m)}
    ${nextStepHtml(ctx, m)}
    <div class="grid-2 paths">
      <a class="panel path-card" href="#/m/${m.id}/theory" aria-labelledby="h-p-theory"><span class="path-ico" aria-hidden="true">${ICON.book}</span><h2 id="h-p-theory">Lý thuyết</h2>
        <p class="muted">Đề ${rule.questions} câu · ${rule.minutes} phút · đạt từ ${rule.passMark}/${rule.questions}</p>
        ${recent.total ? `${meter(recent.passes, recent.total, `Đạt ${recent.passes}/${recent.total} đề gần nhất`)}<p class="path-state">Đạt <b>${recent.passes}/${recent.total}</b> đề gần nhất · ${progress.weak(m).questions.length} câu hay sai</p>` : '<p class="path-state">Chưa thi lần nào</p>'}
        <span class="path-go">Học từ đầu, thi thử, câu hay sai ${ICON.chev}</span></a>
      ${sim ? `<a class="panel path-card" href="#/m/${m.id}/sim" aria-labelledby="h-p-sim"><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><h2 id="h-p-sim">Sa hình ${betaTag(m)}</h2>
        <p class="muted">${sim.exercises.length} bài${linked} · ${sim.minutes} phút · đạt từ ${sim.passMark}/${sim.start}</p>
        ${meter(state.seen.length, total, `Đã học ${state.seen.length}/${total} bài`)}<p class="path-state">Đã học <b>${state.seen.length}/${total}</b> bài${state.rehearsal ? ` · diễn tập ${esc(state.rehearsal.score)}/${sim.start}` : ''}</p>
        <span class="path-go">Học từng bài, diễn tập bài thi ${ICON.chev}</span></a>` : `<div class="panel path-card off"><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><h2>Sa hình</h2><p class="muted">Sắp có</p></div>`}
    </div>
    <p class="stats-link hub-stats"><a href="#/m/${m.id}/stats">${ICON.chart}Phân tích kết quả ôn thi lý thuyết${ICON.chev}</a><a href="#/m/${m.id}/play">${ICON.motorbike}Trò chơi${ICON.chev}</a></p>
    <h2 class="section-h">Hướng dẫn</h2>
    <div class="guide-grid">
      ${m.journey ? `<a class="panel guide-card wide" href="#/m/${m.id}/journey"><span class="path-ico" aria-hidden="true">${ICON.cap}</span><span><b>Lộ trình lấy bằng ${esc(m.short)}</b><span class="muted">Từ chọn trường, học, đăng ký thi tới từng phần thi và nhận bằng</span></span>${ICON.chev}</a>` : ''}
      <details class="panel guide-card"><summary><span class="path-ico" aria-hidden="true">${ICON.book}</span><span><b>Cách thi lý thuyết ${esc(m.short)}</b><span class="muted">${rule.questions} câu, ${rule.minutes} phút, những điều cần nhớ</span></span>${ICON.down}</summary>${guideHtml(m, rule)}</details>
      ${sim ? `<details class="panel guide-card"><summary><span class="path-ico" aria-hidden="true">${ICON.wheel}</span><span><b>Cách thi sa hình ${esc(m.short)} ${betaTag(m)}</b><span class="muted">Chấm điểm, đình chỉ, cách ôn</span></span>${ICON.down}</summary>${courseKind(m) === 'car' ? simGuide(sim) : drawnGuide(m, sim)}</details>` : ''}
      ${installGuide(ctx)}
      ${m.day ? `<a class="panel guide-card" href="#/m/${m.id}/day"><span class="path-ico" aria-hidden="true">${ICON.calendar}</span><span><b>Chuẩn bị ngày thi</b><span class="muted">Thứ tự, mang theo gì, giữ bình tĩnh</span></span>${ICON.chev}</a>` : ''}
    </div>
    ${ctx.catalog.site ? `<div class="row share-row"><p class="muted">Có bạn cũng đang học? Gửi link cho bạn.</p><button id="share-link">${ICON.share}Rủ bạn ôn cùng</button><p id="share-status" class="muted" role="status"></p></div>` : ''}
    <details class="panel rules-card"><summary><b>Bộ luật thi</b><span class="muted">${esc(rule.name)} · ${ruleStatus(ctx, m, rule)}</span>${ICON.down}</summary>
      ${sim ? '<p class="muted small" style="margin:12px 0 0">Một văn bản quy định cả hai phần thi.</p>' : ''}
      <h3 class="facts-h">${ICON.book}Lý thuyết</h3><div class="facts">
        <div class="fact"><b>${rule.questions}</b><span>câu mỗi đề</span></div>
        <div class="fact"><b>${rule.minutes} phút</b><span>thời gian làm bài</span></div>
        <div class="fact"><b>${rule.passMark}/${rule.questions}</b><span>đúng để đạt</span></div>
        <div class="fact"><b>${rule.criticalFails ? critCount(rule) : 'Không'}</b><span>${rule.criticalFails ? 'câu điểm liệt mỗi đề, sai là trượt' : 'còn câu điểm liệt'}</span></div></div>
      ${sim ? `<h3 class="facts-h">${ICON.wheel}Sa hình</h3><div class="facts">
        <div class="fact"><b>${sim.exercises.length} bài</b><span>${linked ? 'liên hoàn trên sân' : 'trên sân'}</span></div>
        <div class="fact"><b>${sim.minutes} phút</b><span>tổng thời gian</span></div>
        <div class="fact"><b>${sim.passMark}/${sim.start}</b><span>điểm để đạt</span></div>
        <div class="fact"><b>Đình chỉ</b><span>mắc lỗi đình chỉ là trượt ngay</span></div></div>` : ''}</details>`;
}
