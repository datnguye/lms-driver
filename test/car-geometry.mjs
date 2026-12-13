/** Where the exam car stands against the painted lines, bays and air tubes: the checks of the sample path run on these. */
import { roadOutline } from '../src/web/features/sim/business/course.js';
import { courseSvg, MIN_LABEL, MIN_POLE } from '../src/web/features/sim/course-map.js';

/** The direction chevrons of the drawn map, as [x, y]. */
export const chevronsOf = (course) => [...courseSvg(course, roadOutline(course, 1), 'Sân').match(/<g class="arrows">(.*?)<\/g>/)[1].matchAll(/translate\(([\d.-]+) ([\d.-]+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);

/** The box [x0, y0, x1, y1] of a sign glyph as drawn (course-map.js signGlyph), its stroke included: the warning triangle's mitred corners reach 1.8 m from its centre, every other sign 1.45 m. */
export function signBox({ x, y, kind }) {
  const reach = ['stop', 'straight', 'parking', 'railCross', 'gearUp', 'gearDown', 'gearEnd'].includes(kind) ? 1.45 : 1.8;
  return [x - reach, y - reach, x + reach, y + reach];
}

/** The box [x0, y0, x1, y1] of a hazard diamond as drawn: its mitred tips reach 1.85 m from `at`. */
export const hazardBox = ({ at: [x, y] }) => [x - 1.85, y - 1.85, x + 1.85, y + 1.85];

/** The widest a Thẻ bài or Diễn tập figure is shown, width over height (style.css caps it): a narrower frame is letterboxed, showing more of the course left and right. */
export const FIGURE_ASPECT = 1.7;
/** The figure of a frame on a 390 px phone: 324 px wide, at most FIGURE_ASPECT times as wide as tall. */
export const PHONE_FIGURE = 324;
/** The least room on that figure between a label or cọc chuẩn a frame holds and the frame edge: the figure's 10 px rounded corner. */
export const EDGE_PX = 10;
/** That room in metres for a frame `w` × `h` m, never under 0.3 m. */
export const edgeMargin = (w, h) => Math.max(0.3, (EDGE_PX * Math.max(w, FIGURE_ASPECT * h)) / PHONE_FIGURE);
/** How tall a label of size `size` is drawn on Sơ đồ sân `map` px wide (that phone's by default) of a course `width` m wide (course-map.js raises it to MIN_LABEL px), in metres. */
export const mapSize = (size, width, map = PHONE_FIGURE) => Math.max(size, (MIN_LABEL * width) / map);
/** The radius a cọc chuẩn of radius `r` is drawn at there (course-map.js widens it to MIN_POLE px across), in metres. */
export const mapPole = (r, width, map = PHONE_FIGURE) => Math.max(r, (MIN_POLE * width) / map / 2);
/** The least room between a frame edge and a label or cọc chuẩn left out of it, so its rim and anti-aliasing do not show as a sliver at the edge. */
export const OUT_CLEAR = 0.1;
/** The least room between a frame edge and a line or gate run along it outside the frame: OUT_CLEAR past half the widest stroke (a gate's 0.2 m). */
export const PAINT_OUT = OUT_CLEAR + 0.1;
/** The least room, in px, between a cọc number and its cone as Sơ đồ sân of a 390 px phone draws them (the number at least MIN_LABEL px tall, the cone MIN_POLE px across). */
export const NUMBER_CLEAR_PX = 1.5;
/** The runs of a sân hình's lines and gates along the x or y axis, as [axis, at, from, to]: axis 0 is a run x = at from y = from to y = to. */
export const paintRuns = (course) => course.marks.filter((m) => m.kind !== 'pole').flatMap(({ d }) => {
  const v = [...d.matchAll(/([\d.]+) ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  return v.slice(1).flatMap((b, i) => [0, 1].filter((k) => v[i][k] === b[k]).map((k) => [k, b[k], Math.min(v[i][1 - k], b[1 - k]), Math.max(v[i][1 - k], b[1 - k])]));
});
/** The least room, in px on that phone figure, between a frame edge and a line or gate run along it inside the frame. */
export const PAINT_IN_PX = 5;
/** Does a run lie along an edge of frame `f` [x0, y0, x1, y1] (beside the frame), under PAINT_IN_PX inside it or PAINT_OUT m outside, where it shows as a sliver? */
export function hugs(f, [k, at, from, to]) {
  const inside = (PAINT_IN_PX * Math.max(f[2] - f[0], FIGURE_ASPECT * (f[3] - f[1]))) / PHONE_FIGURE;
  return from < f[3 - k] && to > f[1 - k] && [at - f[k], f[k + 2] - at].some((d) => d > -PAINT_OUT && d < inside - 1e-9);
}
/** A painted label of a sân hình as drawn: 0.72 `size` a letter wide, `size` tall, centred on `at`. */
export const textBox = ({ text, at: [x, y], size }) => [x - 0.36 * size * text.length, y - size / 2, x + 0.36 * size * text.length, y + size / 2];
/**
 * How far a letter's ink reaches above a label's centre in Montserrat 700, in sizes: a mark over a capital (Ấ, Á) 0.7, two marks stacked over a
 * small letter (ỗ) 0.65 (0.57 measured, plus room for anti-aliasing at about 10 px a metre on a phone), else within the size-tall box (the horn
 * of ư, ơ and the dot below are not over it).
 */
function inkTop(ch) {
  const [base, ...marks] = ch.normalize('NFD');
  const over = marks.filter((c) => c !== '\u031B' && c !== '\u0323').length;
  if (over && base !== base.toLowerCase()) return 0.7;
  return over > 1 ? 0.65 : 0.5;
}
/** That label up to the top of its marks: a frame that leaves the label out leaves these out too. */
export const inkBox = (t) => { const b = textBox(t); return [b[0], t.at[1] - Math.max(...[...t.text].map(inkTop)) * t.size, b[2], b[3]]; };

/** Does `box` [x0, y0, x1, y1] show cut through on the figure of `view` [x, y, w, h] at some width-over-height up to FIGURE_ASPECT (the frame widened about its centre)? */
export function cutBy([x, y, w, h], [bx0, by0, bx1, by1]) {
  const centre = x + w / 2;
  const wide = Math.max(w, h * FIGURE_ASPECT) / 2;
  if (by0 >= y + h || by1 <= y || bx0 >= centre + wide || bx1 <= centre - wide) return false;
  if (by0 < y || by1 > y + h) return true;
  const crosses = (from, to) => bx0 < to && bx1 > from;
  return crosses(x + w, centre + wide) || crosses(centre - wide, x);
}

const CELL = 4;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The road as segments in a grid: `side(x, y)` gives the lateral distance `out` from the right-lane centreline (left side counts past the extra lane). */
export function createRoad(course) {
  const grid = new Map();
  for (const { pts, ext } of roadOutline(course, 0.5)) {
    for (let i = 1; i < pts.length; i += 1) {
      const [a, b] = [pts[i - 1], pts[i]];
      const pad = 3 + Math.max(ext[i - 1], ext[i]);
      const cells = (k) => [Math.floor((Math.min(a[k], b[k]) - pad) / CELL), Math.floor((Math.max(a[k], b[k]) + pad) / CELL)];
      const [[x0, x1], [y0, y1]] = [cells(0), cells(1)];
      for (let cx = x0; cx <= x1; cx += 1) {
        for (let cy = y0; cy <= y1; cy += 1) {
          const key = `${cx},${cy}`;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push([a[0], a[1], b[0] - a[0], b[1] - a[1], ext[i - 1], ext[i]]);
        }
      }
    }
  }
  return {
    side(x, y) {
      let out = Infinity;
      for (const [ax, ay, dx, dy, e0, e1] of grid.get(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`) ?? []) {
        const length = Math.hypot(dx, dy);
        const along = ((x - ax) * dx + (y - ay) * dy) / length;
        const past = along < 0 ? -along : along > length ? along - length : 0;
        const s = ((y - ay) * dx - (x - ax) * dy) / length;
        const lateral = s >= 0 ? s : -s - (e0 + (e1 - e0) * Math.max(0, Math.min(1, along / length)));
        out = Math.min(out, past > 0 ? Math.hypot(past, Math.max(0, lateral)) : lateral);
      }
      return Math.min(9, out);
    },
  };
}

/** Front bumper, axles, the four wheels (front left, front right, rear left, rear right) and body corners of the car at a pose (heading in radians). */
export function corners(car, { x, y, h }) {
  const f = [Math.cos(h), Math.sin(h)];
  const r = [-Math.sin(h), Math.cos(h)];
  const at = (lx, ly) => [x + f[0] * lx + r[0] * ly, y + f[1] * lx + r[1] * ly];
  const [half, axle, track, side] = [car.length / 2, car.wheelbase / 2, car.track / 2, car.width / 2];
  return {
    front: at(half, 0),
    axle: at(axle, 0),
    rearAxle: at(-axle, 0),
    wheels: [at(axle, -track), at(axle, track), at(-axle, -track), at(-axle, track)],
    box: [at(half, -side), at(half, side), at(-half, -side), at(-half, side)],
  };
}

export const inRect = ([x, y], [a, b, c, e]) => x >= a && x <= c && y >= b && y <= e;

/** Metres from each side's tyre edge to the inner edge of the limit line; null on a side with a wheel in an open area (bays, backup, crossroads). */
export function wheelGaps(course, road, pose) {
  const { wheels } = corners(course.car, pose);
  const inner = (course.lanes.width - course.lanes.line) / 2 - course.car.tyre / 2;
  const side = (i, j) => {
    const pair = [wheels[i], wheels[j]];
    return pair.some((w) => course.open.some((r) => inRect(w, r))) ? null : Math.min(...pair.map((w) => inner - road.side(...w)));
  };
  return { left: side(0, 2), right: side(1, 3) };
}

function segmentDistance(p, [x1, y1, x2, y2]) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((p[0] - x1) * dx + (p[1] - y1) * dy) / (dx * dx + dy * dy)));
  return dist(p, [x1 + dx * t, y1 + dy * t]);
}

/** Metres from the nearest tyre edge to the nearest air tube edge. */
export function tubeGap(course, pose) {
  const { wheels } = corners(course.car, pose);
  const tubes = course.exercises.flatMap((e) => e.tubes ?? []);
  return Math.min(...wheels.flatMap((w) => tubes.map((t) => segmentDistance(w, t)))) - course.tubeWidth / 2 - course.car.tyre / 2;
}

/** The segment a→b crosses the line [x1, y1, x2, y2] (touching the start counts, the end does not). */
export function crossedLine(a, b, [x1, y1, x2, y2]) {
  const d = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return d(a, b, [x1, y1]) * d(a, b, [x2, y2]) <= 0 && d([x1, y1], [x2, y2], a) * d([x1, y1], [x2, y2], b) < 0;
}
