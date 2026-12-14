import { esc } from '../../core/presentation/format.js';
import { samplePath } from './business/course.js';

const KERB = '#c8302a';
const YELLOW = '#f0c419';
const ARROW_EVERY = 30;
const ARROW_SPAN = 2;
const ARROW_BEND = 5;
const ARROW_CLEAR = 1.6;
const GEAR_CLEAR = 4;
/** The three gear plates, told apart by a white mark on the blue square: arrow up, arrow down, a slash. */
const GEAR_SIGNS = { gearUp: 'm0 .4 v-.8 m-.3 .3 l.3 -.3 .3 .3', gearDown: 'm0 -.4 v.8 m-.3 -.3 l.3 .3 .3 -.3', gearEnd: 'm-.4 .4 l.8 -.8' };
const ROAD_TEXT_WIDTH = 3.8;
const GLYPH_WIDTH = 0.72;
const n = (v) => Number(v.toFixed(2));
const segment = ([x1, y1, x2, y2], colour, width) => `<path d="M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}" stroke="${colour}" stroke-width="${width}"/>`;
const rect = ([a, b, c, e], attrs) => `<rect x="${n(a)}" y="${n(b)}" width="${n(c - a)}" height="${n(e - b)}" ${attrs}/>`;

/** One sign glyph centred on (x, y): red octagon stop, warning triangle, blue round mandatory, blue square P, red crossbuck, small blue gear plate with its mark. */
function signGlyph(x, y, kind) {
  if (kind === 'stop') return `<path d="${Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return `${i ? 'L' : 'M'}${n(x + Math.cos(a) * 1.3)} ${n(y + Math.sin(a) * 1.3)}`; }).join(' ')}Z" fill="#d8231a" stroke="#fff" stroke-width=".25"/>`;
  if (kind === 'straight') return `<circle cx="${n(x)}" cy="${n(y)}" r="1.3" fill="#1f5fb0" stroke="#fff" stroke-width=".25"/><path d="M${n(x)} ${n(y + 0.8)} v-1.5 m-.6 .6 l.6 -.6 .6 .6" stroke="#fff" stroke-width=".3" fill="none"/>`;
  if (kind === 'parking') return `<rect x="${n(x - 1.2)}" y="${n(y - 1.2)}" width="2.4" height="2.4" fill="#1f5fb0" stroke="#fff" stroke-width=".25"/><text x="${n(x)}" y="${n(y + 0.8)}" font-size="2" font-weight="900" fill="#fff" text-anchor="middle">P</text>`;
  if (kind === 'railCross') return `<path d="M${n(x - 1.2)} ${n(y - 1.2)} l2.4 2.4 M${n(x + 1.2)} ${n(y - 1.2)} l-2.4 2.4" stroke="#d8231a" stroke-width=".6"/>`;
  if (GEAR_SIGNS[kind]) return `<rect x="${n(x - 0.6)}" y="${n(y - 0.6)}" width="1.2" height="1.2" fill="var(--sign)"/><path d="M${n(x)} ${n(y)} ${GEAR_SIGNS[kind]}" stroke="#fff" stroke-width=".16" fill="none"/>`;
  return `<path d="M${n(x)} ${n(y - 1.4)} l1.4 2.5 h-2.8z" fill="#f6c90e" stroke="#d8231a" stroke-width=".35"/>`;
}

export const hazardGlyph = (x, y) => `<path d="M${n(x)} ${n(y - 1.6)} l1.6 1.6 -1.6 1.6 -1.6 -1.6z" fill="var(--hazard)" stroke="#111" stroke-width=".3"/>`;

const unitNormal = (p, q) => {
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [-(q[1] - p[1]) / length, (q[0] - p[0]) / length];
};

/** The offset of a road edge at point `i` per metre of width: the mitred normal, so a right-angle bend keeps square corners (capped at twice the width on hairpins). */
function miter(pts, i) {
  const last = pts.length - 1;
  const before = unitNormal(pts[Math.max(i - 1, 0)], pts[Math.max(i, 1)]);
  const after = unitNormal(pts[Math.min(i, last - 1)], pts[Math.min(i + 1, last)]);
  const sum = [before[0] + after[0], before[1] + after[1]];
  const scale = 2 / Math.max(sum[0] ** 2 + sum[1] ** 2, 1);
  return [sum[0] * scale, sum[1] * scale];
}

function roadsSvg(roads, half) {
  const shapes = roads.map(({ pts, ext }) => {
    const normals = pts.map((_, i) => miter(pts, i));
    const at = (i, offset) => `${n(pts[i][0] + normals[i][0] * offset)} ${n(pts[i][1] + normals[i][1] * offset)}`;
    const outline = `M${pts.map((_, i) => at(i, -(half + ext[i]))).join(' L')} L${pts.map((_, i) => at(i, half)).reverse().join(' L')}Z`;
    const runs = [];
    let run = [];
    pts.forEach((_, i) => {
      if (ext[i] > half * 1.8) run.push(at(i, -half));
      else { if (run.length > 1) runs.push(run); run = []; }
    });
    if (run.length > 1) runs.push(run);
    return { outline, dash: runs.map((r) => `M${r.join(' L')}`).join(' ') };
  });
  return shapes.map((s) => `<path d="${s.outline}" fill="var(--paint)" stroke="var(--paint)" stroke-width=".4" stroke-linejoin="round"/>`).join('')
    + shapes.map((s) => `<path d="${s.outline}" fill="var(--asphalt)"/>`).join('')
    + shapes.map((s) => `<path d="${s.dash}" fill="none" stroke="var(--paint)" stroke-width=".12" stroke-dasharray="3 3"/>`).join('');
}

const heading = ([x, y], [x2, y2]) => (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
const turn = (a, b) => Math.abs(((b - a + 540) % 360) - 180);

const inside = ([x, y], [a, b, c, e]) => x > a - ARROW_CLEAR && x < c + ARROW_CLEAR && y > b - ARROW_CLEAR && y < e + ARROW_CLEAR;

const bounds = ([x1, y1, x2, y2]) => [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];

/** The box a start line sweeps when moved `reach` m along its normal both ways: where the car stands at a card's first step. */
function approach([x1, y1, x2, y2], reach) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [dx, dy] = [((y1 - y2) / length) * reach, ((x2 - x1) / length) * reach];
  return [Math.min(x1, x2) - Math.abs(dx), Math.min(y1, y2) - Math.abs(dy), Math.max(x1, x2) + Math.abs(dx), Math.max(y1, y2) + Math.abs(dy)];
}

/** The box [x0, y0, x1, y1] of a road lettering as drawn: its text at `GLYPH_WIDTH` em a letter, at most `ROAD_TEXT_WIDTH × size` long, turned by `deg`. */
export function letteringBox({ text, at: [x, y], size, deg }) {
  const long = Math.min(text.length * GLYPH_WIDTH, ROAD_TEXT_WIDTH) * size;
  const [c, s] = [Math.abs(Math.cos((deg * Math.PI) / 180)), Math.abs(Math.sin((deg * Math.PI) / 180))];
  const [hx, hy] = [(c * long + s * size) / 2, (s * long + c * size) / 2];
  return [x - hx, y - hy, x + hx, y + hy];
}

/** Does the chevron at `p`, pointing `ahead` degrees, sit where a car of `length` m stands nose at gear `sign` on `straight` (within a lane of that road, from `length` + 4 m behind the sign to 4 m past it), so the car and the ±2 m chevron keep 2 m apart? */
function underGearCar([x1, y1, x2, y2], sign, p, ahead, length, lane) {
  const road = Math.hypot(x2 - x1, y2 - y1);
  const off = Math.abs(((p[0] - x1) * (y2 - y1) - (p[1] - y1) * (x2 - x1)) / road);
  const d = (sign.x - p[0]) * Math.cos((ahead * Math.PI) / 180) + (sign.y - p[1]) * Math.sin((ahead * Math.PI) / 180);
  return off < lane && d > -GEAR_CLEAR && d < length + GEAR_CLEAR;
}

/** A chevron every `ARROW_EVERY` points of the route, skipped where the route bends under the glyph (it would read as a 7 or an L), where the glyph would touch a crossroads box, a zebra crossing, a road lettering, an exercise line (stop, finish, exit) or a start line with one car length either side of it, or where a car standing nose at a gear sign of a `straight` exercise would come within 2 m of it. */
function arrowsSvg(route, course) {
  const { exercises, car, texts, signs, lanes } = course;
  const gearSigns = exercises.filter((e) => e.straight).flatMap((e) => signs.filter((s) => s.no === e.no && GEAR_SIGNS[s.kind]).map((s) => [e.straight, s]));
  const paint = [...texts.map(letteringBox), ...exercises.flatMap((e) => [...(e.box ? [e.box] : []), ...(e.crosswalk ?? []), ...(e.lines.start ? [approach(e.lines.start, car.length)] : []), ...[...(e.lines.stop ?? []), e.lines.finish, e.lines.exit].filter(Boolean).map(bounds)])];
  const out = [];
  for (let i = ARROW_EVERY; i < route.length - ARROW_SPAN; i += ARROW_EVERY) {
    const ahead = heading(route[i], route[i + ARROW_SPAN]);
    const tail = [route[i][0] - 1.6 * Math.cos((ahead * Math.PI) / 180), route[i][1] - 1.6 * Math.sin((ahead * Math.PI) / 180)];
    if (turn(heading(route[i - ARROW_SPAN], route[i]), ahead) > ARROW_BEND || paint.some((r) => inside(route[i], r) || inside(tail, r))) continue;
    if (gearSigns.some(([straight, s]) => underGearCar(straight, s, route[i], ahead, car.length, lanes.width))) continue;
    out.push(`<path transform="translate(${n(route[i][0])} ${n(route[i][1])}) rotate(${n(ahead)})" d="M-1.6 -1.3 0 0 -1.6 1.3" stroke="var(--paint)" stroke-width=".7" fill="none"/>`);
  }
  return out.join('');
}

function parkingSvg(e) {
  const kerbs = [e.backup, ...(e.pockets ?? []), ...e.bays].filter(Boolean).map((r) => rect(r, `fill="var(--asphalt)" stroke="${KERB}" stroke-width=".3"`)).join('');
  return { kerbs, lines: e.bays.map((bay, i) => `<path d="M${n(bay[0])} ${n(bay[1])} V${n(bay[3])} H${n(bay[2])} V${n(bay[1])}" fill="none" stroke="${YELLOW}" stroke-width=".12"/>${segment(e.lines.park[i], YELLOW, 0.12)}${i === e.examBay ? rect([bay[0] + 0.15, bay[1] + 0.15, bay[2] - 0.15, bay[3] - 0.15], 'fill="none" stroke="var(--hazard)" stroke-width=".3"') : ''}`).join('') };
}

function slopeSvg({ foot, dir, up, top, down, grade, width }) {
  const length = up + top + down;
  const [x2, y2] = [foot[0] + dir[0] * length, foot[1] + dir[1] * length];
  const across = [Math.abs(dir[1]) * (width / 2), Math.abs(dir[0]) * (width / 2)];
  const box = [Math.min(foot[0], x2) - across[0], Math.min(foot[1], y2) - across[1], Math.max(foot[0], x2) + across[0], Math.max(foot[1], y2) + across[1]];
  const gradient = `<linearGradient id="slope" x2="${Math.abs(dir[0])}" y2="${Math.abs(dir[1])}"><stop offset="0" stop-color="var(--asphalt)"/><stop offset=".45" stop-color="var(--slope)"/><stop offset=".6" stop-color="var(--slope)"/><stop offset="1" stop-color="var(--asphalt)"/></linearGradient>`;
  return `<defs>${gradient}</defs>${rect(box, 'fill="url(#slope)" opacity=".55"')}<text x="${n(dir[0] ? (dir[0] < 0 ? box[0] : box[2]) : box[0] - 1)}" y="${n(dir[0] ? box[1] - 1 : (box[1] + box[3]) / 2)}" class="c-label" text-anchor="${dir[0] < 0 ? 'start' : 'end'}">Dốc ${Math.round(grade * 100)}%</text>`;
}

function exerciseSvg(e, first) {
  const { lines } = e;
  const start = !lines.start ? '' : e.yellow ? segment(lines.start, YELLOW, 0.3) : first ? segment(lines.start, 'var(--paint)', 0.2) : '';
  const white = [...(lines.stop ?? []), lines.finish, lines.exit].filter(Boolean).map((l) => segment(l, 'var(--paint)', 0.2)).join('');
  const tracks = (lines.track ?? []).map((l) => segment(l, 'var(--paint)', 0.08)).join('');
  const crosswalk = (e.crosswalk ?? []).map((r) => rect(r, 'fill="var(--paint)"')).join('');
  const lights = (e.lights ?? []).map(({ at }) => `<circle class="light" cx="${n(at[0])}" cy="${n(at[1])}" r=".7" fill="var(--light-red)" stroke="#111" stroke-width=".15"/>`).join('');
  const rails = e.rails ? `${rect(e.deck, 'fill="var(--rail-bed)"')}${e.rails.map((l) => segment(l, 'var(--rail)', 0.12)).join('')}` : '';
  return `${e.slope ? slopeSvg(e.slope) : ''}${start}${white}${tracks}${crosswalk}${lights}${rails}`;
}

/** The whole course from above, drawn from course.json and the sampled roads (`services.sim.roads`); colours follow the theme. */
export function courseSvg(course, roads, label) {
  const [W, H] = course.size;
  const half = course.lanes.width / 2;
  const parking = course.exercises.filter((e) => e.bays).map(parkingSvg);
  const trees = course.scenery.trees.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="2.6" fill="var(--tree)"/>`).join('');
  const buildings = course.scenery.buildings.map(({ at, size }) => `<rect x="${n(at[0] - size[0] / 2)}" y="${n(at[1] - size[1] / 2)}" width="${n(size[0])}" height="${n(size[1])}" rx="1.5" fill="var(--building)"/>`).join('');
  const texts = course.texts.map(({ text, at, size, deg }) => `<text x="${n(at[0])}" y="${n(at[1])}" font-size="${n(Math.min(size, (size * ROAD_TEXT_WIDTH) / (text.length * GLYPH_WIDTH)))}" font-weight="800" fill="var(--paint)" text-anchor="middle" dominant-baseline="middle" transform="rotate(${n(-deg)} ${n(at[0])} ${n(at[1])})">${esc(text)}</text>`).join('');
  return `<svg class="course" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
    <rect width="${W}" height="${H}" fill="var(--grass)"/>${trees}${buildings}
    ${roadsSvg(roads, half)}
    ${parking.map((p) => p.kerbs).join('')}${course.open.map((r) => rect(r, 'fill="var(--asphalt)"')).join('')}${parking.map((p) => p.lines).join('')}
    ${course.exercises.map((e) => exerciseSvg(e, e.no === course.order[0])).join('')}${texts}
    ${course.hazards.map(({ at }) => hazardGlyph(at[0], at[1])).join('')}
    ${course.signs.map(({ x, y, kind }) => signGlyph(x, y, kind)).join('')}
    <g class="arrows">${arrowsSvg(roads[0].pts, course)}</g>
  </svg>`;
}

/** The `pathLength` that makes a gate's .6/.4 dash (style.css) start and end on a dash: k dashes and k − 1 gaps, k ≥ 2, about a metre each. */
export function gateLength(d) {
  const pts = samplePath(d, 0.1);
  const length = pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i][0], y - pts[i][1]), 0);
  return Math.max(2, Math.round(length + 0.4)) - 0.4;
}

/** A drawn course from above (sân xe mô tô: boundary lines, obstacle bars, bump strips; sân hình: limit lines, gates, cọc chuẩn, class `figure`), from course.json's marks, with its labels (start line, entry, exit, the name under each shape); a label smaller than the largest (the shape names) is `minor`. */
export function marksSvg(course, label) {
  const [W, H] = course.size;
  const largest = Math.max(...course.texts.map((t) => t.size));
  const labels = course.texts.map(({ text, at, size }) => `<text class="mk-text${size < largest ? ' minor' : ''}" x="${n(at[0])}" y="${n(at[1])}" font-size="${n(size)}" text-anchor="middle" dominant-baseline="middle">${esc(text)}</text>`).join('');
  const mark = ({ kind, d }) => `<path class="mk-${kind}" d="${esc(d)}"${kind === 'gate' ? ` pathLength="${n(gateLength(d))}"` : ''}/>`;
  return `<svg class="course ${course.kind === 'figure' ? 'figure' : 'moto'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><rect width="${W}" height="${H}" fill="var(--asphalt)"/>${course.marks.map(mark).join('')}${labels}</svg>`;
}

/** The least height in px a label on a sân hình figure is drawn at, so a learner still reads it on Sơ đồ sân of a long course. */
export const MIN_LABEL = 9;

/** The least a cọc chuẩn is drawn across, in px, so a learner still sees it on Sơ đồ sân of a long course. */
export const MIN_POLE = 6;

/**
 * Draw each label of every sân hình figure under `root` that would render under MIN_LABEL px tall at the figure's current width at MIN_LABEL px
 * (its own size otherwise), and mark each cọc chuẩn drawn under MIN_POLE px across `tiny` with a stroke (style.css: its own colour, px wide
 * whatever the scale) that brings it to MIN_POLE px.
 */
export function fitLabels(root) {
  for (const svg of root.querySelectorAll('svg.figure')) {
    const scale = svg.clientWidth / svg.viewBox.baseVal.width;
    for (const text of svg.querySelectorAll('.mk-text')) text.style.fontSize = Number(text.getAttribute('font-size')) * scale < MIN_LABEL ? `${MIN_LABEL / scale}px` : '';
    for (const pole of svg.querySelectorAll('.mk-pole')) {
      const across = pole.getBBox().width * scale;
      pole.classList.toggle('tiny', across < MIN_POLE);
      pole.style.strokeWidth = across < MIN_POLE ? `${MIN_POLE - across}px` : '';
    }
  }
}

/** Where the car glyph sits: its centre and heading (radians) as an SVG transform. */
export const poseTransform = ({ x, y, h }) => `translate(${n(x)} ${n(y)}) rotate(${n((h * 180) / Math.PI)})`;

/** The exam car from above, nose along +x: body, glass, four tyres; `.car` is moved by its transform. */
export function carGlyph(car, pose) {
  const [l, w, a, t] = [car.length / 2, car.width / 2, car.wheelbase / 2, car.track / 2];
  const tyres = [[a, -t], [a, t], [-a, -t], [-a, t]].map(([x, y]) => `<rect x="${n(x - 0.33)}" y="${n(y - 0.12)}" width=".66" height=".24" rx=".08" fill="var(--tyre)"/>`).join('');
  return `<g class="car" transform="${poseTransform(pose)}"><rect x="${n(-l)}" y="${n(-w)}" width="${n(2 * l)}" height="${n(2 * w)}" rx=".45" fill="var(--car)"/><rect x=".55" y="${n(-w + 0.15)}" width=".9" height="${n(2 * w - 0.3)}" rx=".2" fill="var(--glass)"/><rect x="-1.75" y="${n(-w + 0.15)}" width=".7" height="${n(2 * w - 0.3)}" rx=".2" fill="var(--glass)"/>${tyres}<path d="M${n(l - 0.3)} -.5 ${n(l)} 0 ${n(l - 0.3)} .5" fill="none" stroke="var(--paint)" stroke-width=".12"/></g>`;
}

/** The exam motorbike from above, nose along +x, about 1.9 × 0.7 m: two tyres, body, handlebar, the rider's helmet; `.car` like the car so it moves the same way. */
export function bikeGlyph(pose) {
  const tyres = [0.7, -0.7].map((x) => `<rect x="${n(x - 0.27)}" y="-.08" width=".54" height=".16" rx=".06" fill="var(--tyre)" stroke="var(--paint)" stroke-width=".05"/>`).join('');
  return `<g class="car" transform="${poseTransform(pose)}">${tyres}<rect x="-.72" y="-.22" width="1.36" height=".44" rx=".18" fill="var(--car)" stroke="var(--paint)" stroke-width=".08"/><path d="M.45 -.4 .45 .4" stroke="var(--paint)" stroke-width=".12" stroke-linecap="round"/><path d="M.66 -.2 .98 0 .66 .2" fill="var(--paint)"/><circle cx="-.3" r=".24" fill="var(--glass)" stroke="var(--paint)" stroke-width=".07"/></g>`;
}

/** Xe ba bánh thi from above, nose along +x, `length` × `width` m: one front tyre, two rear tyres, body, the rider's helmet; `.car` like the car. */
export function trikeGlyph({ length, width }, pose) {
  const [l, w] = [length / 2, width / 2];
  const tyres = [[l - 0.3, 0], [-l + 0.35, -w + 0.12], [-l + 0.35, w - 0.12]].map(([x, y]) => `<rect x="${n(x - 0.25)}" y="${n(y - 0.08)}" width=".5" height=".16" rx=".06" fill="var(--tyre)" stroke="var(--paint)" stroke-width=".05"/>`).join('');
  return `<g class="car" transform="${poseTransform(pose)}">${tyres}<path d="M${n(l - 0.15)} 0 L${n(-l + 0.9)} ${n(-w + 0.2)} H${n(-l + 0.1)} V${n(w - 0.2)} H${n(-l + 0.9)}Z" fill="var(--car)" stroke="var(--paint)" stroke-width=".08" stroke-linejoin="round"/><circle cx="${n(-l + 1.2)}" r=".24" fill="var(--glass)" stroke="var(--paint)" stroke-width=".07"/></g>`;
}

/** Đoàn xe thi from above: the tractor (`.car`, at `pose`) with its cab glass, and the trailer (`.trailer`, at `pose.trailer`) with its drawbar out to the coupling when the coupling lies ahead of the trailer body. */
export function trailerGlyph({ length, width, trailer }, pose) {
  const [l, w, tl, tw] = [length / 2, width / 2, trailer.length / 2, trailer.width / 2];
  const bar = trailer.tow - trailer.axle > tl ? `<path d="M${n(tl)} 0 H${n(trailer.tow - trailer.axle)}" stroke="var(--paint)" stroke-width=".14"/>` : '';
  const tractor = `<g class="car" transform="${poseTransform(pose)}"><rect x="${n(-l)}" y="${n(-w)}" width="${n(2 * l)}" height="${n(2 * w)}" rx=".35" fill="var(--car)" stroke="var(--paint)" stroke-width=".08"/><rect x="${n(l - 1.1)}" y="${n(-w + 0.15)}" width=".7" height="${n(2 * w - 0.3)}" rx=".15" fill="var(--glass)"/></g>`;
  return `${tractor}<g class="trailer" transform="${poseTransform(pose.trailer)}">${bar}<rect x="${n(-tl)}" y="${n(-tw)}" width="${n(2 * tl)}" height="${n(2 * tw)}" rx=".2" fill="var(--car)" fill-opacity=".8" stroke="var(--paint)" stroke-width=".1"/></g>`;
}

/** Mốc căn: a yellow ring on the figure (it pulses unless the learner reduces motion). */
export const markRing = ([x, y]) => `<g class="mark-ring" aria-hidden="true"><circle cx="${n(x)}" cy="${n(y)}" r="1.6" fill="none" stroke="#f0c419" stroke-width=".35"/><circle cx="${n(x)}" cy="${n(y)}" r=".35" fill="#f0c419"/></g>`;

/** The widest a Thẻ bài or Diễn tập figure of a car course or sân hình shows, width over height, unless its own frame is wider (style.css reads `--r`). */
const FIGURE_ASPECT = 1.7;

/** The course drawing cropped to `view` [x, y, width, height], with the lights green when asked, `overlay` (car, ring) drawn on top, and `--r`, the widest it may show. */
export function figureSvg(svg, [x, y, w, h], { label, light, overlay }) {
  return svg
    .replace('<svg ', `<svg style="--r:${n(Math.max(FIGURE_ASPECT, w / h))}" `)
    .replace(/viewBox="[^"]*"/, `viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}"`)
    .replace('class="course"', `class="course fig${light === 'green' ? ' lights-green' : ''}"`)
    .replace(/aria-label="[^"]*"/, `aria-label="${esc(label)}"`)
    .replace(/<\/svg>\s*$/, `${overlay}</svg>`);
}
