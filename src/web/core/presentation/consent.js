import { analyticsEnabled, enabledServices, isNarrower, pageLocation, showConsent } from '../business/consent.js';
import { $, announce } from './dom.js';
import { consentDialog } from './views.js';

const GTAG_SCRIPT = 'https://www.googletagmanager.com/gtag/js';
let analyticsAt = '';

/** Google's own command queue: gtag.js reads the `arguments` object itself, so this cannot be an arrow or take rest parameters. */
function gtag() {
  window.dataLayer.push(arguments);
}

/** Thống kê lượt truy cập (decision 0029): only after consent, gtag.js once, then one page_view per trimmed address. */
export function syncAnalytics({ ctx, services: { consent } }) {
  const id = ctx.catalog.analytics;
  if (!analyticsEnabled(id) || !consent.record()?.analytics) return;
  const at = pageLocation(location.href);
  if (at === analyticsAt) return;
  if (!analyticsAt) {
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', id, { page_location: at, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    document.head.append(Object.assign(document.createElement('script'), { async: true, src: `${GTAG_SCRIPT}?id=${encodeURIComponent(id)}` }));
  }
  gtag('set', { page_location: at });
  gtag('event', 'page_view');
  analyticsAt = at;
}

/** Hộp hỏi ý: a blocking dialog while no choice is saved, or reopened; rewritten only when it changes, so focus stays put. */
export function syncConsent({ ctx, ui, services: { consent } }, pageKind) {
  const box = $('consent');
  const record = consent.record();
  if (!showConsent(pageKind, ctx.catalog, record, Boolean(ui.consentOpen))) {
    if (box.open) box.close();
    return;
  }
  const html = consentDialog(enabledServices(ctx.catalog), record, ui.consentManage);
  if (box.dataset.html !== html) Object.assign(box, { innerHTML: html }).dataset.html = html;
  if (box.open) return;
  box.showModal();
  box.querySelector('button')?.focus();
}

/** Esc closes Hộp hỏi ý only when it was reopened over a saved choice; before a first choice it stays. */
export function cancelConsent({ ui, render, services: { consent } }, event) {
  event.preventDefault();
  const from = ui.consentOpen;
  if (!from || !consent.record()) return;
  Object.assign(ui, { consentOpen: '', consentManage: false });
  render();
  document.querySelector(`[data-consent-settings="${from}"]`)?.focus();
}

/** Save a choice: a narrower one reloads the page; otherwise focus goes back where the box was opened from, or to the page. */
function decide({ ui, services: { consent }, render }, act, said) {
  const before = consent.record();
  act(consent);
  const from = ui.consentOpen;
  Object.assign(ui, { consentOpen: '', consentManage: false });
  if (isNarrower(before, consent.record())) { location.reload(); return; }
  render();
  (from ? document.querySelector(`[data-consent-settings="${from}"]`) : $('main'))?.focus();
  announce(said);
}

const ticked = (id) => $(id)?.checked ?? false;

function manage({ ui, render }, from) {
  Object.assign(ui, { consentOpen: from, consentManage: true });
  render();
  document.querySelector('#consent input')?.focus();
}

/** The clicks of Hộp hỏi ý and Cài đặt quyền riêng tư; true when one was handled. */
export function consentClick(app, t) {
  if (t.dataset.consent === 'accept') decide(app, (consent) => consent.accept(), 'Đã chấp nhận.');
  else if (t.dataset.consent === 'reject') decide(app, (consent) => consent.reject(), 'Đã từ chối.');
  else if (t.id === 'consent-save') {
    const ads = !ticked('consent-ads') ? 'none' : ticked('consent-personal') ? 'personalized' : 'standard';
    decide(app, (consent) => consent.save({ analytics: ticked('consent-analytics'), ads }), 'Đã lưu lựa chọn.');
  } else if (t.id === 'consent-manage') manage(app, app.ui.consentOpen);
  else if (t.dataset.consentSettings) manage(app, t.dataset.consentSettings);
  else return false;
  return true;
}

/** Unticking Quảng cáo của Google unticks and disables Quảng cáo phù hợp với tôi. */
export function consentChange(t) {
  if (t.id !== 'consent-ads') return false;
  Object.assign($('consent-personal'), { disabled: !t.checked }, t.checked ? {} : { checked: false });
  return true;
}
