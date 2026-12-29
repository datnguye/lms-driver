import { GEARS, STROKES, brakeState, clutchState, strokeAt, wheelAngles } from '../business/readouts.js';
import { RAD, arrow, box, dot, line, lit, n1, oval, ring, shadow, sideBody, studio, text, tube, wheel } from './draw.js';

const STROKE_LOOKS = [['pít tông đi xuống ↓', 'c-cool'], ['pít tông đi lên ↑', 'c-mix'], ['pít tông đi xuống ↓', 'c-hot'], ['pít tông đi lên ↑', 'c-ash']];
function engineFig({ v, opt }) {
  const no = strokeAt(v); const a = v * RAD; const diesel = opt === 'diesel';
  const pinX = 110 + 30 * Math.sin(a); const pinY = 212 - 30 * Math.cos(a);
  const top = 212 - (30 * Math.cos(a) + Math.sqrt(78 ** 2 - (30 * Math.sin(a)) ** 2)) - 20;
  const lift = (k) => (no === k ? 10 * Math.sin((v - k * 180) * RAD) : 0);
  const valve = (x, dy, open) => `<g transform="translate(${x} ${dy.toFixed(1)})">${box(-1.5, 14, 3, 58, 'c-metal', 1)}${line('M-11 74-3 67H3L11 74Z', open ? 'c-on' : 'c-metal')}</g>`;
  const fire = v >= 355 && v <= 400;
  const burn = no === 2 ? Math.max(0, 1 - (v - 360) / 180) : 0;
  const dots = Array.from({ length: 22 }, (_, i) => dot((76 + ((i * 29) % 68)).toFixed(1), (78 + (((i * 37) % 100) / 100) * Math.max(2, top - 82)).toFixed(1), no === 3 ? 2.6 : 1.7, no === 3 ? 'c-soot' : 'c-dot')).join('');
  return `${studio}${shadow(110, 258, 60, 6)}${box(58, 30, 104, 44, 'c-block', 6)}${[36, 48, 60, 84, 96, 108, 120, 132, 144].map((y) => box(y < 74 ? 60 : 52, y, y < 74 ? 100 : 116, 3, 'c-fin', 1.5)).join('')}
    ${line('M22 42H92V70H82V58H22Z', 'c-cool soft')}${line('M198 42H128V70H138V58H198Z', 'c-ash soft')}
    ${no === 0 ? arrow(44, 50, 0) : ''}${no === 3 ? arrow(182, 50, 0) : ''}
    ${box(58, 74, 12, 88, 'c-block', 0)}${box(150, 74, 12, 88, 'c-block', 0)}
    ${box(70, 74, 80, (top - 74).toFixed(1), STROKE_LOOKS[no][1], 0)}${burn ? `<g opacity="${n1(burn)}">${box(70, 74, 80, (top - 74).toFixed(1), 'c-fire', 0)}${dot(110, 80, 70, 'glow-amber')}</g>` : ''}<g class="jitter">${dots}</g>${no === 0 ? line('M24 50H86V72', 'c-draught') : ''}${no === 3 ? line('M134 72V50H196', 'c-draught hot') : ''}
    ${diesel ? line('M106 24H114V68L110 76 106 68Z', fire ? 'c-on' : 'c-metal') : `${box(106, 24, 8, 44, 'c-pale', 2)}${line('M110 68V74M106 77H112', 'c-line')}`}
    ${fire ? (diesel ? line('M110 76 92 84M110 76 102 86M110 76 118 86M110 76 128 84', 'c-spray') : line('M110 72 114 78 109 79 113 86', 'c-bolt')) : ''}
    ${valve(87, lift(0), no === 0)}${valve(133, lift(3), no === 3)}
    ${dot(110, 212, 42, 'c-room')}${ring(110, 212, 42, 'c-case')}
    <g transform="rotate(${v} 110 212)">${line('M100 212 104 176H116L120 212 130 236A32 32 0 0 1 90 236Z', 'c-dark')}</g>
    ${tube(`M${pinX.toFixed(1)} ${pinY.toFixed(1)}L110 ${(top + 20).toFixed(1)}`, 'c-rod')}
    ${box(71, top.toFixed(1), 78, 32, 'c-metal', 4)}${box(71, top.toFixed(1), 78, 32, 'side', 4)}${line(`M71 ${(top + 6).toFixed(1)}H149M71 ${(top + 11).toFixed(1)}H149`, 'c-line thin')}
    ${text(110, (top + 27).toFixed(1), 'pít tông', 'c-onmetal sm', 'middle')}
    ${dot(pinX.toFixed(1), pinY.toFixed(1), 6, 'c-pale')}${dot(110, 212, 6, 'c-pale')}
    ${text(6, 28, 'van nạp')}${text(168, 28, 'van xả')}${text(158, 190, 'thanh')}${text(158, 206, 'truyền')}${text(8, 208, 'trục')}${text(8, 224, 'khuỷu')}
    ${STROKES.map((name, i) => `${box(236, 36 + i * 54, 160, 48, i === no ? 'c-tile now' : 'c-tile', 8)}${text(246, 56 + i * 54, `${i + 1}. ${name}${i === 2 ? ' (sinh công)' : ''}`, 'b')}${text(246, 75 + i * 54, STROKE_LOOKS[i][0], 'sm')}`).join('')}`;
}

function oilFig({ v, opt }) {
  const level = 240 - v * 0.62; const mark = 190 - (v - 30) * 2; const flows = v >= 30; const foam = v >= 84; const wiped = opt === 'wiped';
  return `${studio}${line('M20 24H190V172H176L164 244H46L34 172H20Z', 'c-block')}${line('M32 36H178V166H166L155 236H55L44 166H32Z', 'c-room')}
    ${line(`M${(55 - ((236 - level) / 70) * 11).toFixed(1)} ${level.toFixed(1)}H${(155 + ((236 - level) / 70) * 11).toFixed(1)}L155 236H55Z`, 'c-oil')}${oval(105, level.toFixed(1), n1(50 + ((236 - level) / 70) * 11), 2.6, 'c-gleam')}
    ${dot(105, 150, 38, 'c-dark')}${ring(105, 150, 33, 'c-rim thin')}<g class="whirl" style="transform-origin:105px 150px">${line('M105 150 105 118M105 150 77 166M105 150 133 166', 'c-seam')}${dot(105, 124, 5, 'c-metal')}</g>${dot(105, 150, 9, 'c-pale')}
    ${foam ? [[78, 180], [92, 186], [106, 184], [120, 187], [132, 180], [99, 176], [116, 176]].map(([x, y], i) => dot(x, y, 4 + (i % 3), 'c-foam')).join('') : ''}${flows ? [[84, 80], [118, 80], [150, 80]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.600" class="c-oil drip" style="--i:${i}"/>`).join('') : ''}
    ${line('M66 222V120H105V141M66 120V60H150M84 60V74M118 60V74M150 60V74', `c-pipe${flows ? ' flow' : ''}`)}
    ${dot(66, 222, 8, flows ? 'c-on' : 'c-metal')}
    ${text(158, 262, 'các-te', '', 'middle')}${text(24, 262, 'bơm dầu')}
    ${text(105, 16, 'khi máy chạy', 'b', 'middle')}${text(300, 20, 'que thăm (tắt máy)', 'b', 'middle')}${ring(288, 36, 9, 'c-rim thin')}${box(278, 46, 20, 208, 'c-pale', 5)}
    ${wiped ? box(278, mark.toFixed(1), 20, (254 - mark).toFixed(1), 'c-oil', 5) : line('M278 62Q286 54 290 70T298 60V92Q290 84 288 104T278 98ZM278 122Q290 116 298 130V150Q286 142 278 156ZM278 176Q288 168 298 182V249Q298 254 293 254H283Q278 254 278 249Z', 'c-oil')}
    ${box(278, 46, 20, 208, 'side', 5)}${line('M270 110H306M270 190H306', 'c-line')}${text(312, 115, 'tối đa')}${text(312, 195, 'tối thiểu')}
    ${wiped ? arrow(262, mark.toFixed(1), 0, 'c-onfill') : text(312, 155, 'khó đọc', 'sm')}`;
}

function driveFig({ v, opt }) {
  const state = clutchState(v); const joined = state !== 'off'; const drives = joined && opt !== 'N'; const back = opt === 'R' ? ' back' : '';
  const live = (on) => (on ? 'c-on' : 'c-metal'); const gap = state === 'off' ? (v * 0.16).toFixed(1) : '0'; const run = drives ? `style="--run:${12 * Math.round(40 / Math.abs(GEARS[opt].ratio) / (state === 'slip' ? 2 : 1))}px"` : '';
  const wheel = (y) => `${box(284, y, 76, 30, 'c-rubber', 7)}${line(`M288 ${y + 15}H356`, `c-tread${drives ? ` spin${back}` : ''}`, run)}${box(284, y, 76, 30, 'sheen', 7)}`;
  return `${studio}${shadow(200, 226, 190, 12)}${[20, 34, 48, 62].map((x) => box(x, 74, 9, 12, 'c-metal', 2)).join('')}${box(6, 84, 78, 72, 'c-on', 8)}${text(45, 125, 'động cơ', 'c-ononfill', 'middle')}
    ${tube('M84 120H96', 'c-shaft on')}${box(96, 92, 7, 56, 'c-on', 2)}<g transform="translate(${gap} 0)">${box(104, 92, 7, 56, state === 'slip' ? 'c-slip' : live(joined), 2)}${tube(`M111 120H${(136 - gap).toFixed(1)}`, `c-shaft${joined ? ' on' : ''}`)}</g>
    ${text(110, 172, { on: 'ly hợp: nối', slip: 'ly hợp: trượt', off: 'ly hợp: ngắt' }[state], '', 'middle')}
    ${box(136, 88, 68, 64, live(drives), 8)}${text(170, 114, 'hộp số', drives ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(170, 138, GEARS[opt].name, `b ${drives ? 'c-ononfill' : 'c-onmetal'}`, 'middle')}
    ${tube('M204 120H302', `c-shaft${drives ? ' on' : ''}`)}${drives ? line('M206 120H300', `c-tread thin spin${back}`, run) : ''}${text(259, 147, 'trục các đăng', '', 'middle')}
    ${tube('M322 48V192', `c-shaft${drives ? ' on' : ''}`)}${dot(322, 120, 21, live(drives))}${dot(322, 120, 21, 'sheen')}${Array.from({ length: 8 }, (_, i) => dot(n1(322 + 16 * Math.cos(i * 45 * RAD)), n1(120 + 16 * Math.sin(i * 45 * RAD)), 1.6, 'c-pale')).join('')}${text(350, 125, 'vi sai')}
    ${wheel(20)}${wheel(190)}${text(322, 240, 'bánh xe chủ động', '', 'middle')}
    ${drives ? arrow(382, 35, opt === 'R' ? 0 : 180, 'c-onfill') + arrow(382, 205, opt === 'R' ? 0 : 180, 'c-onfill') : ''}
    <g transform="rotate(${(v * 0.24).toFixed(1)} 20 196)">${tube('M20 196 58 222', 'c-rod')}${box(48, 214, 26, 9, 'c-dark', 3)}</g>${dot(20, 196, 5, 'c-pale')}${text(84, 240, 'chân côn')}`;
}

function steerFig({ v, opt }) {
  const { inner, outer } = wheelAngles(v); const right = v > 0; const sign = Math.sign(v);
  const [la, ra] = [sign * (right ? outer : inner), sign * (right ? inner : outer)];
  const tip = (x, deg) => [x - 33 * Math.sin(deg * RAD), 92 + 33 * Math.cos(deg * RAD)];
  const [l, r] = [tip(84, la), tip(316, ra)]; const shift = -33 * Math.sin((v / 15) * RAD);
  const wheel = (x, deg) => `<g transform="rotate(${deg.toFixed(1)} ${x} 92)">${box(x - 14, 58, 28, 68, 'c-rubber', 8)}${line(`M${x} 62V122`, 'c-tread')}${box(x - 14, 58, 28, 68, 'side', 8)}${tube(`M${x} 92V125`, 'c-rod slim')}</g>`;
  return `${studio}${tube('M98 92H302', 'c-rod slim')}${wheel(84, la)}${wheel(316, ra)}
    ${tube(`M${l[0].toFixed(1)} ${l[1].toFixed(1)} ${(136 + shift).toFixed(1)} 134M${r[0].toFixed(1)} ${r[1].toFixed(1)} ${(264 + shift).toFixed(1)} 134`, 'c-rod slim')}
    ${box((136 + shift).toFixed(1), 129, 128, 10, 'c-on', 3)}${line(`M${n1(150 + shift)} 130H${n1(250 + shift)}`, 'c-teeth')}${box(150, 124, 100, 20, 'c-block see', 5)}
    ${tube('M170 140V214', `c-shaft${opt === 'fail' ? '' : ' on'}`)}${dot(170, 134, 9, 'c-pale')}
    <g transform="rotate(${v} 170 218)">${ring(170, 218, 38, 'c-rim grip')}${tube('M134 218H206M170 218V254', 'c-rim')}${dot(170, 183, 4, 'c-onfill')}</g>${dot(170, 218, 11, 'c-dark')}
    <g transform="translate(200 84) rotate(${(v / 15).toFixed(1)})">${line('M0 0V-52', 'c-way')}${arrow(0, -56, -90, 'c-onfill')}</g>
    ${text(222, 232, 'vô lăng')}${text(262, 164, 'thanh răng')}${text(8, 26, 'bánh trái')}${text(392, 26, 'bánh phải', '', 'end')}
    ${box(222, 184, 130, 26, opt === 'fail' ? 'c-tile bad' : 'c-tile now', 6)}${text(287, 202, opt === 'fail' ? 'trợ lực: hỏng' : 'trợ lực: tốt', 'sm', 'middle')}`;
}

function brakeFig({ v, opt }) {
  const state = brakeState({ v, opt }); const on = state !== 'free'; const gap = on ? 0 : 7; const pipe = `c-pipe${on ? ' flow' : ''}${state === 'pulse' ? ' pulse' : ''}`;
  return `${studio}<g transform="rotate(${(-v * 0.16).toFixed(1)} 24 40)">${tube('M24 40 34 116', 'c-rod')}${box(20, 114, 32, 9, 'c-dark', 3)}</g>${dot(24, 40, 5, 'c-pale')}
    ${box(66, 62, 74, 28, 'c-block', 5)}${box((79 + v * 0.22).toFixed(1), 67, (55 - v * 0.22).toFixed(1), 18, 'c-oil', 2)}${box((72 + v * 0.22).toFixed(1), 67, 7, 18, 'c-dark', 1)}${tube(`M34 76H${(72 + v * 0.22).toFixed(1)}`, 'c-rod slim')}
    ${line('M140 76H172V44H212', pipe)}
    ${line('M176 36H252V128H236V52H192V128H176Z', 'c-block')}${box(210, 58, 8, 104, 'c-metal', 2)}${on ? box(210, 72, 8, 50, `c-heat${state === 'slow' ? ' warm' : ''}`, 2) : ''}${box(192 + 10 - gap, 76, 8, 42, on ? 'c-on' : 'c-pale', 1)}${box(218 + gap, 76, 8, 42, on ? 'c-on' : 'c-pale', 1)}
    ${text(56, 52, 'xi lanh chính')}${text(4, 144, 'bàn đạp')}${text(214, 180, 'đĩa phanh', '', 'middle')}${text(214, 26, { free: 'má phanh rời đĩa', slow: 'má phanh ép đĩa', pulse: 'má phanh ép, nhả liên tục', lock: 'má phanh ép chặt' }[state], '', 'middle')}
    <g class="${state === 'lock' ? '' : `c-roll${on ? ' slow' : ''}`}">${wheel(330, 106, 46)}</g>
    ${line('M272 153H396', 'c-line')}${state === 'lock' ? `${line('M276 159H320M282 165H314', 'c-skid')}${[[300, 146, 14], [284, 138, 11], [272, 146, 9]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" class="c-smoke puff" style="--i:${i}"/>`).join('')}` : ''}
    ${text(334, 182, { free: 'bánh đang lăn', slow: 'bánh lăn chậm lại', pulse: 'bánh vẫn lăn', lock: '✕ bánh bó cứng' }[state], state === 'lock' ? 'b c-badtext' : '', 'middle')}
    ${shadow(79, 256, 66, 5)}${box(28, 244, 18, 14, 'c-tyre', 3)}${box(112, 244, 18, 14, 'c-tyre', 3)}${lit('M20 250V214Q22 204 34 202L46 184H112L124 202Q136 204 138 214V250Z', 'v v-blue', 'gloss')}${line('M52 188H106L115 203H43Z', 'v-glass')}${box(62, 230, 34, 11, 'c-pale', 2)}${box(26, 214, 24, 12, on ? 'c-hot' : 'v-tail', 3)}${box(108, 214, 24, 12, on ? 'c-hot' : 'v-tail', 3)}${on ? dot(38, 220, 26, 'glow-red') + dot(120, 220, 26, 'glow-red') : ''}${text(150, 224, on ? 'đèn phanh sáng' : 'đèn phanh tắt')}
    ${text(150, 246, opt === 'abs' ? 'ABS: đang hoạt động tốt' : 'ABS: không có hoặc hỏng', 'sm')}`;
}

function powerFig({ opt }) {
  const start = opt === 'start'; const run = opt === 'run';
  const flow = (d, x, y, deg) => `${line(d, 'c-pipe flow')}${arrow(x, y, deg, 'c-onfill')}`;
  const machine = (x, on) => `${shadow(x, 95, 30, 5)}${dot(x, 62, 34, 'c-dark')}${dot(x, 62, 31, on ? 'c-on' : 'c-metal')}<g class="${on ? 'whirl' : ''}" style="transform-origin:${x}px 62px">${Array.from({ length: 12 }, (_, i) => line(`M${x} 34V39`, 'c-seam', `transform="rotate(${i * 30} ${x} 62)"`)).join('')}</g>`;
  return `${studio}${line('M70 160V120H330V160M200 92V120M330 92V120', 'c-pipe')}
    ${run ? flow('M200 92V120H70V160', 130, 120, 180) + flow('M200 92V120H330V160', 270, 120, 0) : flow('M70 160V120H330V160', 150, 120, 0)}${start ? flow('M330 120V92', 330, 106, -90) : ''}
    ${shadow(70, 219, 60, 6)}${shadow(330, 219, 60, 6)}${box(16, 160, 108, 58, 'c-dark', 6)}${box(16, 160, 108, 12, 'c-fin', 6)}${box(32, 152, 16, 9, 'c-metal', 2)}${box(92, 152, 16, 9, 'c-metal', 2)}${text(70, 194, 'ắc quy', 'c-ononfill b', 'middle')}${text(40, 176, '+', 'c-ononfill b', 'middle')}${text(100, 176, '−', 'c-ononfill b', 'middle')}
    ${text(70, 240, run ? 'đang được nạp' : 'đang cấp điện', run ? '' : 'b', 'middle')}
    ${machine(200, run)}${text(200, 58, 'máy', run ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(200, 74, 'phát', run ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(200, 22, run ? 'đang phát điện' : start ? 'chưa cấp điện' : 'đứng yên', run ? 'b' : '', 'middle')}
    ${machine(330, start)}${text(330, 58, 'máy', start ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(330, 74, 'đề', start ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(330, 22, start ? 'đang quay máy' : 'nghỉ', start ? 'b' : '', 'middle')}
    ${box(276, 160, 108, 58, 'c-block', 6)}${line('M302 178A12 12 0 0 1 302 202Q292 190 302 178ZM312 180H324M314 190H326M312 200H324', 'c-lamp')}${box(340, 178, 32, 24, 'c-screen', 3)}${dot(304, 190, 24, 'glow-amber')}${text(330, 240, 'đèn, màn hình, còi', '', 'middle')}`;
}

const crashShift = ({ v }) => Math.min(1, Math.max(0, (v - 20) / 60));
function crashFig({ v, opt }) {
  const k = crashShift({ v }); const free = opt === 'none'; const lean = k * (free ? 30 : 24); const [sin, cos] = [Math.sin(lean * RAD), Math.cos(lean * RAD)]; const bag = opt === 'both' ? Math.min(1, Math.max(0, (v - 15) / 30)) : 0; const crush = Math.min(1, Math.max(0, (v - 15) / 50)) * 34; const shift = Math.min(1, v / 15) * 18 + crush;
  return `${studio}${box(384, 70, 16, 176, 'n-wall', 0)}${shadow(190 + shift, 247, 170, 7)}${line('M4 246H396', 'c-line')}${crush > 8 ? `<g opacity="${n1(Math.min(1, crush / 34))}">${[[372, 128], [362, 112], [376, 104], [356, 140], [368, 156], [350, 104]].map(([x, y], i) => line(`M${x} ${y}l${4 + (i % 3) * 2} -4 1 7Z`, 'c-shard')).join('')}</g>` : ''}<g transform="translate(${shift.toFixed(1)} 0)">${line(`M8 226V120Q10 92 44 84L92 30H214L276 100 ${(366 - crush).toFixed(0)} 116V226Z`, 'c-shell')}${line('M214 34 270 98', `c-windscreen${opt === 'glass' ? ' now' : ''}`)}
    ${line('M44 84 92 30H214L276 100', 'c-roof')}${wheel(66, 226, 20, shift * 3)}${wheel(306, 226, 20, shift * 3)}
    ${line('M62 96Q56 92 54 102L66 188Q68 200 80 200H140V186H88L74 102Q72 96 62 96Z', 'c-dark')}
    ${tube('M276 128 204 118', 'c-rod slim')}${tube('M196 96 208 138', 'c-rim')}
    ${bag ? `<ellipse cx="${(200 - 24 * bag).toFixed(1)}" cy="112" rx="${(26 * bag).toFixed(1)}" ry="${(34 * bag).toFixed(1)}" class="c-pale line"/>` : ''}
    <g transform="translate(${(free ? k * 46 : 0).toFixed(1)} 0)">${tube('M98 180H156L176 214', 'c-limb')}<g transform="rotate(${lean.toFixed(1)} 98 180)">${tube('M98 180 88 112', 'c-body')}${dot(94, 76, 17, 'c-skin')}${line('M78 80Q74 58 94 58Q112 58 111 71Q96 67 88 80Z', 'c-hair')}${tube('M92 122 128 146 156 132', 'c-limb arm')}</g></g>
    ${free ? '' : tube(`M74 104 ${(98 + 12 * cos + 52 * sin).toFixed(1)} ${(180 + 12 * sin - 52 * cos).toFixed(1)} 108 178M78 184 108 178`, 'c-belt')}
    ${text(130, 22, 'kính chắn gió nhiều lớp', opt === 'glass' ? 'b' : '', 'start')}${free ? '' : text(100, 216, 'dây đai', 'halo')}${bag ? text(214, 158, 'túi khí', 'halo') : ''}
    ${v > 0 ? '' : `${line('M320 170H352', 'c-way')}${arrow(356, 170, 0, 'c-onfill')}`}</g>`;
}

function roadFig({ opt }) {
  if (opt === 'tools') {
    return `${studio}${[72, 200, 332].map((x) => shadow(x, 212, 56, 6)).join('')}${tube('M24 200H120M34 200 72 160 110 200M34 120 72 160 110 120M24 116H120', 'c-rod')}${box(20, 200, 104, 10, 'c-dark', 2)}${box(48, 104, 48, 12, 'c-dark', 2)}${line('M8 160H132', 'c-line')}${text(72, 242, 'con đội', 'b', 'middle')}
      ${box(192, 104, 16, 104, 'c-on', 6)}${line('M158 102 180 91H220L242 102 220 113H180Z', 'c-metal')}${text(200, 242, 'búa thoát hiểm', 'b', 'middle')}
      ${box(306, 100, 52, 110, 'v-red', 14)}${box(306, 100, 52, 110, 'side', 14)}${box(313, 108, 6, 90, 'v-glint', 3)}${box(322, 80, 20, 20, 'c-dark', 3)}${line('M342 86H366Q374 88 372 104L364 150M322 84 304 74', 'c-line')}${box(316, 132, 32, 34, 'c-pale', 3)}${text(332, 242, 'bình chữa cháy', 'b', 'middle')}
      ${text(72, 40, 'nâng xe', '', 'middle')}${text(200, 40, 'phá kính', '', 'middle')}${text(332, 40, 'dập lửa', '', 'middle')}`;
  }
  if (opt === 'age') {
    const row = (y, name, years, w) => `${text(12, y, name)}${box(12, y + 10, 376, 22, 'c-dim', 6)}${w ? box(12, y + 10, w, 22, 'c-on', 6) : ''}${text(w ? w + 22 : 24, y + 26, years, 'b')}`;
    return `${row(44, 'xe tải', '25 năm', 280)}${row(116, 'xe chở người trên 8 chỗ (không kể lái xe)', '20 năm', 224)}${row(188, 'xe chở người tới 8 chỗ (không kể lái xe)', 'không áp dụng niên hạn', 0)}`;
  }
  const tyre = (x) => `${wheel(x, 197, 33)}${opt === 'tyres' ? `<circle cx="${x}" cy="197" r="30" class="c-mind"/>` : ''}`;
  return `${studio}${line('M4 230H396', 'c-line')}${shadow(200, 231, 180, 9)}<g transform="translate(203 230) scale(-2.540 2.540)">${sideBody('v-blue', { brake: opt === 'lights', lamps: opt === 'lights' })}</g>
    ${tube('M130 204H262M264 204H388', `c-shaft${opt === 'exhaust' ? ' on' : ''}`)}${box(196, 197, 52, 15, opt === 'exhaust' ? 'c-on' : 'c-metal', 6)}${tyre(112)}${tyre(294)}
    ${opt === 'lights' ? `${text(8, 104, 'đèn tín hiệu,')}${text(8, 122, 'đèn gần, xa')}${text(392, 50, 'đèn báo hãm,', '', 'end')}${text(392, 68, 'đèn soi biển số', '', 'end')}${line('M352 76V146', 'c-line thin')}` : ''}
    ${opt === 'tyres' ? `${text(200, 252, 'cùng một trục: cùng kiểu loại', '', 'middle')}` : ''}
    ${opt === 'exhaust' ? `${text(200, 250, 'bộ giảm thanh', '', 'middle')}${text(392, 250, 'miệng xả ở sau', '', 'end')}` : ''}
    ${text(12, 30, '← xe chạy hướng này')}`;
}
/** Cấu tạo ô tô, one pure function per lesson: the state in, the drawing out. */
export const CAR_FIGURES = { engine: engineFig, oil: oilFig, drive: driveFig, steer: steerFig, brake: brakeFig, power: powerFig, crash: crashFig, road: roadFig };
