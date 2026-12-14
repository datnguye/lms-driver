const DOC_CX = [30, 42, 54];
const NGANG_CX = [85, 99.6, 114.2];
const DOC_BOX = [18, 11.4, 61, 20.8];
const DOC_BAYS = DOC_CX.map((x) => [x - 1.15, 20.8, x + 1.15, 26.2]);
const NGANG_POCKETS = NGANG_CX.map((x) => [x - 6.3, 21, x + 6.3, 23.6]);
const NGANG_BAYS = NGANG_CX.map((x) => [x - 3.3, 21, x + 3.3, 23.125]);
const SIGNS = [
  [33.4, 121.6, 'ped', 'Đường người đi bộ cắt ngang'], [36.8, 121.6, 'stop', 'Dừng lại'],
  [48, 121.6, 'up', 'Dốc lên nguy hiểm'], [56.6, 121.6, 'stop', 'Dừng lại'], [75, 121.6, 'down', 'Dốc xuống nguy hiểm'],
  [150.5, 58.4, 'cross', 'Đường giao nhau'], [147.5, 58.4, 'lights', 'Giao nhau có tín hiệu đèn'], [144.5, 58.4, 'straight', 'Hướng đi phải theo'],
  [15.2, 30, 'parking', 'Nơi đỗ xe'], [75.5, 22.6, 'parking', 'Nơi đỗ xe'],
  [131.2, 29, 'rail', 'Giao nhau với đường sắt không có rào chắn'], [131.2, 34, 'stop', 'Dừng lại'], [131.2, 38.5, 'crossbuck', 'Nơi đường sắt giao vuông góc với đường bộ'],
];
const TREES = [[30, 75], [70, 30], [100, 38], [118, 30], [150, 30], [143, 84], [105, 80], [60, 80], [30, 105], [75, 105], [130, 101], [160, 124], [1.5, 60], [166, 10], [120, 80], [60, 48]];
const LIGHTS = [[137.8, 58.2, 1, 0], [131.6, 55.8, 0, -1]];
const CAR = { length: 4.4, width: 1.7, wheelbase: 2.6, track: 1.5 };
const COURSE_SIZE = [172, 128];
const ROUTE = 'M20 118 H154 A6 6 0 0 0 160 112 V91.2 H151.2 V68 A6 6 0 0 0 145.2 62 H110 C104 50 98 50 95 62 S86 74 80 62 H18 A6 6 0 0 1 12 56 V25 A6 6 0 0 1 18 19 H129 A6 6 0 0 1 135 25 V89 A6 6 0 0 1 129 95 H18 A6 6 0 0 0 12 101 V110 Q12 118 20 118';
const EXERCISES = [
  { no: 1, name: 'Xuất phát', at: [23.5, 118], mark: [23.5, 126] },
  { no: 2, name: 'Dừng xe nhường đường cho người đi bộ', at: [40, 118], mark: [42.5, 126] },
  { no: 3, name: 'Dừng và khởi hành xe ngang dốc', at: [64, 118], mark: [64, 126] },
  { no: 4, name: 'Qua vệt bánh xe và đường vòng vuông góc', at: [156, 100], mark: [168, 100] },
  { no: 5, name: 'Qua ngã tư có tín hiệu điều khiển giao thông', at: [135, 62], mark: [146, 71] },
  { no: 6, name: 'Qua đường vòng quanh co', at: [95, 62], mark: [95, 42] },
  { no: 7, name: 'Ghép xe dọc vào nơi đỗ', at: [42, 22], mark: [42, 31] },
  { no: 8, name: 'Ghép xe ngang vào nơi đỗ', at: [99.6, 22], mark: [99.6, 30] },
  { no: 9, name: 'Tạm dừng ở chỗ có đường sắt chạy qua', at: [135, 42], mark: [146, 42] },
  { no: 10, name: 'Thay đổi số trên đường bằng', at: [88, 95], mark: [70, 86] },
  { no: 11, name: 'Kết thúc', at: [12, 106], mark: [22, 104] },
];
const BYPASS = 'M12 25 V14 A6 6 0 0 1 18 8 H129 A6 6 0 0 1 135 14 V25';
const LANE = 3.9;
const LANES = [[[74, 62], [12, 25], 8, 0], [[135, 25], [135, 52], 0, 8], [[135, 72], [26, 95], 8, 8]];
const START_LINES = { 2: [34.5, 116.05, 34.5, 119.95], 3: [54.5, 116.05, 54.5, 119.95], 4: [158.05, 110, 161.95, 110], 5: [143.5, 60.05, 143.5, 63.95], 6: [120, 60.05, 120, 63.95], 7: [19, 11.4, 19, 20.8], 8: [78, 17.05, 78, 20.95], 9: [133.05, 32.5, 140.85, 32.5], 10: [128, 93.05, 128, 100.85] };
const YELLOW = Object.fromEntries(Object.entries(START_LINES).filter(([no]) => no !== '4' && no !== '10'));
const BEEP_LINES = { 7: (b) => [b[0], b[3] - 1.8, b[2], b[3] - 1.8], 8: (b) => [b[0] + 1.9, b[1], b[0] + 1.9, b[3]] };
const TUBES = [...DOC_BAYS, ...NGANG_POCKETS];
const HAZARDS = [[151.2, 74, 149.25, 74, 153.15, 74], [50, 62, 50, 60.05, 50, 67.85], [12, 40, 6.05, 40, 13.95, 40]];
const SIM_RULES = {
  'tt12-2025': { name: 'Thông tư 12/2025/TT-BCA', minutes: 18, crossTol: 500, general: [
    ['Chết máy', '−5 mỗi lần'], ['Vòng tua trên 4000 vòng/phút', '−5 mỗi lần'], ['Quá 24 km/h', '−1 mỗi 3 giây (không tính ở bài 10)'],
    ['Tổng thời gian quá 18 phút', '−1 mỗi 3 giây'], ['Lên vỉa hè', 'Đình chỉ'], ['Không đúng trình tự bài', 'Đình chỉ'],
    ['Tình huống nguy hiểm: không phanh dừng trong 3 giây', '−10'], ['Tình huống nguy hiểm: không bật đèn khẩn cấp (tín hiệu nguy hiểm) trong 5 giây', '−10'], ['Tình huống nguy hiểm: không tắt đèn khẩn cấp trước khi đi tiếp', '−10'], ['Tình huống nguy hiểm: không thực hiện được các thao tác trên', '−10'], ['Xử lý tình huống không hợp lý gây tai nạn', 'Đình chỉ'],
  ] },
  'tt108-2026': { name: 'Thông tư 108/2026/TT-BCA', minutes: 18, crossTol: 1000, extra: [
    ['Không xi nhan khi rẽ, chuyển làn (ngoài khu vực bài)', '−5 mỗi lần'], ['Không xi nhan khi chuyển hướng', '−5 mỗi lần'], ['Dừng xe ở vị trí không đúng quy định (ngoài khu vực bài)', '−5 mỗi lần'],
  ] },
};
const LINE = [['Đè vạch', '−5 mỗi lần'], ['Bánh xe còn đè vạch', '−5 mỗi 5 giây'], ['Quá 2 phút', '−5 mỗi 2 phút']];
const FAULTS = (tol) => ({
  1: [['Không thắt dây an toàn', '−5'], ['Không bật xi nhan trái', '−5'], ['Không tắt xi nhan trong 5 m sau vạch', '−5'], ['Không bật và tắt xi nhan trái kịp thời', '−5'], ['Quá 20 giây chưa qua vạch xuất phát', '−5'], ['Quá 30 giây chưa qua vạch xuất phát', 'Đình chỉ']],
  2: [['Không dừng xe', '−5'], ['Dừng chưa tới vạch (cách quá 50 cm)', '−5'], ['Dừng quá vạch', '−5']],
  3: [['Dừng chưa tới vạch (cách quá 50 cm)', '−5'], ['Không dừng xe ở vạch', 'Đình chỉ'], ['Dừng quá vạch', 'Đình chỉ'], ['Quá 30 giây chưa khởi hành qua vạch', 'Đình chỉ'], ['Tụt dốc quá 50 cm', 'Đình chỉ']],
  4: [['Đi sai hình', 'Đình chỉ'], ['Bánh trước hoặc sau bên phụ không qua vệt bánh xe', 'Đình chỉ'], ...LINE],
  5: [['Vượt đèn đỏ', '−10'], ...(tol === 1000 ? [['Đi khi đèn vàng mà chưa tới vạch dừng', '−10']] : []), ['Dừng quá vạch', '−5'], [`Dừng chưa tới vạch (cách quá ${tol / 10} cm)`, '−5'], ['Không xi nhan khi rẽ', '−5'], ['Quá 20 giây từ đèn xanh chưa qua vạch cuối', '−5'], ['Quá 30 giây từ đèn xanh chưa qua vạch cuối', 'Đình chỉ'], ['Đi sai vạch kẻ đường', 'Đình chỉ']],
  6: [['Đi sai hình', 'Đình chỉ'], ...LINE],
  7: [['Đi sai hình', 'Đình chỉ'], ...LINE, ['Cả xe trong khu ghép xe nhưng không có tín hiệu kết thúc', '−5'], ['Hết bài mà còn một phần thân xe ngoài khu ghép xe', 'Đình chỉ']],
  8: [['Đi sai hình', 'Đình chỉ'], ...LINE, ['Cả xe trong khu ghép xe nhưng không có tín hiệu kết thúc', '−5'], ['Hết bài mà còn một phần thân xe ngoài khu ghép xe', 'Đình chỉ']],
  9: [['Không dừng xe', '−5'], ['Dừng chưa tới vạch (cách quá 50 cm)', '−5'], ['Dừng quá vạch', '−5']],
  10: [['Không lên số 2 hoặc về số 1 đúng đoạn', '−5'], ['Không vượt 24 km/h rồi giảm đúng đoạn', '−5'], ['Sai cả số và tốc độ', '−5'], ['Quá 2 phút', '−5 mỗi 2 phút']],
  11: [['Không bật xi nhan phải khi qua vạch kết thúc', '−5'], ['Không qua vạch kết thúc', 'Đình chỉ']],
});
const EX_GUIDE = {
  1: ['Thắt dây an toàn, nổ máy, vào số 1 (số tự động: D)', 'Bật xi nhan trái; nghe «Bắt đầu thi» thì nhả phanh tay, qua vạch xuất phát trong 20 giây', 'Qua vạch 5 m (tiếng tính tong) thì tắt xi nhan'],
  2: ['Bánh trước qua vạch vàng: tính tong, đã vào bài', 'Giảm tốc; dừng khi bánh sau vừa qua vạch vàng: mũi xe cách vạch dừng không quá 50 cm, không đè vạch', 'Nghe tút thì đi tiếp'],
  3: ['Lên dốc đều ga; bánh trước qua vạch vàng thì chuẩn bị dừng', 'Dừng cho mũi xe cách vạch dừng không quá 50 cm, kéo phanh tay', 'Nghe tút: nửa côn, thêm ga, nhả phanh tay, đi trong 30 giây, không tụt dốc quá 50 cm'],
  4: ['Đi chậm; bánh trước và bánh sau bên phải lăn trên vệt bánh xe', 'Qua vệt thì đánh lái trái vào góc vuông thứ nhất, rồi lái phải ở góc thứ hai', 'Không để bánh chạm vạch giới hạn; xong trong 2 phút'],
  5: ['Bánh trước qua vạch vàng là vào bài; đèn đỏ thì dừng, mũi xe cách vạch dừng không quá {tol} cm', 'Đèn xanh mới đi; qua vạch cuối ngã tư trong 20 giây kể từ lúc đèn xanh', 'Không vượt đèn đỏ; rẽ thì bật xi nhan'],
  6: ['Đi số 1, chậm đều, giữ xe giữa làn', 'Đánh lái theo cung đường: cua trái lái trái, tới chỗ đổi chiều thì trả lái sang phải', 'Không để bánh chạm vạch; xong trong 2 phút'],
  7: ['Xi nhan phải, rẽ vào khu ghép dọc; bánh trước qua vạch vàng là vào bài', 'Tiến quá chuồng thi rồi dừng; vào số lùi, đánh lái về phía chuồng, lùi thẳng vào', 'Bánh sau qua vạch vàng trong chuồng, xe song song: tút. Tiến ra qua vạch kết thúc bài, xong trong 2 phút'],
  8: ['Bánh trước qua vạch vàng là vào bài; đi quá chuồng thi rồi dừng', 'Lùi: đánh lái phải cho đuôi xe vào hốc, rồi trả lái trái để xe song song lề', 'Bánh sau qua vạch vàng trong chuồng: tút. Tiến ra về làn đường, xong trong 2 phút'],
  9: ['Bánh trước qua vạch vàng là vào bài', 'Dừng cho mũi xe cách vạch dừng không quá 50 cm, nhìn hai phía đường sắt', 'Nghe tút thì đi qua đường sắt'],
  10: ['Tới biển «Bắt đầu tăng số»: lên số 2, vượt 24 km/h', 'Tới biển «Bắt đầu giảm số»: về số 1, giảm dưới 24 km/h', 'Giữ như vậy tới biển «Kết thúc giảm số». Số tự động: bài này không chấm'],
  11: ['Bật xi nhan phải trước vạch kết thúc', 'Đi qua vạch kết thúc', 'Nghe máy đọc kết quả'],
};
function exGuide(m, no) {
  const e = EXERCISES[no - 1]; const r = SIM_RULES[simRuleId(m)] ?? SIM_RULES['tt12-2025']; const faults = FAULTS(r.crossTol)[no].slice(0, 3);
  return `<div class="ex-guide"><p class="ex-guide-h"><span class="ex-no" aria-hidden="true">${no}</span><b>Bài ${no} · ${esc(e.name)}</b>${LIMITS[no] ? `<span class="muted">${ICON.clock}${LIMITS[no]}</span>` : ''}</p>
    <ol>${EX_GUIDE[no].map((t) => `<li>${esc(t.replace('{tol}', r.crossTol / 10))}</li>`).join('')}</ol>
    <p class="muted ex-guide-f">Lỗi hay gặp: ${faults.map(([t, pt]) => `${esc(t)} (${esc(pt)})`).join('; ')}</p></div>`;
}
const LIMITS = { 1: '20 giây', 3: '30 giây', 4: '2 phút', 5: '20 giây', 6: '2 phút', 7: '2 phút', 8: '2 phút', 10: '2 phút' };
const AUTO_SKIP = 'QCVN 15:2026 2.1.15.11 không bố trí bài này cho xe số tự động; thông tư không nói cách chấm, nên trang không chấm (cách hiểu của trang).';
const EX_SHORT = { 1: 'Xuất phát', 2: 'Người đi bộ', 3: 'Dốc', 4: 'Vệt bánh, vuông góc', 5: 'Ngã tư', 6: 'Quanh co', 7: 'Ghép dọc', 8: 'Ghép ngang', 9: 'Đường sắt', 10: 'Đổi số', 11: 'Kết thúc' };

function simRuleId(m) { return selectedRule(m).id; }
function hasSim(m) { return Boolean(m.simulator) && !isMoto(m); }
/** A car module's exercises: b's own (its default course is drawn by this file), else the rule set's (C1, C, D1, D2, D: 10). */
function simExercises(m) { return m.id === 'b' ? EXERCISES : simRule(m).exercises; }
/** As rehearsal.js exerciseLimit: the exercise's own time, else the whole test's when it is the only exercise. */
const ownSeconds = (r, e) => e.limitSeconds ?? (r.exercises.length === 1 ? r.minutes * 60 : null);
const limitOf = (m, no) => { if (m.id === 'b') return LIMITS[no]; const s = ownSeconds(simRule(m), simRule(m).exercises[no - 1]); return s ? (s % 60 ? `${s} giây` : `${s / 60} phút`) : ''; };
const faultsOf = (m, no) => (m.id === 'b' ? FAULTS((SIM_RULES[simRuleId(m)] ?? SIM_RULES['tt12-2025']).crossTol)[no] : simRule(m).exercises[no - 1].faults.map((f) => [f.text, pointsText(f)]));
const generalOf = (m) => (m.id === 'b' ? [...SIM_RULES['tt12-2025'].general, ...((SIM_RULES[simRuleId(m)] ?? SIM_RULES['tt12-2025']).extra ?? [])] : [...simRule(m).general, ...simRule(m).extra].map((f) => [f.text, pointsText(f)]));
/** The rule set in use keeps the class to manual cars (C1, C, D1, D2, D: `automatic: null`): no Xe bạn thi. */
const manualOnly = (m) => simRule(m).automatic === null;
/** A course drawn from its marks: the motorbike course (A1, A) or a sân hình (B1, the E classes). */
function isMoto(m) { return Boolean(m.course?.kind); }
const isFigure = (m) => m.course?.kind === 'figure';
const drawnNote = (m) => (isFigure(m) ? 'Cách đi trang gợi ý trên sân mẫu, chưa kiểm với trường nào.' : 'Theo cách các trường hay dạy, trên sân mẫu.');
/** Người chấm of a drawn course under rule set `r` (its `scoring`), as core/business/catalog.js `scorer`. */
const SCORERS = {
  device: { who: 'Sát hạch viên chấm cùng thiết bị', like: 'như máy chấm', verdict: 'Máy chấm' },
  examiner: { who: 'Sát hạch viên chấm trực tiếp, không ngồi trên xe', like: 'như sát hạch viên chấm', verdict: 'Sát hạch viên chấm' },
  unknown: { who: 'Sát hạch viên chấm điểm (có thiết bị chấm hay không: chưa kiểm được)', like: 'như khi thi thật', verdict: 'Thi thật' },
};
const scorer = (r) => SCORERS[r.scoring ?? 'unknown'];
const ILLUSTRATIVE = 'Kích thước xe trên hình là minh họa, chưa kiểm.';
function simRule(m) { return m.simulator.rules.find((r) => r.id === simRuleId(m)) ?? m.simulator.rules[0]; }
function pointsText(f) { return f.points === null ? 'Đình chỉ' : `−${f.points}${f.every === 'once' ? '' : ` mỗi ${parseInt(f.every, 10) % 60 ? f.every.replace('s', ' giây') : `${parseInt(f.every, 10) / 60} phút`}`}${f.exempt?.length ? ` (không tính ở bài ${f.exempt.join(', ')})` : ''}`; }
function motoFaults(r) { return `<table class="fault-table"><tbody>${[...r.general, ...r.extra].map((f) => `<tr><td>${esc(f.text)}</td><td class="num${f.points === null ? ' stop' : ''}">${pointsText(f)}</td></tr>`).join('')}</tbody></table>`; }
/** Xe máy thi seen from above, nose +x: two narrow tyres, body, handlebar, rider's helmet; 1.9 × 0.7 m. */
function bikeGlyph([x, y, h]) {
  const tyres = [0.7, -0.7].map((t) => `<rect x="${t - 0.27}" y="-.08" width=".54" height=".16" rx=".06" fill="var(--tyre)" stroke="var(--paint)" stroke-width=".05"/>`).join('');
  return `<g class="car" transform="translate(${x} ${y}) rotate(${h})">${tyres}<rect x="-.72" y="-.22" width="1.36" height=".44" rx=".18" fill="var(--car)" stroke="var(--paint)" stroke-width=".08"/><path d="M.45 -.4 .45 .4" stroke="var(--paint)" stroke-width=".12" stroke-linecap="round"/><path d="M.66 -.2 .98 0 .66 .2" fill="var(--paint)"/><circle cx="-.3" r=".24" fill="var(--glass)" stroke="var(--paint)" stroke-width=".07"/></g>`;
}
/** Xe ba bánh thi, nose +x: one front tyre, two rear tyres, body, helmet (as course-map.js trikeGlyph). */
function trikeGlyph({ length, width }, [x, y, h]) {
  const [l, w] = [length / 2, width / 2];
  const tyres = [[l - 0.3, 0], [-l + 0.35, -w + 0.12], [-l + 0.35, w - 0.12]].map(([a, b]) => `<rect x="${a - 0.25}" y="${b - 0.08}" width=".5" height=".16" rx=".06" fill="var(--tyre)" stroke="var(--paint)" stroke-width=".05"/>`).join('');
  return `<g class="car" transform="translate(${x} ${y}) rotate(${h})">${tyres}<path d="M${l - 0.15} 0 L${-l + 0.9} ${-w + 0.2} H${-l + 0.1} V${w - 0.2} H${-l + 0.9}Z" fill="var(--car)" stroke="var(--paint)" stroke-width=".08" stroke-linejoin="round"/><circle cx="${-l + 1.2}" r=".24" fill="var(--glass)" stroke="var(--paint)" stroke-width=".07"/></g>`;
}
/** Đoàn xe thi: the tractor (`.car`) and the trailer (`.trailer`) at its own pose, a drawbar when the coupling lies ahead of the trailer body (as course-map.js trailerGlyph). */
function trailerGlyph({ length, width, trailer }, [x, y, h, t]) {
  const [l, w, tl, tw] = [length / 2, width / 2, trailer.length / 2, trailer.width / 2];
  const bar = trailer.tow - trailer.axle > tl ? `<path d="M${tl} 0 H${trailer.tow - trailer.axle}" stroke="var(--paint)" stroke-width=".14"/>` : '';
  return `<g class="car" transform="translate(${x} ${y}) rotate(${h})"><rect x="${-l}" y="${-w}" width="${2 * l}" height="${2 * w}" rx=".35" fill="var(--car)" stroke="var(--paint)" stroke-width=".08"/><rect x="${l - 1.1}" y="${-w + 0.15}" width=".7" height="${2 * w - 0.3}" rx=".15" fill="var(--glass)"/></g><g class="trailer" transform="translate(${t[0]} ${t[1]}) rotate(${t[2]})">${bar}<rect x="${-tl}" y="${-tw}" width="${2 * tl}" height="${2 * tw}" rx=".2" fill="var(--car)" fill-opacity=".8" stroke="var(--paint)" stroke-width=".1"/></g>`;
}
/** The vehicle on a drawn course's figure: the course's own, else xe máy thi. */
function vehicleGlyph(m, pose) { const v = m.course.vehicle; return v?.type === 'trike' ? trikeGlyph(v, pose) : v?.type === 'trailer' ? trailerGlyph(v, pose) : bikeGlyph(pose); }
/** Rơ moóc kéo theo, as business/path.js trailerPoses: dragged toward the coupling on a forward run, worked back from an in-line end on a reverse run. */
function trailerPoses(poses, { trailer: { hitch, tow, axle } }) {
  const out = []; const wheels = [];
  const jump = (i) => !i || Math.hypot(poses[i].x - poses[i - 1].x, poses[i].y - poses[i - 1].y) > 1;
  const place = (i, from) => {
    const { x, y, h } = poses[i];
    const c = [x - hitch * Math.cos(h), y - hitch * Math.sin(h)];
    const d = from ? Math.hypot(from[0] - c[0], from[1] - c[1]) : 0;
    const back = d ? [(from[0] - c[0]) / d, (from[1] - c[1]) / d] : [-Math.cos(h), -Math.sin(h)];
    wheels[i] = [c[0] + back[0] * tow, c[1] + back[1] * tow];
    out[i] = { x: wheels[i][0] - back[0] * axle, y: wheels[i][1] - back[1] * axle, h: Math.atan2(-back[1], -back[0]) };
    return wheels[i];
  };
  for (let i = 0; i < poses.length;) {
    let j = i;
    while (j + 1 < poses.length && poses[j + 1].dir === poses[i].dir && !jump(j + 1)) j += 1;
    const reverse = poses[i].dir < 0;
    let from = reverse || jump(i) ? null : wheels[i - 1];
    for (let n = 0; n <= j - i; n += 1) from = place(reverse ? j - n : i + n, from);
    i = j + 1;
  }
  return out;
}
const BIKE_PATHS = new Map();
/** The motorbike course's sample path (course.json `path`) as poses every 0.2 m, heading along the path, like business/path.js; `marks` are where each segment starts. */
function bikePath(m) {
  if (BIKE_PATHS.has(m.id)) return BIKE_PATHS.get(m.id);
  const poses = []; const marks = [];
  m.course.path.segments.forEach(({ dir, pieces }, seg) => {
    marks.push(poses.length);
    pieces.forEach((piece) => { const pts = sampleRoute(piece.d, 0.2); const joins = poses.length && Math.hypot(pts[0][0] - poses.at(-1).x, pts[0][1] - poses.at(-1).y) <= 0.01; poses.push(...pts.slice(joins ? 1 : 0).map(([x, y]) => ({ x, y, dir, seg }))); });
  });
  poses.forEach((p, i) => { const a = poses[i - 1]?.seg === p.seg ? poses[i - 1] : p; const b = poses[i + 1]?.seg === p.seg ? poses[i + 1] : p; p.h = Math.atan2(b.y - a.y, b.x - a.x) + (p.dir < 0 ? Math.PI : 0); });
  if (m.course.vehicle?.trailer) trailerPoses(poses, m.course.vehicle).forEach((t, i) => { poses[i].trailer = t; });
  BIKE_PATHS.set(m.id, { poses, marks });
  return BIKE_PATHS.get(m.id);
}
/** The pose index of a step's or question's `at`: a point (nearest pose), `{ segment, frac, back }` or "end". */
function bikeIdx(m, at) {
  const { poses, marks } = bikePath(m);
  if (at === 'end') return poses.length - 1;
  if (Array.isArray(at)) return poses.reduce((best, p, i) => ((p.x - at[0]) ** 2 + (p.y - at[1]) ** 2 < (poses[best].x - at[0]) ** 2 + (poses[best].y - at[1]) ** 2 ? i : best), 0);
  const from = marks[at.segment]; const to = marks[at.segment + 1] ?? poses.length;
  return from + Math.round((to - from) * (at.frac ?? 0)) - (at.back ?? 0);
}
/** The vehicle `f` poses along the path, interpolated: [x, y, heading in degrees, trailer [x, y, heading] when it tows one]. */
function bikePoseAt(m, f) {
  const { poses } = bikePath(m); const k = Math.max(0, Math.min(poses.length - 1, f)); const i = Math.floor(k);
  const a = poses[i]; const b = poses[Math.min(poses.length - 1, i + 1)]; const u = k - i;
  const mix = (p, q) => [p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, ((p.h + Math.atan2(Math.sin(q.h - p.h), Math.cos(q.h - p.h)) * u) * 180) / Math.PI];
  return a.trailer ? [...mix(a, b), mix(a.trailer, b.trailer)] : mix(a, b);
}
/**
 * Drive `.car` (and `.trailer`) from index `a` to `b` (ease-in-out, at most 2.2 s) while the frame glides from `vb0`, widened about its centre to the new frame's shape,
 * to the new one, shifted where the path bends away so each vehicle centre keeps its pad inside; `poseOf(f)` is the vehicle at `f`: [[x, y, heading], trailer?].
 */
function drive(g, vb0, a, b, poseOf) {
  const svg = g.ownerSVGElement; const trailer = svg.querySelector('.trailer'); const endView = svg.getAttribute('viewBox'); const end = endView.split(' ').map(Number);
  if (a === b && vb0.join(' ') === end.join(' ')) return;
  const [x, y, w, h] = vb0; const W = Math.max(w, (h * end[2]) / end[3]); const H = Math.max(h, (w * end[3]) / end[2]);
  const start = [x - (W - w) / 2, y - (H - h) / 2, W, H];
  const inset = ([px, py], [vx, vy, vw, vh]) => Math.min(px - vx, vx + vw - px, py - vy, vy + vh - py);
  const last = poseOf(b); const pads = poseOf(a).map((p, k) => Math.min(5, inset(p, start), inset(last[k], end)));
  const keep = ([vx, vy, vw, vh], ps) => { ps.forEach(([px, py], k) => { vx = Math.min(Math.max(vx, px + pads[k] - vw), px - pads[k]); vy = Math.min(Math.max(vy, py + pads[k] - vh), py - pads[k]); }); return [vx, vy, vw, vh]; };
  const tf = ([px, py, ph]) => `translate(${px} ${py}) rotate(${ph})`;
  const t0 = performance.now(); const len = Math.min(2200, 300 + Math.abs(b - a) * 12);
  const step = (u) => {
    const f = a + (b - a) * u; const ps = poseOf(f); carAt = u < 1 ? f : null;
    g.setAttribute('transform', tf(ps[0])); if (ps[1]) trailer?.setAttribute('transform', tf(ps[1]));
    svg.setAttribute('viewBox', u < 1 ? keep(start.map((v, i) => v + (end[i] - v) * u), ps).join(' ') : endView); fitLabels();
  };
  const frame = (now) => { if (!g.isConnected) { carAt = null; return; } const u = Math.min(1, (now - t0) / len); step(u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2); if (u < 1) carAnim = requestAnimationFrame(frame); };
  step(0);
  carAnim = requestAnimationFrame(frame);
}
/** After each render (as course-map.js gateLength and fitLabels): each gate's dash starts and ends on a dash; a sân hình label under 9 px tall is drawn 9 px tall; a cọc chuẩn under 6 px across is widened to 6 px. */
function fitLabels() {
  for (const p of document.querySelectorAll('.course .mk-gate')) p.setAttribute('pathLength', Math.max(2, Math.round(p.getTotalLength() + 0.4)) - 0.4);
  for (const svg of document.querySelectorAll('svg.figure')) {
    const scale = svg.clientWidth / svg.viewBox.baseVal.width;
    for (const t of svg.querySelectorAll('.mk-text')) t.style.fontSize = Number(t.getAttribute('font-size')) * scale < 9 ? `${9 / scale}px` : '';
    for (const p of svg.querySelectorAll('.mk-pole')) {
      const across = p.getBBox().width * scale;
      p.classList.toggle('tiny', across < 6);
      p.style.strokeWidth = across < 6 ? `${6 - across}px` : '';
    }
  }
}
addEventListener('resize', fitLabels);
function motoSvg(m, view, label, mark, bike) {
  const [W, H] = m.course.size;
  const box = view ?? [0, 0, W, H];
  const largest = Math.max(...m.course.texts.map((t) => t.size));
  const texts = m.course.texts.map(({ text, at, size }) => `<text class="mk-text${size < largest ? ' minor' : ''}" x="${at[0]}" y="${at[1]}" font-size="${size}" text-anchor="middle" dominant-baseline="middle">${esc(text)}</text>`).join('');
  return `<svg class="course ${isFigure(m) ? 'figure' : 'moto'}${view ? ' fig' : ''}"${aspect(box)} viewBox="${box.join(' ')}" role="img" aria-label="${esc(label)}"><rect width="${W}" height="${H}" fill="var(--asphalt)"/>${m.course.marks.map(({ kind, d }) => `<path class="mk-${kind}" d="${d}"/>`).join('')}${texts}${isFigure(m) ? `${bike ? vehicleGlyph(m, bike) : ''}${mark ? markRing(mark) : ''}` : `${mark ? markRing(mark) : ''}${bike ? vehicleGlyph(m, bike) : ''}`}</svg>`;
}
function motoSteps(m, no) { const r = simRule(m); return m.course.exercises.find((x) => x.no === no).lesson.steps.filter((s) => !s.rule || s.rule === r.id); }
function motoGuide(m, r) {
  const moto = !isFigure(m);
  const road = m.rules.find((x) => x.id === r.id)?.road ? 'đạt sa hình mới được thi đường trường' : 'hạng này không thi đường trường';
  return `<div class="guide"><p>Bạn đi <b>${r.exercises.length} bài${moto ? ' liên hoàn' : ''}</b> trên sân${moto ? ' xe mô tô' : ''} trong <b>${r.minutes} phút</b>. ${scorer(r).who}: bắt đầu <b>${r.start} điểm</b>, mỗi lỗi bị trừ, còn từ <b>${r.passMark} điểm</b> là đạt. Mắc một lỗi <b>đình chỉ</b> là trượt ngay. Phải đạt lý thuyết mới được thi sa hình; ${road}.</p>
    <ul><li><b>Học từng bài trước.</b> Mỗi bài có các bước theo thứ tự, cách đi tham khảo và lỗi hay mắc.</li><li><b>Diễn tập tới khi đạt đều.</b> Đọc tình huống, chọn việc phải làm; chọn sai bị trừ điểm ${scorer(r).like}.</li><li><b>Tập trên sân thật.</b> Trang này không thay giờ tập lái.</li></ul></div>`;
}
function motoSimView(m) {
  const r = simRule(m);
  const n = m.course.exercises.length;
  const later = m.simulator.rules.filter((x) => x.effective > r.effective);
  const added = (up) => up.general.length + up.extra.length - r.general.length - r.extra.length;
  const pins = m.course.exercises.map((e) => `<a class="ex-pin" style="left:${(e.at[0] / m.course.size[0]) * 100}%;top:${(e.at[1] / m.course.size[1]) * 100}%" href="#/m/${m.id}/sim/${e.no}" aria-label="Bài ${e.no}: ${esc(r.exercises[e.no - 1].name)}">${e.no}</a>`).join('');
  return `<div class="page-head"><h1>Sa hình · ${esc(m.short)} ${BETA}</h1></div>
    <section class="panel map-panel" aria-labelledby="h-course"><h2 id="h-course">Sơ đồ sân</h2><div class="course-wrap" style="--r:${m.course.size[0] / m.course.size[1]}">${motoSvg(m, null, `Sơ đồ sân sát hạch: ${m.course.name}`)}${pins}</div><p class="muted course-note">${esc(m.course.note)}${m.course.vehicle?.illustrative ? ` ${ILLUSTRATIVE}` : ''}</p><p class="muted course-note">Bấm số trên sơ đồ để mở bài.</p></section>
    ${ruleLine(m, true)}
    ${later.map((up) => `<p class="notice" role="note">${ICON.clock}Từ <b>${fmtDate(up.effective)}</b> sa hình đổi: ${up.minutes} phút, thêm ${added(up)} lỗi chung (${esc(up.name)}).</p>`).join('')}
    <div class="grid-2 paths">
      <a class="panel path-card" href="#/m/${m.id}/sim/1"><span class="path-ico" aria-hidden="true">${ICON.cap}</span><h2>1. Học từng bài</h2><p class="muted">${isFigure(m) ? 'Các bước theo thứ tự, cách đi tham khảo, lỗi hay mắc.' : 'Ga, phanh, hướng nhìn theo thứ tự, cách đi tham khảo, lỗi hay mắc.'}</p>${meter(0, n, `Đã học 0/${n} bài`)}<p class="path-state">Đã học <b>0/${n}</b> bài</p><span class="path-go">Bắt đầu từ bài 1 ${ICON.chev}</span></a>
      <a class="panel path-card" href="#/m/${m.id}/sim/rehearse"><span class="path-ico" aria-hidden="true">${ICON.play}</span><h2>2. Diễn tập bài thi</h2><p class="muted">Đọc tình huống, chọn việc phải làm; chọn sai bị trừ điểm ${scorer(r).like}.</p><p class="path-state">Chưa diễn tập lần nào</p><span class="path-go">Diễn tập ${n} bài ${ICON.chev}</span></a>
    </div>
    <section class="panel ex-panel" aria-labelledby="h-ex"><h2 id="h-ex">${n} bài sát hạch</h2><ol class="ex-links">${r.exercises.map((e) => `<li><a href="#/m/${m.id}/sim/${e.no}"><span class="ex-no" aria-hidden="true">${e.no}</span><span class="ex-name">Bài ${e.no} · ${esc(e.name)}${limitOf(m, e.no) ? `<span class="ex-sub">${ICON.clock}${limitOf(m, e.no)}</span>` : ''}</span>${ICON.chev}</a></li>`).join('')}</ol>
        <details class="general"><summary>Lỗi chung (mọi nơi trên sân) ${ICON.down}</summary>${motoFaults(r)}</details></section>`;
}
function motoExView(m, no) {
  const r = simRule(m);
  const e = m.course.exercises.find((x) => x.no === no);
  const ex = r.exercises[no - 1];
  const { goal, look, traps } = e.lesson;
  const steps = motoSteps(m, no);
  const at = S.card?.no === no ? Math.min(S.card.step, steps.length - 1) : 0;
  const last = m.course.exercises.length;
  const stops = [...ex.faults, ...(isFigure(m) ? [...r.general, ...r.extra] : [])].filter((f) => f.points === null).length;
  const facts = `${limitOf(m, no) ? `<li>${ICON.clock}${limitOf(m, no)}</li>` : ''}${stops ? `<li class="bad-t">${stops} lỗi đình chỉ</li>` : ''}`;
  return `<div class="ex-head"><h1><span class="ex-no big" aria-hidden="true">${no}</span>Bài ${no} · ${esc(ex.name)}</h1><div class="row">${no > 1 ? `<a class="btn" href="#/m/${m.id}/sim/${no - 1}">${ICON.left}Bài ${no - 1}</a>` : ''}${no < m.course.exercises.length ? `<a class="btn" href="#/m/${m.id}/sim/${no + 1}">Bài ${no + 1}${ICON.right}</a>` : ''}</div></div>
    <p class="lead">${esc(goal)}</p>
    ${facts ? `<ul class="facts-row">${facts}</ul>` : ''}
    <div class="ex-grid">
      <section class="panel" aria-labelledby="h-watch"><h2 id="h-watch">Xem từng bước</h2><div class="step-fig" id="step-fig">${motoSvg(m, steps[at].view ?? e.view, `Bài ${no}, bước ${at + 1}: ${steps[at].text}`, steps[at].mark, bikePoseAt(m, bikeIdx(m, steps[at].at)))}</div>
        <p class="step-now" aria-live="polite"><b>Bước ${at + 1}/${steps.length}</b> · ${esc(steps[at].text)}</p>
        <div class="row step-ctl"><button id="step-prev" ${at === 0 ? 'disabled' : ''}>${ICON.left}Bước trước</button><button id="step-play" class="${at === steps.length - 1 ? '' : 'primary'}" ${S.cardPlay ? `>${ICON.pause}Tạm dừng` : `>${ICON.play}Tự chạy`}</button><button id="step-next" ${at === steps.length - 1 ? 'disabled' : ''}>Bước sau${ICON.right}</button></div>
        <p class="muted fig-key"><span class="key-car" aria-hidden="true"></span> xe thi${m.course.vehicle?.illustrative ? ' (kích thước minh họa, chưa kiểm)' : ''} · <svg class="lg" viewBox="-2 -2 4 4" aria-hidden="true"><circle r="1.6" fill="none" stroke="#f0c419" stroke-width=".35"/><circle r=".35" fill="#f0c419"/></svg> chỗ cần căn${m.course.marks.some((k) => k.kind === 'gate') ? ` · <svg class="lg" viewBox="-2 -2 4 4" aria-hidden="true"><path d="M-1.8 0 H1.8" stroke="currentColor" stroke-width=".5" stroke-dasharray=".9 .6"/></svg> vạch đi qua` : ''}</p></section>
      <section class="panel" aria-labelledby="h-steps"><h2 id="h-steps">Các bước</h2><ol class="step-list">${steps.map((s, i) => `<li class="${i === at ? 'now' : i < at ? 'done' : ''}"><button class="step-btn" data-step="${i}" ${i === at ? 'aria-current="step"' : ''}><span class="step-no">${i + 1}</span><span>${esc(s.text)}</span></button></li>`).join('')}</ol></section>
    </div>
    <div class="ex-grid" style="margin-top:16px">
      <section class="panel" aria-labelledby="h-look"><h2 id="h-look">Cách đi tham khảo</h2><ul class="tick-list">${look.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="muted small">${drawnNote(m)}</p></section>
      <section class="panel" aria-labelledby="h-traps"><h2 id="h-traps">Hay sai và cách tránh</h2><dl class="traps">${traps.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="muted small">${drawnNote(m)}</p></section>
    </div>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-faults"><h2 id="h-faults">Lỗi bị trừ (cả lượt thi)</h2>${motoFaults(r)}${ex.faults.length ? `<h3 style="margin:16px 0 4px">Lỗi riêng của bài ${no}</h3><table class="fault-table"><tbody>${ex.faults.map((f) => `<tr><td>${esc(f.text)}</td><td class="num${f.points === null ? ' stop' : ''}">${pointsText(f)}</td></tr>`).join('')}</tbody></table>` : ''}</section>
    <div class="row ex-foot"><a class="btn primary" href="#/m/${m.id}/sim/rehearse/${no}">${ICON.play}Diễn tập bài ${no}</a>${no < last ? `<a class="btn" href="#/m/${m.id}/sim/${no + 1}">Học bài ${no + 1}${ICON.right}</a>` : last > 1 ? `<a class="btn" href="#/m/${m.id}/sim/rehearse">${ICON.play}Diễn tập ${last} bài</a>` : ''}<a class="btn" href="#/m/${m.id}/sim">${ICON.back}Về sa hình</a></div>`;
}
/** Diễn tập of a drawn course: one question at a time, the verdict in the words of who scores under the rule set (sim-page.js rehearsalView). */
function motoRehView(m) {
  const r = simRule(m);
  const asked = m.course.rehearsal.filter((x) => !x.rule || x.rule === r.id);
  const R = S.mreh?.id === m.id ? S.mreh : (S.mreh = { id: m.id, i: 0, score: r.start, picked: null, log: [], stopped: null, done: false });
  const title = `Diễn tập ${m.course.exercises.length} bài`;
  if (R.done) {
    const pass = R.score >= r.passMark && !R.stopped;
    return `<h1>${title}</h1><section class="panel result-card ${pass ? 'pass' : 'fail'}" aria-labelledby="h-rr"><h2 id="h-rr">${pass ? '✓ Đạt' : '✕ Không đạt'} · ${R.score}/${r.start}</h2>
      <p>${R.stopped ? `Ở bài thi thật, lần thi dừng ở lỗi đình chỉ <b>${esc(R.stopped)}</b>. Bạn vẫn diễn tập hết để biết cách làm đúng.` : pass ? 'Bạn đã chọn đúng việc phải làm ở mọi tình huống quan trọng.' : `Dưới ${r.passMark} điểm là trượt.`} ${R.log.length ? `Sai ${R.log.length}/${asked.length} câu.` : 'Không sai câu nào.'}</p>
      ${R.log.length ? `<h3>Cần ôn lại</h3><ul class="miss-list">${R.log.map((l) => `<li><span class="num ${l.p === 'Đình chỉ' ? 'stop' : ''}">${esc(l.p)}</span><span>${esc(l.fault)} · <a href="#/m/${m.id}/sim/${l.no}">Xem lại bài ${l.no}</a></span></li>`).join('')}</ul>` : ''}
      <div class="row"><button id="mreh-again" class="primary">${ICON.refresh}Diễn tập lại</button><a class="btn" href="#/m/${m.id}/sim">${ICON.back}Về sa hình</a></div></section>`;
  }
  const q = asked[R.i];
  const ex = r.exercises[q.no - 1];
  const e = m.course.exercises.find((x) => x.no === q.no);
  const answered = R.picked !== null;
  const fault = answered ? motoFault(r, q, R.picked) : null;
  const optCls = (o, k) => (!answered ? '' : !o.fault ? 'right' : k === R.picked ? 'wrong' : 'dim');
  return `<div class="reh-bar"><h1>${title}</h1><span class="muted">Câu ${R.i + 1}/${asked.length}</span>${R.stopped ? '<span class="tag bad">✕ Đã bị đình chỉ</span>' : ''}<b class="reh-score ${R.score < r.passMark || R.stopped ? 'low' : ''}"><small>Điểm </small>${R.score}<small>/${r.start}</small></b></div>
    <div class="reh-grid"><div class="panel reh-fig"><p class="reh-where"><span class="ex-no" aria-hidden="true">${q.no}</span><span><b>Bài ${q.no}</b> · ${esc(ex.name)}</span></p>${motoSvg(m, q.view ?? e.view, `Bài ${q.no}: ${ex.name}`, null, bikePoseAt(m, bikeIdx(m, q.at)))}</div>
      <section class="panel reh-q" aria-labelledby="reh-h"><p class="reh-scene">${esc(q.scene)}</p><h2 id="reh-h" tabindex="-1">Bạn làm gì tiếp?</h2>
        <div class="reh-opts">${q.options.map((o, k) => `<button class="reh-opt ${optCls(o, k)}" data-mpick="${k}" ${answered ? 'disabled' : ''}><span class="opt-k">${'ABC'[k]}</span><span>${esc(o.text)}</span>${answered && !o.fault ? '<span class="verdict">✓ Đúng</span>' : answered && k === R.picked ? '<span class="verdict">✕ Bạn chọn</span>' : ''}</button>`).join('')}</div>
        ${answered ? `<div class="reh-verdict ${fault ? 'bad' : 'good'}" role="status">${fault ? `<p><b>${scorer(r).verdict}: ${pointsText(fault)}</b> · ${esc(fault.text)}</p>${fault.points === null ? '<p>Ở bài thi thật, lỗi này dừng bài thi ngay: trượt. Ở đây bạn vẫn làm tiếp để học hết.</p>' : ''}` : '<p><b>✓ Đúng, không bị trừ điểm.</b></p>'}<p>${esc(q.why)}</p>
          <div class="row"><button id="mreh-next" class="primary">${R.i + 1 < asked.length ? 'Câu tiếp' : 'Xem kết quả'}${ICON.right}</button><a class="btn" href="#/m/${m.id}/sim/${q.no}">${ICON.cap}Xem lại bài ${q.no}</a></div></div>` : ''}</section></div>`;
}
/** The fault of option `k` of a drawn-course question under rule set `r`: a general, extra or the exercise's own fault, or null when right. */
function motoFault(r, q, k) { const id = q.options[k].fault; return id ? [...r.general, ...r.extra, ...r.exercises[q.no - 1].faults].find((f) => f.id === id) : null; }
/** Answer, go on, start again in a drawn-course Diễn tập. */
function motoRehClick(m, t) {
  const r = simRule(m); const R = S.mreh; if (!R) return false;
  const asked = m.course.rehearsal.filter((x) => !x.rule || x.rule === r.id);
  if (t.dataset.mpick) {
    R.picked = Number(t.dataset.mpick); const f = motoFault(r, asked[R.i], R.picked);
    if (f) { R.score = Math.max(0, R.score - (f.points ?? 0)); R.log.push({ no: asked[R.i].no, fault: f.text, p: pointsText(f) }); if (f.points === null && !R.stopped) R.stopped = f.text; }
    custom(); render(); document.getElementById('mreh-next')?.focus(); announce(f ? `Sai. ${scorer(r).verdict} ${pointsText(f)}: ${f.text}` : 'Đúng'); return true;
  }
  if (t.id === 'mreh-next') { R.i += 1; R.picked = null; if (R.i >= asked.length) R.done = true; custom(); render(); document.querySelector(R.done ? '#h-rr' : '#reh-h')?.focus(); return true; }
  if (t.id === 'mreh-again') { S.mreh = null; custom(); render(); document.getElementById('reh-h')?.focus(); return true; }
  return false;
}
const BETA = '<span class="tag beta" title="Đang thử nghiệm">Beta</span>';
function gearbox(m) { return S.gearbox?.[m.id] ?? 'manual'; }
/** The gearbox of every sa hình page: always manual for a manual-only class (the game keeps its own pick). */
function simGearbox(m) { return manualOnly(m) ? 'manual' : gearbox(m); }
/** The courses of a car module (simulator.courses, from data/modules.js); the first is the default, drawn by this file, every other one drawn from its own file by mockup-data. */
const carCourses = (m) => window.LMS_CAR_COURSES?.[m.id] ?? [];
const lowerFirst = (text) => text[0].toLowerCase() + text.slice(1);
function courseOf(m) { return carCourses(m).find((c) => c.id === S.course?.[m.id]) ?? carCourses(m)[0]; }
/** Sân: one chip per course, only when the module has two or more (sim-page.js `coursePick`). */
function coursePick(m) {
  if (carCourses(m).length < 2) return '';
  const now = courseOf(m).id;
  return `<fieldset class="seg course-pick"><legend>Sân</legend>${carCourses(m).map((c) => `<label class="chip-radio"><input type="radio" name="course" value="${c.id}"${c.id === now ? ' checked' : ''}> ${esc(c.name)}</label>`).join('')}</fieldset>`;
}
function signGlyph(x, y, kind) {
  if (kind === 'stop') return `<path d="${Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return `${i ? 'L' : 'M'}${x + Math.cos(a) * 1.3} ${y + Math.sin(a) * 1.3}`; }).join(' ')}Z" fill="#d8231a" stroke="#fff" stroke-width=".25"/>`;
  if (kind === 'straight') return `<circle cx="${x}" cy="${y}" r="1.3" fill="#1f5fb0" stroke="#fff" stroke-width=".25"/><path d="M${x} ${y + 0.8} v-1.5 m-.6 .6 l.6 -.6 .6 .6" stroke="#fff" stroke-width=".3" fill="none"/>`;
  if (kind === 'parking') return `<rect x="${x - 1.2}" y="${y - 1.2}" width="2.4" height="2.4" fill="#1f5fb0" stroke="#fff" stroke-width=".25"/><text x="${x}" y="${y + 0.8}" font-size="2" font-weight="900" fill="#fff" text-anchor="middle">P</text>`;
  if (kind === 'crossbuck') return `<path d="M${x - 1.2} ${y - 1.2} l2.4 2.4 M${x + 1.2} ${y - 1.2} l-2.4 2.4" stroke="#d8231a" stroke-width=".6"/>`;
  return `<path d="M${x} ${y - 1.4} l1.4 2.5 h-2.8z" fill="#f6c90e" stroke="#d8231a" stroke-width=".35"/>`;
}
const bay2d = (b, no) => { const [x1, y1, x2, y2] = BEEP_LINES[no](b); return `<path d="M${b[0]} ${b[1]} V${b[3]} H${b[2]} V${b[1]} M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="#f0c419" stroke-width=".12"/>`; };
let ROAD_SVG = null;
function roadSvg() {
  if (ROAD_SVG) return ROAD_SVG;
  const roads = roadPaths(1).map(({ pts, ext }) => {
    const unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
    const last = pts.length - 1;
    const n = (i) => { const a = unit(pts[Math.max(i - 1, 0)], pts[Math.max(i, 1)]); const b = unit(pts[Math.min(i, last - 1)], pts[Math.min(i + 1, last)]); const s = [a[0] + b[0], a[1] + b[1]]; const k = 2 / Math.max(s[0] ** 2 + s[1] ** 2, 1); return [s[0] * k, s[1] * k]; };
    const at = (i, o) => `${(pts[i][0] + n(i)[0] * o).toFixed(2)} ${(pts[i][1] + n(i)[1] * o).toFixed(2)}`;
    const poly = `M${pts.map((p, i) => at(i, -(2 + ext[i]))).join(' L')} L${pts.map((p, i) => at(i, 2)).reverse().join(' L')}Z`;
    const runs = []; let cur = []; pts.forEach((p, i) => { if (ext[i] > 3.5) cur.push(at(i, -1.95)); else { if (cur.length > 1) runs.push(cur); cur = []; } }); if (cur.length > 1) runs.push(cur);
    const dash = runs.map((r) => `M${r.join(' L')}`).join(' ');
    return { poly, dash };
  });
  ROAD_SVG = roads.map((r) => `<path d="${r.poly}" fill="var(--paint)" stroke="var(--paint)" stroke-width=".4" stroke-linejoin="round"/>`).join('') + roads.map((r) => `<path d="${r.poly}" fill="var(--asphalt)"/>`).join('')
    + roads.map((r) => `<path d="${r.dash}" fill="none" stroke="var(--paint)" stroke-width=".12" stroke-dasharray="3 3"/>`).join('')
    + Object.values(YELLOW).map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#f0c419" stroke-width=".3"/>`).join('');
  return ROAD_SVG;
}
/** The exam car from above at [x, y, heading in degrees], sized from the course's `car` like the page's carGlyph (b's default course: CAR). */
function carMark(pose, car = CAR) {
  const [l, w, a, t] = [car.length / 2, car.width / 2, car.wheelbase / 2, car.track / 2];
  const tyres = [[a, -t], [a, t], [-a, -t], [-a, t]].map(([x, y]) => `<rect x="${x - 0.33}" y="${y - 0.12}" width=".66" height=".24" rx=".08" fill="var(--tyre)"/>`).join('');
  return `<g transform="translate(${pose[0]} ${pose[1]}) rotate(${pose[2]})" class="car"><rect x="${-l}" y="${-w}" width="${2 * l}" height="${2 * w}" rx=".45" fill="var(--car)"/><rect x=".55" y="${-w + 0.15}" width=".9" height="${2 * w - 0.3}" rx=".2" fill="var(--glass)"/><rect x="-1.75" y="${-w + 0.15}" width=".7" height="${2 * w - 0.3}" rx=".2" fill="var(--glass)"/>${tyres}<path d="M${l - 0.3} -.5 ${l} 0 ${l - 0.3} .5" fill="none" stroke="var(--paint)" stroke-width=".12"/></g>`;
}
/** The widest a Thẻ bài or Diễn tập figure of `view` shows, as the page's figureSvg sets it: 1,7 times its height, or the frame's own ratio when wider. */
const aspect = ([, , w, h]) => ` style="--r:${Math.round(Math.max(1.7, w / h) * 100) / 100}"`;
/** A course drawn from data (`svg`) cropped to `view`, with the step's mark and the car on top, like the page's figureSvg. */
function drawnFigure(c, view, { car, mark, light, label }) {
  return c.svg.replace(/viewBox="[^"]*"/, `viewBox="${view.join(' ')}"`).replace('class="course"', `class="course fig${light === 'green' ? ' lights-green' : ''}"${aspect(view)}`).replace(/aria-label="[^"]*"/, `aria-label="${esc(label)}"`).replace(/<\/svg>\s*$/, `${mark ? markRing(mark) : ''}${car ? carMark(car, c.car) : ''}</svg>`);
}
function courseSvg({ view, car, faults = [], label, light }) {
  const [W, H] = COURSE_SIZE;
  const vb = view ? view.join(' ') : faults.length ? `-8 -8 ${W + 16} ${H + 16}` : `0 0 ${W} ${H}`;
  const zebra = [0, 1, 2, 3].map((i) => `<rect x="39.5" y="${116.25 + i}" width="3" height=".5" fill="var(--paint)"/><rect x="137.1" y="${60.25 + i}" width="2.6" height=".5" fill="var(--paint)"/><rect x="${133.25 + i}" y="55.8" width=".5" height="2.6" fill="var(--paint)"/>`).join('');
  const sleepers = Array.from({ length: 16 }, (_, i) => `<rect x="${133.2 + i * 0.5}" y="40.8" width=".3" height="2.4" fill="var(--rail-bed)"/>`).join('');
  const trees = TREES.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--tree)"/>`).join('');
  const [ba, bb, bc, be] = DOC_BOX;
  const stations = `<rect x="${ba}" y="${bb}" width="${bc - ba}" height="${be - bb}" fill="var(--asphalt)" stroke="#c8302a" stroke-width=".3"/>` + DOC_BAYS.map(([p, q, r, t], i) => `<rect x="${p}" y="${q - 0.2}" width="${r - p}" height="${t - q + 0.2}" fill="var(--asphalt)" stroke="#c8302a" stroke-width=".3"/>${bay2d([p, q, r, t], 7)}${i === 1 ? `<rect x="${p + 0.15}" y="${q + 0.15}" width="${r - p - 0.3}" height="${t - q - 0.3}" fill="none" stroke="var(--hazard)" stroke-width=".3"/>` : ''}`).join('') + `<rect x="${ba}" y="${bb + 0.2}" width="${bc - ba}" height="${be - bb + 0.5}" fill="var(--asphalt)"/><rect x="57.9" y="${bb}" width=".2" height="${be - bb}" fill="var(--paint)"/>`
    + NGANG_CX.map((x, i) => { const [a, b, c, e] = NGANG_POCKETS[i]; const [p, q, r, t] = NGANG_BAYS[i]; return `<path d="M${a} ${b} V${e} H${c} V${b}" fill="var(--asphalt)" stroke="#c8302a" stroke-width=".3"/>${bay2d([p, q, r, t], 8)}${i === 1 ? `<rect x="${p + 0.15}" y="${q + 0.15}" width="${r - p - 0.3}" height="${t - q - 0.3}" fill="none" stroke="var(--hazard)" stroke-width=".3"/>` : ''}`; }).join('');
  const dot = car && !view ? `<g><circle cx="${car[0]}" cy="${car[1]}" r="6" fill="var(--car)" stroke="var(--paint)" stroke-width="2"/><path d="M${car[0]} ${car[1]} l${Math.cos(car[2] * Math.PI / 180) * 11} ${Math.sin(car[2] * Math.PI / 180) * 11}" stroke="var(--paint)" stroke-width="2.4"/></g>` : '';
  const carSvg = car && view ? carMark(car) : '';
  return `<svg class="course" viewBox="${vb}" preserveAspectRatio="xMidYMid ${view ? 'slice' : 'meet'}" role="img" aria-label="${esc(label ?? 'Sơ đồ sân sát hạch mẫu')}">
    <rect width="${W}" height="${H}" fill="var(--grass)"/>
    ${trees}
    <rect x="25" y="30" width="30" height="18" rx="1.5" fill="var(--building)"/>
    ${roadSvg()}
    <rect x="132.8" y="59.8" width="4.4" height="4.4" fill="var(--asphalt)"/>
    ${stations}
    <rect x="50" y="116" width="38" height="4" fill="url(#slope)" opacity=".55"/><text x="88" y="115" class="c-label" text-anchor="end">Dốc 10%</text>
    <defs><linearGradient id="slope"><stop offset="0" stop-color="var(--asphalt)"/><stop offset=".45" stop-color="var(--slope)"/><stop offset=".6" stop-color="var(--slope)"/><stop offset="1" stop-color="var(--asphalt)"/></linearGradient></defs>
    ${zebra}
    <rect x="26.9" y="116" width=".2" height="4" fill="var(--paint)"/>${view ? '<text x="24.6" y="118" class="c-small" transform="rotate(90 24.6 118)" text-anchor="middle">XUẤT PHÁT</text>' : ''}
    <rect x="37.9" y="116" width=".2" height="4" fill="var(--paint)"/><rect x="57.9" y="116" width=".2" height="4" fill="var(--paint)"/>
    <rect x="160.51" y="101.6" width=".48" height="4.4" fill="#f0c419" opacity=".35"/><rect x="160.51" y="101.6" width=".08" height="4.4" fill="var(--paint)"/><rect x="160.91" y="101.6" width=".08" height="4.4" fill="var(--paint)"/>
    <rect x="139.9" y="60" width=".2" height="4" fill="var(--paint)"/><rect x="133" y="54.9" width="4" height=".2" fill="var(--paint)"/>
    ${LIGHTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="${light === 'green' ? '#2fbf55' : 'var(--light-red)'}" stroke="#111" stroke-width=".15"/>`).join('')}
    ${sleepers}<rect x="122" y="41.24" width="30" height=".12" fill="var(--rail)"/><rect x="122" y="42.64" width="30" height=".12" fill="var(--rail)"/>
    <rect x="133.05" y="35.9" width="7.8" height=".2" fill="var(--paint)"/>
    ${[109, 84, 59].map((x, i) => `<rect x="${x - 0.6}" y="91" width="1.2" height="1.2" fill="var(--sign)"/><path d="M${x} 91.6 ${['m0 .4 v-.8 m-.3 .3 l.3 -.3 .3 .3', 'm0 -.4 v.8 m-.3 -.3 l.3 .3 .3 -.3', 'm-.4 .4 l.8 -.8'][i]}" stroke="#fff" stroke-width=".16" fill="none"/>${view ? `<text x="${x - 0.6}" y="90.4" class="c-small">${['Bắt đầu tăng số', 'Bắt đầu giảm số', 'Kết thúc giảm số'][i]}</text>` : ''}`).join('')}
    <rect x="10" y="105.9" width="4" height=".3" fill="url(#check)"/>
    <defs><pattern id="check" width=".6" height=".6" patternUnits="userSpaceOnUse"><rect width=".3" height=".3" fill="var(--paint)"/><rect x=".3" y=".3" width=".3" height=".3" fill="var(--paint)"/></pattern></defs>
    ${HAZARDS.map(([x, y]) => `<path d="M${x} ${y - 5.6} l1.6 1.6 -1.6 1.6 -1.6 -1.6z" fill="var(--hazard)" stroke="#111" stroke-width=".3"/>`).join('')}
    ${view ? '' : SIGNS.map(([x, y, kind]) => signGlyph(x, y, kind)).join('')}
    ${view ? '' : [[75, 118, 0], [140, 118, 0], [151.2, 80, -90], [60, 62, 180], [12, 40, -90], [100, 8, 0], [100, 19, 0], [135, 50, 90], [40, 95, 180]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-1.6 -1.3 0 0 -1.6 1.3" stroke="var(--paint)" stroke-width=".7" fill="none"/>`).join('')}
    ${faults.map(([x, y, n]) => `<g><circle cx="${x}" cy="${y}" r="7" fill="var(--bad)" stroke="var(--paint)" stroke-width="1"/><text x="${x}" y="${y + 3}" class="c-fault" text-anchor="middle">${n}</text></g>`).join('')}
    ${carSvg}${dot}
  </svg>`;
}

function courseMap(m, interactive) {
  const c = courseOf(m);
  if (c?.svg) return `<div class="course-wrap" style="--r:${c.size[0] / c.size[1]}">${c.svg}${c.pins.map(([no, [x, y]]) => `<button class="ex-pin ${S.simFocus === no ? 'focus' : ''}" style="left:${(x / c.size[0]) * 100}%;top:${(y / c.size[1]) * 100}%" ${interactive ? `data-ex="${no}"` : 'tabindex="-1"'} aria-label="Bài ${no}: ${esc(simExercises(m)[no - 1].name)}">${no}</button>`).join('')}</div>`;
  return `<div class="course-wrap" style="--r:${COURSE_SIZE[0] / COURSE_SIZE[1]}">${courseSvg({})}${EXERCISES.map((e) => `<button class="ex-pin ${S.simFocus === e.no ? 'focus' : ''}" style="left:${(e.mark[0] / COURSE_SIZE[0]) * 100}%;top:${(e.mark[1] / COURSE_SIZE[1]) * 100}%" ${interactive ? `data-ex="${e.no}"` : 'tabindex="-1"'} aria-label="Bài ${e.no}: ${esc(e.name)}">${e.no}</button>`).join('')}</div>`;
}


/** The examiner's lines of module `m`: b's own copy, VOICE, or the module's data (its fault lines as b's). */
const voiceOf = (m) => (m.id === 'b' ? VOICE : { ...m.simulator.voice, faults: VOICE.faults });
/** Every line the examiner reads in module `m`, and the tones. */
function voiceClips(m) {
  const V = voiceOf(m);
  return [
    ['welcome', 'Câu chào khi vào xe', V.welcome.replace('{number}', 17)], ['start', 'Bắt đầu', V.start],
    ...Object.entries(V.names).map(([no, n]) => [`next-${no}`, `Vào bài ${no}`, V.next.replace('{name}', n)]),
    ...[...new Set(Object.values(V.faults))].map((t) => [FAULT_IDS[t], `Lỗi: ${t.replace(/\.$/, '')}`, t]),
    ['pass', 'Kết thúc: đạt', V.pass], ['fail', 'Kết thúc: trượt', V.fail],
    ['chime', 'Chuông hai nốt (tính tong)', 'Bánh trước qua vạch vàng vào bài; 5 m sau vạch xuất phát; biển «Bắt đầu tăng số»'], ['tut', 'Tiếng tút', 'Dừng hay ghép xe được chấp nhận; hết tình huống nguy hiểm'], ['siren', 'Còi hú', 'Tình huống nguy hiểm'],
  ];
}
function playClip(m, id) {
  const clip = voiceClips(m).find(([c]) => c === id); if (!clip) return;
  if (['chime', 'tut', 'siren'].includes(id)) { const was = S.scenario; S.scenario = 'custom'; sound(id); S.scenario = was; announce(clip[1]); return; }
  const was = S.scenario; S.scenario = 'custom'; say(clip[2], false, m.id === 'b' ? id : null); S.scenario = was;
}

const EX_VIEW = { 1: [12, 108, 34, 20], 2: [24, 108, 34, 20], 3: [46, 108, 44, 18], 4: [130, 72, 44, 46], 5: [116, 46, 36, 26], 6: [70, 42, 56, 34], 7: [12, 6, 52, 26], 8: [72, 8, 46, 22], 9: [120, 22, 30, 28], 10: [54, 82, 70, 24], 11: [0, 88, 30, 28] };
const m7 = (k, f = 0, back = 0) => (P) => (f ? P.marks[k] + Math.round((P.marks[k + 1] - P.marks[k]) * f) : P.marks[k]) - back;
const EX_CARDS = {
  1: { goal: 'Có lệnh xuất phát thì bật xi nhan trái và cho xe qua vạch xuất phát trong 20 giây.', steps: [
    { t: 'Chỉnh ghế, chỉnh gương, thắt dây an toàn', at: [22, 118] },
    { t: 'Đạp hết côn và phanh, nổ máy (cần số ở N, phanh tay đang kéo)', a: 'Đạp phanh, nổ máy (cần số ở P, phanh tay đang kéo)', at: [22, 118] },
    { t: 'Đạp côn, vào số 1, giữ côn và phanh, chờ lệnh', a: 'Giữ phanh, chuyển cần số sang D, chờ lệnh', at: [22, 118] },
    { t: 'Nghe «Bắt đầu thi»: bật xi nhan trái, nhả phanh tay', at: [22, 118], say: 'start' },
    { t: 'Nhả côn từ từ tới khi xe rung nhẹ (nửa côn), xe bò qua vạch xuất phát, chưa cần ga', a: 'Nhả phanh từ từ, xe tự bò qua vạch xuất phát', at: [29.8, 118], mark: [27, 118] },
    { t: 'Qua vạch xuất phát khoảng 5 m nghe «tính tong» thứ nhất: tắt xi nhan', at: [31.5, 118], sound: 'chime' },
  ], look: ['Không cần căn vạch: chỉ cần xe đi thẳng giữa làn.', 'Chân côn giữ ở điểm xe rung nhẹ; nhả nhanh là chết máy.'], traps: [
    ['Hồi hộp ngồi chờ, quá 20 giây chưa qua vạch', 'Chỉnh ghế, gương, vào số trước khi máy đọc «Bắt đầu thi». Sau câu đó chỉ còn bật xi nhan, nhả phanh tay và nhả côn.'],
    ['Quên tắt xi nhan sau tiếng «tính tong»', 'Đặt sẵn tay trái lên cần xi nhan, nghe «tính tong» là gạt về.'],
  ] },
  2: { goal: 'Dừng trước vạch người đi bộ, mũi xe cách vạch dừng không quá 50 cm, rồi đi tiếp.', steps: [
    { t: 'Vài mét sau, bánh trước qua vạch vàng nghe «tính tong» thứ hai: đã vào bài 2, chuẩn bị dừng', at: [33.4, 118], sound: 'chime', mark: [34.5, 118] },
    { t: 'Đạp côn, phanh từ từ; dừng hẳn khi bánh sau vừa qua vạch vàng', a: 'Phanh từ từ; dừng hẳn khi bánh sau vừa qua vạch vàng', at: [35.5, 118], mark: [34.5, 118] },
    { t: 'Nghe «tút»: nhả phanh, nhả côn từ từ, đi tiếp', a: 'Nghe «tút»: nhả phanh, đi tiếp', at: [44, 118], sound: 'tut' },
  ], look: ['Trên sân mẫu: bánh sau vừa qua vạch vàng thì mũi xe sát vạch dừng (vạch vàng cách vạch dừng 3,5 m).', 'Ở sân thật, mỗi trường dạy một mốc riêng cho xe của mình, ví dụ chốt cửa xe ngang cột biển báo. Hỏi thầy mốc của đúng xe bạn thi.'], traps: [
    ['Nghe «tính tong» là dừng ngay', '«Tính tong» chỉ báo đã vào bài. Dừng ngay lúc đó thì mũi xe còn xa vạch, bị trừ 5 điểm.'],
    ['Đạp phanh mà quên côn, xe chết máy', 'Xe đang bò số 1: đạp côn và phanh cùng lúc để dừng hẳn. Đi nhanh hơn thì phanh trước, gần dừng mới đạp côn (tham khảo).'],
  ] },
  3: { goal: 'Dừng trên dốc đúng vạch, giữ xe không tụt, khởi hành trong 30 giây kể từ lúc dừng.', steps: [
    { t: 'Lên dốc bằng số 1, chậm đều', at: [51, 118] },
    { t: 'Bánh sau vừa qua vạch vàng: đạp côn, phanh dừng hẳn, giữ chân phanh', a: 'Bánh sau vừa qua vạch vàng: phanh dừng hẳn, giữ chân phanh', at: [55.5, 118], mark: [54.5, 118] },
    { t: 'Nghe «tút»: máy đã nhận xe dừng. Từ lúc dừng bạn có 30 giây để qua vạch, tụt quá 50 cm là bị đình chỉ', at: [55.5, 118], sound: 'tut' },
    { t: 'Cách dùng phanh tay (tham khảo, nhiều trường dạy): kéo phanh tay, nhả phanh chân, nhả côn tới khi xe rung nhẹ, thêm ga', a: 'Cách dùng phanh tay (tham khảo): kéo phanh tay, chuyển chân sang ga đạp nhẹ', at: [55.5, 118] },
    { t: 'Nhả phanh tay; xe nhích lên thì nhả côn thêm. Không dùng phanh tay: giữ phanh chân, nhả côn tới khi xe rung, chuyển nhanh chân phanh sang ga', a: 'Nhả phanh tay, xe nhích lên dốc. Không dùng phanh tay: nhả phanh chân, đạp ga ngay', at: [62, 118] },
    { t: 'Qua đỉnh dốc, xuống dốc chậm, chân sẵn trên phanh', at: [80, 118] },
  ], look: ['Mốc dừng giống bài 2: bánh sau vừa qua vạch vàng.', 'Nửa côn: tiếng máy trầm xuống, thân xe rung nhẹ. Vòng tua bao nhiêu thì mỗi trường dạy một số (tham khảo).'], traps: [
    ['Nhả phanh tay khi chưa có nửa côn, xe tụt dốc', 'Tụt quá 50 cm là bị đình chỉ. Chưa thấy xe rung thì chưa nhả phanh tay.'],
    ['Nhả côn quá nhanh, chết máy', 'Bị trừ 5 điểm, chưa trượt, nhưng 30 giây vẫn đang tính: đạp côn, phanh, kéo phanh tay, nổ máy lại rồi làm lại từ bước nửa côn.'],
    ['Lúng túng quá 30 giây', 'Tập ở sân tập tới khi khởi hành ngang dốc thành phản xạ: phanh tay giữ xe, bạn có đủ thời gian.'],
  ] },
  4: { goal: 'Cho bánh xe bên phải lăn trên vệt bánh xe, rồi qua hai góc vuông không đè vạch.', steps: [
    { t: 'Bật xi nhan trái, cua góc vuông trái vào đường bài', at: [160, 113] },
    { t: 'Tắt xi nhan. Bánh trước qua vạch cảm biến (không sơn): đã vào bài; đi số 1, thật chậm', at: [160, 108] },
    { t: 'Căn mép phải nắp capo thẳng với vệt: bánh phải lăn lên vệt', at: [160, 104.2], mark: [160.75, 103.8] },
    { t: 'Gương trái ngang góc vuông thứ nhất: đánh hết lái trái', at: [158, 91.2], mark: [158.05, 89.25] },
    { t: 'Xe thẳng làn: trả lái. Gương phải ngang góc vuông thứ hai: đánh hết lái phải', at: [151.2, 86], mark: [153.15, 89.25] },
    { t: 'Trả lái thẳng, ra khỏi bài (trong 2 phút)', at: [151.2, 76] },
  ], look: ['Vệt bánh xe (tham khảo): nhìn mép phải nắp capo, cho nó «ăn» vào giữa vệt.', 'Đi chậm, có thể dừng lại chỉnh lái, miễn xong trong 2 phút (từ 01/03/2027 dừng sai chỗ có thể bị trừ 5 điểm).', 'Góc vuông: đợi gương ngang góc rồi mới đánh lái; đánh sớm thì bánh sau cắt góc, đè vạch.'], traps: [
    ['Không lên vệt bánh xe', 'Bị loại. Vào bài thật chậm, căn từ xa, đừng chỉnh lái gấp sát vệt.'],
    ['Đánh lái sớm ở góc vuông', 'Bánh sau đi trong bánh trước: phải chờ gương ngang góc.'],
  ] },
  5: { goal: 'Dừng đúng vạch khi đèn đỏ, đi khi đèn xanh và qua hết ngã tư trong 20 giây.', steps: [
    { t: 'Bánh trước qua vạch vàng: vào bài. Nhìn đèn sớm; đèn xanh thì đi luôn', at: [146, 62], mark: [143.5, 62], sound: 'chime' },
    { t: 'Đèn đỏ: đạp côn, phanh dừng, mũi xe cách vạch dừng dưới {tol} cm', a: 'Đèn đỏ: phanh dừng, mũi xe cách vạch dừng dưới {tol} cm', at: [142.5, 62], mark: [143.5, 62] },
    { t: 'Nghe «tút», chờ đèn xanh', at: [142.5, 62], sound: 'tut' },
    { t: 'Đèn xanh: nhả côn đi thẳng, qua vạch cuối ngã tư trong 20 giây', a: 'Đèn xanh: nhả phanh đi thẳng, qua vạch cuối ngã tư trong 20 giây', at: [126, 62], light: 'green' },
  ], look: ['Mốc dừng như bài 2: bánh sau vừa qua vạch vàng.', 'Đèn xanh khi bạn tới vạch: đi luôn, không cần dừng. Đi chậm, nhìn đèn; đèn chuyển đỏ khi mũi xe chưa qua vạch dừng thì dừng. Từ 01/03/2027: đèn vàng mà chưa tới vạch dừng cũng phải dừng.'], traps: [
    ['Đèn đỏ mà vẫn đi', 'Trừ 10 điểm. Đèn đỏ thì dừng, không vội.'],
    ['Đèn xanh rồi mà còn ngập ngừng', 'Quá 20 giây trừ 5 điểm, quá 30 giây bị đình chỉ. Xanh là đi.'],
  ] },
  6: { goal: 'Qua đường cong chữ S không để bánh xe đè vạch.', steps: [
    { t: 'Bánh trước qua vạch vàng: vào bài; đi số 1, chậm đều, không đạp ga', at: [114, 62], sound: 'chime' },
    { t: 'Cung thứ nhất: đánh lái theo cung, bám phía ngoài cua', at: [104, 55.3] },
    { t: 'Tới chỗ đổi chiều: trả lái từ từ sang phía bên kia', at: [93, 66] },
    { t: 'Ra khỏi cung: trả lái thẳng (trong 2 phút)', at: [72, 62] },
  ], look: ['Đi tới qua cua thì bám phía ngoài cua (lưng cua), vì bánh sau đi phía trong bánh trước: cua trái giữ xe sát vạch bên phải, cua phải sát vạch bên trái (tham khảo; mốc trên nắp capo hỏi thầy theo xe thi).', 'Đi thật chậm thì đánh lái kịp.'], traps: [
    ['Đi nhanh, đánh lái không kịp', 'Đè vạch trừ 5 điểm, còn đè thêm 5 giây lại trừ 5 điểm.'],
  ] },
  7: { goal: 'Lùi xe vào chuồng dọc, cả xe nằm trong chuồng, nghe «tút» rồi tiến ra.', steps: [
    { t: 'Bật xi nhan phải, rẽ vào khu ghép dọc', at: [18, 19] },
    { t: 'Tắt xi nhan. Bánh trước qua vạch vàng: vào bài. Chạy sát chuồng, cách khoảng 1 m', at: [36, 19], sound: 'chime' },
    { t: 'Vai ngang vạch vàng cuối chuồng thi: đánh hết lái trái, tiến cho đầu xe chếch ra', at: m7(1), mark: [DOC_BAYS[1][2], DOC_BAYS[1][1]] },
    { t: 'Đạp côn, phanh dừng, vào số lùi', a: 'Phanh dừng, chuyển cần số sang R', at: m7(1) },
    { t: 'Đánh hết lái phải, lùi thật chậm; nhìn gương phải canh đuôi xe vào giữa chuồng', at: m7(1, 0.55), mark: [DOC_BAYS[1][0], DOC_BAYS[1][1]] },
    { t: 'Xe thẳng chuồng: trả lái, lùi tới khi nghe «tút» (bánh sau qua vạch vàng trong chuồng)', at: m7(2, 0, 1), mark: [DOC_CX[1], DOC_BAYS[1][3] - 1.8], sound: 'tut' },
    { t: 'Vào số 1, tiến ra, qua vạch kết thúc bài', a: 'Chuyển cần số sang D, tiến ra, qua vạch kết thúc bài', at: m7(3, 0, 1) },
  ], look: ['Mốc đánh lái: vai bạn ngang vạch cuối chuồng thi.', 'Lùi: hai gương thấy hai vạch chuồng cách đều thân xe là xe đã thẳng.'], traps: [
    ['Lùi tiếp khi đã nghe «tút»', 'Đuôi xe cán ống hơi cuối chuồng: đè vạch, trừ 5 điểm.'],
    ['Tiến ra khi chưa nghe «tút»', 'Trừ 5 điểm, hoặc bị đình chỉ nếu chưa lần nào cả xe nằm trong khu ghép.'],
  ] },
  8: { goal: 'Lùi xe vào chuồng ngang bên phải, xe song song lề, nghe «tút» rồi tiến ra.', steps: [
    { t: 'Bánh trước qua vạch vàng: vào bài. Chạy sát hốc, cách khoảng 1 m', at: [97, 19], sound: 'chime' },
    { t: 'Đuôi xe qua chuồng thi khoảng 1 m: dừng', at: m7(4), mark: [NGANG_BAYS[1][2], NGANG_BAYS[1][1]] },
    { t: 'Vào số lùi, đánh hết lái phải, lùi chậm; xe chếch khoảng 45° thì trả lái thẳng', a: 'Chuyển cần số sang R, đánh hết lái phải, lùi chậm; xe chếch khoảng 45° thì trả lái thẳng', at: m7(4, 0.5), mark: [NGANG_BAYS[1][0], NGANG_BAYS[1][1]] },
    { t: 'Bánh sau gần vạch vàng trong chuồng: đánh hết lái trái cho xe song song, nghe «tút» thì dừng', at: m7(5, 0, 1), mark: [NGANG_BAYS[1][0] + 1.9, NGANG_BAYS[1][3]], sound: 'tut' },
    { t: 'Vào số 1, tiến ra, đánh lái trái về làn', a: 'Chuyển cần số sang D, tiến ra, đánh lái trái về làn', at: m7(6, 0, 1) },
  ], look: ['Dừng khi gương phải ngang vạch đầu chuồng phía sau xe (đuôi xe qua chuồng khoảng 1 m).', 'Xe chếch 45°: nhìn gương trái thấy góc chuồng phía trước.'], traps: [
    ['Đánh lái trái quá sớm', 'Đầu xe quét vào ống hơi đầu chuồng: trừ 5 điểm.'],
    ['Quá 2 phút', 'Trừ 5 điểm mỗi 2 phút. Sai một nhịp thì tiến lên một chút, làm lại bình tĩnh.'],
  ] },
  9: { goal: 'Dừng trước đường sắt đúng vạch, rồi đi qua.', steps: [
    { t: 'Bật xi nhan phải, rẽ ra đường dọc; tắt xi nhan', at: [135, 27] },
    { t: 'Bánh trước qua vạch vàng: vào bài. Bánh sau vừa qua vạch vàng: đạp côn, phanh dừng', a: 'Bánh trước qua vạch vàng: vào bài. Bánh sau vừa qua vạch vàng: phanh dừng', at: [135, 33.5], mark: [135, 32.5] },
    { t: 'Nghe «tút», nhìn hai phía rồi đi qua đường sắt', at: [135, 46], sound: 'tut' },
  ], look: ['Mốc dừng như bài 2.'], traps: [['Không dừng vì không thấy tàu', 'Bài này luôn phải dừng: không dừng trừ 5 điểm.']] },
  10: { goal: 'Trong 25 m đầu: lên số 2 và trên 24 km/h; 25 m sau: về số 1 và dưới 24 km/h.', steps: [
    { t: 'Tới biển «Bắt đầu tăng số» nghe «tính tong»: đạp côn, lên số 2, tăng tốc quá 24 km/h', a: 'Tới biển «Bắt đầu tăng số»: tăng tốc quá 24 km/h', at: [111.2, 95], sound: 'chime' },
    { t: 'Tới biển «Bắt đầu giảm số»: nhả ga, phanh cho xe dưới 24 km/h, rồi đạp côn về số 1', a: 'Tới biển «Bắt đầu giảm số»: nhả ga, phanh cho xe dưới 24 km/h', at: [86, 95] },
    { t: 'Giữ số 1 tới biển «Kết thúc giảm số»', a: 'Giữ dưới 24 km/h tới biển «Kết thúc giảm số»', at: [61, 95] },
  ], look: ['Lên số 2 xong mới đạp ga mạnh; nhìn đồng hồ tốc độ vượt vạch 24.'], traps: [
    ['Tăng ga mà quên lên số', 'Không thay đổi số đúng quy định: trừ 5 điểm; vòng tua quá 4000 lại trừ thêm 5.'],
    ['Về số 1 khi xe còn nhanh', 'Xe giật, dễ chết máy. Nhả ga, phanh nhẹ cho xe chậm rồi mới về số 1.'],
  ] },
  11: { goal: 'Bật xi nhan phải, qua vạch kết thúc.', steps: [
    { t: 'Bật xi nhan phải trước vạch kết thúc', at: [12, 99] },
    { t: 'Qua vạch kết thúc, dừng, kéo phanh tay', at: (P) => P.path.length - 1 },
    { t: 'Nghe máy đọc kết quả', at: (P) => P.path.length - 1, say: 'pass' },
  ], look: ['Đừng thả lỏng khi gần xong: quên xi nhan vẫn bị trừ 5 điểm.'], traps: [['Quên xi nhan phải', 'Trừ 5 điểm; nếu đang 80 điểm là trượt ngay ở bài cuối.']] },
};
const REHEARSAL = [
  { no: 1, at: [22, 118], hear: 'start', scene: 'Bạn đã thắt dây, nổ máy, vào số. Loa đọc «Bắt đầu thi.»', opts: [
    ['Chỉnh lại ghế và gương cho chắc rồi mới đi', ['Quá 20 giây chưa qua vạch xuất phát', '−5']],
    ['Bật xi nhan trái, nhả phanh tay, nhả côn từ từ tới nửa côn cho xe bò qua vạch', null, 'Bật xi nhan trái, nhả phanh tay, nhả phanh chân từ từ cho xe bò qua vạch'],
    ['Nhả phanh tay đi luôn, quên xi nhan', ['Không bật xi nhan trái', '−5']],
  ], why: 'Sau «Bắt đầu thi» bạn có 20 giây để qua vạch: quá 20 giây trừ 5 điểm, quá 30 giây bị đình chỉ. Ghế, gương chỉnh trước khi máy đọc.' },
  { no: 1, at: [31.5, 118], hear: 'chime', scene: 'Xe vừa qua vạch xuất phát khoảng 5 m, nghe «tính tong» thứ nhất.', opts: [
    ['Giữ xi nhan trái tới bài sau', ['Không tắt xi nhan trong 5 m sau vạch', '−5']],
    ['Tắt xi nhan trái', null],
  ], why: '«Tính tong» lúc này nhắc tắt xi nhan. Gạt về ngay.' },
  { no: 2, at: [33.4, 118], hear: 'chime', scene: 'Bài 2. Vài mét sau, bánh trước qua vạch vàng, nghe «tính tong» thứ hai.', opts: [
    ['Phanh dừng ngay', ['Dừng chưa tới vạch (cách quá 50 cm)', '−5']],
    ['Không thấy người đi bộ nên đi qua luôn', ['Không dừng xe', '−5']],
    ['Đi tiếp chậm, đạp côn và phanh để dừng khi bánh sau vừa qua vạch vàng', null, 'Đi tiếp chậm, phanh để dừng khi bánh sau vừa qua vạch vàng'],
  ], why: '«Tính tong» chỉ báo đã vào bài. Mốc dừng là bánh sau qua vạch vàng, khi đó mũi xe sát vạch dừng.' },
  { no: 3, at: [55.5, 118], hear: 'tut', scene: 'Bài 3. Xe đã dừng đúng vạch trên dốc, nghe «tút».', opts: [
    ['Giữ xe bằng phanh tay (hoặc phanh chân), nhả côn tới khi xe rung nhẹ, thêm ga rồi mới nhả phanh', null, 'Giữ xe bằng phanh, đặt chân lên ga rồi mới nhả phanh'],
    ['Nhả hết phanh trước, rồi mới tìm nửa côn', ['Tụt dốc quá 50 cm', 'Đình chỉ'], 'Nhả hết phanh khi chân chưa đặt lên ga'],
    ['Ngồi chờ máy báo được đi', ['Quá 30 giây chưa khởi hành qua vạch', 'Đình chỉ']],
  ], why: 'Xe phải được giữ bằng phanh trong lúc bạn tìm nửa côn; nhả hết phanh trước thì dễ tụt dốc, quá 50 cm là đình chỉ. Kéo phanh tay hay chỉ dùng phanh chân đều được, tùy trường dạy.', whyA: 'Giữ xe bằng phanh cho tới khi chân đã đặt lên ga, rồi mới nhả.' },
  { no: 3, manual: true, at: [56, 118], hear: null, scene: 'Bạn nhả côn hơi nhanh, xe giật rồi chết máy giữa dốc. Máy trừ 5 điểm.', opts: [
    ['Hoảng, nhả phanh tay để xe trôi xuống làm lại', ['Tụt dốc quá 50 cm', 'Đình chỉ']],
    ['Đạp côn, đạp phanh, kéo phanh tay, về số 0 nổ lại; vào số 1 làm lại nửa côn', null, 'Đạp phanh, kéo phanh tay, cần số về P nổ lại; chuyển D rồi làm lại'],
    ['Nổ máy lại ngay khi còn đang ở số 1, chưa đạp côn', ['Quá 30 giây chưa khởi hành qua vạch', 'Đình chỉ']],
  ], why: 'Chết máy chỉ trừ 5 điểm. Nhiều xe thi không đề được khi chưa đạp côn, hoặc xe giật mạnh; mất thời gian mà 30 giây vẫn đang chạy. Bình tĩnh giữ xe bằng phanh, đạp côn, nổ lại rồi làm lại.' },
  { no: 4, at: [160, 106], hear: null, scene: 'Bài 4. Xe vừa vào bài, vệt bánh xe ở phía trước bên phải.', opts: [
    ['Đi giữa làn như bình thường', ['Bánh trước hoặc sau bên phụ không qua vệt bánh xe', 'Đình chỉ']],
    ['Đi thật chậm, căn mép phải nắp capo thẳng vệt cho bánh phải lăn lên vệt', null],
    ['Tăng ga cho qua nhanh', ['Bánh trước hoặc sau bên phụ không qua vệt bánh xe', 'Đình chỉ']],
  ], why: 'Bánh trước và sau bên phải phải lăn trên vệt. Căn từ xa, đi chậm.' },
  { no: 4, at: [158.6, 93], hear: null, scene: 'Đầu xe vừa tới ngang góc vuông thứ nhất.', opts: [
    ['Đánh hết lái trái ngay', ['Đè vạch', '−5']],
    ['Đi thêm tới khi gương trái ngang góc vuông, rồi đánh hết lái trái', null],
  ], why: 'Bánh sau đi phía trong bánh trước. Đánh lái sớm thì bánh sau cắt góc, đè vạch.' },
  { no: 5, at: [146, 62], hear: 'chime', scene: 'Bài 5. Bánh trước qua vạch vàng, đèn đang đỏ.', opts: [
    ['Dừng khi bánh sau qua vạch vàng, mũi xe cách vạch dừng dưới {tol} cm, chờ xanh', null],
    ['Đã vào bài rồi nên đi qua luôn', ['Vượt đèn đỏ', '−10']],
    ['Phanh muộn, mũi xe qua vạch dừng một chút', ['Dừng quá vạch', '−5']],
  ], why: 'Đèn đỏ: dừng trước vạch. Vượt đèn đỏ trừ 10 điểm.' },
  { no: 5, at: [142.5, 62], light: 'green', hear: null, scene: 'Đèn vừa chuyển xanh.', opts: [
    ['Chờ thêm cho chắc, tới gần hết đèn xanh mới đi', ['Quá 20 giây từ đèn xanh chưa qua vạch cuối', '−5']],
    ['Nhả côn đi thẳng, qua vạch cuối ngã tư', null, 'Nhả phanh đi thẳng, qua vạch cuối ngã tư'],
  ], why: 'Từ lúc đèn xanh bạn có 20 giây để qua hết ngã tư. Đèn xanh ngay khi bạn tới thì cũng đi luôn, không cần dừng.' },
  { no: 6, at: [114, 62], hear: 'chime', scene: 'Bài 6. Xe vào đường quanh co.', opts: [
    ['Lên số 2 cho xe đi nhanh hơn', ['Đè vạch', '−5'], 'Tăng ga cho xe đi nhanh hơn'],
    ['Đi số 1 thật chậm, đánh lái theo cung, tới chỗ đổi chiều thì trả lái từ từ', null, 'Đi thật chậm, đánh lái theo cung, tới chỗ đổi chiều thì trả lái từ từ'],
  ], why: 'Lên số không bị trừ, nhưng xe nhanh thì đánh lái không kịp, dễ đè vạch (trừ 5 điểm, còn đè 5 giây lại trừ thêm). Đi chậm, bám phía ngoài cua.' },
  { no: 0, at: [53, 62], hear: 'siren', scene: 'Đang đi, loa báo tín hiệu nguy hiểm và đèn đỏ trên xe bật sáng: tình huống nguy hiểm.', opts: [
    ['Đi chậm lại, quan sát', ['Tình huống nguy hiểm: không phanh dừng trong 3 giây', '−10']],
    ['Phanh dừng ngay, bật đèn khẩn cấp; hết còi nghe «tút» thì tắt đèn khẩn cấp rồi đi', null],
    ['Phanh dừng, bật đèn khẩn cấp; hết còi đi tiếp luôn', ['Tình huống nguy hiểm: không tắt đèn khẩn cấp trước khi đi tiếp', '−10']],
  ], why: 'Phanh trong 3 giây, bật đèn khẩn cấp trong 5 giây, chờ «tút», tắt rồi mới đi. Thiếu mỗi việc trừ 10 điểm.' },
  { no: 7, at: m7(1), hear: null, scene: 'Bài 7. Vai bạn đã ngang vạch cuối chuồng thi, đầu xe chếch ra.', opts: [
    ['Vào số lùi, đánh hết lái phải, lùi chậm canh gương', null, 'Chuyển cần số sang R, đánh hết lái phải, lùi chậm canh gương'],
    ['Lùi thẳng rồi mới đánh lái', ['Đè vạch', '−5']],
  ], why: 'Đánh hết lái về phía chuồng ngay từ đầu, xe thẳng chuồng mới trả lái.' },
  { no: 7, at: m7(2, 0, 1), hear: 'tut', scene: 'Xe đang lùi trong chuồng, nghe «tút».', opts: [
    ['Lùi thêm cho chắc', ['Đè vạch', '−5']],
    ['Dừng, vào số 1 rồi tiến ra', null, 'Dừng, chuyển D rồi tiến ra'],
  ], why: '«Tút» là máy đã nhận xe vào chuồng. Lùi thêm là cán ống hơi cuối chuồng.' },
  { no: 8, at: m7(4), hear: null, scene: 'Bài 8. Đuôi xe đã qua chuồng thi khoảng 1 m, xe dừng.', opts: [
    ['Vào số lùi, đánh hết lái phải, lùi; xe chếch 45° thì trả lái', null, 'Chuyển R, đánh hết lái phải, lùi; xe chếch 45° thì trả lái'],
    ['Đánh hết lái trái rồi lùi', ['Đè vạch', '−5']],
  ], why: 'Lái trái thì đuôi xe văng ra ngoài, không vào được chuồng. Ghép ngang: lái phải đưa đuôi vào hốc, rồi lái trái cho xe song song.' },
  { no: 9, at: [135, 33.5], hear: 'tut', scene: 'Bài 9. Xe dừng đúng vạch trước đường sắt, nghe «tút».', opts: [
    ['Nhìn hai phía rồi đi qua', null],
    ['Nhích thêm cho sát đường ray rồi mới nhìn', ['Dừng quá vạch', '−5']],
  ], why: 'Nghe «tút» là dừng đã được chấp nhận, đi tiếp.' },
  { no: 10, manual: true, at: [111.2, 95], hear: 'chime', scene: 'Bài 10. Tới biển «Bắt đầu tăng số», nghe «tính tong».', opts: [
    ['Giữ số 1, đạp ga cho nhanh', ['Không lên số 2 hoặc về số 1 đúng đoạn', '−5']],
    ['Đạp côn, lên số 2, tăng tốc quá 24 km/h', null, 'Số tự động: bài này không chấm, cứ đi bình thường'],
  ], why: 'Phải đủ cả hai: lên số 2 và vượt 24 km/h trong đoạn tăng số.' },
  { no: 11, at: [12, 99], hear: null, scene: 'Bài 11. Vạch kết thúc ở phía trước.', opts: [
    ['Bật xi nhan phải rồi qua vạch kết thúc', null],
    ['Qua vạch luôn cho nhanh', ['Không bật xi nhan phải khi qua vạch kết thúc', '−5']],
  ], why: 'Bài cuối vẫn chấm xi nhan. Đang 80 điểm mà mất 5 là trượt.' },
];
let AUTO_P = null;
const autoPath = () => (AUTO_P ??= buildAutoPath());
const stepIdx = (at) => { const P = autoPath(); return typeof at === 'function' ? at(P) : P.at(at); };
function poseAt(i) {
  const P = autoPath().path; const k = Math.max(0, Math.min(P.length - 1, Math.round(i))); const p = P[k];
  return [p.x, p.y, (p.h * 180) / Math.PI];
}
const fillTol = (m, t) => t.replace('{tol}', SIM_RULES[simRuleId(m)]?.crossTol / 10 || 50);
const stepText = (m, s) => fillTol(m, simGearbox(m) === 'automatic' && s.a ? s.a : s.t);
/** The lesson of exercise `no` on a drawn course, for the rule set and gearbox in use; null on the default course. */
function drawnCard(m, no) { const c = courseOf(m); return c?.cards ? (c.cards[simRuleId(m)] ?? Object.values(c.cards)[0])[simGearbox(m)][no] : null; }
function exSteps(m, no) { if (isMoto(m)) return motoSteps(m, no); if (drawnCard(m, no)) return drawnCard(m, no).steps; return EX_CARDS[no].steps.filter((s, i, all) => simGearbox(m) !== 'automatic' || no !== 10 || i === 0 || s.a !== all[0].a); }
function markRing([x, y]) { return `<g class="mark-ring" aria-hidden="true"><circle cx="${x}" cy="${y}" r="1.6" fill="none" stroke="#f0c419" stroke-width=".35"/><circle cx="${x}" cy="${y}" r=".35" fill="#f0c419"/></g>`; }
function stepFigure(m, no, i) {
  const s = exSteps(m, no)[i];
  if (s.pose) return drawnFigure(courseOf(m), s.view ?? courseOf(m).views[no], { car: s.pose, mark: s.mark, light: s.light, label: `Bài ${no}, bước ${i + 1}: ${s.t}` });
  const car = poseAt(stepIdx(s.at));
  const svg = courseSvg({ view: EX_VIEW[no], car, light: s.light, label: `Bài ${no}, bước ${i + 1}: ${stepText(m, s)}` });
  return svg.replace('</svg>', `${s.mark ? markRing(s.mark) : ''}</svg>`).replace('preserveAspectRatio="xMidYMid slice"', 'preserveAspectRatio="xMidYMid meet"');
}
function seenCount() { return Object.keys(S.seen ?? {}).length; }
function simView(m) {
  if (!hasSim(m)) return `<div class="empty">Module này chưa có sa hình. <a href="#/m/${m.id}">${ICON.back}Về ${esc(m.short)}</a></div>`;
  const gb = simGearbox(m);
  const rule = selectedRule(m);
  const upcoming = upcomingRules(m, S.today).length && rule.effective <= S.today;
  const exercises = simExercises(m); const n = exercises.length;
  const last = S.rehLast; const seen = seenCount(); const nextNo = Math.min(n, seen + 1);
  const general = generalOf(m);
  const clips = voiceClips(m);
  return `<div class="page-head"><h1>Sa hình · ${esc(m.short)} ${BETA}</h1>
      <div class="sim-picks">${manualOnly(m) ? '' : `<fieldset class="gearbox seg"><legend>Xe bạn thi</legend>
        <label class="chip-radio"><input type="radio" name="gearbox" value="manual" ${gb === 'manual' ? 'checked' : ''}> Số sàn</label>
        <label class="chip-radio"><input type="radio" name="gearbox" value="automatic" ${gb === 'automatic' ? 'checked' : ''}> Số tự động</label>
      </fieldset>`}${coursePick(m)}</div></div>${carCourses(m).length < 2 ? '' : `<p class="muted small course-now">Sơ đồ, thẻ bài và diễn tập theo ${esc(courseOf(m).name)}.</p>`}
    <section class="panel map-panel" aria-labelledby="h-course"><h2 id="h-course">Sơ đồ sân</h2>
      ${courseMap(m, true)}
      <p class="muted course-note">${esc(courseOf(m).note)}</p>
      <p class="muted course-note">Bấm số trên sơ đồ để mở bài. <span class="legend-inline"><svg class="lg" viewBox="-1.8 -1.8 3.6 3.6" aria-hidden="true"><path d="M0 -1.6 l1.6 1.6 -1.6 1.6 -1.6 -1.6z" fill="var(--hazard)" stroke="#111" stroke-width=".3"/></svg> có thể có tình huống nguy hiểm</span></p>
    </section>
    ${ruleLine(m, true)}
    ${upcoming ? `<p class="notice" role="note">${ICON.clock}Từ <b>01/03/2027</b> sa hình đổi: thêm 3 lỗi chung, ngã tư dừng cách vạch tới 1000 mm, đèn vàng mà chưa tới vạch dừng thì phải dừng (Thông tư 108/2026/TT-BCA).</p>` : ''}
    <div class="grid-2 paths">
      <a class="panel path-card" href="#/m/${m.id}/sim/${nextNo}"><span class="path-ico" aria-hidden="true">${ICON.cap}</span><h2>1. Học từng bài</h2>
        <p class="muted">Thao tác ${gb === 'manual' ? 'côn, phanh, số' : 'phanh, cần số'} theo thứ tự, mốc căn, lỗi hay mắc.</p>
        ${meter(seen, n, `Đã học ${seen}/${n} bài`)}<p class="path-state">Đã học <b>${seen}/${n}</b> bài</p>
        <span class="path-go">${seen ? `Học tiếp bài ${nextNo}` : 'Bắt đầu từ bài 1'} ${ICON.chev}</span></a>
      <a class="panel path-card" href="#/m/${m.id}/sim/rehearse"><span class="path-ico" aria-hidden="true">${ICON.play}</span><h2>2. Diễn tập bài thi</h2>
        <p class="muted">Nghe khẩu lệnh như thi thật, chọn việc phải làm; chọn sai bị trừ điểm như máy chấm.</p>
        ${last ? `${meter(last.score, simRule(m).start, `Lần gần nhất ${last.score}/${simRule(m).start}`)}<p class="path-state">Lần gần nhất <b>${last.score}/${simRule(m).start}</b> · ${last.pass ? '<span class="ok-t">✓ Đạt</span>' : '<span class="bad-t">✕ Không đạt</span>'}</p>` : '<p class="path-state">Chưa diễn tập lần nào</p>'}
        <span class="path-go">Diễn tập ${n} bài ${ICON.chev}</span></a>
    </div>
    <section class="panel ex-panel" aria-labelledby="h-ex" id="bai"><h2 id="h-ex">${n} bài sát hạch</h2>
        <ol class="ex-links">${exercises.map((e) => `<li class="${S.simFocus === e.no ? 'focus' : ''}"><a href="#/m/${m.id}/sim/${e.no}" id="ex-${e.no}"><span class="ex-no ${S.seen?.[e.no] ? 'seen' : ''}" aria-hidden="true">${S.seen?.[e.no] ? '✓' : e.no}</span><span class="ex-name">${S.seen?.[e.no] ? `<span class="sr-only">Đã học, </span>` : ''}Bài ${e.no} · ${esc(e.name)}<span class="ex-sub">${gb === 'automatic' && simRule(m).automatic?.[e.no] ? 'Không chấm với số tự động' : limitOf(m, e.no) ? `${ICON.clock}${limitOf(m, e.no)}` : 'Không giới hạn giờ riêng'}</span></span>${ICON.chev}</a></li>`).join('')}</ol>
        <details class="general"><summary>Lỗi chung (mọi nơi trên sân) ${ICON.down}</summary><table class="fault-table"><tbody>${general.map(([t, p]) => `<tr><td>${esc(t)}</td><td class="num ${p.includes('Đình chỉ') ? 'stop' : ''}">${esc(p)}</td></tr>`).join('')}</tbody></table></details>
    </section>
    <details class="panel voice-card" style="margin-top:16px"><summary>${ICON.sound}<span><b>Nghe khẩu lệnh máy chấm</b><span class="muted">${clips.length} câu và tiếng máy sẽ phát, nghe trước để không bỡ ngỡ</span></span>${ICON.down}</summary>
      <ol class="voice-list">${clips.map(([id, label, text]) => `<li><button class="play" data-play="${id}" aria-label="Nghe: ${esc(label)}">${ICON.play}</button><span><b>${esc(label)}</b><br><span class="muted">${esc(text)}</span></span></li>`).join('')}</ol><p class="muted small" style="margin:10px 0 0">Giọng đọc tổng hợp (Piper, giọng vi_VN vais1000, dữ liệu VAIS-1000, CC BY 4.0), không phải giọng máy chấm thật.</p></details>
    ${adSlot()}`;
}
function exView(m, no) {
  const n = simExercises(m).length;
  const e = simExercises(m)[no - 1]; if (!e) return `<div class="empty">Không có bài này. <a href="#/m/${m.id}/sim">Về sa hình</a></div>`;
  const auto = simGearbox(m) === 'automatic';
  const card = drawnCard(m, no) ?? EX_CARDS[no]; const steps = exSteps(m, no);
  const at = Math.min(S.card?.no === no ? S.card.step : 0, steps.length - 1);
  const faults = faultsOf(m, no);
  const stops = faults.filter(([, p]) => p === 'Đình chỉ').length;
  const skip = auto && Boolean(simRule(m).automatic?.[no]);
  const prev = no > 1 ? `<a class="btn" href="#/m/${m.id}/sim/${no - 1}" aria-label="Bài trước: bài ${no - 1}">${ICON.left}Bài ${no - 1}</a>` : '';
  const next = no < n ? `<a class="btn" href="#/m/${m.id}/sim/${no + 1}" aria-label="Bài sau: bài ${no + 1}">Bài ${no + 1}${ICON.right}</a>` : '';
  return `<div class="ex-head"><h1><span class="ex-no big" aria-hidden="true">${no}</span>Bài ${no} · ${esc(e.name)}</h1><div class="row">${prev}${next}</div></div>
    <p class="lead">${esc(fillTol(m, card.goal))}</p>
    <ul class="facts-row">${limitOf(m, no) ? `<li>${ICON.clock}${limitOf(m, no)}</li>` : ''}<li>${auto ? 'Số tự động' : 'Số sàn'}</li>${carCourses(m).length > 1 ? `<li>${esc(courseOf(m).name)}</li>` : ''}${stops && !skip ? `<li class="bad-t">${stops} lỗi đình chỉ</li>` : ''}${skip ? '<li><span class="tag">Không chấm với xe số tự động</span></li>' : ''}</ul>
    <div class="ex-grid">
      <section class="panel" aria-labelledby="h-watch"><h2 id="h-watch">Xem từng bước</h2>
        <div class="step-fig" id="step-fig">${stepFigure(m, no, at)}</div>
        <p class="step-now" aria-live="polite"><b>Bước ${at + 1}/${steps.length}</b> · ${esc(stepText(m, steps[at]))}</p>
        <div class="row step-ctl"><button id="step-prev" ${at === 0 ? 'disabled' : ''}>${ICON.left}Bước trước</button><button id="step-play" class="${at === steps.length - 1 ? '' : 'primary'}" ${S.cardPlay ? `>${ICON.pause}Tạm dừng` : `>${ICON.play}Tự chạy`}</button><button id="step-next" ${at === steps.length - 1 ? 'disabled' : ''}>Bước sau${ICON.right}</button></div>
        <p class="muted fig-key"><span class="key-car" aria-hidden="true"></span> xe thi · <svg class="lg" viewBox="-2 -2 4 4" aria-hidden="true"><circle r="1.6" fill="none" stroke="#f0c419" stroke-width=".35"/><circle r=".35" fill="#f0c419"/></svg> chỗ cần căn</p>
      </section>
      <section class="panel" aria-labelledby="h-steps"><h2 id="h-steps">Các bước (${auto ? 'số tự động' : 'số sàn'})</h2>
        <ol class="step-list">${steps.map((s, i) => `<li class="${i === at ? 'now' : i < at ? 'done' : ''}"><button class="step-btn" data-step="${i}" ${i === at ? 'aria-current="step"' : ''}><span class="step-no">${i + 1}</span><span>${esc(stepText(m, s))}${s.sound ? ` <span class="tag">${s.sound === 'tut' ? 'tút' : 'tính tong'}</span>` : ''}</span></button></li>`).join('')}</ol>
      </section>
    </div>
    <div class="ex-grid" style="margin-top:16px">
      <section class="panel" aria-labelledby="h-look"><h2 id="h-look">Mốc căn tham khảo</h2><ul class="tick-list">${(skip ? ['Xe số tự động: thông tư không nói máy chấm bài này ra sao. Thường chỉ cần tăng quá 24 km/h rồi giảm dưới 24 km/h (chưa kiểm chứng); hỏi trung tâm bạn thi.'] : card.look).map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="muted small">${esc(courseOf(m).lookNote ?? `Mốc theo cách các trường hay dạy, trên ${lowerFirst(courseOf(m).name)}. Mỗi xe, mỗi sân lệch một chút: hỏi thầy mốc của đúng xe bạn thi.`)}</p></section>
      ${skip ? '' : `<section class="panel" aria-labelledby="h-traps"><h2 id="h-traps">Hay sai và cách tránh</h2><dl class="traps">${card.traps.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>`}
    </div>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-faults"><h2 id="h-faults">Lỗi bị trừ ở bài ${no}</h2>${skip ? `<p class="muted">${AUTO_SKIP}</p>` : ''}<table class="fault-table" ${skip ? 'hidden' : ''}><tbody>${faults.map(([t, p]) => `<tr><td>${esc(t)}</td><td class="num ${p.includes('Đình chỉ') ? 'stop' : ''}">${esc(p)}</td></tr>`).join('')}</tbody></table>
      <div class="row" style="margin-top:8px">${no >= 2 ? `<button class="btn-sm" data-play="next-${no}">${ICON.sound}Nghe máy đọc tên bài</button>` : `<button class="btn-sm" data-play="start">${ICON.sound}Nghe «Bắt đầu thi»</button>`}${steps.some((s) => s.sound === 'chime') ? `<button class="btn-sm" data-play="chime">${ICON.sound}Tính tong</button>` : ''}${steps.some((s) => s.sound === 'tut') ? `<button class="btn-sm" data-play="tut">${ICON.sound}Tút</button>` : ''}</div></section>
    <div class="row ex-foot"><a class="btn primary" href="#/m/${m.id}/sim/rehearse/${no}">${ICON.play}Diễn tập bài ${no}</a>${no < n ? `<a class="btn" href="#/m/${m.id}/sim/${no + 1}">Học bài ${no + 1}${ICON.right}</a>` : n > 1 ? `<a class="btn" href="#/m/${m.id}/sim/rehearse">${ICON.play}Diễn tập ${n} bài</a>` : ''}<a class="btn" href="#/m/${m.id}/sim">${ICON.back}Về sa hình</a></div>
    ${adSlot()}`;
}
const pts = (p) => (p === 'Đình chỉ' ? Infinity : Number(p.replace('−', '')) || 0);
function rehearsalOrder(m) { const drawn = courseOf(m)?.rehearsal; if (!drawn) return REHEARSAL; return drawn.map((d) => ({ ...d, opts: d.opts[simRuleId(m)] ?? Object.values(d.opts)[0], drawn: d })); }
function rehearsalList(m, no, auto) { return rehearsalOrder(m).filter((q) => (!no || q.no === no) && !(auto && q.manual)); }
function newRehearsal(no, seed = Math.floor(Math.random() * 3), start = 100) { S.reh = { no, seed, i: 0, score: start, picked: null, log: [], stopped: null, done: false }; }
/** Đạt: at least the rule set's pass mark and no suspending fault. */
const rehPass = (m, R) => R.score >= simRule(m).passMark && !R.stopped;
function rehearsalView(m, no) {
  const R = S.reh?.no === no ? S.reh : (newRehearsal(no, undefined, simRule(m).start), S.reh);
  const auto = simGearbox(m) === 'automatic'; const list = rehearsalList(m, no, auto);
  const title = no ? `Diễn tập bài ${no}` : `Diễn tập ${simExercises(m).length} bài`;
  if (R.done) {
    const pass = rehPass(m, R);
    return `<h1>${title}</h1><section class="panel result-card ${pass ? 'pass' : 'fail'}" aria-labelledby="h-rr"><h2 id="h-rr">${pass ? '✓ Đạt' : '✕ Không đạt'} · ${R.score}/${simRule(m).start}</h2>
      <p>${R.stopped ? `Ở bài thi thật, lần thi dừng ở lỗi đình chỉ <b>${esc(R.stopped)}</b>. Bạn vẫn diễn tập hết để biết cách làm đúng.` : pass ? 'Bạn đã chọn đúng việc phải làm ở mọi tình huống quan trọng.' : `Dưới ${simRule(m).passMark} điểm là trượt.`} ${R.log.length ? `Sai ${R.log.length}/${list.length} câu.` : 'Không sai câu nào.'}</p>
      ${R.log.length ? `<h3>Cần ôn lại</h3><ul class="miss-list">${R.log.map((l) => `<li><span class="num ${l.p === 'Đình chỉ' ? 'stop' : ''}">${esc(l.p)}</span><span>${esc(l.fault)}${l.no ? ` · <a href="#/m/${m.id}/sim/${l.no}">Xem lại bài ${l.no}</a>` : ` · <a href="#/m/${m.id}/sim#bai">Xem lỗi chung</a>`}</span></li>`).join('')}</ul>` : ''}
      <div class="row"><button id="reh-again" class="primary">${ICON.refresh}Diễn tập lại</button><a class="btn" href="#/m/${m.id}/sim">${ICON.back}Về sa hình</a></div></section>`;
  }
  const q = list[R.i]; const ex = q.no ? simExercises(m)[q.no - 1] : null;
  const drawn = q.drawn;
  const car = drawn ? drawn.pose : poseAt(stepIdx(q.at));
  const view = drawn ? drawn.view : q.no ? EX_VIEW[q.no] : [40, 50, 30, 24];
  const fig = drawn ? drawnFigure(courseOf(m), view, { car, light: q.light, label: q.no ? `Bài ${q.no}: ${ex.name}` : 'Tình huống nguy hiểm' }) : courseSvg({ view, car, light: q.light, label: q.no ? `Bài ${q.no}: ${ex.name}` : 'Tình huống nguy hiểm' }).replace('preserveAspectRatio="xMidYMid slice"', 'preserveAspectRatio="xMidYMid meet"');
  const picked = R.picked; const answered = picked !== null;
  const opt = (o, k) => fillTol(m, auto && o[2] ? o[2] : o[0]);
  const res = answered ? q.opts[picked] : null;
  return `<div class="reh-bar"><h1>${title}</h1><span class="muted">Câu ${R.i + 1}/${list.length}</span>${R.stopped ? '<span class="tag bad">✕ Đã bị đình chỉ</span>' : ''}<b class="reh-score ${R.score < simRule(m).passMark || R.stopped ? 'low' : ''}"><small>Điểm </small>${R.score}<small>/${simRule(m).start}</small></b></div>
    <div class="reh-grid">
      <div class="panel reh-fig"><p class="reh-where">${q.no ? `<span class="ex-no" aria-hidden="true">${q.no}</span><span><b>Bài ${q.no}</b> · ${esc(ex.name)}</span>` : '<b class="bad-t">⚠ Tình huống nguy hiểm</b>'}</p>${fig}${carCourses(m).length > 1 ? `<p class="muted small reh-course">${esc(courseOf(m).name)}</p>` : ''}</div>
      <section class="panel reh-q" aria-labelledby="reh-h">
        ${q.hear ? `<p class="heard">${ICON.sound}<span>${q.hear === 'chime' ? 'Tính tong' : q.hear === 'tut' ? 'Tút' : q.hear === 'siren' ? 'Còi hú' : esc(voiceOf(m)[q.hear])}</span><button class="btn-sm" data-play="${q.hear}" aria-label="Nghe lại">${ICON.play}Nghe lại</button></p>` : ''}
        <p class="reh-scene">${esc(fillTol(m, q.scene))}</p>
        <h2 id="reh-h">Bạn làm gì tiếp?</h2>
        <div class="reh-opts">${q.opts.map((o, k) => [o, k]).map((_, n, all) => all[(n + R.seed + R.i) % all.length]).map(([o, k], pos) => { const cls = !answered ? '' : !o[1] ? 'right' : k === picked ? 'wrong' : 'dim'; return `<button class="reh-opt ${cls}" data-pick="${k}" ${answered ? 'disabled' : ''}><span class="opt-k">${'ABC'[pos]}</span><span>${esc(opt(o, k))}</span>${answered && !o[1] ? '<span class="verdict">✓ Đúng</span>' : answered && k === picked ? '<span class="verdict">✕ Bạn chọn</span>' : ''}</button>`; }).join('')}</div>
        ${answered ? `<div class="reh-verdict ${res[1] ? 'bad' : 'good'}" role="status">${res[1] ? `<p><b>Máy chấm: ${esc(res[1][1])}</b> · ${esc(res[1][0])}</p>${res[1][1] === 'Đình chỉ' ? '<p>Ở bài thi thật, lỗi này dừng bài thi ngay: trượt. Ở đây bạn vẫn làm tiếp để học hết.</p>' : ''}` : '<p><b>✓ Đúng, không bị trừ điểm.</b></p>'}<p>${esc(fillTol(m, auto && q.whyA ? q.whyA : q.why))}</p>
          <div class="row"><button id="reh-next" class="primary">${R.i + 1 < list.length ? 'Câu tiếp' : 'Xem kết quả'}${ICON.right}</button>${q.no ? `<a class="btn" href="#/m/${m.id}/sim/${q.no}">${ICON.cap}Xem lại bài ${q.no}</a>` : ''}</div></div>` : ''}
      </section>
    </div>`;
}
function dayView(m) {
  if (!m.day) return `<div class="empty">Module này chưa có trang ngày thi. <a href="#/m/${m.id}">Về ${esc(m.short)}</a></div>`;
  const r = SIM_RULES[simRuleId(m)] ?? SIM_RULES['tt12-2025'];
  const all = FAULTS(r.crossTol);
  const stops = [...EXERCISES.flatMap((e) => all[e.no].filter(([, p]) => p === 'Đình chỉ').map(([t]) => [e.no, t])), ...[...SIM_RULES['tt12-2025'].general, ...(r.extra ?? [])].filter(([, p]) => p === 'Đình chỉ').map(([t]) => [0, t])];
  const groups = [...stops.reduce((g, [no, t]) => g.set(t, [...(g.get(t) ?? []), ...(no ? [no] : [])]), new Map())];
  const check = (list, key) => `<ul class="check-list">${list.map((t, i) => `<li><label><input type="checkbox" data-check="${key}-${i}" ${S.checks?.[`${key}-${i}`] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul>`;
  return `<h1>Chuẩn bị ngày thi</h1><p class="lead">Biết trước cả buổi thi sẽ diễn ra thế nào, để lúc lên xe bạn chỉ còn việc lái.</p>
    <div class="ex-grid">
      <section class="panel" aria-labelledby="h-order"><h2 id="h-order">Thứ tự trong ngày</h2><ol class="timeline">${m.day.order.map(([a, b], i) => `<li><b>${esc(a)}</b><span class="muted">${esc(b)}</span></li>`).join('')}</ol><p class="muted small">${esc(m.day.note)}</p></section>
      <section class="panel" aria-labelledby="h-bring"><h2 id="h-bring">Mang theo</h2>${check(m.day.bring, 'bring')}</section>
    </div>
    <div class="ex-grid" style="margin-top:16px">
      <section class="panel" aria-labelledby="h-car"><h2 id="h-car">Lên xe sa hình</h2>${check(m.day.car, 'car')}<div class="row"><button class="btn-sm" data-play="welcome">${ICON.sound}Nghe câu chào</button><button class="btn-sm" data-play="start">${ICON.sound}Nghe «Bắt đầu thi»</button></div></section>
      <section class="panel" aria-labelledby="h-calm"><h2 id="h-calm">Giữ bình tĩnh</h2><dl class="traps">${m.day.calm.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
    </div>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-stop"><h2 id="h-stop">Lỗi đình chỉ</h2><p class="muted">Mắc một lỗi đình chỉ là bài thi dừng ngay, dù còn bao nhiêu điểm. Biết trước để tránh, các lỗi khác chỉ bị trừ điểm.</p>
      <ul class="miss-list">${groups.map(([t, nos]) => `<li><span class="num stop">Đình chỉ</span><span>${esc(t)} · ${nos.length ? nos.map((no) => `<a href="#/m/${m.id}/sim/${no}">bài ${no}</a>`).join(', ') : 'mọi nơi trên sân'}</span></li>`).join('')}</ul></section>
    <div class="row ex-foot"><a class="btn primary" href="#/m/${m.id}/sim/rehearse">${ICON.play}Diễn tập sa hình</a><a class="btn" href="#/m/${m.id}">${ICON.back}Về ${esc(m.short)}</a></div>
    ${adSlot()}`;
}
/** What an exam part asks, read from the rule sets so it never repeats their numbers. */
function simRoute(m, sub, arg) {
  if (isMoto(m)) return /^\d+$/.test(sub ?? '') ? motoExView(m, Number(sub)) : sub === 'rehearse' ? motoRehView(m) : motoSimView(m);
  if (!hasSim(m)) return simView(m);
  if (/^\d+$/.test(sub ?? '')) { S.seen = { ...(S.seen ?? {}), [sub]: true }; return exView(m, Number(sub)); }
  if (sub === 'rehearse') return rehearsalView(m, arg ? Number(arg) : 0);
  return simView(m);
}
let carAnim = 0;
let carAt = null;
/** A fixed-pose step: the pose `u` of the way from `p` to `q` ([x, y, heading in degrees]), turning the short way. */
const poseMix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + ((((q[2] - p[2]) % 360) + 540) % 360 - 180) * u];
/** Drive to step `to` from where the car is drawn: `at0` its path index mid-drive (else the step left), `pose0` its pose read before the render (fixed-pose steps). */
function moveCar(m, no, from, to, vb0, at0, pose0) {
  cancelAnimationFrame(carAnim); carAt = null;
  const g = document.querySelector('#step-fig .car');
  if (!g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (isMoto(m)) {
    const s = motoSteps(m, no);
    drive(g, vb0, at0 ?? bikeIdx(m, s[from].at), bikeIdx(m, s[to].at), (f) => { const [x, y, h, t] = bikePoseAt(m, f); return t ? [[x, y, h], t] : [[x, y, h]]; });
    return;
  }
  const s = exSteps(m, no); const p = s[to].pose;
  if (p) { const n = Math.hypot(p[0] - pose0[0], p[1] - pose0[1]) / 0.2; drive(g, vb0, 0, n, (f) => [poseMix(pose0, p, n ? f / n : 1)]); return; }
  drive(g, vb0, at0 ?? stepIdx(s[from].at), stepIdx(s[to].at), (f) => [poseAt(f)]);
}
function goStep(m, no, to, focus) {
  const steps = exSteps(m, no); const from = S.card?.no === no ? S.card.step : 0;
  to = Math.max(0, Math.min(steps.length - 1, to)); if (to === steps.length - 1) S.cardPlay = false;
  const svg = document.querySelector('#step-fig svg'); const vb0 = svg.getAttribute('viewBox').split(' ').map(Number);
  const pose0 = (svg.querySelector('.car')?.getAttribute('transform').match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number); const at0 = carAt;
  S.card = { no, step: to }; custom(); render(); moveCar(m, no, from, to, vb0, at0, pose0);
  const s = steps[to]; if (s.sound) sound(s.sound); if (s.say) say(voiceOf(m)[s.say], true, m.id === 'b' ? s.say : null);
  if (focus) document.querySelector(focus)?.focus();
}
let playTimer = 0;
function autoStep() {
  clearTimeout(playTimer);
  if (!S.cardPlay) return;
  playTimer = setTimeout(() => { const m = mod(S.route.split('/')[2]); const no = Number(S.route.split('/')[4]); if (!S.cardPlay || !no) return; goStep(m, no, (S.card?.no === no ? S.card.step : 0) + 1); autoStep(); }, 2600);
}
function simClick(t) {
  const m = mod(S.route.split('/')[2]) ?? MODULES[0];
  const no = Number(S.route.split('/')[4]) || 0;
  if (isMoto(m) && motoRehClick(m, t)) return true;
  if (t.dataset.ex) { go(`#/m/${m.id}/sim/${t.dataset.ex}`); return true; }
  if (t.dataset.play) { playClip(m, t.dataset.play); return true; }
  if (t.id === 'step-next') { goStep(m, no, (S.card?.no === no ? S.card.step : 0) + 1, '#step-next:not([disabled]), #step-prev'); return true; }
  if (t.id === 'step-prev') { goStep(m, no, (S.card?.no === no ? S.card.step : 0) - 1, '#step-prev:not([disabled]), #step-next'); return true; }
  if (t.dataset.step) { goStep(m, no, Number(t.dataset.step), `[data-step="${t.dataset.step}"]`); if (matchMedia('(max-width: 900px)').matches) document.getElementById('step-fig')?.scrollIntoView({ block: 'nearest' }); return true; }
  if (t.id === 'step-play') { S.cardPlay = !S.cardPlay; cancelAnimationFrame(carAnim); carAt = null; if (S.cardPlay && (S.card?.no === no ? S.card.step : 0) >= exSteps(m, no).length - 1) S.card = { no, step: 0 }; custom(); render(); document.getElementById('step-play').focus(); autoStep(); return true; }
  if (t.dataset.pick && S.reh) {
    const R = S.reh; const q = rehearsalList(m, R.no, simGearbox(m) === 'automatic')[R.i]; const k = Number(t.dataset.pick); R.picked = k; const f = q.opts[k][1];
    if (f) { R.score = Math.max(0, R.score - (pts(f[1]) === Infinity ? 0 : pts(f[1]))); R.log.push({ no: q.no, fault: f[0], p: f[1] }); if (f[1] === 'Đình chỉ' && !R.stopped) R.stopped = f[0]; const clip = Object.entries(VOICE.faults).find(([key]) => f[0].startsWith(key)); if (clip) say(clip[1], true, FAULT_IDS[clip[1]]); }
    custom(); render(); document.getElementById('reh-next')?.focus(); announce(f ? `Sai. Máy chấm ${f[1]}: ${f[0]}` : 'Đúng'); return true;
  }
  if (t.id === 'reh-next' && S.reh) { const R = S.reh; R.i += 1; R.picked = null; if (R.i >= rehearsalList(m, R.no, simGearbox(m) === 'automatic').length) { R.done = true; const pass = rehPass(m, R); if (!R.no) S.rehLast = { score: R.score, pass }; say(voiceOf(m)[pass ? 'pass' : 'fail'], true, m.id === 'b' ? (pass ? 'pass' : 'fail') : null); } custom(); render(); const q = rehearsalList(m, R.no, simGearbox(m) === 'automatic')[R.i]; if (q?.hear) playClip(m, q.hear); document.querySelector(R.done ? '#h-rr' : '#reh-h')?.setAttribute('tabindex', '-1'); document.querySelector(R.done ? '#h-rr' : '#reh-h')?.focus(); return true; }
  if (t.id === 'reh-again') { newRehearsal(S.reh?.no ?? 0, undefined, simRule(m).start); custom(); render(); document.getElementById('reh-h')?.focus(); return true; }
  return false;
}

