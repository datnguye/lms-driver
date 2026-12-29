import { $, announce, openDialog, route } from '../../core/presentation/dom.js';
import { theoryTrail } from '../../core/presentation/views.js';
import { jumpDialog, studyPage, studyQuestions, studyView } from './view.js';

/** Ôn tập: the question at the top of the screen, under the sticky bar. */
function studyTop() {
  const below = (document.querySelector('.study-head')?.getBoundingClientRect().bottom ?? 0) + 8;
  const items = [...document.querySelectorAll('.study-list > li')];
  return Math.max(0, items.findIndex((li) => li.getBoundingClientRect().bottom > below));
}

let studyFrame = 0;

/** Keep Câu i/n and the Chỗ đang đọc in step with scrolling; the first question is not kept. */
function trackStudy({ progress, module }) {
  studyFrame = 0;
  const items = document.querySelectorAll('.study-list > li');
  if (!items.length) return;
  const m = module();
  const at = studyTop();
  $('study-at').textContent = `Câu ${at + 1}/${items.length}`;
  const page = studyPage(route()[3], route()[4]);
  const id = at ? Number(items[at].dataset.q) : null;
  if (progress.studyAt(m, page) !== id) progress.studyAt(m, page, id);
}

/** Đến câu: the question `id` of the bank, here when it is on this page, else on its chapter's page (the critical list keeps a critical one). */
function jumpTo({ ui }, m, id) {
  const here = $(`sq-${id}`);
  if (here) { showStudy(here); return; }
  const q = m.questions.find((x) => x.id === id);
  ui.studyJump = id;
  location.hash = `#/m/${m.id}/study/${q.chapter}`;
}

/** Đến câu: open the box on the question being read. */
function openJump(m) {
  const items = [...document.querySelectorAll('.study-list > li')];
  const current = Number(items[studyTop()]?.dataset.q);
  openDialog(jumpDialog(m, studyQuestions(m, route()[3], route()[4]), current), 'study-go', 'jump');
  const cell = document.querySelector('.jump-grid .current');
  const grid = cell.closest('.jump-grid');
  grid.scrollTop = cell.offsetTop - grid.offsetTop - grid.clientHeight / 2;
}

/** The number typed in Đến câu: go there, or say why not in the box. */
function submitJump(app, m) {
  const id = Number($('study-go').value.trim());
  if (Number.isInteger(id) && m.questions.some((q) => q.id === id)) { $('dlg').close(); jumpTo(app, m, id); return; }
  $('study-go').setAttribute('aria-invalid', 'true');
  $('study-go-err').textContent = `Không có câu ${$('study-go').value.trim() || 'nào'}: bộ có câu 1 tới ${m.questions.length}.`;
  $('study-go').focus();
}

/** Bring `li` to just under the sticky head. */
function alignStudy(li) {
  li.scrollIntoView({ block: 'start' });
  scrollBy(0, li.getBoundingClientRect().top - document.querySelector('.study-head').getBoundingClientRect().bottom - 4);
}

/** Pictures above `li` still loading: they would push it down, so align again once they are in. */
const picturesAbove = (li) => [...document.querySelectorAll('.study-list img')].filter((img) => !img.complete && li.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_PRECEDING);

/** Scroll `li` to just under the sticky head, focus and mark it. */
function showStudy(li) {
  alignStudy(li);
  const loading = picturesAbove(li);
  if (loading.length) Promise.allSettled(loading.map((img) => img.decode())).then(() => { if (document.activeElement === li) alignStudy(li); });
  li.tabIndex = -1;
  li.focus({ preventScroll: true });
  li.classList.remove('jumped');
  requestAnimationFrame(() => li.classList.add('jumped'));
  announce(`Câu ${li.dataset.q}`);
}

/** Back where the learner was reading, or at the question Đến câu went for; then Câu i/n. */
function rendered(app) {
  const { ui, progress, module } = app;
  document.querySelectorAll('.study-head [aria-current]').forEach((chip) => chip.scrollIntoView({ block: 'nearest', inline: 'center' }));
  const resume = $('study-resume') && !ui.studyResumed && document.querySelector(`#sq-${progress.studyAt(module(), studyPage(route()[3], route()[4]))}`);
  if (resume) {
    ui.studyResumed = true;
    resume.scrollIntoView({ block: 'start' });
    scrollBy(0, resume.getBoundingClientRect().top - document.querySelector('.study-head').getBoundingClientRect().bottom - 4);
  }
  const jumped = ui.studyJump && $(`sq-${ui.studyJump}`);
  ui.studyJump = null;
  if (jumped) { ui.studyResumed = true; showStudy(jumped); }
  if (document.querySelector('.study-list')) trackStudy(app);
}

function toggleReveal({ ui, render }, button) {
  const id = Number(button.dataset.reveal);
  if (ui.reveal.has(id)) ui.reveal.delete(id);
  else ui.reveal.add(id);
  render();
  document.querySelector(`[data-reveal="${id}"]`).focus();
}

function revealAll({ ui, render }, m) {
  const ids = studyQuestions(m, route()[3], route()[4]).map((q) => q.id);
  ui.reveal = ids.every((id) => ui.reveal.has(id)) ? new Set() : new Set(ids);
  render();
  $('reveal-all').focus();
}

/** Ôn tập `#/m/<id>/study/<chương>`, `…/<nhóm>` and `…/critical`: every question with its answer behind Hiện đáp án, Đến câu, and the place kept. */
export default {
  routes: ['m/study'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ reveal: new Set(), studyResumed: false }),
  boot(app) {
    app.ui.studyJump = null;
    window.addEventListener('scroll', () => { studyFrame ||= requestAnimationFrame(() => trackStudy(app)); }, { passive: true });
  },
  crumbs: (ctx, m) => theoryTrail(m, 'Ôn tập'),
  view: ({ ctx }, m, [, , , arg, sub]) => ({ html: studyView(ctx, m, arg, sub), empty: !studyQuestions(m, arg).length }),
  rendered,
  ownsScroll: ({ ui }) => ui.studyResumed,
  ownsFocus: () => Boolean(document.activeElement?.closest('.study-list')),
  onClick(app, t) {
    const m = app.module();
    if (t.id === 'study-top') { app.progress.studyAt(m, studyPage(route()[3], route()[4]), null); $('study-resume')?.remove(); scrollTo({ top: 0 }); $('main').focus({ preventScroll: true }); }
    else if (t.dataset.reveal) toggleReveal(app, t);
    else if (t.id === 'study-pos') openJump(m);
    else if (t.dataset.jump) { $('dlg').close(); jumpTo(app, m, Number(t.dataset.jump)); }
    else if (t.id === 'reveal-all') revealAll(app, m);
    else return false;
    return true;
  },
  onSubmit(app, t, event) {
    if (t.id !== 'study-jump') return false;
    event.preventDefault();
    submitJump(app, app.module());
    return true;
  },
};
