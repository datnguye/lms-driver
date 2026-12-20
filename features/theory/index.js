import { $, announce, openDialog } from '../../core/presentation/dom.js';
import { theoryTrail } from '../../core/presentation/views.js';
import { HISTORY_MORE, HISTORY_PAGE, clearDialog, theoryView } from './view.js';

function showMoreHistory({ ui, progress, render }, m) {
  const from = ui.historyShown;
  ui.historyShown += HISTORY_MORE;
  render();
  (document.querySelectorAll('[aria-labelledby="h-hist"] .table-wrap tbody tr')[from]?.querySelector('a') ?? $('clear-history')).focus();
  const total = progress.history(m).length;
  announce(`Đang hiện ${Math.min(ui.historyShown, total)}/${total} lần thi`);
}

function clearHistory({ progress, render }, m) {
  const exams = progress.history(m).length;
  progress.clearHistory(m);
  $('dlg').close();
  render();
  $('h-hist').focus();
  announce(exams ? 'Đã xóa lịch sử thi' : 'Đã xóa tiến độ học');
}

/** Lý thuyết `#/m/<id>/theory`: the mock exam, weak questions, history and the chapters. */
export default {
  routes: ['m/theory'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ historyShown: HISTORY_PAGE }),
  crumbs: (ctx, m) => theoryTrail(m, ''),
  view: ({ ctx }, m) => theoryView(ctx, m),
  onClick(app, t) {
    const m = app.module();
    if (t.id === 'history-more') showMoreHistory(app, m);
    else if (t.id === 'clear-history') openDialog(clearDialog(app.progress.history(m).length));
    else if (t.id === 'dlg-clear') clearHistory(app, m);
    else return false;
    return true;
  },
};
