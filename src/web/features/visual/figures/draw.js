/** SVG pieces shared by the figures of Học bằng hình; every figure is the inside of a 400×270 drawing. */
export const text = (x, y, words, cls = '', anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${words}</text>`;
export const box = (x, y, w, h, cls, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
export const dot = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
export const line = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;
export const arrow = (x, y, angle, cls = 'c-ink') => `<path d="M-6 -5 6 0 -6 5Z" class="${cls}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
export const RAD = Math.PI / 180;
export const n1 = (value) => Number(value.toFixed(1));
