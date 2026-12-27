const RAW = window.LMS_MODULES || [];
const ownQuestions = (m) => RAW.find((x) => x.id === m.bank).questions.filter((q) => !m.pool || m.pool.includes(q.id)).map((q) => (m.critical ? { ...q, critical: m.critical.includes(q.id) } : q));
const MODULES = RAW.map((m) => ({ ...m, visual: m.visual ?? RAW.find((x) => x.id === m.bank)?.visual ?? [], ...(m.bank ? { questions: ownQuestions(m) } : {}) }));
const HAPPY_GOAT = `<svg class="mascot-goat" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="confetti"><path d="M6 12 9 15M58 12 55 15M5 42 9 41M59 42 55 41M14 55 17 52M50 55 47 52"/></g><path d="M28 17C28 11 24.6 7 18 6M36 17C36 11 39.4 7 46 6"/><path d="M21.6 21C16 20 10.6 23 8.6 29 14 30.4 19 29 22.4 26M42.4 21C48 20 53.4 23 55.4 29 50 30.4 45 29 41.6 26" fill="var(--panel)"/><path d="M32 16C24 16 20.6 19 20.8 24 21.2 32 24.6 39 27.6 43H36.4C39.4 39 42.8 32 43.2 24 43.4 19 40 16 32 16Z" fill="var(--panel)"/><path d="M28 43.4 32 53 36 43.4Z" fill="currentColor"/><path d="M25 26Q27 23 29 26M35 26Q37 23 39 26"/><path d="M27 33Q32 40 37 33Z" fill="currentColor"/></svg>`;
const SAD_GOAT = `<svg class="mascot-goat" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M28 17C28 11 24.6 7 18 6M36 17C36 11 39.4 7 46 6"/><path d="M21.6 21C16 20 10.6 23 8.6 29 14 30.4 19 29 22.4 26M42.4 21C48 20 53.4 23 55.4 29 50 30.4 45 29 41.6 26" fill="var(--panel)"/><path d="M32 16C24 16 20.6 19 20.8 24 21.2 32 24.6 39 27.6 43H36.4C39.4 39 42.8 32 43.2 24 43.4 19 40 16 32 16Z" fill="var(--panel)"/><path d="M28 43.4 32 53 36 43.4Z" fill="currentColor"/><circle cx="27" cy="26" r="1.6" fill="currentColor" stroke="none"/><circle cx="37" cy="26" r="1.6" fill="currentColor" stroke="none"/><path d="M24.5 22.5 29 21M39.5 22.5 35 21"/><path d="M28.5 38Q32 34.5 35.5 38"/><path class="tear" d="M26.5 30Q24.8 32.6 26.5 34Q28.2 32.6 26.5 30Z" fill="currentColor" stroke-width="1"/></svg>`;
const CHEERS = [
  'Dê vỗ móng tán thưởng! Đường phố vừa an toàn hơn một chút.',
  'Đạt rồi! Giờ chỉ còn mỗi việc khó nhất: tìm chỗ đậu xe.',
  'Ngon lành! Biển báo nào thấy bạn cũng phải nể ba phần.',
  'Be-e-e-e! Đây là tiếng dê ăn mừng, không phải tiếng còi xe đâu.',
  'Xuất sắc! Câu điểm liệt thấy bạn là tự động né đường.',
  'Đạt! Giữ phong độ này tới ngày thi thật nhé, dê tin bạn.',
];
const COMFORTS = [
  'Không sao, dê cũng từng húc nhầm cột đèn. Thi lại nào!',
  'Rớt thi thử còn hơn rớt thi thật. Coi như được tập dượt miễn phí.',
  'Biển báo hôm nay hơi khó tính. Ôn thêm chút là thuần phục ngay.',
  'Dê ôm bạn một cái. Giờ quay lại ôn tập thôi.',
  'Đường còn dài, xăng còn đầy. Thi đề mới nào!',
];
const SIM_CHEERS = [
  'Bánh xe ngoan như dê con! Ra sân thật cứ thế mà lái.',
  'Đạt! Vô lăng nghe lời bạn hơn cả dê nghe lời chủ.',
  'Ghép xe gọn như dê về chuồng. Đạt rồi!',
  'Lên dốc không tụt một phân, dê cũng phải nể.',
  'Qua hết 11 bài. Giờ chỉ còn việc khó nhất: tìm chỗ đậu xe ngoài phố.',
];
const SIM_COMFORTS = [
  'Máy chấm khó tính thật, nhưng dê khó tính hơn. Lái lại nào!',
  'Chưa đạt, nhưng xe còn nguyên, dê còn nguyên. Lái lại nhé!',
  'Vạch kẻ hơi khó tính. Lần sau chậm lại, nhìn gương kỹ hơn.',
  'Trượt lần này để lần sau đậu chắc hơn. Dê tin bạn.',
  'Bó vỉa cứng đầu thật. Bớt ga một chút là qua.',
];
const CRITICAL_COMFORTS = [
  'Câu điểm liệt là ổ gà to nhất trên đường. Lần sau mình né nhé!',
  'Ui, dính ổ gà điểm liệt rồi. Ôn mục Câu điểm liệt là hết xóc.',
  'Câu điểm liệt khó tính lắm, sai một câu là dỗi cả bài. Ôn lại nó trước nha.',
];
const pickFor = (list, seed) => list[Math.abs(Number(seed) || 0) % list.length];

const IMG = (m, file) => `${window.LMS_DATA_BASE}${m.bank ?? m.id}/images/${file}`;
const SCENARIOS = [
  ['catalog', 'Danh mục'],
  ['catalog-pins', 'Danh mục: đã ghim hạng B và C1'],
  ['catalog-learning', 'Danh mục: đang học hạng B'],
  ['catalog-search', 'Danh mục: tìm "xe tải"'],
  ['catalog-none', 'Danh mục: tìm không thấy'],
  ['catalog-soon', 'Danh mục: chỉ B và A1 có dữ liệu (hạng Sắp có)'],
  ['catalog-no-news', 'Danh mục: trang không bật Tin tức (không có menu)'],
  ['install', 'Danh mục: Cài lên điện thoại, trình duyệt cho cài ngay'],
  ['install-ios', 'Danh mục: Cài lên điện thoại trên iPhone'],
  ['install-android', 'Danh mục: Cài lên điện thoại trên Android'],
  ['ads-consent', 'Hỏi ý: hộp hỏi ý (thống kê và quảng cáo)'],
  ['consent-manage', 'Hỏi ý: Quản lý cài đặt mở'],
  ['consent-analytics', 'Hỏi ý: chỉ thống kê (không quảng cáo)'],
  ['consent-ads', 'Hỏi ý: chỉ quảng cáo (không thống kê)'],
  ['consent-reopen', 'Hỏi ý: mở lại khi đã từ chối'],
  ['exam-no-consent', 'Hỏi ý: chưa chọn, trang thi không có thanh'],
  ['ads-module', 'Quảng cáo: trang module'],
  ['ads-study', 'Quảng cáo: ôn tập'],
  ['privacy', 'Quyền riêng tư'],
  ['news', 'Tin tức'],
  ['news-latest', 'Tin tức: hai ngày không có tin, 3 tin mới nhất'],
  ['news-loading', 'Tin tức: đang tải'],
  ['news-error', 'Tin tức: lỗi'],
  ['news-empty', 'Tin tức: không có tin'],
  ['hub', 'Hạng B: chọn lý thuyết hay sa hình'],
  ['hub-new', 'Hạng B: người mới, chưa học gì'],
  ['module', 'Lý thuyết, có lịch sử'],
  ['module-empty', 'Lý thuyết, chưa thi lần nào'],
  ['module-after-change', 'Lý thuyết, sau ngày đổi luật (02/03/2027)'],
  ['learn', 'Học từ đầu: các chặng'],
  ['learn-stage', 'Học từ đầu: đang học một chặng'],
  ['learn-right', 'Học từ đầu: trả lời đúng'],
  ['learn-wrong', 'Học từ đầu: trả lời sai'],
  ['learn-done', 'Học từ đầu: xong chặng'],
  ['exam', 'Đang thi'],
  ['exam-image', 'Đang thi, câu có hình'],
  ['exam-time-low', 'Đang thi, sắp hết giờ'],
  ['exam-confirm', 'Xác nhận nộp bài'],
  ['result-pass', 'Kết quả: đạt'],
  ['result-fail-score', 'Kết quả: trượt vì điểm'],
  ['result-fail-critical', 'Kết quả: trượt vì câu điểm liệt'],
  ['review', 'Xem lại bài'],
  ['review-image', 'Xem lại bài, câu sai có hình'],
  ['study', 'Ôn tập theo chương'],
  ['study-resume', 'Ôn tập: đọc tiếp từ chỗ lần trước'],
  ['study-critical', 'Ôn câu điểm liệt'],
  ['study-group', 'Ôn biển báo theo nhóm'],
  ['sim', 'Sa hình: học và diễn tập'],
  ['sim-course-mien-dong', 'Sa hình: chọn sân miền Đông, số tự động'],
  ['rehearse-mien-dong', 'Sa hình: diễn tập trên sân miền Đông'],
  ['sim-ex3', 'Sa hình: bài 3, dốc (số sàn)'],
  ['sim-moto', 'Sa hình xe mô tô (hạng A1)'],
  ['sim-moto-ex1', 'Sa hình xe mô tô: bài 1, hình số 8'],
  ['sim-moto-lesson-bike', 'Sa hình A1: bài 1, xe máy ở bước 4'],
  ['sim-moto-rehearse', 'Sa hình xe mô tô: diễn tập'],
  ['sim-b1-ex1', 'Sa hình B1: chữ chi, xe ba bánh đang lùi'],
  ['sim-be', 'Sa hình BE: sơ đồ 05 cọc chuẩn'],
  ['sim-de', 'Sa hình DE: sân rộng nhất'],
  ['hub-be', 'Hạng BE: trang module, Bộ luật thi (sân hình)'],
  ['sim-ce-ex2', 'Sa hình CE: ghép xe dọc, rơ moóc vào nơi đỗ'],
  ['sim-c1e-rehearse', 'Sa hình C1E: diễn tập'],
  ['sim-c1e-rehearse-wrong', 'Sa hình C1E: diễn tập, chọn sai'],
  ['sim-ce-rehearse-done', 'Sa hình CE: diễn tập, kết quả có đình chỉ'],
  ['sim-ex7', 'Sa hình: bài 7, ghép dọc'],
  ['sim-c', 'Sa hình hạng C (10 bài, chỉ số sàn)'],
  ['sim-c-ex7', 'Sa hình hạng C: bài 7, ghép ngang'],
  ['sim-c-rehearse', 'Sa hình hạng C: diễn tập'],
  ['sim-ex10-auto', 'Sa hình: bài 10, số tự động'],
  ['rehearse', 'Diễn tập: câu hỏi'],
  ['rehearse-wrong', 'Diễn tập: chọn sai bị đình chỉ'],
  ['rehearse-done', 'Diễn tập: kết quả'],
  ['rehearse-fail', 'Diễn tập: kết quả trượt'],
  ['sim-day', 'Chuẩn bị ngày thi'],
  ['journey', 'Lộ trình lấy bằng hạng B'],
  ['journey-a1', 'Lộ trình lấy bằng A1'],
  ['journey-new-rule', 'Lộ trình, chọn luật mới từ bây giờ'],
  ['journey-a1-new-rule', 'Lộ trình A1, chọn luật mới từ bây giờ'],
  ['learn-plain', 'Học từ đầu: câu chưa có giải thích'],
  ['module-new-rule', 'Lý thuyết, chọn luật mới từ bây giờ'],
  ['ads-sim', 'Quảng cáo: thẻ bài sa hình'],
  ['share', 'Chia sẻ ảnh kết quả'],
  ['weak', 'Câu hay sai'],
  ['weak-drilled', 'Câu hay sai: vừa luyện lại câu 2'],
  ['weak-done', 'Câu hay sai: xong lượt luyện'],
  ['weak-empty', 'Câu hay sai: chưa thi lần nào'],
  ['stats', 'Phân tích: chưa sẵn sàng'],
  ['stats-ready', 'Phân tích: sẵn sàng đi thi'],
  ['stats-few', 'Phân tích: mới thi 3 đề'],
  ['stats-learned', 'Phân tích: đã học chặng 1, chưa thi'],
  ['stats-empty', 'Phân tích: chưa có dữ liệu'],
  ['stats-other-rule', 'Phân tích: luyện theo luật mới, mọi lần thi theo luật hiện tại'],
  ['me', 'Cá nhân: có tiến độ'],
  ['me-empty', 'Cá nhân: chưa có tiến độ'],
  ['me-restored', 'Cá nhân: vừa khôi phục'],
  ['me-bad-file', 'Cá nhân: tệp sao lưu sai'],
  ['me-game-only', 'Cá nhân: chỉ có dữ liệu trò chơi, vừa khôi phục'],
  ['play-hub', 'Trò chơi: ba thẻ, hạng A1 (xe máy)'],
  ['play-hub-b', 'Trò chơi: ba thẻ, hạng B (ô tô con)'],
  ['game-start', 'Chạy Bằng Lái: bắt đầu, hạng B (ô tô con, Hộp số)'],
  ['game-start-a1', 'Chạy Bằng Lái: bắt đầu, hạng A1 (xe máy, đường của trò chơi)'],
  ['game-map-pick', 'Chạy Bằng Lái: bản đồ đang khóa, chọn bản đồ'],
  ['game-drive-start', 'Chạy Bằng Lái: lệnh Xuất phát, mẹo lần đầu, Thắt dây, Phanh tay'],
  ['game-drive-gear', 'Chạy Bằng Lái: lệnh Tăng số'],
  ['game-light', 'Chạy Bằng Lái: đèn đỏ, vạch dừng'],
  ['game-pedestrian', 'Chạy Bằng Lái: người đi bộ qua vạch'],
  ['game-minor', 'Chạy Bằng Lái: từ đường nhánh ra đường chính (Luật mới)'],
  ['game-oncoming', 'Chạy Bằng Lái: xe đi ngược chiều'],
  ['game-idle-a1', 'Chạy Bằng Lái: xe đang đứng, hạng A1 (xe máy)'],
  ['game-oncoming-a1', 'Chạy Bằng Lái: xe đi ngược chiều, hạng A1 (xe máy)'],
  ['game-overtake', 'Chạy Bằng Lái: vượt xe, Còi, Pha, Sang làn (Luật mới)'],
  ['game-gear-off', 'Chạy Bằng Lái: số 5 mà 22 km/h, đồng hồ báo ↓ và trừ điểm'],
  ['game-hazard', 'Chạy Bằng Lái: dừng khi nguy hiểm, Đèn khẩn cấp, Đặt biển cảnh báo (Luật mới)'],
  ['game-hazard-placed', 'Chạy Bằng Lái: đã đặt biển cảnh báo sau xe (Luật mới)'],
  ['game-end-cmd', 'Chạy Bằng Lái: lệnh Kết thúc'],
  ['game-fault', 'Chạy Bằng Lái: vượt đèn đỏ, −10 Vượt đèn đỏ'],
  ['game-no-signs', 'Chạy Bằng Lái: chưa tải được bộ câu biển báo'],
  ['game-board', 'Chạy Bằng Lái: câu Đúng/Sai ở cổng, xe đứng chờ'],
  ['game-combo', 'Chạy Bằng Lái: đúng, chuỗi ×3 và lên mức'],
  ['game-board-long', 'Chạy Bằng Lái: câu dài nhất, nút Đúng/Sai vẫn thấy'],
  ['game-board-fix', 'Chạy Bằng Lái: chọn Đúng cho câu sai, hiện Vì sao'],
  ['game-finish', 'Chạy Bằng Lái: vạch đích, Điểm thi chốt'],
  ['game-bonus', 'Chạy Bằng Lái: đường thưởng, ✓ lệnh xong sạch +50'],
  ['game-board-none', 'Chạy Bằng Lái: cổng chưa chọn'],
  ['game-board-timeout', 'Chạy Bằng Lái: hết giờ mà chưa chọn'],
  ['game-finish-ahead', 'Chạy Bằng Lái: lệnh kết thúc báo trước'],
  ['game-paused', 'Chạy Bằng Lái: tạm dừng'],
  ['game-leave', 'Chạy Bằng Lái: bấm quay lại giữa lượt'],
  ['game-over-pass', 'Chạy Bằng Lái: Đạt, Vì sao trừ điểm?'],
  ['game-over', 'Chạy Bằng Lái: Trượt, Vì sao trừ điểm?, Vì sao sai?, mở khóa'],
  ['game-over-stopped', 'Chạy Bằng Lái: Đình chỉ, vượt đèn đỏ (Luật mới)'],
  ['game-over-quit', 'Chạy Bằng Lái: Đã dừng'],
  ['game-over-done', 'Chạy Bằng Lái: Về đích! bản đồ, Bản đồ tiếp'],
  ['daily-new', 'Thử thách hằng ngày: hôm nay chưa chạy'],
  ['daily-done', 'Thử thách hằng ngày: đã tính điểm hôm nay'],
  ['daily-board', 'Thử thách hằng ngày: đang chạy, câu ở cổng'],
  ['daily-over', 'Thử thách hằng ngày: xong 20 câu, Điểm thi'],
  ['daily-over-empty', 'Thử thách hằng ngày: dừng khi chưa trả lời câu nào'],
  ['garage', 'Gara: hạng B (ô tô con)'],
  ['garage-c', 'Gara: hạng C (xe tải)'],
  ['garage-d', 'Gara: hạng D (xe khách)'],
  ['garage-ce', 'Gara: hạng CE (xe kéo rơ moóc)'],
  ['garage-a1', 'Gara: hạng A1 (xe máy, trang phục)'],
  ['ask-question', 'Câu bạn gửi: chưa chọn đáp án'],
  ['ask-right', 'Câu bạn gửi: chọn đúng, Ôn tiếp'],
  ['ask-wrong', 'Câu bạn gửi: chọn sai, giải thích'],
  ['ask-revealed', 'Câu bạn gửi: bấm Hiện đáp án, chưa chọn'],
  ['ask-missing', 'Câu bạn gửi: link hỏng'],
  ['ask-copied', 'Chép link câu: đã chép link (ôn tập)'],
  ['result-challenge', 'Kết quả: Thách bạn (bấm để mở hộp thoại)'],
  ['duel-invite', 'Thi cùng đề: lời thách của Lan'],
  ['duel-invite-anon', 'Thi cùng đề: lời thách không tên, đang có đề chưa nộp'],
  ['duel-broken', 'Thi cùng đề: link hỏng'],
  ['result-duel-win', 'Thi cùng đề: kết quả, bạn hơn'],
  ['result-duel-lose', 'Thi cùng đề: kết quả, bạn kém, trượt'],
  ['race-start', 'Đua cùng lượt: lời thách của Minh'],
  ['race-over', 'Đua cùng lượt: hết lượt, So điểm'],
  ['race-broken', 'Đua cùng lượt: link hỏng'],
  ['daily-friend', 'Thử thách hằng ngày: điểm hôm nay của Hà'],
  ['daily-friend-old', 'Thử thách hằng ngày: điểm ngày khác của bạn bè'],
  ['daily-friend-broken', 'Thử thách hằng ngày: link thách hỏng'],
  ['daily-friend-over', 'Thử thách hằng ngày: hết lượt, So điểm với Hà'],
];
const ICON = {
  book: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/><path d="M8 7h8"/></svg>',
  wheel: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M3.5 10.5h6M14.5 10.5h6M12 14.5V21"/></svg>',
  target: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
  trash: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  calendar: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  eye: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6C3.8 8.4 2 12 2 12s4 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  refresh: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
  back: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  up: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  cap: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v5"/></svg>',
  chev: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  spark: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
  clock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  left: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-8 7 8 7z"/></svg>',
  right: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l8 7-8 7z"/></svg>',
  pause: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',
  info: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  sound: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  belt: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><path d="M8 21v-8a4 4 0 0 1 8 0v8M9 9l7 11"/></svg>',
  lock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  rotate: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M8 3h5a5 5 0 0 1 5 4M18 7l1.5-2.5M18 7l-2.6-1"/></svg>',
  user: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  full: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
  camera: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  phone: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M10.5 18.5h3"/></svg>',
  download: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  motorbike: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M5.5 16.5 9 11h5.5l-3 5.5h-6M18.5 16.5 15 7h-2.5M5.5 10H9"/></svg>',
  car: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 17H3v-4.5L5.5 7H14l4 5 3 1v4h-2.5M9.5 17h5M3.5 12H18M10 7v5"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/></svg>',
  truck: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17H2V6h12v11H9M14 10h4l4 4v3h-2M16 17h-2"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></svg>',
  bus: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 17H3V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v11h-2.5M9.5 17h5M3 11.5h18M9 5v6.5M15 5v6.5"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/></svg>',
  trailer: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 8h7v6.5H1zM8 13h3M11 14.5V7h6.5l5 4.5v3zM16.5 7v4.5h6"/><circle cx="4.5" cy="17" r="1.9"/><circle cx="13.8" cy="17" r="1.9"/><circle cx="19.8" cy="17" r="1.9"/></svg>',
  grid: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  news: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4"/></svg>',
  pin: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l-1 7 3 3v2H6v-2l3-3zM12 15v6"/></svg>',
  search: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  coffee: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M12 3.5v2.5"/></svg>',
  chart: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v16h16M7 15l4-5 3 3 5-6"/></svg>',
  upload: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7 9l5-5 5 5M5 20h14"/></svg>',
  share: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.9 15.8 7.1M8.2 13.1l7.6 3.8"/></svg>',
  link: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.3 1.3"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3"/></svg>',
  flag: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 21V3.5M6.5 4H19l-2.5 4.25L19 12.5H6.5"/></svg>',
};
/** Chép link câu and Thách bạn (format.js `askFriendButton`, `challengeButton`). */
const askBtn = (id) => `<button class="btn-sm ask-friend" data-ask-friend="${id}" aria-label="Chép link câu ${id}">${ICON.link}<span class="ask-lbl">Chép link</span></button>`;
const CHALLENGE_NAMES = { duel: 'thi cùng đề', race: 'đua cùng lượt', daily: 'so điểm thử thách hôm nay' };
const challengeBtn = (kind, primary = false) => `<button class="${primary ? 'primary' : 'quiet'} challenge" data-challenge="${kind}" aria-label="Thách bạn ${CHALLENGE_NAMES[kind]}">${ICON.flag}Thách bạn</button>`;
const S = { pins: new Set(), query: '', gearbox: {}, course: {}, simFocus: null, seen: {}, checks: {}, reviewAt: 0, today: '2026-12-01', pick: {}, theme: 'dark', scenario: 'catalog', route: '#/', exam: null, history: [], study: { reveal: new Set(), onlyWrong: false } };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
const mod = (id) => MODULES.find((m) => m.id === id);
const qById = (m, id) => m.questions.find((q) => q.id === id);
const announce = (text) => { document.getElementById('live').textContent = text; };

function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function pick(pool, count, random) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy.slice(0, count);
}
const fmtDate = (iso) => iso.split('-').reverse().join('/');
const ruleById = (m, id) => m.rules.find((r) => r.id === id);
function currentRule(m, today) { return [...m.rules].reverse().find((r) => r.effective <= today) ?? m.rules[0]; }
function upcomingRules(m, today) { return m.rules.filter((r) => r.effective > today); }
function selectedRule(m) {
  const pick = ruleById(m, S.pick[m.id]);
  const current = currentRule(m, S.today);
  return pick && pick.effective >= current.effective ? pick : current;
}
function critCount(rule) { return rule.draw?.find((d) => d.from === 'critical')?.count ?? 0; }
function ruleStatus(m, rule) {
  if (rule.effective > S.today) return `<span class="tag">◷ Sắp áp dụng từ ${fmtDate(rule.effective)}</span>`;
  return rule === currentRule(m, S.today) ? '<span class="tag ok">✓ Đang áp dụng</span>' : '<span class="tag">Hết hiệu lực</span>';
}
function upcomingNotice(m, short) {
  return upcomingRules(m, S.today).map((r) => `<p class="notice" role="note">◷ Từ <b>${fmtDate(r.effective)}</b> đề thi đổi: ${r.questions} câu trong ${r.minutes} phút, đạt từ ${r.passMark}${r.criticalFails ? '' : ', bỏ câu điểm liệt'}${short ? '' : ` (${esc(r.name)})${!r.draw ? '; chưa công bố cấu trúc đề' : r === selectedRule(m) ? '. Bạn đang học theo luật này' : '. Thi từ ngày đó thì chọn <b>Luật mới</b> để học ngay từ bây giờ'}`}.</p>`).join('');
}
function drawExam(m, rule, random) {
  const criticalIds = [];
  const ids = rule.draw.flatMap((d) => {
    const pool = m.questions.filter((q) => (d.from === 'critical' ? q.critical : [d.chapter].flat().includes(q.chapter) && !(rule.criticalFails && q.critical)));
    const picked = pick(pool, d.count, random).map((q) => q.id);
    if (d.from === 'critical') criticalIds.push(...picked);
    return picked;
  });
  return { module: m.id, rule: rule.id, ids, criticalIds, answers: {}, flagged: new Set(), current: 0, secondsLeft: rule.minutes * 60, submitted: false };
}
function score(m, exam) {
  const rows = exam.ids.map((id) => { const q = qById(m, id); return { q, chosen: exam.answers[id], right: exam.answers[id] === q.answer }; });
  const correct = rows.filter((r) => r.right).length;
  const rule = ruleById(m, exam.rule);
  const criticalMissed = rule.criticalFails ? rows.filter((r) => exam.criticalIds.includes(r.q.id) && !r.right) : [];
  const passed = correct >= rule.passMark && criticalMissed.length === 0;
  return { rows, correct, criticalMissed, passed };
}
function fillAnswers(m, exam, wrongCount, missCritical) {
  let wrong = wrongCount;
  exam.ids.forEach((id) => {
    const q = qById(m, id);
    const miss = q.critical ? missCritical : wrong-- > 0;
    exam.answers[id] = miss ? (q.answer % q.options.length) + 1 : q.answer;
  });
}
function fakeHistory(m) {
  const rule = m.rules[0].name;
  return [
    { at: '30/11/2026 20:14', taken: 754, correct: 28, total: 30, passed: true, reason: '', rule },
    { at: '29/11/2026 21:02', taken: 1105, correct: 29, total: 30, passed: false, reason: 'Sai câu điểm liệt', rule },
    { at: '28/11/2026 19:40', taken: 1200, correct: 24, total: 30, passed: false, reason: `Dưới ${m.rules[0].passMark} câu đúng`, rule },
    ...Array.from({ length: 20 }, (_, i) => ({ at: `${String(27 - i).padStart(2, '0')}/11/2026 20:${String(10 + i * 2).padStart(2, '0')}`, taken: 900 + i * 13, correct: 22 + (i % 8), total: 30, passed: 22 + (i % 8) >= 27, reason: 22 + (i % 8) >= 27 ? '' : `Dưới ${m.rules[0].passMark} câu đúng`, rule })),
  ];
}

function fakeWeak(m) {
  const ids = drawExam(m, m.rules[0], seeded(11)).ids.filter((id) => !qById(m, id).critical).slice(0, 6).concat(m.questions.find((q) => q.critical).id);
  const counts = [[3, 3], [3, 4], [2, 2], [2, 3], [2, 5], [1, 1], [1, 2]];
  const rows = ids.map((id, i) => { const q = qById(m, id); return { q, wrong: counts[i][0], seen: counts[i][1], last: i === 2 ? null : (q.answer % q.options.length) + 1 }; });
  const chapters = m.chapters.map((c, i) => ({ c, seen: [96, 18, 22, 140, 51, 80][i] ?? 30, wrong: [9, 4, 2, 31, 6, 15][i] ?? 3 }));
  return { rows, chapters, critical: { seen: 60, wrong: 3 }, mastered: 4 };
}

function scenario(name) {
  const m = MODULES[0];
  S.ads = name.startsWith('ads') || ['privacy', 'consent-manage', 'consent-ads', 'consent-reopen', 'exam-no-consent'].includes(name); S.analytics = (S.ads && name !== 'consent-ads') || name === 'consent-analytics'; S.consentManage = ['consent-manage', 'consent-reopen'].includes(name); S.consentOpen = name === 'consent-reopen'; S.consent = ['ads-module', 'ads-study', 'ads-sim'].includes(name) ? { analytics: true, ads: 'standard' } : name === 'consent-reopen' ? { analytics: false, ads: 'none' } : null; S.scenario = name; S.today = name.endsWith('-after-change') ? '2027-03-02' : '2026-12-01'; S.pick = {}; S.exam = null; S.history = []; S.historyShown = 3; S.study = { reveal: new Set(), onlyWrong: false };
  if (!m) { S.route = '#/'; return; }
  const exam = drawExam(m, m.rules[0], seeded(7));
  const imageAt = exam.ids.findIndex((id) => qById(m, id).image);
  const routes = {
    catalog: '#/', 'catalog-pins': '#/', 'catalog-learning': '#/', 'catalog-search': '#/', 'catalog-none': '#/', 'catalog-soon': '#/', 'catalog-no-news': '#/', install: '#/', 'install-ios': '#/', 'install-android': '#/', hub: `#/m/${m.id}`, 'hub-new': `#/m/${m.id}`, module: `#/m/${m.id}/theory`, 'module-empty': `#/m/${m.id}/theory`, 'module-after-change': `#/m/${m.id}/theory`,
    exam: `#/m/${m.id}/exam`, 'exam-image': `#/m/${m.id}/exam`, 'exam-time-low': `#/m/${m.id}/exam`, 'exam-confirm': `#/m/${m.id}/exam`, 'exam-no-consent': `#/m/${m.id}/exam`,
    'result-pass': `#/m/${m.id}/result`, 'result-fail-score': `#/m/${m.id}/result`, 'result-fail-critical': `#/m/${m.id}/result`,
    'ads-consent': '#/', 'consent-manage': '#/', 'consent-analytics': '#/', 'consent-ads': '#/', 'consent-reopen': '#/privacy', 'ads-module': `#/m/${m.id}`, 'ads-study': `#/m/${m.id}/study/${m.chapters[0].id}`, privacy: '#/privacy', news: '#/news', 'news-latest': '#/news', 'news-loading': '#/news', 'news-error': '#/news', 'news-empty': '#/news',
    stats: `#/m/${m.id}/stats`, 'stats-ready': `#/m/${m.id}/stats`, 'stats-few': `#/m/${m.id}/stats`, 'stats-empty': `#/m/${m.id}/stats`, 'stats-other-rule': `#/m/${m.id}/stats`, 'stats-learned': `#/m/${m.id}/stats`, me: '#/me', 'me-empty': '#/me', 'me-game-only': '#/me', 'me-restored': '#/me', 'me-bad-file': '#/me',
    weak: `#/m/${m.id}/weak`, 'weak-drilled': `#/m/${m.id}/weak`, 'weak-done': `#/m/${m.id}/weak`, 'weak-empty': `#/m/${m.id}/weak`,
    review: `#/m/${m.id}/review`, 'review-image': `#/m/${m.id}/review`, study: `#/m/${m.id}/study/${m.chapters[0].id}`, 'study-resume': `#/m/${m.id}/study/${m.chapters[0].id}`, 'study-critical': `#/m/${m.id}/study/critical`,
  };
  Object.assign(routes, { sim: `#/m/${m.id}/sim`, 'sim-course-mien-dong': `#/m/${m.id}/sim`, 'study-group': `#/m/${m.id}/study/5/warning`, journey: `#/m/${m.id}/journey`, 'journey-new-rule': `#/m/${m.id}/journey`, 'module-new-rule': `#/m/${m.id}/theory`, 'journey-a1': '#/m/a1/journey', 'journey-a1-new-rule': '#/m/a1/journey', 'learn-plain': `#/m/${m.id}/learn/4`, learn: `#/m/${m.id}/learn`, 'learn-stage': `#/m/${m.id}/learn/2`, 'learn-right': `#/m/${m.id}/learn/2`, 'learn-wrong': `#/m/${m.id}/learn/2`, 'learn-done': `#/m/${m.id}/learn/2` });
  Object.assign(routes, { 'sim-c': '#/m/c/sim', 'sim-c-ex7': '#/m/c/sim/7', 'sim-c-rehearse': '#/m/c/sim/rehearse' });
  Object.assign(routes, { 'sim-b1-ex1': '#/m/b1/sim/1', 'sim-be': '#/m/be/sim', 'sim-de': '#/m/de/sim', 'hub-be': '#/m/be', 'sim-ce-ex2': '#/m/ce/sim/2', 'sim-c1e-rehearse': '#/m/c1e/sim/rehearse', 'sim-c1e-rehearse-wrong': '#/m/c1e/sim/rehearse', 'sim-ce-rehearse-done': '#/m/ce/sim/rehearse' });
  Object.assign(routes, { 'sim-moto': '#/m/a1/sim', 'sim-moto-ex1': '#/m/a1/sim/1', 'sim-moto-lesson-bike': '#/m/a1/sim/1', 'sim-moto-rehearse': '#/m/a1/sim/rehearse' });
  Object.assign(routes, { 'sim-ex3': `#/m/${m.id}/sim/3`, 'sim-ex7': `#/m/${m.id}/sim/7`, 'sim-ex10-auto': `#/m/${m.id}/sim/10`, rehearse: `#/m/${m.id}/sim/rehearse`, 'rehearse-mien-dong': `#/m/${m.id}/sim/rehearse`, 'rehearse-wrong': `#/m/${m.id}/sim/rehearse`, 'rehearse-done': `#/m/${m.id}/sim/rehearse`, 'sim-day': `#/m/${m.id}/day`, 'ads-sim': `#/m/${m.id}/sim/3`, 'rehearse-fail': `#/m/${m.id}/sim/rehearse` });
  Object.assign(routes, GAME_ROUTES);
  simScenario(name);
  gameScenario(name);
  Object.assign(routes, FRIEND_ROUTES(m), VISUAL_ROUTES);
  S.route = routes[name];
  if (!['module-empty', 'catalog', 'ads-consent', 'privacy', 'weak-empty', 'stats-empty', 'stats-learned', 'me-empty', 'me-game-only', 'hub-new', 'learn', 'learn-stage', 'learn-right', 'learn-wrong', 'learn-done', 'learn-plain'].includes(name)) S.history = fakeHistory(m);
  S.weak = fakeWeak(m);
  S.soon = name === 'catalog-soon';
  S.pins = new Set(name === 'catalog-pins' ? ['b', 'c1'] : []); S.query = { 'catalog-search': 'xe tải', 'catalog-none': 'máy bay' }[name] ?? '';
  S.seenIds = new Set(S.history.length ? m.questions.filter((q) => q.critical || (q.id * 7) % 10 < [9, 6, 8, 10, 4, 5][q.chapter - 1]).map((q) => q.id) : []);
  learnScenario(m, name);
  visualScenario(m, name);
  statsScenario(m, name);
  S.news = { news: 'ok', 'news-latest': 'latest', 'news-loading': 'loading', 'news-error': 'error', 'news-empty': 'empty', 'catalog-no-news': 'off' }[name] ?? 'ok'; S.newsSource = '';
  if (name.endsWith('-new-rule') || name === 'stats-other-rule') MODULES.forEach((x) => { S.pick[x.id] = x.rules.at(-1).id; });
  S.drill = {}; S.drillAt = 0;
  S.studyResume = name === 'study-resume' ? { route: `#/m/${m.id}/study/${m.chapters[0].id}`, id: m.questions.filter((q) => q.chapter === m.chapters[0].id)[11].id } : null;
  if (name === 'weak-drilled') { const [a, b] = S.weak.rows; S.drill[a.q.id] = { chosen: a.q.answer, streak: 2 }; S.drill[b.q.id] = { chosen: (b.q.answer % b.q.options.length) + 1, streak: 0 }; S.drillAt = 1; }
  if (name === 'weak-done') { S.weak.rows.forEach(({ q }) => { S.drill[q.id] = { chosen: q.answer, streak: 1 }; }); S.drillAt = S.weak.rows.length - 1; }
  if (name.startsWith('exam')) {
    S.exam = exam;
    exam.ids.slice(0, 11).forEach((id, i) => { if (i !== 4) exam.answers[id] = qById(m, id).answer; });
    exam.flagged.add(exam.ids[6]);
    exam.current = name === 'exam-image' ? Math.max(imageAt, 0) : 11;
    if (name === 'exam-time-low') exam.secondsLeft = 45;
  }
  S.reviewAt = 0;
  friendScenario(m, name);
  if (name.startsWith('result') || name.startsWith('review')) {
    S.exam = exam;
    fillAnswers(m, exam, name === 'result-fail-score' ? 5 : 2, name === 'result-fail-critical');
    exam.secondsLeft = ruleById(m, exam.rule).minutes * 60 - (name === 'result-fail-score' ? 1105 : 754);
    if (name === 'review-image') {
      S.reviewAt = exam.ids.findIndex((id) => qById(m, id).image && !qById(m, id).critical);
      const q = qById(m, exam.ids[S.reviewAt]);
      exam.answers[q.id] = (q.answer % q.options.length) + 1;
    }
    if (name === 'result-duel-lose') fillAnswers(m, exam, 6, false);
    exam.submitted = true;
    if (name.startsWith('review')) { const first = score(m, exam).rows.findIndex((x) => !x.right); S.study.onlyWrong = first >= 0; if (name === 'review') S.reviewAt = Math.max(first, 0); }
  }
}

/** Stats and Cá nhân states: ready has 5 passes and 95% of the bank answered; few has 3 attempts and two chapters untouched. */
function statsScenario(m, name) {
  S.restore = { 'me-restored': { ok: true, exams: 12, drills: 30 }, 'me-bad-file': { ok: false }, 'me-game-only': { ok: true, game: true, exams: 0, drills: 0 } }[name] ?? null;
  if (name === 'me-restored') S.history = [...S.history, ...fakeHistory(m).slice(0, 12).map((h) => ({ ...h, at: h.at.replace('/11/', '/10/') }))];
  if (name === 'stats-learned') stagesOf(m)[0].ids.forEach((id) => S.learned.add(id));
  if (name === 'stats-few') { S.history = S.history.slice(0, 3); S.weak.chapters = S.weak.chapters.map((x, i) => (i >= 4 ? { ...x, seen: 0, wrong: 0 } : x)); }
  if (name === 'stats-ready') {
    S.history = [29, 28, 30, 27, 28].map((correct, i) => ({ ...S.history[0], at: `${30 - i}/11/2026 20:1${i}`, taken: 760 + i * 41, correct })).concat(S.history.slice(5));
    S.seenIds = new Set(m.questions.filter((q) => q.id % 20).map((q) => q.id));
    S.weak.chapters = S.weak.chapters.map((x) => ({ ...x, wrong: Math.ceil(x.wrong / 3) })); S.weak.critical = { seen: 60, wrong: 0 };
  }
}

/** A drawn-course Diễn tập for module `id`, shaped by `set(R, wrong, asked)`; `wrong` lists every wrong pick in exam order as [question, option, fault]. */
function figureRehearsal(id, set) {
  const m = mod(id); const r = simRule(m);
  const asked = m.course.rehearsal.filter((x) => !x.rule || x.rule === r.id);
  S.mreh = { id, i: 0, score: r.start, picked: null, log: [], stopped: null, done: false };
  set(S.mreh, asked.flatMap((q) => q.options.map((_, k) => [q, k, motoFault(r, q, k)]).filter(([, , f]) => f)), asked);
}

function simScenario(name) {
  const mod1 = MODULES[0];
  S.gearbox = name === 'sim-ex10-auto' || name === 'sim-course-mien-dong' ? { [mod1.id]: 'automatic' } : name === 'sim-c' ? { c: 'automatic' } : {}; S.course = name === 'sim-course-mien-dong' || name === 'rehearse-mien-dong' ? { [mod1.id]: 'mien-dong' } : {}; S.simFocus = null; S.sound = true; S.cardPlay = false; S.checks = {};
  S.seen = name === 'sim' || name === 'hub' || name.startsWith('rehearse') || name === 'sim-day' ? { 1: true, 2: true, 3: true, 4: true } : {};
  S.card = { 'sim-moto-lesson-bike': { no: 1, step: 3 }, 'sim-b1-ex1': { no: 1, step: 4 }, 'sim-ce-ex2': { no: 2, step: 3 }, 'sim-ex3': { no: 3, step: 3 }, 'sim-ex7': { no: 7, step: 4 }, 'sim-c-ex7': { no: 7, step: 3 }, 'sim-ex10-auto': { no: 10, step: 0 } }[name] ?? null;
  S.rehLast = ['sim', 'sim-c', 'hub-new'].includes(name) ? null : { score: 85, pass: true };
  S.reh = null; S.mreh = null;
  if (name === 'sim-c1e-rehearse-wrong') figureRehearsal('c1e', (R, wrong) => { const [q, k, f] = wrong.find(([, , f]) => f.points !== null); Object.assign(R, { picked: k, score: R.score - f.points, log: [{ no: q.no, fault: f.text, p: pointsText(f) }] }); });
  if (name === 'sim-ce-rehearse-done') figureRehearsal('ce', (R, wrong, asked) => { const picks = [wrong.find(([, , f]) => f.points !== null), wrong.find(([, , f]) => f.points === null)]; Object.assign(R, { i: asked.length, done: true, score: R.score - picks[0][2].points, stopped: picks[1][2].text, log: picks.map(([q, , f]) => ({ no: q.no, fault: f.text, p: pointsText(f) })) }); });
  if (name.startsWith('rehearse')) { newRehearsal(0, 0); S.reh.i = name === 'rehearse' ? 2 : 3; S.reh.score = 95; S.reh.log = [{ no: 1, fault: 'Không tắt xi nhan trong 5 m sau vạch', p: '−5' }]; }
  if (name === 'rehearse-wrong') { S.reh.picked = 1; S.reh.score = 95; S.reh.stopped = 'Tụt dốc quá 50 cm'; S.reh.log.push({ no: 3, fault: 'Tụt dốc quá 50 cm', p: 'Đình chỉ' }); }
  if (name === 'rehearse-fail') { S.reh.done = true; S.reh.score = 75; S.reh.stopped = 'Tụt dốc quá 50 cm'; S.reh.log = [{ no: 3, fault: 'Tụt dốc quá 50 cm', p: 'Đình chỉ' }, { no: 0, fault: 'Tình huống nguy hiểm: không phanh dừng trong 3 giây', p: '−10' }, { no: 5, fault: 'Dừng quá vạch', p: '−5' }, { no: 7, fault: 'Đè vạch', p: '−5' }, { no: 11, fault: 'Không bật xi nhan phải khi qua vạch kết thúc', p: '−5' }]; }
  if (name === 'rehearse-done') { S.reh.done = true; S.reh.score = 85; S.reh.log = [{ no: 1, fault: 'Không tắt xi nhan trong 5 m sau vạch', p: '−5' }, { no: 4, fault: 'Đè vạch', p: '−5' }, { no: 9, fault: 'Dừng xe ở vị trí không đúng quy định', p: '−5' }]; }
}

function crumbs(parts, m) {
  if (!m && parts[1] === 'news') return '<span aria-current="page">Tin tức</span>';
  if (!m && parts[1] === 'me') return '<span aria-current="page">Cá nhân</span>';
  if (!m) return parts[1] === 'privacy' ? '<a href="#/">Danh mục</a> › <span aria-current="page">Quyền riêng tư</span>' : '<span aria-current="page">Danh mục</span>';
  const hub = `<a href="#/">Danh mục</a> › `;
  if (!parts[3]) return `${hub}<span aria-current="page">${esc(m.short)}</span>`;
  const top = `${hub}<a href="#/m/${m.id}">${esc(m.short)}</a> › `;
  if (parts[3] === 'day') return `${top}<span aria-current="page">Ngày thi</span>`;
  if (parts[3] === 'journey') return `${top}<span aria-current="page">Lộ trình lấy bằng</span>`;
  if (parts[3] === 'play') return `${top}<span aria-current="page">Trò chơi</span>`;
  if (parts[3] === 'q') return `${top}<span aria-current="page">Câu ${esc(parts[4] ?? '')}</span>`;
  if (GAME_NAMES[parts[3]]) { const map = parts[3] === 'game' && parts[4] !== 'pho-co' && mapsOf(m).find((x) => x.id === parts[4] && mapOpen(x)); return `${top}<a href="#/m/${m.id}/play">Trò chơi</a> › <span aria-current="page">${map ? esc(map.name) : GAME_NAMES[parts[3]]}</span>`; }
  const sim = parts[3] === 'sim';
  const sub = sim ? (parts[4] ? (/^\d+$/.test(parts[4]) ? `Bài ${parts[4]}` : 'Diễn tập') : '') : ({ exam: 'Thi thử', result: 'Kết quả', review: 'Xem lại bài', study: 'Ôn tập', weak: 'Câu hay sai', stats: 'Phân tích', learn: parts[4] ? `Chặng ${parts[4]}` : 'Học từ đầu', visual: parts[4] ? `Bài ${parts[4]}` : 'Học bằng hình', duel: 'Thi cùng đề' }[parts[3]] ?? '');
  const name = sim ? 'Sa hình' : 'Lý thuyết';
  if (parts[3] === 'learn' && parts[4]) return `${top}<a href="#/m/${m.id}/learn">Học từ đầu</a> › <span aria-current="page">${sub}</span>`;
  if (parts[3] === 'visual' && parts[4]) return `${top}<a href="#/m/${m.id}/visual">Học bằng hình</a> › <span aria-current="page">${esc(sub)}</span>`;
  return top + (sub ? `<a href="#/m/${m.id}/${sim ? 'sim' : 'theory'}">${name}</a> › <span aria-current="page">${sub}</span>` : `<span aria-current="page">${name}</span>`);
}
/** Menu: the two sections of the site; the one being read is marked. */
function menu() {
  if (S.news === 'off') return '';
  const news = S.route.startsWith('#/news');
  const item = (href, icon, label, here) => `<a href="${href}" class="${here ? 'here' : ''}" ${here && (S.route === href || (href === '#/' && S.route === '#/')) ? 'aria-current="page"' : ''}>${icon}${label}</a>`;
  return `<nav class="menu" aria-label="Menu">${item('#/', ICON.grid, 'Danh mục', !news && !['#/privacy', '#/me'].includes(S.route))}${item('#/news', ICON.news, 'Tin tức', news)}</nav>`;
}
function header() {
  const parts = S.route.split('/');
  const m = parts[1] === 'm' ? mod(parts[2]) : null;
  return `<header class="top">
    <a class="brand" href="#/" ><svg viewBox="0 0 32 32" fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#0b4f9e" stroke="none"/><path d="M13.1 10.4C13 6.4 11 3.8 7 3.2M18.9 10.4C19 6.4 21 3.8 25 3.2" fill="none" stroke-width="2.6"/><path d="M10 13C7 12.4 4.4 14 3.4 17 6.4 17.8 9 17 10.6 15.4M22 13C25 12.4 27.6 14 28.6 17 25.6 17.8 23 17 21.4 15.4M16 9.6C11.6 9.6 9.6 11.4 9.8 14.4 10.1 18.6 12 21.8 13.6 23.6L16 29.2 18.4 23.6C20 21.8 21.9 18.6 22.2 14.4 22.4 11.4 20.4 9.6 16 9.6Z"/><g fill="#0b4f9e" stroke="none"><circle cx="13" cy="15.6" r="1.5"/><circle cx="19" cy="15.6" r="1.5"/></g></svg>Ôn thi bằng lái</a>
    ${menu()}
    <nav class="crumbs" aria-label="Vị trí">${crumbs(parts, m)}</nav>
    <div class="top-tools">
      <div class="scenario"><label for="scenario"><span class="long">Kịch bản </span>mockup</label>
        <select id="scenario">${S.scenario === 'custom' ? '<option value="custom" selected disabled>Tự thao tác</option>' : ''}${SCENARIOS.map(([v, l]) => `<option value="${v}" ${S.scenario === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <a class="btn icon-btn" id="me-link" href="#/me" aria-label="Cá nhân" title="Cá nhân" ${S.route === '#/me' ? 'aria-current="page"' : ''}>${ICON.user}</a>
      <button id="theme" class="icon-btn" aria-label="Đổi giao diện sáng/tối" title="Đổi giao diện sáng/tối">${S.theme === 'dark' ? '☀' : '☾'}</button>
    </div>
  </header>`;
}

function siteFooter() {
  return `<footer class="site-foot">Trang độc lập, không thuộc cơ quan nhà nước · Ôn thi bằng lái · © 2026 Dat Nguyen, maintainer of Ôn thi bằng lái · <a href="https://github.com/datnguye">github.com/datnguye</a> · Hình minh họa © datnguye (CC BY-ND 4.0) · <a href="https://thibanglai.datnguye.me/bien-bao/">Biển báo</a> · <a href="https://thibanglai.datnguye.me/huong-dan/">Hướng dẫn</a> · <a href="#/privacy">Quyền riêng tư</a>${(S.ads || S.analytics) && !/\/rehearse(\/\d+)?$|\/(play|game|daily|garage|race)(\/[\w-]+)?$/.test(S.route) ? ' · <button class="linkish" data-consent-settings="foot">Cài đặt quyền riêng tư</button>' : ''} · <a id="feedback" href="${esc(feedbackUrl())}" target="_blank" rel="noopener noreferrer">Góp ý<span class="sr-only"> (mở tab mới)</span></a></footer>`;
}
function adSlot() {
  if (!S.ads || !S.consent || S.consent.ads === 'none' || /\/rehearse(\/\d+)?$/.test(S.route)) return '';
  return `<aside class="ad-slot" aria-label="Quảng cáo"><span class="ad-label">Quảng cáo</span><div class="ad-box">Ô quảng cáo Google AdSense${S.consent.ads === 'standard' ? ' (không cá nhân hóa)' : ''} · mockup</div></aside>`;
}
function consentDialog() {
  if (!(S.ads || S.analytics) || (S.consent && !S.consentOpen) || /\/(exam|review)$|\/rehearse(\/\d+)?$|\/(play|game|daily|garage)(\/[\w-]+)?$/.test(S.route)) return '';
  const why = S.ads && S.analytics ? 'để đếm lượt truy cập và hiện quảng cáo giúp trang miễn phí' : S.ads ? 'để hiện quảng cáo giúp trang miễn phí' : 'để đếm lượt truy cập, giúp mình biết trang nào có ích';
  const was = S.consent ?? { analytics: true, ads: 'personalized' };
  const box = (id, label, note, on, extra = '') => `<li><label class="consent-item"><input type="checkbox" id="${id}"${on ? ' checked' : ''}${extra}><span><b>${label}</b><span class="muted">${note}</span></span></label></li>`;
  const list = S.consentManage ? `<ul class="consent-list" id="consent-list">${S.analytics ? box('consent-analytics', 'Thống kê lượt truy cập (Google Analytics)', 'Đếm số người mở trang và trang nào được mở; không có đáp án, điểm hay tên.', was.analytics) : ''}${S.ads ? box('consent-ads', 'Quảng cáo của Google', 'Ô quảng cáo ở cuối các trang có bài đọc, giúp trang miễn phí.', was.ads !== 'none') + box('consent-personal', 'Quảng cáo phù hợp với tôi', 'Dựa trên các trang bạn từng xem; bỏ tích thì quảng cáo không cá nhân hóa.', was.ads === 'personalized', was.ads === 'none' ? ' disabled' : '') : ''}</ul>
    <div class="consent-actions"><button id="consent-save">Lưu lựa chọn</button><button data-consent="reject">Từ chối</button></div>` : `<div class="consent-actions"><button data-consent="accept">Chấp nhận</button><button data-consent="reject">Từ chối</button><button id="consent-manage">Quản lý cài đặt</button></div>`;
  return `<p id="consent-title"><b>Trang dùng cookie của Google ${why}.</b> Bạn đồng ý không?</p>
    ${list}<p class="muted" style="margin:8px 0 0"><a href="#/privacy">Quyền riêng tư</a></p>`;
}
