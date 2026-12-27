import { isText } from '../../../core/business/classes.js';
import { stageLeft } from '../../learn/business/stages.js';
import { DRAWS, READOUTS } from './readouts.js';

const steer = (v) => (v ? `${Math.abs(v)}° sang ${v > 0 ? 'phải' : 'trái'}` : 'thẳng');
/** What the slider says, by its `unit`. */
const UNITS = { deg: (v) => `${v}°`, percent: (v) => `${Math.round(v)}%`, kmh: (v) => `${v} km/h`, steer };
export const sliderText = ({ unit }, v) => UNITS[unit](v);

/** The slider of a lesson in this state: none when the lesson has none or the option stands still. */
export const sliderOf = ({ slider, options }, { opt }) => (slider && !options.items.find((item) => item.id === opt).still ? slider : null);

/** What a screen reader says as the slider moves: the value, then the lesson's main readout. */
export const sliderSay = (lesson, state) => `${sliderText(lesson.slider, state.v)}, ${READOUTS[lesson.id](state)[0].join(': ')}`;

/** The lessons of `module`, each with its number, its chapter (its first question's) and the questions still to learn, next one first. */
export function visualLessons(module, report) {
  const chapterOf = new Map(module.questions.map((q) => [q.id, q.chapter]));
  return module.visual.map((lesson, i) => ({ ...lesson, no: i + 1, chapter: chapterOf.get(lesson.questions[0]), left: stageLeft({ ids: lesson.questions }, report) }));
}

/** The next value while the figure plays: on from `v`, round again when it loops, null once a single run is over. */
export function playStep({ slider }, plays, v) {
  const next = v + slider.max / 144;
  if (plays === 'loop') return next % slider.max;
  return next < slider.max ? next : null;
}

const isList = (value, least, isItem) => Array.isArray(value) && value.length >= least && value.every(isItem);

function lessonProblem(lesson, ids, taken) {
  const { id, ride, slider, options, guess, steps, questions, start } = lesson ?? {};
  if (!Object.hasOwn(DRAWS, id)) return 'không có hình này';
  const { options: known, range: [least, most] } = DRAWS[id];
  if (!['title', 'goal', 'remember', 'simple', 'source'].every((key) => isText(lesson[key]))) return 'thiếu chữ';
  if (![undefined, 'moto', 'trike'].includes(ride)) return 'xe của bạn sai';
  if (slider !== null && !(isText(slider?.label) && [slider.min, slider.max, slider.step].every(Number.isFinite) && slider.min >= least && slider.max <= most && slider.min < slider.max && slider.step > 0 && Object.hasOwn(UNITS, slider.unit))) return 'thanh kéo sai';
  if (!(isText(options?.label) && isList(options.items, 2, (item) => known.includes(item?.id) && isText(item.label)))) return 'lựa chọn sai';
  const isAt = (at) => at !== null && typeof at === 'object' && (at.v === undefined || (slider !== null && Number.isFinite(at.v) && at.v >= slider.min && at.v <= slider.max)) && (at.opt === undefined || options.items.some((item) => item.id === at.opt));
  if (!isAt(start) || start.opt === undefined || (slider !== null && start.v === undefined)) return 'trạng thái đầu sai';
  if (!(isText(guess?.ask) && isText(guess.why) && isList(guess.options, 2, isText) && guess.options.length <= 3 && Number.isInteger(guess.answer) && guess.answer >= 1 && guess.answer <= guess.options.length && isAt(guess.at))) return 'câu đoán sai';
  if (!isList(steps, 1, (step) => isText(step?.title) && isText(step.text) && isAt(step.at))) return 'các bước sai';
  if (!isList(questions, 1, (no) => ids.has(no) && !taken.has(no))) return 'câu hỏi không có trong bộ hoặc đã ở bài khác';
  return '';
}

/** What is wrong with `visual`, the lessons of a module with these `questions`; an empty list when there is nothing. */
export function visualProblems(visual, questions) {
  if (visual === undefined) return [];
  if (!isList(visual, 1, () => true)) return ['visual: phải là danh sách bài'];
  const ids = new Set(questions.map((q) => q.id));
  const taken = new Set();
  const figures = new Set();
  return visual.flatMap((lesson, i) => {
    const problem = figures.has(lesson?.id) ? 'hình đã dùng ở bài khác' : lessonProblem(lesson, ids, taken);
    figures.add(lesson?.id);
    if (!problem) lesson.questions.forEach((no) => taken.add(no));
    return problem ? [`visual bài ${i + 1}: ${problem}`] : [];
  });
}
