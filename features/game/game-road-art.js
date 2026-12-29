/**
 * Đường trường pixel art for Chạy Bằng Lái, drawn in code on the low-resolution canvas over the map's road: the commands' and situations' scenery
 * (traffic lights with their stop line and junction, zebra crossings with people, the main road a side road joins, junctions for turns, the hazard ahead, the finish bay),
 * the other cars (oncoming, the slower one to overtake, cross traffic), xe cùng chiều passing by, speed streaks, the warning triangle and the car's own lights. A metre is `PX_PER_M` pixels along the road.
 */

export const PX_PER_M = 2.5;

const WHITE = '#f4f4ee';
const ASPHALT = '#4b4f59';
const POLE = '#2b2724';
const LAMP = { red: '#ff4a3d', green: '#4fe07a', off: '#3a3a3a' };
const AMBER = '#ffb52e';
const BRAKE = '#ff3b30';
const PEOPLE = ['#2f7fd6', '#e67e22', '#7d4fc4', '#2e9e57'];
const CARS = ['#e9eef2', '#2f7fd6', '#f2c230', '#2e9e57', '#c0392b'];
const CONE = '#f07a2a';
const SIGN = '#f2c230';
const PASSING = ['#d9d4c7', '#5a7fa8', '#c9a227', '#4f8a5b', '#8a8f96'];
const HELMETS = ['#f4f4ee', '#f2c230', '#2f7fd6', '#2e9e57'];
const STREAK = 'rgb(255 255 255 / .35)';
const STREAK_FROM = 25;

const R = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };

/** Another car seen from above, 10 × 18, nose up (or down when `down`), its middle on (`x`, `y`). */
function car(g, x, y, color, down = false) {
  const left = Math.round(x - 5);
  const top = Math.round(y - 9);
  R(g, POLE, left - 1, top + 1, 12, 17);
  R(g, color, left, top, 10, 18);
  R(g, '#8ecae6', left + 1, down ? top + 12 : top + 3, 8, 3);
  R(g, '#8ecae6', left + 1, down ? top + 3 : top + 14, 8, 1);
  R(g, WHITE, left, down ? top + 17 : top, 2, 1);
  R(g, WHITE, left + 8, down ? top + 17 : top, 2, 1);
}

/** A motorbike and its rider seen from above, 4 × 9, nose up, its middle on (`x`, `y`). */
function bike(g, x, y, color, helmet) {
  const left = Math.round(x - 2);
  const top = Math.round(y - 4);
  R(g, POLE, left + 1, top, 2, 9);
  R(g, color, left, top + 3, 4, 4);
  R(g, helmet, left + 1, top + 3, 2, 2);
  R(g, WHITE, left + 1, top, 2, 1);
}

/** A car crossing sideways, 16 × 8, its middle on (`x`, `y`). */
function crossCar(g, x, y, color) {
  R(g, POLE, Math.round(x - 8), Math.round(y - 3), 16, 8);
  R(g, color, Math.round(x - 8), Math.round(y - 4), 16, 8);
  R(g, '#8ecae6', Math.round(x - 3), Math.round(y - 3), 3, 6);
}

/** A person crossing, 3 × 5, walking `phase` (0–1). */
function person(g, x, y, color, phase) {
  R(g, '#f4d7b5', x, y, 2, 2);
  R(g, color, x - 1, y + 2, 4, 2);
  R(g, POLE, x + (phase < 0.5 ? -1 : 2), y + 4, 1, 1);
}

/** A band across the road and its sides from `y` for `h` rows: the asphalt of a crossing road. */
function crossRoad(g, scene, y, h) {
  R(g, ASPHALT, 0, y, scene.w, h);
  for (let x = 2; x < scene.w; x += 10) R(g, WHITE, x, Math.round(y + h / 2), 5, 1);
}

function zebra(g, scene, y, h) {
  for (let x = scene.left + 1; x < scene.right - 1; x += 4) R(g, WHITE, x, y, 2, h);
}

function stopLine(g, scene, y, dashed = false) {
  for (let x = scene.left + 2; x < scene.right - 2; x += dashed ? 4 : 1) R(g, WHITE, x, y, dashed ? 2 : 1, 2);
}

/** The traffic light at the right of the stop line: red or green. */
function trafficLight(g, scene, y, red) {
  const x = scene.right + 2;
  R(g, POLE, x + 1, y - 2, 2, 10);
  R(g, POLE, x - 1, y - 14, 6, 13);
  R(g, red ? LAMP.red : LAMP.off, x, y - 13, 4, 4);
  R(g, red ? LAMP.off : LAMP.green, x, y - 7, 4, 4);
}

/** The triangle of a warning sign (Nhường đường, the hazard), `size` wide, point down when `down`. */
function sign(g, x, y, size, color, down = false) {
  for (let row = 0; row < size / 2; row += 1) {
    const half = down ? size / 2 - row : row + 1;
    R(g, color, x - half, y + row, half * 2, 1);
  }
}

/** The white arrow painted in a lane before a turn: up then `side`. */
function turnArrow(g, x, y, side) {
  R(g, WHITE, x, y, 2, 10);
  const dx = side === 'left' ? -1 : 1;
  for (let i = 0; i < 4; i += 1) R(g, WHITE, x + dx * (i + 2), y + i - 1, 1, 3 - Math.min(2, i));
  R(g, WHITE, side === 'left' ? x - 3 : x + 2, y, 3, 2);
}

const laneX = (scene, lane) => scene.left + (lane + 0.5) * ((scene.right - scene.left) / scene.lanes);
const yOf = (scene, metre) => scene.carY - (metre - scene.distance) * PX_PER_M;

/** One command or situation, ahead, on or done, at its `line` (metres); `t` in seconds moves people and cross traffic unless `still`. */
function drawEvent(g, scene, event, t) {
  const y = Math.round(yOf(scene, event.line));
  const walk = scene.still ? 0.3 : (t % 1);
  if (event.id === 'light') {
    crossRoad(g, scene, y - 12 * PX_PER_M, 12 * PX_PER_M);
    zebra(g, scene, y - 3, 3);
    stopLine(g, scene, y + 1);
    trafficLight(g, scene, y, !event.done);
  } else if (event.id === 'pedestrian') {
    zebra(g, scene, y - 10, 9);
    stopLine(g, scene, y + 1);
    sign(g, scene.right + 4, y - 4, 6, '#2f7fd6');
    const crossing = event.done ? 0 : 3;
    for (let i = 0; i < crossing; i += 1) {
      const span = scene.right - scene.left + 8;
      const along = scene.still ? (i + 1) / 4 : ((t * 0.08 + i / 3) % 1);
      person(g, Math.round(scene.left - 4 + along * span), y - 9 + (i % 2) * 4, PEOPLE[i % PEOPLE.length], (walk + i / 3) % 1);
    }
  } else if (event.id === 'minorRoad') {
    crossRoad(g, scene, y - 12 * PX_PER_M, 12 * PX_PER_M - 1);
    stopLine(g, scene, y + 1, true);
    sign(g, scene.right + 5, y - 6, 8, WHITE, true);
    sign(g, scene.right + 5, y - 5, 6, '#d63a2f', true);
    if (!event.done) {
      const band = y - 6 * PX_PER_M;
      for (let i = 0; i < 2; i += 1) {
        const along = scene.still ? 0.3 + i * 0.4 : ((t * 0.35 + i / 2) % 1);
        crossCar(g, Math.round(along * (scene.w + 32) - 16), Math.round(band + (i ? 6 : -6)), CARS[i + 1]);
      }
    }
  } else if (event.id === 'turnLeft' || event.id === 'turnRight') {
    crossRoad(g, scene, y - 12 * PX_PER_M, 12 * PX_PER_M);
    const side = event.id === 'turnLeft' ? 'left' : 'right';
    turnArrow(g, Math.round(laneX(scene, side === 'left' ? 0 : scene.lanes - 1)), y + 8, side);
  } else if (event.id === 'hazard' && !event.done) {
    for (let x = scene.left + 4; x < scene.right - 4; x += 6) { R(g, CONE, x, y - 4, 3, 4); R(g, WHITE, x, y - 3, 3, 1); }
    sign(g, scene.right + 5, y - 12, 10, SIGN);
    R(g, POLE, scene.right + 4, y - 8, 2, 3);
    R(g, POLE, scene.right + 4, y - 4, 2, 1);
  } else if (event.id === 'finish') {
    const x = scene.right + 2;
    R(g, '#2f7fd6', x, y - 10, 7, 7);
    R(g, WHITE, x + 2, y - 9, 2, 5);
    R(g, WHITE, x + 4, y - 9, 1, 2);
    R(g, POLE, x + 3, y - 3, 1, 6);
    for (let row = 0; row < 2; row += 1) for (let c = 0; c < 6; c += 1) R(g, (c + row) % 2 ? WHITE : POLE, laneX(scene, scene.lanes - 1) - 6 + c * 2, y + row * 2, 2, 2);
  } else if (event.id === 'start') {
    for (let c = scene.left + 2; c < scene.right - 2; c += 2) R(g, ((c - scene.left) / 2) % 2 ? WHITE : POLE, c, y, 2, 2);
  }
}

/** The other cars of a command or situation: the oncoming one in the left lane, the slower one ahead to overtake. */
function drawTraffic(g, scene, event) {
  if (event.id === 'oncoming') {
    const metre = 2 * event.line - scene.distance;
    car(g, laneX(scene, 0), yOf(scene, metre), CARS[(event.seed ?? 0) % CARS.length], true);
  } else if (event.id === 'overtake') {
    const metre = event.from + 22 + 0.4 * (scene.distance - event.from);
    car(g, laneX(scene, event.lane ?? scene.lanes - 1), yOf(scene, metre), '#7d868f');
  }
}

/**
 * The scenery of the drive under the car: `scene` `{ w, h, left, right, lanes, carY, distance, still, events, triangles }`; each event `{ id, line, from, lane, done, seed }`
 * (`line` the metre of its stop line, junction or end; `done` once it is over), each triangle the metre a warning triangle was put down.
 */
export function drawDrive(g, scene, t) {
  const shown = scene.events.filter((event) => Math.abs(yOf(scene, event.line) - scene.h / 2) < scene.h + 120);
  for (const event of shown) drawEvent(g, scene, event, t);
  for (const metre of scene.triangles) {
    const y = Math.round(yOf(scene, metre));
    sign(g, laneX(scene, scene.lanes - 1), y, 8, '#d63a2f');
    sign(g, laneX(scene, scene.lanes - 1), y + 2, 4, WHITE);
  }
  for (const event of shown) drawTraffic(g, scene, event);
}

/** Xe cùng chiều (from `stepTraffic`): each `{ metre, x (lane, fractional while it moves over), speed, kind, colour }`; a standing one shows its brake lights. */
export function drawPassing(g, scene, cars) {
  const width = (scene.right - scene.left) / scene.lanes;
  for (const each of cars) {
    const x = scene.left + (each.x + 0.5) * width;
    const y = yOf(scene, each.metre);
    if (y < -20 || y > scene.h + 20) continue;
    const standing = each.speed < 1;
    if (each.kind === 'bike') {
      bike(g, x, y, PASSING[each.colour], HELMETS[each.colour % HELMETS.length]);
      if (standing) R(g, BRAKE, x - 1, y + 4, 2, 1);
    } else {
      car(g, x, y, PASSING[each.colour]);
      if (standing) { R(g, BRAKE, x - 5, y + 8, 2, 1); R(g, BRAKE, x + 3, y + 8, 2, 1); }
    }
  }
}

/** Faint streaks inside both road edges, faster than the road, from `STREAK_FROM` km/h on: the longer the faster. */
export function drawStreaks(g, scene, kmh) {
  if (kmh < STREAK_FROM) return;
  const length = Math.round(kmh / 6);
  g.fillStyle = STREAK;
  for (let i = 0; i < 6; i += 1) {
    const y = Math.round((scene.distance * PX_PER_M * 1.8 + i * 47) % (scene.h + length)) - length;
    g.fillRect(i % 2 ? scene.left + 3 : scene.right - 4, y, 1, length);
  }
}

/** The car's lights around its box (`x` middle, `top` and `bottom` rows, `half` width): blinkers (blinking twice a second, steady when `still`), hazard lights, brake lights. */
export function drawCarLights(g, { x, top, bottom, half }, { blinker, hazard, brake }, t, still) {
  const on = still || Math.floor(t * 4) % 2 === 0;
  const sides = hazard ? ['left', 'right'] : blinker ? [blinker] : [];
  if (on) for (const side of sides) {
    const bx = Math.round(side === 'left' ? x - half - 1 : x + half - 1);
    R(g, AMBER, bx, top + 1, 2, 2);
    R(g, AMBER, bx, bottom - 3, 2, 2);
  }
  if (brake) { R(g, BRAKE, Math.round(x - half + 1), bottom - 1, 3, 2); R(g, BRAKE, Math.round(x + half - 4), bottom - 1, 3, 2); }
}
