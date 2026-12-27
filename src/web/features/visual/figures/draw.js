/** SVG pieces shared by the figures of Học bằng hình; every figure is the inside of a 400×270 drawing. */
export const text = (x, y, words, cls = '', anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${words}</text>`;
export const box = (x, y, w, h, cls, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
export const dot = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
export const line = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;
export const arrow = (x, y, angle, cls = 'c-ink') => `<path d="M-6 -5 6 0 -6 5Z" class="${cls}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
export const RAD = Math.PI / 180;
export const n1 = (value) => Number(value.toFixed(1));
/** Bodies seen from above, nose to the right, middle at 0 0. */
export const body = (long, wide, cls) => box(-long / 2, -wide / 2, long, wide, `v ${cls}`, 5);
export const glass = (long, wide) => box(long / 2 - 13, -wide / 2 + 2.5, 5, wide - 5, 'v-glass', 1.5) + box(-long / 2 + 5, -wide / 2 + 3, 4, wide - 6, 'v-glass', 1.5);
export const carBody = (cls, long = 34) => `${body(long, 17, cls)}${glass(long, 17)}`;
export const rider = (long, cls) => `${box(-long / 2, -2.5, long, 5, 'v v-tyre', 2.5)}${box(-6, -6, 9, 12, `v ${cls}`, 4)}${dot(1, 0, 4, 'v v-skin')}${line('M7 -7V7', 'v-bar')}`;
export const trike = (cls) => `${box(8, -2, 7, 4, 'v v-tyre', 1.5)}${box(-12, -11, 9, 5, 'v v-tyre', 1.5)}${box(-12, 6, 9, 5, 'v v-tyre', 1.5)}${line('M-13 -7H-1L9 -3V3L-1 7H-13Z', `v ${cls}`)}${dot(-3, 0, 4, 'v v-skin')}${line('M5 -7V7', 'v-bar')}`;
/** The learner's own vehicle by the lesson's `ride`: a car unless it says otherwise. */
export const RIDES = { car: carBody('v-you'), moto: rider(24, 'v-you'), trike: trike('v-you') };
