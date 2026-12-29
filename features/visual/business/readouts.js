import { turnAt, turnsOf } from './motion.js';
import { SCENES } from './scenes.js';

const RAD = Math.PI / 180;

/* Cấu tạo, sửa chữa */
export const STROKES = ['Nạp', 'Nén', 'Nổ', 'Xả'];
export const strokeAt = (v) => Math.min(3, Math.floor(v / 180));
/** Illustrative ratios: the gear times the final drive, at a steady 2000 rpm. */
export const GEARS = { R: { name: 'Số lùi', ratio: -14 }, N: { name: 'Số 0', ratio: 0 }, 1: { name: 'Số 1', ratio: 14 }, 3: { name: 'Số 3', ratio: 5.6 }, 5: { name: 'Số 5', ratio: 3.2 } };
export const clutchState = (v) => (v < 35 ? 'on' : v > 65 ? 'off' : 'slip');
const wheelRpm = ({ v, opt }) => (clutchState(v) !== 'on' || !GEARS[opt].ratio ? 0 : Math.round(2000 / Math.abs(GEARS[opt].ratio) / 5) * 5);
/** Ackermann: both front wheels roll round one centre, so the inner one turns more. `half` is half the track over the wheelbase. */
export function wheelAngles(v) {
  const mean = Math.abs(v) / 15;
  if (!mean) return { inner: 0, outer: 0 };
  const half = 0.29;
  const cot = 1 / Math.tan(mean * RAD);
  return { inner: Math.atan(1 / (cot - half)) / RAD, outer: Math.atan(1 / (cot + half)) / RAD };
}
export const brakeState = ({ v, opt }) => (v < 5 ? 'free' : v <= 55 ? 'slow' : opt === 'abs' ? 'pulse' : 'lock');
const LAMP_TEXT = {
  temp: ['Nước làm mát quá nóng', 'Dừng xe chỗ an toàn, để máy nguội. Không mở nắp két nước khi còn nóng.'],
  engine: ['Cần kiểm tra động cơ', 'Đi nhẹ ga, đưa xe đi kiểm tra sớm.'],
  tyre: ['Áp suất lốp không đủ', 'Dừng chỗ an toàn, xem lốp, bơm đúng áp suất.'],
  abs: ['Hệ thống chống bó cứng phanh bị lỗi', 'Phanh thường vẫn dùng được, nhưng phanh gấp dễ bó bánh. Đưa xe đi kiểm tra. Sáng cùng đèn phanh đỏ thì dừng xe ngay chỗ an toàn.'],
  steering: ['Hệ thống lái gặp sự cố', 'Tay lái có thể nặng hẳn. Giảm tốc, dừng chỗ an toàn, gọi thợ.'],
  hazard: ['Xe đang ở tình huống nguy hiểm', 'Nút này do bạn bấm: mọi đèn xi nhan cùng nháy để báo xe khác.'],
  eco: ['Chế độ lái tiết kiệm nhiên liệu đã bật', 'Không phải lỗi, cứ lái bình thường.'],
  handbrake: ['Đang sử dụng phanh đỗ', 'Nhả hết phanh đỗ rồi mới đi.'],
  oil: ['Áp suất dầu ở mức thấp', 'Dừng chỗ an toàn, tắt máy, xem mức dầu, gọi thợ.'],
  door: ['Cửa xe chưa đóng hoặc đóng chưa chặt', 'Dừng lại, đóng chặt từng cửa.'],
  belt: ['Lái xe và người ngồi ghế trước chưa cài dây đai an toàn', 'Cài dây đai rồi mới đi.'],
  fuel: ['Sắp hết nhiên liệu', 'Ghé cây xăng gần nhất.'],
};
const ROAD_TEXT = {
  lights: ['Đèn bắt buộc', 'Đèn chiếu sáng gần và xa, đèn soi biển số, đèn báo hãm (sáng khi phanh, để xe sau biết), đèn tín hiệu. Dàn đèn trên nóc không nằm trong số này.'],
  tyres: ['Bánh và lốp', 'Đủ số lượng, đủ áp suất, không phồng rộp, đúng cỡ. Lốp cùng một trục phải cùng kiểu loại.'],
  exhaust: ['Ống xả và giảm thanh', 'Bắt buộc có bộ phận giảm thanh. Miệng xả không hướng ra trước, không hướng sang phải.'],
  tools: ['Đồ nghề trên xe', 'Con đội nâng xe, búa thoát hiểm phá kính, bình chữa cháy dập lửa.'],
  age: ['Niên hạn sử dụng', 'Tính từ năm sản xuất: xe tải 25 năm, xe chở người trên 8 chỗ 20 năm.'],
};
const lampRead = ({ opt }) => [['Nghĩa', LAMP_TEXT[opt][0]], ['Việc cần làm', LAMP_TEXT[opt][1]]];

/* Kỹ thuật lái */
const G = 9.81;
const metresPerSecond = (kmh) => kmh / 3.6;
/** Metres to stop from `kmh`: `react` seconds before the brakes bite, then at `grip` times gravity. */
export const stopMetres = (kmh, grip, react = 1.5) => metresPerSecond(kmh) * react + metresPerSecond(kmh) ** 2 / (2 * grip * G);
/** The seat: how far it is from the pedals, 0 too close, 100 too far. */
export const seatState = (v) => (v < 35 ? 'near' : v > 65 ? 'far' : 'good');
/** Moving off, the pedals (0 up, 100 down), the handbrake and how far the car went, by `[v, clutch, brake, gas, handbrake, metres]`. */
const LAUNCH = {
  manual: [[0, 0, 100, 0, 1, 0], [15, 100, 100, 0, 1, 0], [30, 100, 100, 0, 0, 0], [45, 100, 0, 30, 0, 0], [60, 50, 0, 35, 0, 3], [75, 50, 0, 40, 0, 12], [100, 0, 0, 55, 0, 100]],
  rush: [[0, 0, 100, 0, 1, 0], [15, 100, 100, 0, 1, 0], [30, 100, 100, 0, 0, 0], [45, 100, 0, 10, 0, 0], [50, 0, 0, 10, 0, 6], [55, 0, 0, 0, 0, 9], [100, 0, 0, 0, 0, 9]],
  auto: [[0, 0, 100, 0, 1, 0], [30, 0, 100, 0, 1, 0], [45, 0, 100, 0, 0, 0], [60, 0, 0, 0, 0, 5], [100, 0, 0, 45, 0, 100]],
};
export function launchAt({ v, opt }) {
  const rows = LAUNCH[opt];
  const next = Math.max(1, rows.findIndex(([at]) => at >= v));
  const [a, b] = [rows[next - 1], rows[next]];
  const [clutch, brake, gas, hand, went] = a.slice(1).map((from, i) => from + ((v - a[0]) / (b[0] - a[0])) * (b[i + 1] - from));
  return { clutch, brake, gas, hand, went };
}
const LAUNCH_TEXT = {
  manual: [[15, 'nhìn quanh xe, đạp hết côn'], [30, 'vào số 1, nhả hết phanh tay'], [45, 'báo hiệu còi, đèn; tăng ga đủ để đi'], [60, 'nhả côn từ từ tới nửa hành trình'], [75, 'giữ nửa côn khoảng 3 giây'], [100, 'vừa tăng ga vừa nhả hết côn']],
  rush: [[19, 'đạp hết côn, phanh chân'], [30, 'vào số 1, nhả phanh tay'], [45, 'mới nhích chút ga'], [55, 'nhả côn cái rụp'], [100, 'đứng im']],
  auto: [[30, 'đạp hết phanh chân, vào số D'], [45, 'nhả phanh đỗ, xem lại có nhầm số không'], [60, 'nhả phanh chân, xe tự lăn'], [100, 'nhẹ chân ga']],
};
const upTo = (rows, v) => rows.find(([until]) => v <= until);
/** On the hill the crest is at 50; going down starts there. */
export const goesDown = (v) => v > 50;
export const brakeHeat = ({ v, opt }) => (goesDown(v) ? ((v - 50) / 50) * { low: 0.2, high: 0.75, neutral: 1 }[opt] : 0);
/** Radius of the bend, metres, and how well each surface grips. */
const BEND = 45;
export const GRIPS = { dry: 0.7, wet: 0.4, mud: 0.2 };
export const bendLimit = (opt) => Math.sqrt(GRIPS[opt] * G * BEND) * 3.6;
export const holdsBend = ({ v, opt }) => v <= bendLimit(opt);
/** How far ahead a driver sees, metres. */
export const SIGHTS = { far: 100, near: 50, fog: 30 };
const WET = { far: 0.7, near: 0.7, fog: 0.4 };
export const sightStop = ({ v, opt }) => stopMetres(v, WET[opt], 2);
/** What share of the full grip each way of braking a motorbike uses. */
const MOTO_GRIP = { rear: 0.3, front: 0.5, both: 0.7 };
export const motoStop = ({ v, opt }) => stopMetres(v, MOTO_GRIP[opt], 1);
const ROUGH = {
  ditch: [[38, 'số 1, từ từ tới mép rãnh', 'chưa tăng ga'], [46, 'cho hai bánh trước xuống rãnh từ từ', 'vẫn số 1'], [56, 'tăng ga cho bánh trước lên khỏi rãnh', 'rồi nhẹ ga lại'], [66, 'cho bánh sau từ từ xuống rãnh', 'đừng vội tăng số'], [100, 'tăng dần ga cho xe lên hẳn', 'qua rãnh rồi mới tăng số']],
  holes: [[100, 'giảm tốc, số thấp, giữ đều ga', 'chạy nhanh thì xe nảy, khó giữ lái']],
  water: [[8, 'dừng nhìn, ước lượng nước sâu tới đâu', 'sâu quá mức xe qua được thì quay lại'], [90, 'số thấp, giữ đều ga, vững tay lái', 'không dừng, không để máy tắt giữa dòng'], [100, 'lên khỏi nước', 'rà nhẹ phanh cho khô má phanh']],
};
/** The motorbike meets the door when both are where the door opens. */
export const doorHits = ({ v, opt }) => opt === 'bike' && v > 35;

const metres = (value) => `${Math.round(value)} m`;
const SEAT_TEXT = { near: ['✕ quá sát', 'tay và gối bị gò, khó đánh lái'], good: ['✓ vừa', 'đạp hết phanh mà gối còn hơi co'], far: ['✕ quá xa', 'phải với chân, đạp phanh không hết'] };

/** A scene: whose turn it is and why, or what happens now, or what holds in it. */
function sceneRead(scene, v) {
  if (scene.reads) return scene.reads;
  if (scene.moments) { const [, now, mind] = upTo(scene.moments, v); return [['Lúc này', now], ['Nhớ', mind]]; }
  const turns = turnsOf(scene);
  const stay = scene.movers.filter((m) => m.stay).map((m) => m.name);
  const waits = stay.length ? [['Phải dừng', `✕ ${stay.join(', ')}`]] : [];
  const no = turnAt(scene, v);
  if (no < 0) return [['Đang đi', 'chưa xe nào'], ['Vì sao', 'kéo thanh để xem ai đi trước'], ...waits];
  return [[turns.length > 1 ? `Đi thứ ${no + 1}/${turns.length}` : 'Được đi', turns[no].names.join(' và ')], ['Vì sao', turns[no].why], ...waits];
}
const sceneReads = Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, ({ v = 0, opt }) => sceneRead(scenes[opt], v)]));

/** Các ô kết quả: what each figure says in the state `{ v, opt }`, as `[label, text]` pairs. Its keys are the figures the page can draw. */
export const READOUTS = {
  engine: ({ v, opt }) => [['Kỳ', `${strokeAt(v) + 1}. ${STROKES[strokeAt(v)]}`], ['Trục khuỷu', v >= 360 ? 'vòng thứ 2' : 'vòng thứ 1'], ['Đốt bằng', opt === 'diesel' ? 'khí nén nóng, dầu tự cháy' : 'tia lửa của bugi']],
  oil({ v, opt }) {
    if (opt === 'first') return [['Mức dầu', 'chưa biết'], ['Vệt dầu', 'lem, chưa đọc được']];
    if (v < 30) return [['Mức dầu', '✕ Thiếu dầu'], ['Vệt dầu', 'dưới vạch tối thiểu']];
    return v > 70 ? [['Mức dầu', '✕ Thừa dầu'], ['Vệt dầu', 'trên vạch tối đa']] : [['Mức dầu', '✓ Đúng mức'], ['Vệt dầu', 'giữa hai vạch']];
  },
  drive(state) {
    const clutch = clutchState(state.v);
    const rpm = wheelRpm(state);
    const wheel = rpm ? `${rpm} vòng/phút${state.opt === 'R' ? ', quay lùi' : ''}` : 'không được kéo';
    return [['Bánh xe', clutch === 'slip' && state.opt !== 'N' ? 'bắt đầu kéo' : wheel], ['Ly hợp', { on: 'nối', slip: 'đang trượt', off: 'ngắt' }[clutch]], ['Động cơ', '2000 vòng/phút']];
  },
  steer({ v, opt }) {
    const { inner, outer } = wheelAngles(v);
    return [['Bánh phía trong cua', v ? `${Math.round(inner)}°` : 'thẳng'], ['Bánh phía ngoài cua', v ? `${Math.round(outer)}°` : 'thẳng'], ['Lực xoay', opt === 'fail' ? 'nặng hẳn, vẫn lái được' : 'nhẹ']];
  },
  brake(state) {
    const now = brakeState(state);
    return [['Bánh xe', { free: 'đang lăn', slow: 'lăn chậm lại', pulse: 'vẫn lăn', lock: '✕ bó cứng, trượt' }[now]], ['Đánh lái tránh', now === 'lock' ? '✕ không ăn lái' : '✓ còn lái được'], ['Đèn phanh', now === 'free' ? 'tắt' : 'sáng']];
  },
  power: ({ opt }) => [['Ắc quy', opt === 'run' ? 'đang được nạp' : 'đang cấp điện'], ['Máy phát', opt === 'run' ? 'nuôi cả xe' : 'chưa làm việc'], ['Để đèn lâu', opt === 'run' ? 'không sao' : 'ắc quy cạn dần']],
  crash({ v, opt }) {
    if (opt === 'glass') return [['Loại kính', 'an toàn, nhiều lớp'], ['Phải đạt', 'nhìn rõ, không rạn, không méo hình']];
    const body = opt === 'none' ? (v > 20 ? '✕ lao về phía trước' : 'chưa bị giữ') : '✓ được giữ trên ghế';
    return [['Thân người', body], ['Đầu', v <= 20 ? 'chưa động' : { none: '✕ hướng vào vô lăng, kính', belt: 'còn lao tới một đoạn', both: '✓ được túi khí đỡ' }[opt]]];
  },
  lamps: lampRead,
  road: ({ opt }) => [ROAD_TEXT[opt]],
  seat({ v, opt }) {
    if (opt === 'hands') return [['Tay trái', 'vị trí 9 đến 10 giờ'], ['Tay phải', 'vị trí 2 đến 4 giờ']];
    if (opt === 'pedals') return [['Chân phải', 'lo cả phanh và ga'], ['Chân trái', 'để yên, không dùng']];
    if (opt === 'handbrake') return [['Nhả', 'bóp khóa hãm, đẩy cần về trước hết hành trình'], ['Bị kẹt', 'kéo cần về sau, đồng thời bóp khóa hãm']];
    return [['Ghế', SEAT_TEXT[seatState(v)][0]], ['Chân và tay', SEAT_TEXT[seatState(v)][1]]];
  },
  launch(state) {
    const stalled = state.opt === 'rush' && state.v >= 55;
    return [['Lúc này', upTo(LAUNCH_TEXT[state.opt], state.v)[1]], ['Xe', stalled ? '✕ giật mạnh rồi chết máy' : launchAt(state).went > 0 ? 'đang lăn bánh' : 'đứng yên']];
  },
  hill(state) {
    const { v, opt } = state;
    if (!goesDown(v)) return [['Xe', { low: '✓ leo đều, đủ sức', high: '✕ yếu dần, dễ chết máy', neutral: '✕ không có sức kéo, tuột lại' }[opt]], ['Gần đỉnh', 'đi chậm, sát bên phải, báo còi đèn']];
    return [['Phanh chân', brakeHeat(state) > 0.6 ? '✕ quá nóng, ăn kém dần' : brakeHeat(state) > 0.3 ? 'đang nóng lên' : '✓ còn mát'], ['Máy ghìm xe', { low: '✓ ghìm nhiều', high: 'ghìm ít', neutral: '✕ không ghìm' }[opt]]];
  },
  curve: (state) => [['Xe', holdsBend(state) ? '✓ bám đường' : '✕ văng ra ngoài cua'], ['Mặt đường này', `giới hạn khoảng ${Math.floor(bendLimit(state.opt) / 5) * 5} km/h, đừng chạy sát mức này`]],
  rough({ v, opt }) { const [, now, mind] = upTo(ROUGH[opt], v); return [['Lúc này', now], ['Nhớ', mind]]; },
  sight(state) {
    const need = sightStop(state);
    return [['Dừng kịp không', need <= SIGHTS[state.opt] ? '✓ kịp' : '✕ không kịp'], ['Nhìn thấy', `khoảng ${SIGHTS[state.opt]} m`], ['Cần để dừng', metres(need)]];
  },
  door: (state) => [['Xe máy phía sau', state.opt === 'clear' ? 'không có' : doorHits(state) ? '✕ đâm vào cửa' : 'đang tới gần'], ['Cánh cửa', state.v === 0 ? 'đóng' : state.v <= 35 ? 'mở hé để nhìn' : 'mở rộng']],
  dash: lampRead,
  moto: (state) => [['Quãng đường dừng', metres(motoStop(state))], ['Nguy cơ', { rear: 'phanh yếu, dừng rất xa', front: '✕ bánh trước dễ bó cứng, ngã xe', both: '✓ dừng ngắn nhất, xe vững' }[state.opt]]],
  ...sceneReads,
};

/** Cho máy chạy: a figure whose slider is time or movement plays by itself, round and round (`loop`) or once. */
export const PLAYS = { engine: 'loop', ...Object.fromEntries(['launch', 'hill', 'rough', 'crash', ...Object.keys(SCENES)].map((id) => [id, 'once'])) };

/** What each figure can draw: its options, and how far its slider may go (0 to 100 unless said). */
export const DRAWS = Object.fromEntries(Object.entries({
  engine: ['petrol', 'diesel'], oil: ['first', 'wiped'], drive: Object.keys(GEARS), steer: ['ok', 'fail'], brake: ['none', 'abs'], power: ['off', 'start', 'run'], crash: ['none', 'belt', 'both', 'glass'],
  lamps: Object.keys(LAMP_TEXT), dash: Object.keys(LAMP_TEXT), road: Object.keys(ROAD_TEXT), seat: ['seat', 'hands', 'pedals', 'handbrake'], launch: Object.keys(LAUNCH), hill: ['low', 'high', 'neutral'], curve: Object.keys(GRIPS),
  rough: Object.keys(ROUGH), sight: Object.keys(SIGHTS), door: ['clear', 'bike'], moto: Object.keys(MOTO_GRIP), ...Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, Object.keys(scenes)])),
}).map(([id, options]) => [id, { options, range: { engine: [0, 720], steer: [-450, 450] }[id] ?? [0, 100] }]));
