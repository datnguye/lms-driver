const STAGE_SIZE = 20;
/** The same split as business/stages.js: about 20 a stage, the first stages of a section take the extra question. */
function stagesOf(m) {
  const plain = (c) => m.questions.filter((q) => q.chapter === c.id && !q.critical);
  const sections = [
    { name: 'Câu điểm liệt', critical: true, opening: true, questions: m.questions.filter((q) => q.critical) },
    ...m.chapters.flatMap((c, i) => (c.groups
      ? c.groups.map((g) => ({ name: `${c.short}: ${g.short}`, questions: plain(c).filter((q) => q.group === g.id) }))
      : [{ name: c.short, questions: plain(c) }]).map((x) => ({ ...x, critical: false, opening: i === 0 }))),
  ].filter((x) => x.questions.length);
  let no = 0;
  return sections.flatMap((x) => {
    const parts = Math.max(1, Math.round(x.questions.length / STAGE_SIZE));
    const size = Math.floor(x.questions.length / parts); const longer = x.questions.length % parts;
    return Array.from({ length: parts }, (_, i) => { const from = i * size + Math.min(i, longer); return { no: (no += 1), name: x.name, part: i + 1, parts, opening: x.opening, critical: x.critical, ids: x.questions.slice(from, from + size + (i < longer ? 1 : 0)).map((q) => q.id) }; });
  });
}
const stageLeft = (stage) => stage.ids.filter((id) => !S.learned.has(id));
function learnScenario(m, name) {
  const stages = stagesOf(m);
  S.learned = new Set(); S.pickNow = null; S.later = [];
  if (S.history.length) S.seenIds.forEach((id) => { if (id % 9) S.learned.add(id); });
  if (!name.startsWith('learn')) return;
  stages[0].ids.forEach((id) => S.learned.add(id));
  stages[1].ids.slice(0, name === 'learn-done' ? undefined : 7).forEach((id) => S.learned.add(id));
  const q = qById(m, stages[1].ids[7]);
  if (name === 'learn-plain') { const x = qById(m, stages[3].ids[0]); S.pickNow = { id: x.id, n: (x.answer % x.options.length) + 1 }; S.later = [x.id]; return; }
  if (name === 'learn-right') { S.pickNow = { id: q.id, n: q.answer }; S.learned.add(q.id); }
  if (name === 'learn-wrong') { S.pickNow = { id: q.id, n: (q.answer % q.options.length) + 1 }; S.later = [q.id]; }
}
const stageTitle = (st) => `${st.name}${st.parts > 1 ? ` (${st.part}/${st.parts})` : ''}`;
function learnCard(m) {
  const next = stagesOf(m).find((st) => stageLeft(st).length);
  return `<section class="panel" aria-labelledby="h-learn"><h2 id="h-learn">Học từ đầu</h2>
    <p class="muted">${stagesOf(m).length} chặng ngắn đi hết ${m.questions.length} câu, bấm đáp án là biết đúng sai ngay.</p>
    ${meter(S.learned.size, m.questions.length, `Đã học ${S.learned.size}/${m.questions.length} câu`)}<p class="path-state">Đã học <b>${S.learned.size}/${m.questions.length}</b> câu</p>
    <div class="row"><a class="btn ${S.history.length ? '' : 'primary'}" href="#/m/${m.id}/learn${next ? `/${next.no}` : ''}">${ICON.cap}${next ? `Học chặng ${next.no}` : 'Xem các chặng'}</a>${next ? `<a href="#/m/${m.id}/learn">Xem các chặng</a>` : ''}</div>${visualLink(m)}</section>`;
}
function learnView(m) {
  const stages = stagesOf(m);
  const next = stages.find((st) => stageLeft(st).length);
  return `<h1>Học từ đầu · ${esc(m.short)}</h1>
    <p class="lead">Mỗi chặng khoảng ${STAGE_SIZE} câu, không tính giờ. Trả lời đúng là câu đó đã học; câu sai quay lại ở cuối chặng. ${CRITICAL_NOTE(m)}</p>
    <section class="panel learn-top" aria-label="Tiến độ">${meter(S.learned.size, m.questions.length, `Đã học ${S.learned.size}/${m.questions.length} câu`)}<div class="row"><p class="path-state">Đã học <b>${S.learned.size}/${m.questions.length}</b> câu</p>${next ? `<a class="btn primary" href="#/m/${m.id}/learn/${next.no}">${ICON.cap}Học chặng ${next.no}</a>` : `<a class="btn primary" href="#/m/${m.id}/theory">${ICON.play}Vào thi thử</a>`}</div></section>
    <ol class="stage-list panel">${stages.map((st) => {
      const done = st.ids.length - stageLeft(st).length;
      return `<li><a href="#/m/${m.id}/learn/${st.no}"><span class="stage-no">${st.no}</span><span class="stage-name">${esc(stageTitle(st))}</span><span class="${done === st.ids.length ? 'tag ok' : 'muted'}">${done === st.ids.length ? '✓ Xong' : `${done}/${st.ids.length} câu`}</span>${ICON.chev}</a></li>`;
    }).join('')}</ol>`;
}
const CRITICAL_NOTE = (m) => (selectedRule(m).criticalFails ? 'Câu điểm liệt: sai một câu là trượt cả bài thi, dù đủ điểm.' : 'Luật mới bỏ câu điểm liệt, nhưng các câu này vẫn có thể có trong đề.');
function explainHtml(q) {
  return q.explain ? `<div class="explain"><p><b>Vì sao:</b> ${esc(q.explain.why)}</p>${q.explain.tip ? `<p><b>Mẹo nhớ:</b> ${esc(q.explain.tip)}</p>` : ''}${q.explain.source ? `<p class="muted small">Căn cứ: ${esc(q.explain.source)}</p>` : ''}</div>` : '';
}
function stageView(m, no) {
  const stages = stagesOf(m);
  const st = stages[no - 1];
  if (!st) return `<div class="empty">Không có chặng này. <a href="#/m/${m.id}/learn">${ICON.back}Xem các chặng</a></div>`;
  const left = stageLeft(st);
  const done = st.ids.length - left.length;
  const bar = `<div class="learn-bar"><h1>Chặng ${no} · ${esc(stageTitle(st))}</h1><span class="muted">Đã học <b>${done}/${st.ids.length}</b> câu</span></div>${meter(done, st.ids.length, `Đã học ${done}/${st.ids.length} câu của chặng`)}${st.critical ? `<p class="muted" style="margin:8px 0 0">${CRITICAL_NOTE(m)}</p>` : ''}`;
  const now = S.pickNow && st.ids.includes(S.pickNow.id) ? S.pickNow : null;
  if (!left.length && !now) {
    const next = stages.slice(no).find((x) => stageLeft(x).length) ?? stages.find((x) => stageLeft(x).length);
    return `${bar}<section class="panel" style="margin-top:16px" aria-labelledby="h-done"><h2 id="h-done">✓ Xong chặng ${no}</h2><p>Bạn đã trả lời đúng cả ${st.ids.length} câu. Câu từng sai sẽ được ưu tiên trong đề thi thử.</p>
      <div class="row">${next ? `<a class="btn primary" href="#/m/${m.id}/learn/${next.no}">${ICON.cap}Học chặng ${next.no}</a>` : `<a class="btn primary" href="#/m/${m.id}/theory">${ICON.play}Vào thi thử</a>`}<a class="btn" href="#/m/${m.id}/learn">${ICON.back}Xem các chặng</a></div></section>`;
  }
  const q = qById(m, now?.id ?? left.find((id) => !S.later.includes(id)) ?? S.later.find((id) => left.includes(id)));
  const right = now?.n === q.answer;
  return `${bar}<section class="panel" style="margin-top:16px" aria-label="Câu ${q.id}">
      <div class="row q-tags"><span class="tag">Câu ${q.id}</span>${q.critical && selectedRule(m).criticalFails ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}${askBtn(q.id)}</div>
      ${questionHtml(m, q, '')}${now ? optionsHtml(m, q, now.n, 'review') : `<fieldset class="options"><legend class="sr-only">Chọn đáp án câu ${q.id}</legend>${q.options.map((o, i) => `<button class="option drill" data-learn="${q.id}" data-n="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(o)}</span></button>`).join('')}</fieldset>`}
      ${now ? `<div class="reh-verdict ${right ? '' : 'bad'}"><p><b>${right ? '✓ Đúng' : `✕ Sai, đáp án đúng là ${q.answer}`}</b>${right ? '' : ' · câu này quay lại ở cuối chặng'}</p>${explainHtml(q)}${right || q.explain ? '' : `<p><a class="btn" href="${esc(askGoogleUrl(m, q, now.n))}" target="_blank" rel="noopener noreferrer" aria-label="Hỏi Google vì sao sai (mở tab mới)">${ICON.spark}Hỏi Google</a></p>`}<button class="primary" id="learn-next">${left.length ? 'Câu tiếp theo' : 'Xong chặng'}${ICON.chev}</button></div>` : ''}</section>`;
}


function examItems(m, kind) {
  const rule = selectedRule(m);
  if (kind === 'theory') return [{ label: 'Làm gì', text: `${rule.questions} câu trắc nghiệm trong ${rule.minutes} phút.` }, { label: 'Đạt khi', text: `Đúng từ ${rule.passMark}/${rule.questions} câu${rule.criticalFails ? '. Sai câu điểm liệt là trượt, dù đủ điểm' : ', không còn câu điểm liệt'}.` }];
  const sim = ruleById(m.simulator, rule.id);
  return [{ label: 'Làm gì', text: `Lái ${sim.exercises.length} bài liên hoàn trong ${sim.minutes} phút. Xe tự chấm, bắt đầu ${sim.start} điểm.` }, { label: 'Đạt khi', text: `Còn từ ${sim.passMark}/${sim.start} điểm.` }];
}
function journeyView(m) {
  if (!m.journey) return `<div class="empty">Module này chưa có lộ trình. <a href="#/m/${m.id}">${ICON.back}Về ${esc(m.short)}</a></div>`;
  const rule = selectedRule(m);
  const asOf = rule.effective > S.today ? rule.effective : S.today;
  const items = (st) => [...(st.exam ? examItems(m, st.exam) : []), ...st.items].filter((x) => (!x.until || x.until >= asOf) && !(x.from > asOf && m.rules.some((r) => r.effective === x.from)));
  const practice = { theory: [ICON.book, 'Luyện thi lý thuyết', 'theory'], sim: [ICON.wheel, 'Học và diễn tập sa hình', 'sim'] };
  return `<h1>Lộ trình lấy bằng ${esc(m.short)}</h1>
    <p class="lead">${m.journey.steps.length} bước, từ lúc chưa đăng ký học tới khi cầm bằng. Bấm từng bước để xem chi tiết.</p>
    ${upcomingNotice(m)}
    ${rulePick(m)}
    ${m.journey.timeline ? `<section aria-labelledby="h-timeline"><h2 id="h-timeline" class="section-h">Từ lúc học tới ngày thi</h2>
    <ol class="timeline">${m.journey.timeline.map((x) => `<li><b>${esc(x.label)}</b>${x.span ? ` <span class="tag span">${esc(x.span)}</span>` : ''}<p class="muted">${esc(x.text)}</p></li>`).join('')}</ol></section>` : ''}
    <ol class="journey">${m.journey.steps.map((st, i) => `<li><details class="panel guide-card" ${(S.openSteps ?? [0]).includes(i) ? 'open' : ''}><summary><span class="stage-no">${i + 1}</span><span><b>${esc(st.title)}</b><span class="muted">${esc(st.summary)}</span></span>${ICON.down}</summary>
      <dl>${items(st).map((x) => `<dt>${esc(x.label)}${x.from > asOf ? `<span class="tag">◷ Từ ${fmtDate(x.from)}</span>` : ''}</dt><dd>${esc(x.text)}</dd>`).join('')}
      ${st.exam === 'sim' ? `<dt>Từng bài thi</dt><dd><ol class="exam-list">${ruleById(m.simulator, rule.id).exercises.map((e) => `<li><a href="#/m/${m.id}/sim/${e.no}">${esc(e.name)}</a></li>`).join('')}</ol></dd>` : ''}</dl>
      <div class="step-foot">${practice[st.exam] ? `<div class="row"><a class="btn" href="#/m/${m.id}/${practice[st.exam][2]}">${practice[st.exam][0]}${practice[st.exam][1]}</a></div>` : ''}<p class="muted small">Căn cứ: ${esc(st.source)}</p></div></details></li>`).join('')}</ol>
    <p class="muted">Kiểm chứng ngày ${fmtDate(m.journey.checked)}. Lệ phí và thủ tục có thể đổi: hỏi lại trường trước khi đóng tiền.</p>
    <div class="row">${m.day ? `<a class="btn" href="#/m/${m.id}/day">${ICON.calendar}Chuẩn bị ngày thi</a>` : ''}<a class="btn" href="#/m/${m.id}">${ICON.back}Về ${esc(m.short)}</a></div>`;
}
