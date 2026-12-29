import { box, dot, line, n1, oval } from './draw.js';

/** What stands around a road, in the light of the same sun; whatever moves by itself takes its place in time from `--t` (style.css). */
const late = (i) => `style="--i:${i}"`;

const BLOBS = [[0, 0, 1], [-0.52, -0.3, 0.62], [0.5, -0.36, 0.58], [0.42, 0.45, 0.6], [-0.42, 0.48, 0.56], [-0.08, -0.08, 0.5]];
/** A tree from above: its shadow on the grass, and a crown that sways. */
const crown = ([x, y, r], i) => `${oval(x + r * 0.45, y + r * 0.55, r * 1.15, r * 0.95, 'shade')}<g transform="translate(${x} ${y})"><g class="sway" ${late(i)}>${BLOBS.map(([dx, dy, k]) => dot(n1(dx * r), n1(dy * r), n1(k * r), i % 3 === 1 ? 'n-pine' : 'n-leaf')).join('')}</g></g>`;
export const trees = (list) => list.map(crown).join('');
/** A tiled roof from above, `w`×`h`, lit on one side. */
export const house = (x, y, w, h, cls) => `${box(x + 4, y + 5, w, h, 'v-shade', 2)}${box(x, y, w, h, `n-roof ${cls}`, 1.5)}${box(x, y + h / 2, w, h / 2, 'n-dusk', 1)}${Array.from({ length: Math.floor(h / 4) - 1 }, (_, i) => line(`M${x} ${y + 4 + i * 4}H${x + w}`, 'n-tile')).join('')}${line(`M${x} ${y + h / 2}H${x + w}`, 'n-ridge')}`;
/** The shadow of a cloud passing over the ground. */
export const cloudShade = `<g class="pass">${oval(0, 60, 90, 46, 'shade soft')}${oval(70, 92, 70, 34, 'shade soft')}</g>`;
export const ground = box(0, 0, 400, 270, 'r-grass', 0);

const cloud = (x, y, k, i) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="drift" ${late(i)}>${oval(0, 0, 34, 12, 'n-cloud')}${oval(-16, 4, 24, 9, 'n-cloud')}${oval(20, 3, 26, 9, 'n-cloud')}${oval(2, -7, 18, 11, 'n-cloud')}</g></g>`;
const RANGE = 'M0 190 34 158 62 172 104 128 140 160 172 142 214 176 256 134 300 164 338 140 372 168 400 150V270H0Z';
/** Sky, sun, clouds and far hills; the hills slide by `shift` as a car passes. */
export const landscape = (shift = 0) => `${box(0, 0, 400, 270, 'r-sky', 0)}${dot(322, 52, 60, 'glow-white')}${cloud(90, 60, 1, 0)}${cloud(236, 34, 0.7, 1)}${cloud(352, 92, 0.85, 2)}<g transform="translate(${n1(-20 - shift)} 0) scale(1.25 1)">${line(RANGE, 'n-hills')}</g>`;
/** A tree from the side, standing on `y`. */
export const pine = (x, y, k, i = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${k})">${oval(2, 0, 13, 2.500, 'shade')}${box(-1.6, -9, 3.2, 10, 'n-trunk', 1)}<g class="sway foot" ${late(i)}>${line('M0 -46 9 -28H5L13 -16H7L16 -5H-16L-7 -16H-13L-5 -28H-9Z', 'n-pine')}${line('M0 -46 2 -28 0 -16 4 -5H-16L-7 -16H-13L-5 -28H-9Z', 'n-lit')}</g></g>`;
export const rain = `<g class="rain">${Array.from({ length: 46 }, (_, i) => { const [x, y] = [(i * i * 31 + i * 97) % 430, ((i * i * 17 + i * 53) % 290) - 20]; return line(`M${x} ${y}l-5 17`, 'n-rain'); }).join('')}</g>`;
