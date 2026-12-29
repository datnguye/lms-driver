import { box, dot, line, lit, oval, ring, studio, text } from './draw.js';

/** The warning lamps, drawn in a 40×40 box. */
const LAMPS = {
  temp: ['c-red', '<path d="M17 24V8a3 3 0 0 1 6 0v16M23 11h5M23 16h5M23 21h5"/><circle cx="20" cy="27" r="4"/><path d="M5 27q3-3 6 0M29 27q3-3 6 0M5 35q3.7-3 7.5 0t7.5 0 7.5 0 7.500 0"/>'],
  engine: ['c-amber', '<path d="M12 14h5v-3h-4M17 11h6M17 14h8l3 4h3v-3h4v14h-4v-3h-3l-3 5H15l-4-4H8v4M8 27V16M4 21h4M8 18h4v-4"/>'],
  tyre: ['c-amber', '<path d="M11 32Q4 20 12 8M29 32Q36 20 28 8M11 32H29M14 32v3M20 32v3M26 32v3M20 12v10M20 26v1"/>'],
  abs: ['c-amber', '<circle cx="20" cy="20" r="12"/><path d="M6 9Q0 20 6 31M34 9Q40 20 34 31"/><text x="20" y="24" text-anchor="middle" class="glyph">ABS</text>'],
  steering: ['c-red', '<circle cx="16" cy="20" r="12"/><circle cx="16" cy="20" r="3"/><path d="M4 18h9M19 18h9M16 23v9M35 10v13M35 29v1"/>'],
  hazard: ['c-red', '<path d="M20 5 36 33H4Z"/><path d="M20 15 28 28.500H12Z"/>'],
  eco: ['c-green', '<text x="20" y="26" text-anchor="middle" class="glyph big">ECO</text>'],
  handbrake: ['c-red', '<circle cx="20" cy="20" r="11"/><path d="M7 9Q1 20 7 31M33 9Q39 20 33 31"/><text x="20" y="25" text-anchor="middle" class="glyph big">P</text>'],
  oil: ['c-red', '<path d="M8 18h14l12-5-9 15H8ZM8 21H3v-5l5 2M13 18v-4h5v4M12 14h7"/><path d="M36 20q-3 5 0 6q3-1 0-6Z"/>'],
  door: ['c-red', '<path d="M14 6h12l3 9v18H11V15ZM12 16h16M11 22 3 29M29 22l8 7"/>'],
  belt: ['c-red', '<circle cx="20" cy="8" r="4.500"/><path d="M11 34V21q0-6 9-6t9 6v13M13 17 28 33"/>'],
  fuel: ['c-amber', '<path d="M9 34V8q0-2 2-2h11q2 0 2 2v26M6 34h21M13 11h7v7h-7ZM24 17h3v11q0 3 2.500 3t2.500-3V15l-4-5"/>'],
};
/** The lamps of each lesson, as they sit on its dashboard. */
const BOARDS = { lamps: ['temp', 'engine', 'tyre', 'abs', 'steering', 'hazard', 'eco'], dash: ['handbrake', 'oil', 'door', 'belt', 'fuel'] };
const COLOURS = { 'c-red': 'đỏ: nguy hiểm', 'c-amber': 'vàng: cần kiểm tra', 'c-green': 'xanh: đang bật' };
const NOTES = { hazard: 'đỏ: nút do bạn bấm', handbrake: 'đỏ: phanh đỗ đang kéo', belt: 'đỏ: nhắc cài dây đai', door: 'đỏ: đóng cửa rồi mới đi', fuel: 'vàng: sắp hết nhiên liệu' };

/** A dial at rest behind the lamps, its needle trembling as the engine runs. */
const gauge = (x, y, angle) => `${ring(x, y, 34, 'c-rim thin')}${dot(x, y, 32, 'c-face')}${Array.from({ length: 9 }, (_, i) => `<path d="M${x} ${y - 28}V${y - 23}" class="c-tick" transform="rotate(${i * 30 - 120} ${x} ${y})"/>`).join('')}<g transform="rotate(${angle - 90} ${x} ${y})"><path d="M${x} ${y + 6}V${y - 24}" class="c-needle tremble" style="transform-origin:${x}px ${y}px"/></g>${dot(x, y, 4, 'c-dark')}`;
const lampFig = (board) => ({ opt }) => {
  const top = Math.ceil(board.length / 2);
  const seat = board.map((id, i) => { const row = i < top ? top : board.length - top; return [id, 200 + ((i < top ? i : i - top) - (row - 1) / 2) * 92, i < top ? 78 : 164]; });
  return `${studio}${oval(200, 232, 190, 9, 'shade')}${lit('M12 226V96Q14 24 86 22H314Q386 24 388 96V226Z', 'c-dash', 'gloss')}${line('M22 218V98Q26 34 88 32H312Q374 34 378 98V218Z', 'c-cluster')}
    ${seat.map(([id, x, y]) => `<g transform="translate(${x - 34} ${y - 34})" class="c-lampbox ${LAMPS[id][0]} ${id === opt ? 'lit' : ''}">${id === opt ? dot(34, 34, 62, `glow-${LAMPS[id][0].slice(2)} pulse`) : ''}<rect width="68" height="68" rx="12"/><g transform="translate(10 10) scale(1.2)">${LAMPS[id][1]}</g></g>`).join('')}
    ${board.length > 5 ? '' : `${gauge(60, 150, 38)}${gauge(340, 150, 62)}`}
    ${text(200, 254, NOTES[opt] ?? COLOURS[LAMPS[opt][0]], 'b', 'middle')}`;
};
export const LAMP_FIGURES = { lamps: lampFig(BOARDS.lamps), dash: lampFig(BOARDS.dash) };
