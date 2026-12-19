import { trail } from '../../core/presentation/views.js';
import { paintSprites } from '../game/game-sprites.js';
import { playHubView } from './play-hub.js';

/** Trò chơi `#/m/<id>/play`. */
export default {
  routes: ['m/play'],
  css: new URL('style.css', import.meta.url).href,
  crumbs: (ctx, m) => trail(m, 'Trò chơi'),
  view: ({ ctx }, m) => playHubView(ctx, m),
  rendered: () => paintSprites(document),
};
