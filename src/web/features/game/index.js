import { esc } from '../../core/presentation/format.js';
import { linkQuery, reduceMotion } from '../../core/presentation/dom.js';
import { trail } from '../../core/presentation/views.js';
import { readRace } from '../friends/business/challenge.js';
import { raceMissing, raceSetup } from '../friends/friend-page.js';
import { JOURNEY, findMap, isOpen } from './business/game-maps.js';
import { mapMissingHtml, signsMissingHtml, startMapPreviews } from './game-map-pick.js';
import { gameLive, gamePage, gameRunning, holdGame, mountGame, retheme, rewallGame, runnerSetup, unmountGame } from './game-page.js';
import { paintSprites } from './game-sprites.js';

/** Chạy Bằng Lái on map `arg` (Phố cổ when none); a map the module lacks or has locked shows Chọn bản đồ. */
function gameRoute({ ctx, progress }, m, arg) {
  const map = findMap(m, arg ?? JOURNEY);
  const { maps } = progress.game(m);
  return map && isOpen(map, maps) ? gamePage(ctx, m, runnerSetup(ctx, m, map)) : mapMissingHtml(m, maps);
}

/** Danh mục › {module} › Trò chơi › {page}. */
export const gameTrail = (m, leaf) => trail(m, leaf, [`#/m/${m.id}/play`, 'Trò chơi']);

/** A page that runs the game (a map, Thử thách hằng ngày, Đua cùng lượt): mid-run it is redrawn in place, and it is bound after each render. */
export const runPage = {
  refresh(app, swapHeader) {
    if (!gameRunning() || !document.querySelector('.game-play')) return false;
    swapHeader();
    rewallGame();
    return true;
  },
  rendered({ ui }) {
    paintSprites(document);
    const maps = document.querySelector('.game-maps');
    if (maps) startMapPreviews(maps, { dark: ui.theme === 'dark', reduced: reduceMotion() });
  },
  mount: ({ ctx, render }, m) => mountGame(ctx, m, render),
};

/** Chạy Bằng Lái `#/m/<id>/game[/<map>]` and Đua cùng lượt `#/m/<id>/race?…`; a live run holds the learner on the page. */
export default {
  routes: ['m/game', 'm/race'],
  css: new URL('style.css', import.meta.url).href,
  ...runPage,
  crumbs(ctx, m, [, , page, arg]) {
    if (page === 'race') return gameTrail(m, 'Đua cùng lượt');
    const map = arg && arg !== JOURNEY && findMap(m, arg);
    return gameTrail(m, map && isOpen(map, ctx.progress.game(m).maps) ? esc(map.name) : 'Chạy Bằng Lái');
  },
  view(app, m, [, , page, arg]) {
    if (!m.signs.length) return signsMissingHtml(m);
    if (page === 'game') return gameRoute(app, m, arg);
    const race = readRace(m, linkQuery());
    return race ? gamePage(app.ctx, m, raceSetup(app.ctx, m, race)) : raceMissing(m);
  },
  leave: unmountGame,
  retheme,
  busy: gameLive,
  guardLink(app, t, event) {
    if (!gameLive()) return false;
    event.preventDefault();
    holdGame();
    return true;
  },
};
