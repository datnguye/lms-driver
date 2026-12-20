import { esc } from '../../core/presentation/format.js';
import { $, announce, reduceMotion, route } from '../../core/presentation/dom.js';
import { rulePick, trail } from '../../core/presentation/views.js';
import { answerRehearsal, nextQuestion, rehearsalPassed } from './business/rehearsal.js';
import { fitLabels, poseTransform } from './course-map.js';
import { TONES, clipLabel, dayView, exerciseView, heardText, pointsText, rehearsalView, scoredBy, simView } from './sim-page.js';
import { createSound } from './sound.js';

const sound = createSound();
const STEP_EVERY = 2600;
let playTimer = 0;
let carFrame = 0;
let carAt = null;
const PAD = 5;

const basisOf = (sim, m) => `${sim.rule(m).id} ${sim.gearbox(m)} ${sim.course(m).id}`;

/**
 * The rehearsal of the current route: its questions and where the learner is in it, kept while the page stays open.
 * It starts again under another rule set, gearbox or course; `state` is null when there is nothing to ask.
 */
function rehearsal({ ui, sim }, m) {
  const sub = route()[4];
  const no = sub ? Number(sub) || -1 : 0;
  const questions = sim.rehearsal(m, no);
  const key = `${m.id} ${no}`;
  const basis = basisOf(sim, m);
  const keep = (state) => ui.rehearsals.set(key, { basis, state });
  if (questions.length && ui.rehearsals.get(key)?.basis !== basis) keep(sim.rehearse(m, no));
  return { no, questions, keep, state: questions.length ? ui.rehearsals.get(key).state : null };
}

const RESTARTS = 'Lần diễn tập đang làm đã bắt đầu lại.';
const isOf = (m) => (key) => key.startsWith(`${m.id} `);
/** A rehearsal of the module on the current rule set, gearbox and course, answered at least once and not finished: another course starts it again. */
const rehearsalStarted = ({ ui, sim }, m) => [...ui.rehearsals].some(([key, { basis, state }]) => isOf(m)(key) && basis === basisOf(sim, m) && !state.done && (state.i > 0 || state.picked !== null));
/** Another course: every rehearsal of the module starts again, even one the learner never reopens before switching back. */
function pickCourse({ ui, progress }, m, id) {
  progress.pickCourse(m, id);
  ui.card = null;
  for (const key of [...ui.rehearsals.keys()].filter(isOf(m))) ui.rehearsals.delete(key);
}

const hasExercise = ({ sim }, m, no) => sim.course(m).exercises.some((e) => e.no === no);

function simPage(app, m, arg) {
  const { ctx, progress } = app;
  if (!arg) return simView(ctx, m, rulePick(ctx, m));
  if (arg === 'rehearse') {
    const { state, questions } = rehearsal(app, m);
    return rehearsalView(ctx, m, questions, state);
  }
  const no = Number(arg);
  if (hasExercise(app, m, no)) progress.see(m, no);
  return exerciseView(ctx, m, no);
}

function stopPlay({ ui }) {
  ui.cardPlay = false;
  clearTimeout(playTimer);
  stopCar();
}

/** The step being shown on thẻ bài `no`: a step remembered for another exercise counts as the first. */
const cardStep = ({ ui }, no) => (ui.card?.no === no ? ui.card.step : 0);

const frameOf = (svg) => ['x', 'y', 'width', 'height'].map((k) => svg.viewBox.baseVal[k]);
const easeInOut = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);

/** Frame `[x, y, w, h]` widened about its centre to the width over height of `like`, so a glide between the two keeps the figure's size. */
function widenTo([x, y, w, h], [, , lw, lh]) {
  const [width, height] = [Math.max(w, (h * lw) / lh), Math.max(h, (w * lh) / lw)];
  return [x - (width - w) / 2, y - (height - h) / 2, width, height];
}

/** Stop the car where the render drew it: at its step. */
function stopCar() {
  cancelAnimationFrame(carFrame);
  carAt = null;
}

const glyphs = (pose) => [pose, pose.trailer].filter(Boolean);
const margin = ({ x, y }, [vx, vy, w, h]) => Math.min(x - vx, vx + w - x, y - vy, vy + h - y);

/** Frame `[x, y, w, h]` shifted, not resized, so each glyph centre stays at least its pad inside it. */
function keepIn([x, y, w, h], points, pads) {
  points.forEach((p, k) => {
    x = Math.min(Math.max(x, p.x + pads[k] - w), p.x - pads[k]);
    y = Math.min(Math.max(y, p.y + pads[k] - h), p.y - pads[k]);
  });
  return [x, y, w, h];
}

/**
 * Drive the car along the sample path from pose index `from` (where it is drawn now, mid-drive or at the step left) to the step at `toAt`,
 * forwards or backwards as the path goes, while the figure's frame glides from `fromView` (the frame shown before) to the new step's,
 * shifted where the path bends away so the car and its trailer stay in the picture; nothing moves when motion is reduced.
 */
function moveCar({ sim }, m, from, toAt, fromView) {
  const car = document.querySelector('#step-fig .car');
  stopCar();
  if (!car || reduceMotion()) return;
  const to = sim.at(m, toAt);
  const svg = car.ownerSVGElement;
  const end = frameOf(svg);
  const endView = svg.getAttribute('viewBox');
  if (from === to && fromView.join() === end.join()) return;
  const start = widenTo(fromView, end);
  const started = performance.now();
  const length = Math.min(2200, 300 + Math.abs(to - from) * 12);
  const trailer = document.querySelector('#step-fig .trailer');
  const fig = $('step-fig');
  const poseOf = (u) => sim.pose(m, from + (to - from) * u);
  const last = glyphs(poseOf(1));
  const pads = glyphs(poseOf(0)).map((p, k) => Math.min(PAD, margin(p, start), margin(last[k], end)));
  const place = (u) => {
    const pose = poseOf(u);
    carAt = u < 1 ? from + (to - from) * u : null;
    car.setAttribute('transform', poseTransform(pose));
    trailer?.setAttribute('transform', poseTransform(pose.trailer));
    svg.setAttribute('viewBox', u < 1 ? keepIn(start.map((v, i) => v + (end[i] - v) * u), glyphs(pose), pads).join(' ') : endView);
    fitLabels(fig);
  };
  const frame = (now) => {
    const u = Math.min(1, (now - started) / length);
    place(easeInOut(u));
    if (u < 1) carFrame = requestAnimationFrame(frame);
  };
  place(0);
  carFrame = requestAnimationFrame(frame);
}

/** Show step `to` of exercise `no`: the car runs there, its sound plays, focus stays on the control used. */
function goStep(app, m, no, to, focus) {
  const { steps } = app.sim.lesson(m, no);
  const from = Math.min(cardStep(app, no), steps.length - 1);
  const at = Math.max(0, Math.min(steps.length - 1, to));
  const drawn = carAt ?? app.sim.at(m, steps[from].at);
  if (at === steps.length - 1) stopPlay(app);
  app.ui.card = { no, step: at };
  const held = document.activeElement.id;
  const shown = frameOf(document.querySelector('#step-fig svg'));
  app.render();
  moveCar(app, m, drawn, steps[at].at, shown);
  const step = steps[at];
  const heard = [step.sound, step.say].filter(Boolean);
  heard.forEach((id) => playSound(app, m, id));
  announce([`Bước ${at + 1}/${steps.length}`, step.text, ...heard.map((id) => heardText(app.ctx, m, id))].join(' · '));
  (focus ? document.querySelector(focus) : $(held))?.focus();
}

function autoStep(app, m, no) {
  clearTimeout(playTimer);
  if (!app.ui.cardPlay) return;
  playTimer = setTimeout(() => {
    goStep(app, m, no, cardStep(app, no) + 1);
    autoStep(app, m, no);
  }, STEP_EVERY);
}

/** Play the sound a new question opens with, and say it with the scene. */
function playHear(app, m) {
  const { state, questions } = rehearsal(app, m);
  if (!state || state.done || state.picked !== null) return;
  const { hear, scene } = questions[state.i];
  if (hear) playSound(app, m, hear);
  announce([...(hear ? [heardText(app.ctx, m, hear)] : []), scene].join(' · '));
}

function pickOption(app, m, index) {
  const { state, questions, keep } = rehearsal(app, m);
  const question = questions[state.i];
  const { fault } = question.options[index];
  keep(answerRehearsal(state, question, index));
  app.render();
  const clip = fault && m.simulator.voice?.faults[fault.id];
  if (clip) playSound(app, m, `fault-${clip}`);
  $('reh-next').focus();
  announce(fault ? `Sai. ${scoredBy(m, app.sim.rule(m))} ${pointsText(fault)}: ${fault.text}` : 'Đúng');
}

function nextRehearsal(app, m) {
  const { no, state, questions, keep } = rehearsal(app, m);
  const next = nextQuestion(state, questions.length);
  keep(next);
  if (next.done) {
    const pass = rehearsalPassed(next, app.sim.rule(m));
    if (!no || app.sim.course(m).exercises.length === 1) app.progress.rehearsed(m, next.score, pass);
    if (m.simulator.voice) playClip(app, m, pass ? 'pass' : 'fail');
  } else playHear(app, m);
  app.render();
  $(next.done ? 'h-rr' : 'reh-h').focus();
}

/** Play a tone or a recorded line, cutting what is playing; returns its name and words. */
function playSound({ ctx, sim }, m, id) {
  sound.stop();
  const tone = TONES.find((t) => t.id === id);
  if (tone) {
    sound.play(id);
    return tone.label;
  }
  const clip = sim.voice(ctx.catalog.base, m).find((c) => c.id === id);
  sound.say(clip);
  return `${clipLabel(clip)}: ${clip.text}`;
}

const playClip = (app, m, id) => announce(playSound(app, m, id));

function onStep(app, m, t) {
  const no = Number(route()[3]);
  const to = t.dataset.step ? Number(t.dataset.step) : cardStep(app, no) + (t.id === 'step-next' ? 1 : -1);
  const other = t.id === 'step-next' ? 'step-prev' : 'step-next';
  goStep(app, m, no, to, t.dataset.step ? `[data-step="${t.dataset.step}"]` : `#${t.id}:not([disabled])`);
  if (!t.dataset.step && document.activeElement === document.body) $(other)?.focus();
  if (t.dataset.step && matchMedia('(max-width: 900px)').matches) $('step-fig')?.scrollIntoView({ block: 'nearest' });
}

function onPlay(app, m) {
  const { ui } = app;
  const no = Number(route()[3]);
  ui.cardPlay = !ui.cardPlay;
  if (ui.cardPlay && cardStep(app, no) >= app.sim.lesson(m, no).steps.length - 1) ui.card = { no, step: 0 };
  app.render();
  $('step-play').focus();
  autoStep(app, m, no);
}

function againRehearsal(app, m) {
  const { keep, no, state } = rehearsal(app, m);
  keep(app.sim.rehearse(m, no, state));
  app.render();
  playHear(app, m);
  $('reh-h').focus();
}

function simRoute(app, m, arg) {
  if (!m.simulator) return { html: `<div class="empty">Module này chưa có sa hình. <a href="#/m/${m.id}">Về ${esc(m.short)}</a></div>`, empty: true };
  const html = simPage(app, m, arg);
  const kind = arg === 'rehearse' ? 'rehearse' : arg ? 'lesson' : 'sim';
  return { html, kind, empty: Boolean(arg && arg !== 'rehearse' && !hasExercise(app, m, Number(arg))) };
}

/** Sa hình `#/m/<id>/sim`, Thẻ bài `…/sim/<no>`, Diễn tập `…/sim/rehearse[/<no>]` and Ngày thi `#/m/<id>/day`. */
export default {
  routes: ['m/sim', 'm/day'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ card: null }),
  boot({ ui }) {
    Object.assign(ui, { cardPlay: false, rehearsals: new Map() });
    window.addEventListener('resize', () => fitLabels(document));
  },
  rendered: () => {
    stopCar();
    fitLabels(document);
  },
  leave(app) {
    sound.stop();
    stopPlay(app);
  },
  crumbs(ctx, m, [, , page, arg]) {
    if (page === 'day') return trail(m, 'Ngày thi');
    if (!arg) return trail(m, 'Sa hình');
    return trail(m, arg === 'rehearse' ? 'Diễn tập' : `Bài ${esc(arg)}`, [`#/m/${m.id}/sim`, 'Sa hình']);
  },
  view(app, m, [, , page, arg]) {
    if (page === 'day') return { html: dayView(app.ctx, m), empty: !m.day };
    return simRoute(app, m, arg);
  },
  arrive(app) { if (route()[3] === 'rehearse' && route()[2] === 'sim') playHear(app, app.module()); },
  onClick(app, t) {
    const m = app.module();
    if (t.dataset.play) playClip(app, m, t.dataset.play);
    else if (t.dataset.pick) pickOption(app, m, Number(t.dataset.pick));
    else if (t.id === 'reh-next') nextRehearsal(app, m);
    else if (t.id === 'reh-again') againRehearsal(app, m);
    else if (t.id === 'step-next' || t.id === 'step-prev' || t.dataset.step) onStep(app, m, t);
    else if (t.id === 'step-play') onPlay(app, m);
    else return false;
    return true;
  },
  onChange(app, t) {
    const { sim, render, module } = app;
    const m = module();
    const restarts = t.name === 'course' && rehearsalStarted(app, m);
    if (t.name === 'course') pickCourse(app, m, t.value);
    else if (t.name === 'gearbox') sim.gearbox(m, t.value);
    else return false;
    render();
    if (restarts) document.querySelector('.course-now').insertAdjacentHTML('afterend', `<p class="small course-reset">${RESTARTS}</p>`);
    document.querySelector(`input[name="${t.name}"][value="${t.value}"]`).focus();
    announce(t.name === 'course' ? `Đã chọn ${sim.course(m).name}.${restarts ? ` ${RESTARTS}` : ''}` : `Hộp số: ${t.value === 'automatic' ? 'Số tự động' : 'Số sàn'}`);
    return true;
  },
};
