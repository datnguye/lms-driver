import { EDGE, gearAdvice, isSituation, MOVE_OFF_GEAR, SETTLE_SECONDS, windowOf } from './business/road-test.js';
import { ICON, esc } from '../../core/presentation/format.js';

/**
 * The drive of Chạy Bằng Lái on the page: the dashboard (speed, gear, blinkers, distance), the control bar and the context buttons, the bubble of the sát hạch viên's command or the situation ahead
 * with its first-time tip, the words read out, the voice, and the scenery list the canvas draws. Pure text and HTML builders but `speak`.
 */

const VIEW_AHEAD = 170;
const VIEW_BEHIND = 90;

const SHV = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M9 13l3 3 3-3"/></svg>';
/** The game's own line icons for the controls (dashboard symbols, original): blinkers, gears, brake, handbrake, belt, hazard lights, warning triangle, horn, high beam. */
const GLYPH = {
  blinkLeft: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5 6 12l10 7z"/></svg>',
  blinkRight: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l10 7-10 7z"/></svg>',
  gearDown: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6l5 5 5-5M7 13l5 5 5-5"/></svg>',
  gearUp: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18l5-5 5 5M7 11l5-5 5 5"/></svg>',
  brake: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M5 6a9 9 0 0 0 0 12M19 6a9 9 0 0 1 0 12M12 9v3.5M12 15v.5"/></svg>',
  handbrake: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M5 6a9 9 0 0 0 0 12M19 6a9 9 0 0 1 0 12M10.5 15.5v-7h2a2 2 0 0 1 0 4h-2"/></svg>',
  belt: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><path d="M7 21v-6a5 5 0 0 1 10 0v6M9 10.5l7 9"/></svg>',
  hazard: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10l-4 7h8z"/></svg>',
  triangle: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 16h16z"/><path d="M12 16v5M8 21h8"/></svg>',
  horn: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h4l10-5v14L7 14H3z"/><path d="M7 14l1 5h3l-1-4"/><path d="M20 9v6"/></svg>',
  flash: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 6a6 6 0 0 0 0 12z"/><path d="M14 8h7M14 12h7M14 16h7"/></svg>',
};
const WARN = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v4M12 17v.5"/></svg>';

/** The gear as the dashboard shows it: N or 1–5 (số sàn), P or D (số tự động), nothing on a xe máy. */
export function gearText({ gearbox, gear }) {
  if (gearbox === 'manual') return gear ? String(gear) : 'N';
  if (gearbox === 'automatic') return gear ? 'D' : 'P';
  return '';
}

/** Seconds a gear must not fit the speed before the dashboard says so: a gear change the car is still catching up with is not shown. */
const GEAR_WARN_SECONDS = 1.5;

/** The arrow beside the gear when a manual gear has not fit the speed for `GEAR_WARN_SECONDS` (`gearAdvice`, game rule): ↑ to change up, ↓ to change down, else empty. */
export const gearArrow = (drive) => (drive.gearSpeed >= GEAR_WARN_SECONDS ? { up: '↑', down: '↓' }[gearAdvice(drive)] : '') ?? '';

/** What the live region reads when the gear stops fitting the speed. */
export const gearOffWords = (drive) => `Số ${drive.gear} không hợp ${Math.ceil(drive.speed)} km/h: ${gearAdvice(drive) === 'up' ? 'lên' : 'xuống'} số.`;

/** The names of the two gear buttons: Số − and Số + (on a xe máy: Chậm, Nhanh). */
export const gearWords = (gearbox) => (gearbox === 'none' ? ['Chậm', 'Nhanh'] : ['Số −', 'Số +']);

const side = (dir) => (dir < 0 ? 'trái' : 'phải');

/** The short first-time line of how to do a command or situation with the controls on screen. */
export function tipOf(event, gearbox, spec) {
  const [down, up] = gearWords(gearbox);
  const manual = gearbox === 'manual';
  const tips = {
    start: () => `Bấm Thắt dây, xi nhan ◁, Phanh tay (nhả) rồi ${up}${manual ? ` tới số ${spec.gear}` : ''}; vào làn rồi tắt xi nhan.`,
    gearUp: () => `Bấm ${up}${manual ? ` trong ${spec.window} m` : ''}: xe nhanh thêm.`,
    gearDown: () => `Bấm ${down}${manual ? ` trong ${spec.window} m` : ''}: xe chậm lại.`,
    overtake: () => 'Bấm Còi hoặc Pha, xi nhan ◁ rồi sang làn trái.',
    laneChange: () => `Bật xi nhan ${event.dir < 0 ? '◁' : '▷'} rồi sang một làn bên ${side(event.dir)}.`,
    turnLeft: () => 'Phanh nhẹ, xi nhan ◁, vào làn trái trước ngã tư.',
    turnRight: () => 'Phanh nhẹ, xi nhan ▷, vào làn phải trước ngã tư.',
    hazard: () => `Xi nhan ▷, dừng ở làn phải, ${down} về ${manual ? 'N' : 'P'}, Phanh tay, Đèn khẩn cấp, Đặt biển.`,
    finish: () => `Xi nhan ▷, ${manual ? 'giảm số, ' : ''}dừng ở làn phải, ${down} về ${manual ? 'N' : 'P'}, Phanh tay.`,
    light: () => 'Đèn đỏ: Phanh, dừng trước vạch, chờ đèn xanh.',
    pedestrian: () => 'Phanh, dừng trước vạch, chờ người đi bộ qua hết.',
    minorRoad: () => 'Phanh, dừng trước vạch, nhường xe trên đường chính.',
    oncoming: () => 'Phanh nhẹ, đi ở làn phải.',
  };
  return tips[event.id]();
}

/** The metres left to the end of an event's window (commands) or its line (situations), never below 0. */
export const metresLeft = (event, distance) => Math.max(0, Math.round(event.to - distance));

/** The seconds left to drive off before the start's `late` fault, while the car has not left the line; null when the road has no such fault or the car has left. */
function startSeconds(event, drive) {
  const late = event.id === 'start' && !event.departed && drive.road.faults.find((f) => f.in === 'start' && f.check === 'late');
  return late ? Math.max(0, Math.ceil(late.seconds - (drive.time - event.issued))) : null;
}

/** The count of the bubble: seconds to finish a stop or to drive off, else the metres left to the end of the window or the line. */
function countOf(event, drive) {
  const settle = event.stop && drive.parked ? Math.max(0, Math.ceil(SETTLE_SECONDS - (drive.time - event.stop.at))) : null;
  if (settle !== null) return `làm xong trong <b>${settle}</b> giây`;
  const seconds = startSeconds(event, drive);
  if (seconds !== null) return `còn <b>${seconds}</b> giây`;
  const left = metresLeft(event, drive.distance);
  return left ? `${event.id === 'oncoming' ? 'gặp xe sau' : isSituation(event.id) ? 'vạch sau' : 'còn'} <b>${left}</b> m` : '';
}

/** What the bubble keys its redraw on: the event, its count, the blinker. */
export const bubbleKey = (event, drive) => `${event.id}:${event.from}:${countOf(event, drive)}:${drive.blinker}`;

/** The bubble of the event that matters now (a command before a situation): icon, the verbatim name, the count, the blinker that is on, the tip the first times. */
export function bubbleHtml(event, drive, tip) {
  const situation = isSituation(event.id);
  const count = countOf(event, drive);
  const blinker = drive.blinker ? `<span class="game-cmd-blink">Xi nhan ${drive.blinker === 'left' ? '◁' : '▷'} đang bật</span>` : '';
  return `<span class="game-cmd-ico" aria-hidden="true">${situation ? WARN : SHV}</span>
    <p class="game-cmd-text"><span class="game-cmd-who">${situation ? 'Tình huống' : 'Sát hạch viên'}</span> <b>${esc(event.name)}</b>${event.dir ? `<span class="game-cmd-dir">${event.dir < 0 ? '◁ sang trái' : 'sang phải ▷'}</span>` : ''}${count ? `<span class="game-cmd-m">${count}</span>` : ''}${blinker}${tip ? `<span class="game-cmd-tip">${esc(tip)}</span>` : ''}</p>`;
}

/** The finish command is announced this many metres ahead (game rule): its 5 m to signal are shorter than a reaction. */
export const FINISH_PREVIEW = 50;

/** The plan's finish when it is within `FINISH_PREVIEW` metres and nothing else is on, else null. */
export function previewOf(drive) {
  const next = drive.plan[drive.next];
  return next?.id === 'finish' && !drive.active.length && next.at - drive.distance <= FINISH_PREVIEW ? next : null;
}

/** The bubble that announces the finish command ahead: its name, the metres to it, what to get ready. */
export function previewHtml(entry, drive) {
  const name = drive.road.commands.find((c) => c.id === 'finish').name;
  return `<span class="game-cmd-ico" aria-hidden="true">${SHV}</span>
    <p class="game-cmd-text"><span class="game-cmd-who">Sát hạch viên · sắp tới</span> <b>${esc(name)}</b><span class="game-cmd-m">sau <b>${metresLeft({ to: entry.at }, drive.distance)}</b> m</span><span class="game-cmd-tip">Chuẩn bị bật xi nhan ▷ ngay khi có lệnh.</span></p>`;
}

/** How to drive off a standing car: a gear up, or on a manual standing in gear 2 or above, back to gear 1 first (it does not move off in a high gear). */
function idleTip({ gearbox, gear }) {
  const [down, up] = gearWords(gearbox);
  return gearbox === 'manual' && gear >= MOVE_OFF_GEAR ? `Bấm ${down} về số 1 rồi ${up} để chạy.` : `Bấm ${up} (↑) để chạy.`;
}

/** The bubble while the car stands with nothing to do: how to drive off. */
export const idleWords = (drive) => `Xe đang đứng. ${idleTip(drive)}`;
export const idleHtml = (drive) => `<p class="game-cmd-text"><b>Xe đang đứng</b><span class="game-cmd-tip">${idleTip(drive)}</span></p>`;

/** The event the bubble shows: the newest command, else the newest situation, else none. */
export const leadOf = (active) => [...active].reverse().find((e) => !isSituation(e.id)) ?? active.at(-1) ?? null;

/** What the live region reads when an event starts. */
export const startWords = (event, tip) => `${isSituation(event.id) ? 'Tình huống' : 'Sát hạch viên'}: ${event.name}${event.dir ? `, sang ${side(event.dir)}` : ''}.${tip ? ` ${tip}` : ''}`;

/** A fault as read out: its cause, then its verbatim text and the points or Đình chỉ. */
export const faultWords = (fault) => (fault.points === 'stop' ? `Đình chỉ: ${fault.cause}. ${fault.text}` : `Lỗi: ${fault.cause}. ${fault.text}, trừ ${fault.points} điểm`);

/** A fault in the flash: `−10 Vượt đèn đỏ` or `Đình chỉ: cause`. */
export const faultFlash = (fault) => (fault.points === 'stop' ? `Đình chỉ: ${fault.cause}` : `−${fault.points} ${fault.cause}`);

/**
 * The context buttons the drive needs now, by id: Thắt dây and Phanh tay before the start, Phanh tay at a stop, Đèn khẩn cấp and Đặt biển cảnh báo at a hazard stop,
 * Còi and Pha at an overtake, the two lane buttons when a command or situation asks for a lane.
 */
export function contextOf(drive) {
  const ids = new Set(drive.active.map((e) => e.id));
  const geared = drive.gearbox !== 'none';
  const stopping = ids.has('hazard') || ids.has('finish');
  const lanes = ['overtake', 'laneChange', 'turnLeft', 'turnRight', 'hazard', 'finish', 'oncoming'].some((id) => ids.has(id));
  return [
    geared && ids.has('start') && !drive.belt && 'belt',
    geared && (ids.has('start') ? drive.handbrake : stopping && drive.parked) && 'handbrake',
    (drive.hazard || ids.has('hazard')) && 'hazard',
    ids.has('hazard') && drive.parked && !drive.active.find((e) => e.id === 'hazard').triangle && 'triangle',
    ids.has('overtake') && 'horn',
    ids.has('overtake') && 'flash',
    lanes && drive.lane > 0 && !(ids.size === 1 && ids.has('oncoming')) && 'lane-left',
    lanes && drive.lane < EDGE && 'lane-right',
  ].filter(Boolean);
}

/** The icon a context button leads with. */
const glyphOf = (id) => ({ 'lane-left': ICON.left, 'lane-right': ICON.right })[id] ?? GLYPH[id];

const CONTEXT = {
  belt: ['B', 'Thắt dây'], handbrake: ['K', 'Phanh tay'], hazard: ['Z', 'Đèn khẩn cấp'], triangle: ['T', 'Đặt biển cảnh báo'], horn: ['H', 'Còi'], flash: ['F', 'Pha'],
  'lane-left': ['←', 'Sang làn trái'], 'lane-right': ['→', 'Sang làn phải'],
};

/** The context buttons; `pressed` for the toggles that are on. */
export function contextHtml(ids, drive) {
  const release = drive.handbrake && drive.active.some((e) => e.id === 'start');
  const on = release ? { hazard: drive.hazard } : { handbrake: drive.handbrake, hazard: drive.hazard };
  const label = (id) => (id === 'handbrake' && release ? 'Nhả phanh tay' : CONTEXT[id][1]);
  return ids.map((id) => `<button class="game-ctx" data-act="${id}"${id in on ? ` aria-pressed="${on[id]}"` : ''}><span class="game-ctx-key" aria-hidden="true">${CONTEXT[id][0]}</span>${glyphOf(id)}<span>${label(id)}</span></button>`).join('');
}

/** The dashboard and the control bar under the road. */
export function controlsHtml(drive) {
  const { gearbox } = drive;
  const [down, up] = gearWords(gearbox);
  return `<div class="game-dash" id="game-dash">
      <span class="game-blink" id="game-blink-left" aria-hidden="true">${GLYPH.blinkLeft}</span>
      <span class="game-dash-cell"><b id="game-kmh">0</b> km/h</span>
      ${gearbox === 'none' ? '' : `<span class="game-dash-cell game-gear${gearArrow(drive) ? ' off' : ''}" id="game-gear-cell"><span class="lbl-sm">Số</span> <b id="game-gear">${gearText(drive)}</b><span class="game-gear-hint" id="game-gear-hint" aria-hidden="true">${gearArrow(drive)}</span></span>`}
      <span class="game-dash-cell"><b id="game-metres">0</b> m</span>
      <span class="game-blink" id="game-blink-right" aria-hidden="true">${GLYPH.blinkRight}</span>
    </div>
    <div class="game-controls" role="group" aria-label="Điều khiển xe">
      <button data-act="blinker-left" aria-pressed="false" aria-label="Xi nhan trái">${GLYPH.blinkLeft}<span class="lbl" aria-hidden="true">Xi nhan</span></button>
      <button data-act="gear-down">${GLYPH.gearDown}<span class="lbl">${down}</span></button>
      <button data-act="brake" id="game-brake" aria-pressed="false">${GLYPH.brake}<span class="lbl">Phanh</span></button>
      <button data-act="gear-up">${GLYPH.gearUp}<span class="lbl">${up}</span></button>
      <button data-act="blinker-right" aria-pressed="false" aria-label="Xi nhan phải">${GLYPH.blinkRight}<span class="lbl" aria-hidden="true">Xi nhan</span></button>
    </div>`;
}

/**
 * The scenery the canvas draws for the drive now: the plan entries a little ahead (their line where they will be; a surprise is not seen before it comes), the events on, and `past` (events over, kept until well behind).
 * `lanes` remembers the lane of the car each overtake met first, by its start metre.
 */
export function sceneryOf(drive, past, lanes) {
  const ahead = [];
  for (let i = drive.next; i < drive.plan.length && drive.plan[i].at <= drive.distance + VIEW_AHEAD; i += 1) {
    const entry = drive.plan[i];
    if (!entry.surprise) ahead.push({ id: entry.id, from: entry.at, line: entry.at + windowOf(drive.road, entry), done: false, seed: i });
  }
  const on = drive.active.map((e) => {
    if (e.id === 'overtake' && !lanes.has(e.from)) lanes.set(e.from, drive.lane);
    return { id: e.id, from: e.from, line: e.to, lane: lanes.get(e.from), done: false, seed: Math.round(e.from) };
  });
  return [...past.filter((e) => e.line > drive.distance - VIEW_BEHIND), ...on, ...ahead];
}

/** The past list after a frame: the events that were on and are over now, done. */
export function pastAfter(past, before, after, distance) {
  const still = new Set(after.active.map((e) => `${e.id}:${e.from}`));
  const over = before.active.filter((e) => !still.has(`${e.id}:${e.from}`)).map((e) => ({ id: e.id, from: e.from, line: e.to, done: true, seed: Math.round(e.from) }));
  return [...past.filter((e) => e.line > distance - VIEW_BEHIND), ...over];
}

/** Read `text` aloud in a Vietnamese voice when the browser has one (one on the device first), then `done()`; true when it speaks, so the page plays a chime instead when it cannot. */
export function speak(text, done) {
  const synth = globalThis.speechSynthesis;
  if (!synth) return false;
  const vietnamese = synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('vi'));
  const voice = vietnamese.find((v) => v.localService) ?? vietnamese[0];
  if (!voice) return false;
  synth.cancel();
  const said = new SpeechSynthesisUtterance(text);
  said.voice = voice;
  said.lang = voice.lang;
  said.onend = done;
  synth.speak(said);
  return true;
}

/** Stop reading aloud (pause, the end). */
export const hush = () => globalThis.speechSynthesis?.cancel();
