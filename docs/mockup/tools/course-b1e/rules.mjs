/** The `simulator` blocks (module.json) for B1 and the E classes, both rule sets, from Thông tư 12/2025 (VNPT text) and Thông tư 108/2026 Phụ lục II, IV, V. */
const f = (id, text, points, every = 'once', limit = null) => ({ id, text, points, every, limit, exempt: [] });
const tt12 = { id: 'tt12-2025', name: 'Thông tư 12/2025/TT-BCA', effective: '2025-06-01' };
const tt108 = { id: 'tt108-2026', name: 'Thông tư 108/2026/TT-BCA', effective: '2027-03-01' };
const KEEP = 'giữ hiệu lực tới 28/02/2027 theo Thông tư 108/2026/TT-BCA Điều 41 khoản 6';
const FROM = 'áp dụng từ 01/03/2027 theo Điều 41 khoản 2';
const EXAMINER = 'chấm điểm trực tiếp, sát hạch viên không ngồi trên xe (Điều 4 khoản 2';
const UNKNOWN = 'có thiết bị chấm điểm tự động hay không: chưa kiểm được (mục B.I 1.1 nói kiểm tra thiết bị chấm điểm tự động, 1.3 nói sát hạch viên theo dõi để chấm điểm; thân thông tư chưa đọc được)';
const common = (rule) => ({ ...rule, start: 100, passMark: 80, extra: [] });
const block = (short, rules) => ({ name: `Sa hình hạng ${short}`, beta: true, courses: [{ id: 'mau', file: 'course.json' }], voice: null, rules });

const order = f('order', 'Đi không đúng trình tự bài sát hạch', null);
const unfinished = f('unfinished', 'Không hoàn thành bài sát hạch', null);
const accident12 = f('accident', 'Xử lý tình huống không hợp lý gây tai nạn', null);
const accident108 = f('accident', 'Xử lý tình huống không hợp lý gây va chạm, tai nạn', null);

const zigzag = { id: 'zigzag', no: 1, name: 'Tiến qua hình chữ chi và lùi theo hướng ngược lại', short: 'Chữ chi', limitSeconds: null, faults: [] };
const B1 = block('B1', [
  common({
    ...tt12,
    scoring: 'examiner',
    source: `Thông tư 12/2025/TT-BCA Phụ lục III mục B (${KEEP}); ${EXAMINER} điểm b). Chết máy trừ 10 điểm theo 2.3.1.5 và dòng 3 của Mẫu số 02; 2.3.1.3 ghi 05 điểm; trang theo 10, cách hiểu của trang`,
    minutes: 10,
    general: [
      f('line', 'Bánh xe đè vào vạch giới hạn hình sát hạch', 10),
      f('jerk', 'Điều khiển xe bị rung giật mạnh', 5),
      f('stall', 'Xe bị chết máy', 10),
      f('time', 'Thời gian thực hiện bài sát hạch quá 10 phút, cứ quá 01 phút', 5, '60s', { seconds: 600 }),
      order,
      f('out', 'Bánh xe đi ra ngoài vạch giới hạn hình sát hạch', null),
      accident12,
      unfinished,
    ],
    exercises: [zigzag],
  }),
  common({
    ...tt108,
    scoring: 'device',
    source: `Thông tư 108/2026/TT-BCA Phụ lục II mục B; ${FROM}; sát hạch viên điều hành thiết bị chấm điểm tự động (mục B.I 1, 2)`,
    minutes: 3,
    general: [
      f('line', 'Bánh xe đè vào vạch giới hạn hình sát hạch', 10),
      f('jerk', 'Điều khiển xe bị rung giật mạnh', 5),
      f('stall', 'Xe bị chết máy', 5),
      f('time', 'Thời gian thực hiện bài sát hạch quá 03 phút, cứ quá 15 giây', 5, '15s', { seconds: 180 }),
      f('helmet', 'Không đội mũ bảo hiểm hoặc đội mũ bảo hiểm nhưng không cài quai đúng quy cách', null),
      f('observe', 'Không quan sát phía trước phía sau và hai bên trước khi xuất phát', null),
      order,
      f('out', 'Một bánh xe đi ra ngoài vạch giới hạn hình sát hạch', null),
      accident12,
      unfinished,
    ],
    exercises: [zigzag],
  }),
]);

const poles = { id: 'poles', no: 1, name: 'Tiến qua hình có 05 cọc chuẩn và vòng trở lại', short: '05 cọc', limitSeconds: null, faults: [] };
const E108 = [
  f('pole', 'Chạm 01 cọc chuẩn nhưng không đổ', 15),
  f('belt', 'Không thắt dây an toàn', 10),
  f('stall', 'Xe bị chết máy', 5),
  f('signal', 'Không bật, tắt đèn xi nhan tại vị trí xuất phát, kết thúc', 5),
];
const E108_STOP = [order, accident108, f('poleDown', 'Chạm làm đổ 01 cọc chuẩn', null), unfinished];
const e = (short) => block(short, [
  common({
    ...tt12,
    scoring: 'examiner',
    source: `Thông tư 12/2025/TT-BCA Phụ lục V mục C.I (${KEEP}); ${EXAMINER} điểm d)`,
    minutes: 5,
    general: [
      f('pole', 'Chạm 01 cọc chuẩn nhưng không đổ', 15),
      f('poleDown', 'Chạm làm đổ 01 cọc chuẩn', 25),
      f('time', 'Thời gian thực hiện bài sát hạch quá 05 phút, cứ quá 01 phút', 5, '60s', { seconds: 300 }),
      f('stall', 'Xe bị chết máy', 5),
      order,
      accident12,
      unfinished,
    ],
    exercises: [poles],
  }),
  common({
    ...tt108,
    scoring: null,
    source: `Thông tư 108/2026/TT-BCA Phụ lục IV mục B.I; ${FROM}; ${UNKNOWN}`,
    minutes: 3,
    general: [...E108, f('time', 'Quá thời gian thực hiện bài sát hạch, cứ quá 30 giây', 5, '30s', { seconds: 180 }), ...E108_STOP],
    exercises: [poles],
  }),
]);

const park = { id: 'park', no: 2, name: 'Ghép xe dọc vào nơi đỗ', short: 'Ghép dọc' };
const time12 = f('time', 'Thời gian thực hiện 01 bài sát hạch quá 05 phút, cứ quá 01 phút', 5, '60s', { seconds: 300 });
const time108 = (seconds) => f('time', 'Quá thời gian thực hiện một bài sát hạch, cứ quá 30 giây', 5, '30s', { seconds });
const ce = (short) => block(short, [
  common({
    ...tt12,
    scoring: 'examiner',
    source: `Thông tư 12/2025/TT-BCA Phụ lục VI mục C.I (${KEEP}); ${EXAMINER} điểm đ). 2.2.2 c) ghi hoàn thành bài sát hạch trong 05 phút, 2.2.3.1.4 ghi quá 05 phút một bài: trang tính mỗi bài 05 phút, cả lượt 10 phút, cách hiểu của trang`,
    minutes: 10,
    general: [f('pole', 'Chạm 01 cọc chuẩn nhưng không đổ', 10), f('poleDown', 'Chạm làm đổ 01 cọc chuẩn', 15), f('stall', 'Xe bị chết máy', 5), order, unfinished, accident12],
    exercises: [
      { ...poles, limitSeconds: 300, faults: [time12] },
      {
        ...park,
        limitSeconds: 300,
        faults: [
          time12,
          f('parkWrong', 'Đỗ xe không đúng vị trí quy định', 5),
          f('notParked', 'Chưa ghép được xe vào nơi đỗ (khi kết thúc bài sát hạch, còn một phần thân xe nằm ngoài khu vực ghép xe)', null),
        ],
      },
    ],
  }),
  common({
    ...tt108,
    scoring: null,
    source: `Thông tư 108/2026/TT-BCA Phụ lục V mục B.I; ${FROM}; lên bó vỉa là đình chỉ theo mục B.I 1.4; bài 1 03 phút, bài 2 04 phút (2.4.3), cả lượt 7 phút, cách hiểu của trang; ${UNKNOWN}`,
    minutes: 7,
    general: [...E108, ...E108_STOP, f('kerb', 'Lái xe lên bó vỉa', null)],
    exercises: [
      { ...poles, limitSeconds: 180, faults: [time108(180)] },
      { ...park, limitSeconds: 240, faults: [time108(240)] },
    ],
  }),
]);

export const RULES = { b1: B1, be: e('BE'), d1e: e('D1E'), d2e: e('D2E'), de: e('DE'), c1e: ce('C1E'), ce: ce('CE') };
