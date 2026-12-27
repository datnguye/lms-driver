import { ICON, askFriendButton, esc } from '../../core/presentation/format.js';
import { visualLink } from '../visual/view.js';
import { dialogButtons, explainHtml, optionsHtml, questionHtml } from '../../core/presentation/views.js';

/** The page a study position is kept under: the chapter (or `critical`), and its group when one is open. */
export const studyPage = (key, groupId) => (groupId ? `${key}/${groupId}` : key);

const studyGroup = (m, key, groupId) => m.chapters.find((c) => String(c.id) === key)?.groups?.find((g) => g.id === groupId);

/** The questions of a chapter, of one of its groups, or the critical ones; an unknown group means the whole chapter. */
export function studyQuestions(m, key, groupId) {
  const group = studyGroup(m, key, groupId);
  return m.questions.filter((q) => (key === 'critical' ? q.critical : String(q.chapter) === key && (!group || q.group === group.id)));
}

export function studyView(ctx, m, key, groupId) {
  const critical = key === 'critical';
  const chapter = m.chapters.find((c) => String(c.id) === key);
  if (!critical && !chapter) return `<div class="empty">Không có chương này. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const questions = studyQuestions(m, key, groupId);
  const group = studyGroup(m, key, groupId);
  const { reveal } = ctx.ui;
  const resume = ctx.progress.studyAt(m, studyPage(key, groupId));
  const current = (here) => (here ? 'aria-current="page" style="border-color:var(--accent)"' : '');
  return `<div class="exam-bar study-head"><div class="row"><h1>Ôn tập · ${esc(critical ? 'Câu điểm liệt' : chapter.short)}</h1><button class="study-pos" id="study-pos" aria-haspopup="dialog">${ICON.search}<span id="study-at" aria-live="off">Câu 1/${questions.length}</span><span class="sr-only">, đến câu khác</span></button><button id="reveal-all">${questions.every((q) => reveal.has(q.id)) ? `${ICON.eyeOff}<span class="lbl">Ẩn mọi đáp án</span>` : `${ICON.eye}<span class="lbl">Hiện mọi đáp án</span>`}</button></div>
    <nav class="chips" aria-label="Chương">${m.chapters.map((c) => `<a class="btn" href="#/m/${m.id}/study/${c.id}" ${current(chapter === c)}>${esc(c.short)}</a>`).join('')}<a class="btn" href="#/m/${m.id}/study/critical" ${current(critical)}>⚠ Điểm liệt</a></nav>${chapter?.groups ? `<nav class="chips" aria-label="Nhóm"><a class="btn" href="#/m/${m.id}/study/${chapter.id}" ${current(!group)}>Mọi nhóm</a>${chapter.groups.map((g) => `<a class="btn" href="#/m/${m.id}/study/${chapter.id}/${esc(g.id)}" ${current(g === group)}>${esc(g.short)}</a>`).join('')}</nav>` : ''}</div>
    ${critical ? '' : `<p class="muted">${esc(group?.name ?? chapter.name)}</p>${visualLink(m, chapter.id)}`}
    <ol class="study-list panel">${questions.map((q) => {
      const shown = reveal.has(q.id);
      return `<li id="sq-${q.id}" data-q="${q.id}">${q.id === resume ? `<p class="notice row" id="study-resume" role="note">Đang đọc tiếp từ câu ${resume} <button id="study-top">${ICON.up}Về đầu chương</button></p>` : ''}<div class="row q-tags"><span class="tag">Câu ${q.id}</span>${q.critical && shown && !critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}${askFriendButton(q.id)}</div>
        ${questionHtml(ctx, m, q, '')}${optionsHtml(q, null, shown ? 'review' : 'study')}${shown ? explainHtml(q) : ''}
        <button data-reveal="${q.id}" aria-expanded="${shown}" style="margin-top:10px">${shown ? `${ICON.eyeOff}Ẩn đáp án` : `${ICON.eye}Hiện đáp án`}</button></li>`;
    }).join('')}</ol>`;
}

/** Đến câu: a number of the bank, or a tap on one of this page's questions (`current` marked). */
export function jumpDialog(m, questions, current) {
  return `<h2 id="dlg-title">Đến câu</h2>
    <form class="jump-form" id="study-jump" novalidate><input id="study-go" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="go" autocomplete="off" placeholder="Số câu, 1–${m.questions.length}" aria-label="Số câu trong bộ, 1 đến ${m.questions.length}" aria-describedby="study-go-err"><button class="primary" aria-label="Đến câu">${ICON.right}</button></form>
    <p class="jump-err" id="study-go-err" role="alert"></p>
    <p class="muted small">Hoặc chạm một câu của trang này:</p>
    <ol class="nav-grid jump-grid">${questions.map((q) => `<li><button data-jump="${q.id}"${q.id === current ? ' class="current" aria-current="true"' : ''}>${q.id}</button></li>`).join('')}</ol>
    ${dialogButtons(`<button id="dlg-cancel">${ICON.close}Đóng</button>`, '')}`;
}
