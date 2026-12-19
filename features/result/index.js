import { score } from '../../core/business/exam.js';
import { ruleById } from '../../core/business/progress.js';
import { $, announce, openDialog, plainKey, route } from '../../core/presentation/dom.js';
import { theoryTrail } from '../../core/presentation/views.js';
import { fitPage } from '../exam/fit.js';
import { sharePicture, shareSummary } from './share.js';
import { resultView, reviewIndexes, reviewView } from './view.js';

const onReview = () => route()[2] === 'h' && route()[4] === 'review';

function reviewMove({ ui, progress, render }, m, step) {
  const exam = progress.attempt(m, route()[3]);
  if (!exam) return;
  const shown = reviewIndexes(ui, score(ruleById(m, exam.rule), m.questions, exam));
  const pos = Math.max(0, shown.indexOf(ui.reviewAt));
  ui.reviewAt = shown[Math.min(shown.length - 1, Math.max(0, pos + step))];
  render();
  $(step < 0 ? 'rv-prev' : 'rv-next')?.focus();
  announce(`Câu ${ui.reviewAt + 1}/${exam.ids.length}`);
}

function shareResult({ ctx, ui, progress }, m) {
  const exam = progress.attempt(m, route()[3]);
  if (!exam) return;
  sharePicture(shareSummary(m, exam, ctx.catalog.site)).then(({ file, html, focusId }) => {
    if ($('dlg').open || route()[2] !== 'h') return;
    ui.shareFile = file;
    openDialog(html, focusId, 'share');
  });
}

/** Kết quả `#/m/<id>/h/<lần thi>` and Xem lại bài `…/review`. */
export default {
  routes: ['m/h'],
  css: new URL('style.css', import.meta.url).href,
  boot({ ui }) { Object.assign(ui, { reviewAt: 0, onlyWrong: false }); },
  crumbs: (ctx, m, [, , , , sub]) => theoryTrail(m, sub === 'review' ? 'Xem lại bài' : 'Kết quả'),
  view({ ctx, progress }, m, [, , , arg, sub]) {
    const review = sub === 'review';
    return { html: (review ? reviewView : resultView)(ctx, m, arg), kind: review ? 'review' : 'result', fitted: review && Boolean(progress.attempt(m, arg)) };
  },
  rendered: fitPage,
  onClick(app, t) {
    const { ui, render } = app;
    const m = app.module();
    if (t.dataset.review) Object.assign(ui, { reviewAt: Number(t.dataset.review), onlyWrong: t.dataset.onlyWrong === 'true' });
    else if (t.dataset.goto && route()[2] === 'h') { ui.reviewAt = Number(t.dataset.goto); render(); document.querySelector(`[data-goto="${t.dataset.goto}"]`)?.focus(); }
    else if (t.id === 'only-wrong') { ui.onlyWrong = !ui.onlyWrong; render(); $('only-wrong').focus(); }
    else if (t.id === 'rv-prev' || t.id === 'rv-next') reviewMove(app, m, t.id === 'rv-next' ? 1 : -1);
    else if (t.id === 'share-result') shareResult(app, m);
    else return false;
    return true;
  },
  onKey(app, event) {
    const m = app.module();
    if (!m || !plainKey(event) || !onReview() || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    reviewMove(app, m, event.key === 'ArrowLeft' ? -1 : 1);
  },
};
