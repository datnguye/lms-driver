/** Học bằng hình: the page's own code (visual-port.js) on the mockup's state; only the scenarios are written here. */
const visualLessonsOf = (m) => VISUAL.lessonsOf(VISUAL_CTX, m);
const visualRoute = (m, no) => (no ? VISUAL.visualView(VISUAL_CTX, m, Number(no)) : VISUAL.visualListView(VISUAL_CTX, m));
const visualLink = (m, chapter) => VISUAL.visualLink(m, chapter);
const visualTake = (handler, ...args) => Boolean(S.visual) && VISUAL_PAGE.page[handler](VISUAL_APP, ...args);
const visualClick = (t) => visualTake('onClick', t);
function visualLeave() { VISUAL_PAGE.page.leave(VISUAL_APP); S.visual = null; }
VISUAL_PAGE.page.boot();
document.addEventListener('input', (ev) => visualTake('onInput', ev.target));

const VISUAL_B = MODULES.find((m) => m.id === 'b');
const VISUAL_SCENARIOS = [['visual', 'Học bằng hình: các bài'], ...VISUAL_B.visual.map((x, i) => [`visual-${i + 1}`, `Học bằng hình: bài ${i + 1}, ${x.title}`]), ['visual-guess', 'Học bằng hình: đoán sai, hình đổi theo'], ['visual-answer', 'Học bằng hình: trả lời sai câu trong đề'], ['visual-done', 'Học bằng hình: xong bài'], ['visual-missing', 'Học bằng hình: bài không có'], ['visual-c', 'Học bằng hình: hạng C dùng chung bài với B'], ...['a1', 'b1'].flatMap((id) => [[`visual-${id}`, `Học bằng hình: hạng ${id.toUpperCase()}`], ...MODULES.find((m) => m.id === id).visual.map((x, i) => [`visual-${id}-${i + 1}`, `Học bằng hình: hạng ${id.toUpperCase()}, bài ${i + 1}, ${x.title}`])])];
SCENARIOS.splice(SCENARIOS.findIndex(([id]) => id === 'exam'), 0, ...VISUAL_SCENARIOS);
const VISUAL_AT = { visual: '', 'visual-guess': '/17', 'visual-answer': '/13', 'visual-done': '/13', 'visual-missing': '/99' };
const VISUAL_ROUTES = Object.fromEntries(VISUAL_SCENARIOS.map(([id]) => {
  const [, own, no] = id.match(/^visual-([a-z]\d?)(?:-(\d+))?$/) ?? [];
  return [id, own ? `#/m/${own}/visual${no ? `/${no}` : ''}` : `#/m/b/visual${VISUAL_AT[id] ?? `/${id.slice(7)}`}`];
}));
function visualScenario(m, name) {
  visualLeave();
  if (!name.startsWith('visual')) return;
  const lesson = (no) => VISUAL_B.visual[no - 1];
  S.learned = new Set([...lesson(1).questions, ...lesson(14).questions]);
  if (name === 'visual-guess') S.visual = { state: { ...lesson(17).start, ...lesson(17).guess.at }, step: 0, guess: 1, timer: 0 };
  if (name === 'visual-answer') { S.pickNow = { id: lesson(13).questions[0], n: 1 }; S.later = [S.pickNow.id]; }
  if (name === 'visual-done') lesson(13).questions.forEach((id) => S.learned.add(id));
}
