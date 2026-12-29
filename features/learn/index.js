import { questionOf } from '../../core/business/exam.js';
import { esc } from '../../core/presentation/format.js';
import { $, announce, plainKey, route } from '../../core/presentation/dom.js';
import { theoryTrail, trail } from '../../core/presentation/views.js';
import { journeyView, learnView, stageView } from './learn-page.js';

/** The Lộ trình steps open now, so a re-render keeps them; a fresh visit opens the first. */
function keepOpenSteps({ ui }) {
  const steps = [...document.querySelectorAll('.journey details')];
  ui.openSteps = ui.openSteps && steps.length ? steps.flatMap((step, i) => (step.open ? [i] : [])) : [0];
}

/** Answer a Học từ đầu question: it locks, says whether it was right, and the way on gets the focus. */
function learn({ ui, progress, render }, m, id, choice) {
  const outcome = progress.practise(m, id, choice);
  if (!outcome) return;
  ui.learn = { id, chosen: choice };
  render();
  $('learn-next').focus();
  announce(outcome.right ? 'Đúng' : `Sai, đáp án đúng là ${questionOf(m, id).answer}`);
}

function learnNext({ ui, render }) {
  ui.learn = null;
  render();
  (document.querySelector('.q-text') ?? $('h-done')).focus();
}

/** Học từ đầu `#/m/<id>/learn`, a stage `…/learn/<n>`, and Lộ trình lấy bằng `#/m/<id>/journey`. */
export default {
  routes: ['m/learn', 'm/journey'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ learn: null, openSteps: null }),
  beforeRender: keepOpenSteps,
  crumbs(ctx, m, [, , page, arg]) {
    if (page === 'journey') return trail(m, 'Lộ trình lấy bằng');
    return arg ? trail(m, `Chặng ${esc(arg)}`, [`#/m/${m.id}/learn`, 'Học từ đầu']) : theoryTrail(m, 'Học từ đầu');
  },
  view({ ctx }, m, [, , page, arg]) {
    if (page === 'journey') return journeyView(ctx, m);
    return arg ? stageView(ctx, m, Number(arg)) : learnView(ctx, m);
  },
  onClick(app, t) {
    if (t.dataset.learn) learn(app, app.module(), Number(t.dataset.learn), Number(t.dataset.n));
    else if (t.id === 'learn-next') learnNext(app);
    else return false;
    return true;
  },
  onChange({ progress, module }, t) {
    if (!t.dataset.check) return false;
    progress.check(module(), t.dataset.check, t.checked);
    return true;
  },
  onKey({ module }, event) {
    if (!module() || !plainKey(event) || route()[2] !== 'learn') return;
    document.querySelector(`[data-learn][data-n="${CSS.escape(event.key)}"]`)?.click();
  },
};
