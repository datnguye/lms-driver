import { questionOf } from '../../core/business/exam.js';
import { $, announce } from '../../core/presentation/dom.js';
import { theoryTrail } from '../../core/presentation/views.js';
import { weakView } from './view.js';

function drill({ ui, progress, render }, m, id, choice) {
  const outcome = progress.practise(m, id, choice);
  if (!outcome) return;
  const mastered = progress.weak(m).missed.find((row) => row.question.id === id)?.mastered ?? false;
  ui.drill[id] = { chosen: choice, mastered };
  render();
  ($('weak-next') ?? $('drill-again') ?? document.querySelector(`#qt-${id}`))?.focus();
  announce(outcome.right ? `Đúng${mastered ? ', đã thuộc' : ''}` : `Sai, đáp án đúng là ${questionOf(m, id).answer}`);
}

/** Câu hay sai `#/m/<id>/weak`: the questions missed, drilled one at a time in the order they were on arrival. */
export default {
  routes: ['m/weak'],
  ui: () => ({ weakIds: null, weakAt: 0, drill: {} }),
  crumbs: (ctx, m) => theoryTrail(m, 'Câu hay sai'),
  view({ ctx, ui, progress }, m) {
    ui.weakIds ??= progress.weak(m).questions.map((row) => row.question.id);
    return weakView(ctx, m);
  },
  onClick(app, t) {
    const { ui, render } = app;
    if (t.dataset.drill) drill(app, app.module(), Number(t.dataset.drill), Number(t.dataset.n));
    else if (t.id === 'drill-reset' || t.id === 'drill-again') { Object.assign(ui, { drill: {}, weakAt: 0 }); render(); $('drill-reset').focus(); }
    else if (t.id === 'weak-next') { ui.weakAt += 1; render(); document.querySelector('.weak-drill .q-text')?.focus(); }
    else return false;
    return true;
  },
};
