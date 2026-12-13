import assert from 'node:assert/strict';
import { test } from 'node:test';
import { courseKind, moduleProblems, scorer } from '../../../../src/web/core/business/catalog.js';

const RULE = { id: 'r1', effective: '2025-06-01', questions: 1, minutes: 20, passMark: 1, criticalFails: false, draw: [{ chapter: 1, count: 1 }] };
const QUESTIONS = [{ id: 1, chapter: 1, text: 'a', options: ['x', 'y'], answer: 1, critical: false, image: null }];
const fault = (id, points = 5, extra = {}) => ({ id, text: `Lỗi ${id}`, points, every: 'once', exempt: [], ...extra });
const SIM_RULE = {
  id: 'r1', name: 'TT', effective: '2025-06-01', source: 'TT', minutes: 10, start: 100, passMark: 80, extra: [],
  general: [fault('line'), fault('time', 5, { every: '60s', limit: { seconds: 600 } }), fault('out', null)],
  exercises: [{ id: 'eight', no: 1, name: 'Hình số 8', short: 'Số 8', limitSeconds: null, faults: [] }, { id: 'bumps', no: 2, name: 'Gồ ghề', short: 'Gồ ghề', limitSeconds: null, faults: [] }],
};
const exercise = (no) => ({ no, at: [no, 1], view: [0, 0, 10, 5], lesson: { goal: 'Đi', steps: [{ text: 'Bước', at: [1, 1], mark: [1, 1] }], look: ['Nhìn'], traps: [['Sai', 'Sửa']] } });
const question = (no, fault2 = 'line') => ({ no, at: { segment: no - 1, frac: 0.5 }, scene: 'Cảnh', why: 'Vì', options: [{ text: 'Đúng', fault: null }, { text: 'Sai', fault: fault2 }] });
const COURSE = { kind: 'motorbike', name: 'Sân', note: 'Sơ đồ', size: [20, 10], texts: [{ text: 'XUẤT PHÁT', at: [1, 1], size: 0.6 }], marks: [{ kind: 'line', d: 'M0 0 L1 1' }, { kind: 'bar', d: 'M1 1 L2 2' }, { kind: 'bump', d: 'M2 2 L3 3 Z' }], path: { segments: [{ dir: 1, pieces: [{ d: 'M1 1 A2 2 0 1 0 5 1' }] }, { dir: 1, pieces: [{ d: 'M6 1 H9' }] }] }, exercises: [exercise(1), exercise(2)], rehearsal: [question(1), question(2, 'out')] };
const module = (sim = {}, rule = {}) => ({ order: 1, name: 'M', chapters: [{ id: 1, name: 'C' }], rules: [RULE], simulator: { name: 'Sân', beta: true, courses: [{ id: 'mau', file: 'course.json' }], voice: null, rules: [{ ...SIM_RULE, ...rule }], ...sim } });
const problems = (course = COURSE, sim, rule) => moduleProblems(module(sim, rule), QUESTIONS, null, [course]);

test('a motorbike course with its rule sets has no problems, and is told apart from a car course', () => {
  assert.deepEqual(problems(), []);
  const marked = { ...COURSE, exercises: [{ ...exercise(1), lesson: { ...exercise(1).lesson, steps: [{ text: 'Chờ', rule: 'r1', at: { segment: 0 }, mark: [2, 3] }, { text: 'Đi', at: 'end', mark: [4, 3] }] } }, exercise(2)] };
  assert.deepEqual(problems(marked), []);
  const framed = { ...COURSE, exercises: [{ ...exercise(1), lesson: { ...exercise(1).lesson, steps: [{ text: 'Đi', at: [1, 1], mark: [1, 1], view: [0, 0, 4, 3] }] } }, exercise(2)], rehearsal: [{ ...question(1), view: [0, 0, 20, 10] }, question(2, 'out')] };
  assert.deepEqual(problems(framed), [], 'a step or question may carry its own frame');
  const later = { ...SIM_RULE, id: 'r2', effective: '2027-03-01', general: [...SIM_RULE.general, fault('mirror')] };
  const both = { ...module(), rules: [RULE, { ...RULE, id: 'r2', effective: '2027-03-01' }], simulator: { ...module().simulator, rules: [SIM_RULE, later] } };
  assert.deepEqual(moduleProblems(both, QUESTIONS, null, [{ ...COURSE, rehearsal: [question(1), { ...question(1, 'mirror'), rule: 'r2' }, question(2, 'out')] }]), [], 'a question of the later rule set may use its own faults');
  assert.deepEqual([courseKind({ courses: [COURSE] }), courseKind({ courses: [{ kind: undefined }] }), courseKind({ courses: [] }), courseKind({})], ['motorbike', 'car', 'car', 'car']);
});

for (const [name, course, sim, rule, fragment] of [
  ['marks that are not a list', { ...COURSE, marks: null }, {}, {}, 'sân xe mô tô cần'],
  ['texts that are not a list', { ...COURSE, texts: undefined }, {}, {}, 'sân xe mô tô cần'],
  ['a label without a size', { ...COURSE, texts: [{ text: 'Lối vào', at: [1, 1] }] }, {}, {}, 'chữ Lối vào'],
  ['a size that is not two positive numbers', { ...COURSE, size: [20, 0] }, {}, {}, 'size phải là'],
  ['a size that is not a pair', { ...COURSE, size: 20 }, {}, {}, 'size phải là'],
  ['a step without a mark', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a step that plays a sound', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1], mark: [1, 1], sound: 'tut' }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a step that says a line', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1], mark: [1, 1], say: 'start' }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a question that is heard', { ...COURSE, rehearsal: [question(1), { ...question(2), hear: 'chime' }] }, {}, {}, 'bỏ hear'],
  ['questions out of exam order', { ...COURSE, rehearsal: [question(2), question(1)] }, {}, {}, 'theo thứ tự thi'],
  ['a step whose mark is not a point', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1], mark: [1] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a step of an unknown rule set', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1], mark: [1, 1] }, { text: 'Sau', rule: 'r9', at: [1, 1], mark: [1, 1] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a rule set with no step of its own', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', rule: 'r0', at: [1, 1], mark: [1, 1] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['no path', { ...COURSE, path: undefined }, {}, {}, 'sân: path cần segments'],
  ['segments that are not a list', { ...COURSE, path: { segments: {} } }, {}, {}, 'sân: path cần segments'],
  ['a segment with a wrong dir', { ...COURSE, path: { segments: [{ dir: 0, pieces: [{ d: 'M0 0 H1' }] }] } }, {}, {}, 'sân: path cần segments'],
  ['a segment without pieces', { ...COURSE, path: { segments: [{ dir: 1, pieces: [] }] } }, {}, {}, 'sân: path cần segments'],
  ['a piece without d', { ...COURSE, path: { segments: [{ dir: -1, pieces: [{ line: [[0, 0], [1, 0]] }] }] } }, {}, {}, 'sân: path cần segments'],
  ...[
    ['a relative path', 'm0 0 l5 0'],
    ['a path mixing a relative command', 'M0 0 l5 0'],
    ['an arc with compact flags', 'M0 0 A1 1 0 01 2 0'],
    ['a closed path', 'M0 0 L5 0 L5 5 Z'],
    ['a path that does not start with M', 'L5 0'],
    ['a path of one point', 'M0 0'],
    ['a path with a flat arc', 'M0 0 A0 0 0 0 1 2 0 L3 0'],
  ].map(([name, d]) => [name, { ...COURSE, path: { segments: [COURSE.path.segments[0], { dir: 1, pieces: [{ d: 'M6 1 H9' }, { d }] }] } }, {}, {}, 'sân: path, mảnh 2 của đoạn 2: d phải là path SVG tuyệt đối (M, L, H, V, A, C, S, Q)']),
  ['a step without at', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', mark: [1, 1] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a step at a segment the path lacks', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: { segment: 2 }, mark: [1, 1] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a question without at', { ...COURSE, rehearsal: [question(1), { ...question(2), at: undefined }] }, {}, {}, 'câu diễn tập 2: at không phải'],
  ['a question at a fraction past its segment', { ...COURSE, rehearsal: [question(1), { ...question(2), at: { segment: 1, frac: 2 } }] }, {}, {}, 'câu diễn tập 2: at không phải'],
  ['a step off the sample path', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [30, 30], mark: [1, 1] }] } }] }, {}, {}, 'bài 2, bước 1: at cách đường đi mẫu quá 1 m'],
  ['a step whose bike is outside its view', { ...COURSE, exercises: [exercise(1), { ...exercise(2), view: [50, 50, 5, 5] }] }, {}, {}, 'bài 2, bước 1: xe ở at nằm ngoài khung hình'],
  ['a question off the sample path', { ...COURSE, rehearsal: [question(1), { ...question(2), at: [30, 30] }] }, {}, {}, 'câu diễn tập 2: at cách đường đi mẫu quá 1 m'],
  ['a step with a malformed view', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1], mark: [1, 1], view: [0, 0] }] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a step whose bike is outside its own view', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{ text: 'Bước', at: [1, 1], mark: [1, 1], view: [50, 50, 5, 5] }] } }] }, {}, {}, 'bài 2, bước 1: xe ở at nằm ngoài khung hình'],
  ['a question with a malformed view', { ...COURSE, rehearsal: [question(1), { ...question(2), view: [0, 0] }] }, {}, {}, 'câu diễn tập 2: view phải là [x, y, rộng, cao]'],
  ['a question whose bike is outside its own view', { ...COURSE, rehearsal: [question(1), { ...question(2), view: [50, 50, 5, 5] }] }, {}, {}, 'câu diễn tập 2: xe ở at nằm ngoài khung hình'],
  ['a mark of an unknown kind', { ...COURSE, marks: [{ kind: 'kerb', d: 'M0 0' }] }, {}, {}, 'nét kerb'],
  ['a mark without a path', { ...COURSE, marks: [{ kind: 'line' }] }, {}, {}, 'nét line'],
  ['exercises out of order', { ...COURSE, exercises: [exercise(2), exercise(1)] }, {}, {}, 'cần 2 bài, no từ 1 tới 2'],
  ['an exercise without a view', { ...COURSE, exercises: [exercise(1), { ...exercise(2), view: [0, 0] }] }, {}, {}, 'bài 2: cần at, view'],
  ['a lesson without steps', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a step without text', { ...COURSE, exercises: [exercise(1), { ...exercise(2), lesson: { ...exercise(2).lesson, steps: [{}] } }] }, {}, {}, 'bài 2: cần at, view'],
  ['a question about an exercise the course lacks', { ...COURSE, rehearsal: [...COURSE.rehearsal, question(3)] }, {}, {}, 'câu diễn tập 3: cần no từ 1 tới 2'],
  ['a question with one option', { ...COURSE, rehearsal: [question(1), { ...question(2), options: [{ text: 'x', fault: null }] }] }, {}, {}, 'cần 2 hoặc 3 lựa chọn'],
  ['a question with two right options', { ...COURSE, rehearsal: [question(1), { ...question(2), options: [{ text: 'x', fault: null }, { text: 'y', fault: null }] }] }, {}, {}, 'đúng một lựa chọn fault null'],
  ['an option without text', { ...COURSE, rehearsal: [question(1), { ...question(2), options: [{ text: 'Đúng', fault: null }, { fault: 'out' }] }] }, {}, {}, 'lựa chọn cần text'],
  ['a question whose fault the rules lack', { ...COURSE, rehearsal: [question(1), question(2, 'mirror')] }, {}, {}, 'lỗi mirror không có'],
  ['a question of an unknown rule set', { ...COURSE, rehearsal: [question(1), { ...question(1), rule: 'r9' }, question(2, 'out')] }, {}, {}, 'rule r9 không phải'],
  ['a question whose fault its own rule set lacks', { ...COURSE, rehearsal: [question(1), { ...question(1, 'mirror'), rule: 'r1' }, question(2, 'out')] }, {}, {}, 'lỗi mirror không có trong lỗi chung hay lỗi bài 1 của r1'],
  ['an exercise without a question', { ...COURSE, rehearsal: [question(1)] }, {}, {}, 'bài 2 chưa có câu diễn tập nào'],
  ['a voice for a motorbike course', COURSE, { voice: { welcome: 'x' } }, {}, 'voice phải là null'],
  ['a rule set unlike the theory', COURSE, {}, { effective: '2026-01-01' }, 'cùng id và effective'],
  ['a rule set with the wrong exercises', COURSE, {}, { exercises: SIM_RULE.exercises.slice(0, 1) }, 'cần 2 bài, no từ 1 tới 2'],
  ['a fault exempt outside the course', COURSE, {}, { general: [fault('line', 5, { exempt: [3] })] }, 'exempt phải là danh sách số bài 1–2'],
  ['a pass mark above the start', COURSE, {}, { passMark: 120 }, 'passMark phải từ 1 đến 100'],
  ['no minutes', COURSE, {}, { minutes: 0 }, 'minutes phải lớn hơn 0'],
]) {
  test(`a motorbike course is refused for ${name}`, () => assert.ok(problems(course, sim, rule).some((p) => p.includes(fragment)), JSON.stringify(problems(course, sim, rule))));
}

test('no simulator rule sets is refused; rule sets out of date order are refused', () => {
  assert.ok(moduleProblems({ ...module(), simulator: { ...module().simulator, rules: [] } }, QUESTIONS, null, [COURSE]).some((p) => p.includes('không có bộ luật sa hình')));
  const later = { ...SIM_RULE, id: 'r0', effective: '2024-01-01' };
  const twice = { ...module(), rules: [RULE, { ...RULE, id: 'r0', effective: '2024-01-01' }], simulator: { ...module().simulator, rules: [SIM_RULE, later] } };
  assert.ok(moduleProblems(twice, QUESTIONS, null, [COURSE]).some((p) => p.includes('effective phải tăng dần')));
});

test('the 15 s, 30 s and 60 s intervals are allowed, others are not', () => {
  for (const every of ['15s', '30s']) assert.deepEqual(problems(COURSE, {}, { general: [fault('line'), fault('t', 5, { every }), fault('out', null)] }), []);
  assert.ok(problems(COURSE, {}, { general: [fault('line'), fault('t', 5, { every: '7s' }), fault('out', null)] }).some((p) => p.includes('every 7s')));
});

test('two motorbike courses report a module problem once, unprefixed, and a course problem under its own file', () => {
  const two = (rule, second = COURSE) => moduleProblems(module({ courses: [{ id: 'mau', file: 'course.json' }, { id: 'x', file: 'x.json' }] }, rule), QUESTIONS, null, [COURSE, second]);
  assert.deepEqual(two({ minutes: 0 }).filter((p) => p.includes('minutes')).map((p) => p.startsWith('course.json') || p.startsWith('x.json')), [false]);
  assert.deepEqual(two({}, { ...COURSE, marks: null }), ['x.json: sa hình: sân xe mô tô cần marks, texts, exercises và rehearsal là danh sách']);
  assert.deepEqual(two({}, { ...COURSE, exercises: [exercise(1)] }).filter((p) => p.includes('cần 2 bài')), ['x.json: sân: cần 2 bài, no từ 1 tới 2']);
  assert.deepEqual(two({}, { ...COURSE, car: { number: 9 } }), []);
});

const TRIKE = { type: 'trike', length: 2.5, width: 1.4, illustrative: true };
const TRAILER = { type: 'trailer', length: 4.4, width: 1.7, trailer: { length: 5, width: 2, hitch: 2.2, tow: 3.7, axle: 0 } };
const FIGURE = { ...COURSE, kind: 'figure', vehicle: TRIKE, marks: [{ kind: 'line', d: 'M0 0 L1 1' }, { kind: 'gate', d: 'M1 1 L1 2' }, { kind: 'pole', d: 'M3 3 A.25 .25 0 1 1 2.5 3 Z' }] };
const OWN = [fault('time', 5, { every: '30s', limit: { seconds: 180 } }), fault('kerb', null)];
const ownRule = { exercises: [{ ...SIM_RULE.exercises[0], limitSeconds: 180, faults: OWN }, SIM_RULE.exercises[1]] };

test('a figure course (sân hình) with a trike or a trailer, gates and poles, and questions on an exercise\'s own faults has no problems', () => {
  assert.deepEqual(problems(FIGURE), []);
  assert.deepEqual(problems({ ...FIGURE, vehicle: TRAILER }), []);
  assert.deepEqual(problems({ ...FIGURE, rehearsal: [question(1, 'kerb'), question(2, 'out')] }, {}, ownRule), [], 'bài 1 may ask about its own fault');
  assert.equal(courseKind({ courses: [FIGURE] }), 'figure');
});

for (const [name, course, rule, fragment] of [
  ['a bar, which only a motorbike course paints', { ...FIGURE, marks: [{ kind: 'bar', d: 'M0 0 L1 1' }] }, {}, 'sân: nét bar cần kind là line, gate, pole'],
  ['no vehicle', { ...FIGURE, vehicle: undefined }, {}, 'sân: vehicle cần'],
  ['a vehicle of an unknown type', { ...FIGURE, vehicle: { ...TRIKE, type: 'bike' } }, {}, 'sân: vehicle cần'],
  ['a vehicle without a size', { ...FIGURE, vehicle: { type: 'trike', length: 2 } }, {}, 'sân: vehicle cần'],
  ['a trailer without its coupling', { ...FIGURE, vehicle: { ...TRAILER, trailer: { ...TRAILER.trailer, hitch: undefined } } }, {}, 'sân: vehicle cần'],
  ['a trailer without its axle', { ...FIGURE, vehicle: { ...TRAILER, trailer: { ...TRAILER.trailer, axle: null } } }, {}, 'sân: vehicle cần'],
  ['a trailer with no trailer', { ...FIGURE, vehicle: { ...TRAILER, trailer: undefined } }, {}, 'sân: vehicle cần'],
  ['an illustrative flag that is not true', { ...FIGURE, vehicle: { ...TRIKE, illustrative: false } }, {}, 'sân: vehicle cần'],
  ['a question on another exercise\'s own fault', { ...FIGURE, rehearsal: [question(1), question(2, 'kerb')] }, ownRule, 'lỗi kerb không có trong lỗi chung hay lỗi bài 2 của r1'],
  ['a voice', FIGURE, { }, 'sân hình không có khẩu lệnh'],
  ['marks that are not a list', { ...FIGURE, marks: null }, {}, 'sân hình cần marks'],
  ['a question that is heard', { ...FIGURE, rehearsal: [question(1), { ...question(2), hear: 'chime' }] }, {}, 'sân hình không có khẩu lệnh, bỏ hear'],
]) {
  test(`a figure course is refused for ${name}`, () => {
    const found = name === 'a voice' ? moduleProblems(module({ voice: { welcome: 'x' } }), QUESTIONS, null, [course]) : problems(course, {}, rule);
    assert.ok(found.some((p) => p.includes(fragment)), JSON.stringify(found));
  });
}

test('who scores a drawn course: the rule set\'s scoring, unverified when null or absent; any other value is refused', () => {
  assert.deepEqual(['device', 'examiner', null, undefined].map((scoring) => scorer({ scoring }).verdict), ['Máy chấm', 'Sát hạch viên chấm', 'Thi thật', 'Thi thật']);
  assert.match(scorer({ scoring: null }).who, /chưa kiểm được/);
  for (const scoring of ['device', 'examiner', null]) assert.deepEqual(problems(FIGURE, {}, { scoring }), []);
  assert.ok(problems(FIGURE, {}, { scoring: 'robot' }).some((p) => p.includes('scoring phải là device, examiner hoặc null')));
});
