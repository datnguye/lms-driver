import { raceQuery } from '../friends/business/challenge.js';
import { vehicleOf } from '../../core/business/classes.js';
import { BONUS_METRES, EVENT_POINTS, choose, drive as act, go, levelOf, multiplier, startRun, steer, stopRun, tick } from './business/game.js';
import { JOURNEY, isOpen, mapSigns, mapsOf, recordMapRun } from './business/game-maps.js';
import { gameStats, itemOf, nextLocked, ruleText, selection, unlocked } from '../garage/business/game-unlocks.js';
import { mulberry32 } from '../../core/business/random.js';
import { GAME_ROAD, GEAR_KMH, GEAR_SLACK, THEORY_TEXT, gameRoad, roadOf, theoryPoints } from './business/road-test.js';
import { CAR_Y, LANE, PREVIEW_TARGET, drawScene, fitCanvas, present, readPalette } from './game-art.js';
import { bubbleHtml, bubbleKey, metresLeft, previewHtml, previewOf, contextHtml, contextOf, controlsHtml, faultFlash, faultWords, gearArrow, gearOffWords, gearText, hush, idleHtml, idleWords, leadOf, pastAfter, sceneryOf, speak, startWords, tipOf } from './game-drive.js';
import { progressHtml } from '../garage/game-garage.js';
import { mapPickHtml } from './game-map-pick.js';
import { drawRoad, drawRoadside } from './game-maps-art.js';
import { createGameMusic } from './game-music.js';
import { PX_PER_M, drawCarLights, drawDrive, drawPassing, drawStreaks } from './game-road-art.js';
import { SIZE, bodyOf, drawGrid, riderGrid } from './game-sprites.js';
import { newTraffic, stepTraffic } from './game-traffic.js';
import { ICON, challengeButton, esc, fmtNumber } from '../../core/presentation/format.js';
import { signOf } from '../../core/business/signs.js';

/** Chạy Bằng Lái `#/m/<id>/game` and `#/m/<id>/game/<map>`: the start screen, the run (the drive on the canvas, the command bubble, the dashboard and controls, the question board, keys, swipes, pause, sound) and the end screen with Vì sao trừ điểm? and Vì sao sai?; Thử thách hằng ngày runs it with its own setup. */

const END_DELAY = 1500;
const FLASH_MS = 1400;
const FINISH_MS = 2000;
const SHAKE_MS = 350;
const SHAKE_PX = 3;
const ALARM_MS = 450;
const URGENT_M = 10;
const DOUBLE_MS = 400;
const BUZZ = { fault: [40, 40, 40, 40, 40], wrong: 90, right: 20, clean: 25 };
const PREVIEW_KMH = 30;
const PREVIEW_CAR = 0.42;
const PREVIEW_MS = 5000;
const SWIPE = 30;
const FLAG = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4h13l-2 4 2 4H5"/></svg>';
const SCORE_MS = 600;
const GAME_MOVES_RULE = 'Mọi lượt đều có lệnh vượt xe và chuyển làn (bộ luật không có thì trò chơi thêm, luật trò chơi).';
const gearRule = (road) => `Số sàn: mỗi số hợp một khoảng tốc độ (${GEAR_KMH.slice(1).map((kmh, i) => `số ${i + 1}: ${kmh - GEAR_SLACK}–${kmh + GEAR_SLACK} km/h`).join(', ')}); lệch quá ${gameRoad(road).faults.find((f) => f.check === 'gearSpeed').every} giây là trừ Điểm thi, đồng hồ hiện ↑ hay ↓ để đổi số (luật trò chơi).`;
const VEHICLES = { motorbike: 'Xe máy', car: 'Ô tô con', truck: 'Xe tải', bus: 'Xe khách', trailer: 'Xe kéo rơ moóc' };
const stopFault = (run) => run.drive.faults.find((f) => f.points === 'stop');
const REASONS = {
  passed: (run) => `Điểm thi ${run.drive.score}/${run.drive.road.start}: đạt (từ ${run.drive.road.passMark}).`,
  failed: (run) => `Điểm thi ${run.drive.score}/${run.drive.road.start}: trượt, dưới ${run.drive.road.passMark}.`,
  stopped: (run) => `${stopFault(run).cause}: ${stopFault(run).text}.`,
  quit: () => 'Bạn đã dừng chạy.',
};
const reasonOf = (run) => REASONS[run.end](run);
const HEADINGS = { passed: 'Đạt', failed: 'Trượt', stopped: 'Đình chỉ', quit: 'Đã dừng' };
const cleared = (run) => (state.setup.target ? run.right >= state.setup.target : run.end !== 'quit' && run.answered === run.order.length);
const headingOf = (run) => (cleared(run) ? state.setup.doneHeading : HEADINGS[run.end]);
const SPARKS = { 1: 10, 2: 20, 3: 30 };
const CONFETTI = 24;

const music = createGameMusic();
const fresh = () => ({ key: null, setup: null, screen: 'start', run: null, paused: false, result: null, focus: null, endTimer: 0, frame: 0, last: 0, bikeX: null, gateY: null, readElapsed: 0, flashUntil: 0, shakeUntil: 0, scoreUntil: 0, sparks: [], finish: null, past: [], lanes: new Map(), triangles: [], shown: '', context: '', dash: '', examUntil: 0, tips: new Map(), alarmUntil: 0, traffic: null, lead: '', preview: null });
let runs = 0;
/** The commands and situations whose tip was shown, once a page load. */
/** How many times each kind of command or situation has shown its tip since the page opened; it shows `TIP_TIMES` times. */
const tipped = new Map();
const TIP_TIMES = 2;
let state = fresh();
let view = null;
const walled = [];

const $ = (id) => document.getElementById(id);
const announce = (text) => { $('live').textContent = text; };
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motion.matches;
/** A short vibration on phones that have it, never with reduced motion. */
const buzz = (pattern) => { if (!reduceMotion()) navigator.vibrate?.(pattern); };

/** The map after `map` in Chọn bản đồ when it is open, else null. */
function nextMap(m, map, maps) {
  const all = mapsOf(m);
  const next = all[all.findIndex((each) => each.id === map.id) + 1];
  return next && isOpen(next, maps) ? next : null;
}

/** A finished run on `map`: Kỷ lục of the module and of the map, Về đích once, Bản đồ tiếp after a run that clears it; Phố cổ shows the module's Kỷ lục, another map its own. */
function recordMap(ctx, m, map, run) {
  const game = ctx.progress.game(m);
  const was = game.maps[map.id];
  const maps = recordMapRun(game.maps, map, run);
  ctx.progress.game(m, { best: Math.max(game.best, run.score), maps });
  const best = map.id === JOURNEY ? game.best : was?.best ?? 0;
  const next = run.right >= map.target ? nextMap(m, map, maps) : null;
  const challenge = run.answered ? { kind: 'race', query: raceQuery({ map: map.id, rule: ctx.progress.selectedRule(m).id, ids: run.order.map((q) => q.id), seed: run.seed, score: run.score, exam: run.drive.score }, '') } : null;
  return { best: Math.max(best, run.score), isNew: run.score > best, previous: best, notes: maps[map.id].cleared && !was?.cleared ? [`✓ Về đích ${map.name}`] : [], next: next && { href: `#/m/${m.id}/game/${next.id}`, name: next.name }, challenge };
}

/**
 * What a run on `map` (from `findMap`) plays: `key` (a new key starts over), `title`, `topic`, `signs`, `order` (fixed, or null to draw at random),
 * `random` (road items; Math.random when absent), `map` (the scenery), `place` (named in the end reason), `target` (right answers that clear the map, or none), `best` and `goal` for the start screen, `picker` (Chọn bản đồ), `start` (another start screen),
 * `record(ctx, m, run) → { best (null: no Kỷ lục line), isNew, previous (the Kỷ lục before the run), notes, share, next (Bản đồ tiếp `{ href, name }` or null), challenge (Thách bạn `{ kind, query }` or null) }`,
 * `seed` and `rule` (Đua cùng lượt: the challenger's seed and rule set; absent, a new seed and the rule set being practised), `back` `{ href, label, here }` (here: a button back to the start screen), `again`,
 * `doneHeading` (the end heading of a run that cleared the map or answered every question), `cheers(run)` (confetti at the end),
 * `readSwitch` (Chờ tôi đọc xong offered; off, the run is always timed), `practice` (nothing ends the drive early), `started(ctx, m)` (called at Bắt đầu chạy), `answered(ctx, m, run)` (called after each counted answer).
 */
export function runnerSetup(ctx, m, map) {
  const game = ctx.progress.game(m);
  const journey = map.id === JOURNEY;
  return {
    key: `${m.id}:${map.id}`, title: journey ? 'Chạy Bằng Lái' : map.name, topic: journey ? '' : `${map.topic} · ${map.count} biển`, signs: mapSigns(m, map), order: null,
    map: map.id, place: journey ? '' : map.name, target: map.target, best: journey ? game.best : game.maps[map.id]?.best ?? 0,
    goal: game.maps[map.id]?.cleared ? '✓ Đã về đích' : `Về đích khi đúng ${map.target} câu trong một lượt`, picker: mapPickHtml(m, game.maps, map.id), start: null,
    record: (c, module, run) => recordMap(c, module, map, run), back: { href: `#/m/${m.id}/play`, label: 'Về trò chơi', here: false }, again: 'Chạy lại',
    readSwitch: true, practice: false, doneHeading: 'Về đích!', cheers: cleared, started: () => {}, answered: () => {},
  };
}

/** True while a run is on screen (no footer, the page fits the window). */
export const gameRunning = () => state.screen === 'play';

/** A run is on and not over: leaving the page would drop it. */
export const gameLive = () => state.screen === 'play' && Boolean(state.run) && !state.run.end;

/** The learner tried to leave a live run (Back, a link): pause it and say how to leave without losing it. */
export function holdGame() {
  pause();
  $('game-leave-note').hidden = false;
  announce('Rời trang lúc này là mất lượt đang chạy. Bấm Dừng chạy để xem kết quả trước.');
}

const GUARD = { gameGuard: true };

/** Back while a run is live: stay on the page (a fresh guard entry) and hold the run. */
function onBack() {
  if (!gameLive() || location.href !== state.guarded) return;
  history.pushState(GUARD, '');
  holdGame();
}

/** The run is over: drop the guard entry, so Back leaves the page at once. */
function dropGuard() {
  if (history.state?.gameGuard) history.back();
}

/** The vehicle of the module's class and its gearbox: số sàn or số tự động as chosen (shared with sa hình), none on a xe máy. */
function vehicleFor(ctx, m) {
  const vehicle = vehicleOf(ctx.catalog.classes, m.id);
  return { ...vehicle, gearbox: vehicle.gears ? ctx.progress.gearbox(m) : 'none' };
}

/** The rule set of the run: the race's own (Đua cùng lượt), else the one being practised. */
const ruleOf = (ctx, m) => state.setup.rule ?? ctx.progress.selectedRule(m);

function newRun(ctx, m) {
  const { setup } = state;
  const untimed = setup.readSwitch && ctx.progress.game(m).untimed;
  const rule = ruleOf(ctx, m);
  return startRun({
    signs: setup.signs, order: setup.order ?? undefined, untimed, random: setup.random ?? Math.random, seed: setup.seed,
    road: roadOf(rule), gearbox: vehicleFor(ctx, m).gearbox, practice: setup.practice, target: setup.target ?? null,
  });
}

const toggle = (id, label, on, hint) => `<label class="game-switch"><input type="checkbox" role="switch" id="${id}" ${on ? 'checked' : ''}${hint ? ` aria-describedby="${id}-hint"` : ''}><span>${label}</span></label>${hint ? `<p class="muted small game-hint" id="${id}-hint">${hint}</p>` : ''}`;

/** Âm thanh and, when the mode offers it, Chờ tôi đọc xong, shared by every run of the module. */
const switchesHtml = ({ muted, untimed }, readSwitch) => `<div class="game-switches">${toggle('game-sound-pick', 'Âm thanh', !muted)}${readSwitch ? toggle('game-untimed', 'Chờ tôi đọc xong', untimed, 'Câu Đúng/Sai không giới hạn thời gian đọc; xe vẫn đứng chờ ở mọi cổng.') : ''}</div>`;
/** The keys and the phone line of the start screen; a xe máy has no gears, belt, handbrake, hazard lights or triangle. */
function keysHelp(gearbox) {
  const car = gearbox !== 'none';
  const drive = car
    ? '<kbd>↑</kbd> <kbd>↓</kbd> số, <kbd>Q</kbd> <kbd>E</kbd> xi nhan trái, phải, <kbd>Space</kbd> phanh (giữ), <kbd>H</kbd> còi, <kbd>F</kbd> pha, <kbd>B</kbd> dây an toàn, <kbd>K</kbd> phanh tay, <kbd>Z</kbd> đèn khẩn cấp, <kbd>T</kbd> đặt biển cảnh báo'
    : '<kbd>↑</kbd> <kbd>↓</kbd> nhanh, chậm, <kbd>Q</kbd> <kbd>E</kbd> xi nhan trái, phải, <kbd>Space</kbd> phanh (giữ), <kbd>H</kbd> còi';
  return `<p class="muted small game-keys"><span class="game-keys-board">Bàn phím: <kbd>←</kbd> <kbd>→</kbd> đổi làn, ${drive}; ở cổng: <kbd>1</kbd> Đúng, <kbd>2</kbd> Sai, bấm lần nữa hoặc <kbd>Space</kbd> để đi ngay; <kbd>Esc</kbd> tạm dừng, <kbd>M</kbd> âm thanh.</span>
  <span class="game-keys-touch">Điện thoại: thanh nút dưới đường (xi nhan, ${car ? 'số' : 'nhanh, chậm'}, phanh giữ tay), vuốt ngang để đổi làn; nút cần lúc nào hiện lúc đó. Ở cổng: chạm Đúng hay Sai, rồi chạm nút đó lần nữa hoặc Đi ngay để đi.</span></p>`;
}

const gearboxRadio = (gearbox) => {
  const radio = (value, text) => `<label class="chip-radio"><input type="radio" name="gearbox" value="${value}"${gearbox === value ? ' checked' : ''}> ${text}</label>`;
  return `<fieldset class="game-gearbox"><legend>Hộp số</legend>${radio('manual', 'Số sàn')}${radio('automatic', 'Số tự động')}</fieldset>`;
};

/** The one sentence of what the drive is: the rule set's road test or the game's road. */
function driveWhat(ctx, m) {
  const road = roadOf(ruleOf(ctx, m));
  const what = road === GAME_ROAD
    ? '<p class="game-what">Hạng này không thi đường trường: bạn lái <b>đường của trò chơi</b>, gặp đèn tín hiệu, người đi bộ, xe ngược chiều, được lệnh vượt xe, chuyển làn; lỗi ghi <i>(luật trò chơi)</i>.</p>'
    : `<p class="game-what">Thi đường trường theo <b>${esc(road.source)}</b>: sát hạch viên ra lệnh, tình huống giao thông hiện trên đường; làm đúng và kịp, trong số mét của lệnh.</p>`;
  return `${what}<p class="game-scale"><b>Điểm thi</b> thang ${road.start}, đạt từ ${road.passMark}.</p>`;
}

/** The car of the class and, when it has gears, the gearbox to pick. */
function vehicleHtml(ctx, m) {
  const vehicle = vehicleFor(ctx, m);
  return `<p class="game-vehicle">${ICON[vehicle.type]}<span>Xe của bạn: <b>${VEHICLES[vehicle.type]}</b>${vehicle.gears ? '' : ', không số'}</span></p>
    ${vehicle.gears ? gearboxRadio(vehicle.gearbox) : ''}`;
}

/** Luật chơi, folded: the Điểm thi, how a run ends, the sign gates, the keys. */
function rulesHtml(ctx, m) {
  const rule = ruleOf(ctx, m);
  const road = roadOf(rule);
  const practice = state.setup.practice;
  const table = road === GAME_ROAD ? 'mỗi lỗi trừ điểm theo luật trò chơi' : 'mỗi lỗi trừ đúng số điểm của bảng lỗi';
  const end = practice ? `lượt vẫn chạy tới hết đường, dưới ${road.passMark} là trượt` : `dưới ${road.passMark} hay bị đình chỉ là hết lượt, như thi thật`;
  const locked = practice ? '' : ' Về đích thì Điểm thi chốt, đường thưởng không trừ gì.';
  return `<details class="game-rules"><summary>Luật chơi</summary>
    <p><b>Điểm thi</b> bắt đầu ${road.start}, đạt từ ${road.passMark}; ${table}; ${end}. Giữa các bài là câu biển báo Đúng/Sai (trang tự soạn, không phải câu thi), xe đứng chờ: sai trừ ${theoryPoints(road)} Điểm thi (luật trò chơi).${locked}</p>
    <p>${GAME_MOVES_RULE}${vehicleFor(ctx, m).gearbox === 'manual' ? ` ${gearRule(road)}` : ''}</p>
    ${keysHelp(vehicleFor(ctx, m).gearbox)}</details>`;
}

function startHtml(ctx, m) {
  const game = ctx.progress.game(m);
  const { setup } = state;
  const backRow = `<p class="back-row"><a href="#/m/${m.id}/play">${ICON.back}Về trò chơi</a></p>`;
  const switches = switchesHtml(game, setup.readSwitch);
  if (setup.start) return `<section class="game game-start" aria-labelledby="game-h">${backRow}${setup.start(`${driveWhat(ctx, m)}${vehicleHtml(ctx, m)}${switches}`)}${rulesHtml(ctx, m)}</section>`;
  return `<section class="game game-start" aria-labelledby="game-h">${backRow}
    <div class="game-hero"><canvas class="game-preview" id="game-canvas" aria-hidden="true"></canvas>
    <div class="game-intro"><h1 id="game-h">${esc(setup.title)}</h1>
      ${setup.topic ? `<p class="game-topic">${esc(setup.topic)}</p>` : ''}
      ${driveWhat(ctx, m)}
      <p class="game-goal">${setup.best ? `Kỷ lục <b>${fmtNumber(setup.best)}</b> · ` : ''}${esc(setup.goal)}</p>
      <div class="row game-go-row"><button class="primary" id="game-start">${ICON.play}Bắt đầu chạy</button>${setup.picker ? `<button class="game-to-maps" id="game-to-maps">${ICON.down}Chọn bản đồ</button>` : ''}</div>
      ${vehicleHtml(ctx, m)}
      ${switches}
      ${rulesHtml(ctx, m)}</div></div>
    ${setup.picker}
  </section>`;
}

const examLabel = (drive) => `Điểm thi ${drive.score} trên ${drive.road.start}, đạt từ ${drive.road.passMark}`;
const reached = (run) => run.right >= (state.setup.target ?? Infinity);
/** The metres of Đường thưởng left before the run ends. */
const bonusLeft = (run) => Math.max(0, Math.ceil(run.bonusAt + BONUS_METRES - run.drive.distance));
const goalHtml = (run) => `${FLAG}<span class="game-goal-word">Đích </span>${reached(run) ? `✓<span class="sr-only"> · đường thưởng</span> <span class="game-goal-word">còn </span>${bonusLeft(run)} m` : `${run.right}/${state.setup.target}`}`;
const countHtml = (run) => `Câu ${Math.min(run.index + 1, run.order.length)}/${run.order.length}`;
const soundLabel = (on) => `${ICON.sound}<span class="lbl">Âm thanh</span>`.replace('<svg class="icon"', `<svg class="icon${on ? '' : ' off'}"`);

function playHtml(ctx, m) {
  const { run, setup } = state;
  const on = !ctx.progress.game(m).muted;
  return `<section class="game game-play" aria-labelledby="game-h">
    <h1 id="game-h" class="sr-only" tabindex="-1">${esc(setup.title)}</h1>
    <div class="game-hud">
      <p class="game-exam" id="game-exam" role="img" aria-label="${examLabel(run.drive)}"><span class="lbl-sm">Điểm thi</span> <b id="game-exam-score">${run.drive.score}</b><span class="game-exam-of">/${run.drive.road.start}</span></p>
      <p class="game-score"><span class="lbl-sm">Điểm</span> <b id="game-score">${fmtNumber(run.score)}</b> <span class="game-mult" id="game-mult"></span></p>
      ${setup.target ? `<p class="game-goal-hud" id="game-goal">${goalHtml(run)}</p>` : `<p class="game-goal-hud" id="game-count">${countHtml(run)}</p>`}
      <span class="grow"></span>
      <button id="game-pause" aria-label="Tạm dừng">${ICON.pause}<span class="lbl">Tạm dừng</span></button>
      <button id="game-sound" aria-pressed="${on}" aria-label="Âm thanh">${soundLabel(on)}</button>
    </div>
    <div class="game-field" id="game-field">
      <canvas id="game-canvas" aria-hidden="true"></canvas>
      <div class="game-cmd" id="game-cmd" hidden></div>
      <div class="game-context" id="game-context" role="group" aria-label="Nút lúc cần"></div>
      <section class="game-board" id="game-board" aria-labelledby="game-qn" hidden></section>
      <p class="game-flash" id="game-flash" aria-hidden="true" hidden></p>
      <div class="game-paused" id="game-paused" role="dialog" aria-modal="true" aria-labelledby="game-paused-h" hidden>
        <h2 id="game-paused-h">Đang tạm dừng</h2>
        <p class="muted">Xe và thời gian đọc đứng yên tới khi bạn chạy tiếp.</p>
        <p class="game-leave-note" id="game-leave-note" hidden>Rời trang lúc này là mất lượt đang chạy. Bấm <b>Dừng chạy</b> để xem kết quả trước.</p>
        <div class="row"><button class="primary" id="game-resume">${ICON.play}Chạy tiếp</button><button id="game-stop">${ICON.close}Dừng chạy</button></div>
      </div>
    </div>
    ${controlsHtml(run.drive)}
  </section>`;
}

const PICK_HINT = '<span class="game-pick-hint" aria-hidden="true"><span class="touch">Chạm lần nữa để đi</span><span class="keys">Chọn lại hoặc Space để đi</span></span>';
const GATES = [['✓', 'Đúng'], ['✕', 'Sai']];
const isPicked = (run, i) => run.phase === 'read' && run.picked === i + 1 && run.lane === i;
const optionMarks = (run, i) => `${run.lane === i ? ' here' : ''}${isPicked(run, i) ? ' picked' : ''}`;

/** The bike's lane and the picked gate (in its lane, waiting for a second pick) on the board's Đúng and Sai buttons. */
function markOptions(run) {
  document.querySelectorAll('.game-option').forEach((option, i) => {
    option.classList.toggle('here', i === run.lane);
    option.classList.toggle('picked', isPicked(run, i));
  });
  $('game-go')?.setAttribute('aria-disabled', String(run.lane === null));
}

/** Ask for the pictures of every sign of the run at once, so a slow network never eats the reading time at a gate; kept on the state until the run is dropped. */
const loadPictures = (ctx, run) => run.order.map((sign) => Object.assign(new Image(), { crossOrigin: 'anonymous', src: ctx.signUrl(ctx.catalog.base, sign.image) }));

/** A sign's picture; its alt says what is drawn, never what the sign means (that is the question). */
const signImg = (ctx, sign) => `<img class="game-sign" crossorigin="anonymous" src="${ctx.signUrl(ctx.catalog.base, sign.image)}" alt="${esc(sign.look)}">`;

function boardHtml(ctx, m, run, verdict) {
  const sign = run.order[run.index];
  const statement = sign.statements[run.shown[run.index] - 1];
  const gates = GATES.map(([glyph, word], i) => {
    const n = i + 1;
    const mark = verdict && (n === verdict.truth ? ' right' : n === verdict.said ? ' wrong' : '');
    const note = verdict && (n === verdict.truth ? '<span class="game-gate-note">cổng đúng</span>' : n === verdict.said ? '<span class="game-gate-note">bạn chọn</span>' : '');
    return `<button class="game-option${optionMarks(run, i)}${mark || ''}" data-option="${n}" ${verdict ? 'aria-disabled="true"' : ''}><span class="key" aria-hidden="true">${glyph}</span><span class="game-option-text">${word}</span>${verdict ? note : PICK_HINT}<span class="game-here">${ICON[vehicleFor(ctx, m).type]}<span class="sr-only">(cổng đang chọn)</span></span></button>`;
  }).join('');
  const head = verdict ? `<p class="game-verdict ${verdict.right ? 'ok' : 'bad'}">${esc(verdict.text)}</p>${verdict.right || run.end ? '' : `<button id="game-on">${ICON.up}Đi tiếp</button>`}` : `<button id="game-go" aria-disabled="${run.lane === null}">${ICON.up}<span class="lbl">Đi ngay</span></button>`;
  const fix = verdict && !verdict.right ? `<p class="game-shown game-fix"><span class="game-shown-lbl">Vì sao</span> <span class="game-fix-text">${esc(sign.why)}</span></p>` : '';
  return `<div class="game-board-head"><h2 id="game-qn" tabindex="-1">Câu ${run.index + 1}</h2><span class="grow"></span>${head}</div>
    <div class="game-board-text">${signImg(ctx, sign)}</div>
    <div class="game-answer"><p class="game-shown"><span class="game-shown-text">${esc(statement.text)}</span></p>${fix}</div>
    <div class="game-options" role="group" aria-label="Câu này đúng hay sai?">${gates}</div>
    ${run.untimed || verdict ? '' : '<div class="game-read" aria-hidden="true"><i id="game-read"></i></div>'}`;
}

/** Vì sao sai?: each sign judged wrong, with its name, the statement, what it really means and the source. */
function missedHtml(ctx, m, run) {
  const items = run.missed.map(({ id, shown, said }) => {
    const sign = signOf(m, id);
    const { text, right } = sign.statements[shown - 1];
    const chose = said ? `bạn chọn <b>${GATES[said - 1].join(' ')}</b>` : 'bạn chưa chọn';
    return `<li class="panel game-miss">${signImg(ctx, sign)}<div class="game-miss-text"><h3>${esc(sign.name)}</h3>
      <p>“${esc(text)}”</p><p class="game-judged">Câu này <b>${right ? '✓ Đúng' : '✕ Sai'}</b>, ${chose}.</p>
      <p>${esc(sign.why)}</p><p class="muted small">Căn cứ: ${esc(sign.source)}</p></div></li>`;
  }).join('');
  return `<section id="game-missed" aria-labelledby="h-missed"><h2 id="h-missed">Vì sao sai?</h2><ol class="game-missed">${items}</ol></section>`;
}

/** Where a fault came from: the command or situation it belongs to, Câu Đúng/Sai, or Trên đường. */
function faultPlace(road, fault) {
  if (fault.text === THEORY_TEXT) return 'Câu Đúng/Sai';
  const where = road.faults.find((f) => f.id === fault.id)?.in;
  return [...road.commands, ...road.situations].find((e) => e.id === where)?.name ?? 'Trên đường';
}

/** Vì sao trừ điểm?: every fault of the drive, in order, with its verbatim text, the points or Đình chỉ, where and the metre, and the rule set it comes from. */
function faultsHtml(drive) {
  const items = drive.faults.map((f) => `<li class="game-fault${f.points === 'stop' ? ' stop' : ''}"><span class="game-fault-pts">${f.points === 'stop' ? 'Đình chỉ' : `−${f.points}`}</span><b class="game-fault-cause">${esc(f.cause)}</b><span class="game-fault-text">${esc(f.text)}</span><span class="muted small">${esc(faultPlace(drive.road, f))} · ở mét ${fmtNumber(f.at)}</span></li>`).join('');
  const source = drive.faults.some((f) => f.text !== THEORY_TEXT) ? `<p class="muted small">Chữ của lỗi chép nguyên văn từ ${esc(drive.road.source)}; lỗi ghi <i>(luật trò chơi)</i> là của trò chơi.</p>` : '';
  return `<section id="game-faults" aria-labelledby="h-faults"><h2 id="h-faults">Vì sao trừ điểm?</h2><ol class="game-faults">${items}</ol>${source}</section>`;
}

const confettiHtml = () => `<div class="game-confetti" aria-hidden="true">${Array.from({ length: CONFETTI }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.15}s"></i>`).join('')}</div>`;

function overHtml(ctx, m) {
  const { run, result, setup } = state;
  const before = result.previous ? `<span>trước: ${fmtNumber(result.previous)}</span>` : '';
  const newBest = cleared(run) || !['failed', 'stopped'].includes(run.end) ? '✓ Kỷ lục mới' : '✓ Điểm cao nhất';
  const record = !result.best ? '' : `<div class="fact"><b class="${result.isNew ? 'game-record' : ''}">${result.isNew ? newBest : fmtNumber(result.best)}</b>${result.isNew ? before : '<span>Kỷ lục</span>'}</div>`;
  const examClass = ['passed', 'quit', 'failed'].includes(run.end) ? (run.drive.score >= run.drive.road.passMark ? 'ok' : 'bad') : '';
  const tone = cleared(run) || run.end === 'passed' ? 'ok' : ['failed', 'stopped'].includes(run.end) ? 'bad' : '';
  const gara = result.gara && !result.opened.length ? `<div class="game-next"><p>${ICON.lock}<span>Món tiếp ở Gara: <b>${esc(result.gara.name)}</b> · ${esc(ruleText(result.gara))}</span></p>${progressHtml(result.gara, result.stats)}</div>` : '';
  const opened = result.opened.length ? `<div class="game-unlocked"><ul class="game-notes">${result.opened.map((name) => `<li>${ICON.spark}<span>Mở khóa: <b>${esc(name)}</b></span></li>`).join('')}</ul><a href="#/m/${m.id}/garage">Gara${ICON.chev}</a></div>` : '';
  const back = setup.back.here ? `<button id="game-home">${ICON.back}${esc(setup.back.label)}</button>` : '';
  const primary = result.share || result.next ? '' : 'primary';
  const next = result.next ? `<a class="btn primary" href="${result.next.href}">${ICON.play}Bản đồ tiếp: ${esc(result.next.name)}</a>` : '';
  return `<section class="game game-over" aria-labelledby="game-h">
    <p class="back-row"><a href="#/m/${m.id}/play">${ICON.back}Về trò chơi</a></p>
    ${setup.cheers(run) && !reduceMotion() ? confettiHtml() : ''}
    <div class="game-result${tone ? ` ${tone}` : ''}"><h1 id="game-h" tabindex="-1">${headingOf(run)}</h1>
    <p class="game-reason">${esc(reasonOf(run))}</p></div>
    <p class="muted small">Lượt chơi, không phải bài thi thật: trò chơi chỉ chấm những lỗi mô phỏng được.</p>
    <div class="facts game-facts">
      <div class="fact"><b class="game-exam-end ${examClass}">${run.drive.score}/${run.drive.road.start}</b><span>Điểm thi</span></div>
      <div class="fact"><b>${fmtNumber(run.score)}</b><span>Điểm</span></div>
      ${record}
      <div class="fact"><b>${run.right}/${setup.practice ? run.order.length : run.answered}</b><span>câu đúng</span></div>
      <div class="fact"><b>${run.bestStreak}</b><span>Chuỗi dài nhất</span></div>
    </div>
    ${result.notes.length ? `<ul class="game-notes">${result.notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>` : ''}
    ${opened}${gara}
    <div class="row">${next}${result.share ? `<button class="primary" id="daily-share">${ICON.share}Chia sẻ ảnh</button>` : ''}<button class="${primary}" id="game-again">${ICON.refresh}${esc(setup.again)}</button>${result.challenge ? challengeButton(result.challenge.kind, result.challenge.query) : ''}${back}</div>
    ${run.drive.faults.length ? faultsHtml(run.drive) : ''}
    ${run.missed.length ? missedHtml(ctx, m, run) : ''}
  </section>`;
}

/** The page for the current screen; `setup` from `runnerSetup()` or another mode's. */
export function gamePage(ctx, m, setup) {
  if (state.key !== setup.key) {
    stopLoop();
    state = { ...fresh(), key: setup.key, focus: 'game-start' };
  }
  state.setup = setup;
  if (state.screen === 'play') return playHtml(ctx, m);
  if (state.screen === 'over') return overHtml(ctx, m);
  return startHtml(ctx, m);
}

function stopLoop() {
  cancelAnimationFrame(state.frame);
  clearTimeout(state.endTimer);
  state.frame = 0;
}

function hud() {
  const { run } = state;
  $('game-score').textContent = fmtNumber(run.score);
  const times = multiplier(run.streak);
  $('game-mult').textContent = times > 1 ? `×${times}` : '';
  $('game-exam').setAttribute('aria-label', examLabel(run.drive));
  $('game-exam-score').textContent = run.drive.score;
  $('game-exam').classList.toggle('low', run.drive.score < run.drive.road.passMark);
  if (state.setup.target) $('game-goal').innerHTML = goalHtml(run);
  else $('game-count').textContent = countHtml(run);
}

/** The dashboard, the blinkers, the brake and the context buttons, written only when they change. */
function dash() {
  const { drive } = state.run;
  const kmh = Math.ceil(drive.speed);
  const arrow = gearArrow(drive);
  const text = [kmh, gearText(drive), arrow, Math.round(drive.distance), drive.blinker, drive.hazard, drive.brake].join('|');
  if (text !== state.dash) {
    state.dash = text;
    $('game-kmh').textContent = kmh;
    const gear = $('game-gear');
    if (gear && gear.textContent !== gearText(drive)) {
      gear.textContent = gearText(drive);
      pop($('game-gear-cell'));
    }
    const hint = $('game-gear-hint');
    if (hint && hint.textContent !== arrow) {
      if (arrow) announce(gearOffWords(drive));
      hint.textContent = arrow;
      $('game-gear-cell').classList.toggle('off', Boolean(arrow));
    }
    $('game-metres').textContent = fmtNumber(Math.round(drive.distance));
    for (const side of ['left', 'right']) {
      const on = drive.hazard || drive.blinker === side;
      $(`game-blink-${side}`).classList.toggle('on', on);
      document.querySelector(`[data-act="blinker-${side}"]`).setAttribute('aria-pressed', String(drive.blinker === side));
    }
    $('game-brake').setAttribute('aria-pressed', String(drive.brake));
  }
  $('game-dash').classList.toggle('frozen', state.run.phase !== 'cruise');
  const ids = state.run.phase === 'cruise' ? contextOf(drive) : [];
  const key = `${ids.join()}|${drive.handbrake}|${drive.hazard}`;
  if (key !== state.context) {
    state.context = key;
    const box = $('game-context');
    const inside = box.contains(document.activeElement) ? document.activeElement.dataset.act : null;
    box.innerHTML = contextHtml(ids, drive);
    if (inside) (box.querySelector(`[data-act="${inside}"]`) ?? $('game-h')).focus();
  }
}

/** Play the CSS pop of `node` again (gear change). */
function pop(node) {
  if (reduceMotion()) return;
  node.classList.remove('pop');
  void node.offsetWidth;
  node.classList.add('pop');
}

/** The bubble of the command or situation that matters now, with its metres left and, the first time a kind comes, its tip. */
function bubble() {
  const { drive, phase } = state.run;
  const node = $('game-cmd');
  const lead = phase === 'cruise' ? leadOf(drive.active) : null;
  const ahead = phase === 'cruise' && !lead ? previewOf(drive) : null;
  const idle = phase === 'cruise' && !lead && !ahead && drive.parked;
  const key = lead ? bubbleKey(lead, drive) : ahead ? `ahead:${Math.round(ahead.at - drive.distance)}` : idle ? `idle:${drive.gear}` : '';
  if (key === state.shown) return;
  const who = lead ? `${lead.id}:${lead.from}` : ahead ? 'ahead' : '';
  if (who && who !== state.lead && !reduceMotion()) {
    node.classList.remove('new');
    void node.offsetWidth;
    node.classList.add('new');
  }
  state.lead = who;
  if (ahead && !state.shown.startsWith('ahead')) announce(`Sát hạch viên, sắp tới: ${drive.road.commands.find((c) => c.id === 'finish').name}.`);
  state.shown = key;
  node.hidden = !lead && !idle && !ahead;
  node.classList.toggle('idle', idle);
  node.classList.toggle('ahead', Boolean(ahead));
  if (lead) node.innerHTML = bubbleHtml(lead, drive, state.tips.get(`${lead.id}:${lead.from}`));
  else if (ahead) node.innerHTML = previewHtml(ahead, drive);
  else if (idle) {
    node.innerHTML = idleHtml(drive);
    announce(idleWords(drive));
  }
  node.classList.toggle('urgent', Boolean(lead && metresLeft(lead, drive.distance) <= URGENT_M && / m$/.test(node.querySelector('.game-cmd-m')?.textContent ?? '')));
}

/** The score glows green on a gain or red on a loss from the road for a moment. */
function pulseScore(kind, now) {
  $('game-score').parentElement.className = `game-score ${kind}`;
  state.scoreUntil = now + SCORE_MS;
}

function flash(text, kind, now, ms = FLASH_MS) {
  const node = $('game-flash');
  node.textContent = text;
  node.className = `game-flash ${kind}`;
  node.hidden = false;
  state.flashUntil = now + ms;
}

/** Bring the Vì sao line into view inside its scrolling box: just enough to show its end, never past its start. */
function scrollToFix(fix) {
  const [box, area] = [fix.getBoundingClientRect(), fix.parentElement.getBoundingClientRect()];
  fix.parentElement.scrollTop += Math.max(0, Math.min(box.top - area.top, box.bottom - area.bottom));
}

/** The board of the gate read now (`verdict` once crossed, with the picture already drawn so it never blinks); the focus moves onto it from the page, the board, or a control the covering board just hid (phones). */
function showBoard(verdict) {
  const board = $('game-board');
  const held = document.activeElement;
  const wasHere = !held || held === document.body || held.id === 'game-h' || board.contains(held);
  const drawn = verdict && board.querySelector('.game-sign');
  board.innerHTML = boardHtml(view.ctx, view.m, state.run, verdict);
  if (drawn) board.querySelector('.game-sign').replaceWith(drawn);
  board.hidden = false;
  const fix = board.querySelector('.game-fix');
  if (fix) scrollToFix(fix);
  if (wasHere || !held.getClientRects().length) $('game-qn').focus({ preventScroll: true });
  board.querySelector('img')?.decode().then(measureBoard, measureBoard);
  measureBoard();
}

function measureBoard() {
  if (!view?.size) return;
  const board = $('game-board');
  view.boardBottom = board && !board.hidden ? ((board.offsetTop + board.offsetHeight) * view.size.ratio) / view.size.scale : 0;
}

function hideBoard() {
  const board = $('game-board');
  const inside = board.contains(document.activeElement);
  board.hidden = true;
  board.replaceChildren();
  view.boardBottom = 0;
  if (inside) $('game-h').focus({ preventScroll: true });
}

/** A burst of sparks around the rider: 10, 20 or 30 with the Chuỗi đúng multiplier. */
function sparkle(times) {
  if (reduceMotion()) return;
  const count = SPARKS[times];
  state.sparks = Array.from({ length: count }, (_, i) => ({ x: 0, y: 0, dx: Math.cos((i * 2 * Math.PI) / count) * 30, dy: Math.sin((i * 2 * Math.PI) / count) * 30 - 10, life: 2 }));
}

/** The line of the judgement just given, with ` · Mức n` when it took the run up a level. */
function verdictOf(run) {
  const { last } = run;
  const up = run.level > levelOf(run.answered - 1) ? ` · Mức ${run.level}` : '';
  const miss = `${last.said ? '✕ Chưa đúng' : '✕ Hết giờ'}, đáp án là ${GATES[last.truth - 1][1]}`;
  return { said: last.said, truth: last.truth, right: last.right, text: `${last.right ? `✓ Chính xác +${last.points}` : miss}${up}` };
}

function answered(prev, run, now) {
  const { ctx, m } = view;
  const { last } = run;
  state.answeredAt = now;
  state.setup.answered(ctx, m, run);
  const { text } = verdictOf(run);
  const why = last.right ? '' : `. Vì sao: ${spoken(run.order[run.index].why)}`;
  const lost = !last.right && !run.end && run.drive.score < prev.drive.score ? `. Trừ ${prev.drive.score - run.drive.score} Điểm thi, còn ${run.drive.score}` : '';
  const levelUp = run.level > prev.level;
  const showLevel = levelUp && last.right && !run.end;
  const times = multiplier(run.streak);
  const combo = times > multiplier(prev.streak) ? `Chuỗi ${run.streak}! ×${times}` : '';
  const home = last.finish > 0;
  const locked = home ? `. Về đích! +${last.finish} điểm. Điểm thi chốt ${run.drive.score} trên ${run.drive.road.start}` : '';
  announce(`${text}${why}${lost}${combo ? `. ${combo}` : ''}${locked}`);
  music.effect(last.right ? 'right' : 'wrong');
  if (lost) music.effect('bump');
  if (combo) music.effect('combo');
  if (levelUp) music.setLevel(run.level);
  if (showLevel || home) music.effect('level');
  if (home) {
    state.finish = run.index;
    flash(`${combo ? `${combo} · ` : ''}Về đích! ✓ +${last.finish}`, 'level finish', now, FINISH_MS);
  } else if (combo || showLevel) flash(combo ? `${combo}${showLevel ? ` · Mức ${run.level}` : ''}` : `Mức ${run.level}`, showLevel ? 'level' : 'combo', now);
  buzz(last.right ? BUZZ.right : BUZZ.wrong);
  if (last.right) sparkle(home ? 3 : times);
  else if (!reduceMotion()) state.shakeUntil = now + SHAKE_MS;
  showBoard(verdictOf(run));
}

/** Đi ngay or Đi tiếp; the second half of a double press on Đi ngay never skips the verdict it just brought up. */
function goOn() {
  if (state.run.phase === 'result' && performance.now() - state.answeredAt < DOUBLE_MS) return;
  apply(go(state.run));
}

/** Save the run (the mode's record, then the right answers for Gara) and name the Gara items it opened. */
function finish(run) {
  const { ctx, m } = view;
  music.finale(cleared(run) ? 'finish' : 'over');
  dropGuard();
  const vehicle = vehicleFor(ctx, m).type;
  hush();
  const before = unlocked(gameStats(ctx.progress.game(m)), vehicle);
  const result = state.setup.record(ctx, m, run);
  const after = unlocked(gameStats(ctx.progress.game(m, { right: ctx.progress.game(m).right + run.right })), vehicle);
  const stats = gameStats(ctx.progress.game(m));
  state.result = { notes: [], share: false, ...result, opened: after.filter((id) => !before.includes(id)).map((id) => itemOf(id).name), gara: nextLocked(stats, vehicle), stats };
  announce(`${headingOf(run)}. ${reasonOf(run)} ${fmtNumber(run.score)} điểm.`);
  state.endTimer = setTimeout(showOver, run.end === 'quit' ? 0 : END_DELAY);
}

function showOver() {
  stopLoop();
  state.screen = 'over';
  state.focus = 'game-h';
  view.render();
}

/** A text read out mid-sentence: without its own last full stop. */
const spoken = (text) => text.replace(/\.\s*$/, '');

/** The x of the middle of `lane` of the road as drawn now. */
const laneMiddle = (lane, lanes) => (view.size.w - lanes * LANE) / 2 + (lane + 0.5) * LANE;

/** Commands and situations that start: the bubble, the words read out, the voice (or a chime), the first-time tip. */
function started(prev, run) {
  const known = new Set(prev.drive.active.map((e) => `${e.id}:${e.from}`));
  for (const event of run.drive.active.filter((e) => !known.has(`${e.id}:${e.from}`))) {
    const times = tipped.get(event.id) ?? 0;
    const tip = times < TIP_TIMES ? tipOf(event, run.drive.gearbox, event.spec) : '';
    tipped.set(event.id, times + 1);
    if (tip) state.tips.set(`${event.id}:${event.from}`, tip);
    announce(startWords(event, tip));
    const muted = view.ctx.progress.game(view.m).muted;
    if (muted || !speak(`${event.name}${event.dir ? `, sang ${event.dir < 0 ? 'trái' : 'phải'}` : ''}`, music.wake)) music.effect('warn');
  }
}

/** Commands and situations that ended and faults taken off: the words, a flash, the sound, the shake. */
function judged(prev, run, now) {
  const faults = run.drive.faults.slice(prev.drive.faults.length).filter((f) => f.text !== THEORY_TEXT);
  const clean = run.cleared !== prev.cleared ? run.cleared.filter((e) => e.clean) : [];
  if (faults.length) {
    announce(faults.map(faultWords).join('. '));
    flash(faults.map(faultFlash).join(' · '), 'fault', now);
    music.effect('bump');
    pulseExam(now);
    state.alarmUntil = now + ALARM_MS;
    buzz(BUZZ.fault);
    if (!reduceMotion()) state.shakeUntil = now + SHAKE_MS;
  } else if (clean.length) {
    sparkle(1);
    buzz(BUZZ.clean);
    announce(clean.map((e) => `✓ ${e.name} +${EVENT_POINTS}`).join('. '));
    flash(`✓ ${clean.at(-1).name} +${EVENT_POINTS}`, 'clean', now);
    music.effect('pickup');
    pulseScore('gain', now);
  }
}

function pulseExam(now) {
  $('game-exam').classList.add('loss');
  state.examUntil = now + SCORE_MS;
}

/** Take the next run state and react to what changed: a question shown, an answer, the end. */
function apply(next) {
  const prev = state.run;
  if (next === prev) return;
  const now = performance.now();
  state.run = next;
  if (next.answered > prev.answered) answered(prev, next, now);
  if (next.phase === 'read' && prev.phase === 'cruise') {
    state.readElapsed = 0;
    showBoard(null);
    const sign = next.order[next.index];
    announce(`Câu ${next.index + 1}. ${sign.look}. ${sign.statements[next.shown[next.index] - 1].text} Đúng hay sai?`);
  }
  if (next.phase === 'cruise' && prev.phase === 'result') {
    state.gateY = null;
    hideBoard();
  }
  if (next.drive !== prev.drive) {
    state.past = pastAfter(state.past, prev.drive, next.drive, next.drive.distance);
    started(prev, next);
    judged(prev, next, now);
    told(prev.drive, next.drive);
  }
  if (next.phase === 'read' && (next.lane !== prev.lane || next.picked !== prev.picked)) markOptions(next);
  if (next.phase === 'read' && next.picked !== null && next.picked !== prev.picked) announce(`Đã chọn ${GATES[next.picked - 1][1]}. Chọn lại để đi.`);
  else if (next.phase === 'read' && next.lane !== prev.lane && prev.phase === 'read') announce(`Cổng ${GATES[next.lane][1]}`);
  hud();
  if (state.screen === 'play') dash();
  if (next.end && !prev.end) finish(next);
}

/** What the learner did that the dashboard does not say aloud: gear, blinkers, belt, handbrake, hazard lights, the triangle. */
function told(before, after) {
  const said = [];
  if (after.gear !== before.gear) said.push(after.gearbox === 'manual' ? `Số ${gearText(after)}` : after.gearbox === 'automatic' ? `Số ${gearText(after)}, ${after.gear ? `mức ${after.gear}` : 'đỗ'}` : `Mức ${after.gear}`);
  if (after.blinker !== before.blinker) said.push(after.blinker ? `Xi nhan ${after.blinker === 'left' ? 'trái' : 'phải'}` : 'Tắt xi nhan');
  if (after.belt !== before.belt) said.push(after.belt ? 'Đã thắt dây an toàn' : 'Đã tháo dây an toàn');
  if (after.handbrake !== before.handbrake) said.push(after.handbrake ? 'Kéo phanh tay' : 'Nhả phanh tay');
  if (after.hazard !== before.hazard) said.push(after.hazard ? 'Bật đèn khẩn cấp' : 'Tắt đèn khẩn cấp');
  if (after.lane !== before.lane) said.push(`Làn ${after.lane + 1}`);
  const placed = after.active.find((e) => e.id === 'hazard' && e.triangle && !before.active.find((b) => b.from === e.from)?.triangle);
  if (placed) {
    said.push('Đã đặt biển cảnh báo sau xe');
    state.triangles.push(after.distance - 20);
  }
  if (said.length) announce(said.join('. '));
}

/** The gate across the road while a question is read: it comes from under the board to the car as the reading time runs out (stays just ahead when untimed). */
function gateY(run, carY, dt) {
  if (run.phase === 'read') {
    const top = Math.min(carY - 40, view.boardBottom + 12);
    const p = run.untimed ? Math.min(1, state.readElapsed / 2.5) * 0.8 : 1 - run.clock / run.read;
    return top + (carY - 24 - top) * p;
  }
  if (run.phase === 'result' || run.phase === 'over') return state.gateY === null ? null : state.gateY + 60 * dt;
  return null;
}

function frame(now) {
  state.frame = requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - state.last) / 1000);
  state.last = now;
  const { run } = state;
  if (!run || !view?.size) return;
  const { h } = view.size;
  const carY = Math.round(h * CAR_Y);
  const reduced = reduceMotion();
  const { drive: before } = run;
  const scenery = sceneryOf(before, state.past, state.lanes);
  if (!state.paused && !reduced && run.phase === 'cruise') stepTraffic(state.traffic, before, scenery, dt);
  if (!state.paused) {
    if (run.phase === 'read') state.readElapsed += dt;
    state.gateY = gateY(run, carY, dt);
    if (!run.end) apply(tick(run, dt));
    for (const spark of state.sparks) {
      spark.x += spark.dx * dt;
      spark.y += spark.dy * dt;
      spark.life -= dt * 3;
    }
  }
  if (state.screen !== 'play') return;
  dash();
  bubble();
  const { drive } = state.run;
  const laneX = laneMiddle(drive.lane, 3);
  state.bikeX = state.bikeX === null ? laneX : state.bikeX + (laneX - state.bikeX) * Math.min(1, reduced ? 1 : dt * 8);
  const read = $('game-read');
  if (read && state.run.phase === 'read') read.style.transform = `scaleX(${Math.max(0, state.run.clock / state.run.read)})`;
  if (state.flashUntil && now > state.flashUntil) {
    state.flashUntil = 0;
    $('game-flash').hidden = true;
  }
  if (state.scoreUntil && now > state.scoreUntil) {
    state.scoreUntil = 0;
    $('game-score').parentElement.className = 'game-score';
  }
  if (state.examUntil && now > state.examUntil) {
    state.examUntil = 0;
    $('game-exam').classList.remove('loss');
  }
  const question = ['read', 'result', 'over'].includes(state.run.phase) && state.run.index < state.run.order.length ? state.run.order[state.run.index] : null;
  const gate = state.gateY === null || !question ? null : { y: state.gateY, lanes: 2, right: state.run.last && state.run.phase !== 'read' ? state.run.last.truth : 0, chosen: state.run.phase !== 'read' ? state.run.last?.said : 0, finish: state.finish === state.run.index };
  const shown = sceneryOf(drive, state.past, state.lanes);
  state.triangles = state.triangles.filter((metre) => metre > drive.distance - 60);
  const road = (g, { left, right, lanes }, t) => {
    const scene = { w: view.size.w, h, left, right, lanes, carY: Math.round(carY - SIZE.top.h / 3 + bodyOf(view.look.bike).top), distance: drive.distance, still: reduced, events: shown, triangles: state.triangles };
    if (reduced) return drawDrive(g, scene, t);
    drawStreaks(g, scene, drive.speed);
    drawDrive(g, scene, t);
    drawPassing(g, scene, state.traffic.cars);
  };
  const lights = (g, x, y, t) => {
    const body = bodyOf(view.look.bike);
    const top = Math.round(y - SIZE.top.h / 3);
    drawCarLights(g, { x, top: top + body.top, bottom: top + body.bottom, half: body.half }, drive, t, reduced);
  };
  const alarm = Math.max(0, (state.alarmUntil - now) / ALARM_MS);
  draw({ scroll: drive.distance * PX_PER_M, roadWidth: 3 * LANE, lanes: 3, bikeX: state.bikeX, bikeY: carY, gate, sparks: state.sparks, bonus: reached(state.run), drive: road, lights, alarm }, now / 1000);
  const shake = !reduced && now < state.shakeUntil ? Math.round(Math.sin(now / 20) * SHAKE_PX) : 0;
  present(view.canvas, view.buffer, view.size.scale, shake);
}

function draw(scene, t) {
  drawScene(view.buffer.getContext('2d'), view.size.w, view.size.h, { ...scene, palette: view.palette, theme: view.theme, rider: view.rider }, t);
}

/** The scenery of map `id`: its road with LANE-wide lanes (drawRoad keeps 2 px of shoulder each side) and its roadsides, without the map's own crossroads (the drive draws its own). */
function mapTheme(id, dark) {
  return (g, scroll, w, h, t, { left, right, lanes }) => {
    const road = { left: left - 2, right: right + 2, lanes };
    drawRoad(g, id, scroll, w, h, t, { road, dark, plain: true });
    drawRoadside(g, id, scroll, w, h, t, { road, dark, plain: true });
  };
}

/** The look of the run: the Gara choice for the module's vehicle type. */
const lookOf = (ctx, m) => {
  const game = ctx.progress.game(m);
  return selection(game.unlocks, gameStats(game), vehicleFor(ctx, m).type);
};

/** The rider or vehicle in `look`, seen from above with its trail behind, painted once: its middle on (`x`, `y`). */
function riderOf(look) {
  const grid = riderGrid('top', look);
  const sprite = document.createElement('canvas');
  sprite.width = grid.w;
  sprite.height = grid.h;
  drawGrid(sprite.getContext('2d'), grid);
  return (g, x, y) => g.drawImage(sprite, Math.round(x - SIZE.top.w / 2), Math.round(y - SIZE.top.h / 3));
}

/** The start screen's road: still, or with motion on, the car cruising and weaving between lanes with xe cùng chiều passing (attract mode). */
function drawPreview(t = state.preview?.t ?? 0) {
  const { w, h } = view.size;
  const car = state.preview;
  const carY = Math.round(h * PREVIEW_CAR);
  const bikeX = w / 2 + LANE * (car ? Math.sin(t * 0.6) : 1);
  const lane = Math.round((bikeX - (w - 3 * LANE) / 2) / LANE - 0.5);
  const road = car && ((g, { left, right, lanes }) => {
    const scene = { w, h, left, right, lanes, carY, distance: car.distance };
    drawStreaks(g, scene, PREVIEW_KMH);
    drawPassing(g, scene, car.traffic.cars);
  });
  if (car) car.lane = Math.max(0, Math.min(2, lane));
  draw({ scroll: car ? car.distance * PX_PER_M : 0, roadWidth: 3 * LANE, lanes: 3, bikeX, bikeY: carY, gate: null, sparks: [], bonus: false, drive: road }, t);
  present(view.canvas, view.buffer, view.size.scale, 0);
}

/** One frame of the attract mode; it stops on its last frame after `PREVIEW_MS` (nothing moves on its own for longer). */
function previewFrame(now) {
  if (state.screen !== 'start' || !view?.size || !state.preview) return;
  const car = state.preview;
  car.started ??= now;
  state.frame = now - car.started < PREVIEW_MS ? requestAnimationFrame(previewFrame) : 0;
  const dt = Math.min(0.1, (now - state.last) / 1000);
  state.last = now;
  car.distance += (PREVIEW_KMH / 3.6) * dt;
  stepTraffic(car.traffic, car, [], dt);
  car.t = now / 1000;
  drawPreview(car.t);
}

/** Start the attract mode of the start screen, once a visit of the screen (not with reduced motion). */
function startPreview() {
  if (reduceMotion() || !view.canvas || state.frame || state.preview) return;
  state.preview = { distance: 0, lane: 2, speed: PREVIEW_KMH, traffic: newTraffic(mulberry32(7)) };
  state.last = performance.now();
  state.frame = requestAnimationFrame(previewFrame);
}

/** Where the open board covers the whole field (phones, low windows); the field grows under it while the car stands still, and the canvas keeps its size. */
const COVERED = '(max-width: 520px), (max-height: 700px)';

function fit() {
  const board = $('game-board');
  if (board && !board.hidden && matchMedia(COVERED).matches) return;
  view.size = fitCanvas(view.canvas, view.buffer, state.screen === 'start' ? PREVIEW_TARGET : undefined);
  measureBoard();
  if (state.screen === 'start') drawPreview();
}

const unwall = () => walled.splice(0).forEach((node) => { node.inert = false; });

/** While paused only the Đang tạm dừng box is live: everything around it, but the announcer, is inert. */
function wall() {
  unwall();
  for (let node = $('game-paused'); node !== document.body; node = node.parentElement) {
    walled.push(...[...node.parentElement.children].filter((sibling) => sibling !== node && !sibling.inert && !sibling.hasAttribute('aria-live')));
  }
  walled.forEach((node) => { node.inert = true; });
}

/** The app swapped the header while the run is paused: wall the new one off too. */
export function rewallGame() {
  if (state.paused && $('game-paused')) wall();
}

function pause() {
  if (state.screen !== 'play' || state.paused || state.run.end) return;
  state.paused = true;
  music.pause();
  $('game-paused').hidden = false;
  hush();
  if (state.run.drive.brake) apply(act(state.run, { type: 'brake', on: false }));
  wall();
  $('game-resume').focus();
  announce('Đang tạm dừng');
}

function resume() {
  state.paused = false;
  $('game-leave-note').hidden = true;
  state.last = performance.now();
  music.resume();
  $('game-paused').hidden = true;
  unwall();
  ($('game-board').hidden ? $('game-h') : $('game-qn')).focus();
  announce('Chạy tiếp');
}

function setMuted(muted) {
  const { ctx, m } = view;
  ctx.progress.game(m, { muted });
  music.mute(muted);
  if (muted) hush();
  const button = $('game-sound');
  if (button) {
    button.setAttribute('aria-pressed', String(!muted));
    button.innerHTML = soundLabel(!muted);
  }
  announce(muted ? 'Đã tắt tiếng' : 'Đã bật tiếng');
}

function begin() {
  const { ctx, m } = view;
  stopLoop();
  runs += 1;
  Object.assign(state, { ...fresh(), key: state.key, setup: state.setup, screen: 'play', run: newRun(ctx, m), focus: 'game-h', traffic: newTraffic(mulberry32(runs)) });
  state.pictures = loadPictures(ctx, state.run);
  state.setup.started(ctx, m);
  if (!history.state?.gameGuard) history.pushState(GUARD, '');
  state.guarded = location.href;
  music.start(ctx.progress.game(m).muted);
  view.render();
  const { drive } = state.run;
  announce(`Bắt đầu chạy. ${examLabel(drive)}.`);
  if (drive.active.length) started({ ...state.run, drive: { ...drive, active: [] } }, state.run);
}

/** The actions of the control bar and the context buttons, by `data-act`. */
const ACTS = {
  'blinker-left': { type: 'blinker', side: 'left' }, 'blinker-right': { type: 'blinker', side: 'right' }, 'gear-up': { type: 'gear', delta: 1 }, 'gear-down': { type: 'gear', delta: -1 },
  belt: { type: 'belt' }, handbrake: { type: 'handbrake' }, hazard: { type: 'hazard' }, triangle: { type: 'triangle' }, horn: { type: 'horn' }, flash: { type: 'flash' },
  'lane-left': { type: 'lane', delta: -1 }, 'lane-right': { type: 'lane', delta: 1 },
};

/** Do `action` in the car, when the run is on. */
function doing(action) {
  if (state.paused || !state.run || state.run.end || (state.run.phase !== 'cruise' && action.type !== 'brake')) return;
  const before = state.run.drive;
  apply(act(state.run, action));
  const { drive } = state.run;
  if (action.type === 'gear' && action.delta > 0 && before.parked && drive.parked) announce(`Số ${drive.gear} cao quá để xuất phát: về số 1 rồi Số +.`);
  if (action.type === 'horn' || action.type === 'flash') music.effect(action.type === 'horn' ? 'warn' : 'dodge');
}

function onClick(event) {
  const t = event.target.closest('button');
  if (!t || !view) return;
  const { run } = state;
  if (['game-start', 'game-again', 'daily-start', 'daily-replay'].includes(t.id)) begin();
  else if (t.id === 'game-home') { Object.assign(state, { screen: 'start', focus: 'game-h' }); view.render(); }
  else if (t.id === 'game-pause') pause();
  else if (t.id === 'game-resume') resume();
  else if (t.id === 'game-stop') { resume(); apply(stopRun(state.run)); }
  else if (t.id === 'game-sound') setMuted(!view.ctx.progress.game(view.m).muted);
  else if (['game-go', 'game-on'].includes(t.id) && !state.paused) goOn();
  else if (t.id === 'game-to-maps') $('game-maps-title').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
  else if (t.dataset.option && !state.paused) apply(choose(run, Number(t.dataset.option)));
  else if (t.dataset.act === 'brake') { if (!event.detail) doing({ type: 'brake', on: !run.drive.brake }); }
  else if (ACTS[t.dataset.act]) doing(ACTS[t.dataset.act]);
}

function onChange(event) {
  const { ctx, m } = view;
  if (event.target.id === 'game-sound-pick') ctx.progress.game(m, { muted: !event.target.checked });
  else if (event.target.id === 'game-untimed') ctx.progress.game(m, { untimed: event.target.checked });
}

const STEER = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
const KEYS = { arrowup: 'gear-up', arrowdown: 'gear-down', q: 'blinker-left', e: 'blinker-right', h: 'horn', f: 'flash', b: 'belt', k: 'handbrake', z: 'hazard', t: 'triangle' };

function onKey(event) {
  music.wake();
  if (state.screen !== 'play' || !state.run || state.run.end || event.metaKey || event.ctrlKey || event.altKey || $('dlg')?.open) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === 'Escape' || key === 'p') {
    event.preventDefault();
    if (state.paused) resume();
    else pause();
    return;
  }
  if (key === 'm') { setMuted(!view.ctx.progress.game(view.m).muted); return; }
  if (state.paused && key === 'Tab') { event.preventDefault(); (document.activeElement.id === 'game-resume' ? $('game-stop') : $('game-resume')).focus(); return; }
  if (state.paused) return;
  const gate = state.run.phase !== 'cruise';
  if (STEER[key]) { event.preventDefault(); if (gate) apply(steer(state.run, STEER[key])); else doing({ type: 'lane', delta: STEER[key] }); return; }
  if (/^[12]$/.test(key)) { event.preventDefault(); apply(choose(state.run, Number(key))); return; }
  if (key === ' ' && !event.target.closest?.('button, a, input')) {
    event.preventDefault();
    if (event.repeat) return;
    if (gate) goOn();
    else doing({ type: 'brake', on: true });
    return;
  }
  const named = KEYS[key.toLowerCase()];
  if (named && !event.repeat) { event.preventDefault(); doing(ACTS[named]); }
}

function onKeyUp(event) {
  if (event.key === ' ' && state.run?.drive.brake) doing({ type: 'brake', on: false });
}

const onHidden = () => { if (document.hidden) pause(); };

let swipeFrom = null;
const onPointerDown = (event) => { swipeFrom = event.target.closest('.game-board, .game-paused, button') ? null : event.clientX; };
/** A swipe across the road changes lane (at a gate: moves between Đúng and Sai); on a touch screen a tap on the road is Đi ngay once the gate the car is at is picked for this question. */
function onPointerUp(event) {
  if (swipeFrom === null || state.paused) return;
  const dx = event.clientX - swipeFrom;
  swipeFrom = null;
  const gate = state.run.phase !== 'cruise';
  if (Math.abs(dx) >= SWIPE) {
    if (gate) apply(steer(state.run, Math.sign(dx)));
    else doing({ type: 'lane', delta: Math.sign(dx) });
  } else if (event.pointerType === 'touch' && state.run.picked === state.run.lane + 1) apply(go(state.run));
}

/** Phanh: held down with a finger or the mouse; Enter or Space on the focused button toggles it (see onClick). */
function onBrake(event) {
  const button = event.target.closest?.('[data-act="brake"]');
  if (!button || !state.run) return;
  if (event.type === 'pointerdown') {
    button.setPointerCapture?.(event.pointerId);
    doing({ type: 'brake', on: true });
  } else if (state.run.drive.brake) doing({ type: 'brake', on: false });
}

/** A mouse press on a control keeps the focus where it was, so Space stays the brake and not a click on the last button pressed. */
function keepKeys(event) {
  if (event.target.closest('.game-controls button, .game-ctx')) event.preventDefault();
}

const resizer = new ResizeObserver(() => { if (view) fit(); });

/** Bind the screen just rendered: called by the app after every render of the game page; `render` re-renders the page. */
export function mountGame(ctx, m, render) {
  const root = document.querySelector('.game');
  if (!root) return;
  const first = !view;
  const look = lookOf(ctx, m);
  view = { ctx, m, render, canvas: $('game-canvas'), buffer: view?.buffer ?? document.createElement('canvas'), look, rider: riderOf(look), boardBottom: 0, size: null };
  retheme();
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('mousedown', keepKeys);
  root.addEventListener('pointerdown', music.wake);
  if (first) {
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onHidden);
    addEventListener('blur', pause);
    addEventListener('popstate', onBack);
  }
  resizer.disconnect();
  if (view.canvas) {
    resizer.observe(view.canvas);
    fit();
  }
  if (state.screen === 'start' && view.canvas) startPreview();
  if (state.screen === 'play') {
    const field = $('game-field');
    field.addEventListener('pointerdown', onPointerDown);
    field.addEventListener('pointerup', onPointerUp);
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'lostpointercapture']) $('game-brake').addEventListener(type, onBrake);
    if (state.run.phase === 'read' || state.run.phase === 'result') showBoard(state.run.phase === 'result' ? verdictOf(state.run) : null);
    if (state.paused) { state.paused = false; pause(); }
    if (!state.frame) {
      state.last = performance.now();
      state.frame = requestAnimationFrame(frame);
    }
  }
  const focus = state.focus;
  state.focus = null;
  if (focus) queueMicrotask(() => $(focus)?.focus());
}

/** Leaving the page: the run is dropped (answers already saved), the loop, sound and listeners stop. */
export function unmountGame() {
  if (!view) return;
  stopLoop();
  music.stop();
  resizer.disconnect();
  document.removeEventListener('keydown', onKey);
  document.removeEventListener('keyup', onKeyUp);
  document.removeEventListener('visibilitychange', onHidden);
  hush();
  removeEventListener('blur', pause);
  removeEventListener('popstate', onBack);
  unwall();
  view = null;
  state = fresh();
}

/** The page theme changed: the canvas takes the new gate colours and the map's day or night look. */
export function retheme() {
  const root = document.querySelector('.game');
  if (!view || !root) return;
  view.palette = readPalette(root);
  const dark = document.documentElement.dataset.theme === 'dark';
  view.theme = mapTheme(state.setup.map, dark);
  if (state.screen === 'start' && view.size) drawPreview();
}
