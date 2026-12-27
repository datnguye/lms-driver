import { CENTRE, LENGTHS, RING, ROADS, frame, trailerAt } from '../business/motion.js';
import { SCENES } from '../business/scenes.js';
import { arrow, box, dot, line, n1, text } from './draw.js';

const [CX, CY] = CENTRE;
const field = box(0, 0, 400, 270, 'r-grass', 0);
const zebraAcross = (x, y, count, down) => Array.from({ length: count }, (_, i) => (down ? box(x, y + i * 9, 12, 5, 'r-paint', 0) : box(x + i * 9, y, 5, 12, 'r-paint', 0))).join('');

const ARM_AT = { N: 180, E: 270, S: 0, W: 90 };
/** One road into a crossing, drawn as the one from the bottom, then turned. */
function arm(side, half, lanes) {
  const marks = lanes > 1 ? Array.from({ length: lanes - 1 }, (_, i) => line(`M${((i + 1) * half) / lanes} ${half + 20}V260`, 'r-dash')).join('') : '';
  return `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line(`M0 ${half + 18}V260`, 'r-mid')}${marks}${line(`M2 ${half + 17}H${half - 2}`, 'r-stop')}${zebraAcross(-half + 5, half + 2, Math.floor((half * 2 - 8) / 9), false)}</g>`;
}
function crossRoad({ road, arms = 'NESW', main = [] }) {
  const { half, lanes } = ROADS[road];
  const priority = main.map((side) => `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${line('M0 0V260', 'r-main')}</g>`).join('');
  return `${field}${[...arms].map((side) => arm(side, half, road === 'wide' ? lanes.length : 1)).join('')}${box(CX - half, CY - half, half * 2, half * 2, 'r-road', 0)}${priority}`;
}
function ringRoad() {
  const { half } = ROADS.ring;
  const arms = Object.values(ARM_AT).map((a) => `<g transform="translate(${CX} ${CY}) rotate(${a})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line('M0 104V260', 'r-mid')}</g>`).join('');
  return `${field}${arms}${dot(CX, CY, RING.outer, 'r-road')}${dot(CX, CY, RING.inner, 'r-island')}`;
}
const MIDDLES = { solid: line('M0 135H400', 'r-mid full'), dashed: line('M0 135H400', 'r-mid'), mixed: line('M0 132H400', 'r-mid full') + line('M0 138H400', 'r-mid') };
function straightRoad({ line: middle = 'dashed', zebra }) {
  return `${field}${box(0, 89, 400, 92, 'r-road', 0)}${MIDDLES[middle]}${zebra ? `${box(zebra - 14, 126, 28, 18, 'r-road', 0)}${Array.from({ length: 9 }, (_, i) => box(zebra - 10, 92 + i * 10, 20, 5, 'r-paint', 0)).join('')}${line(`M${zebra - 22} 138V179`, 'r-stop')}` : ''}`;
}
const ROAD_ART = {
  cross: crossRoad,
  wide: crossRoad,
  ring: ringRoad,
  straight: straightRoad,
  highway: ({ aux }) => `${field}${box(0, 76, 400, 74, 'r-road', 0)}${aux ? line(aux === 'dừng khẩn cấp' ? 'M0 148H400V188H0Z' : aux === 'tăng tốc' ? 'M0 148H330L270 188H0Z' : 'M130 148 180 188H400V148Z', 'r-road') : ''}${line('M0 80H400', 'r-mid full')}${line('M0 113H400', 'r-dash')}${line('M0 149H400', aux ? 'r-dash wide' : 'r-edge')}${aux ? text(12, 214, `làn ${aux}`, 'on-grass b') : ''}${text(12, 46, 'đường cao tốc →', 'on-grass')}`,
  rail: ({ gate, lamp }, v) => `${straightRoad({})}${box(208, 0, 48, 270, 'r-bed', 0)}${Array.from({ length: 18 }, (_, i) => box(212, 4 + i * 15, 40, 5, 'r-sleeper', 0)).join('')}${line('M220 0V270M244 0V270', 'r-rail')}${line('M174 139V179', 'r-stop')}${gate ? `${line(`M196 186V${n1(186 - 50 * Math.min(1, v / 30))}`, 'r-gate')}${dot(196, 188, 6, 'c-dark')}` : ''}${lamp ? `${box(182, 196, 18, 34, 'l-case', 5)}${dot(191, 205, 6, 'l-red')}${dot(191, 220, 6, 'l-red')}${text(174, 218, 'đèn đỏ', 'on-grass b', 'end')}` : ''}${text(262, 30, 'đường sắt', 'on-grass')}`,
  lanes: ({ board }) => `${field}${box(0, 20, 400, 182, 'r-road', 0)}${line('M0 55H400M0 59H400', 'r-mid full')}${[93, 129, 165].map((y) => line(`M0 ${y}H400`, 'r-dash')).join('')}${text(394, 42, '← chiều ngược lại', 'on-road sm', 'end')}${board ? board.map((kind, i) => (kind ? `${box(332, 63 + i * 36, 62, 24, 's-blue', 4)}${text(363, 80 + i * 36, { car: 'ô tô', moto: 'xe máy', bus: 'buýt' }[kind], 's-word', 'middle')}` : '')).join('') : ''}`,
  bridge: () => `${field}${box(118, 0, 164, 270, 'r-water', 0)}${line('M0 89H100L130 108H270L300 89H400V181H300L270 162H130L100 181H0Z', 'r-road')}${line('M128 106H272M128 164H272', 'r-rail thick')}${line('M0 135H100M300 135H400', 'r-mid')}${text(200, 262, 'cầu hẹp', 'halo', 'middle')}`,
  slope: () => `${box(0, 0, 400, 270, 'r-sky', 0)}${line('M0 222 300 102H400V270H0Z', 'r-grass')}${line('M286 107 306 82H400V108Z', 'r-lay')}${line('M0 222 300 102H400V132H300L0 252Z', 'r-road')}${text(392, 26, 'chỗ tránh xe', 'on-grass', 'end')}`,
};

/** Bodies seen from above, nose to the right, middle at 0 0. */
const body = (long, wide, cls) => box(-long / 2, -wide / 2, long, wide, `v ${cls}`, 5);
const glass = (long, wide) => box(long / 2 - 13, -wide / 2 + 2.5, 5, wide - 5, 'v-glass', 1.5) + box(-long / 2 + 5, -wide / 2 + 3, 4, wide - 6, 'v-glass', 1.5);
const carBody = (cls, long = 34) => `${body(long, 17, cls)}${glass(long, 17)}`;
const lorry = (cls, long, cab = 'v-teal') => `${box(-long / 2, -9.5, long - 14, 19, `v ${cls}`, 2)}${box(long / 2 - 13, -8.5, 13, 17, `v ${cab}`, 4)}${box(long / 2 - 6, -6.5, 3.5, 13, 'v-glass', 1)}`;
const rider = (long, cls) => `${box(-long / 2, -2.5, long, 5, 'v v-tyre', 2.5)}${box(-6, -6, 9, 12, `v ${cls}`, 4)}${dot(1, 0, 4, 'v v-skin')}${line('M7 -7V7', 'v-bar')}`;
const BODIES = {
  you: carBody('v-you'), car: carBody('v-blue'), truck: lorry('v-grey', 46), bus: `${body(54, 19, 'v-olive')}${glass(54, 19)}${box(-16, -5, 24, 10, 'v-glass', 2)}`,
  moto: rider(24, 'v-red'), bike: rider(22, 'v-green'), trike: `${body(26, 15, 'v-grey')}${dot(-2, 0, 4.500, 'v v-skin')}${line('M7 -7V7', 'v-bar')}`,
  ambulance: `${carBody('v-white', 40)}${line('M-6 0H4M-1 -5V5', 'v-cross')}`, police: `${carBody('v-white')}${box(-3, -7, 5, 7, 'v-blue', 1)}${box(-3, 0, 5, 7, 'v-red', 1)}`,
  fire: `${lorry('v-red', 52, 'v-red')}${line('M-22 -4H12M-22 4H12M-16 -4V4M-8 -4V4M0 -4V4M8 -4V4', 'v-ladder')}`, army: `${lorry('v-army', 46, 'v-army')}${line('M-9 -5 -7.300 -1.500H-3.500L-6.500 1 -5.300 4.700 -9 2.500 -12.700 4.700 -11.500 1 -14.500 -1.500H-10.700Z', 'v-star')}`,
  side: `${line('M-21 1V-6L-13 -8 -7 -15H7L13 -8 20 -6V1Z', 'v v-blue')}${line('M-5 -13H6L10 -8H-9Z', 'v-glass')}${dot(-11, 2, 5, 'v v-tyre')}${dot(11, 2, 5, 'v v-tyre')}`,
  container: lorry('v-grey', 82, 'v-orange'), rig: `${box(-8, -8.5, 16, 17, 'v v-orange', 4)}${box(2, -6.5, 3.5, 13, 'v-glass', 1)}`, trailer: box(-33, -9.5, 58, 19, 'v v-grey', 2), walker: `${box(-3, -6, 6, 12, 'v v-you', 3)}${dot(0, 0, 3.500, 'v v-skin')}`, train: `${box(-100, -15, 200, 30, 'v v-blue', 4)}${line('M-90 0H90', 'v-ladder')}`,
};
const placed = (kind, x, y, h) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})${kind === 'side' && Math.abs(h) > 90 ? ' scale(1 -1)' : ''}">${BODIES[kind]}</g>`;

/** Two small lamps on the side of the blinker. */
const blinker = ({ kind, signal, on = 0, off = 100, pose: { x, y, h } }, v) => (signal && v >= on && v <= off ? `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${[-1, 1].flatMap((end) => [['left', -7], ['right', 7]].map(([side, across]) => (signal === side || signal === 'both' ? dot(end * (LENGTHS[kind] / 2 - 4), across, 3, 'v-lamp') : ''))).join('')}</g>` : '');
/** Where the trailer of a turning lorry will pass. */
const sweepArt = ({ way }) => Array.from({ length: 14 }, (_, i) => placed('trailer', ...Object.values(trailerAt(way, 0.04 + i * 0.045)))).join('').replaceAll('class="v v-grey"', 'class="sweep"');
const inView = ({ x, y }) => x > 0 && x < 400 && y > 0 && y < 270;
/** The word for a vehicle, clear of its body: beside one that stands upright, under or over one that lies flat. */
function label({ name, kind, lane, above }, { x, y, h }, cls, road) {
  if (road === 'wide' && lane !== undefined && h === 0) return text(n1(x - LENGTHS[kind] / 2 - 4), n1(y + 5), name.replace('xe ', ''), `halo ${cls}`, 'end');
  const upright = Math.abs(Math.sin((h * Math.PI) / 180)) > 0.7;
  if (upright) { const right = x >= CX && x + 20 + name.length * 7.8 < 400; return text(n1(x + (right ? 16 : -16)), n1(Math.min(262, Math.max(14, y + 5))), name, `halo ${cls}`, right ? 'start' : 'end'); }
  const below = y >= CY && !above;
  const half = Math.max(LENGTHS[kind] / 2, name.length * 3.9);
  return text(n1(Math.min(396 - half, Math.max(half + 4, x))), n1(y + (below ? 26 : kind === 'side' ? -24 : -15)), name, `halo ${cls}`, 'middle');
}

const triangle = (cls) => line('M0 -13 14 11H-14Z', cls);
const disc = (cls) => dot(0, 0, 13, cls);
const TURN_LEFT = 'M4 8V-1Q4 -4 0 -4H-5';
const truckGlyph = (dx, dy) => `<g transform="translate(${dx} ${dy})">${box(-8, -4, 10, 7, 's-ink', 0)}${box(3, -2, 5, 5, 's-ink', 0)}${dot(-4, 4, 1.8, 's-ink')}${dot(4, 4, 1.8, 's-ink')}</g>`;
const subSign = `${box(-14, 15, 28, 14, 's-white', 1)}${truckGlyph(0, 21)}`;
const twoSlash = `${disc('s-stop')}${line('M-8 -8 8 8M8 -8 -8 8', 's-slash')}`;
const diamond = `${line('M0 -15 15 0 0 15 -15 0Z', 's-white edge')}${line('M0 -10 10 0 0 10 -10 0Z', 's-gold')}`;
/** The plate under it, as the driver sees it: the thick line is the priority road, coming from below and bending to `side` (-1 left, 1 right). */
const bentPlate = (side) => `${box(-14, 17, 28, 24, 's-white', 1)}${line(`M0 29V20M0 29H${-side * 10}`, 's-thick thin')}${line(`M0 39V29H${side * 11}`, 's-thick fat')}`;
const SIGNS = {
  yield: line('M0 13 14 -11H-14Z', 's-warn'),
  main: triangle('s-warn') + line('M0 9V-3', 's-thick fat') + line('M-6 3H6', 's-thick thin') + line('M0 -9 5 -2H-5Z', 's-ink'),
  stop: line('M-5.500 -13H5.500L13 -5.500V5.500L5.500 13H-5.500L-13 5.500V-5.500Z', 's-red') + text(0, 4, 'STOP', 's-tiny', 'middle'),
  ring: disc('s-blue') + line('M-1 -7A7 7 0 0 1 7 2M5 6A7 7 0 0 1 -6 4M-7 0A7 7 0 0 1 -4 -6', 's-way'),
  ahead: disc('s-blue') + line('M0 8V-4', 's-way fat') + line('M0 -10 5 -3H-5Z', 's-white'),
  rightTruck: disc('s-blue') + line('M-4 8V-1Q-4 -3 -1 -3H3', 's-way fat') + line('M9 -3 3 -8V2Z', 's-white') + subSign,
  noLeft: disc('s-ban') + line(TURN_LEFT, 's-thick') + line('M-10 -4 -4 -9V1Z', 's-ink') + line('M-9 -9 9 9', 's-slash'),
  noCar: disc('s-ban') + box(-7, -2, 14, 6, 's-ink', 2) + box(-4, -6, 8, 5, 's-ink', 2) + line('M-9 -9 9 9', 's-slash'),
  mainLeft: diamond + bentPlate(-1),
  mainRight: diamond + bentPlate(1),
  noEntry: disc('s-red') + box(-9, -3, 18, 6, 's-white', 1),
  noStopBoth: `${twoSlash}${box(-16, 15, 32, 14, 's-white', 1)}${line('M-9 22H9', 's-thick thin')}${line('M-14 22 -7 18V26Z', 's-ink')}${line('M14 22 7 18V26Z', 's-ink')}`,
  noStopTruck: twoSlash + subSign,
  noPark: disc('s-stop') + line('M-8 -8 8 8', 's-slash'),
  giveWay: disc('s-ban') + line('M-4 -8V2', 's-thick') + line('M-4 9 -8 1H0Z', 's-ink') + line('M4 8V-2', 's-slash') + line('M4 -9 0 -1H8Z', 's-red'),
  goFirst: box(-13, -13, 26, 26, 's-blue', 3) + line('M4 9V-2', 's-way') + line('M4 -9 0 -1H8Z', 's-white') + line('M-4 -9V2', 's-slash') + line('M-4 9 -8 1H0Z', 's-red'),
};
/** Where a sign stands for the road it speaks to: right of those who come in; `out`: right of those who leave by it. */
const SIGN_SPOT = { S: [262, 238], N: [138, 56], W: [118, 208], E: [282, 62], Nout: [262, 40], Eout: [322, 208] };
const signArt = ([at, second, third]) => { const [x, y, kind] = third ? [at, second, third] : [...SIGN_SPOT[at], second]; return `<g transform="translate(${x} ${y})">${SIGNS[kind]}</g>`; };

/** The three lamps over the lanes of a road, left to right for those who face them. */
const LAMP_WAYS = [180, -90, 0];
const lampArt = (lamps) => `${box(16, 14, 100, 42, 'l-case', 8)}${lamps.map((colour, i) => `<g transform="translate(${36 + i * 30} 35)">${dot(0, 0, 13, `l-${colour}`)}<path d="M-7 0H3M0 -5 6 0 0 5" class="l-arrow" transform="rotate(${LAMP_WAYS[i]})"/></g>`).join('')}${text(66, 74, lamps.map((c) => (c === 'red' ? 'đỏ' : 'xanh')).join(' · '), 'on-grass b', 'middle')}`;

/** The same officer seen from the front, in the corner: from above a raised arm looks like a pointing one. */
const officerFront = (pose) => `<g transform="translate(340 42)">${line(pose === 'up' ? 'M10 -6V-31M-10 -6 -14 16' : 'M-34 -4H34', 'p-arm')}${box(-11, -8, 22, 34, 'v p-coat', 5)}${dot(0, -17, 8, 'v v-skin')}${box(-9, -27, 18, 7, 'v p-cap', 3)}</g>${text(332, 82, 'nhìn từ phía trước', 'on-grass sm', 'middle')}`;
const officer = (pose) => `<g transform="translate(${CX} ${CY})">${pose === 'up' ? line('M0 0 13 -26', 'p-arm') + dot(13, -28, 4, 'v v-skin') : line('M-30 0H30', 'p-arm') + dot(-31, 0, 4, 'v v-skin') + dot(31, 0, 4, 'v v-skin')}${box(-9, -6, 18, 13, 'v p-coat', 5)}${dot(0, 0, 6, 'v p-cap')}</g>${text(8, 22, pose === 'up' ? 'tay giơ' : 'hai tay', 'on-grass b')}${text(8, 40, pose === 'up' ? 'thẳng đứng' : 'dang ngang', 'on-grass b')}${officerFront(pose)}`;

/** The way a vehicle takes, with its arrowhead inside the drawing. */
function wayArt(way, cls) {
  const inside = way.filter(({ to: [x, y] }) => x > 12 && x < 388 && y > 12 && y < 258);
  if (!inside.length) return '';
  const last = inside.at(-1);
  return `${line(`M${way[0].from.map(n1).join(' ')}L${inside.map(({ to }) => to.map(n1).join(' ')).join(' ')}`, `w ${cls}`)}${arrow(n1(last.to[0]), n1(last.to[1]), n1(last.h), `w-head ${cls}`)}`;
}
/** A way out of the crossing from the bottom, as in the exam's pictures: dashed and crossed where it is not allowed. */
const WAY_ENDS = { W: ['M219 196V150Q219 116 180 116H92', 92, 116, 180], N: ['M219 196V46', 219, 46, -90], E: ['M219 196V178Q219 154 246 154H308', 308, 154, 0], S: ['M219 196V142Q219 122 200 122T181 142V222', 181, 222, 90] };
const exitArt = ({ to, ok }) => { const [d, x, y, h] = WAY_ENDS[to]; return `${line(d, `w ${ok ? 'on' : 'no'}`)}${arrow(x, y, h, `w-head ${ok ? 'on' : 'no'}`)}${text(x + (to === 'N' ? 14 : to === 'S' ? -14 : 0), y + (to === 'E' ? 24 : to === 'W' ? -12 : 6), ok ? '✓' : '✕', `halo b ${ok ? '' : 'c-badtext'}`, 'middle')}`; };

const parkedArt = (vehicle) => { const [x, y, h] = vehicle.at ?? [219, 212, -90]; const mark = vehicle.ok === undefined ? '' : vehicle.ok ? '✓ ' : '✕ '; return placed(vehicle.kind, x, y, h) + label({ ...vehicle, name: mark + vehicle.name }, { x, y, h }, vehicle.ok === false ? 'b c-badtext' : ''); };

function sceneFig(scene, v) {
  const movers = frame(scene, v);
  const running = movers.filter((m) => !m.waits && m.f < 1);
  const ways = scene.moments ? '' : movers.map((m) => wayArt(m.way, running.includes(m) ? 'on' : 'off')).join('');
  const blind = scene.blind ? movers.filter((m) => m.kind === 'container').map(({ pose: { x, y } }) => `${line(`M${n1(x + 34)} ${y - 10}L${n1(x - 30)} ${y - 46}H${n1(x + 20)}ZM${n1(x - 42)} ${y - 12}h-40v24h40Z`, 'blind')}`).join('') : '';
  return `${ROAD_ART[scene.road](scene, v)}${movers.filter((m) => m.trailer).map(sweepArt).join('')}${blind}${scene.blind ? text(12, 186, 'vùng vàng: điểm mù của xe dài', 'on-grass b') : ''}${ways}${(scene.ways ?? []).map(exitArt).join('')}${scene.rope ? line(`M${scene.rope[0]} 158H${scene.rope[1]}`, 'rope') : ''}${(scene.parked ?? []).map(parkedArt).join('')}
    ${movers.map((m) => (m.trailer ? placed('trailer', m.trailer.x, m.trailer.y, m.trailer.h) : '') + placed(m.kind, m.pose.x, m.pose.y, m.pose.h) + blinker(m, v)).join('')}
    ${(scene.signs ?? []).map(signArt).join('')}${scene.lights ? lampArt(scene.lights.W) : ''}${scene.police ? officer(scene.police) : ''}
    ${movers.filter((m) => (m.waits || scene.moments) && inView(m.pose)).map((m) => label({ ...m, name: (m.stay ? '✕ ' : '') + m.name }, m.pose, m.stay ? 'c-badtext b' : '', scene.road)).join('')}
    ${movers.filter((m) => m.trailer).map(() => text(8, 22, 'vùng vàng:', 'on-grass b') + text(8, 40, 'thùng xe quét qua', 'on-grass b')).join('')}${scene.main ? box(8, 11, 20, 8, 'r-legend', 2) + text(34, 20, 'đường ưu tiên', 'on-grass b') : ''}`;
}

/** The figures drawn from the road situations, one per set of scenes. */
export const SCENE_FIGURES = Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, ({ v = 0, opt }) => sceneFig(scenes[opt], v)]));
