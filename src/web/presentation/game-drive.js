import { EDGE, GAME_WINDOW, SCENE_LEAD, SETTLE_SECONDS } from '../business/road-test.js';
import { ICON, esc } from './format.js';

/**
 * The drive of Chạy Bằng Lái on the page: the dashboard (speed, gear, blinkers, distance), the control bar and the context buttons, the bubble of the sát hạch viên's command or the situation ahead
 * with its first-time tip, the words read out, the voice, and the scenery list the canvas draws. Pure text and HTML builders but `speak`.
 */

const SITUATIONS = ['light', 'pedestrian', 'minorRoad', 'oncoming'];
const VIEW_AHEAD = 170;
const VIEW_BEHIND = 90;
export const isSituation = (id) => SITUATIONS.includes(id);

const SHV = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2M9 13l3 3 3-3"/></svg>';
const WARN = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20zM12 10v4M12 17v.5"/></svg>';

/** The gear as the dashboard shows it: N or 1–5 (số sàn), P or D (số tự động), nothing on a xe máy. */
export function gearText({ gearbox, gear }) {
  if (gearbox === 'manual') return gear ? String(gear) : 'N';
  if (gearbox === 'automatic') return gear ? 'D' : 'P';
  return '';
}

/** The names of the two gear buttons: Số − and Số + (on a xe máy: Chậm, Nhanh). */
export const gearWords = (gearbox) => (gearbox === 'none' ? ['Chậm', 'Nhanh'] : ['Số −', 'Số +']);

const side = (dir) => (dir < 0 ? 'trái' : 'phải');

/** The short first-time line of how to do a command or situation with the controls on screen. */
export function tipOf(event, gearbox, spec) {
  const [down, up] = gearWords(gearbox);
  const manual = gearbox === 'manual';
  const tips = {
    start: () => `Bấm Thắt dây, xi nhan ◁, Phanh tay (nhả) rồi ${up}${manual ? ` tới số ${spec.gear}` : ''}.`,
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

/** The bubble of the event that matters now (a command before a situation): icon, the verbatim name, the metres left (stopped for a stop command: the seconds left to finish it), the tip when it is the first time. */
export function bubbleHtml(event, drive, tip) {
  const situation = isSituation(event.id);
  const left = metresLeft(event, drive.distance);
  const settle = event.stop && drive.parked ? Math.max(0, Math.ceil(SETTLE_SECONDS - (drive.time - event.stop.at))) : null;
  const count = settle !== null ? `<span class="game-cmd-m">làm xong trong <b>${settle}</b> giây</span>` : left ? `<span class="game-cmd-m">${event.id === 'oncoming' ? 'gặp xe sau' : situation ? 'vạch sau' : 'còn'} <b>${left}</b> m</span>` : '';
  return `<span class="game-cmd-ico" aria-hidden="true">${situation ? WARN : SHV}</span>
    <p class="game-cmd-text"><span class="game-cmd-who">${situation ? 'Tình huống' : 'Sát hạch viên'}</span> <b>${esc(event.name)}</b>${event.dir ? `<span class="game-cmd-dir">${event.dir < 0 ? '◁ sang trái' : 'sang phải ▷'}</span>` : ''}${count}${tip ? `<span class="game-cmd-tip">${esc(tip)}</span>` : ''}</p>`;
}

/** The bubble while the car stands with nothing to do: how to drive off. */
export const idleWords = (gearbox) => `Xe đang đứng. Bấm ${gearWords(gearbox)[1]} (↑) để chạy.`;
export const idleHtml = (gearbox) => `<p class="game-cmd-text"><b>Xe đang đứng</b><span class="game-cmd-tip">Bấm ${gearWords(gearbox)[1]} (↑) để chạy.</span></p>`;

/** The event the bubble shows: the newest command, else the newest situation, else none. */
export const leadOf = (active) => [...active].reverse().find((e) => !isSituation(e.id)) ?? active.at(-1) ?? null;

/** What the live region reads when an event starts. */
export const startWords = (event, tip) => `${isSituation(event.id) ? 'Tình huống' : 'Sát hạch viên'}: ${event.name}${event.dir ? `, sang ${side(event.dir)}` : ''}.${tip ? ` ${tip}` : ''}`;

/** A fault as read out and in the flash: `−10 · text` or `Đình chỉ · text`. */
export const faultWords = (fault) => (fault.points === 'stop' ? `Đình chỉ: ${fault.text}` : `Lỗi: ${fault.text}, trừ ${fault.points} điểm`);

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

const CONTEXT = {
  belt: ['B', 'Thắt dây'], handbrake: ['K', 'Phanh tay'], hazard: ['Z', 'Đèn khẩn cấp'], triangle: ['T', 'Đặt biển cảnh báo'], horn: ['H', 'Còi'], flash: ['F', 'Pha'],
  'lane-left': ['←', 'Sang làn trái'], 'lane-right': ['→', 'Sang làn phải'],
};

/** The context buttons; `pressed` for the toggles that are on. */
export function contextHtml(ids, drive) {
  const release = drive.handbrake && drive.active.some((e) => e.id === 'start');
  const on = release ? { hazard: drive.hazard } : { handbrake: drive.handbrake, hazard: drive.hazard };
  const label = (id) => (id === 'handbrake' && release ? 'Nhả phanh tay' : CONTEXT[id][1]);
  return ids.map((id) => `<button class="game-ctx" data-act="${id}"${id in on ? ` aria-pressed="${on[id]}"` : ''}><span class="game-ctx-key" aria-hidden="true">${CONTEXT[id][0]}</span>${label(id)}</button>`).join('');
}

/** The dashboard and the control bar under the road. */
export function controlsHtml(drive) {
  const { gearbox } = drive;
  const [down, up] = gearWords(gearbox);
  return `<div class="game-dash" id="game-dash">
      <span class="game-blink" id="game-blink-left" aria-hidden="true">◁</span>
      <span class="game-dash-cell"><b id="game-kmh">0</b> km/h</span>
      ${gearbox === 'none' ? '' : `<span class="game-dash-cell game-gear" id="game-gear-cell"><span class="lbl-sm">Số</span> <b id="game-gear">${gearText(drive)}</b></span>`}
      <span class="game-dash-cell"><b id="game-metres">0</b> m</span>
      <span class="game-blink" id="game-blink-right" aria-hidden="true">▷</span>
    </div>
    <div class="game-controls" role="group" aria-label="Điều khiển xe">
      <button data-act="blinker-left" aria-pressed="false" aria-label="Xi nhan trái"><span aria-hidden="true">◁</span><span class="lbl">Xi nhan</span></button>
      <button data-act="gear-down">${ICON.down}<span>${down}</span></button>
      <button data-act="brake" id="game-brake" aria-pressed="false"><span>Phanh</span></button>
      <button data-act="gear-up">${ICON.up}<span>${up}</span></button>
      <button data-act="blinker-right" aria-pressed="false" aria-label="Xi nhan phải"><span class="lbl">Xi nhan</span><span aria-hidden="true">▷</span></button>
    </div>`;
}

const windowOf = (road, id) => {
  const spec = [...road.commands, ...road.situations].find((e) => e.id === id);
  return spec?.window ?? (isSituation(id) ? SCENE_LEAD : GAME_WINDOW);
};

/**
 * The scenery the canvas draws for the drive now: the plan entries a little ahead (their line where they will be), the events on, and `past` (events over, kept until well behind).
 * `lanes` remembers the lane of the car each overtake met first, by its start metre.
 */
export function sceneryOf(drive, past, lanes) {
  const ahead = [];
  for (let i = drive.next; i < drive.plan.length && drive.plan[i].at <= drive.distance + VIEW_AHEAD; i += 1) {
    const { id, at } = drive.plan[i];
    ahead.push({ id, from: at, line: at + windowOf(drive.road, id), done: false, seed: i });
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

/** Read `text` aloud in a Vietnamese voice when the browser has one (one on the device first); true when it speaks, so the page plays a chime instead when it cannot. */
export function speak(text) {
  const synth = globalThis.speechSynthesis;
  if (!synth) return false;
  const vietnamese = synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('vi'));
  const voice = vietnamese.find((v) => v.localService) ?? vietnamese[0];
  if (!voice) return false;
  synth.cancel();
  const said = new SpeechSynthesisUtterance(text);
  said.voice = voice;
  said.lang = voice.lang;
  synth.speak(said);
  return true;
}

/** Stop reading aloud (pause, the end). */
export const hush = () => globalThis.speechSynthesis?.cancel();
