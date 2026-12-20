import { $, announce, route } from '../../core/presentation/dom.js';
import { here } from '../../core/presentation/views.js';
import { newsPage } from './news-page.js';

/** Fetch Tin tức once per visit; a late answer after the learner left is dropped. */
function loadNews({ ctx, ui, services, render }) {
  ui.news = 'loading';
  services.loadNews(ctx.catalog.news).then((news) => {
    if (route()[0] !== 'news' || ui.news !== 'loading') return;
    ui.news = news;
    const focused = document.activeElement?.id;
    render();
    ($(focused) ?? $('main')).focus({ preventScroll: true });
    announce(news ? 'Đã tải tin' : 'Chưa tải được tin');
  });
}

/** Tin tức `#/news`. */
export default {
  routes: ['news'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ news: undefined, newsSource: '' }),
  crumbs: () => here('Tin tức'),
  view(app) {
    if (app.ui.news === undefined && app.ctx.catalog.news) loadNews(app);
    return newsPage(app.ctx);
  },
  onClick(app, t) {
    const { ui, render } = app;
    if (t.dataset.source !== undefined) { ui.newsSource = t.dataset.source; render(); document.querySelector(`[data-source="${CSS.escape(ui.newsSource)}"]`).focus(); }
    else if (t.id === 'news-retry') { loadNews(app); render(); $('main').focus({ preventScroll: true }); }
    else return false;
    return true;
  },
};
