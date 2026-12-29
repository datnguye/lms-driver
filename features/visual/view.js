import { questionOf } from '../../core/business/exam.js';
import { ICON, askFriendButton, esc, meter } from '../../core/presentation/format.js';
import { questionHtml } from '../../core/presentation/views.js';
import { answerForm, answeredHtml } from '../learn/learn-page.js';
import { PLAYS, READOUTS } from './business/readouts.js';
import { sliderOf, sliderSay, sliderText, visualLessons } from './business/visual.js';
import { FIGURES } from './figures/index.js';

export const lessonsOf = (ctx, m) => visualLessons(m, ctx.progress.weak(m));
const listHref = (m) => `#/m/${m.id}/visual`;
const lessonHref = (m, no) => `${listHref(m)}/${no}`;
const NONE = (m) => ({ html: `<div class="empty">Module này chưa có Học bằng hình. <a href="#/m/${m.id}">Về ${esc(m.short)}</a></div>`, empty: true });

/** The figure in `state`; its alternative text says the state in words, also while the drawing (at `v`) is still on its way there. A thumbnail carries neither words nor meaning. */
export function figureHtml(lesson, state, { thumb = false, v = state.v } = {}) {
  const said = `${lesson.title}. ${READOUTS[lesson.id](state).map((pair) => pair.join(': ')).join('. ')}`;
  return `<svg class="visual-fig${thumb ? ' thumb' : ''}" viewBox="0 0 400 270" ${thumb ? 'aria-hidden="true"' : `role="img" aria-label="${esc(said)}"`}>${FIGURES[lesson.id]({ ...state, v, ride: lesson.ride })}</svg>`;
}
export const readoutHtml = (lesson, state) => READOUTS[lesson.id](state).map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('');

/** The way in from Lý thuyết (`chapter` null) and from a chapter's Ôn tập page: nothing when there are no lessons for it. */
export function visualLink(m, chapter = null) {
  if (!m.visual.length) return '';
  const chapterOf = (lesson) => questionOf(m, lesson.questions[0]).chapter;
  const count = m.visual.filter((lesson) => chapter === null || chapterOf(lesson) === chapter).length;
  if (!count) return '';
  return `<p class="stats-link game-link"><a href="${listHref(m)}"${chapter === null ? '' : ` data-open="visual-${chapter}"`}>${ICON.car}Học bằng hình</a></p><p class="muted small visual-note">${count} bài có hình kéo thử được${chapter === null ? '' : ' cho chương này'}.</p>`;
}

const card = (m, lesson) => {
  const total = lesson.questions.length;
  const done = total - lesson.left.length;
  return `<li><a class="panel" href="${lessonHref(m, lesson.no)}">${figureHtml(lesson, { ...lesson.start, ...lesson.steps[0].at }, { thumb: true })}<span class="visual-name"><b>${lesson.no}. ${esc(lesson.title)}</b><span class="muted small">${esc(lesson.goal)}</span><span class="${done === total ? 'tag ok' : 'muted small'}">${done === total ? '✓ Xong' : `${done}/${total} câu`}</span></span></a></li>`;
};

/** Học bằng hình `#/m/<id>/visual`: how far the learner is, and the lessons by chapter; the chapter to go on with is open. */
export function visualListView(ctx, m) {
  if (!m.visual.length) return NONE(m);
  const lessons = lessonsOf(ctx, m);
  const count = (list, key) => list.reduce((sum, lesson) => sum + lesson[key].length, 0);
  const total = count(lessons, 'questions');
  const learned = total - count(lessons, 'left');
  const next = lessons.find((lesson) => lesson.left.length);
  const chapters = m.chapters.filter((c) => lessons.some((lesson) => lesson.chapter === c.id));
  return `<h1>Học bằng hình · ${esc(m.short)}</h1>
    <p class="lead">Mỗi bài một hình: đoán trước, kéo thử, rồi trả lời câu trong đề. ${lessons.length} bài đi hết ${total} câu của ${chapters.length} chương ${esc(chapters.map((c) => c.short).join('; '))}.</p>
    <section class="panel learn-top" aria-label="Tiến độ">${meter(learned, total, `Đã học ${learned}/${total} câu`)}<div class="row"><p class="path-state">Đã học <b>${learned}/${total}</b> câu</p>${next ? `<a class="btn primary" href="${lessonHref(m, next.no)}">${ICON.cap}Học bài ${next.no}</a>` : `<a class="btn primary" href="#/m/${m.id}/theory">${ICON.play}Vào thi thử</a>`}</div></section>
    ${chapters.map((c) => {
      const own = lessons.filter((lesson) => lesson.chapter === c.id);
      const all = count(own, 'questions');
      return `<details class="visual-chapter" id="visual-${c.id}" ${c.id === (next ?? lessons[0]).chapter ? 'open' : ''}><summary><h2>${esc(c.short)}</h2><span class="muted">${own.length} bài · ${all - count(own, 'left')}/${all} câu</span>${ICON.down}</summary><ol class="visual-list" start="${own[0].no}">${own.map((lesson) => card(m, lesson)).join('')}</ol></details>`;
    }).join('')}`;
}

function guessHtml({ guess: { ask, options, answer, why } }, picked) {
  const right = picked === answer;
  return `<section class="panel" aria-labelledby="h-guess"><h2 id="h-guess">Đoán thử</h2><p>${esc(ask)}</p>
    ${picked ? `<div class="reh-verdict ${right ? '' : 'bad'}" id="visual-why" tabindex="-1"><p><b>${right ? '✓ Đoán đúng' : `✕ Chưa đúng: ${esc(options[answer - 1])}`}</b></p><p>${esc(why)}</p></div>`
      : `<div class="options">${options.map((option, i) => `<button class="option drill" data-visual-guess="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(option)}</span></button>`).join('')}</div>`}</section>`;
}

const stepHtml = ({ steps }, at) => `<section class="panel" aria-labelledby="h-step"><p class="muted small">Bước ${at + 1}/${steps.length}</p><h2 id="h-step" tabindex="-1">${esc(steps[at].title)}</h2><p>${esc(steps[at].text)}</p>
    <div class="row"><button id="visual-prev" ${at ? '' : 'disabled'}>${ICON.back}Bước trước</button><button id="visual-next" ${at < steps.length - 1 ? '' : 'disabled'}>Bước sau${ICON.chev}</button></div></section>`;

function questionsHtml(ctx, m, lesson, count) {
  const total = lesson.questions.length;
  const done = total - lesson.left.length;
  const now = lesson.questions.includes(ctx.ui.learn?.id) ? ctx.ui.learn : null;
  const finished = !lesson.left.length && !now;
  const head = `<div class="learn-bar"><h2 id="${finished ? 'h-done' : 'h-visual-q'}" tabindex="-1">Câu trong đề</h2><span class="muted">Đã học <b>${done}/${total}</b> câu</span></div>${meter(done, total, `Đã học ${done}/${total} câu của bài`)}`;
  if (finished) {
    return `<section class="panel visual-q" aria-labelledby="h-done">${head}<p class="visual-done"><b>✓ Xong bài ${lesson.no}.</b> Bạn đã trả lời đúng cả ${total} câu.</p><div class="row">${lesson.no < count ? `<a class="btn primary" href="${lessonHref(m, lesson.no + 1)}">Học bài ${lesson.no + 1}${ICON.chev}</a>` : ''}<a class="btn" href="${listHref(m)}">${ICON.back}Xem các bài</a></div></section>`;
  }
  const question = questionOf(m, now?.id ?? lesson.left[0]);
  const crit = question.critical && ctx.progress.selectedRule(m).criticalFails ? '<span class="tag crit">⚠ Điểm liệt</span>' : '';
  return `<section class="panel visual-q" aria-labelledby="h-visual-q">${head}<div class="row q-tags"><span class="tag">Câu ${question.id}</span>${crit}${askFriendButton(question.id)}</div>
    ${questionHtml(ctx, m, question, '')}${now ? answeredHtml(ctx, m, question, now.chosen, lesson.left.length, 'bài') : answerForm(question)}</section>`;
}

/** One lesson `#/m/<id>/visual/<no>`: the figure to drag, Đoán thử, the steps, Nhớ để thi and Câu trong đề. `ui.visual` holds its state. */
export function visualView(ctx, m, no) {
  if (!m.visual.length) return NONE(m);
  const lessons = lessonsOf(ctx, m);
  const lesson = lessons[no - 1];
  if (!lesson) return `<div class="empty">Không có bài này. <a href="${listHref(m)}">Xem các bài</a></div>`;
  ctx.ui.visual ??= { state: { ...lesson.start }, step: 0, guess: 0, timer: 0 };
  const { state, step, guess, timer } = ctx.ui.visual;
  const slider = sliderOf(lesson, state);
  return `<div class="learn-bar"><h1>Bài ${no} · ${esc(lesson.title)}</h1><span class="muted">Bài ${no}/${lessons.length}</span></div><p class="lead">${esc(lesson.goal)}</p>
    <div class="visual-grid"><section class="panel visual-stage" aria-label="Hình kéo thử">
      <div id="visual-fig" class="live">${figureHtml(lesson, state)}</div><dl class="visual-read" id="visual-read">${readoutHtml(lesson, state)}</dl>
      ${slider ? `<div class="visual-slide"><label for="visual-v">${esc(slider.label)}</label><output id="visual-out" for="visual-v" aria-live="off">${sliderText(slider, state.v)}</output><input type="range" id="visual-v" min="${slider.min}" max="${slider.max}" step="${slider.step}" value="${state.v}" aria-valuetext="${esc(sliderSay(lesson, state))}"></div>` : ''}
      ${slider && PLAYS[lesson.id] ? `<button id="visual-play">${playLabel(timer)}</button>` : ''}
      <fieldset class="seg visual-opts"><legend>${esc(lesson.options.label)}</legend>${lesson.options.items.map(({ id, label }) => `<label class="chip-radio"><input type="radio" name="visual-opt" id="visual-opt-${esc(id)}" value="${esc(id)}" ${id === state.opt ? 'checked' : ''}> ${esc(label)}</label>`).join('')}</fieldset></section>
    <div class="stack-col">${guessHtml(lesson, guess)}${stepHtml(lesson, step)}<section class="panel" aria-labelledby="h-keep"><h2 id="h-keep">Nhớ để thi</h2><p>${esc(lesson.remember)}</p><p class="muted small">Hình đơn giản hóa những gì: ${esc(lesson.simple)}</p><p class="muted small">Căn cứ: ${esc(lesson.source)}</p></section></div></div>
    ${questionsHtml(ctx, m, lesson, lessons.length)}`;
}

export const playLabel = (playing) => (playing ? `${ICON.pause}Dừng` : `${ICON.play}Cho chạy`);
