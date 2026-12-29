import { DEFAULTS, itemOf } from '../garage/business/game-unlocks.js';

/**
 * The goat of the logo on its bike as pixel art, drawn in code: a side portrait (`side`, facing right) and a view from above (`top`, riding up the page, trail behind);
 * on a vehicle model of Gara (ô tô con, xe tải, xe khách, xe kéo rơ moóc) the goat drives it, its head at the window, in the same two sizes.
 * A sprite is a grid of colours (null is see-through); each part gets a dark 1-pixel outline, then the grid is painted one canvas pixel per cell and scaled up by CSS.
 */

export const SIZE = { side: { w: 36, h: 38 }, top: { w: 20, h: 60 } };
const HEADROOM = { side: 10, top: 0 };

const INK = '#1e1715';
const C = { fur: '#f4efe6', shade: '#cdbfab', horn: '#b08d5b', nose: '#e59a8c', hoof: '#5a4a3c', visor: '#8ecae6', tyre: '#2b2724', rim: '#8d969e', seat: '#3b2a22', light: '#ffe28a', metal: '#b8c0c8', dark: '#2b2724' };

const BIKES = {
  'xe-so': { body: '#c0392b', trim: '#8e2a20', r: 4 },
  'xe-ga': { body: '#2f7fd6', trim: '#e9eef2', r: 3 },
  'xe-dien': { body: '#2e9e57', trim: '#a7e3b9', r: 3 },
  'xe-co': { body: '#e9d8a6', trim: '#b8c0c8', r: 4 },
  'xe-cao': { body: '#e67e22', trim: '#f4efe6', r: 5 },
  'mo-to': { body: '#33414f', trim: '#d63a2f', r: 5 },
};

const OUTFITS = {
  'mu-do': { helmet: '#d63a2f' },
  'mu-vang': { helmet: '#f2c230' },
  'mu-xanh': { helmet: '#2f7fd6' },
  'ao-mua': { helmet: '#f2c230', coat: '#3fa34d' },
  'kinh-ram': { helmet: '#d63a2f', shades: true },
  khan: { helmet: '#2f7fd6', scarf: '#d63a2f' },
  'mu-ca-ham': { helmet: '#2b2724', full: true },
};

const TRAILS = { khong: () => {}, 'vet-khoi': smoke, 'vet-sao': stars, 'cau-vong': rainbow };

const grid = (w, h, top = 0) => ({ w, h, top, px: Array(w * h).fill(null) });

function set(g, x, y, c) {
  const row = y + g.top;
  if (x >= 0 && row >= 0 && x < g.w && row < g.h) g.px[row * g.w + x] = c;
}

function rect(g, x, y, w, h, c) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(g, x + i, y + j, c);
}

function disc(g, cx, cy, r, c) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(g, x, y, c);
}

function line(g, x0, y0, x1, y1, c, t = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) rect(g, Math.round(x0 + ((x1 - x0) * s) / steps), Math.round(y0 + ((y1 - y0) * s) / steps), t, t, c);
}

/** Draw one part on its own grid, ring it with ink, then lay it over `g`. */
function part(g, draw) {
  const layer = grid(g.w, g.h, g.top);
  draw(layer);
  const filled = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h && layer.px[y * g.w + x];
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const c = layer.px[y * g.w + x] ?? (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1) ? INK : null);
      if (c) g.px[y * g.w + x] = c;
    }
  }
}

function sideWheel(g, cx, cy, r, knobby) {
  part(g, (l) => {
    disc(l, cx, cy, r, C.tyre);
    disc(l, cx, cy, r - 1.6, C.rim);
    disc(l, cx, cy, r - 2.6, C.tyre);
    set(l, cx, cy, C.metal);
    if (knobby) for (let a = 0; a < 8; a++) set(l, Math.round(cx + (r + 1) * Math.cos(a * 0.785)), Math.round(cy + (r + 1) * Math.sin(a * 0.785)), C.tyre);
  });
}

const SIDE_BODY = {
  'xe-so': (l, b) => { rect(l, 4, 14, 10, 3, b.body); rect(l, 13, 19, 6, 3, C.metal); line(l, 15, 18, 22, 12, b.body, 2); rect(l, 21, 11, 3, 8, b.body); rect(l, 3, 21, 8, 1, C.metal); },
  'xe-ga': (l, b) => { rect(l, 3, 13, 12, 6, b.body); rect(l, 4, 18, 10, 2, b.trim); rect(l, 14, 19, 8, 2, b.body); rect(l, 21, 10, 4, 10, b.body); rect(l, 22, 11, 2, 7, b.trim); },
  'xe-dien': (l, b) => { rect(l, 5, 14, 9, 2, b.body); rect(l, 11, 16, 7, 4, b.trim); rect(l, 12, 17, 5, 2, b.body); line(l, 17, 19, 23, 11, b.body, 2); rect(l, 22, 10, 2, 4, b.body); },
  'xe-co': (l, b) => { rect(l, 4, 14, 10, 3, b.body); rect(l, 13, 18, 6, 4, C.metal); line(l, 15, 17, 22, 12, b.trim, 2); rect(l, 20, 11, 4, 8, b.body); rect(l, 3, 20, 9, 2, C.metal); rect(l, 26, 15, 5, 3, b.trim); },
  'xe-cao': (l, b) => { rect(l, 2, 12, 12, 2, b.body); rect(l, 12, 16, 6, 4, C.metal); line(l, 12, 15, 22, 11, b.body, 2); rect(l, 25, 12, 6, 2, b.body); rect(l, 4, 15, 6, 1, C.metal); },
  'mo-to': (l, b) => { rect(l, 3, 13, 9, 3, b.body); rect(l, 4, 15, 6, 1, b.trim); rect(l, 11, 17, 9, 5, C.metal); rect(l, 13, 10, 9, 5, b.body); rect(l, 14, 11, 6, 1, b.trim); rect(l, 21, 8, 5, 9, b.body); rect(l, 2, 20, 10, 2, C.metal); },
};

const SIDE_SEAT = { 'xe-so': [10, 13], 'xe-ga': [9, 12], 'xe-dien': [10, 13], 'xe-co': [10, 13], 'xe-cao': [9, 11], 'mo-to': [9, 12] };

function sideBike(g, id) {
  const b = BIKES[id];
  const ground = SIZE.side.h - HEADROOM.side - 1;
  const [rear, front] = [[7, ground - b.r], [27, ground - b.r]];
  sideWheel(g, ...rear, b.r, id === 'xe-cao');
  sideWheel(g, ...front, b.r, id === 'xe-cao');
  part(g, (l) => {
    SIDE_BODY[id](l, b);
    line(l, 24, 8, front[0], front[1], C.metal, 1);
    const [sx, sy] = SIDE_SEAT[id];
    rect(l, sx - 5, sy, 10, 2, C.seat);
  });
}

function sideGoat(g, id, o) {
  const [sx, sy] = SIDE_SEAT[id];
  const body = o.coat ?? C.fur;
  part(g, (l) => {
    if (o.coat) rect(l, sx - 4, sy - 3, 3, 4, o.coat);
    rect(l, sx - 2, sy - 8, 6, 8, body);
    rect(l, sx + 1, sy - 2, 7, 3, body);
    rect(l, sx + 6, sy, 2, 5, C.fur);
    rect(l, sx + 6, sy + 5, 3, 1, C.hoof);
  });
  part(g, (l) => {
    rect(l, sx - 3, sy - 13, 3, 2, C.fur);
    rect(l, sx - 1, sy - 15, 7, 6, C.fur);
    rect(l, sx + 5, sy - 13, 4, 3, C.fur);
    set(l, sx + 8, sy - 12, C.nose);
    set(l, sx + 4, sy - 13, INK);
    rect(l, sx + 5, sy - 10, 2, 2, C.shade);
    if (o.shades) { rect(l, sx + 3, sy - 13, 4, 1, C.dark); rect(l, sx, sy - 13, 3, 1, C.dark); }
    if (o.scarf) { rect(l, sx - 2, sy - 9, 7, 2, o.scarf); rect(l, sx - 6, sy - 9, 4, 1, o.scarf); rect(l, sx - 7, sy - 8, 2, 1, o.scarf); }
  });
  part(g, (l) => {
    if (o.full) { rect(l, sx - 2, sy - 17, 9, 8, o.helmet); rect(l, sx - 1, sy - 18, 7, 1, o.helmet); rect(l, sx + 3, sy - 14, 5, 2, C.visor); }
    else { rect(l, sx - 2, sy - 17, 8, 3, o.helmet); rect(l, sx - 1, sy - 18, 6, 1, o.helmet); rect(l, sx + 5, sy - 15, 2, 1, o.helmet); }
  });
  part(g, (l) => { line(l, sx - 1, sy - 18, sx - 4, sy - 21, C.horn, 1); line(l, sx + 2, sy - 18, sx, sy - 22, C.horn, 1); });
}

function sideFront(g, id, o) {
  const [sx, sy] = SIDE_SEAT[id];
  part(g, (l) => {
    rect(l, 22, 7, 4, 1, C.metal);
    rect(l, 26, 8, 2, 2, C.light);
    line(l, sx + 2, sy - 7, 23, 8, o.coat ?? C.fur, 2);
  });
}

function topBike(g, id) {
  const b = BIKES[id];
  const knobby = id === 'xe-cao';
  part(g, (l) => {
    rect(l, 9, 1, 2, 2 + b.r, C.tyre);
    rect(l, 9, 30 - b.r - 2, 2, b.r + 2, C.tyre);
    if (knobby) for (let y = 1; y < 30; y += 2) if (y < 3 + b.r || y > 27 - b.r) { set(l, 8, y, C.tyre); set(l, 11, y, C.tyre); }
  });
  const wide = { 'xe-ga': 8, 'mo-to': 8, 'xe-cao': 4 }[id] ?? 6;
  part(g, (l) => {
    rect(l, 10 - wide / 2, 8, wide, 18, b.body);
    rect(l, 9, 10, 2, 14, b.trim);
    rect(l, 8, 5, 4, 2, C.light);
    rect(l, 8, 17, 4, 7, C.seat);
  });
}

function topGoat(g, o) {
  const body = o.coat ?? C.fur;
  part(g, (l) => {
    if (o.coat) rect(l, 5, 16, 10, 6, o.coat);
    rect(l, 5, 13, 10, 5, body);
    rect(l, 4, 9, 2, 5, body);
    rect(l, 14, 9, 2, 5, body);
    if (o.scarf) { rect(l, 6, 13, 8, 2, o.scarf); rect(l, 11, 15, 2, 6, o.scarf); }
  });
  part(g, (l) => {
    rect(l, 1, 8, 18, 2, C.metal);
    rect(l, 1, 8, 2, 2, C.dark);
    rect(l, 17, 8, 2, 2, C.dark);
  });
  part(g, (l) => {
    if (!o.full) { rect(l, 9, 9, 2, 3, C.fur); set(l, 9, 9, C.nose); set(l, 10, 9, C.nose); }
    rect(l, 5, 14, 2, 1, C.fur);
    rect(l, 13, 14, 2, 1, C.fur);
    disc(l, 9.5, 14, o.full ? 4 : 3.4, o.helmet);
    if (o.full) rect(l, 8, 10, 4, 1, C.visor);
    if (o.shades) rect(l, 7, 11, 6, 1, C.dark);
  });
  part(g, (l) => { line(l, 7, 16, 6, 19, C.horn); line(l, 12, 16, 13, 19, C.horn); });
}

/** A plume widening behind the tail row `t`, darker near the exhaust. */
function smoke(g, t) {
  [[10, t + 13, 3.6, '#d9d3ca'], [10, t + 9, 3, '#c9c2b8'], [10, t + 5, 2.2, '#b9b2a8'], [10, t + 2, 1.4, '#9c958b']].forEach(([x, y, r, c]) => disc(g, x, y, r, c));
}

function stars(g, t) {
  [[9, 2], [13, 5], [6, 7], [11, 10], [15, 12], [4, 12]].forEach(([x, y]) => { rect(g, x - 1, t + y, 3, 1, '#f2c230'); rect(g, x, t + y - 1, 1, 3, '#f2c230'); });
}

function rainbow(g, t) {
  ['#d63a2f', '#e67e22', '#f2c230', '#2e9e57', '#2f7fd6', '#7d4fc4'].forEach((c, i) => rect(g, 7 + i, t, 1, 14, c));
}

const GLASS = '#8ecae6';
const TAIL = '#d63a2f';

/** Each vehicle model: its type, body and trim colours and a `shape` the type's drawing reads (length, cargo). */
const MODELS = {
  sedan: { body: '#c0392b', trim: '#8e2a20', shape: { len: 26 } },
  hatchback: { body: '#2f7fd6', trim: '#1f5aa0', shape: { len: 22 } },
  suv: { body: '#2e9e57', trim: '#1f6e3c', shape: { len: 26, rack: true, tall: true } },
  'xe-7-cho': { body: '#b8c0c8', trim: '#7d868f', shape: { len: 30, tall: true } },
  'ban-tai': { body: '#e67e22', trim: '#5a4a3c', shape: { len: 30, bed: true } },
  'the-thao': { body: '#f2c230', trim: '#2b2724', shape: { len: 24, stripe: true, low: true } },
  'tai-nho': { body: '#2f7fd6', trim: '#b8c0c8', shape: { len: 32, cargo: 'open' } },
  'tai-thung': { body: '#e9eef2', trim: '#cdbfab', shape: { len: 38, cargo: 'box' } },
  'tai-ben': { body: '#e67e22', trim: '#8e5a2b', shape: { len: 36, cargo: 'tipper' } },
  'tai-cau': { body: '#f2c230', trim: '#5a4a3c', shape: { len: 38, cargo: 'crane' } },
  'tai-lanh': { body: '#e9eef2', trim: '#2f7fd6', shape: { len: 40, cargo: 'cold' } },
  'tai-nang': { body: '#c0392b', trim: '#7d868f', shape: { len: 42, cargo: 'box' } },
  'khach-16': { body: '#e9eef2', trim: '#7d868f', shape: { len: 32 } },
  'khach-29': { body: '#2f7fd6', trim: '#e9eef2', shape: { len: 36 } },
  'xe-buyt': { body: '#2e9e57', trim: '#f2c230', shape: { len: 42 } },
  'giuong-nam': { body: '#7d4fc4', trim: '#e9eef2', shape: { len: 42, tall: true } },
  'hai-tang': { body: '#d63a2f', trim: '#f2c230', shape: { len: 40, deck: true, tall: true } },
  'du-lich': { body: '#f2c230', trim: '#2b2724', shape: { len: 42 } },
  'dau-keo': { body: '#c0392b', trim: '#7d868f', shape: { len: 44, cargo: 'flat' } },
  'so-mi': { body: '#2f7fd6', trim: '#e9eef2', shape: { len: 44, cargo: 'box' } },
  container: { body: '#33414f', trim: '#e67e22', shape: { len: 44, cargo: 'container' } },
  'mooc-san': { body: '#2e9e57', trim: '#b8c0c8', shape: { len: 44, cargo: 'flat' } },
  'mooc-bon': { body: '#e9eef2', trim: '#b8c0c8', shape: { len: 44, cargo: 'tank' } },
  'mooc-xe': { body: '#e67e22', trim: '#2f7fd6', shape: { len: 44, cargo: 'cars' } },
};


/** The goat's head from above at (`x`, `y`): fur, the horns behind. */
function topHead(g, x, y) {
  part(g, (l) => { rect(l, x, y, 3, 3, C.fur); set(l, x + 1, y, C.nose); });
  part(g, (l) => { set(l, x - 1, y + 3, C.horn); set(l, x + 3, y + 3, C.horn); });
}

/** Cargo seen from above on a bed from `y` for `h` rows, `x` to `x + w`. */
function topCargo(l, kind, m, x, y, w, h) {
  const box = { open: C.metal, box: m.trim, cold: '#e9eef2', container: m.trim, tipper: m.trim, crane: C.metal, flat: C.metal, tank: m.trim, cars: C.metal }[kind];
  rect(l, x, y, w, h, box);
  if (kind === 'open' || kind === 'tipper') rect(l, x + 1, y + 1, w - 2, h - 2, kind === 'tipper' ? '#8e5a2b' : C.dark);
  if (kind === 'container') for (let r = y + 1; r < y + h; r += 3) rect(l, x, r, w, 1, C.dark);
  if (kind === 'cold') rect(l, x + 2, y, w - 4, 3, m.trim);
  if (kind === 'crane') line(l, x + w / 2, y + h - 2, x + w / 2, y + 2, '#f2c230', 2);
  if (kind === 'tank') { rect(l, x + 1, y, w - 2, h, m.trim); rect(l, x + w / 2 - 1, y + 2, 2, h - 4, C.metal); }
  if (kind === 'cars') for (let r = y + 1; r < y + h - 6; r += 9) rect(l, x + 2, r, w - 4, 7, ['#c0392b', '#2f7fd6', '#2e9e57'][(r - y) % 3]);
}

/** A model from above, nose up, on the 20 × 60 grid (its trail behind it). */
function topVehicle(g, id) {
  const m = MODELS[id];
  const type = itemOf(id).vehicle;
  const { len } = m.shape;
  const w = type === 'car' ? 12 : 16;
  const x = 10 - w / 2;
  const y = type === 'car' ? 4 : 1;
  part(g, (l) => {
    if (type === 'car') {
      rect(l, x, y, w, len, m.body);
      rect(l, x + 1, y + 5, w - 2, 3, GLASS);
      rect(l, x + 1, y + 8, w - 2, len - (m.shape.bed ? 18 : 12), m.trim);
      if (m.shape.bed) rect(l, x + 1, y + len - 10, w - 2, 9, C.dark);
      else rect(l, x + 1, y + len - 4, w - 2, 2, GLASS);
      if (m.shape.stripe) rect(l, 9, y, 2, len, INK);
      if (m.shape.rack) for (let r = y + 10; r < y + len - 6; r += 3) rect(l, x + 2, r, w - 4, 1, C.metal);
    } else if (type === 'bus') {
      rect(l, x, y, w, len, m.body);
      rect(l, x + 1, y + 1, w - 2, 3, GLASS);
      rect(l, x + 3, y + 6, w - 6, len - 9, m.shape.deck ? m.trim : C.metal);
      for (let r = y + 7; r < y + len - 3; r += 4) { set(l, x, r, GLASS); set(l, x + w - 1, r, GLASS); }
    } else {
      const cab = 10;
      rect(l, x + 1, y, w - 2, cab, m.body);
      rect(l, x + 2, y + 1, w - 4, 3, GLASS);
      const from = y + cab + (type === 'trailer' ? 2 : 0);
      if (type === 'trailer') rect(l, 9, y + cab, 2, 2, C.dark);
      topCargo(l, m.shape.cargo, m, x, from, w, len - (from - y));
    }
    rect(l, x, y, 2, 1, C.light);
    rect(l, x + w - 2, y, 2, 1, C.light);
    rect(l, x, y + len - 1, 2, 1, TAIL);
    rect(l, x + w - 2, y + len - 1, 2, 1, TAIL);
  });
  topHead(g, x + 2, y + (type === 'car' ? 9 : 4));
}

/** Cargo from the side over the bed from `x` for `w` columns, its floor at `y`. */
function sideCargo(l, kind, m, x, w, y) {
  if (kind === 'open') { rect(l, x, y - 3, w, 3, C.metal); return; }
  if (kind === 'tipper') { rect(l, x, y - 6, w, 6, m.trim); line(l, x, y - 6, x + w - 1, y - 8, '#8e5a2b', 2); return; }
  if (kind === 'crane') { rect(l, x, y - 3, w, 3, C.metal); line(l, x + w - 3, y - 3, x + 2, y - 12, '#f2c230', 2); return; }
  if (kind === 'flat') { rect(l, x, y - 2, w, 2, C.metal); return; }
  if (kind === 'tank') { rect(l, x, y - 9, w, 8, m.trim); rect(l, x + 1, y - 8, w - 2, 1, '#ffffff'); return; }
  if (kind === 'cars') { rect(l, x, y - 2, w, 2, C.metal); rect(l, x + 1, y - 6, 8, 4, '#c0392b'); rect(l, x + 11, y - 6, 8, 4, '#2f7fd6'); rect(l, x + 2, y - 12, 8, 4, '#2e9e57'); line(l, x, y - 7, x + w - 1, y - 7, C.metal); return; }
  rect(l, x, y - 12, w, 12, kind === 'cold' ? '#e9eef2' : m.trim);
  if (kind === 'container') for (let c = x + 1; c < x + w; c += 3) rect(l, c, y - 11, 1, 10, C.dark);
  if (kind === 'cold') rect(l, x + w - 3, y - 14, 3, 2, m.trim);
}

/** The goat's head at a side window, facing right: fur, nose, a horn over it. */
function sideHead(l, x, y) {
  rect(l, x, y, 4, 3, C.fur);
  set(l, x + 3, y + 1, C.nose);
  set(l, x + 2, y, INK);
  set(l, x, y - 1, C.horn);
}

/** A model from the side, facing right, on the 36 × 38 grid. */
function sideVehicle(g, id) {
  const m = MODELS[id];
  const type = itemOf(id).vehicle;
  const ground = SIZE.side.h - HEADROOM.side - 1;
  const r = 3;
  const wheels = { car: [8, 27], truck: [6, 14, 28], bus: [7, 28], trailer: [4, 10, 22, 30] }[type];
  part(g, (l) => {
    if (type === 'car') {
      const top = ground - (m.shape.tall ? 13 : m.shape.low ? 9 : 11);
      rect(l, 2, ground - 7, 32, 5, m.body);
      rect(l, 9, top, 17, ground - 7 - top, m.body);
      rect(l, 11, top + 1, 6, ground - 9 - top, GLASS);
      rect(l, 19, top + 1, 6, ground - 9 - top, GLASS);
      if (m.shape.bed) { rect(l, 2, ground - 9, 8, 2, m.trim); rect(l, 9, top, 2, ground - 7 - top, m.body); }
      if (m.shape.stripe) rect(l, 2, ground - 5, 32, 1, INK);
      if (m.shape.rack) rect(l, 10, top - 1, 15, 1, C.metal);
      rect(l, 33, ground - 6, 1, 2, C.light);
      rect(l, 2, ground - 6, 1, 2, TAIL);
      sideHead(l, 20, top + 2);
    } else if (type === 'bus') {
      const top = ground - (m.shape.tall ? 18 : 15);
      rect(l, 1, top, 34, ground - 2 - top, m.body);
      for (let x = 3; x < 30; x += 5) rect(l, x, top + 2, 4, 4, GLASS);
      if (m.shape.deck) for (let x = 3; x < 30; x += 5) rect(l, x, top + 8, 4, 3, GLASS);
      rect(l, 30, top + 2, 4, 7, GLASS);
      rect(l, 1, ground - 5, 34, 1, m.trim);
      rect(l, 34, ground - 4, 1, 2, C.light);
      sideHead(l, 30, top + 4);
    } else {
      const cab = type === 'trailer' ? 26 : 25;
      rect(l, cab, ground - 13, 34 - cab, 11, m.body);
      rect(l, cab + 4, ground - 12, 4, 4, GLASS);
      rect(l, 34, ground - 4, 1, 2, C.light);
      rect(l, 1, ground - 3, cab - 1, 1, C.dark);
      sideCargo(l, m.shape.cargo, m, 1, cab - (type === 'trailer' ? 3 : 1), ground - 3);
      sideHead(l, cab + 4, ground - 11);
    }
  });
  for (const x of wheels) sideWheel(g, x, ground - r, r, false);
}

/** True when `look.bike` is a vehicle model rather than a xe máy. */
const isModel = (bike) => Boolean(MODELS[bike]);

/** The body of `bike` in the top view, in grid rows and columns from the grid's middle: where its lights go. */
export function bodyOf(bike) {
  if (!isModel(bike)) return { top: 1, bottom: 30, half: 7 };
  const car = itemOf(bike).vehicle === 'car';
  const top = car ? 4 : 1;
  return { top, bottom: top + MODELS[bike].shape.len, half: car ? 6 : 8 };
}

/** The colour grid of the goat riding `look` (`{ bike, outfit, trail }`; unknown ids fall back to the defaults; a vehicle model is driven, no outfit) in `view` (`side` or `top`). */
export function riderGrid(view, look) {
  if (isModel(look.bike)) return vehicleGrid(view, look);
  const bike = BIKES[look.bike] ? look.bike : DEFAULTS.bike;
  const outfit = OUTFITS[look.outfit] ?? OUTFITS[DEFAULTS.outfit];
  const g = grid(SIZE[view].w, SIZE[view].h, HEADROOM[view]);
  if (view === 'side') {
    sideBike(g, bike);
    sideGoat(g, bike, outfit);
    sideFront(g, bike, outfit);
  } else {
    (TRAILS[look.trail] ?? TRAILS[DEFAULTS.trail])(g, bodyOf(bike).bottom);
    topBike(g, bike);
    topGoat(g, outfit);
  }
  return g;
}

function vehicleGrid(view, look) {
  const g = grid(SIZE[view].w, SIZE[view].h, HEADROOM[view]);
  if (view === 'side') sideVehicle(g, look.bike);
  else {
    (TRAILS[look.trail] ?? TRAILS[DEFAULTS.trail])(g, bodyOf(look.bike).bottom);
    topVehicle(g, look.bike);
  }
  return g;
}

/** Paint grid `g` on a 2D context at (`x`, `y`), `scale` canvas pixels a cell; for the runner, which draws on its own canvas. */
export function drawGrid(context, g, x = 0, y = 0, scale = 1) {
  g.px.forEach((c, i) => {
    if (!c) return;
    context.fillStyle = c;
    context.fillRect(x + (i % g.w) * scale, y + Math.floor(i / g.w) * scale, scale, scale);
  });
}

/** The canvas of a sprite for the page's HTML; `paintSprites` draws it after render. */
export function spriteHtml(view, look, className = '') {
  const { w, h } = SIZE[view];
  return `<canvas class="sprite sprite-${view} ${className}" width="${w}" height="${h}" data-sprite="${view}" data-bike="${look.bike}" data-outfit="${look.outfit}" data-trail="${look.trail ?? ''}" aria-hidden="true"></canvas>`;
}

/** Draw every sprite canvas under `root`. */
export function paintSprites(root) {
  root.querySelectorAll('canvas[data-sprite]').forEach((canvas) => {
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(context, riderGrid(canvas.dataset.sprite, canvas.dataset));
  });
}
