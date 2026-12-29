import { esc } from '../../core/presentation/format.js';
import { $, announce, plainKey, reduceMotion, route } from '../../core/presentation/dom.js';
import { theoryTrail, trail } from '../../core/presentation/views.js';
import { PLAYS, READOUTS } from './business/readouts.js';
import { glideStep, playStep, sliderOf, sliderSay, sliderText } from './business/visual.js';
import { layPaints } from './figures/paint.js';
import { figureHtml, playLabel, readoutHtml, visualListView, visualView } from './view.js';

/** The longest a frame may count for: a tab that was asleep goes on where it was. */
const FRAME_MS = 100;
/** What moves by itself stops within five seconds of a change, the second the drawing travels included (WCAG 2.2.2). */
const LIVE_MS = 3600;
/** The lesson the address names; a frame already on its way when the address changes finds another, or none, and draws nothing. */
const lessonOf = (app) => app.module()?.visual[Number(route()[3]) - 1];

let resting = 0;
/** Let the figure move by itself for a while, going on from the moment it would have reached had it never stopped. */
function wake() {
  document.documentElement.style.setProperty('--t', `${-performance.now()}ms`);
  clearTimeout(resting);
  resting = setTimeout(() => $('visual-fig')?.classList.remove('live'), LIVE_MS);
}

/** Redraw only the figure and what it says, so a drag on the slider is never cut off; the drawing may still be at `v`. */
function draw(app, v = app.ui.visual.state.v) {
  const lesson = lessonOf(app);
  const { state } = app.ui.visual;
  app.ui.visual.drawn = v;
  const fig = $('visual-fig');
  fig.classList.add('live');
  fig.innerHTML = figureHtml(lesson, state, { v });
  wake();
  $('visual-read').innerHTML = readoutHtml(lesson, state);
  const range = $('visual-v');
  if (!range) return;
  range.value = state.v;
  range.setAttribute('aria-valuetext', sliderSay(lesson, state));
  $('visual-out').textContent = sliderText(lesson.slider, state.v);
}

function stop({ ui }) {
  if (ui.visual) cancelAnimationFrame(ui.visual.glide);
  if (!ui.visual?.timer) return;
  cancelAnimationFrame(ui.visual.timer);
  ui.visual.timer = 0;
  if ($('visual-play')) $('visual-play').innerHTML = playLabel(false);
}

function play(app) {
  const { visual } = app.ui;
  if (visual.timer) { stop(app); return; }
  stop(app);
  const lesson = lessonOf(app);
  if (visual.state.v >= lesson.slider.max) visual.state.v = lesson.slider.min;
  let last = performance.now();
  const frame = (now) => {
    if (lessonOf(app) !== lesson) return;
    const next = playStep(lesson, PLAYS[lesson.id], visual.state.v, Math.min(FRAME_MS, Math.max(0, now - last)));
    last = now;
    visual.state.v = next ?? lesson.slider.max;
    draw(app);
    if (next === null) { stop(app); announce(sliderSay(lesson, visual.state)); } else visual.timer = requestAnimationFrame(frame);
  };
  visual.timer = requestAnimationFrame(frame);
  $('visual-play').innerHTML = playLabel(true);
}

/** Let the drawing travel from `from` to the state the page already tells. */
function glide(app, from) {
  const { visual } = app.ui;
  const lesson = lessonOf(app);
  const since = performance.now();
  const frame = (now) => {
    if (lessonOf(app) !== lesson) return;
    const v = glideStep(lesson, from, visual.state.v, Math.max(0, now - since));
    draw(app, v ?? visual.state.v);
    visual.glide = v === null ? 0 : requestAnimationFrame(frame);
  };
  draw(app, from);
  visual.glide = requestAnimationFrame(frame);
}

/** Move the figure to `at` and the focus to what just changed; another situation starts from its beginning. */
function show(app, at, focusId) {
  stop(app);
  const { state } = app.ui.visual;
  const was = { opt: state.opt, v: app.ui.visual.drawn ?? state.v };
  Object.assign(state, at);
  app.render();
  $(focusId).focus();
  const slider = sliderOf(lessonOf(app), state);
  const from = was.opt === state.opt ? was.v : slider?.min;
  if (slider && from !== state.v && !reduceMotion()) glide(app, from);
  else app.ui.visual.drawn = state.v;
}

function guess(app, picked) {
  const lesson = lessonOf(app);
  app.ui.visual.guess = picked;
  show(app, lesson.guess.at, 'visual-why');
  announce(picked === lesson.guess.answer ? 'Đoán đúng' : 'Chưa đúng');
}

function move(app, by) {
  app.ui.visual.step += by;
  show(app, lessonOf(app).steps[app.ui.visual.step].at, 'h-step');
}

function pick(app, opt) {
  const lesson = lessonOf(app);
  const { state } = app.ui.visual;
  const had = sliderOf(lesson, state);
  stop(app);
  state.opt = opt;
  if (had === sliderOf(lesson, state)) draw(app);
  else { app.render(); $(`visual-opt-${opt}`).focus(); }
  announce(READOUTS[lesson.id](state).map((pair) => pair.join(': ')).join('. '));
}

/** On a phone the figure is pinned: what takes the focus behind it scrolls out from under it; never mid-press, or the click would miss. */
let pressing = false;
function clearFigure({ target }) {
  const fig = $('visual-fig');
  if (pressing || !fig || fig.contains(target) || !target.closest('.visual-grid, .visual-q') || getComputedStyle(fig).position !== 'sticky') return;
  const hidden = fig.getBoundingClientRect().bottom - target.getBoundingClientRect().top;
  if (hidden > 0) scrollBy(0, -hidden - 12);
}

/** Học bằng hình `#/m/<id>/visual` and a lesson `…/visual/<n>`; its questions are answered through Học từ đầu's own buttons. */
export default {
  routes: ['m/visual'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ visual: null }),
  boot() {
    document.addEventListener('pointerdown', () => { pressing = true; }, true);
    for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => { pressing = false; }, true);
    document.addEventListener('focusin', clearFigure);
  },
  crumbs: (ctx, m, [, , , no]) => (no ? trail(m, `Bài ${esc(no)}`, [`#/m/${m.id}/visual`, 'Học bằng hình']) : theoryTrail(m, 'Học bằng hình')),
  view({ ctx }, m, [, , , no]) {
    layPaints();
    wake();
    return no ? visualView(ctx, m, Number(no)) : visualListView(ctx, m);
  },
  leave: stop,
  onClick(app, t) {
    if (t.dataset.visualGuess) guess(app, Number(t.dataset.visualGuess));
    else if (t.id === 'visual-play') play(app);
    else if (t.id === 'visual-prev') move(app, -1);
    else if (t.id === 'visual-next') move(app, 1);
    else return false;
    return true;
  },
  onInput(app, t) {
    if (t.id === 'visual-v') { stop(app); app.ui.visual.state.v = Number(t.value); draw(app); } else if (t.name === 'visual-opt') pick(app, t.value);
    else return false;
    return true;
  },
  onKey(app, event) {
    if (!plainKey(event) || event.target.tagName === 'INPUT') return;
    const key = CSS.escape(event.key);
    document.querySelector(document.querySelector('[data-visual-guess]') ? `[data-visual-guess="${key}"]` : `[data-learn][data-n="${key}"]`)?.click();
  },
};
