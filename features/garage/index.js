import { vehicleOf } from '../../core/business/classes.js';
import { $, announce } from '../../core/presentation/dom.js';
import { gameTrail } from '../game/index.js';
import { paintSprites } from '../game/game-sprites.js';
import { gameStats, itemOf, newlyUnlocked, pick } from './business/game-unlocks.js';
import { garageView } from './game-garage.js';

/** Opening Gara is seeing what it has newly opened: the items new on arrival, kept in `ui` so Mới stays until the learner leaves the page. */
function seeGarage({ ctx, progress }, m) {
  const game = progress.game(m);
  const fresh = newlyUnlocked(gameStats(game), game.unlocks?.seen, vehicleOf(ctx.catalog.classes, m.id).type);
  if (fresh.length) progress.game(m, { unlocks: { ...game.unlocks, seen: [...(game.unlocks?.seen ?? []), ...fresh] } });
  return fresh;
}

/** Chọn: use a Gara item; focus moves to its card's name, the button being gone. */
function pickGarage({ ctx, progress, render }, m, id) {
  const game = progress.game(m);
  progress.game(m, { unlocks: { ...game.unlocks, ...pick(game.unlocks, id, gameStats(game), vehicleOf(ctx.catalog.classes, m.id).type) } });
  render();
  const name = [...document.querySelectorAll('.garage-item.current h3')].find((h) => h.textContent.startsWith(itemOf(id).name));
  name?.setAttribute('tabindex', '-1');
  (name ?? $('garage-now')).focus();
  announce(`Đã chọn ${itemOf(id).name}`);
}

/** Gara `#/m/<id>/garage`. */
export default {
  routes: ['m/garage'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ garageFresh: null }),
  crumbs: (ctx, m) => gameTrail(m, 'Gara'),
  view(app, m) {
    app.ui.garageFresh ??= seeGarage(app, m);
    return garageView(app.ctx, m);
  },
  rendered: () => paintSprites(document),
  onClick(app, t) {
    if (!t.dataset.garage) return false;
    pickGarage(app, app.module(), t.dataset.garage);
    return true;
  },
};
