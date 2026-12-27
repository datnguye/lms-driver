/** Check one module's data against the spec; every problem is a Vietnamese sentence for the page, an empty list means well-formed. */
import { NO_CLASSES, classProblems, isText } from './classes.js';
import { signProblems } from './signs.js';
import { isAbsolutePath, samplePath } from '../../features/sim/business/course.js';
import { buildPath, pathIndex } from '../../features/sim/business/path.js';
import { stepPool } from './exam.js';
import { visualProblems } from '../../features/visual/business/visual.js';
import { roadProblems } from '../../features/game/business/road-test.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EVERY = ['once', '3s', '5s', '15s', '30s', '60s', '120s'];
/** The drawn courses: the nét each may paint, and its name in a problem. */
const DRAWN = { motorbike: { marks: ['line', 'bar', 'bump'], name: 'sân xe mô tô' }, figure: { marks: ['line', 'gate', 'pole'], name: 'sân hình' } };
const SCORING = [null, 'device', 'examiner'];
const LIMIT_KEYS = ['seconds', 'mm', 'rpm', 'm', 'kmh'];
const AMBER = ['go', 'stopUnlessPastLine'];
const SIGN_KINDS = ['stop', 'pedestrian', 'slopeUp', 'slopeDown', 'straight', 'junction', 'signals', 'parking', 'railNoBarrier', 'railCross', 'gearUp', 'gearDown', 'gearEnd'];
/** The 2.1.15.x signs of an exercise, by its kind (its own fields), not its number: courses of 11 and of 10 exercises number them apart. */
const REQUIRED_SIGNS = [
  [(e) => e.crosswalk && !e.box, ['stop', 'pedestrian']],
  [(e) => e.slope, ['stop', 'slopeUp', 'slopeDown']],
  [(e) => e.box, ['straight', 'junction', 'signals']],
  [(e) => e.bays, ['parking']],
  [(e) => e.rails, ['railNoBarrier', 'railCross', 'stop']],
  [(e) => e.straight, ['gearUp', 'gearDown', 'gearEnd']],
];
/** Hạng B drives 11 exercises, C1, C, D1, D2, D drive 10; the parallel bay is 1,5a long on the first (Hình 14), 5a/3 on the second (Hình 15). */
const PARALLEL_LENGTH = { 11: 1.5, 10: 5 / 3 };
const HAZARDS_BY_TYPE = { 1: 5, 2: 3 };
const TOLERANCE = 0.05;
const upTo = (count) => Array.from({ length: count }, (_, i) => i + 1);

const isNote = (value) => value === null || isText(value);

const isGroups = (groups) => groups === undefined || (Array.isArray(groups) && groups.every((g) => [g?.id, g?.short, g?.name].every(isText)));

/** The site's own fields on an official question: its sign group and its explanation. */
function extraProblems({ id, group, explain }, groups, strict) {
  const grouped = !strict || (groups ? groups.some((g) => g.id === group) : group === undefined);
  const explained = explain === undefined || (isText(explain?.why) && isNote(explain.tip) && isNote(explain.source));
  return [...(grouped ? [] : [`câu ${id} có group ${group}, không khớp groups của chương`]), ...(explained ? [] : [`câu ${id}: explain cần why là chữ, tip và source là chữ hoặc null`])];
}

function questionProblems(module, questions, imageNames) {
  const chapters = new Map(module.chapters.map((c) => [c.id, c]));
  const images = imageNames && new Set(imageNames);
  const problems = questions.every((q, i) => q.id === i + 1) ? [] : ['id câu hỏi phải liên tục từ 1'];
  problems.push(...module.chapters.filter((c) => !isGroups(c.groups)).map((c) => `chương ${c.id}: groups cần id, short, name`));
  if (problems.length) return problems;
  for (const q of questions) {
    if (q.options.length < 2 || q.options.length > 4) problems.push(`câu ${q.id} cần 2 đến 4 đáp án`);
    if (!Number.isInteger(q.answer) || q.answer < 1 || q.answer > q.options.length) problems.push(`câu ${q.id} có answer ${q.answer} nhưng chỉ ${q.options.length} đáp án`);
    if (!chapters.has(q.chapter)) problems.push(`câu ${q.id} thuộc chương ${q.chapter}, chương này không có trong chapters`);
    problems.push(...extraProblems(q, chapters.get(q.chapter)?.groups, images));
    if (images && q.image && !images.has(q.image)) problems.push(`câu ${q.id} thiếu images/${q.image}`);
  }
  return problems;
}

function drawProblems(rule, questions) {
  const total = rule.draw.reduce((sum, step) => sum + step.count, 0);
  const problems = total === rule.questions ? [] : [`bộ luật ${rule.id}: draw cộng lại ${total}, không phải ${rule.questions}`];
  for (const step of rule.draw) {
    const critical = step.from === 'critical';
    const pool = stepPool(rule, step, questions).length;
    if (pool < step.count) problems.push(`bộ luật ${rule.id}: rút ${step.count} câu từ ${critical ? 'câu điểm liệt' : `chương ${[step.chapter].flat().join(' và ')}`}, nhưng chỉ có ${pool}`);
    if (critical && !rule.criticalFails) problems.push(`bộ luật ${rule.id}: có lượt rút điểm liệt thì criticalFails phải là true`);
  }
  return problems;
}

function ruleProblems(rules, questions) {
  if (!rules.length) return ['không có bộ luật thi nào'];
  const problems = new Set(rules.map((r) => r.id)).size === rules.length ? [] : ['id bộ luật phải duy nhất'];
  rules.forEach((rule, i) => {
    if (!DATE.test(rule.effective)) problems.push(`bộ luật ${rule.id}: effective phải là YYYY-MM-DD`);
    else if (i && rule.effective <= rules[i - 1].effective) problems.push(`bộ luật ${rule.id}: effective phải tăng dần`);
    if (!(rule.passMark >= 1 && rule.passMark <= rule.questions)) problems.push(`bộ luật ${rule.id}: passMark phải từ 1 đến ${rule.questions}`);
    if (!(rule.minutes > 0)) problems.push(`bộ luật ${rule.id}: minutes phải lớn hơn 0`);
    if (rule.draw) problems.push(...drawProblems(rule, questions));
    if (rule.road !== undefined) problems.push(...roadProblems(rule.road).map((p) => `bộ luật ${rule.id}: ${p}`));
  });
  return problems;
}

const near = (actual, expected) => Math.abs(actual - expected) <= expected * TOLERANCE;
const metres = (value) => value.toFixed(2).replace('.', ',');
const sides = ([x1, y1, x2, y2]) => [Math.abs(x2 - x1), Math.abs(y2 - y1)].sort((a, b) => a - b);
const centre = ([x1, y1, x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];
const along = (point, [x1, y1, x2, y2]) => ((point[0] - x1) * (x2 - x1) + (point[1] - y1) * (y2 - y1)) / Math.hypot(x2 - x1, y2 - y1);
const offset = (point, [x1, y1, x2, y2]) => Math.abs((point[0] - x1) * (y2 - y1) - (point[1] - y1) * (x2 - x1)) / Math.hypot(x2 - x1, y2 - y1);

function faultProblems(where, faults, nos) {
  const problems = new Set(faults.map((f) => f.id)).size === faults.length ? [] : [`${where}: id lỗi phải duy nhất`];
  for (const fault of faults) {
    if (!fault.text) problems.push(`${where}: lỗi ${fault.id} thiếu text`);
    if (!EVERY.includes(fault.every)) problems.push(`${where}: lỗi ${fault.id} có every ${fault.every} không hợp lệ`);
    if (!(fault.points === null || fault.points > 0)) problems.push(`${where}: lỗi ${fault.id} có points phải lớn hơn 0 hoặc null`);
    if (fault.limit && !LIMIT_KEYS.some((key) => typeof fault.limit[key] === 'number')) problems.push(`${where}: lỗi ${fault.id} có limit không hợp lệ`);
    if (!Array.isArray(fault.exempt) || !fault.exempt.every((no) => nos.includes(no))) problems.push(`${where}: lỗi ${fault.id} có exempt phải là danh sách số bài 1–${nos.length}`);
  }
  return problems;
}

/** Rule sets of a course with `nos` exercises; the speed, stop tolerance and amber light of the car course are checked by `carRuleProblems`. */
function simRuleProblems(rules, theoryRules, nos) {
  if (!rules.length) return ['sa hình: không có bộ luật sa hình nào'];
  return rules.flatMap((rule, i) => {
    const where = `bộ luật sa hình ${rule.id}`;
    const problems = theoryRules.some((r) => r.id === rule.id && r.effective === rule.effective) ? [] : [`${where}: phải cùng id và effective với một bộ luật thi`];
    if (i && rule.effective <= rules[i - 1].effective) problems.push(`${where}: effective phải tăng dần`);
    if (!(rule.minutes > 0)) problems.push(`${where}: minutes phải lớn hơn 0`);
    if (!(rule.passMark >= 1 && rule.passMark <= rule.start)) problems.push(`${where}: passMark phải từ 1 đến ${rule.start}`);
    if (rule.scoring !== undefined && !SCORING.includes(rule.scoring)) problems.push(`${where}: scoring phải là device, examiner hoặc null`);
    if (rule.exercises.map((e) => e.no).join() !== nos.join()) problems.push(`${where}: cần ${nos.length} bài, no từ 1 tới ${nos.length}`);
    problems.push(...faultProblems(`${where}, lỗi chung`, [...rule.general, ...rule.extra], nos));
    rule.exercises.forEach((e) => problems.push(...faultProblems(`${where}, bài ${e.no}`, e.faults, nos)));
    return problems;
  });
}

function carRuleProblems(where, rule) {
  const problems = rule.speedLimit > 0 && rule.stopTolerance.default > 0 ? [] : [`${where}: speedLimit và stopTolerance.default phải lớn hơn 0`];
  const unknown = Object.keys(rule.stopTolerance).filter((id) => id !== 'default' && !rule.exercises.some((e) => e.id === id));
  if (unknown.length) problems.push(`${where}: stopTolerance có khóa ${unknown.join(', ')}, phải là default hoặc id một bài`);
  if (!AMBER.includes(rule.amber)) problems.push(`${where}: amber phải là go hoặc stopUnlessPastLine`);
  return problems;
}

function voiceProblems({ voice, rules }, nos) {
  const problems = nos.slice(1).filter((no) => !voice.names[no]).map((no) => `sa hình: voice.names thiếu bài ${no}`);
  const ids = new Set(rules.flatMap((r) => [...r.general, ...r.extra, ...r.exercises.flatMap((e) => e.faults)]).map((f) => f.id));
  for (const [id, clip] of Object.entries(voice.faults)) {
    if (!ids.has(id)) problems.push(`sa hình: voice.faults có lỗi ${id}, lỗi này không có trong bộ luật`);
    if (!voice.clips[clip]) problems.push(`sa hình: voice.faults ghép lỗi ${id} với khóa câu ${clip}, khóa này không có trong voice.clips`);
  }
  if (!voice.welcome.includes('{number}')) problems.push('sa hình: voice.welcome phải có {number}');
  return problems;
}

/** The voice catalogue: one file `voice/<id>.mp3` per line the examiner reads, derived from the keys of `simulator.voice`. */
export function voiceCatalogue({ voice }, car) {
  return [
    { id: 'welcome', text: voice.welcome.replace('{number}', car.number) },
    { id: 'start', text: voice.start },
    ...Object.entries(voice.names).map(([no, name]) => ({ id: `next-${no}`, text: voice.next.replace('{name}', name) })),
    ...Object.entries(voice.clips).map(([key, text]) => ({ id: `fault-${key}`, text })),
    { id: 'pass', text: voice.pass },
    { id: 'fail', text: voice.fail },
  ];
}

function sizeProblems(e, { car, lanes }, count) {
  const where = `sân, bài ${e.no}`;
  const problems = [];
  const expect = (label, actual, expected) => {
    if (!near(actual, expected)) problems.push(`${where}: ${label} ${metres(actual)} m, QCVN 15:2026 cần ${metres(expected)} m`);
  };
  for (const line of e.lines.track ?? []) expect('vệt bánh xe dài', sides(line)[1], car.length);
  if (e.lines.track) expect('vệt bánh xe rộng (giữa hai vạch)', offset(centre(e.lines.track[1]), e.lines.track[0]) - lanes.line, car.tyre + 0.2);
  if (e.corners) {
    expect('đường vòng vuông góc dài', Math.hypot(e.corners[1][0] - e.corners[0][0], e.corners[1][1] - e.corners[0][1]), 2 * car.length);
    expect('đường vòng vuông góc rộng', lanes.width - lanes.line, 2.2 * car.width);
  }
  for (const bay of e.backup ? e.bays : []) {
    expect('chuồng ghép dọc rộng', sides(bay)[0], car.width + 0.6);
    expect('chuồng ghép dọc dài', sides(bay)[1], car.length + 1);
  }
  if (e.backup && sides(e.backup)[0] < 1.2 * car.length * (1 - TOLERANCE)) problems.push(`${where}: khoảng lùi sâu ${metres(sides(e.backup)[0])} m, cần từ ${metres(1.2 * car.length)} m`);
  for (const bay of e.pockets ? e.bays : []) {
    expect('chuồng ghép ngang sâu', sides(bay)[0], 1.25 * car.width);
    expect('chuồng ghép ngang dài', sides(bay)[1], PARALLEL_LENGTH[count] * car.length);
  }
  if (e.bays && !e.bays[e.examBay]) problems.push(`${where}: examBay ${e.examBay} không có trong bays`);
  return problems;
}

function placeProblems(e, course) {
  const where = `sân, bài ${e.no}`;
  const problems = [];
  if (e.slope) {
    const { foot, dir, up, grade } = e.slope;
    const stop = centre(e.lines.stop[0]);
    if (!near(up, 15) || !near(grade, 0.1)) problems.push(`${where}: dốc phải dài 15 m, độ dốc 10%`);
    if ((stop[0] - foot[0]) * dir[0] + (stop[1] - foot[1]) * dir[1] < 6) problems.push(`${where}: vạch dừng phải cách chân dốc từ 6 m`);
  }
  if (e.rails && Math.min(...e.rails.map((rail) => offset(centre(e.lines.stop[0]), rail))) < 5) problems.push(`${where}: vạch dừng phải cách ray ngoài từ 5 m`);
  if (e.straight) {
    const [x1, y1, x2, y2] = e.straight;
    const at = (kind) => {
      const sign = course.signs.find((s) => s.no === e.no && s.kind === kind) ?? {};
      return along([sign.x, sign.y], e.straight);
    };
    if (Math.hypot(x2 - x1, y2 - y1) < 100) problems.push(`${where}: đoạn thay đổi số phải thẳng từ 100 m`);
    if (at('gearUp') < 20 * (1 - TOLERANCE) || !near(at('gearDown') - at('gearUp'), 25) || !near(at('gearEnd') - at('gearDown'), 25)) problems.push(`${where}: ba biển đổi số phải cách đầu đoạn 20 m, rồi 25 m, rồi 25 m`);
  }
  return problems;
}

/** Check a course.json against the spec and QCVN 15:2026 (5% tolerance) for the course's own car; `nos` are the module's exercise numbers, its first rule set's. */
export function courseProblems(course, nos) {
  const problems = [];
  const last = nos.length;
  if (course.exercises.map((e) => e.no).join() !== nos.join()) problems.push(`sân: cần ${last} bài, no từ 1 tới ${last}`);
  if ([...course.order].sort((a, b) => a - b).join() !== nos.join() || course.order[0] !== 1 || course.order.at(-1) !== last) problems.push(`sân: order phải là hoán vị của 1–${last}, bắt đầu bằng 1, kết thúc bằng ${last}`);
  const route = samplePath(course.route, 1);
  if (Math.hypot(route[0][0] - route.at(-1)[0], route[0][1] - route.at(-1)[1]) > 0.01) problems.push('sân: tuyến phải liền một vòng');
  if (course.lanes.width - course.lanes.line < 3.5) problems.push('sân: làn phải rộng từ 3,5 m');
  if (course.hazards.length !== HAZARDS_BY_TYPE[course.type]) problems.push(`sân loại ${course.type} cần ${HAZARDS_BY_TYPE[course.type]} vị trí tình huống nguy hiểm, có ${course.hazards.length}`);
  for (const sign of course.signs) {
    if (!nos.includes(sign.no) || !SIGN_KINDS.includes(sign.kind)) problems.push(`sân: biển ${sign.kind} của bài ${sign.no} không hợp lệ`);
  }
  for (const [is, kinds] of REQUIRED_SIGNS) if (!course.exercises.some(is)) problems.push(`sân: thiếu bài có biển ${kinds.join(', ')}`);
  for (const e of course.exercises) {
    const kinds = REQUIRED_SIGNS.filter(([is]) => is(e)).flatMap(([, required]) => required);
    for (const kind of kinds.filter((k) => !course.signs.some((s) => s.no === e.no && s.kind === k))) problems.push(`sân: bài ${e.no} thiếu biển ${kind}`);
  }
  for (const e of course.exercises) problems.push(...sizeProblems(e, course, last), ...placeProblems(e, course));
  return problems;
}

export const isTable = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const SOUNDS = ['chime', 'tut'];
const HEARS = ['chime', 'tut', 'siren'];
const LIGHTS = ['red', 'green'];
const isRect = (value) => Array.isArray(value) && value.length === 4 && value.every((v) => typeof v === 'number');
const isTexts = (value) => Array.isArray(value) && value.every(isText);
const isPairs = (value) => Array.isArray(value) && value.every((p) => isTexts(p) && p.length === 2);
const isPoint = (value) => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
const optionalText = (value) => value === undefined || isText(value);

/** A position on the sample path: a point, a fraction of a segment less some poses, or its end. */
function isPosition(at, { segments }) {
  if (at === 'end' || isPoint(at)) return true;
  const { segment, frac = 0, back = 0 } = at ?? {};
  return Boolean(segments[segment]) && frac >= 0 && frac <= 1 && Number.isInteger(back) && back >= 0;
}

const PATH_REACH = 1;
const viewsOf = (course) => Object.fromEntries(course.exercises.filter((e) => isRect(e.view)).map((e) => [e.no, e.view]));
const inRect = ({ x, y }, [left, top, width, height]) => x >= left && x <= left + width && y >= top && y <= top + height;

/** Where a well-formed position fails the figure: a point more than 1 m off the sample path (the car would snap elsewhere), or a pose outside the exercise's `view`. */
function placeProblem(at, built, view) {
  const pose = built.poses[Math.max(0, Math.min(built.poses.length - 1, pathIndex(built, at)))];
  if (isPoint(at) && Math.hypot(pose.x - at[0], pose.y - at[1]) > PATH_REACH) return [`at cách đường đi mẫu quá ${PATH_REACH} m`];
  return view && !inRect(pose, view) ? ['xe ở at nằm ngoài khung hình view'] : [];
}

function lessonProblems(e, clips, path, built, automatic) {
  const where = `sân, bài ${e.no}`;
  const problems = isRect(e.view) ? [] : [`${where}: view phải là [x, y, rộng, cao]`];
  const { goal, steps, look, traps } = e.lesson ?? {};
  if (!isText(goal) || !Array.isArray(steps) || !steps.length || !isTexts(look) || !isPairs(traps)) return [...problems, `${where}: lesson cần goal, steps (ít nhất một bước), look là danh sách chữ và traps là danh sách cặp chữ`];
  if (automatic && steps.every((step) => step.manual)) problems.push(`${where}: không có bước nào với số tự động`);
  steps.forEach((step, i) => {
    const at = `${where}, bước ${i + 1}`;
    if (!isText(step.text) || !isPosition(step.at, path)) problems.push(`${at}: cần text và at (một vị trí trên đường đi mẫu)`);
    else problems.push(...placeProblem(step.at, built, isRect(step.view) ? step.view : isRect(e.view) && e.view).map((p) => `${at}: ${p}`));
    if (step.view !== undefined && !isRect(step.view)) problems.push(`${at}: view phải là [x, y, rộng, cao]`);
    if (!optionalText(step.auto)) problems.push(`${at}: auto phải là chữ`);
    if (step.mark !== undefined && !isPoint(step.mark)) problems.push(`${at}: mark phải là một điểm`);
    if (step.sound !== undefined && !SOUNDS.includes(step.sound)) problems.push(`${at}: sound phải là chime hoặc tut`);
    if (step.say !== undefined && !clips.includes(step.say)) problems.push(`${at}: say ${step.say} không phải một câu của voice`);
    if (step.light !== undefined && !LIGHTS.includes(step.light)) problems.push(`${at}: light phải là red hoặc green`);
    if (step.rule !== undefined) problems.push(`${at}: sân ô tô không có bước theo bộ luật (rule)`);
  });
  return problems;
}

function rehearsalProblems(q, i, rules, clips, path, built, views, last) {
  const where = `câu diễn tập ${i + 1}`;
  const problems = Number.isInteger(q.no) && q.no >= 0 && q.no <= last && isText(q.scene) && isText(q.why) ? [] : [`${where}: cần no từ 0 tới ${last}, scene và why`];
  if (!isPosition(q.at, path)) problems.push(`${where}: at không phải một vị trí trên đường đi mẫu`);
  else problems.push(...placeProblem(q.at, built, isRect(q.view) ? q.view : views[q.no]).map((p) => `${where}: ${p}`));
  if (q.view !== undefined && !isRect(q.view)) problems.push(`${where}: view phải là [x, y, rộng, cao]`);
  if (q.no === 0 && q.view !== undefined) problems.push(`${where}: câu tình huống nguy hiểm không có view`);
  if (q.rule !== undefined) problems.push(`${where}: sân ô tô không có câu diễn tập theo bộ luật (rule)`);
  if (!optionalText(q.whyAuto)) problems.push(`${where}: whyAuto phải là chữ`);
  if (q.hear !== null && !HEARS.includes(q.hear) && !clips.includes(q.hear)) problems.push(`${where}: hear ${q.hear} không phải một câu của voice hay chime, tut, siren`);
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 3) return [...problems, `${where}: cần 2 hoặc 3 lựa chọn`];
  if (q.options.filter((o) => o.fault === null).length !== 1) problems.push(`${where}: cần đúng một lựa chọn fault null`);
  for (const option of q.options) {
    if (!isText(option.text) || !optionalText(option.auto)) problems.push(`${where}: lựa chọn thiếu text, hay auto không phải là chữ`);
    const missing = option.fault ? rules.filter((rule) => ![...(rule.exercises.find((e) => e.no === q.no)?.faults ?? []), ...rule.general].some((f) => f.id === option.fault)) : [];
    if (missing.length) problems.push(`${where}: lỗi ${option.fault} không có ở bài ${q.no} hay lỗi chung của ${missing.map((r) => r.id).join(', ')}`);
  }
  return problems;
}

/** What the page reads only on the lesson and rehearsal pages, so the other checks never touch it: checked here so a broken course is refused on loading. */
function shapeProblems(course) {
  const problems = [];
  if (!Array.isArray(course.path?.segments) || !isTable(course.path.trajectories)) problems.push('sân: path cần segments là danh sách, trajectories là bảng');
  if (!Array.isArray(course.rehearsal)) problems.push('sân: rehearsal phải là danh sách');
  return problems;
}

/** Lessons and rehearsal questions, checked once the rule sets are sound, since a question's fault must be in every one of them; a lesson needs an automatic step only when some rule set offers that gearbox. */
function lessonsProblems(simulator, course, nos) {
  const clips = voiceCatalogue(simulator, course.car).map((c) => c.id);
  // lazy: every course's path is built here on load and again by services.sim; reuse it, or check only in the lms-data tests, once load time matters.
  const built = buildPath(course);
  const views = viewsOf(course);
  const automatic = simulator.rules.some((rule) => rule.automatic !== null);
  return [
    ...course.exercises.flatMap((e) => lessonProblems(e, clips, course.path, built, automatic)),
    ...course.rehearsal.flatMap((q, i) => rehearsalProblems(q, i, simulator.rules, clips, course.path, built, views, nos.length)),
    ...nos.filter((n) => !course.rehearsal.some((q) => q.no === n)).map((no) => `sân: bài ${no} chưa có câu diễn tập nào`),
  ];
}

function dayProblems(day) {
  if (day === undefined || day === null) return [];
  return isText(day.note) && isPairs(day.order) && isTexts(day.bring) && isTexts(day.car) && isPairs(day.calm) ? [] : ['ngày thi: day cần note là chữ, order và calm là các cặp chữ, bring và car là danh sách chữ'];
}

const isItem = (item) => isText(item?.label) && isText(item.text) && [item.from, item.until].every((day) => day === undefined || DATE.test(day));
const isStep = (step) => [step?.title, step?.summary, step?.source].every(isText) && [undefined, 'theory', 'sim'].includes(step.exam) && Array.isArray(step.items) && step.items.every(isItem);

function journeyProblems({ journey, simulator }) {
  if (journey === undefined || journey === null) return [];
  if (!DATE.test(journey.checked) || !Array.isArray(journey.steps) || !journey.steps.length || !journey.steps.every(isStep)) return ['lộ trình: cần checked là ngày, mỗi bước có title, summary, source và items gồm label, text'];
  const timeline = journey.timeline === undefined || (Array.isArray(journey.timeline) && journey.timeline.length > 1 && journey.timeline.every((t) => isText(t?.label) && isText(t.text) && (t.span === undefined || isText(t.span))));
  return [...(timeline ? [] : ['lộ trình: timeline cần ít nhất hai mốc, mỗi mốc có label, text và span (không bắt buộc) là chữ']), ...(!simulator && journey.steps.some((step) => step.exam === 'sim') ? ['lộ trình: bước exam sim cần simulator'] : [])];
}

/** Loại sân of a module: `car`, or a course drawn from its marks with a sample path of SVG pieces, no voice, no gearbox: `motorbike` (A1, A) or `figure` (B1 and the E classes). */
export const courseKind = (module) => module.courses?.[0]?.kind ?? 'car';

const SCORERS = {
  device: { who: 'Sát hạch viên chấm cùng thiết bị', like: 'như máy chấm', verdict: 'Máy chấm' },
  examiner: { who: 'Sát hạch viên chấm trực tiếp, không ngồi trên xe', like: 'như sát hạch viên chấm', verdict: 'Sát hạch viên chấm' },
  unknown: { who: 'Sát hạch viên chấm điểm (có thiết bị chấm hay không: chưa kiểm được)', like: 'như khi thi thật', verdict: 'Thi thật' },
};

/** Who scores a drawn course under `rule` (its `scoring`: `device`, `examiner`, or null when unverified), in the page's words: the sentence, the end of *chọn sai bị trừ điểm …*, the rehearsal verdict. */
export const scorer = (rule) => SCORERS[rule.scoring ?? 'unknown'];

const PATH_STEP = 0.2;
const isDrawnPath = (path) => Array.isArray(path?.segments) && path.segments.every((s) => [1, -1].includes(s?.dir) && Array.isArray(s.pieces) && s.pieces.length && s.pieces.every((p) => isText(p?.d)));
const isDrawnStep = (ruleIds, path) => (step) => isText(step?.text) && isPosition(step.at, path) && isPoint(step.mark) && (step.view === undefined || isRect(step.view)) && (step.rule === undefined || ruleIds.includes(step.rule)) && [step.say, step.sound].every((v) => v === undefined);
const isDrawnLesson = ({ at, view, lesson }, ruleIds, path) => isPoint(at) && isRect(view) && isText(lesson?.goal) && Array.isArray(lesson.steps) && ruleIds.every((id) => lesson.steps.some((step) => !step.rule || step.rule === id)) && lesson.steps.every(isDrawnStep(ruleIds, path)) && isTexts(lesson.look) && isPairs(lesson.traps);
const isLabel = (label) => isText(label?.text) && isPoint(label.at) && label.size > 0;

function drawnQuestionProblems(q, i, rules, nos, path, built, views, name) {
  const where = `câu diễn tập ${i + 1}`;
  const problems = nos.includes(q.no) && isText(q.scene) && isText(q.why) ? [] : [`${where}: cần no từ 1 tới ${nos.length}, scene và why`];
  if (!isPosition(q.at, path)) problems.push(`${where}: at không phải một vị trí trên đường đi mẫu`);
  else problems.push(...placeProblem(q.at, built, isRect(q.view) ? q.view : views[q.no]).map((p) => `${where}: ${p}`));
  if (q.view !== undefined && !isRect(q.view)) problems.push(`${where}: view phải là [x, y, rộng, cao]`);
  if (q.hear !== undefined) problems.push(`${where}: ${name} không có khẩu lệnh, bỏ hear`);
  if (q.rule !== undefined && !rules.some((rule) => rule.id === q.rule)) return [...problems, `${where}: rule ${q.rule} không phải id một bộ luật sa hình`];
  if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 3) return [...problems, `${where}: cần 2 hoặc 3 lựa chọn`];
  const asked = q.rule === undefined ? rules : rules.filter((rule) => rule.id === q.rule);
  if (q.options.filter((o) => o.fault === null).length !== 1) problems.push(`${where}: cần đúng một lựa chọn fault null`);
  for (const { text, fault } of q.options) {
    const missing = fault ? asked.filter((rule) => ![...rule.general, ...rule.extra, ...(rule.exercises.find((e) => e.no === q.no)?.faults ?? [])].some((f) => f.id === fault)) : [];
    if (!isText(text) || missing.length) problems.push(`${where}: lựa chọn cần text${missing.length ? `; lỗi ${fault} không có trong lỗi chung hay lỗi bài ${q.no} của ${missing.map((r) => r.id).join(', ')}` : ''}`);
  }
  return problems;
}

/** The drawn courses (`motorbike`, `figure`): the module's voice and rule sets once (for as many exercises as the default course draws), then each course, its problems led by its file. */
function drawnProblems({ simulator, rules: theoryRules }, courses, inFile, drawn) {
  const lists = courses.flatMap((course, i) => inFile(i, [course.marks, course.texts, course.exercises, course.rehearsal].every(Array.isArray) ? [] : [`sa hình: ${drawn.name} cần marks, texts, exercises và rehearsal là danh sách`]));
  if (lists.length) return lists;
  const nos = upTo(courses[0].exercises.length);
  const rules = [...(simulator.voice === null ? [] : [`sa hình: ${drawn.name} không có khẩu lệnh, voice phải là null`]), ...simRuleProblems(simulator.rules, theoryRules, nos)];
  return [...rules, ...courses.flatMap((course, i) => inFile(i, drawnCourseProblems(simulator, nos, course, rules.length > 0, drawn)))];
}

const isSize = (value) => typeof value === 'number' && value > 0;
const isBody = (value) => isSize(value?.length) && isSize(value.width);

/** Xe ba bánh thi or đoàn xe thi of a `figure` course: `{ type: "trike", length, width }` or `{ type: "trailer", length, width, trailer: { length, width, hitch, tow, axle } }`, with `illustrative` when its size is the page's pick. */
function vehicleProblems(course) {
  const { vehicle } = course;
  const trailer = vehicle?.type === 'trailer' && isBody(vehicle.trailer) && isSize(vehicle.trailer.hitch) && isSize(vehicle.trailer.tow) && Number.isFinite(vehicle.trailer.axle);
  const sound = isBody(vehicle) && (vehicle.type === 'trike' || trailer) && [undefined, true].includes(vehicle.illustrative);
  return course.kind !== 'figure' || sound ? [] : ['sân: vehicle cần type trike hay trailer, length và width lớn hơn 0; trailer cần trailer với length, width, hitch, tow lớn hơn 0 và axle là số; illustrative là true khi có'];
}

/** One drawn course: its marks, vehicle and lessons, then (once those and the rule sets are sound) its rehearsal questions. */
function drawnCourseProblems(simulator, nos, course, rulesBroken, drawn) {
  const problems = [];
  if (!(isPoint(course.size) && course.size.every((v) => v > 0))) problems.push('sân: size phải là [rộng, cao] lớn hơn 0');
  problems.push(...course.texts.filter((label) => !isLabel(label)).map((label) => `sân: chữ ${label?.text} cần text, at và size lớn hơn 0`));
  if (course.exercises.map((e) => e.no).join() !== nos.join()) problems.push(`sân: cần ${nos.length} bài, no từ 1 tới ${nos.length}`);
  problems.push(...course.marks.filter((m) => !drawn.marks.includes(m?.kind) || !isText(m.d)).map((m) => `sân: nét ${m?.kind} cần kind là ${drawn.marks.join(', ')} và d là chữ`), ...vehicleProblems(course));
  const path = isDrawnPath(course.path) ? course.path : { segments: [] };
  if (!path.segments.length) problems.push('sân: path cần segments là danh sách, mỗi đoạn có dir 1 hoặc -1 và ít nhất một mảnh, mỗi mảnh có d là chữ');
  problems.push(...path.segments.flatMap((s, n) => s.pieces.flatMap((p, i) => (isAbsolutePath(p.d, PATH_STEP) ? [] : [`sân: path, mảnh ${i + 1} của đoạn ${n + 1}: d phải là path SVG tuyệt đối (M, L, H, V, A, C, S, Q)`]))));
  const ruleIds = simulator.rules.map((rule) => rule.id);
  problems.push(...course.exercises.filter((e) => !isDrawnLesson(e, ruleIds, path)).map((e) => `sân, bài ${e.no}: cần at, view, lesson với goal, steps (mỗi bước có text, at là một vị trí trên đường đi mẫu, mark là một điểm, view là [x, y, rộng, cao] khi có, rule là id một bộ luật; mỗi bộ luật ít nhất một bước), look và traps`));
  if (problems.length || rulesBroken) return problems;
  const built = buildPath(course);
  const views = viewsOf(course);
  return [
    ...course.exercises.flatMap((e) => e.lesson.steps.flatMap((step, i) => placeProblem(step.at, built, step.view ?? e.view).map((p) => `sân, bài ${e.no}, bước ${i + 1}: ${p}`))),
    ...course.rehearsal.flatMap((q, i) => drawnQuestionProblems(q, i, simulator.rules, nos, path, built, views, drawn.name)),
    ...course.rehearsal.filter((q, i) => i && q.no < course.rehearsal[i - 1].no).map((q) => `sân: câu diễn tập phải theo thứ tự thi, câu bài ${q.no} đứng sau câu bài lớn hơn`),
    ...nos.filter((no) => !course.rehearsal.some((q) => q.no === no)).map((no) => `sân: bài ${no} chưa có câu diễn tập nào`),
  ];
}

/** The car courses: the module's rule sets and voice once (for as many exercises as the first rule set has: 10 or 11, else hạng B's 11), then each course, its problems led by its file. */
function carProblems({ simulator, rules: theoryRules }, courses, inFile) {
  const automatic = simulator.rules.filter((rule) => !(rule.automatic === null || isTable(rule.automatic))).map((rule) => `bộ luật sa hình ${rule.id}: automatic phải là bảng hoặc null`);
  const shapes = courses.flatMap((course, i) => inFile(i, shapeProblems(course)));
  const counts = new Set(simulator.rules.map((rule) => rule.exercises.length));
  const apart = counts.size > 1 ? ['sa hình: mọi bộ luật sa hình phải cùng số bài'] : [];
  if (automatic.length || shapes.length || apart.length) return [...automatic, ...apart, ...shapes];
  const [count] = counts;
  const nos = upTo(PARALLEL_LENGTH[count] ? count : 11);
  const rules = [...simRuleProblems(simulator.rules, theoryRules, nos), ...simulator.rules.flatMap((rule) => carRuleProblems(`bộ luật sa hình ${rule.id}`, rule))];
  return [...rules, ...voiceProblems(simulator, nos), ...courses.flatMap((course, i) => inFile(i, [...courseProblems(course, nos), ...(rules.length ? [] : lessonsProblems(simulator, course, nos))]))];
}

const COURSE_ID = /^[a-z0-9-]+$/;
const COURSE_FILE = /^[a-z0-9-]+\.json$/;
const isCourseList = (list) => Array.isArray(list) && list.length > 0 && list.every((c) => isText(c?.id) && COURSE_ID.test(c.id) && isText(c.file) && COURSE_FILE.test(c.file)) && new Set(list.map((c) => c.id)).size === list.length;

/** Every course of `simulator.courses`, each problem led by its file; every car course shares the module's voice files, so the car number of the default one. */
function simulatorProblems(module, courses) {
  if (!module.simulator) return [];
  const listed = module.simulator.courses;
  if (!isCourseList(listed)) return ['sa hình: courses cần ít nhất một sân { id, file }, id là chữ thường, số, gạch ngang, không trùng, file là tên tệp .json cùng thư mục'];
  const inFile = (i, problems) => problems.map((p) => `${listed[i].file}: ${p}`);
  const drawn = DRAWN[courses[0].kind];
  const number = courses[0].car?.number;
  const own = courses.flatMap((course, i) => inFile(i, [...(isText(course.name) && isText(course.note) && (course.lookNote === undefined || isText(course.lookNote)) ? [] : ['sân: cần name và note là chữ, lookNote (khi có) là chữ']), ...(drawn || course.car?.number === number ? [] : [`sân: car.number phải là ${number} như sân mặc định (chung khẩu lệnh)`])]));
  if (drawn) return [...own, ...drawnProblems(module, courses, inFile, drawn)];
  return [...own, ...carProblems(module, courses, inFile)];
}

/** A module's own questions out of the bank it reads: only those in `pool` when given, critical exactly when in `critical` when given. */
export function ownQuestions({ pool, critical }, bank) {
  const kept = pool ? bank.filter((q) => pool.includes(q.id)) : bank;
  return critical ? kept.map((q) => ({ ...q, critical: critical.includes(q.id) })) : kept;
}

const isIds = (value) => value === undefined || (Array.isArray(value) && value.length > 0 && value.every(Number.isInteger));

function poolProblems({ bank, pool, critical }, questions) {
  if (!(bank === undefined || (isText(bank) && /^[a-z0-9]+$/.test(bank))) || !isIds(pool) || !isIds(critical)) return ['bank phải là id một module; pool và critical là danh sách số câu không rỗng'];
  const ids = new Set(questions.map((q) => q.id));
  const own = new Set(pool ?? ids);
  return [...(pool ?? []).filter((id) => !ids.has(id)).map((id) => `pool có câu ${id}, bộ câu không có`), ...(critical ?? []).filter((id) => !own.has(id)).map((id) => `critical có câu ${id}, không có trong câu của module`)];
}

/** `questions` is the bank the module reads (its own, or `bank`'s); `imageNames` is null in the browser, which cannot list a folder and may hold files of different ages; the tests pass the real list, which also makes sign groups strict. `courses` are the files of `simulator.courses`, in order, when it has a simulator. */
export function moduleProblems(module, questions, imageNames, courses = []) {
  const pool = poolProblems(module, questions);
  if (pool.length) return pool;
  return [...questionProblems(module, questions, imageNames), ...ruleProblems(module.rules, ownQuestions(module, questions)), ...dayProblems(module.day), ...journeyProblems(module), ...simulatorProblems(module, courses), ...(imageNames ? visualProblems(module.visual, ownQuestions(module, questions)) : [])];
}

/** A module whose data has the wrong shape somewhere the checks read is refused, not the whole catalog. */
function checked({ module, questions, courses }) {
  try {
    return moduleProblems(module, questions, null, courses);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return [`dữ liệu sai cấu trúc: ${error.message}`];
  }
}

/** The chapters without any groups its questions do not all match: a browser may briefly hold a new module.json with an old questions.json, or the reverse. */
function matchedChapters({ chapters }, questions) {
  return chapters.map((chapter) => {
    const { groups, ...plain } = chapter;
    return questions.every((q) => q.chapter !== chapter.id || groups?.some((g) => g.id === q.group)) ? chapter : plain;
  });
}

/** `visual`, the Học bằng hình lessons the module brings or its bank has; none when any is malformed or needs a figure this version of the page cannot draw, for the data and the page may be a version apart. */
const usableVisual = (module, questions, visual) => (visual && !visualProblems(visual, ownQuestions(module, questions)).length ? visual : []);

/** Split a fetched dataset into usable modules (by `order`, each with the Bộ câu biển báo the games ask from: empty when it cannot be used), the licence classes, and what was refused with the reasons. */
export function buildCatalog(dataset) {
  const modules = [];
  const refused = [];
  const badSigns = signProblems(dataset.signs);
  const signs = badSigns.length ? [] : dataset.signs;
  const bankOf = ({ module }) => dataset.entries.find(({ id }) => id === module.bank);
  for (const entry of dataset.entries) {
    const problems = entry.error ? [entry.error] : checked(entry);
    if (problems.length) refused.push({ id: entry.id, problems });
    else modules.push({ ...entry.module, signs, visual: usableVisual(entry.module, entry.questions, entry.module.visual ?? bankOf(entry)?.module?.visual), chapters: matchedChapters(entry.module, entry.questions), id: entry.id, questions: ownQuestions(entry.module, entry.questions), courses: entry.module.simulator ? entry.module.simulator.courses.map((c, i) => ({ ...entry.courses[i], id: c.id })) : [] });
  }
  const problems = classProblems(dataset.classes);
  if (problems.length) refused.push({ id: 'classes.json', problems });
  if (badSigns.length) refused.push({ id: 'signs.json', problems: badSigns });
  return { modules: modules.sort((a, b) => a.order - b.order), classes: problems.length ? NO_CLASSES : dataset.classes, refused };
}
