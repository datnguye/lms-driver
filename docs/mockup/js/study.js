function studyView(m, key, groupId) {
  const critical = key === 'critical';
  const chapter = m.chapters.find((c) => String(c.id) === key);
  if (!critical && !chapter) return `<div class="empty">Không có chương này. <a href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a></div>`;
  const groups = chapter?.groups ?? [];
  const group = groups.find((g) => g.id === groupId);
  const qs = m.questions.filter((q) => (critical ? q.critical : q.chapter === chapter.id) && (!group || q.group === group.id));
  const title = critical ? 'Câu điểm liệt' : (group ? `${chapter.short}: ${group.short}` : chapter.short);
  const resume = S.studyResume?.route === S.route ? S.studyResume.id : null;
  return `<div class="exam-bar study-head"><div class="row"><h1>Ôn tập · ${esc(title)}</h1><button class="study-pos" id="study-pos" aria-haspopup="dialog">${ICON.search}<span id="study-at" aria-live="off">Câu 1/${qs.length}</span><span class="sr-only">, đến câu khác</span></button><button id="reveal-all">${S.study.reveal.size ? `${ICON.eyeOff}<span class="lbl">Ẩn mọi đáp án</span>` : `${ICON.eye}<span class="lbl">Hiện mọi đáp án</span>`}</button></div>
    <nav class="chips nav-wrap" aria-label="Chương">${m.chapters.map((c) => `<a class="btn" href="#/m/${m.id}/study/${c.id}" ${chapter && chapter.id === c.id ? 'aria-current="page" style="border-color:var(--accent)"' : ''}>${esc(c.short)}</a>`).join('')}<a class="btn" href="#/m/${m.id}/study/critical" ${critical ? 'aria-current="page" style="border-color:var(--accent)"' : ''}>⚠ Điểm liệt</a></nav>${groups.length ? `<nav class="chips nav-wrap" aria-label="Nhóm">${[{ short: 'Mọi nhóm' }, ...groups].map((g) => `<a class="btn" href="#/m/${m.id}/study/${chapter.id}${g.id ? `/${g.id}` : ''}" ${g.id === group?.id ? 'aria-current="page" style="border-color:var(--accent)"' : ''}>${esc(g.short)}</a>`).join('')}</nav>` : ''}</div>
    ${critical ? '' : `<p class="muted">${esc(chapter.name)}${group ? ` · ${esc(group.name ?? group.short)}` : ''}</p>${visualLink(m, chapter.id)}`}
    <ol class="study-list panel">${qs.map((q, i) => {
      const shown = S.study.reveal.has(q.id);
      return `<li id="sq-${q.id}" data-q="${q.id}">${q.id === resume ? `<p class="notice resume" role="status">Đang đọc tiếp từ câu ${resume} <button class="btn-sm" id="study-top">${ICON.up}Về đầu chương</button></p>` : ''}<div class="row q-tags"><span class="tag">Câu ${q.id}</span>${q.critical && shown && !critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}${askBtn(q.id)}</div>
        ${questionHtml(m, q, '')}${optionsHtml(m, q, null, shown ? 'review' : 'study')}${shown ? explainHtml(q) : ''}
        <button data-reveal="${q.id}" aria-expanded="${shown}" style="margin-top:10px">${shown ? `${ICON.eyeOff}Ẩn đáp án` : `${ICON.eye}Hiện đáp án`}</button></li>`;
    }).join('')}</ol>${adSlot()}`;
}

/** Phones review as one scrolling page (as the app does), so the review is not a fitted exam page there. */
const PHONE = matchMedia('(max-width: 520px)');
PHONE.addEventListener('change', () => { if (S.route.endsWith('/review')) render(); });
/** Phân tích: readiness, the score chart, accuracy by chapter and time, all from this browser's progress for the selected rule. */
