#!/usr/bin/env node
/** Write docs/mockup/data/modules.js from an lms-data checkout (LMS_DATA, default ../lms-data) so the mockup opens from file://; a module with a `bank` gets its questions from that module in the page. */
import fs from 'node:fs';
import path from 'node:path';
import { courseSvg } from '../../../src/web/features/sim/course-map.js';
import { roadOutline } from '../../../src/web/features/sim/business/course.js';
import { buildPath, pathIndex, poseAt } from '../../../src/web/features/sim/business/path.js';
import { findFault, lesson } from '../../../src/web/features/sim/business/rehearsal.js';

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');
const MODULES = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const OUT = path.join(ROOT, 'docs/mockup/data/modules.js');

/** A course drawn from its marks (motorbike, figure) rides along (the mockup draws it from data); b's default car course is drawn by the mockup itself. */
const markedCourse = (id, module) => { const course = module.simulator && read(id, module.simulator.courses[0].file); return course?.kind ? course : null; };
const read = (id, file) => JSON.parse(fs.readFileSync(path.join(MODULES, id, file), 'utf8'));
const ids = JSON.parse(fs.readFileSync(path.join(MODULES, 'index.json'), 'utf8'));
const HAZARD_VIEW = [15, 12, 30, 24];
const GEARBOXES = ['manual', 'automatic'];
const round = (v) => Number(v.toFixed(2));
const faultOf = (fault) => fault && [fault.text, fault.points === null ? 'Đình chỉ' : `−${fault.points}`];
const poseOf = (samples, at) => { const { x, y, h } = poseAt(samples, pathIndex(samples, at)); return [round(x), round(y), round((h * 180) / Math.PI)]; };

/** Another car course, drawn by the page's own code: the map, its pins and views, the lesson of every exercise per rule set and gearbox with the car's pose at each step, and its rehearsal in order with a view and pose per question (no 0: the hazard), its texts and the options with their fault under each rule set. */
function drawnCourse(module, course) {
  const samples = buildPath(course);
  const card = (rule, gearbox, no) => { const { steps, ...rest } = lesson(course, rule, no, gearbox); return { ...rest, steps: steps.map((s) => ({ t: s.text, view: s.view, mark: s.mark, light: s.light, sound: s.sound, say: s.say, pose: poseOf(samples, s.at) })) }; };
  const cards = Object.fromEntries(module.simulator.rules.map((rule) => [rule.id, Object.fromEntries(GEARBOXES.map((gearbox) => [gearbox, Object.fromEntries(course.exercises.map((e) => [e.no, card(rule, gearbox, e.no)]))]))]));
  const rehearsal = course.rehearsal.map((q) => {
    const pose = poseOf(samples, q.at);
    const opts = Object.fromEntries(module.simulator.rules.map((rule) => [rule.id, q.options.map((o) => [o.text, faultOf(o.fault && findFault(rule, q.no, o.fault)), o.auto])]));
    return { no: q.no, manual: q.manual, hear: q.hear, light: q.light, scene: q.scene, why: q.why, whyA: q.whyAuto, opts, pose, view: q.view ?? (q.no ? course.exercises.find((e) => e.no === q.no).view : [pose[0] - HAZARD_VIEW[0], pose[1] - HAZARD_VIEW[1], HAZARD_VIEW[2], HAZARD_VIEW[3]]) };
  });
  return { size: course.size, car: course.car, svg: courseSvg(course, roadOutline(course, 1), `Sơ đồ sân sát hạch: ${course.name}`), pins: course.exercises.map((e) => [e.no, e.at]), views: Object.fromEntries(course.exercises.map((e) => [e.no, e.view])), cards, rehearsal };
}

/** The courses of a car module, `simulator.courses` in order: b's default one by name, note and lookNote (the mockup draws it itself), every other one drawn. */
const carCourses = (id, module) => module.simulator.courses.map(({ id: course, file }, i) => { const data = read(id, file); return { id: course, name: data.name, note: data.note, lookNote: data.lookNote, ...(i || id !== 'b' ? drawnCourse(module, data) : {}) }; });
const modules = ids
  .map((id) => read(id, 'module.json'))
  .map((module, i) => ({ ...module, id: ids[i], questions: module.bank ? null : read(ids[i], 'questions.json'), course: markedCourse(ids[i], module) }))
  .sort((a, b) => a.order - b.order);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const cars = Object.fromEntries(modules.filter((m) => m.simulator && !m.course).map((m) => [m.id, carCourses(m.id, m)]));
fs.writeFileSync(OUT, `window.LMS_DATA_BASE = ${JSON.stringify(path.relative(path.dirname(path.dirname(OUT)), MODULES) + '/')};\nwindow.LMS_MODULES = ${JSON.stringify(modules)};\nwindow.LMS_CAR_COURSES = ${JSON.stringify(cars)};\nwindow.LMS_SIGNS = ${fs.readFileSync(path.join(MODULES, 'signs.json'), 'utf8').trim()};\nwindow.LMS_CLASSES = ${JSON.stringify(JSON.parse(fs.readFileSync(path.join(MODULES, 'classes.json'), 'utf8')))};\n`);
console.log(`${modules.length} modules, ${modules.reduce((n, m) => n + (m.questions?.length ?? 0), 0)} questions → ${path.relative(ROOT, OUT)}`);
