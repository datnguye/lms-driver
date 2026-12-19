/** The sa hình pages for Google. Classes whose test has the same exercises share one set of pages: what they have in common is said once, what differs names its classes. */
import { courseKind } from '../web/core/business/catalog.js';
import { ICON, betaTag, esc } from '../web/core/presentation/format.js';
import { lesson } from '../web/features/sim/business/rehearsal.js';
import { faultTable, lookNote } from '../web/features/sim/sim-page.js';
import { cut, page, ruleSpan } from './page.js';

const lastExercises = ({ module }) => module.simulator.rules.at(-1).exercises;
const testShape = (c) => JSON.stringify([courseKind(c.module), c.module.simulator.beta, c.module.simulator.rules.map((r) => [r.id, r.name, r.effective, r.automatic]), lastExercises(c).length, lastExercises(c)[0].id]);

function groupedBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) groups.set(keyOf(item), [...(groups.get(keyOf(item)) ?? []), item]);
  return [...groups.values()];
}

/** The classes with a simulator, grouped by the test they share (same kind of course, rule sets, number of exercises and first exercise), in class order. */
export const simGroups = (using) => groupedBy(using.filter(({ module }) => module.simulator), testShape);

const exerciseIn = (c, no) => lastExercises(c).find((e) => e.no === no);

/** A group split by what exercise `no` is for each class (C1 parks the other way round than C): each part is one page, under its first class. */
const partsOf = (group, no) => groupedBy(group, (c) => JSON.stringify([exerciseIn(c, no).id, exerciseIn(c, no).name]));

const namesOf = (group) => group.map(({ cls }) => cls.name).join(', ');

/** Where a group's pages live: under its first class. */
export const simPath = (group) => `hang/${esc(group[0].cls.id)}/sa-hinh/`;
const exercisePath = (part, no) => `${simPath(part)}bai-${esc(no)}/`;
const onlyFor = (group, part) => (part.length < group.length ? ` (hạng ${esc(namesOf(part))})` : '');

/** The different values among the group's classes, each with the names of its classes. */
const wordings = (group, values) => groupedBy(values.map((value, i) => ({ value, c: group[i] })), ({ value }) => value).map((same) => ({ value: same[0].value, names: esc(namesOf(same.map(({ c }) => c))) }));

/** The value when the classes agree, else each wording as `told(names, value)`, joined by `between`. */
function merged(group, values, told, between) {
  const found = wordings(group, values);
  return found.length === 1 ? found[0].value : found.map(({ value, names }) => told(names, value)).join(between);
}

/** One text, or a line per wording: *Hạng C1, C: …*. */
const perClass = (group, values) => merged(group, values, (names, value) => `<b>Hạng ${names}:</b> ${value}`, '<br>');
/** One block, or a block per wording under its classes. */
const blockPerClass = (group, blocks) => merged(group, blocks, (names, block) => `<p><b>Hạng ${names}:</b></p>${block}`, '');

/** The classes' lists as one, item by item, when they are as long as each other; else a list per wording. `rows` holds each class's items as arrays of escaped cells, `render` draws a list of such items. */
function mergedList(group, rows, render) {
  if (rows.some((items) => items.length !== rows[0].length)) return blockPerClass(group, rows.map(render));
  return render(rows[0].map((cells, i) => cells.map((_, n) => perClass(group, rows.map((items) => items[i][n])))));
}

/** The classes' fault tables as one: a fault that differs has a row per wording, its classes before the text; tables of different lengths stay apart. */
function mergedFaults(group, lists) {
  if (lists.some((faults) => faults.length !== lists[0].length)) return blockPerClass(group, lists.map(faultTable));
  return faultTable(lists[0].flatMap((_, i) => {
    const found = wordings(group, lists.map((faults) => JSON.stringify(faults[i])));
    if (found.length === 1) return [lists[0][i]];
    return found.map(({ value, names }) => ({ ...JSON.parse(value), text: `Hạng ${names}: ${JSON.parse(value).text}` }));
  }));
}

const listItems = (items) => items.map(([text]) => `<li>${text}</li>`).join('');
const stepList = (items) => `<ol class="steps">${listItems(items)}</ol>`;
const lookList = (items) => `<ul class="dots">${listItems(items)}</ul>`;
const trapList = (items) => `<dl>${items.map(([trap, fix]) => `<dt><b>${trap}</b></dt><dd>${fix}</dd>`).join('')}</dl>`;

/** One block per rule set under a dated heading of `level`, rendering inner headings one level down; one undated block at `level` when every rule set renders the same. `render(rule, inner)` returns null where the rule set has nothing. */
function perRule(rules, render, level) {
  const shown = rules.map((rule, i) => ({ rule, i, block: render(rule, level + 1) })).filter(({ block }) => block !== null);
  if (shown.every(({ block }) => block === shown[0].block)) return render(shown[0].rule, level);
  return shown.map(({ rule, i, block }) => `<section class="panel" aria-labelledby="r-${i}"><h${level} id="r-${i}">${esc(ruleSpan(rules, i))} (${esc(rule.name)})</h${level}>${block}</section>`).join('');
}

const rulesOf = (group, rule) => group.map(({ module }) => module.simulator.rules.find((r) => r.id === rule.id));
const exerciseOf = (rule, no) => rule.exercises.find((e) => e.no === no);

/** An exercise's goal when every class and rule set that has it words it the same, else null (the exercise page shows each). */
function sameGoal(group, no) {
  const goals = group.flatMap(({ module }) => module.simulator.rules.filter((r) => exerciseOf(r, no)).map((r) => lesson(module.courses[0], r, no, 'manual').goal));
  return goals.every((g) => g === goals[0]) ? goals[0] : null;
}

/** The goal beside an exercise in the list; classes that differ are told so, a goal that only changes with the law is left to the exercise page. */
function goalLine(part, no) {
  const goal = sameGoal(part, no) ?? (part.length > 1 ? 'Số đo khác nhau theo hạng, xem trong bài.' : null);
  return goal ? ` <span class="muted">${esc(goal)}</span>` : '';
}

const classLinks = (up, group, what) => (group.length > 1 ? `<p>Hạng ${group.map(({ cls }) => `<a href="${up}hang/${esc(cls.id)}/">${esc(cls.name)}</a>`).join(', ')} thi cùng ${what}. Chỗ nào khác nhau thì trang ghi rõ hạng.</p>` : '');
/** The way into the app: one main button, or a short one per class after `what` it opens. */
function appLink(up, group, what, where) {
  const link = ({ cls, module }, look, text) => `<a class="btn${look}" href="${up}#/m/${esc(module.id)}/${where}"${group.length > 1 ? ` aria-label="${what} hạng ${esc(cls.name)}"` : ''}>${text}</a>`;
  if (group.length === 1) return `<div class="row">${link(group[0], ' primary', `${ICON.play}${what}`)}</div>`;
  return `<div class="row"><b>${what}, chọn hạng:</b>${group.map((c) => link(c, '', esc(c.cls.name))).join('')}</div>`;
}
const crumbsTo = (group, last) => {
  const [{ cls }] = group;
  const above = group.length > 1 ? [['Các hạng bằng', 'hang/']] : [['Các hạng bằng', 'hang/'], [`Hạng ${cls.name}`, `hang/${esc(cls.id)}/`]];
  return [...above, [group.length > 1 ? `Sa hình hạng ${namesOf(group)}` : 'Sa hình', simPath(group)], ...last];
};

function simPage({ site, logo, news }, group) {
  const [{ module }] = group;
  const { rules } = module.simulator;
  const exercises = lastExercises(group[0]).flatMap(({ no }) => partsOf(group, no).map((part) => ({ no, part, name: exerciseIn(part[0], no).name })));
  const count = lastExercises(group[0]).length;
  const path = simPath(group);
  const names = namesOf(group);
  const passing = (rule) => {
    const lines = perClass(group, rulesOf(group, rule).map((r) => `${esc(r.minutes)} phút, bắt đầu ${esc(r.start)} điểm, đạt từ ${esc(r.passMark)}.`));
    return lines.includes('<br>') ? `<br>${lines}` : ` ${lines}`;
  };
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `Thi sa hình hạng ${names}: ${count} bài, cách đi và lỗi bị trừ điểm | Ôn thi bằng lái`,
      description: cut(`Thi sa hình bằng lái hạng ${names}: ${exercises.map((e) => e.name).join(', ')}.`, 160),
      crumbs: crumbsTo(group, []),
      body: (up) => `<h1>Thi sa hình hạng ${esc(names)}: ${count} bài ${betaTag(module)}</h1>
${classLinks(up, group, 'các bài này')}
${rules.map((r, i) => `<p><b>${esc(ruleSpan(rules, i))}</b> (${esc(r.name)}):${passing(r)}</p>`).join('')}
<ol class="q-list">${exercises.map(({ no, part, name }) => `<li><a href="${up}${exercisePath(part, no)}"><b>Bài ${esc(no)} · ${esc(name)}</b>${onlyFor(group, part)}</a>${goalLine(part, no)}</li>`).join('')}</ol>
<section class="panel" aria-labelledby="h-general"><h2 id="h-general">Lỗi chung (mọi nơi trên sân)</h2>${perRule(rules, (rule) => mergedFaults(group, rulesOf(group, rule).map((r) => [...r.general, ...r.extra])), 3)}</section>
${appLink(up, group, 'Học sa hình', 'sim')}`,
    }),
  };
}

const textRows = (lessons, key) => lessons.map((card) => card[key].map((item) => [esc(item.text ?? item)]));

/** The line under the reference points; a course's own line names its class, so a shared page names them all there. */
const sharedNote = (group) => blockPerClass(group, group.map(({ cls, module }) => `<p class="muted">${lookNote(module.courses[0]).replace(`hạng ${esc(cls.name)} `, `hạng ${esc(namesOf(group))} `)}</p>`));

function exerciseBlock(group, rule, no, h) {
  if (!exerciseOf(rule, no)) return null;
  const rules = rulesOf(group, rule);
  const drawn = courseKind(group[0].module) !== 'car';
  const lessons = (gearbox) => group.map(({ module }, i) => lesson(module.courses[0], rules[i], no, gearbox));
  const manual = lessons('manual');
  const stepsFor = (cards) => mergedList(group, textRows(cards, 'steps'), stepList);
  const manualSteps = stepsFor(manual);
  const autoNote = rule.automatic?.[no];
  const autoSteps = drawn || rule.automatic === null ? manualSteps : stepsFor(lessons('automatic'));
  const auto = autoSteps === manualSteps ? '' : `<h${h}>Các bước (số tự động)</h${h}>${autoSteps}`;
  const faults = rules.map((r) => exerciseOf(r, no).faults);
  return `<p>${perClass(group, manual.map((card) => esc(card.goal)))}</p>
<h${h}>${drawn ? 'Các bước' : 'Các bước (số sàn)'}</h${h}>${manualSteps}${autoNote ? `<p class="muted"><b>Xe số tự động:</b> ${esc(autoNote)}</p>` : auto}
<h${h}>${drawn ? 'Cách đi tham khảo' : 'Mốc căn tham khảo'}</h${h}>${mergedList(group, textRows(manual, 'look'), lookList)}${sharedNote(group)}
<h${h}>Hay sai và cách tránh</h${h}>${mergedList(group, manual.map((card) => card.traps.map((pair) => pair.map(esc))), trapList)}
${faults[0].length ? `<h${h}>Lỗi bị trừ ở bài ${esc(no)}</h${h}>${mergedFaults(group, faults)}` : ''}`;
}

/** Links to the pages of exercise `no` for the classes of `part`; one link when they all have the same one. */
function besideLinks(up, group, part, no, label) {
  if (!exerciseIn(part[0], no)) return '';
  const parts = partsOf(group, no).filter((other) => other.some((c) => part.includes(c)));
  return parts.map((other) => `<a class="btn" href="${up}${exercisePath(other, no)}">${label(`Bài ${esc(no)}${parts.length > 1 ? onlyFor(group, other) : ''}`)}</a>`).join('');
}

/** The page of exercise `no` for a part of the group. */
function exercisePage({ site, logo, news }, group, part, no) {
  const [{ module }] = part;
  const { name } = exerciseIn(part[0], no);
  const path = exercisePath(part, no);
  const names = namesOf(part);
  return {
    path,
    html: page({
      path, site, logo, news,
      title: `Bài ${no} · ${name}: cách đi sa hình hạng ${names} | Ôn thi bằng lái`,
      description: cut(`Bài ${no} ${name} sa hình hạng ${names}: ${sameGoal(part, no) ?? 'các bước, mốc căn, lỗi hay mắc và điểm bị trừ.'}`, 160),
      crumbs: crumbsTo(group, [[`Bài ${no}`]]),
      body: (up) => `<h1>Bài ${esc(no)} · ${esc(name)} <span class="muted">(sa hình hạng ${esc(names)})</span> ${betaTag(module)}</h1>
${classLinks(up, part, 'bài này')}
${perRule(module.simulator.rules, (rule, h) => exerciseBlock(part, rule, no, h), 2)}
<div class="row">${besideLinks(up, group, part, no - 1, (text) => `${ICON.back}${text}`)}${besideLinks(up, group, part, no + 1, (text) => `${text}${ICON.chev}`)}</div>
${appLink(up, part, 'Học bài này', `sim/${esc(no)}`)}`,
    }),
  };
}

/** The page left at an address that was merged into another: it goes there at once, and tells search engines so. */
function movedPage({ site }, path, to, title) {
  const href = `${'../'.repeat(path.split('/').filter(Boolean).length)}${to}`;
  return {
    path,
    moved: true,
    html: `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta http-equiv="refresh" content="0; url=${href}">
<link rel="canonical" href="https://${site}/${to}">
</head>
<body><main><h1>${esc(title)}</h1><p>Trang này đã gộp vào <a href="${href}">trang chung của các hạng thi cùng bài</a>.</p></main></body>
</html>
`,
  };
}

/** Every sa hình page of a group: the list, the exercises, and at the other classes' addresses a page that moves to the shared one. */
export function simPages(ctx, group) {
  const parts = lastExercises(group[0]).flatMap(({ no }) => partsOf(group, no).map((part) => ({ no, part })));
  const title = `Thi sa hình hạng ${namesOf(group)}`;
  return [
    simPage(ctx, group),
    ...parts.map(({ no, part }) => exercisePage(ctx, group, part, no)),
    ...group.slice(1).map((c) => movedPage(ctx, simPath([c]), simPath(group), title)),
    ...parts.flatMap(({ no, part }) => part.slice(1).map((c) => movedPage(ctx, exercisePath([c], no), exercisePath(part, no), `Bài ${no}: sa hình hạng ${namesOf(part)}`))),
  ];
}
