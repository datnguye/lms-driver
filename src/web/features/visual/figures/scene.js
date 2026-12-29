import { CENTRE, LENGTHS, RING, ROADS, frame, trailerAt } from '../business/motion.js';
import { SCENES } from '../business/scenes.js';
import { RIDES, arrow, beams, body, box, carBody, dot, grade, line, lit, n1, oval, rider, sideCar, text, trike } from './draw.js';
import { cloudShade, ground, house, landscape, pine, trees } from './scenery.js';

const [CX, CY] = CENTRE;
const zebraAcross = (x, y, count, down) => Array.from({ length: count }, (_, i) => (down ? box(x, y + i * 9, 12, 5, 'r-paint', 0) : box(x + i * 9, y, 5, 12, 'r-paint', 0))).join('');

const ARM_AT = { N: 180, E: 270, S: 0, W: 90 };
/** One road into a crossing, drawn as the one from the bottom, then turned. */
function arm(side, half, lanes) {
  const marks = lanes > 1 ? Array.from({ length: lanes - 1 }, (_, i) => line(`M${((i + 1) * half) / lanes} ${half + 20}V260`, 'r-dash')).join('') : '';
  return `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line(`M${-half * 0.47} ${half + 20}V260M${half * 0.47} ${half + 20}V260`, 'r-worn')}${line(`M0 ${half + 18}V260`, 'r-mid')}${marks}${line(`M2 ${half + 17}H${half - 2}`, 'r-stop')}${zebraAcross(-half + 5, half + 2, Math.floor((half * 2 - 8) / 9), false)}</g>`;
}
function crossRoad({ road, arms = 'NESW', main = [] }) {
  const { half, lanes } = ROADS[road];
  const priority = main.map((side) => `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${line('M0 0V260', 'r-main')}</g>`).join('');
  return `${[...arms].map((side) => `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${box(-half - 7, half - 2, half * 2 + 14, 240, 'r-walk', 0)}</g>`).join('')}${box(CX - half - 7, CY - half - 7, half * 2 + 14, half * 2 + 14, 'r-walk', 9)}${[...arms].map((side) => arm(side, half, road === 'wide' ? lanes.length : 1)).join('')}${box(CX - half, CY - half, half * 2, half * 2, 'r-road', 0)}${priority}`;
}
function ringRoad() {
  const { half } = ROADS.ring;
  const arms = Object.values(ARM_AT).map((a) => `<g transform="translate(${CX} ${CY}) rotate(${a})">${box(-half - 6, 0, half * 2 + 12, 260, 'r-walk', 0)}</g>`).join('') + dot(CX, CY, RING.outer + 6, 'r-walk') + Object.values(ARM_AT).map((a) => `<g transform="translate(${CX} ${CY}) rotate(${a})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line('M0 104V260', 'r-mid')}</g>`).join('');
  return `${arms}${dot(CX, CY, RING.outer, 'r-road')}${dot(CX, CY, RING.lane, 'r-worn ringed')}${dot(CX, CY, RING.inner, 'r-island')}${trees([[CX - 10, CY - 8, 12], [CX + 12, CY - 2, 10], [CX - 2, CY + 13, 11]])}`;
}
const MIDDLES = { solid: line('M0 135H400', 'r-mid full'), dashed: line('M0 135H400', 'r-mid'), mixed: line('M0 132H400', 'r-mid full') + line('M0 138H400', 'r-mid') };
function straightRoad({ line: middle = 'dashed', zebra }) {
  return `${box(0, 83, 400, 104, 'r-walk', 0)}${box(0, 89, 400, 92, 'r-road', 0)}${line('M0 101H400M0 123H400M0 147H400M0 169H400', 'r-worn')}${MIDDLES[middle]}${zebra ? `${box(zebra - 14, 126, 28, 18, 'r-road', 0)}${Array.from({ length: 9 }, (_, i) => box(zebra - 10, 92 + i * 10, 20, 5, 'r-paint', 0)).join('')}${line(`M${zebra - 22} 138V179`, 'r-stop')}` : ''}`;
}
const ROAD_ART = {
  cross: crossRoad,
  wide: crossRoad,
  ring: ringRoad,
  straight: straightRoad,
  highway: ({ aux }) => `${box(0, 70, 400, 6, 'r-walk', 0)}${line('M0 67H400', 'r-rail guard')}${box(0, 76, 400, 74, 'r-road', 0)}${aux ? line(aux === 'dừng khẩn cấp' ? 'M0 148H400V188H0Z' : aux === 'tăng tốc' ? 'M0 148H330L270 188H0Z' : 'M130 148 180 188H400V148Z', 'r-road') : ''}${line('M0 80H400', 'r-mid full')}${line('M0 113H400', 'r-dash')}${line('M0 149H400', aux ? 'r-dash wide' : 'r-edge')}${aux ? text(12, 214, `làn ${aux}`, 'on-grass b') : ''}${text(12, 46, 'đường cao tốc →', 'on-grass')}`,
  rail: ({ gate, lamp }, v) => `${straightRoad({})}${box(208, 0, 48, 270, 'r-bed', 0)}${Array.from({ length: 18 }, (_, i) => box(212, 4 + i * 15, 40, 5, 'r-sleeper', 0)).join('')}${line('M220 0V270M244 0V270', 'r-rail') + line('M219 0V270M243 0V270', 'r-railtop')}${line('M174 139V179', 'r-stop')}${gate ? `${line(`M196 186V${n1(186 - 50 * Math.min(1, v / 30))}`, 'r-gate')}${dot(196, 188, 6, 'c-dark')}` : ''}${lamp ? `${box(182, 196, 18, 34, 'l-case', 5)}${dot(191, 205, 16, 'glow-red blink')}${dot(191, 220, 16, 'glow-red')}${dot(191, 205, 6, 'l-red')}${dot(191, 220, 6, 'l-red')}${text(174, 218, 'đèn đỏ', 'on-grass b', 'end')}` : ''}${text(262, 30, 'đường sắt', 'on-grass')}`,
  lanes: ({ board }) => `${box(0, 14, 400, 194, 'r-walk', 0)}${box(0, 20, 400, 182, 'r-road', 0)}${line('M0 55H400M0 59H400', 'r-mid full')}${[93, 129, 165].map((y) => line(`M0 ${y}H400`, 'r-dash')).join('')}${text(394, 42, '← chiều ngược lại', 'on-road sm', 'end')}${board ? board.map((kind, i) => (kind ? `${box(332, 63 + i * 36, 62, 24, 's-blue', 4)}${text(363, 80 + i * 36, { car: 'ô tô', moto: 'xe máy', bus: 'buýt' }[kind], 's-word', 'middle')}` : '')).join('') : ''}`,
  bridge: () => `${line('M108 0H290Q280 60 286 135T292 270H110Q120 200 114 135T108 0Z', 'r-bank')}${box(118, 0, 164, 270, 'r-water', 0)}<g class="flow">${Array.from({ length: 16 }, (_, i) => line(`M${126 + ((i * 53) % 132)} ${-24 + i * 20}q7 -4 14 0t14 0`, 'r-ripple')).join('')}</g>${line('M130 170H270L300 189V200H100V189Z', 'v-shade')}${line('M0 89H100L130 108H270L300 89H400V181H300L270 162H130L100 181H0Z', 'r-road')}${line('M128 106H272M128 164H272', 'r-rail thick')}${line('M0 135H100M300 135H400', 'r-mid')}${text(200, 262, 'cầu hẹp', 'halo', 'middle')}`,
  slope: () => `${landscape()}${pine(40, 212, 0.7, 0)}${pine(118, 180, 0.6, 1)}${pine(196, 148, 0.7, 2)}${line('M0 222 300 102H400V270H0Z', 'r-grass')}${line('M286 107 306 82H400V108Z', 'r-lay')}${line('M0 222 300 102H400V132H300L0 252Z', 'r-road')}${text(392, 26, 'chỗ tránh xe', 'on-grass', 'end')}`,
};

const cabin = (long, cab) => `${lit(`M${long / 2 - 13} -8.500H${long / 2 - 3}Q${long / 2} -8 ${long / 2} -5V5Q${long / 2} 8 ${long / 2 - 3} 8.500H${long / 2 - 13}Z`, `v ${cab}`)}${line(`M${long / 2 - 6} -7Q${long / 2 - 4} 0 ${long / 2 - 6} 7H${long / 2 - 3}Q${long / 2 - 1.5} 0 ${long / 2 - 3} -7Z`, 'v-glass')}${box(long / 2 - 8, -11, 2.5, 2.6, `v ${cab}`, 1)}${box(long / 2 - 8, 8.4, 2.5, 2.6, `v ${cab}`, 1)}${box(long / 2 - 1.8, -7.500, 1.8, 3, 'v-head', 0.8)}${box(long / 2 - 1.8, 4.5, 1.8, 3, 'v-head', 0.8)}`;
const tail = (x) => `${box(x, -8.500, 1.6, 4, 'v-tail', 0.6)}${box(x, 4.500, 1.6, 4, 'v-tail', 0.6)}`;
const load = (x, long, cls) => `${box(x, -9.5, long, 19, `v ${cls}`, 1.5)}${box(x, -9.5, long, 19, 'sheen', 1.5)}${Array.from({ length: Math.floor(long / 7) }, (_, i) => line(`M${n1(x + 4 + i * 7)} -9V9`, 'v-seam')).join('')}${tail(x)}`;
const lorry = (cls, long, cab = 'v-teal') => `${box(-long / 2 - 1, -8, long + 4, 21, 'v-shade', 3)}${load(-long / 2, long - 14, cls)}${cabin(long, cab)}`;
const BODIES = {
  you: RIDES.car, youMoto: RIDES.moto, youTrike: RIDES.trike, car: carBody('v-blue'), truck: lorry('v-grey', 46),
  bus: `${body(54, 19, 'v-olive')}${line('M21 -7.500Q24 0 21 7.500H25Q26.500 0 25 -7.500Z', 'v-glass')}${box(-24, -9, 44, 2, 'v-glass', 1)}${box(-24, 7, 44, 2, 'v-glass', 1)}${box(-15, -5, 13, 10, 'v-hatch', 2)}${box(4, -4, 10, 8, 'v-hatch', 2)}${box(24.500, -8, 2, 3, 'v-head', 0.8)}${box(24.500, 5, 2, 3, 'v-head', 0.8)}${tail(-26.500)}`,
  moto: rider(24, 'v-violet'), bike: `${box(-11, -1, 22, 5, 'v-shade', 2)}${box(-11, -1, 8, 2, 'v-tyre', 1)}${box(3, -1, 8, 2, 'v-tyre', 1)}${line('M-6 0H6M5 -5.500V5.500', 'v-bar')}${lit('M-7 -4.500Q-8 0 -7 4.500Q-2 6.500 1 4V-4Q-2 -6.500 -7 -4.500Z', 'v v-green')}${dot(0, 0, 3.6, 'c-hair')}`, trike: trike('v-grey'),
  ambulance: `${carBody('v-white', 40)}${line('M-6 0H4M-1 -5V5', 'v-cross')}`, police: `${carBody('v-white')}${box(-3, -7, 5, 7, 'v-blue', 1)}${box(-3, 0, 5, 7, 'v-red', 1)}`,
  fire: `${lorry('v-red', 52, 'v-red')}${line('M-22 -4H12M-22 4H12M-16 -4V4M-8 -4V4M0 -4V4M8 -4V4', 'v-ladder')}`, army: `${lorry('v-army', 46, 'v-army')}${line('M-9 -5 -7.300 -1.500H-3.500L-6.500 1 -5.300 4.700 -9 2.500 -12.700 4.700 -11.500 1 -14.500 -1.500H-10.700Z', 'v-star')}`,
  side: `<g transform="translate(0 7) scale(.35)">${sideCar('v-blue')}</g>`,
  container: lorry('v-grey', 82, 'v-orange'), rig: `${box(-9, -7, 20, 19, 'v-shade', 3)}${box(-8, -5, 6, 10, 'c-dark', 1)}${cabin(18, 'v-orange')}`, trailer: `${box(-33, -8, 62, 21, 'v-shade', 3)}${load(-33, 58, 'v-grey')}`,
  walker: `${oval(2, 3, 6, 6, 'shade')}<g class="step">${box(-4, -4.500, 8, 3, 'c-dark', 1.5)}${box(-4, 1.500, 8, 3, 'c-dark', 1.5)}</g>${lit('M-3 -6Q0 -7 3 -6V6Q0 7 -3 6Z', 'v v-you')}${dot(0, 0, 3.4, 'c-hair')}`,
  train: `${box(-102, -13, 208, 34, 'v-shade', 5)}${[-100, -33, 34].map((x) => `${box(x, -15, 65, 30, 'v v-blue', 4)}${box(x, -15, 65, 30, 'sheen', 4)}${box(x + 8, -4, 14, 8, 'v-hatch', 2)}${box(x + 34, -4, 22, 8, 'v-hatch', 2)}${line(`M${x + 3} -10H${x + 62}M${x + 3} 10H${x + 62}`, 'v-ladder')}`).join('')}${line('M90 -11Q95 0 90 11H95Q99 0 95 -11Z', 'v-glass')}${dot(98, -9, 2, 'v-head')}${dot(98, 9, 2, 'v-head')}`,
};
/** Trees and a house around each kind of road, `[x, y, size]`; the ones a sign, a lamp or a caption needs clear are left out. */
const CORNERS = [[22, 66, 15], [58, 46, 12], [104, 30, 13], [20, 214, 14], [54, 236, 17], [22, 256, 13], [98, 252, 13], [380, 66, 15], [306, 22, 12], [376, 204, 14], [386, 244, 17], [296, 254, 13]];
const VERGE = [[24, 24, 16], [66, 46, 12], [108, 18, 14], [176, 42, 13], [228, 16, 15], [292, 40, 14], [344, 20, 17], [384, 52, 12], [18, 252, 15], [68, 234, 12], [120, 256, 14], [230, 240, 13], [282, 256, 16], [336, 236, 13], [384, 254, 15]];
const WOODS = { cross: CORNERS, wide: CORNERS, ring: CORNERS, straight: VERGE, rail: VERGE.filter(([x]) => x < 190 || x > 280), highway: VERGE.filter(([x, y]) => y > 200 ? x > 130 : x > 150), lanes: VERGE.filter(([, y]) => y > 200), bridge: [...CORNERS.filter(([x]) => x < 90 || x > 330), [312, 246, 14]], slope: [] };
const CLEARED = { lights: [[30, 40], [66, 30], [104, 40], [66, 72]], police: [[30, 20], [80, 30], [340, 40], [310, 70], [380, 70]], main: [[30, 16], [90, 16]], blind: [[40, 190]] };
function surroundings(scene) {
  const taken = [...Object.entries(CLEARED).flatMap(([key, spots]) => (scene[key] ? spots : [])), ...(scene.signs ?? []).map(signSpot)];
  const free = ([x, y, r]) => taken.every(([a, b]) => Math.hypot(a - x, b - y) > r + 22);
  const roof = ['cross', 'wide', 'ring'].includes(scene.road) && !scene.police ? house(332, 14, 46, 30, 'v-brick') : '';
  return scene.road === 'slope' ? '' : `${ground}${roof}${trees(WOODS[scene.road].filter(free))}`;
}
/** A car seen from the side that drives to the left is mirrored, not upside down. */
const sideFlip = (h) => (Math.abs(h) > 90 ? ' scale(1 -1)' : '');
const placed = (kind, x, y, h) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})${kind === 'side' ? sideFlip(h) : ''}">${BODIES[kind]}</g>`;

/** Two small lamps on the side of the blinker. */
const blinker = ({ kind, signal, on = 0, off = 100, pose: { x, y, h } }, v) => (signal && v >= on && v <= off ? `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${[-1, 1].flatMap((end) => [['left', -7], ['right', 7]].map(([side, across]) => (signal === side || signal === 'both' ? dot(end * (LENGTHS[kind] / 2 - 3), across, 10, 'glow-amber blink') + dot(end * (LENGTHS[kind] / 2 - 4), across, 2.4, 'v-lamp') : ''))).join('')}</g>` : '');
/** Where the trailer of a turning lorry will pass. */
const sweepArt = ({ way }) => Array.from({ length: 14 }, (_, i) => { const { x, y, h } = trailerAt(way, 0.04 + i * 0.045); return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${box(-33, -9.5, 58, 19, 'sweep', 2)}</g>`; }).join('');
/** Headlamps of whoever is on the move, brake lamps of whoever stands, white lamps at the back of whoever reverses. */
const DARK = ['walker', 'bike', 'train'];
const SINGLE = ['moto', 'youMoto', 'youTrike', 'trike'];
const lampGlow = ({ kind, held, backwards, pose: { x, y, h } }) => {
  if (DARK.includes(kind)) return '';
  if (kind === 'side') return held ? `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})${sideFlip(h)} translate(0 7) scale(.35)">${dot(-58, -30, 26, 'glow-red')}</g>` : '';
  const spread = SINGLE.includes(kind) ? 0 : 5.500;
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${held || backwards ? [-spread, spread].map((across) => dot(-LENGTHS[kind] / 2, across, 8, held ? 'glow-red' : 'glow-white')).join('') : beams(LENGTHS[kind], spread)}</g>`;
};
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
const signSpot = ([at, second, third]) => (third ? [at, second, third] : [...SIGN_SPOT[at], second]);
/** Signs without the round top the gloss lies on. */
const POINTED = ['yield', 'main', 'mainLeft', 'mainRight'];
const signArt = (sign) => { const [x, y, kind] = signSpot(sign); return `${oval(x + 5, y + 7, 15, 13, 'shade')}<g transform="translate(${x} ${y})">${SIGNS[kind]}${POINTED.includes(kind) ? '' : '<path d="M-11 -8Q0 -15 11 -8Q0 -4 -11 -8Z" class="v-glint"/>'}</g>`; };

/** The three lamps over the lanes of a road, left to right for those who face them. */
const LAMP_WAYS = [180, -90, 0];
const lampArt = (lamps) => `${box(16, 14, 100, 42, 'l-case', 8)}${lamps.map((colour, i) => `<g transform="translate(${36 + i * 30} 35)">${dot(0, 0, 22, `glow-${colour}`)}${dot(0, 0, 13, `l-${colour}`)}<path d="M-7 0H3M0 -5 6 0 0 5" class="l-arrow" transform="rotate(${LAMP_WAYS[i]})"/></g>`).join('')}${text(66, 74, lamps.map((c) => (c === 'red' ? 'đỏ' : 'xanh')).join(' · '), 'on-grass b', 'middle')}`;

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

const OWN = { moto: 'youMoto', trike: 'youTrike' };
function sceneFig(scene, v, ride) {
  const movers = frame(scene, v).map((m) => (m.kind === 'you' && ride ? { ...m, kind: OWN[ride] } : m));
  const running = movers.filter((m) => !m.waits && m.f < 1);
  const ways = scene.moments ? '' : movers.map((m) => wayArt(m.way, running.includes(m) ? 'on' : 'off')).join('');
  const blind = scene.blind ? movers.filter((m) => m.kind === 'container').map(({ pose: { x, y } }) => `${line(`M${n1(x + 34)} ${y - 10}L${n1(x - 30)} ${y - 46}H${n1(x + 20)}ZM${n1(x - 42)} ${y - 12}h-40v24h40Z`, 'blind')}`).join('') : '';
  return `${surroundings(scene)}${ROAD_ART[scene.road](scene, v)}${movers.filter((m) => m.trailer).map(sweepArt).join('')}${blind}${scene.blind ? text(12, 186, 'vùng vàng: điểm mù của xe dài', 'on-grass b') : ''}${ways}${(scene.ways ?? []).map(exitArt).join('')}${scene.rope ? line(`M${scene.rope[0]} 158H${scene.rope[1]}`, 'rope') : ''}${(scene.parked ?? []).map(parkedArt).join('')}
    ${movers.map(lampGlow).join('')}${movers.map((m) => (m.trailer ? placed('trailer', m.trailer.x, m.trailer.y, m.trailer.h) : '') + placed(m.kind, m.pose.x, m.pose.y, m.pose.h) + blinker(m, v)).join('')}${scene.road === 'slope' ? '' : cloudShade}${grade}
    ${(scene.signs ?? []).map(signArt).join('')}${scene.lights ? lampArt(scene.lights.W) : ''}${scene.police ? officer(scene.police) : ''}
    ${movers.filter((m) => (m.waits || scene.moments) && inView(m.pose)).map((m) => label({ ...m, name: (m.stay ? '✕ ' : '') + m.name }, m.pose, m.stay ? 'c-badtext b' : '', scene.road)).join('')}
    ${movers.filter((m) => m.trailer).map(() => text(8, 22, 'vùng vàng:', 'on-grass b') + text(8, 40, 'thùng xe quét qua', 'on-grass b')).join('')}${scene.main ? box(8, 11, 20, 8, 'r-legend', 2) + text(34, 20, 'đường ưu tiên', 'on-grass b') : ''}`;
}

/** The figures drawn from the road situations, one per set of scenes. */
export const SCENE_FIGURES = Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, ({ v = 0, opt, ride }) => sceneFig(scenes[opt], v, ride)]));
