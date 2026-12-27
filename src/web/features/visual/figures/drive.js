import { SIGHTS, bendLimit, brakeHeat, doorHits, goesDown, holdsBend, launchAt, motoStop, seatState, sightStop } from '../business/readouts.js';
import { RAD, arrow, box, dot, line, n1, text } from './draw.js';

function seatFig({ v, opt }) {
  if (opt === 'hands') {
    const hand = (hour) => { const a = (hour * 30 - 90) * RAD; return dot(n1(200 + 88 * Math.cos(a)), n1(130 + 88 * Math.sin(a)), 15, 'c-on'); };
    const hours = Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * 30 - 90) * RAD; return text(n1(200 + 116 * Math.cos(a)), n1(135 + 116 * Math.sin(a)), i + 1, [2, 3, 4, 9, 10].includes(i + 1) ? 'b' : 'sm', 'middle'); }).join('');
    return `${dot(200, 130, 88, 'c-rim')}${line('M112 130H288M200 130V218', 'c-rim')}${dot(200, 130, 24, 'c-dark')}${hand(9.5)}${hand(3)}${hours}${text(6, 238, 'tay trái')}${text(6, 256, '9 đến 10 giờ', 'b')}${text(394, 238, 'tay phải', '', 'end')}${text(394, 256, '2 đến 4 giờ', 'b', 'end')}`;
  }
  if (opt === 'pedals') {
    return `${box(50, 150, 84, 40, 'c-dim', 10)}${text(92, 175, 'để chân', '', 'middle')}${box(170, 90, 74, 46, 'c-on', 8)}${text(207, 118, 'phanh', 'c-ononfill b', 'middle')}${box(296, 90, 40, 100, 'c-dark', 8)}${text(316, 210, 'ga', 'b', 'middle')}
      ${line('M92 260V212', 'c-body foot')}${line('M262 262 236 170', 'c-body foot')}${line('M262 160Q292 130 296 142', 'c-way')}${arrow(297, 144, 60, 'c-onfill')}${text(92, 40, 'chân trái', 'b', 'middle')}${text(92, 58, 'không dùng', '', 'middle')}${text(262, 40, 'chân phải', 'b', 'middle')}${text(262, 58, 'chuyển qua lại phanh và ga', '', 'middle')}`;
  }
  if (opt === 'handbrake') {
    return `${box(120, 196, 190, 30, 'c-block', 8)}<g transform="rotate(-34 150 200)" class="see">${box(140, 188, 160, 22, 'c-metal', 11)}</g>${box(140, 184, 160, 22, 'c-dark', 11)}${box(292, 188, 18, 14, 'c-on', 5)}${dot(150, 198, 9, 'c-pale')}
      ${line('M286 104Q318 134 316 166', 'c-way')}${arrow(316, 172, 90, 'c-onfill')}${text(296, 96, 'đẩy về trước, hết cỡ', 'b', 'middle')}${line('M302 220V206', 'c-line thin')}${text(302, 238, 'bóp khóa hãm', 'b', 'middle')}${text(20, 40, 'đang kéo: hãm bánh xe')}${text(20, 62, 'hạ xuống: đã nhả')}${text(20, 170, '← phía sau xe')}`;
  }
  const seat = 176 - v * 1.1;
  const state = seatState(v);
  const [hipX, hipY, footX, footY] = [seat + 18, 176, 292, 196];
  const reach = Math.min(176, Math.hypot(footX - hipX, footY - hipY));
  const angle = Math.atan2(footY - hipY, footX - hipX);
  const lift = Math.acos(reach / 2 / 90);
  const [kneeX, kneeY] = [hipX + 90 * Math.cos(angle - lift), hipY + 90 * Math.sin(angle - lift)];
  const [toeX, toeY] = [hipX + reach * Math.cos(angle), hipY + reach * Math.sin(angle)];
  const arm = Math.min(142, 252 - seat - 8);
  return `${line('M10 226H390', 'c-line')}${line(`M${n1(seat)} 96 ${n1(seat + 8)} 192H${n1(seat + 62)}`, 'c-seat')}${line('M250 92 270 146', 'c-rim')}${line('M260 118 340 150', 'c-rod slim')}${line('M286 176 304 214', 'c-shaft on')}${text(312, 214, 'phanh')}
    ${line(`M${n1(hipX)} ${hipY}L${n1(kneeX)} ${n1(kneeY)} ${n1(toeX)} ${n1(toeY)}`, 'c-limb')}${line(`M${n1(hipX)} ${hipY}L${n1(seat + 10)} 112`, 'c-body')}${dot(n1(seat + 14), 72, 17, 'c-skin')}${line(`M${n1(seat + 16)} 116L${n1(seat + 16 + arm * 0.5)} ${arm < 100 ? 150 : 132} ${n1(seat + 16 + arm)} 118`, 'c-limb arm')}
    ${text(200, 30, { near: '✕ quá sát', good: '✓ vừa tầm', far: '✕ quá xa' }[state], state === 'good' ? 'b' : 'b c-badtext', 'middle')}${text(262, 84, 'vô lăng')}${text(200, 252, 'lưng thẳng, tựa vào ghế', '', 'middle')}`;
}

function launchFig(state) {
  const { clutch, brake, gas, hand, went } = launchAt(state);
  const stalled = state.opt === 'rush' && state.v >= 55;
  const auto = state.opt === 'auto';
  const pedal = (x, name, down, note) => `${box(x, 34, 58, 96, 'c-dim', 8)}${box(x, 34, 58, n1(down * 0.96), down > 0 ? 'c-on' : 'c-dim', 8)}${text(x + 29, 150, name, 'b', 'middle')}${text(x + 29, 168, note ?? `${Math.round(down)}%`, 'sm', 'middle')}`;
  const x = 60 + went * 2.4;
  return `${text(200, 20, 'mức đạp từng bàn đạp', '', 'middle')}${auto ? `${box(24, 34, 58, 96, 'c-dim see', 8)}${text(53, 78, 'không', 'sm', 'middle')}${text(53, 96, 'có', 'sm', 'middle')}${text(53, 150, 'côn', 'b', 'middle')}` : pedal(24, 'côn', clutch)}${pedal(112, 'phanh', brake)}${pedal(200, 'ga', gas)}
    ${box(290, 34, 90, 40, hand > 0.5 ? 'c-tile now' : 'c-tile', 8)}${text(335, 52, auto ? 'phanh đỗ' : 'phanh tay', 'sm', 'middle')}${text(335, 68, hand > 0.5 ? 'đang kéo' : 'đã nhả', 'b', 'middle')}
    ${box(290, 88, 90, 40, 'c-tile', 8)}${text(335, 106, 'cần số', 'sm', 'middle')}${text(335, 122, auto ? (state.v >= 15 ? 'D' : 'P') : state.v >= 20 ? 'số 1' : 'số 0', 'b', 'middle')}
    ${box(0, 214, 400, 34, 'r-road', 0)}${line('M0 231H400', 'r-dash')}<g transform="translate(${n1(x)} 212)">${line('M-28 0V-10Q-26 -16 -18 -17L-10 -28H12L22 -17Q30 -16 30 -8V0Z', stalled ? 'c-dark' : 'c-on')}${line('M-6 -25H9L16 -17H-11Z', 'c-glass')}${dot(-16, 0, 7, 'c-tyre')}${dot(18, 0, 7, 'c-tyre')}</g>${stalled ? text(n1(x + 42), 206, '✕ chết máy', 'b c-badtext') : ''}`;
}

const HILL = (x) => 232 - 150 * Math.exp(-(((x - 200) / 92) ** 2));
function hillFig(state) {
  const { v, opt } = state;
  const x = opt === 'neutral' && !goesDown(v) ? 40 + 10 * Math.sin(v / 8) : 30 + v * 3.4;
  const slope = Math.atan2(HILL(x + 4) - HILL(x - 4), 8) / RAD;
  const heat = brakeHeat(state);
  const ground = Array.from({ length: 41 }, (_, i) => `${i * 10} ${n1(HILL(i * 10))}`).join(' ');
  return `${box(0, 0, 400, 270, 'r-sky', 0)}${line(`M0 270L${ground} 400 270Z`, 'r-grass')}${line(`M${ground}`, 'r-ridge')}
    <g transform="translate(${n1(x)} ${n1(HILL(x) - 7)}) rotate(${n1(slope)})">${line('M-28 0V-10Q-26 -16 -18 -17L-10 -28H12L22 -17Q30 -16 30 -8V0Z', 'v v-you')}${line('M-6 -25H9L16 -17H-11Z', 'c-glass')}${dot(-16, 0, 7, heat > 0.6 ? 'c-hot' : 'c-tyre')}${dot(18, 0, 7, heat > 0.6 ? 'c-hot' : 'c-tyre')}</g>
    ${text(12, 24, { low: 'số thấp', high: 'số cao', neutral: 'số N (số 0)' }[opt], 'on-grass b')}${text(388, 24, 'độ nóng của phanh', 'on-grass', 'end')}${box(294, 32, 94, 16, 'c-dim', 6)}${heat > 0 ? box(294, 32, n1(94 * heat), 16, heat > 0.6 ? 'c-hot' : 'c-oil', 6) : ''}${text(341, 66, heat > 0.6 ? '✕ quá nóng' : heat > 0.3 ? 'nóng lên' : 'mát', heat > 0.6 ? 'on-grass b' : 'on-grass', 'middle')}
    ${text(60, 258, 'lên dốc →', 'on-grass', 'middle')}${text(340, 258, 'xuống dốc →', 'on-grass', 'middle')}`;
}

function curveFig(state) {
  const holds = holdsBend(state);
  const over = Math.min(1, Math.max(0, (state.v - bendLimit(state.opt)) / 30));
  const end = holds ? [330, 60] : [n1(300 - 60 * over), 22];
  const path = holds ? 'M182 262V190Q182 78 296 78H392' : `M218 262V190Q218 100 ${end[0]} ${end[1]}`;
  const at = holds ? [262, 84, -14] : [end[0], end[1], n1(Math.atan2(end[1] - 100, end[0] - 218) / RAD)];
  return `${box(0, 0, 400, 270, 'r-grass', 0)}${line('M200 280V190Q200 98 296 98H410', `r-bend ${state.opt}`)}${line('M200 280V190Q200 98 296 98H410', 'r-mid')}
    ${line('M218 262V190Q218 116 296 116H392', holds ? 'w on' : 'w off')}${holds ? '' : line(path, 'w no')}
    <g transform="${holds ? 'translate(256 122) rotate(-24)' : `translate(${at[0]} ${at[1]}) rotate(${at[2]})`}">${box(-17, -8.5, 34, 17, 'v v-you', 5)}${box(4, -6, 5, 12, 'v-glass', 1)}${box(-12, -5.500, 4, 11, 'v-glass', 1)}</g>
    ${holds ? text(290, 160, '✓ bám đường', 'on-grass b', 'middle') : text(80, 40, '✕ văng ra ngoài', 'on-grass b', 'middle')}
    ${text(12, 236, { dry: 'mặt đường khô', wet: 'đường ướt', mud: 'đường lầy, trơn' }[state.opt], 'on-grass b')}${text(12, 256, `đang chạy ${state.v} km/h`, 'on-grass')}`;
}

const GROUNDS = {
  ditch: (x) => 190 + 34 * Math.exp(-(((x - 210) / 17) ** 4)),
  holes: (x) => 190 + 7 * Math.max(0, Math.sin((x - 60) / 13)) * (x > 60 && x < 350 ? 1 : 0),
  water: (x) => 190 + 34 * Math.exp(-(((x - 210) / 105) ** 4)),
};
function roughFig({ v, opt }) {
  const ground = GROUNDS[opt];
  const front = 66 + v * 3.2;
  const back = front - 62;
  const [fy, by] = [ground(front) - 13, ground(back) - 13];
  const tilt = Math.atan2(fy - by, 62) / RAD;
  const profile = Array.from({ length: 81 }, (_, i) => `${i * 5} ${n1(ground(i * 5))}`).join(' ');
  return `${box(0, 0, 400, 270, 'r-sky', 0)}<g transform="translate(${n1((front + back) / 2)} ${n1((fy + by) / 2)}) rotate(${n1(tilt)})">${line('M-52 4V-18Q-50 -28 -36 -30L-20 -50H20L38 -30Q52 -28 54 -16V4Z', 'v v-you')}${line('M-12 -45H17L29 -30H-24Z', 'c-glass')}</g>
    ${dot(n1(front), n1(fy), 13, 'c-tyre')}${dot(n1(front), n1(fy), 6, 'c-metal')}${dot(n1(back), n1(by), 13, 'c-tyre')}${dot(n1(back), n1(by), 6, 'c-metal')}
    ${line(`M0 270L${profile} 400 270Z`, 'r-road')}${opt === 'water' ? line(`M96 196H324L${Array.from({ length: 24 }, (_, i) => { const x = 324 - i * 10; return `${x} ${n1(Math.max(196, ground(x)))}`; }).join(' ')}Z`, 'r-flood') : ''}
    ${text(200, 256, { ditch: 'rãnh cắt ngang đường', holes: 'nhiều ổ gà', water: 'đoạn ngập nước' }[opt], 'on-road b', 'middle')}${text(12, 26, { ditch: 'số 1', holes: 'số thấp, đi chậm', water: 'số thấp, đều ga' }[opt], 'on-grass b')}`;
}

/** 3 pixels a metre from the car's nose at x 60. */
const metreAt = (m) => n1(60 + m * 3);
function sightFig(state) {
  const need = sightStop(state);
  const sight = SIGHTS[state.opt];
  const late = need > sight;
  return `${box(0, 0, 400, 270, 'n-dark', 0)}${box(0, 70, 400, 92, 'n-road', 0)}${line('M0 116H400', 'r-mid')}${line(`M58 134 ${metreAt(sight)} 96V160L58 142Z`, 'n-beam')}${state.opt === 'fog' ? Array.from({ length: 14 }, (_, i) => dot(120 + ((i * 61) % 280), 66 + ((i * 37) % 100), 26, 'n-fog')).join('') : ''}
    <g transform="translate(42 138)">${box(-17, -8.5, 34, 17, 'v v-you', 5)}${box(4, -6, 5, 12, 'v-glass', 1)}</g>${state.opt === 'near' ? `<g transform="translate(330 94) rotate(180)">${box(-17, -8.5, 34, 17, 'v v-blue', 5)}${line('M17 -6 60 -20V6L17 6Z', 'n-beam')}</g>${line('M56 144Q90 162 128 172', 'c-way')}${arrow(131, 173, 14, 'c-onfill')}${text(140, 180, 'nhìn chếch sang lề phải', 'n-text')}` : ''}
    ${box(metreAt(sight), 128, 8, 24, 'c-hot', 2)}${sight > 90 ? text(metreAt(sight) - 6, 145, 'vật cản', 'halo', 'end') : text(metreAt(sight) + 14, 145, 'vật cản', 'halo')}${text(Math.min(330, metreAt(sight)), 60, `thấy tới ${sight} m`, 'n-text b', 'middle')}${line(`M${metreAt(sight) + 4} 66V126`, 'n-line')}
    ${text(12, 206, 'cần để dừng', 'n-text')}${box(60, 214, Math.min(338, n1(need * 3)), 16, late ? 'c-bad' : 'c-good', 4)}${text(12, 252, late ? `✕ ${Math.round(need)} m: thấy vật cản thì đã muộn` : `✓ ${Math.round(need)} m: còn kịp dừng`, 'n-text b')}
    ${text(12, 26, { far: 'đèn chiếu xa, đường vắng', near: 'đèn chiếu gần, có xe ngược chiều', fog: 'sương mù, mưa to: đèn gần và đèn sương mù' }[state.opt], 'n-text b')}`;
}

function doorFig(state) {
  const hits = doorHits(state);
  const angle = n1(state.v * 0.68);
  const bikeX = state.v <= 35 ? 40 + state.v * 1.6 : 192 - 56 * Math.cos(angle * RAD);
  return `${box(0, 0, 400, 270, 'r-grass', 0)}${box(0, 30, 400, 190, 'r-road', 0)}${line('M0 62H400', 'r-mid')}${line('M0 218H400', 'r-edge')}
    ${box(120, 142, 170, 70, 'v v-you', 18)}${box(222, 150, 22, 54, 'v-glass', 5)}${box(140, 152, 14, 50, 'v-glass', 5)}${dot(196, 162, 11, 'v v-skin')}
    <g transform="rotate(${angle} 214 142)">${box(158, 137, 56, 7, hits ? 'c-bad' : 'c-on', 3)}</g>
    ${state.opt === 'bike' ? `<g transform="translate(${n1(bikeX)} ${104}) ${hits ? 'rotate(16)' : ''} scale(1.7)">${box(-12, -2.5, 24, 5, 'v v-tyre', 2.5)}${box(-6, -6, 9, 12, 'v v-red', 4)}${dot(1, 0, 4, 'v v-skin')}</g>${text(n1(bikeX), 84, 'xe máy', 'on-road', 'middle')}` : ''}
    ${state.v > 0 && state.v <= 35 ? `${line('M190 150Q150 120 92 122', 'c-way')}${arrow(88, 122, 182, 'c-onfill')}${text(290, 122, 'mở hé, nhìn ra sau', 'on-road b', 'middle')}` : ''}${hits ? text(390, 122, '✕ chắn đường xe máy', 'on-road b', 'end') : ''}
    ${text(200, 246, 'lề đường bên phải', 'on-grass', 'middle')}${text(388, 84, 'xe chạy hướng này →', 'on-road sm', 'end')}`;
}

function motoFig(state) {
  const need = motoStop(state);
  const front = state.opt !== 'rear';
  const rear = state.opt !== 'front';
  const bar = n1(Math.min(376, need * 3.6));
  return `${line('M10 176H390', 'c-line')}${dot(140, 146, 30, 'c-tyre')}${dot(262, 146, 30, 'c-tyre')}${dot(140, 146, 13, rear ? 'c-on' : 'c-metal')}${dot(262, 146, 13, front ? 'c-on' : 'c-metal')}
    ${line('M262 146 240 74 226 66', 'c-rod')}${line('M118 118Q120 92 150 92H196L204 128H232L244 88 254 112Q236 146 208 146H168Q168 118 140 116Z', 'v v-red')}${line('M230 66 222 44', 'c-rod slim')}${box(212, 34, 16, 12, 'c-metal', 4)}${line('M128 90H188', 'c-seat')}${line('M150 86 160 46', 'c-body')}${dot(164, 20, 15, 'c-skin')}${line('M160 52 196 74 228 68', 'c-limb arm')}${line('M154 88 196 98 204 126', 'c-limb')}
    ${text(140, 196, rear ? 'bóp phanh sau' : 'không bóp', rear ? 'b' : '', 'middle')}${text(262, 196, front ? 'bóp phanh trước' : 'không bóp', front ? 'b' : '', 'middle')}${state.opt === 'front' ? text(302, 60, '✕ dễ ngã', 'b c-badtext') : ''}
    ${text(12, 222, `dừng sau ${Math.round(need)} m`, 'b')}${box(12, 230, 376, 18, 'c-dim', 5)}${box(12, 230, bar, 18, state.opt === 'both' ? 'c-good' : 'c-bad', 5)}`;
}

/** Kỹ thuật lái, one pure function per lesson: the state in, the drawing out. */
export const DRIVE_FIGURES = { seat: seatFig, launch: launchFig, hill: hillFig, curve: curveFig, rough: roughFig, sight: sightFig, door: doorFig, moto: motoFig };
