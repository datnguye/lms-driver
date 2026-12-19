import { adSlot } from '../business/consent.js';
import { createServices } from '../business/services.js';
import { NO_CLASSES } from '../business/classes.js';
import { FEATURES } from '../../features/index.js';
import { common } from './common.js';
import { cancelConsent, syncAnalytics, syncConsent } from './consent.js';
import { $, announce, route } from './dom.js';
import { header, siteFooter } from './views.js';

const services = createServices({ fetch: (url) => fetch(url), storage: localStorage, now: () => Date.now(), random: () => Math.random() });
const ALL = [common, ...FEATURES];
const fresh = () => Object.assign({}, ...ALL.map((feature) => feature.ui?.() ?? {}));
const ui = { followed: null, ...fresh() };
const ctx = { ui, progress: services.progress, sim: services.sim, backup: services.backup, imageUrl: services.imageUrl, signUrl: services.signUrl, catalog: { base: '', modules: [], classes: NO_CLASSES, refused: [] }, template: (id) => document.getElementById(id)?.innerHTML ?? null };
const ADS_SCRIPT = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

/** The feature that owns a route: `m/<page>` inside a module, the first part outside; `m/*` and `*` take the rest. */
function featureOf([top, , page]) {
  const key = top === 'm' ? `m/${page}` : top;
  return FEATURES.find((feature) => feature.routes.includes(key)) ?? FEATURES.find((feature) => feature.routes.includes(top === 'm' ? 'm/*' : '*'));
}

const currentModule = () => ctx.catalog.modules.find((m) => m.id === route()[1]);

function loadAdsScript(choice) {
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = choice === 'standard' ? 1 : 0;
  if (document.querySelector(`script[src^="${ADS_SCRIPT}"]`)) return;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `${ADS_SCRIPT}?client=${encodeURIComponent(ctx.catalog.ads.client)}`;
  document.head.append(script);
}

function adNode(slot) {
  const aside = document.createElement('aside');
  aside.className = 'ad-slot';
  aside.setAttribute('aria-label', 'Quảng cáo');
  const label = document.createElement('span');
  label.className = 'ad-label';
  label.textContent = 'Quảng cáo';
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle ad-box';
  ins.style.display = 'block';
  Object.assign(ins.dataset, { adClient: ctx.catalog.ads.client, adSlot: slot, adFormat: 'auto', fullWidthResponsive: 'true' });
  aside.append(label, ins);
  return aside;
}

/** The ad and footer live outside #app, so re-rendering a page never touches the ad: one request per visit to a page. */
function syncTail(kind) {
  const focus = ['exam', 'review'].includes(kind);
  $('tail').hidden = focus;
  $('tail-foot').innerHTML = focus ? '' : siteFooter(ctx, kind);
  const consent = services.consent.record();
  const choice = consent?.ads;
  const slot = focus ? null : adSlot(kind, ctx.catalog.ads, consent);
  const key = slot ? `${location.hash}|${slot}|${choice}` : '';
  if (key === ui.adKey) return;
  ui.adKey = key;
  if (!slot) { $('tail-ad').replaceChildren(); return; }
  loadAdsScript(choice);
  $('tail-ad').replaceChildren(adNode(slot));
  window.adsbygoogle.push({});
}

/** Nothing renders before the data is in: events that come early (an install offer, a hash change) only update `ui`, and the first render uses it. */
let ready = false;

function render() {
  if (!ready) return;
  const parts = route();
  const feature = featureOf(parts);
  feature.beforeRender?.(app);
  document.documentElement.dataset.theme = ui.theme;
  const [top, id, page] = parts;
  const m = top === 'm' ? ctx.catalog.modules.find((x) => x.id === id) : null;
  if (feature.refresh?.(app, () => { document.querySelector('header.top').outerHTML = header(ctx, m, parts, feature); })) return;
  const shown = top === 'm' && !m ? { html: '<div class="empty">Không tìm thấy module. <a href="#/">Về danh mục</a></div>', empty: true } : feature.view(app, m, parts);
  const { html, empty, fitted, kind = top === 'm' ? page : top } = typeof shown === 'string' ? { html: shown } : shown;
  const pageKind = empty ? 'empty' : kind;
  $('app').innerHTML = `${header(ctx, m, parts, feature)}<main id="main" tabindex="-1" class="${fitted ? 'exam-page' : ''}">${html}</main>`;
  syncTail(pageKind);
  syncConsent(app, pageKind);
  syncAnalytics(app);
  feature.rendered?.(app);
  if (m) feature.mount?.(app, m);
}

function leavePage() {
  announce('');
  ALL.forEach((feature) => feature.leave?.(app));
  Object.assign(ui, fresh());
}

function go(hash, focusId = 'main') {
  if (location.hash !== hash) history.pushState(null, '', hash);
  leavePage();
  render();
  $(focusId)?.focus();
}

/** Each feature's style sheet, linked in registry order after assets/style.css; the first render waits for them. */
const linkStyles = () => Promise.all(FEATURES.filter((feature) => feature.css).map((feature) => new Promise((resolve) => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: feature.css });
  link.addEventListener('load', resolve);
  link.addEventListener('error', resolve);
  document.head.append(link);
})));

/** What a feature gets from the shell: the shared state and services, the current module, and how to re-render or move on. */
const app = { ctx, ui, services, progress: services.progress, sim: services.sim, render, go, module: currentModule };

/** Hand an event to every feature in turn until one takes it. */
const dispatch = (hook) => (event) => {
  const t = hook === 'onClick' ? event.target.closest('button, a') : event.target;
  if (!t) return;
  ALL.some((feature) => feature[hook]?.(app, t, event));
};

function onClick(event) {
  const t = event.target.closest('button, a');
  if (t?.tagName === 'A') {
    const inApp = t.getAttribute('href')?.startsWith('#');
    ui.followed = inApp ? t.dataset.open ?? '' : null;
    if (inApp && FEATURES.some((feature) => feature.guardLink?.(app, t, event))) return;
  }
  dispatch('onClick')(event);
}

ALL.forEach((feature) => feature.boot?.(app));
document.addEventListener('click', onClick);
$('consent').addEventListener('cancel', (event) => cancelConsent(app, event));
document.addEventListener('change', dispatch('onChange'));
document.addEventListener('submit', dispatch('onSubmit'));
document.addEventListener('input', dispatch('onInput'));
document.addEventListener('keydown', (event) => featureOf(route()).onKey?.(app, event));
window.addEventListener('hashchange', () => {
  const { followed } = ui;
  ui.followed = null;
  leavePage();
  render();
  const feature = featureOf(route());
  if (followed !== null && !feature.ownsScroll?.(app)) scrollTo(0, 0);
  const details = followed && $(followed);
  if (details) {
    details.open = true;
    details.querySelector('summary').focus();
  } else if (!feature.ownsFocus?.(app)) $('main').focus({ preventScroll: true });
  feature.arrive?.(app);
});
window.addEventListener('beforeunload', (event) => { if (FEATURES.some((feature) => feature.busy?.(app))) event.preventDefault(); });
const styled = linkStyles();
ctx.catalog = await services.loadCatalog();
await styled;
ctx.catalog.refused.forEach((m) => console.warn(`lms-data/${m.id} refused:`, m.problems));
ALL.forEach((feature) => feature.start?.(app));
ready = true;
render();
