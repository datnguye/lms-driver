/** A small site for the page tests: three classes, a bank, a course of each kind, signs and articles, built once. */
import assert from 'node:assert/strict';
import { sitePages } from '../../src/site/pages.js';
import { signFixture } from '../helpers.mjs';

export const CURRENT = { id: 'current', name: 'Thông tư 12/2025/TT-BCA', effective: '2025-06-01', questions: 2, minutes: 20, passMark: 2, criticalFails: true, draw: null };
export const NEXT = { id: 'next', name: 'Thông tư 108/2026/TT-BCA', effective: '2027-03-01', questions: 3, minutes: 33, passMark: 3, criticalFails: false, draw: null, provisional: true };
export const CHAPTERS = [{ id: 1, short: 'Luật', name: 'Quy tắc <giao thông>', intro: 'Chương <luật> đầu' }, { id: 2, short: 'Biển', name: 'Biển báo', groups: [{ id: 'ban', short: 'Cấm', name: 'Biển cấm', intro: 'Hình tròn <đỏ>' }, { id: 'warn', short: 'Nguy hiểm', name: 'Biển nguy hiểm' }] }];
export const q = (id, patch) => ({ id, chapter: 1, text: `Câu hỏi ${id}`, options: ['Một', 'Hai'], answer: 2, critical: false, image: null, ...patch });
export const BANK = [
  q(1, { critical: true, image: 'a b.webp', explain: { why: 'Vì <luật>', tip: 'Nhớ "hai"', source: 'Điều 9' } }),
  q(2, { explain: { why: 'Vì vậy', tip: null, source: null } }),
  q(3, { chapter: 2, group: 'ban', text: 'x'.repeat(90) }),
];
export const fault = (id, points, patch) => ({ id, text: `Lỗi <${id}>`, points, every: 'once', limit: null, exempt: [], ...patch });
export const simRule = (rule, tol) => ({ id: rule.id, name: rule.name, effective: rule.effective, minutes: 18, start: 100, passMark: 80, speedLimit: 24, stopTolerance: { default: tol }, general: [fault('stall', 5)], extra: [], automatic: { 2: 'Không chấm <số tự động>' }, exercises: [{ no: 1, id: 'start', name: 'Xuất phát', faults: [fault('belt', 5)] }, { no: 2, id: 'gear', name: 'Tăng số', faults: [] }] });
export const lessonOf = (goal, steps) => ({ goal, steps, look: ['Nhìn <gương>'], traps: [['Quên <xi nhan>', 'Đặt tay sẵn']] });
export const COURSE = { name: 'Sân mẫu loại 2', exercises: [
  { no: 1, lesson: lessonOf('Qua vạch trong 20 giây', [{ text: 'Đạp côn', auto: 'Giữ phanh' }, { text: 'Vào số 1', manual: true }]) },
  { no: 2, lesson: lessonOf('Dừng cách vạch {tol} cm', [{ text: 'Lên số 2' }]) },
] };
export const MOTO = { kind: 'motorbike', exercises: [{ no: 1, lesson: lessonOf('Hình số 8', [{ text: 'Chờ lệnh', rule: 'current' }, { text: 'Bật xi nhan', rule: 'next' }]) }] };
export const JOURNEY = { checked: '2026-12-05', timeline: [{ label: 'Khai giảng', span: '7 ngày', text: 'Trường <gửi>' }, { label: 'Học', text: 'Lý thuyết' }], steps: [{ title: 'Điều kiện', summary: 'Đủ tuổi', source: 'Luật <2024>', items: [{ label: 'Tuổi', text: 'Đủ 18' }, { label: 'Mang theo', text: 'Căn cước', until: '2026-12-31' }, { label: 'Nhận diện', text: 'Định danh', from: '2027-01-01' }] }] };
export const DAY = { note: 'Hỏi <trung tâm>', order: [['Lý thuyết', 'Trên máy'], ['Sa hình', '11 bài']], bring: ['Căn cước <gốc>'], car: ['Chỉnh ghế'], calm: [['Chết máy', 'Bình tĩnh nổ lại']] };
export const MODULES = [
  { id: 'b', chapters: CHAPTERS, rules: [CURRENT, NEXT], questions: BANK, source: 'Cục <CSGT>', journey: JOURNEY, day: DAY, simulator: { beta: true, rules: [simRule(CURRENT, 500), simRule(NEXT, 1000)] }, courses: [COURSE] },
  { id: 'b1', chapters: CHAPTERS, rules: [CURRENT], questions: [BANK[1], { ...BANK[0], critical: false }] },
  { id: 'a1', chapters: CHAPTERS, rules: [CURRENT], questions: [{ ...BANK[0], id: 1, source600: 1 }], simulator: { rules: [{ ...simRule(CURRENT, 500), exercises: [{ no: 1, id: 'figure8', name: 'Hình số 8', faults: [] }], automatic: {} }, { ...simRule(NEXT, 500), exercises: [{ no: 1, id: 'figure8', name: 'Hình số 8', faults: [] }], automatic: {} }] }, courses: [MOTO] },
];
export const CLASSES = {
  groups: [{ id: 'car', name: 'Ô tô' }, { id: 'moto', name: 'Xe máy' }, { id: 'truck', name: 'Xe tải' }],
  classes: [
    { id: 'a1', name: 'A1', group: 'moto', covers: 'Xe máy', age: 18, old: [] },
    { id: 'b1', name: 'B1', group: 'moto', covers: 'Ba bánh', age: 18, old: ['A3'] },
    { id: 'b', name: 'B', group: 'car', covers: 'Ô tô <9 chỗ>', age: 18, old: ['B1', 'B2'] },
    { id: 'c', name: 'C', group: 'truck', covers: 'Xe tải', age: 21, old: [] },
  ],
};
export const SIGNS = [
  signFixture(1, { code: 'P.127', name: 'Tốc độ <tối đa>', image: 'a b.webp', from: 3 }),
  signFixture(2, { code: 'P.127a', from: 3 }),
  signFixture(3, { code: 'P.101 và S.505a', from: 1 }),
  signFixture(4, { code: 'W.1', group: 'nguy-hiem', from: 3 }),
];
export const SIGN_GROUPS = [{ id: 'cam-xe', name: 'Biển cấm <xe>', intro: 'Nhóm <cấm>' }, { id: 'nguy-hiem', name: 'Biển nguy hiểm', intro: 'Tam giác' }];
export const GUIDES = [
  { id: 'bien', title: 'Biển <dễ nhầm>', practice: { text: 'Chơi <biển>', route: 'game' }, summary: 'Học <cặp>', checked: '2026-12-19', sources: ['QCVN <41>', 'Luật'], sections: [{ id: 'mo-dau', heading: 'Mở đầu', text: ['Một <đoạn>', 'Hai'] }, { id: 'toc-do', heading: 'Tốc độ <nào>', text: ['So số'], signs: [2, 1] }] },
  { id: 'liet', title: 'Câu điểm liệt', practice: { text: 'Ôn', route: 'study/critical' }, summary: 'Theo nhóm', checked: '2026-12-19', sources: ['Luật'], sections: [{ id: 'nhom', heading: 'Nhóm', text: ['Đọc'], items: ['Ý <một>'], questions: [2, 1], exercises: [2] }] },
];
export const SIGN_DATA = { signs: SIGNS, signGroups: SIGN_GROUPS, guides: GUIDES };
export const LOGO = '<svg id="logo"></svg>';
export const FORM = 'https://forms.example/f?m={module}&q={question}';
export const build = (news = 'https://news.example/', feedback = FORM) => Object.fromEntries(sitePages({ modules: MODULES, classes: CLASSES, ...SIGN_DATA, site: 'example.org', logo: LOGO, news, feedback }).map((p) => [p.path, p.html]));
export const PAGES = build();

export const hasAll = (html, parts) => {
  for (const part of parts) assert.ok(html.includes(part), part);
};
export const hasNone = (html, parts) => {
  for (const part of parts) assert.ok(!html.includes(part), part);
};
