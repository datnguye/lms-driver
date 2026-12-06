import { isNarrower } from '../business/consent.js';
import { FEATURES } from '../../features/index.js';
import { $, announce, openDialog, shareFailed } from './dom.js';
import { zoomDialog } from './views.js';

/** Theme, ad choice and Cài ngay: set once, kept across pages. */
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

function chooseAds({ ui, services, render }, choice) {
  const before = services.consent.choice();
  services.consent.choose(choice);
  ui.adSettings = false;
  if (isNarrower(before, choice)) { location.reload(); return; }
  render();
  announce(choice === 'none' ? 'Đã tắt quảng cáo' : 'Đã lưu lựa chọn quảng cáo');
}

/** Cài ngay: the browser's own install prompt, offered once. */
async function installApp({ ui, render }) {
  const offer = ui.install;
  ui.install = null;
  await offer.prompt();
  render();
}

/** The parts every page shares: dialogs, picture zoom, the theme, the ad choice, Cài ngay, the share sheet and **Luyện theo**. */
export const common = {
  boot,
  ui: () => ({ adSettings: false }),
  onClick(app, t) {
    const { ui, progress, render } = app;
    if (t.hasAttribute('data-zoom')) { const image = t.querySelector('img'); openDialog(zoomDialog(image.currentSrc || image.src, image.alt), 'dlg-close', 'zoom'); return true; }
    if (t.dataset.consent) { chooseAds(app, t.dataset.consent); return true; }
    if (t.id === 'ads-settings') { ui.adSettings = true; render(); document.querySelector('[data-consent]')?.focus(); return true; }
    if (t.id === 'dlg-leave') { $('dlg').close(); ui.followed = ''; location.hash = t.dataset.href; return true; }
    if (t.id === 'dlg-cancel' || t.id === 'dlg-close') { $('dlg').close(); return true; }
    if (t.id === 'theme') { ui.theme = progress.theme(ui.theme === 'dark' ? 'light' : 'dark'); render(); FEATURES.forEach((feature) => feature.retheme?.()); $('theme').focus(); return true; }
    if (t.id === 'install-app') { installApp(app); return true; }
    if (t.id === 'share-native' && ui.shareFile) { navigator.share({ files: [ui.shareFile] }).catch(shareFailed); return true; }
    return false;
  },
  onChange({ progress, render, module }, t) {
    if (t.id !== 'rule-pick') return false;
    const m = module();
    progress.pick(m, t.value);
    render();
    $('rule-pick').focus();
    announce(`Luyện theo ${progress.selectedRule(m).name}`);
    return true;
  },
};
