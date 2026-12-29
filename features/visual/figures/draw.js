/** SVG pieces shared by the figures of Học bằng hình; every figure is the inside of a 400×270 drawing. */
export const text = (x, y, words, cls = '', anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${words}</text>`;
export const box = (x, y, w, h, cls, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
export const dot = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
export const oval = (x, y, rx, ry, cls) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${cls}"/>`;
export const line = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;
export const arrow = (x, y, angle, cls = 'c-ink') => `<path d="M-6 -5 6 0 -6 5Z" class="${cls}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
export const RAD = Math.PI / 180;
export const n1 = (value) => Number(value.toFixed(1));
/** A round bar along `d`, lit from above: shaded at the edges, bright along the middle. */
export const tube = (d, cls) => `<g class="tube ${cls}"><path d="${d}"/><path d="${d}" class="edge"/><path d="${d}" class="core"/><path d="${d}" class="shine"/></g>`;
const round = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0Z`;
export const ring = (x, y, r, cls) => tube(round(x, y, r), cls);
/** The same shape again with light on top of its colour. */
export const lit = (d, cls, light = 'sheen') => line(d, cls) + line(d, light);
/** The room behind a cut-away part: light on the wall, a darker floor. */
export const studio = `${box(0, 0, 400, 270, 'studio', 0)}${box(0, 200, 400, 70, 'studio-floor', 0)}`;
export const shadow = (x, y, rx, ry) => oval(x, y, rx, ry, 'shade');
/** Colour grading over a whole scene: warm in the middle, darker towards the corners. */
export const grade = box(0, 0, 400, 270, 'grade', 0);

const SPOKES = [0, 72, 144, 216, 288];
/** A road wheel seen from the side, turned by `angle`; `heat` (0 to 1) is how much its brake disc glows. */
export const wheel = (x, y, r, angle = 0, heat = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(r) / 13})">${dot(0, 0, 13, 'c-tyre')}${dot(0, 0, 9, 'w-well')}${dot(0, 0, 7.5, 'w-disc')}${heat > 0 ? `<circle r="7.5" class="w-heat" opacity="${n1(heat)}"/>` : ''}<g transform="rotate(${n1(angle)})">${SPOKES.map((a) => `<path d="M-1.6 0 -1 -8.6H1L1.6 0Z" class="w-spoke" transform="rotate(${a})"/>`).join('')}</g><circle r="8.8" class="w-lip"/>${dot(0, 0, 2.2, 'w-hub')}</g>`;

const SIDE = 'M-60 -16V-27Q-59 -34 -50 -36L-38 -38Q-28 -52 -16 -54H10Q20 -53 34 -39L52 -35Q61 -32 61 -24V-15Q61 -12 57 -12H52A15 15 0 0 0 22 -12H-20A15 15 0 0 0 -50 -12H-56Q-60 -12 -60 -16Z';
/** The body of a car from the side, nose to the right, 121 long, standing on y 0; `brake` lights its tail lamp, `lamps` its headlamp. */
export const sideBody = (cls, { brake = false, lamps = false } = {}) => `${line('M-50 -12A15 15 0 0 1 -20 -12ZM22 -12A15 15 0 0 1 52 -12Z', 'w-arch')}${lit(SIDE, `v ${cls}`, 'gloss')}${line('M-34 -38Q-26 -49 -16 -50.500H-4V-38ZM0 -50.500H9Q17 -49.500 28 -38H0Z', 'v-glass')}${line('M-24 -38 -16 -50.500H-11L-19 -38ZM8 -38 14 -48 18 -46 13 -38Z', 'v-glint')}
  ${line('M-2 -51V-15M30 -38 28 -28M-56 -27H56', 'v-seam')}${box(-17, -33, 7, 1.8, 'v-seam', 1)}${box(6, -33, 7, 1.8, 'v-seam', 1)}${line('M-18 -14H21', 'v-sill')}${line('M54 -33Q60 -31 60.500 -26L52 -27Z', 'v-head')}${line('M-59.500 -31Q-58 -34 -53 -35L-54 -27H-60Z', 'v-tail')}${line('M26 -39Q26 -44 31 -43L32 -38Z', `v ${cls}`)}
  ${brake ? dot(-58, -30, 16, 'glow-red') : ''}${lamps ? `${dot(58, -29, 12, 'glow-white')}${line('M58 -31 150 -44V-2L58 -27Z', 'beam')}` : ''}`;
/** A whole car from the side whose wheels have rolled `angle` degrees. */
export const sideCar = (cls, { angle = 0, heat = 0, ...lights } = {}) => `${shadow(0, 0, 66, 5)}${sideBody(cls, lights)}${wheel(-35, -13, 13, angle, heat)}${wheel(37, -13, 13, angle, heat)}`;
/** Degrees a wheel of radius `r` turns over `distance`. */
export const rolled = (distance, r) => (distance / r) / RAD;

/** Bodies seen from above, nose to the right, middle at 0 0; their light falls from the top of the drawing. */
const under = (long, wide) => box(-long / 2 - 1, -wide / 2 + 1.5, long + 4, wide + 2.5, 'v-shade', 5);
const lampsOf = (long, wide) => `${box(long / 2 - 3.2, -wide / 2 + 1, 2.6, 3.4, 'v-head', 1.2)}${box(long / 2 - 3.2, wide / 2 - 4.4, 2.6, 3.4, 'v-head', 1.2)}${box(-long / 2 + 0.4, -wide / 2 + 1, 1.8, 3.6, 'v-tail', 0.8)}${box(-long / 2 + 0.4, wide / 2 - 4.6, 1.8, 3.6, 'v-tail', 0.8)}`;
const tyresAt = (xs, wide) => xs.map((x) => box(x - 3, -wide / 2 - 0.7, 6, 2.4, 'v-tyre', 1) + box(x - 3, wide / 2 - 1.7, 6, 2.4, 'v-tyre', 1)).join('');
export const body = (long, wide, cls) => `${under(long, wide)}${tyresAt([-long / 2 + 8, long / 2 - 8], wide)}${box(-long / 2, -wide / 2, long, wide, `v ${cls}`, 5)}${box(-long / 2, -wide / 2, long, wide, 'sheen', 5)}`;
export function carBody(cls, long = 34, open = false) {
  const [nose, tail] = [long / 2, -long / 2];
  const shell = `M${tail} -5Q${tail} -8.300 ${tail + 4} -8.500H${nose - 7}Q${nose} -8 ${nose} -4V4Q${nose} 8 ${nose - 7} 8.500H${tail + 4}Q${tail} 8.300 ${tail} 5Z`;
  return `${under(long, 17)}${tyresAt([tail + 7, nose - 8], 17)}${lit(shell, `v ${cls}`)}${line(`M${nose - 13} -9.500h2.500v2h-2ZM${nose - 13} 9.500h2.500v-2h-2Z`, `v ${cls}`)}
    ${line(`M${nose - 9} -5.500Q${nose - 7} 0 ${nose - 9} 5.500L${nose - 14} 4.800V-4.800ZM${tail + 4} -5Q${tail + 3} 0 ${tail + 4} 5L${tail + 8} 4.300V-4.300ZM${tail + 9} -6.900H${nose - 13}L${nose - 15} -5.600H${tail + 9}ZM${tail + 9} 6.900H${nose - 13}L${nose - 15} 5.600H${tail + 9}Z`, 'v-glass')}
    ${line(`M${nose - 9.5} -4.500 ${nose - 11.5} 1 ${nose - 13} 1 ${nose - 12} -4.500Z`, 'v-glint')}${open ? '' : box(tail + 9, -4.6, long - 24, 3, 'v-glint', 1.5)}${line(`M${nose - 7} -5 ${nose - 2} -4M${nose - 7} 5 ${nose - 2} 4`, 'v-seam')}${lampsOf(long, 17)}`;
}
const helmet = (x, cls) => `${dot(x, 0, 3.9, `v ${cls}`)}${dot(x, 0, 3.9, 'sheen')}${line(`M${x + 1.4} -2.800Q${x + 4.4} 0 ${x + 1.4} 2.800Z`, 'v-glass')}`;
export const rider = (long, cls) => `${box(-long / 2, -3, long + 2, 8, 'v-shade', 4)}${box(-long / 2, -1.5, 8, 3, 'v-tyre', 1.5)}${box(long / 2 - 8, -1.5, 8, 3, 'v-tyre', 1.5)}${lit(`M${-long / 2 + 3} -2.500H4L${long / 2 - 4} -1.500V1.500L4 2.500H${-long / 2 + 3}Z`, `v ${cls}`)}${line('M7 -6.500Q5 -3 7 0T7 6.500', 'v-bar')}${tube('M-3 -5.500 4 -6.500M-3 5.500 4 6.500', 'v-arm')}${lit('M-7 -5Q-8 0 -7 5Q-2 7 1 4.500V-4.500Q-2 -7 -7 -5Z', `v ${cls}`)}${helmet(0.5, 'v-white')}${dot(long / 2 - 0.8, 0, 1.3, 'v-head')}${box(-long / 2 - 0.4, -1.4, 1.6, 2.8, 'v-tail', 0.8)}`;
export const trike = (cls) => `${box(-14, -10, 31, 23, 'v-shade', 5)}${box(8, -2, 8, 4, 'v-tyre', 1.5)}${box(-12, -11, 9, 5, 'v-tyre', 1.5)}${box(-12, 6, 9, 5, 'v-tyre', 1.5)}${lit('M-13 -7H-1L9 -3V3L-1 7H-13Z', `v ${cls}`)}${line('M-11 -5H-7V5H-11Z', 'v-seam')}${line('M5 -7V7', 'v-bar')}${tube('M-4 -5 4 -6.500M-4 5 4 6.500', 'v-arm')}${helmet(-3, 'v-white')}${dot(14.5, 0, 1.4, 'v-head')}${box(-13.6, -6, 1.6, 3, 'v-tail', 0.8)}${box(-13.6, 3, 1.6, 3, 'v-tail', 0.8)}`;
/** The learner's own vehicle by the lesson's `ride`: a car unless it says otherwise. */
export const RIDES = { car: carBody('v-you'), moto: rider(24, 'v-you'), trike: trike('v-you') };
export const beams = (long, across = 5) => [-across, across].map((y) => line(`M${long / 2 - 1} ${y - 1}L${long / 2 + 46} ${y - 11}V${y + 11}L${long / 2 - 1} ${y + 1}Z`, 'beam')).join('');
