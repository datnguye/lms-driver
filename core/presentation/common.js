import { FEATURES } from '../../features/index.js';
import { consentChange, consentClick } from './consent.js';
import { $, announce, openDialog, shareFailed } from './dom.js';
import { zoomDialog } from './views.js';

/** Theme and Cài ngay: set once, kept across pages. */
function boot({ ui, progress, render }) {
  ui.theme = progress.theme() ?? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  ui.touch = matchMedia('(pointer: coarse)').matches;
  ui.installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  ui.platform = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop';
  Object.assign(ui, { install: null, shareFile: null, adKey: '' });
  addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); ui.install = event; render(); });
  addEventListener('appinstalled', () => { ui.installed = true; ui.install = null; render(); });
  if (location.protocol === 'https:' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((error) => {
      if (error.name !== 'SecurityError' && !(error instanceof TypeError)) throw error;
    });
  }
}

/** Cài ngay: the browser's own install prompt, offered once. */
async function installApp({ ui, render }) {
  const offer = ui.install;
  ui.install = null;
  await offer.prompt();
  render();
}

/** The parts every page shares: dialogs, picture zoom, the theme, Hộp hỏi ý, Cài ngay, the share sheet and **Luyện theo**. */
export const common = {
  boot,
  ui: () => ({ consentOpen: '', consentManage: false }),
  onClick(app, t) {
    const { ui, progress, render } = app;
    if (t.hasAttribute('data-zoom')) { const image = t.querySelector('img'); openDialog(zoomDialog(image.currentSrc || image.src, image.alt), 'dlg-close', 'zoom'); return true; }
    if (consentClick(app, t)) return true;
    if (t.id === 'dlg-leave') { $('dlg').close(); ui.followed = ''; location.hash = t.dataset.href; return true; }
    if (t.id === 'dlg-cancel' || t.id === 'dlg-close') { $('dlg').close(); return true; }
    if (t.id === 'theme') { ui.theme = progress.theme(ui.theme === 'dark' ? 'light' : 'dark'); render(); FEATURES.forEach((feature) => feature.retheme?.()); $('theme').focus(); return true; }
    if (t.id === 'install-app') { installApp(app); return true; }
    if (t.id === 'share-native' && ui.shareFile) { navigator.share({ files: [ui.shareFile] }).catch(shareFailed); return true; }
    return false;
  },
  onChange({ progress, render, module }, t) {
    if (consentChange(t)) return true;
    if (t.id !== 'rule-pick') return false;
    const m = module();
    progress.pick(m, t.value);
    render();
    $('rule-pick').focus();
    announce(`Luyện theo ${progress.selectedRule(m).name}`);
    return true;
  },
};
