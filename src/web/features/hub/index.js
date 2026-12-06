import { esc } from '../../core/presentation/format.js';
import { $, sendLink } from '../../core/presentation/dom.js';
import { TOP_CRUMB, here, theoryTrail } from '../../core/presentation/views.js';
import { hubView } from './view.js';

/** What Rủ bạn ôn cùng sends: the class page for Google, which has a link preview, not the app's # route. */
const classLink = (m, site) => ({ title: 'Ôn thi bằng lái', text: `Ôn thi lý thuyết bằng lái ${m.short.replace(/^Hạng/, 'hạng')} miễn phí: đề thi thử đúng cấu trúc, bộ câu chính thức.`, url: `https://${site}/hang/${m.id}/` });

/** Trang module `#/m/<id>`, and any module page nobody else takes. */
export default {
  routes: ['m/*'],
  css: new URL('style.css', import.meta.url).href,
  crumbs: (ctx, m, [, , page]) => (page ? theoryTrail(m, '') : `${TOP_CRUMB}${here(esc(m.short))}`),
  view: ({ ctx }, m) => ({ html: hubView(ctx, m), kind: 'module' }),
  onClick({ ctx, module }, t) {
    if (t.id !== 'share-link') return false;
    sendLink(classLink(module(), ctx.catalog.site), (text) => { $('share-status').textContent = text; });
    return true;
  },
};
