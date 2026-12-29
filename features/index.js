import catalog from './catalog/index.js';
import hub from './hub/index.js';
import theory from './theory/index.js';
import exam from './exam/index.js';
import result from './result/index.js';
import study from './study/index.js';
import weak from './weak/index.js';
import learn from './learn/index.js';
import visual from './visual/index.js';
import stats from './stats/index.js';
import sim from './sim/index.js';
import news from './news/index.js';
import me from './me/index.js';
import friends from './friends/index.js';
import game from './game/index.js';
import daily from './daily/index.js';
import play from './play/index.js';
import garage from './garage/index.js';

/**
 * Every feature of the page, one entry each: the shell (core/presentation/app.js) knows nothing else. A feature is an object:
 * - `routes`: `m/<page>` inside a module, `<top>` outside it; `m/*` and `*` take what no other feature takes.
 * - `view(app, m, parts)`: the page's HTML, or `{ html, kind, empty, fitted }`; `crumbs(ctx, m, parts)`: the crumbs in the page head.
 * - `ui()`: its page state, reset on every page change; `boot(app)` once at start, `start(app)` once the data is in.
 * - Its own pages only: `beforeRender`, `refresh` (redrawn in place), `rendered`, `mount`, `arrive` (after a route change), `ownsScroll`, `ownsFocus`, `onKey`.
 * - Every page: `onClick`, `onChange`, `onSubmit`, `onInput` (true when it took the event), `guardLink` (true when it kept the learner on the page), `busy`, `leave`, `retheme`.
 * - `css`: its style sheet, linked in this order after assets/style.css.
 */
export const FEATURES = [catalog, hub, theory, exam, result, study, weak, learn, visual, stats, sim, news, me, friends, game, daily, play, garage];
