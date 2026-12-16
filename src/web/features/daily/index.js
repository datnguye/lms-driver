import { $, linkQuery, openDialog, route } from '../../core/presentation/dom.js';
import { readDailyRival } from '../friends/business/challenge.js';
import { signsMissingHtml } from '../game/game-map-pick.js';
import { gameTrail, runPage } from '../game/index.js';
import { gamePage } from '../game/game-page.js';
import { cleanDaily } from './business/game-daily.js';
import { dailySetup } from './game-daily.js';
import { dailyPicture, dailySummary } from './game-share.js';

function shareDaily({ ctx, ui, progress }, m) {
  const daily = cleanDaily(progress.game(m).daily);
  if (!daily) return;
  dailyPicture(dailySummary(m, daily, daily.streak, ctx.catalog.site)).then(({ file, html, focusId }) => {
    if ($('dlg').open || route()[2] !== 'daily') return;
    ui.shareFile = file;
    openDialog(html, focusId, 'share');
  });
}

/** Thử thách hằng ngày `#/m/<id>/daily[?…]`: the day's 20 questions in the game, the friend's score from a link. */
export default {
  routes: ['m/daily'],
  ...runPage,
  crumbs: (ctx, m) => gameTrail(m, 'Thử thách hằng ngày'),
  view: ({ ctx }, m) => (!m.signs.length ? signsMissingHtml(m) : gamePage(ctx, m, dailySetup(ctx, m, readDailyRival(linkQuery())))),
  onClick(app, t) {
    if (t.id !== 'daily-share') return false;
    shareDaily(app, app.module());
    return true;
  },
};
