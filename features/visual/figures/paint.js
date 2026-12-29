import { mulberry32 } from '../../../core/business/random.js';

/** The light and the surfaces of the figures: gradients, and textures drawn once by a seeded random. style.css refers to them as url(#p-…) with a plain colour to fall back on. */
const stops = (list) => list.map(([at, colour, alpha = 1]) => `<stop offset="${at}" style="stop-color:${colour};stop-opacity:${alpha}"/>`).join('');
const linear = (id, list, to = 'x2="0" y2="1"') => `<linearGradient id="p-${id}" x1="0" y1="0" ${to}>${stops(list)}</linearGradient>`;
const radial = (id, list, at = 'cx=".5" cy=".5" r=".5"') => `<radialGradient id="p-${id}" ${at}>${stops(list)}</radialGradient>`;
/** Light from above on a rounded part whose colours follow the theme. */
const part = (name) => linear(name, [[0, `var(--c-${name}-hi)`], [0.45, `var(--c-${name})`], [1, `var(--c-${name}-lo)`]]);
const glow = (name, colour) => radial(`glow-${name}`, [[0, '#fff', 0.95], [0.18, colour, 0.85], [0.5, colour, 0.28], [1, colour, 0]]);
const ACROSS = 'x2="1" y2="0"';

const GRADIENTS = [
  ...['metal', 'block', 'dark', 'pale', 'mark', 'oil', 'cool', 'mix', 'ash'].map(part),
  radial('tyre', [[0, '#4a4542'], [0.7, '#2b2725'], [0.88, '#171514'], [1, '#3a3633']]),
  radial('rim', [[0, '#f4f6f8'], [0.55, '#b9bfc6'], [0.85, '#7d848c'], [1, '#d5dade']], 'cx=".4" cy=".35" r=".7"'),
  radial('fire', [[0, '#fff8d8'], [0.3, '#ffd257'], [0.65, '#f2762e'], [1, '#b4301c']], 'cx=".5" cy="0" r="1.1"'),
  radial('hot', [[0, '#ffe08a'], [0.4, '#f58a3c'], [1, '#c23a1e']]),
  radial('skin', [[0, '#f6cfa6'], [0.6, '#dda577'], [1, '#a96f48']], 'cx=".38" cy=".32" r=".75"'),
  linear('sky', [[0, '#4f93cd'], [0.55, '#a9d0ea'], [1, '#e8f1ee']]),
  linear('hills', [[0, '#7f9fb4'], [1, '#b5cbc9']]),
  linear('water', [[0, '#3f86ad'], [0.5, '#2c6d95'], [1, '#235a80']]),
  linear('night', [[0, '#0b1020'], [1, '#161d2b']]),
  linear('sheen', [[0, '#fff', 0.42], [0.3, '#fff', 0.1], [0.62, '#000', 0.06], [1, '#000', 0.42]]),
  linear('gloss', [[0, '#fff', 0.55], [0.3, '#fff', 0.12], [0.5, '#fff', 0], [0.52, '#000', 0.12], [1, '#000', 0.45]]),
  linear('side', [[0, '#000', 0.4], [0.3, '#fff', 0.28], [0.5, '#fff', 0], [1, '#000', 0.45]], ACROSS),
  linear('beam', [[0, '#fff6cf', 0.9], [0.35, '#ffe9a3', 0.42], [1, '#ffe9a3', 0]], ACROSS),
  radial('shadow', [[0, '#000', 0.55], [0.6, '#000', 0.3], [1, '#000', 0]]),
  radial('leaf', [[0, '#9ccb62'], [0.5, '#5a9440'], [1, '#2c5a2a']], 'cx=".36" cy=".3" r=".75"'),
  radial('pine', [[0, '#6da75e'], [0.5, '#35714a'], [1, '#173f30']], 'cx=".36" cy=".3" r=".75"'),
  radial('cloud', [[0, '#fff', 0.95], [0.6, '#fff', 0.7], [1, '#fff', 0]]),
  radial('fog', [[0, '#dfe5ea', 0.5], [1, '#dfe5ea', 0]]),
  radial('grade', [[0, '#fff3d6', 0.1], [0.62, '#1b2a3c', 0.02], [1, '#0b1626', 0.4]], 'cx=".5" cy=".42" r=".78"'),
  linear('floor', [[0, '#000', 0], [1, '#000', 0.22]]),
  radial('studio', [[0, '#fff', 0.13], [1, '#fff', 0]], 'cx=".5" cy=".35" r=".7"'),
  ...Object.entries({ red: '#ff3b25', amber: '#ffab1f', white: '#ffeeb8', green: '#4be07c' }).map(([name, colour]) => glow(name, colour)),
].join('');

const TILE = 256;
/** What each surface is made of: its base colour, the spread of its grain, and strokes laid over it `[how many, colours, length, width]`. */
const SURFACES = {
  asphalt: { base: [86, 90, 96], grain: 26, strokes: [420, ['#7d8288', '#3e4247', '#969a9e'], 1.4, 1.6] },
  grass: { base: [104, 146, 72], grain: 22, strokes: [2600, ['#7fae55', '#4f7f39', '#92bb62', '#5f9143', '#a9c56f'], 9, 1.3] },
  gravel: { base: [138, 122, 103], grain: 30, strokes: [900, ['#b7a68e', '#6f604f', '#a08f79', '#d0c2ab'], 4, 4] },
  concrete: { base: [176, 175, 168], grain: 14, strokes: [60, ['#9a988f', '#c8c6bd'], 5, 1] },
};

function texture({ base, grain, strokes: [count, colours, long, wide] }, random) {
  const canvas = document.createElement('canvas');
  canvas.width = TILE;
  canvas.height = TILE;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const pixels = pen.createImageData(TILE, TILE);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const light = (random() - 0.5) * grain;
    base.forEach((tone, k) => { pixels.data[i + k] = tone + light; });
    pixels.data[i + 3] = 255;
  }
  pen.putImageData(pixels, 0, 0);
  pen.lineCap = 'round';
  pen.lineWidth = wide;
  for (let i = 0; i < count; i += 1) {
    const [x, y, angle] = [random() * TILE, random() * TILE, random() * Math.PI * 2];
    pen.strokeStyle = colours[Math.floor(random() * colours.length)];
    pen.globalAlpha = 0.25 + random() * 0.5;
    pen.beginPath();
    for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) { pen.moveTo(x + dx, y + dy); pen.lineTo(x + dx + Math.cos(angle) * long * random(), y + dy + Math.sin(angle) * long * random()); }
    pen.stroke();
  }
  return canvas.toDataURL('image/webp', 0.85);
}
/** The id of every paint, without its `p-`. */
export const paintIds = () => [...[...GRADIENTS.matchAll(/ id="p-([\w-]+)"/g)].map(([, id]) => id), ...Object.keys(SURFACES)];
/** A surface over its plain colour, which shows until the texture is decoded; none at all where no canvas can be drawn, so style.css falls back. */
function surface(name, look, i) {
  const href = texture(look, mulberry32(i + 1));
  return href ? `<pattern id="p-${name}" width="110" height="110" patternUnits="userSpaceOnUse"><rect width="110" height="110" style="fill:rgb(${look.base})"/><image width="110" height="110" href="${href}"/></pattern>` : '';
}

/** Put the paints in the page, once. */
export function layPaints() {
  if (document.getElementById('visual-paints')) return;
  document.body.insertAdjacentHTML('beforeend', `<svg id="visual-paints" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${GRADIENTS}${Object.entries(SURFACES).map(([name, look], i) => surface(name, look, i)).join('')}</defs></svg>`);
}
