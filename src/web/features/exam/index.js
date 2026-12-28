import { mmss } from '../../core/presentation/format.js';
import { $, announce, openDialog, plainKey, reduceMotion, route } from '../../core/presentation/dom.js';
import { attemptHref, theoryTrail } from '../../core/presentation/views.js';
import { swipeStep } from './business/swipe.js';
import { fitPage, fitQuestion } from './fit.js';
import { examView, flagLabel, leaveDialog, navGrid, submitDialog } from './view.js';

/** The module whose exam is running on this page, if any. */
function runningHere({ progress, module }) {
  const m = module();
  return m && route()[2] === 'exam' && progress.running(m) ? m : null;
}

/** Thi đề mới; or Nhận lời thách: the exam of a Thi cùng đề link (`readDuel()`). */
export function startExam({ ui, progress, go }, m, duel = null) {
  progress.start(m, duel);
  Object.assign(ui, { onlyWrong: false, reviewAt: 0, warned: false });
  go(`#/m/${m.id}/exam`);
}

function submitExam({ progress, go }, m) {
  const exam = progress.submit(m) ?? progress.exam(m);
  go(exam ? attemptHref(m, exam) : `#/m/${m.id}/theory`, 'h-verdict');
}

/** True while the exam may still change; submits and shows the result when time ran out. */
function stillRunning({ progress, go, render }, m) {
  const status = progress.guard(m);
  if (status === 'running') return true;
  if (status === 'expired') {
    go(attemptHref(m, progress.exam(m)), 'h-verdict');
    announce('Hết giờ, bài đã được nộp');
  } else render();
  return false;
}

/** Refresh only what an answer or a flag changes: the options, the counter and the current cell; no re-render, no refit. */
function patchExam(m, exam) {
  const id = exam.ids[exam.current];
  document.querySelectorAll('.q-body .option').forEach((option, i) => {
    const chosen = exam.answers[id] === i + 1;
    option.classList.toggle('chosen', chosen);
    option.querySelector('input').checked = chosen;
  });
  $('answered').textContent = `${exam.ids.filter((x) => exam.answers[x]).length}/${exam.ids.length}`;
  const focused = document.activeElement?.dataset?.goto;
  const grid = document.createElement('div');
  grid.innerHTML = navGrid(m, exam, 'exam');
  document.querySelector('.nav-grid').replaceWith(grid.firstElementChild);
  if (focused) document.querySelector(`[data-goto="${focused}"]`)?.focus();
  const flagged = exam.flagged.includes(id);
  $('flag').setAttribute('aria-pressed', String(flagged));
  $('flag').innerHTML = flagLabel(flagged);
}

function answer(app, m, choice) {
  if (!stillRunning(app, m)) return;
  const exam = app.progress.answer(m, choice);
  if (!exam) return;
  patchExam(m, exam);
  announce(`Đã chọn đáp án ${choice} cho câu ${exam.current + 1}`);
}

function move(app, m, index, focusSelector) {
  if (!stillRunning(app, m)) return;
  const exam = app.progress.moveTo(m, index);
  if (!exam) return;
  app.render();
  announce(`Câu ${index + 1}/${exam.ids.length}`);
  (document.querySelector(focusSelector) ?? document.querySelector('.q-text'))?.focus();
}

function tick(app) {
  const m = runningHere(app);
  if (!m) return;
  const left = app.progress.secondsLeft(m, app.progress.running(m));
  if (left <= 0) {
    if ($('dlg').open) $('dlg').close();
    stillRunning(app, m);
    return;
  }
  const timer = document.querySelector('.timer');
  timer.textContent = `⏱ ${mmss(left)}`;
  timer.classList.toggle('low', left <= 60);
  timer.setAttribute('aria-label', `Thời gian còn lại ${mmss(left)}`);
  if (left <= 60 && !app.ui.warned) { app.ui.warned = true; announce('Còn 1 phút'); }
}

let swipeFrom = null;

/** One finger down on the question, on a page that is not pinch-zoomed, may start a swipe; a second finger calls it off. */
function onTouchStart(event) {
  const [touch] = event.touches;
  const starts = event.touches.length === 1 && window.visualViewport.scale <= 1.01 && event.target.closest('.q-body');
  swipeFrom = starts ? { x: touch.clientX, y: touch.clientY } : null;
}

function onTouchEnd(app, event) {
  const from = swipeFrom;
  swipeFrom = null;
  const m = from && runningHere(app);
  if (!m) return;
  const [touch] = event.changedTouches;
  const step = swipeStep(from, { x: touch.clientX, y: touch.clientY }, window.innerWidth);
  if (step) move(app, m, app.progress.running(m).current + step, step > 0 ? '#next' : '#prev');
}

/** Thi thử `#/m/<id>/exam`: the running exam, its timer, keys, swipes, and the guard on leaving it. */
export default {
  routes: ['m/exam'],
  css: new URL('style.css', import.meta.url).href,
  boot(app) {
    app.ui.warned = false;
    window.addEventListener('resize', fitQuestion);
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchend', (event) => onTouchEnd(app, event));
    document.addEventListener('touchcancel', () => { swipeFrom = null; });
  },
  start(app) {
    for (const { module, exam } of app.progress.submitExpired(app.ctx.catalog.modules)) {
      if (route()[1] === module.id && route()[2] === 'exam') history.replaceState(null, '', attemptHref(module, exam));
    }
    setInterval(() => tick(app), 1000);
  },
  crumbs: (ctx, m) => theoryTrail(m, 'Thi thử'),
  view: ({ ctx, progress }, m) => ({ html: examView(ctx, m), fitted: Boolean(progress.running(m)) }),
  rendered: fitPage,
  guardLink(app, t, event) {
    if (!runningHere(app) || t.closest('dialog')) return false;
    event.preventDefault();
    openDialog(leaveDialog(t.getAttribute('href')));
    return true;
  },
  busy: (app) => Boolean(runningHere(app)),
  onClick(app, t) {
    const m = app.module();
    if (t.id === 'more-below') document.querySelector('.q-body .option:last-child')?.scrollIntoView({ block: 'end', behavior: reduceMotion() ? 'auto' : 'smooth' });
    else if (t.id === 'start-exam') startExam(app, m);
    else if (t.id === 'prev' || t.id === 'next') { const exam = app.progress.running(m); if (exam) move(app, m, exam.current + (t.id === 'next' ? 1 : -1), `#${t.id}`); else app.render(); }
    else if (t.id === 'flag') { if (stillRunning(app, m)) patchExam(m, app.progress.toggleFlag(m)); }
    else if (t.dataset.goto && route()[2] !== 'h') move(app, m, Number(t.dataset.goto), `[data-goto="${t.dataset.goto}"]`);
    else if (t.id === 'submit') { if (stillRunning(app, m)) openDialog(submitDialog(app.ctx, m, app.progress.running(m))); }
    else if (t.id === 'dlg-submit') { $('dlg').close(); submitExam(app, m); }
    else return false;
    return true;
  },
  onChange(app, t) {
    if (!t.dataset.answer || route()[2] !== 'exam') return false;
    answer(app, app.module(), Number(t.dataset.answer));
    return true;
  },
  onKey(app, event) {
    const m = app.module();
    if (!m || !plainKey(event)) return;
    const exam = app.progress.running(m);
    if (!exam) return;
    if (/^[1-9]$/.test(event.key)) { event.preventDefault(); answer(app, m, Number(event.key)); }
    else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(app, m, exam.current + (event.key === 'ArrowRight' ? 1 : -1), event.key === 'ArrowRight' ? '#next' : '#prev'); }
    else if (event.key.toLowerCase() === 'f') $('flag').click();
  },
};
