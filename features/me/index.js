import { $, announce } from '../../core/presentation/dom.js';
import { TOP_CRUMB, here } from '../../core/presentation/views.js';
import { mePage, privacyView } from './me-page.js';

/** Sao lưu: the backup as a JSON file named after today. */
function downloadBackup({ services, progress }) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(services.backup())], { type: 'application/json' }));
  link.download = `on-thi-bang-lai-${progress.today()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
}

/** Khôi phục: merge the chosen file and say what it added, or that it was not a backup. */
async function restoreBackup({ ui, services, render }, file) {
  const text = await file.text();
  ui.restored = services.restore(text) ?? 'bad';
  render();
  $('restore-result').focus();
  announce($('restore-result').textContent);
}

/** Cá nhân `#/me` (Phân tích of every class, Sao lưu, Khôi phục) and Quyền riêng tư `#/privacy`. */
export default {
  routes: ['me', 'privacy'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ restored: null }),
  crumbs: (ctx, m, [top]) => (top === 'me' ? here('Cá nhân') : `${TOP_CRUMB}${here('Quyền riêng tư')}`),
  view: ({ ctx }, m, [top]) => (top === 'me' ? mePage(ctx) : privacyView(ctx)),
  onClick(app, t) {
    if (t.id !== 'backup-download') return false;
    downloadBackup(app);
    return true;
  },
  onChange(app, t) {
    if (t.id !== 'restore-file' || !t.files[0]) return false;
    restoreBackup(app, t.files[0]);
    return true;
  },
};
