import { theoryTrail } from '../../core/presentation/views.js';
import { statsView } from './stats-page.js';

/** Phân tích `#/m/<id>/stats`. */
export default {
  routes: ['m/stats'],
  css: new URL('style.css', import.meta.url).href,
  crumbs: (ctx, m) => theoryTrail(m, 'Phân tích'),
  view: ({ ctx }, m) => statsView(ctx, m),
};
