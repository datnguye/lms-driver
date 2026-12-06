/** Trò chơi in the mockup: fake game state per scenario, the views of src/web/features/{play/play-hub,game/game-page,game/game-map-pick,daily/game-daily,garage/game-garage}.js, and one still frame for every canvas, drawn like game-page.js `frame()`. */
const GAME_NAMES = { game: 'Chạy Bằng Lái', daily: 'Thử thách hằng ngày', garage: 'Gara', race: 'Đua cùng lượt' };
const GAME_MAPS = [
  { id: 'pho-co', name: 'Phố cổ', topic: 'Hành trình: mọi chương' },
  { id: 'nga-tu', name: 'Ngã tư thành phố', topic: 'Quy tắc giao thông', chapter: /quy tắc/i },
  { id: 'lang-que', name: 'Làng quê', topic: 'Văn hóa, đạo đức', chapter: /văn hóa/i },
  { id: 'deo-nui', name: 'Đèo núi', topic: 'Kỹ thuật lái', chapter: /kỹ thuật/i },
  { id: 'gara', name: 'Gara sửa xe', topic: 'Cấu tạo, sửa chữa', chapter: /cấu tạo/i },
  { id: 'dai-lo', name: 'Đại lộ biển báo', topic: 'Biển báo', chapter: /biển báo|báo hiệu/i },
  { id: 'san-tap', name: 'Sân tập', topic: 'Thế sa hình', chapter: /sa hình/i },
  { id: 'cao-toc', name: 'Cao tốc đêm', topic: 'Câu điểm liệt', critical: true },
];
const NIGHT_AFTER = 3;
const KIND_NAME = { bike: 'Xe', outfit: 'Trang phục', trail: 'Vệt đường' };
const VEHICLE_NAME = { motorbike: 'xe máy', car: 'ô tô con', truck: 'xe tải', bus: 'xe khách', trailer: 'xe kéo rơ moóc' };
const VEHICLES = { motorbike: 'Xe máy', car: 'Ô tô con', truck: 'Xe tải', bus: 'Xe khách', trailer: 'Xe kéo rơ moóc' };
const FLAG = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4h13l-2 4 2 4H5"/></svg>';
const PICK_HINT = '<span class="game-pick-hint" aria-hidden="true"><span class="touch">Chạm lần nữa để đi</span><span class="keys">Chọn lại hoặc Space để đi</span></span>';
const FLAME = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1.5 3.5 6 6 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2.5 1 4 2.5 4.5C11 9 10.5 5.5 12 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const KEYS_HELP = `<p class="muted small game-keys"><span class="game-keys-board">Bàn phím: <kbd>←</kbd> <kbd>→</kbd> đổi làn, <kbd>↑</kbd> <kbd>↓</kbd> số, <kbd>Q</kbd> <kbd>E</kbd> xi nhan trái, phải, <kbd>Space</kbd> phanh (giữ), <kbd>H</kbd> còi, <kbd>F</kbd> pha, <kbd>B</kbd> dây an toàn, <kbd>K</kbd> phanh tay, <kbd>Z</kbd> đèn khẩn cấp, <kbd>T</kbd> đặt biển cảnh báo; ở cổng: <kbd>1</kbd> Đúng, <kbd>2</kbd> Sai, bấm lần nữa hoặc <kbd>Space</kbd> để đi ngay; <kbd>Esc</kbd> tạm dừng, <kbd>M</kbd> âm thanh.</span>
  <span class="game-keys-touch">Điện thoại: thanh nút dưới đường (xi nhan, số, phanh giữ tay), vuốt ngang để đổi làn; nút cần lúc nào hiện lúc đó. Ở cổng: chạm Đúng hay Sai, rồi chạm nút đó lần nữa hoặc Đi ngay để đi.</span></p>`;
const GATES = [['✓', 'Đúng'], ['✕', 'Sai']];
const DAILY_QUESTIONS = 20;
const backRow = (m) => `<p class="back-row"><a href="#/m/${m.id}/play">${ICON.back}Về trò chơi</a></p>`;
const num = (n) => n.toLocaleString('vi-VN');

function mapsOf(m) {
  return GAME_MAPS.map((map) => {
    const ids = map.chapter ? m.chapters.filter((c) => map.chapter.test(c.short)).map((c) => c.id) : m.chapters.map((c) => c.id);
    const count = m.questions.filter((q) => (map.critical ? q.critical : ids.includes(q.chapter))).length;
    return { ...map, count, target: Math.min(10, Math.ceil(count * 0.8)) };
  }).filter((map) => map.count);
}
const mapOpen = (map) => !map.critical || Object.entries(S.game.maps).filter(([id, e]) => id !== map.id && e.cleared).length >= NIGHT_AFTER;
const gameStats = () => GARA.gameStats(S.game);
const vehicleType = (m) => window.LMS_CLASSES.classes.find((c) => c.id === m.id)?.group ?? 'car';
const gearboxOf = (m) => (vehicleType(m) === 'motorbike' ? 'none' : gearbox(m));
const lookOf = (m) => GARA.selection(S.game.unlocks, gameStats(), vehicleType(m));
const roadOf = (rule) => rule.road ?? ROAD.GAME_ROAD;
const MODEL_IN_USE = { motorbike: 'xe-ga', car: 'hatchback', truck: 'tai-thung', bus: 'xe-buyt', trailer: 'container' };
/** Scenarios on the road of Thông tư 108 (hạng B, Luật mới): the commands and situations the 2025 road test has not. */
const TT108 = ['game-minor', 'game-overtake', 'game-hazard', 'game-hazard-placed', 'game-over-stopped'];

/** An event of the drive as road-test.js opens it: the verbatim name, its `spec`, from and to (metres). */
function eventOf(road, id, from, extra = {}) {
  const spec = [...road.commands, ...road.situations].find((e) => e.id === id);
  const window = spec.window ?? (DRIVE.isSituation(id) ? 60 : 80);
  return { id, kind: DRIVE.isSituation(id) ? 'situation' : 'command', name: spec.name, do: spec.do, spec, from, to: from + window, issued: 0, triangle: false, ...extra };
}
/** A fault of the rule set's table as the drive keeps it: `{ id, text, points, at }`. */
const faultOf = (road, id, at) => { const f = road.faults.find((x) => x.id === id); return { id, text: f.text, cause: ROAD.causeOf(f.in, f.check), points: f.points, at }; };
const theoryFault = (at) => ({ id: 'theory', text: ROAD.THEORY_TEXT, cause: ROAD.THEORY_CAUSE, points: 5, at });

/** A drive under way on the module's road: the car in the right lane at `distance`, fields overridden by `extra`. */
function fakeDrive(m, extra) {
  const road = roadOf(selectedRule(m));
  const drive = { time: 3, road, gearbox: gearboxOf(m), lane: 2, speed: 30, gear: 3, parked: false, blinker: null, brake: false, handbrake: false, belt: true, hazard: false, distance: 400, score: road.start, faults: [], plan: [], next: 0, active: [], end: null, ...extra };
  if (drive.gearbox === 'automatic' && drive.gear) drive.gear = Math.min(drive.gear, 5);
  return drive;
}

/** The fake `lms:<id>:game` and the screen each game scenario shows; `mid` is the module the scenario runs on. */
/** Đáp án gộp (spec: Chạy Bằng Lái): never shown at a gate; a question whose answer is one is never a gate. */
const COMBINED = /^(?:cả (?:hai|ba|bốn|[234]) |tất cả các (?:loại xe trên|hướng)|ý \d+ và ý \d+)/iu;
const isCombined = (option) => COMBINED.test(option);
const canGate = (q) => !isCombined(q.options[q.answer - 1]);
const PICTURE_ITEMS = /^(?:biển|vạch|hướng|xe) \d/iu;
const partOf = (o, a) => PICTURE_ITEMS.test(o) && PICTURE_ITEMS.test(a) && o.match(/\d+/g).every((n) => a.match(/\d+/g).includes(n));
const shownWrong = (q) => q.options.map((_, i) => i + 1).filter((n) => n !== q.answer && !isCombined(q.options[n - 1]) && !partOf(q.options[n - 1], q.options[q.answer - 1]));
function gameScenario(name, mid = (GAME_ROUTES[name] ?? '#/m/b').split('/')[2]) {
  const m = mod(mid);
  const type = vehicleType(m);
  S.game = {
    best: 3450, right: 132, muted: false, untimed: false,
    maps: { 'pho-co': { best: 3450, cleared: true }, 'nga-tu': { best: 2100, cleared: true }, 'lang-que': { best: 900, cleared: false } },
    daily: { date: '2026-11-30', score: 1650, right: 14, answered: 17, streak: 3, longest: 4 },
    unlocks: { bike: MODEL_IN_USE[type], outfit: 'mu-vang', trail: 'vet-khoi', seen: ['xe-ga', 'hatchback', 'tai-thung', 'khach-16', 'so-mi', 'xe-dien', 'mu-vang', 'ao-mua', 'vet-khoi'] },
  };
  if (TT108.includes(name)) S.pick[m.id] = 'tt108-2026';
  if (name === 'daily-done') Object.assign(S.game.daily, { date: S.today, score: 1850, right: 15, answered: 18, streak: 4 });
  S.run = null;
  const gates = m.questions.filter(canGate);
  const signQ = gates.find((q) => q.chapter === 5 && q.image && q.options.length === 3 && !q.critical);
  const lastWrong = (q) => shownWrong(q).at(-1) ?? q.answer;
  const longOf = (q) => q.text.length + q.options[lastWrong(q) - 1].length;
  const longQ = gates.reduce((a, q) => (longOf(q) > longOf(a) ? q : a));
  const fixQ = gates.find((q) => q.chapter === 1 && !q.image && !q.critical && q.options.length === 3);
  const road = roadOf(selectedRule(m));
  const run = (extra) => ({ phase: 'cruise', q: null, index: 7, score: 1250, streak: 4, level: 2, lane: 0, read: 0.62, answered: 7, right: 6, bestStreak: 4, missed: [], paused: false, picked: null, verdict: null, flash: null, tip: false, past: [], triangles: [], ...extra });
  const atGate = (q, extra) => run({ phase: 'read', q, lane: null, drive: fakeDrive(m, { speed: 0, gear: 1, distance: 640, score: 95, faults: [faultOf(road, road.faults.find((f) => f.in === 'start').id, 4)] }), ...extra });
  const drives = {
    'game-idle-a1': () => run({ index: 0, score: 0, streak: 0, level: 1, answered: 0, right: 0, bestStreak: 0, drive: fakeDrive(m, { distance: 0, speed: 0, gear: 0, parked: true, handbrake: true, belt: false }) }),
    'game-drive-start': () => run({ index: 0, score: 0, streak: 0, level: 1, answered: 0, right: 0, bestStreak: 0, tip: true, drive: fakeDrive(m, { distance: 0, speed: 0, gear: 0, parked: true, handbrake: true, belt: false, active: [eventOf(road, 'start', 0)] }) }),
    'game-drive-gear': () => run({ index: 1, score: 150, answered: 1, right: 1, tip: true, past: [{ id: 'start', from: 0, line: 15, done: true, seed: 0 }], drive: fakeDrive(m, { distance: 128, speed: 20, gear: 2, active: [eventOf(road, 'gearUp', 110)] }) }),
    'game-light': () => run({ tip: true, drive: fakeDrive(m, { distance: 302, speed: 14, gear: 2, brake: true, active: [eventOf(road, 'light', 280)] }) }),
    'game-pedestrian': () => run({ drive: fakeDrive(m, { distance: 506, speed: 8, gear: 1, brake: true, active: [eventOf(road, 'pedestrian', 480)] }) }),
    'game-minor': () => run({ tip: true, drive: fakeDrive(m, { distance: 806, speed: 10, gear: 1, brake: true, active: [eventOf(road, 'minorRoad', 780)] }) }),
    'game-oncoming': () => run({ drive: fakeDrive(m, { distance: 742, speed: 22, gear: 2, brake: true, active: [eventOf(road, 'oncoming', 700)] }) }),
    'game-overtake': () => run({ tip: true, drive: fakeDrive(m, { distance: 912, speed: 34, gear: 3, blinker: 'left', active: [eventOf(road, 'overtake', 900, { lane: 2 })] }) }),
    'game-hazard': () => run({ tip: true, drive: fakeDrive(m, { distance: 1196, speed: 0, gear: 0, parked: true, handbrake: true, hazard: true, active: [eventOf(road, 'hazard', 1150)] }) }),
    'game-hazard-placed': () => run({ triangles: [1180], drive: fakeDrive(m, { distance: 1196, speed: 0, gear: 0, parked: true, handbrake: true, hazard: true, active: [eventOf(road, 'hazard', 1150, { triangle: true })] }) }),
    'game-finish-ahead': () => run({ index: 11, score: 3820, answered: 11, right: 9, drive: fakeDrive(m, { distance: 2300, speed: 30, gear: 3, score: 90, plan: [{ id: 'finish', at: 2340 }], faults: [faultOf(road, road.faults.find((f) => f.in === 'start').id, 3)] }) }),
    'game-end-cmd': () => run({ index: 11, score: 3820, answered: 11, right: 9, drive: fakeDrive(m, { distance: 2366, speed: 8, gear: 1, brake: true, blinker: 'right', score: 90, faults: [faultOf(road, road.faults.find((f) => f.in === 'start').id, 3)], active: [eventOf(road, 'finish', 2340)] }) }),
    'game-fault': () => run({ flash: { text: `−${road.faults.find((f) => f.id === 'red').points} ${ROAD.causeOf('light', 'red')}`, kind: 'fault' }, examLoss: true, past: [{ id: 'light', from: 280, line: 340, done: false, seed: 280 }], drive: fakeDrive(m, { distance: 360, speed: 20, gear: 2, score: road.start - road.faults.find((f) => f.id === 'red').points, faults: [faultOf(road, 'red', 341)] }) }),
    'game-board': () => atGate(signQ, { shown: lastWrong(signQ), lane: 1, picked: 2 }),
    'game-board-none': () => atGate(signQ, { shown: lastWrong(signQ) }),
    'game-board-timeout': () => atGate(fixQ, { phase: 'result', index: 4, score: 820, streak: 0, level: 1, answered: 5, right: 3, bestStreak: 3, shown: lastWrong(fixQ), verdict: { said: null, right: false, text: '✕ Hết giờ, đáp án này sai' } }),
    'game-paused': () => atGate(signQ, { shown: lastWrong(signQ), paused: true }),
    'game-leave': () => atGate(signQ, { shown: lastWrong(signQ), paused: true, leaving: true }),
    'daily-board': () => atGate(signQ, { lane: 0, daily: true }),
    'game-board-long': () => atGate(longQ, { index: 10, score: 2150, streak: 6, level: 3, answered: 10, right: 8, bestStreak: 6, shown: lastWrong(longQ) }),
    'game-board-fix': () => atGate(fixQ, { phase: 'result', index: 4, score: 820, streak: 0, level: 1, lane: 0, answered: 5, right: 3, bestStreak: 3, shown: lastWrong(fixQ), verdict: { said: 1, right: false, text: '✕ Chưa đúng, đáp án này sai' } }),
    'game-combo': () => atGate(signQ, { phase: 'result', index: 9, score: 1980, streak: 6, level: 3, answered: 10, right: 9, bestStreak: 6, shown: lastWrong(signQ), verdict: { said: 2, right: true, text: '✓ Chính xác +320 · Mức 3' }, flash: { text: 'Chuỗi 6! ×3 · Mức 3', kind: 'combo' } }),
    'game-finish': () => atGate(signQ, { phase: 'result', index: 10, score: 4120, streak: 6, level: 5, lane: 0, answered: 11, right: 10, bestStreak: 8, verdict: { said: 1, right: true, text: '✓ Chính xác +350' }, flash: { text: 'Chuỗi 6! ×3 · Về đích! ✓ +200', kind: 'level finish' }, finish: true, bonusLeft: 300 }),
    'game-bonus': () => run({ index: 11, score: 4570, streak: 7, level: 5, answered: 11, right: 10, bestStreak: 8, bonusLeft: 186, flash: { text: '✓ Xe đi ngược chiều +50', kind: 'clean' }, past: [{ id: 'oncoming', from: 2160, line: 2220, done: true, seed: 2160 }], drive: fakeDrive(m, { distance: 2232, speed: 30, gear: 3, score: 95, faults: [faultOf(road, road.faults.find((f) => f.in === 'start').id, 4)] }) }),
  };
  drives['game-oncoming-a1'] = drives['game-oncoming'];
  if (drives[name]) S.run = drives[name]();
  const wrong = (q, i) => (i % 2 ? { id: q.id, shown: q.answer, said: 2 } : { id: q.id, shown: (q.answer % q.options.length) + 1, said: 1 });
  const missed = [m.questions.find((q) => q.chapter === 5 && q.image && q.explain), m.questions.find((q) => q.chapter === 1 && q.explain && !q.image && !q.critical), m.questions.find((q) => q.chapter === 3 && !q.image && !q.critical)].map(wrong);
  const start = road.faults.filter((f) => f.in === 'start' && f.points !== 'stop').concat(road.faults, road.faults);
  const over = (end, faults, extra) => {
    const run = { over: true, end, score: 2450, answered: 12, right: 9, bestStreak: 7, missed, opened: [], notes: [], order: 12, ...extra };
    const all = [...faults, ...run.missed.map((_, i) => theoryFault(160 + i * 330))].sort((a, b) => a.at - b.at);
    const lost = all.reduce((n, f) => n + (f.points === 'stop' ? 0 : f.points), 0);
    return { ...run, drive: fakeDrive(m, { score: road.start - lost, faults: all }) };
  };
  const overs = {
    'game-over': () => over('failed', [faultOf(road, start[0].id, 2), faultOf(road, road.faults.find((f) => f.in === 'pedestrian').id, 512)], { opened: ['SUV'], missed: [...missed, { id: fixQ.id, shown: fixQ.answer, said: null }] }),
    'game-over-pass': () => over('passed', [faultOf(road, start[1].id, 3)], { score: 3610, answered: 10, right: 9, missed: missed.slice(1, 2) }),
    'game-over-stopped': () => { S.game.best = 900; return over('stopped', [faultOf(road, 'red', 418)], { score: 1180, answered: 9, right: 8, bestStreak: 5, missed: missed.slice(0, 1) }); },
    'game-over-critical': () => { const crit = m.questions.find((q) => q.critical && q.explain); return over('critical', [], { last: crit.id, score: 1320, answered: 7, right: 5, bestStreak: 4, missed: [missed[1], wrong(crit, 0)] }); },
    'game-over-quit': () => over('quit', [faultOf(road, start[0].id, 2)], { score: 640, answered: 5, right: 4, bestStreak: 3, missed: missed.slice(2) }),
    'game-over-done': () => { const map = mapsOf(m).find((x) => x.id === 'lang-que'); const ch = m.chapters.find((c) => map.chapter.test(c.short)).id; const lost = m.questions.filter((q) => q.chapter === ch).slice(0, 2).map(wrong); return over('passed', [faultOf(road, start[0].id, 2)], { score: 2860, answered: map.target + 2, right: map.target, bestStreak: 9, missed: lost, opened: ['SUV', 'Vệt khói'] }); },
    'daily-over': () => { Object.assign(S.game.daily, { date: S.today, score: 1850, right: 18, answered: 20, streak: 4 }); return over('passed', [faultOf(road, start[0].id, 2)], { score: 1850, answered: 20, right: 18, bestStreak: 6, order: 20, missed: missed.slice(0, 2), notes: ['✓ Đã tính điểm hôm nay · Chuỗi 4 ngày'], share: true }); },
    'daily-over-empty': () => over('quit', [], { score: 0, answered: 0, right: 0, bestStreak: 0, order: 20, missed: [], notes: ['Chưa trả lời câu nào: hôm nay chưa tính điểm.'] }),
  };
  if (overs[name]) S.run = overs[name]();
}
const GAME_ROUTES = {
  'play-hub': '#/m/a1/play', 'play-hub-b': '#/m/b/play', 'game-start': '#/m/b/game', 'game-start-a1': '#/m/a1/game', 'game-map-pick': '#/m/b/game/cao-toc',
  'game-drive-start': '#/m/b/game', 'game-drive-gear': '#/m/b/game', 'game-light': '#/m/b/game', 'game-pedestrian': '#/m/b/game', 'game-minor': '#/m/b/game', 'game-oncoming': '#/m/b/game', 'game-oncoming-a1': '#/m/a1/game', 'game-idle-a1': '#/m/a1/game',
  'game-overtake': '#/m/b/game', 'game-hazard': '#/m/b/game', 'game-hazard-placed': '#/m/b/game', 'game-end-cmd': '#/m/b/game', 'game-fault': '#/m/b/game',
  'game-board': '#/m/b/game', 'game-board-none': '#/m/b/game', 'game-board-timeout': '#/m/b/game', 'game-finish-ahead': '#/m/b/game', 'game-bonus': '#/m/b/game', 'game-board-long': '#/m/b/game', 'game-board-fix': '#/m/b/game', 'game-combo': '#/m/b/game', 'game-finish': '#/m/b/game', 'game-paused': '#/m/b/game', 'game-leave': '#/m/b/game',
  'game-over': '#/m/b/game', 'game-over-pass': '#/m/b/game', 'game-over-done': '#/m/b/game/lang-que', 'game-over-stopped': '#/m/b/game', 'game-over-critical': '#/m/b/game', 'game-over-quit': '#/m/b/game',
  'daily-new': '#/m/b/daily', 'daily-done': '#/m/b/daily', 'daily-board': '#/m/b/daily', 'daily-over': '#/m/b/daily', 'daily-over-empty': '#/m/b/daily',
  garage: '#/m/b/garage', 'garage-c': '#/m/c/garage', 'garage-d': '#/m/d/garage', 'garage-ce': '#/m/ce/garage', 'garage-a1': '#/m/a1/garage',
};

function mapCard(m, map, current) {
  const open = mapOpen(map);
  const entry = S.game.maps[map.id];
  const left = NIGHT_AFTER - Object.entries(S.game.maps).filter(([id, e]) => id !== map.id && e.cleared).length;
  const state = !open ? `${ICON.lock}<span>Về đích ${NIGHT_AFTER} bản đồ khác để mở <span class="nowrap">(còn ${left})</span></span>` : entry?.cleared ? `<span>✓ Đã về đích · Kỷ lục ${num(entry.best)}</span>` : entry ? `<span>Kỷ lục ${num(entry.best)} · đúng ${map.target} câu một lượt để về đích</span>` : `<span>Đúng ${map.target} câu một lượt để về đích</span>`;
  const body = `<canvas class="game-map-art" data-map="${map.id}" width="120" height="80" aria-hidden="true"></canvas>
      <span class="game-map-name">${esc(map.name)}</span><span class="game-map-topic">${esc(map.topic)} · ${map.count} câu</span><span class="game-map-state">${state}</span>`;
  const cls = `game-map${entry?.cleared ? ' is-cleared' : ''}`;
  return open ? `<li><a class="${cls}" href="#/m/${m.id}/game/${map.id}"${map.id === current ? ' aria-current="page"' : ''}>${body}</a></li>` : `<li><div class="${cls} is-locked" aria-disabled="true">${body}</div></li>`;
}
function mapPickHtml(m, current = null) {
  return `<section class="game-maps" aria-labelledby="game-maps-title"><h2 id="game-maps-title">Chọn bản đồ</h2>
    <p class="muted">Mỗi bản đồ là một chương; Phố cổ gồm câu của mọi chương.</p>
    <ul class="game-map-list">${mapsOf(m).map((map) => mapCard(m, map, current)).join('')}</ul></section>`;
}

const gameToggle = (id, label, on, hint) => `<label class="game-switch"><input type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''}${hint ? ` aria-describedby="${id}-hint"` : ''}><span>${label}</span></label>${hint ? `<p class="muted small game-hint" id="${id}-hint">${hint}</p>` : ''}`;
const gameSwitches = (untimed = true) => `<div class="game-switches">${gameToggle('game-sound-pick', 'Âm thanh', !S.game.muted)}${untimed ? gameToggle('game-untimed', 'Chờ tôi đọc xong', S.game.untimed, 'Câu Đúng/Sai không giới hạn thời gian đọc; xe vẫn đứng chờ ở mọi cổng.') : ''}</div>`;
const soundOn = (on) => `${ICON.sound}<span class="lbl">Âm thanh</span>`.replace('<svg class="icon"', `<svg class="icon${on ? '' : ' off'}"`);
const gearboxRadio = (value) => {
  const radio = (v, text) => `<label class="chip-radio"><input type="radio" name="gearbox" value="${v}"${value === v ? ' checked' : ''}> ${text}</label>`;
  return `<fieldset class="game-gearbox"><legend>Hộp số</legend>${radio('manual', 'Số sàn')}${radio('automatic', 'Số tự động')}</fieldset>`;
};

/** The one sentence of what the drive is (game-page.js `driveWhat`). */
function driveWhat(m) {
  const road = roadOf(selectedRule(m));
  const what = road === ROAD.GAME_ROAD
    ? '<p class="game-what">Hạng này không thi đường trường: bạn lái <b>đường của trò chơi</b>, gặp đèn tín hiệu, người đi bộ, xe ngược chiều; lỗi ghi <i>(luật trò chơi)</i>.</p>'
    : `<p class="game-what">Thi đường trường theo <b>${esc(road.source)}</b>: sát hạch viên ra lệnh, tình huống giao thông hiện trên đường; làm đúng và kịp, trong số mét của lệnh.</p>`;
  return `${what}<p class="game-scale"><b>Điểm thi</b> thang ${road.start}, đạt từ ${road.passMark}.</p>`;
}

/** The car of the class and its gearbox (game-page.js `vehicleHtml`). */
function vehicleHtml(m) {
  const type = vehicleType(m);
  const gears = type !== 'motorbike';
  return `<p class="game-vehicle">${ICON[type]}<span>Xe của bạn: <b>${VEHICLES[type]}</b>${gears ? '' : ', không số'}</span></p>
    ${gears ? gearboxRadio(gearbox(m)) : ''}`;
}

/** Luật chơi, folded (game-page.js `rulesHtml`); `practice` for Thử thách hằng ngày. */
function rulesHtml(m, practice = false) {
  const rule = selectedRule(m);
  const road = roadOf(rule);
  const table = road === ROAD.GAME_ROAD ? 'mỗi lỗi trừ điểm theo luật trò chơi' : 'mỗi lỗi trừ đúng số điểm của bảng lỗi';
  const end = practice ? `lượt vẫn chạy tới hết đường, dưới ${road.passMark} là trượt` : `dưới ${road.passMark} hay bị đình chỉ là hết lượt, như thi thật`;
  const critical = rule.criticalFails && !practice ? ' Sai câu điểm liệt là hết lượt ngay.' : '';
  const locked = practice ? '' : ' Về đích thì Điểm thi chốt, đường thưởng không trừ gì.';
  return `<details class="game-rules"><summary>Luật chơi</summary>
    <p><b>Điểm thi</b> bắt đầu ${road.start}, đạt từ ${road.passMark}; ${table}; ${end}. Giữa các bài là câu Đúng/Sai, xe đứng chờ: sai trừ ${Math.max(1, Math.round(road.start * 0.05))} Điểm thi (luật trò chơi).${critical}${locked}</p>
    ${KEYS_HELP}</details>`;
}

/** Chạy Bằng Lái `#/m/<id>/game[/<map>]`: the start screen, a still of the run, or the end screen. */
function gameView(m, mapId) {
  const map = mapsOf(m).find((x) => x.id === (mapId ?? 'pho-co'));
  if (!map || !mapOpen(map)) return `${backRow(m)}<h1>Chạy Bằng Lái</h1><p>Bản đồ này không có ở ${esc(m.short.replace(/^Hạng/, 'hạng'))} hoặc chưa mở. Chọn một bản đồ dưới đây.</p>${mapPickHtml(m)}`;
  const journey = map.id === 'pho-co';
  const title = journey ? 'Chạy Bằng Lái' : map.name;
  if (S.run?.over) return gameOverHtml(m, map);
  if (S.run) return gamePlayHtml(m, title, map.target);
  const best = journey ? S.game.best : S.game.maps[map.id]?.best ?? 0;
  return `<section class="game game-start" aria-labelledby="game-h">${backRow(m)}
    <div class="game-hero"><canvas class="game-preview" id="game-canvas" data-map="${map.id}" aria-hidden="true"></canvas>
    <div class="game-intro"><h1 id="game-h">${esc(title)}</h1>
      ${journey ? '' : `<p class="game-topic">${esc(map.topic)} · ${map.count} câu</p>`}
      ${driveWhat(m)}
      <p class="game-goal">${best ? `Kỷ lục <b>${num(best)}</b> · ` : ''}${S.game.maps[map.id]?.cleared ? '✓ Đã về đích' : `Về đích khi đúng ${map.target} câu trong một lượt`}</p>
      <div class="row game-go-row"><button class="primary" id="game-start">${ICON.play}Bắt đầu chạy</button><button class="game-to-maps" id="game-to-maps">${ICON.down}Chọn bản đồ</button></div>
      ${vehicleHtml(m)}
      ${gameSwitches()}
      ${rulesHtml(m)}</div></div>
    ${mapPickHtml(m, map.id)}
  </section>`;
}

const goalHtml = (r, target) => `${FLAG}<span class="game-goal-word">Đích </span>${r.right >= target ? `✓<span class="sr-only"> · đường thưởng</span> <span class="game-goal-word">còn </span>${r.bonusLeft ?? 300} m` : `${r.right}/${target}`}`;
const examLabel = (drive) => `Điểm thi ${drive.score} trên ${drive.road.start}, đạt từ ${drive.road.passMark}`;

/** The dashboard and control bar of game-drive.js with the drive's speed, gear, metres, blinkers and brake written in, as game-page.js `dash()` does. */
function dashHtml(drive) {
  const on = (side) => drive.hazard || drive.blinker === side;
  return DRIVE.controlsHtml(drive)
    .replace('<b id="game-kmh">0</b>', `<b id="game-kmh">${Math.ceil(drive.speed)}</b>`)
    .replace('<b id="game-metres">0</b>', `<b id="game-metres">${num(Math.round(drive.distance))}</b>`)
    .replace('class="game-blink" id="game-blink-left"', `class="game-blink${on('left') ? ' on' : ''}" id="game-blink-left"`)
    .replace('class="game-blink" id="game-blink-right"', `class="game-blink${on('right') ? ' on' : ''}" id="game-blink-right"`)
    .replace('data-act="blinker-left" aria-pressed="false"', `data-act="blinker-left" aria-pressed="${drive.blinker === 'left'}"`)
    .replace('data-act="blinker-right" aria-pressed="false"', `data-act="blinker-right" aria-pressed="${drive.blinker === 'right'}"`)
    .replace('id="game-brake" aria-pressed="false"', `id="game-brake" aria-pressed="${drive.brake}"`);
}

function boardHtml(m, r) {
  const q = r.q;
  const v = r.verdict;
  const shown = r.shown ?? q.answer;
  const truth = shown === q.answer ? 1 : 2;
  const crit = selectedRule(m).criticalFails && q.critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : '';
  const options = GATES.map(([sign, word], i) => {
    const mark = v ? (i + 1 === truth ? ' right' : i + 1 === v.said ? ' wrong' : '') : '';
    const picked = !v && r.picked === i + 1 && r.lane === i ? ' picked' : '';
    const note = v ? (i + 1 === truth ? '<span class="game-gate-note">cổng đúng</span>' : i + 1 === v.said ? '<span class="game-gate-note">bạn chọn</span>' : '') : PICK_HINT;
    return `<button class="game-option${r.lane === i ? ' here' : ''}${picked}${mark}" data-option="${i + 1}"${v ? ' aria-disabled="true"' : ''}><span class="key" aria-hidden="true">${sign}</span><span class="game-option-text">${word}</span>${note}<span class="game-here">${ICON[vehicleType(m)]}<span class="sr-only">(cổng đang chọn)</span></span></button>`;
  }).join('');
  const fix = v && !v.right && shown !== q.answer ? `<p class="game-shown game-fix"><span class="game-shown-lbl">✓ Đáp án đúng</span> <span class="game-fix-text">${esc(q.options[q.answer - 1])}</span></p>` : '';
  return `<div class="game-board-head"><h2 id="game-qn" tabindex="-1">Câu ${r.index + 1}</h2>${crit}<span class="grow"></span>${v ? `<p class="game-verdict ${v.right ? 'ok' : 'bad'}">${esc(v.text)}</p>` : `<button id="game-go" aria-disabled="${r.lane === null || r.lane === undefined}">${ICON.up}<span class="lbl">Đi ngay</span></button>`}</div>
        <div class="game-board-text">
          <p class="game-q-text">${esc(q.text)}</p>
          ${q.image ? `<img class="game-q-img" src="${IMG(m, q.image)}" alt="Hình minh họa cho câu ${q.id}">` : ''}
        </div>
        <div class="game-answer"><p class="game-shown"><span class="game-shown-lbl">Đáp án</span> <span class="game-shown-text">${esc(q.options[shown - 1])}</span></p>${fix}</div>
        <div class="game-options" role="group" aria-label="Đáp án này đúng hay sai?">${options}</div>
        ${S.game.untimed || v ? '' : `<div class="game-read" aria-hidden="true"><i id="game-read" style="transform:scaleX(${r.read})"></i></div>`}`;
}

/** A still of the run (game-page.js `playHtml`): Điểm thi, Điểm and Đích or Câu in the top row; the road with the command bubble, the context buttons, the board, the flash and Đang tạm dừng; the dashboard and the control bar. */
function gamePlayHtml(m, title, target) {
  const r = S.run;
  const { drive } = r;
  const cruise = r.phase === 'cruise';
  const lead = cruise ? DRIVE.leadOf(drive.active) : null;
  const ahead = cruise && !lead ? DRIVE.previewOf(drive) : null;
  const idle = cruise && !lead && !ahead && drive.parked;
  const bubble = lead ? DRIVE.bubbleHtml(lead, drive, r.tip ? DRIVE.tipOf(lead, drive.gearbox, lead.spec) : '') : ahead ? DRIVE.previewHtml(ahead, drive) : idle ? DRIVE.idleHtml(drive) : '';
  const context = cruise ? DRIVE.contextHtml(DRIVE.contextOf(drive), drive) : '';
  const low = drive.score < drive.road.passMark ? ' low' : '';
  const inert = r.paused ? ' inert' : '';
  const counter = r.daily || !target ? `<p class="game-goal-hud" id="game-count">Câu ${r.index + 1}/${DAILY_QUESTIONS}</p>` : `<p class="game-goal-hud" id="game-goal">${goalHtml(r, target)}</p>`;
  const times = r.streak >= 6 ? '×3' : r.streak >= 3 ? '×2' : '';
  return `<section class="game game-play" aria-labelledby="game-h">
    <h1 id="game-h" class="sr-only" tabindex="-1">${esc(title)}</h1>
    <div class="game-hud"${inert}>
      <p class="game-exam${low}${r.examLoss ? ' loss' : ''}" id="game-exam" role="img" aria-label="${examLabel(drive)}"><span class="lbl-sm">Điểm thi</span> <b id="game-exam-score">${drive.score}</b><span class="game-exam-of">/${drive.road.start}</span></p>
      <p class="game-score"><span class="lbl-sm">Điểm</span> <b id="game-score">${num(r.score)}</b> <span class="game-mult" id="game-mult">${times}</span></p>
      ${counter}
      <span class="grow"></span>
      <button id="game-pause" aria-label="Tạm dừng">${ICON.pause}<span class="lbl">Tạm dừng</span></button>
      <button id="game-sound" aria-pressed="${!S.game.muted}" aria-label="Âm thanh">${soundOn(!S.game.muted)}</button>
    </div>
    <div class="game-field" id="game-field">
      <canvas id="game-canvas" aria-hidden="true"></canvas>
      <div class="game-cmd${idle ? ' idle' : ''}${lead && lead.to > drive.distance && DRIVE.metresLeft(lead, drive.distance) <= 10 ? ' urgent' : ''}" id="game-cmd"${lead || idle || ahead ? '' : ' hidden'}${inert}>${bubble}</div>
      <div class="game-context" id="game-context" role="group" aria-label="Nút lúc cần"${inert}>${context}</div>
      <section class="game-board" id="game-board" aria-labelledby="game-qn"${r.q ? '' : ' hidden'}${inert}>${r.q ? boardHtml(m, r) : ''}</section>
      <p class="game-flash${r.flash ? ` ${r.flash.kind}` : ''}" id="game-flash" aria-hidden="true"${r.flash ? '' : ' hidden'}>${r.flash ? esc(r.flash.text) : ''}</p>
      <div class="game-paused" id="game-paused" role="dialog" aria-modal="true" aria-labelledby="game-paused-h"${r.paused ? '' : ' hidden'}>
        <h2 id="game-paused-h">Đang tạm dừng</h2>
        <p class="muted">Xe và thời gian đọc đứng yên tới khi bạn chạy tiếp.</p>
        <p class="game-leave-note" id="game-leave-note"${r.leaving ? '' : ' hidden'}>Rời trang lúc này là mất lượt đang chạy. Bấm <b>Dừng chạy</b> để xem kết quả trước.</p>
        <div class="row"><button class="primary" id="game-resume">${ICON.play}Chạy tiếp</button><button id="game-stop">${ICON.close}Dừng chạy</button></div>
      </div>
    </div>
    ${(r.paused ? dashHtml(drive).replace('<div class="game-dash"', '<div inert class="game-dash"').replace('<div class="game-controls"', '<div inert class="game-controls"') : dashHtml(drive)).replace('class="game-dash"', `class="game-dash${cruise ? '' : ' frozen'}"`)}
  </section>`;
}

/** Where a fault came from: the command or situation it belongs to, Câu Đúng/Sai, or Trên đường. */
function faultPlace(road, fault) {
  if (fault.text === ROAD.THEORY_TEXT) return 'Câu Đúng/Sai';
  const where = road.faults.find((f) => f.id === fault.id)?.in;
  return [...road.commands, ...road.situations].find((e) => e.id === where)?.name ?? 'Trên đường';
}
/** Vì sao trừ điểm?: every fault of the drive with its verbatim text, the points or Đình chỉ, where and the metre, and the rule set it comes from. */
function faultsHtml(drive) {
  const items = drive.faults.map((f) => `<li class="game-fault${f.points === 'stop' ? ' stop' : ''}"><span class="game-fault-pts">${f.points === 'stop' ? 'Đình chỉ' : `−${f.points}`}</span><b class="game-fault-cause">${esc(f.cause)}</b><span class="game-fault-text">${esc(f.text)}</span><span class="muted small">${esc(faultPlace(drive.road, f))} · ở mét ${num(f.at)}</span></li>`).join('');
  const source = drive.faults.some((f) => f.text !== ROAD.THEORY_TEXT) ? `<p class="muted small">Chữ của lỗi chép nguyên văn từ ${esc(drive.road.source)}; lỗi ghi <i>(luật trò chơi)</i> là của trò chơi.</p>` : '';
  return `<section id="game-faults" aria-labelledby="h-faults"><h2 id="h-faults">Vì sao trừ điểm?</h2><ol class="game-faults">${items}</ol>${source}</section>`;
}
const HEADINGS = { passed: 'Đạt', failed: 'Trượt', stopped: 'Đình chỉ', critical: 'Hết lượt', quit: 'Đã dừng' };
const REASONS = {
  passed: (r) => `Điểm thi ${r.drive.score}/${r.drive.road.start}: đạt (từ ${r.drive.road.passMark}).`,
  failed: (r) => `Điểm thi ${r.drive.score}/${r.drive.road.start}: trượt, dưới ${r.drive.road.passMark}.`,
  stopped: (r) => { const f = r.drive.faults.find((x) => x.points === 'stop'); return `${f.cause}: ${f.text}.`; },
  critical: (r) => `Sai câu điểm liệt (câu ${r.last}): ở bài thi thật là trượt.`,
  quit: () => 'Bạn đã dừng chạy.',
};

/** The end screen (game-page.js `overHtml`): the heading and why, Điểm thi, the facts, Mở khóa, the buttons, Vì sao trừ điểm? and Vì sao sai?. */
function gameOverHtml(m, map) {
  const r = S.run;
  const daily = !map;
  const onMap = map && map.id !== 'pho-co';
  const best = daily ? null : onMap ? S.game.maps[map.id]?.best ?? 0 : S.game.best;
  const isNew = !daily && r.score > best;
  const cleared = daily ? r.end !== 'quit' && r.answered === r.order : r.right >= map.target;
  const heading = cleared ? (daily ? `Xong ${DAILY_QUESTIONS} câu` : 'Về đích!') : HEADINGS[r.end];
  const cheers = daily ? r.answered === DAILY_QUESTIONS && r.right >= 16 : cleared;
  const maps = map ? mapsOf(m) : [];
  const next = map && r.right >= map.target ? maps[maps.findIndex((x) => x.id === map.id) + 1] : null;
  const nextMap = next && mapOpen(next) ? `<a class="btn primary" href="#/m/${m.id}/game/${next.id}">${ICON.play}Bản đồ tiếp: ${esc(next.name)}</a>` : '';
  const notes = [...r.notes, ...(onMap && cleared && !S.game.maps[map.id]?.cleared ? [`✓ Về đích ${map.name}`] : [])];
  const missed = r.missed.map(({ id, shown, said }) => {
    const q = qById(m, id);
    const chosen = said === 1 ? shown : null;
    const crit = selectedRule(m).criticalFails && q.critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : '';
    const judged = `<p class="game-judged">Bảng hiện đáp án ${shown}, ${said ? `bạn chọn <b>${GATES[said - 1].join(' ')}</b>` : 'bạn chưa chọn'}.</p>`;
    return `<li class="panel game-miss"><div class="row q-tags"><span class="tag">Câu ${q.id}</span>${crit}${askBtn(q.id)}</div>${questionHtml(m, q, '')}${judged}${optionsHtml(m, q, chosen, 'review')}${explainHtml(q)}<div class="row"><a class="btn" href="${esc(askGoogleUrl(m, q, chosen, chosen ? null : shown))}" target="_blank" rel="noopener noreferrer" aria-label="Hỏi Google vì sao sai câu ${q.id} (mở tab mới)">${ICON.spark}Hỏi Google</a></div></li>`;
  }).join('');
  const before = best ? `<span>trước: ${num(best)}</span>` : '';
  const record = daily || r.race || !(best || isNew) ? '' : `<div class="fact"><b class="${isNew ? 'game-record' : ''}">${isNew ? (cleared || !['failed', 'stopped', 'critical'].includes(r.end) ? '✓ Kỷ lục mới' : '✓ Điểm cao nhất') : num(best)}</b>${isNew ? before : '<span>Kỷ lục</span>'}</div>`;
  const confetti = cheers ? `<div class="game-confetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.15}s"></i>`).join('')}</div>` : '';
  const opened = r.opened.length ? `<div class="game-unlocked"><ul class="game-notes">${r.opened.map((name) => `<li>${ICON.spark}<span>Mở khóa: <b>${esc(name)}</b></span></li>`).join('')}</ul><a href="#/m/${m.id}/garage">Gara${ICON.chev}</a></div>` : '';
  const share = daily && r.share;
  const again = r.race ? 'Chạy lại lượt này' : daily && S.game.daily.date === S.today ? 'Chạy lại (không tính điểm)' : 'Chạy lại';
  const challenge = (daily ? share : r.answered) ? challengeBtn(daily ? 'daily' : 'race') : '';
  const weak = r.missed.some((x) => x.said === 1) ? `<a class="btn" href="#/m/${m.id}/weak">${ICON.target}Luyện câu hay sai</a>` : '';
  const examClass = ['passed', 'quit', 'failed'].includes(r.end) ? (r.drive.score >= r.drive.road.passMark ? 'ok' : 'bad') : '';
  const tone = cleared || r.end === 'passed' ? ' ok' : ['failed', 'stopped', 'critical'].includes(r.end) ? ' bad' : '';
  const stats = gameStats();
  const need = (it) => GARA.remaining(it, stats) / it.rule.at;
  const gara = r.opened.length ? null : GARA.catalogue(vehicleType(m)).filter((it) => GARA.remaining(it, stats)).sort((a, b) => need(a) - need(b))[0];
  const nextGara = gara ? `<div class="game-next"><p>${ICON.lock}<span>Món tiếp ở Gara: <b>${esc(gara.name)}</b> · ${esc(GARA.ruleText(gara))}</span></p><p class="garage-progress"><progress value="${gara.rule.at - GARA.remaining(gara, stats)}" max="${gara.rule.at}" aria-hidden="true"></progress><span>${num(gara.rule.at - GARA.remaining(gara, stats))}/${num(gara.rule.at)}</span></p></div>` : '';
  return `<section class="game game-over" aria-labelledby="game-h">${backRow(m)}${confetti}
    <div class="game-result${tone}"><h1 id="game-h" tabindex="-1">${heading}</h1>
    <p class="game-reason">${esc(REASONS[r.end](r))}</p></div>
    <p class="muted small">Lượt chơi, không phải bài thi thật: trò chơi chỉ chấm những lỗi mô phỏng được.</p>
    <div class="facts game-facts">
      <div class="fact"><b class="game-exam-end ${examClass}">${r.drive.score}/${r.drive.road.start}</b><span>Điểm thi</span></div>
      <div class="fact"><b>${num(r.score)}</b><span>Điểm</span></div>
      ${record}
      <div class="fact"><b>${r.right}/${r.answered}</b><span>câu đúng</span></div>
      <div class="fact"><b>${r.bestStreak}</b><span>Chuỗi dài nhất</span></div>
    </div>
    ${notes.length ? `<ul class="game-notes">${notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>` : ''}
    ${opened}${nextGara}
    <div class="row">${nextMap}${share ? `<button class="primary" id="daily-share">${ICON.share}Chia sẻ ảnh</button>` : ''}<button class="${share || nextMap ? '' : 'primary'}" id="game-again">${ICON.refresh}${again}</button>${challenge}${weak}${daily ? `<button id="game-home">${ICON.back}Về thử thách</button>` : ''}</div>
    ${r.drive.faults.length ? faultsHtml(r.drive) : ''}
    ${r.missed.length ? `<section id="game-missed" aria-labelledby="h-missed"><h2 id="h-missed">Vì sao sai?</h2><ol class="game-missed">${missed}</ol></section>` : ''}
  </section>`;
}

/** Thử thách hằng ngày `#/m/<id>/daily`: the start screen of game-daily.js with the drive's intro, a still of the run, or the end screen. */
function gameRoute(m, page, arg) {
  return { play: playHubView, game: (mm) => gameView(mm, arg), daily: dailyView, garage: garageView, race: raceView }[page](m);
}
/** The run fills the window: no footer while a run is on screen. */
const gameFitted = () => Boolean(S.run && !S.run.over);

/** The map's road and roadsides with LANE-wide lanes, plain (the drive draws its own crossings), as game-page.js `mapTheme`. */
const mapTheme = (map, dark) => (g, scroll, w, h, t, { left, right, lanes }) => {
  const road = { left: left - 2, right: right + 2, lanes };
  MAP_ART.drawRoad(g, map, scroll, w, h, t, { road, dark, plain: true });
  MAP_ART.drawRoadside(g, map, scroll, w, h, t, { road, dark, plain: true });
};

/** Xe cùng chiều for a still: the drive's last 12 seconds replayed on a seeded traffic list (game-traffic.js), as a run would have them. */
function passingOf(drive, scenery) {
  let seed = 7;
  const traffic = TRAFFIC.newTraffic(() => ((seed = (seed * 16807) % 2147483647) / 2147483647));
  const kmh = Math.max(drive.speed, 0);
  for (let i = 240; i > 0; i -= 1) TRAFFIC.stepTraffic(traffic, { ...drive, distance: drive.distance - (i * 0.05 * kmh) / 3.6 }, scenery, 0.05);
  return traffic;
}

/** Paint every game canvas once: sprites, map previews, the start preview and one frame of the run (game-page.js `drawPreview` and `frame`). */
function paintGame() {
  SPRITES.paintSprites(document);
  const dark = S.theme === 'dark';
  document.querySelectorAll('canvas.game-map-art').forEach((canvas) => {
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    MAP_ART.drawScene(g, canvas.dataset.map, (canvas.dataset.map.length * 37) % 200, 120, 80, 0, { lanes: 3, laneW: 8, dark });
  });
  const canvas = document.getElementById('game-canvas');
  if (!canvas || !canvas.clientWidth) return;
  const m = mod(S.route.split('/')[2]);
  const look = lookOf(m);
  const buffer = document.createElement('canvas');
  const size = RUN_ART.fitCanvas(canvas, buffer, S.run && !S.run.over ? undefined : RUN_ART.PREVIEW_TARGET);
  const { w, h } = size;
  const grid = SPRITES.riderGrid('top', look);
  const rider = (g, x, y) => SPRITES.drawGrid(g, grid, Math.round(x - SPRITES.SIZE.top.w / 2), Math.round(y - SPRITES.SIZE.top.h / 3));
  const map = canvas.dataset.map ?? S.route.split('/')[4] ?? 'pho-co';
  const scene = { scroll: 0, roadWidth: 3 * RUN_ART.LANE, lanes: 3, bikeX: w / 2 + RUN_ART.LANE, bikeY: Math.round(h * 0.42), gate: null, sparks: [], bonus: false, palette: RUN_ART.readPalette(document.querySelector('.game')), theme: mapTheme(map, dark), rider };
  const r = S.run;
  if (!r || r.over) {
    const still = passingOf({ lane: 2, speed: 30, distance: 0 }, []);
    scene.drive = (g, { left, right, lanes }) => ROAD_ART.drawPassing(g, { w, h, left, right, lanes, carY: Math.round(h * 0.42), distance: 0 }, still.cars);
  }
  if (r && !r.over) {
    const { drive } = r;
    const carY = Math.round(h * RUN_ART.CAR_Y);
    const bikeX = (w - 3 * RUN_ART.LANE) / 2 + (drive.lane + 0.5) * RUN_ART.LANE;
    const scenery = DRIVE.sceneryOf(drive, r.past, new Map());
    const traffic = passingOf(drive, scenery);
    const road = (g, { left, right, lanes }, t) => {
      const at = { w, h, left, right, lanes, carY: Math.round(carY - SPRITES.SIZE.top.h / 3 + SPRITES.bodyOf(look.bike).top), distance: drive.distance, still: true, events: scenery, triangles: r.triangles };
      ROAD_ART.drawStreaks(g, at, drive.speed);
      ROAD_ART.drawDrive(g, at, t);
      ROAD_ART.drawPassing(g, at, traffic.cars);
    };
    const lights = (g, x, y, t) => {
      const body = SPRITES.bodyOf(look.bike);
      const top = Math.round(y - SPRITES.SIZE.top.h / 3);
      ROAD_ART.drawCarLights(g, { x, top: top + body.top, bottom: top + body.bottom, half: body.half }, drive, t, true);
    };
    let gate = null;
    if (r.q) {
      const board = document.getElementById('game-board');
      const top = Math.min(carY - 40, ((board.offsetTop + board.offsetHeight) * size.ratio) / size.scale + 12);
      const truth = (r.shown ?? r.q.answer) === r.q.answer ? 1 : 2;
      gate = r.finish ? { y: carY - 30, lanes: 2, right: truth, chosen: r.verdict.said, finish: true } : r.verdict ? { y: carY - 30, lanes: 2, right: truth, chosen: r.verdict.said } : { y: top + (carY - 24 - top) * (1 - r.read), lanes: 2, right: 0, chosen: 0 };
    }
    Object.assign(scene, { scroll: drive.distance * ROAD_ART.PX_PER_M, bikeX, bikeY: carY, gate, bonus: Boolean(r.finish), drive: road, lights, alarm: r.flash?.kind === 'fault' ? 0.8 : 0 });
    if (r.finish) scene.sparks = Array.from({ length: 30 }, (_, i) => ({ x: Math.round(Math.cos(i * 0.21) * 14), y: Math.round(Math.sin(i * 0.21) * 10) - 6, life: 1 + (i % 2) }));
  }
  RUN_ART.drawScene(buffer.getContext('2d'), w, h, scene, 0);
  RUN_ART.present(canvas, buffer, size.scale, 0);
}
addEventListener('resize', () => { if (document.querySelector('.game, .garage-grid, .play-grid')) paintGame(); });

/** Clicks on a game page: the mockup steps between the scenario states. */
function gameClick(t) {
  const parts = S.route.split('/');
  if (!GAME_NAMES[parts[3]] && parts[3] !== 'play') return false;
  const m = mod(parts[2]);
  const daily = parts[3] === 'daily';
  const show = (focus) => { custom(); render(); document.getElementById(focus)?.focus(); };
  if (['game-start', 'game-again', 'daily-start', 'daily-replay'].includes(t.id)) { gameScenario(roadOf(selectedRule(m)).commands.length ? 'game-drive-start' : 'game-idle-a1', m.id); if (daily) S.run.daily = true; show('game-h'); announce(`Bắt đầu chạy. ${examLabel(S.run.drive)}. ${S.run.drive.active.length ? DRIVE.startWords(S.run.drive.active[0], '') : 'Xe đang đứng.'}`); }
  else if (t.id === 'game-to-maps') { const h = document.getElementById('game-maps-title'); h.tabIndex = -1; h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); }
  else if (t.id === 'game-home') { S.run = null; show('game-h'); }
  else if (t.id === 'game-pause') { S.run.paused = true; show('game-resume'); announce('Đang tạm dừng'); }
  else if (t.id === 'game-resume') { S.run.paused = false; show(S.run.q ? 'game-qn' : 'game-pause'); announce('Chạy tiếp'); }
  else if (t.id === 'game-stop') { gameScenario(daily ? 'daily-over-empty' : 'game-over-quit', m.id); show('game-h'); }
  else if (t.dataset.option || t.id === 'game-go') { gameScenario(daily ? 'daily-over' : 'game-over', m.id); show('game-h'); }
  else if (t.dataset.act) { announce(t.getAttribute('aria-label') ?? t.textContent.trim()); }
  else if (t.id === 'game-sound') { S.game.muted = !S.game.muted; show('game-sound'); announce(S.game.muted ? 'Đã tắt tiếng' : 'Đã bật tiếng'); }
  else if (t.dataset.garage) { const it = GARA.itemOf(t.dataset.garage); S.game.unlocks[it.kind] = it.id; show('garage-now'); announce(`Đang dùng ${it.name}`); }
  else return false;
  return true;
}
