import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const completed = (status = 0, stdout = '', stderr = '') => ({ status, stdout, stderr });

/** A spawnSync stand-in that answers by command prefix and records every call. */
export function fakeRun(replies = []) {
  const calls = [];
  const run = (cmd, args) => {
    const call = [cmd, ...args];
    calls.push(call);
    const hit = replies.find(([prefix]) => prefix.every((word, i) => call[i] === word));
    return hit ? hit[1] : completed();
  };
  return Object.assign(run, { calls });
}

export function collector() {
  const lines = [];
  return Object.assign((line) => lines.push(line), { lines });
}

export function makeRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lms-test-'));
  fs.mkdirSync(path.join(root, 'docs/agentic/proposals'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs/mockup'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/agentic/proposals/0000-template.md'), '# template\n');
  fs.writeFileSync(path.join(root, 'docs/agentic/ontology.md'), '# Ontology\n\n## Thuật ngữ đã bỏ\n\n| Retired | Use |\n|---|---|\n');
  return root;
}

export const write = (root, rel, text) => fs.writeFileSync(path.join(root, rel), text);

export { mulberry32 as seeded } from '../src/web/core/business/random.js';

/** A Web Storage stand-in backed by a Map. */
export function memoryStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  return { map, getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k), get length() { return map.size; }, key: (i) => [...map.keys()][i] ?? null };
}

/** A fetch stand-in serving a { url: body | status } table; a string body is returned raw so tests can serve broken JSON. */
export function fakeFetch(table) {
  return async (url) => {
    if (!(url in table)) return { ok: false, status: 404 };
    const body = table[url];
    if (typeof body === 'number') return { ok: false, status: body };
    return { ok: true, status: 200, json: async () => (typeof body === 'string' ? JSON.parse(body) : body) };
  };
}

/** The lms-data checkout (LMS_DATA, default ../lms-data beside this repo): its path, module ids, and JSON files. */
export const DATA = path.resolve(import.meta.dirname, '..', process.env.LMS_DATA ?? '../lms-data');
export const readData = (...parts) => JSON.parse(fs.readFileSync(path.join(DATA, ...parts), 'utf8'));
export const dataIds = fs.existsSync(path.join(DATA, 'index.json')) ? readData('index.json') : [];

/** A road sign of Bộ câu biển báo with `rights` true and `wrongs` false statements (true ones first). */
export const signFixture = (id, { group = 'cam-xe', rights = 1, wrongs = 1, ...rest } = {}) => ({
  id, group, code: `P.${id}`, name: `Biển ${id}`, look: `Hình ${id}`, image: `${id}.webp`, why: `Vì ${id}.`, source: 'QCVN',
  statements: [...Array(rights).fill(true), ...Array(wrongs).fill(false)].map((right, i) => ({ text: `Câu ${id}.${i + 1}.`, right })), ...rest,
});

/** The real module `b` with its courses, as the catalog builds it; null without an lms-data checkout. */
export function realSimModule() {
  if (!dataIds.includes('b')) return null;
  const module = readData('b', 'module.json');
  return { ...module, id: 'b', signs: readData('signs.json'), questions: readData('b', 'questions.json'), courses: module.simulator.courses.map((c) => ({ ...readData('b', c.file), id: c.id })) };
}

/** Every module of lms-data with a car course, as the catalog builds it (`b` first, then C1, C, D1, D2, D); empty without a checkout. */
export function realCarModules() {
  return dataIds.map((id) => [id, readData(id, 'module.json')]).filter(([, module]) => module.simulator).map(([id, module]) => ({ ...module, id, courses: module.simulator.courses.map((c) => ({ ...readData(id, c.file), id: c.id })) })).filter((module) => !module.courses[0].kind);
}

const readFixture = (name) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'fixtures', name), 'utf8'));

/** A small module with a simulator, built fresh on every call, so the unit tests never need lms-data: the sample course's geometry and rules (trimmed) with a short auto-driven run that uses every kind of step. */
export function fixtureSimModule() {
  return { ...readFixture('sim-module.json'), id: 'fx', questions: [{ id: 1, chapter: 1, text: 'a', options: ['x', 'y'], answer: 1, critical: false, image: null }], courses: [{ ...readFixture('sim-course.json'), id: 'mau' }] };
}

const TEN = (no) => (no > 8 ? no - 1 : no);
const renumbered = (items) => items.filter((item) => item.no !== 8).map((item) => ({ ...item, no: TEN(item.no) }));

/** fixtureSimModule cut to the 10 exercises of hạng C1 (bài 8 ghép ngang gone, 9–11 become 8–10), every rule set manual-only (`automatic: null`). */
export function fixtureTenModule() {
  const module = fixtureSimModule();
  const [course] = module.courses;
  Object.assign(course, { exercises: renumbered(course.exercises), signs: renumbered(course.signs), rehearsal: renumbered(course.rehearsal), order: course.order.filter((no) => no !== 8).map(TEN) });
  for (const rule of module.simulator.rules) {
    Object.assign(rule, { automatic: null, exercises: renumbered(rule.exercises) });
    for (const fault of [...rule.general, ...rule.extra, ...rule.exercises.flatMap((e) => e.faults)]) fault.exempt = fault.exempt.map(TEN);
  }
  const { names } = module.simulator.voice;
  module.simulator.voice.names = Object.fromEntries(Object.entries(names).filter(([no]) => no !== '8').map(([no, name]) => [TEN(Number(no)), name]));
  return module;
}

/** A lesson of Học bằng hình on the oil figure, over these question numbers. */
export const visualFixture = (questions) => ({
  id: 'oil', title: 'Dầu', goal: 'Mục tiêu', start: { v: 20, opt: 'first' }, slider: { label: 'Mức', min: 0, max: 100, step: 5, unit: 'percent' },
  options: { label: 'Lần rút', items: [{ id: 'first', label: 'Đầu' }, { id: 'wiped', label: 'Lau' }] },
  guess: { ask: 'Hỏi?', options: ['Có', 'Không'], answer: 2, why: 'Vì.', at: { opt: 'wiped' } },
  steps: [{ title: 'Bước', text: 'Làm.', at: { v: 50 } }], remember: 'Nhớ', simple: 'Gọn', source: 'Câu 1', questions,
});
