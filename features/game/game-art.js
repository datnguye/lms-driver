/** Chạy Bằng Lái pixel art, drawn in code on a low-resolution canvas: the map's road and roadsides (`theme`), the drive's scenery (`drive`), the Đúng/Sai gates and the rider or vehicle (`rider`, `lights`). */

/** Width of one lane in low-resolution pixels; the road is `lanes × LANE` wide. */
export const LANE = 28;
/** The low-resolution width the scene aims for, and the height it needs at least (about 55 m of road ahead of the car at `CAR_Y`); the page scales it up by a whole number. */
const TARGET_WIDTH = 128;
const TARGET_HEIGHT = 200;
/** Where the car stands, as a share of the field's height from the top: low, so most of the field is the road ahead. */
export const CAR_Y = 0.7;
const ALARM_EDGE = 3;

const BANNER_OVERHANG = 6;
const PALETTE_VARS = ['gate', 'gate-ink', 'post', 'ok', 'bad', 'spark', 'bonus'];

/** The gate and spark colours from the `--g-*` custom properties of `element` (dark or light with the page theme). */
export function readPalette(element) {
  const style = getComputedStyle(element);
  return Object.fromEntries(PALETTE_VARS.map((name) => [name, style.getPropertyValue(`--g-${name}`).trim()]));
}

const MARKS = {
  1: ['....#', '...#.', '#.#..', '.#...', '.....'],
  2: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
};

function mark(g, n, x, y) {
  MARKS[n].forEach((row, dy) => {
    for (let dx = 0; dx < 5; dx += 1) if (row[dx] === '#') g.fillRect(x + dx, y + dy, 1, 1);
  });
}

/** The Đúng/Sai gates across the road at height `y`, `gate.lanes` halves: ✓ on the left, ✕ on the right; after the answer the right gate turns `ok` and a wrong choice `bad`. */
function gates(g, palette, gate, left, width) {
  const laneWidth = width / gate.lanes;
  const y = Math.round(gate.y);
  g.fillStyle = palette.post;
  g.fillRect(left, y, Math.round(width), 2);
  for (let lane = 0; lane < gate.lanes; lane += 1) {
    const x = Math.round(left + lane * laneWidth);
    const n = lane + 1;
    g.fillStyle = palette.post;
    g.fillRect(x, y - 6, 2, 8);
    const plate = n === gate.right ? 'ok' : n === gate.chosen ? 'bad' : 'gate';
    const cx = Math.round(x + laneWidth / 2);
    g.fillStyle = palette[plate];
    g.fillRect(cx - 4, y - 9, 9, 9);
    g.fillStyle = palette['gate-ink'];
    mark(g, n, cx - 2, y - 7);
  }
  g.fillStyle = palette.post;
  g.fillRect(Math.round(left + width) - 2, y - 6, 2, 8);
}

/** The checkered Về đích banner over the gates at height `y`, wider than the road, on two tall posts. */
function banner(g, palette, y, left, width) {
  const top = Math.round(y) - 22;
  const [from, to] = [left - BANNER_OVERHANG, left + width + BANNER_OVERHANG];
  g.fillStyle = palette.post;
  g.fillRect(from - 1, top, 2, 24);
  g.fillRect(to - 1, top, 2, 24);
  for (let x = from; x < to; x += 2) {
    for (let row = 0; row < 3; row += 1) {
      g.fillStyle = ((x - from) / 2 + row) % 2 ? palette['gate-ink'] : palette.post;
      g.fillRect(x, top + row * 2, 2, 2);
    }
  }
}

/** Đường thưởng: the road washed in warm gold, a gold and cream checkered strip inside each edge scrolling with it. */
function bonusRoad(g, palette, left, right, h, scroll) {
  g.fillStyle = palette.bonus;
  g.fillRect(left, 0, right - left, h);
  const shift = Math.round(scroll) % 4;
  for (let y = shift - 4; y < h; y += 2) {
    for (const [col, x] of [left + 2, left + 4, right - 6, right - 4].entries()) {
      g.fillStyle = ((y - shift) / 2 + col) % 2 ? palette.gate : palette.post;
      g.fillRect(x, y, 2, 2);
    }
  }
}

/**
 * One frame of the run on the low-resolution context `g` (`w` × `h`).
 * `scene`: `{ scroll, roadWidth, lanes, bikeX, bikeY, gate: null | { y, lanes, right, chosen, finish }, sparks: [{ x, y, life }] (around the rider), bonus, palette, theme, drive, rider, lights }`.
 * `theme(g, scroll, w, h, t, road)` paints the map (road and roadsides) for `road` `{ left, right, lanes }`, washed gold with checkered edges when `bonus` (đường thưởng); `drive(g, road, t)` paints the drive's scenery and traffic on it;
 * `rider(g, x, y)` draws the rider or vehicle centred on (`x`, `y`) and `lights(g, x, y, t)` its lights; a gate with `finish` carries the Về đích banner;
 * `alarm` (0–1, optional) paints a frame of the `bad` colour round the field that fades with it (a fault).
 */
export function drawScene(g, w, h, scene, t) {
  const { palette } = scene;
  const left = Math.round((w - scene.roadWidth) / 2);
  const right = left + Math.round(scene.roadWidth);
  scene.theme(g, scene.scroll, w, h, t, { left, right, lanes: scene.lanes });
  if (scene.bonus) bonusRoad(g, palette, left, right, h, scene.scroll);
  scene.drive?.(g, { left, right, lanes: scene.lanes }, t);
  if (scene.gate) gates(g, palette, scene.gate, left, right - left);
  if (scene.gate?.finish) banner(g, palette, scene.gate.y, left, right - left);
  scene.rider(g, scene.bikeX, scene.bikeY);
  scene.lights?.(g, scene.bikeX, scene.bikeY, t);
  g.fillStyle = palette.spark;
  for (const spark of scene.sparks) if (spark.life > 0) g.fillRect(Math.round(scene.bikeX + spark.x), Math.round(scene.bikeY + spark.y), 1 + Math.round(spark.life), 1 + Math.round(spark.life));
  if (scene.alarm > 0) alarm(g, palette.bad, w, h, scene.alarm);
}

function alarm(g, colour, w, h, strength) {
  g.globalAlpha = Math.min(1, strength);
  g.fillStyle = colour;
  g.fillRect(0, 0, w, ALARM_EDGE);
  g.fillRect(0, h - ALARM_EDGE, w, ALARM_EDGE);
  g.fillRect(0, 0, ALARM_EDGE, h);
  g.fillRect(w - ALARM_EDGE, 0, ALARM_EDGE, h);
  g.globalAlpha = 1;
}

/** The low-resolution size the start screen's preview aims for: a close-up of the car. */
export const PREVIEW_TARGET = { width: 128, height: 90 };

/** Size `canvas` to its box in device pixels and give the low-resolution buffer it is scaled up from by a whole number, small enough for its width and its height (`target`, the run's by default). */
export function fitCanvas(canvas, buffer, target = { width: TARGET_WIDTH, height: TARGET_HEIGHT }) {
  const ratio = devicePixelRatio || 1;
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  const scale = Math.max(1, Math.min(Math.floor(width / target.width), Math.floor(height / target.height)));
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  if (buffer.width !== Math.ceil(width / scale) || buffer.height !== Math.ceil(height / scale)) Object.assign(buffer, { width: Math.ceil(width / scale), height: Math.ceil(height / scale) });
  return { scale, ratio, w: buffer.width, h: buffer.height };
}

/** Copy the buffer onto the canvas at a whole-number scale, without smoothing, shifted `shake` pixels sideways. */
export function present(canvas, buffer, scale, shake) {
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(buffer, Math.round(shake * scale), 0, buffer.width * scale, buffer.height * scale);
}
