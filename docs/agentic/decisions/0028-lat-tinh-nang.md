# 0028. Mã nguồn xếp theo lát tính năng (thay một phần 0010)

- Trạng thái: Chấp nhận
- Ngày: 2026-12-06

## Bối cảnh

Theo [0010](0010-three-layers.md), `src/web/` chia phẳng theo lớp: `presentation/`, `business/`, `data/`. Trang lớn dần thì vài tệp trung tâm hút mọi tính năng: `presentation/app.js` (~930 dòng: định tuyến, mọi trình xử lý bấm, phím, gửi, trạng thái trang của mọi trang), `presentation/views.js` (~630 dòng: HTML của nhiều trang và đầu trang biết mọi trang), `assets/style.css` (~680 dòng của mọi trang) và một `docs/mockup/lms.html` (~6100 dòng). Thêm một nút ở Ôn tập là sửa `app.js`, `views.js`, `style.css` và `lms.html` cùng lúc; nhiều người (hay nhiều agent) làm song song thì đụng nhau ở đúng các tệp đó. Chủ trang: "sau này tao yêu cầu thêm tính năng hoặc chỉnh sửa gì (trừ refactor) thì diff là nhỏ nhất (a must)".

## Quyết định

- **Một tính năng, một thư mục:** `src/web/features/<tính năng>/` giữ trọn tính năng: `index.js` (đường dẫn, đầu trang, cách dựng trang, sự kiện, trạng thái trang, CSS), HTML của trang, `business/` (luật riêng, hàm thuần, phủ test 100%), `style.css`. Lát hiện có: catalog, hub, theory, exam, result, study, weak, learn, stats, sim, news, me, friends, game, daily, play, garage.
- **`src/web/core/` chỉ giữ phần dùng chung:** vỏ trang (`core/presentation/app.js`), phần chung của mọi trang (`common.js`, `views.js`, `dom.js`, `format.js`), nghiệp vụ chung (`core/business/`: luật thi, tiến độ, hạng bằng, `services.js`) và lớp dữ liệu (`core/data/`). Một thứ vào `core/` khi từ hai tính năng trở lên dùng nó.
- **Một dòng đăng ký:** `features/index.js` liệt kê các tính năng (một import, một mục). Vỏ trang không có nhánh riêng cho tính năng nào: nó tìm tính năng theo đường dẫn, gọi `view` và các móc (`rendered`, `mount`, `leave`…), đưa sự kiện bấm, đổi, gửi, gõ cho mọi tính năng tới khi một tính năng nhận, phím cho tính năng của trang. Thứ tự danh sách là thứ tự CSS và thứ tự nhận sự kiện.
- **CSS theo tính năng:** `assets/style.css` giữ phần chung (cả trang cho Google dùng nó); mỗi lát có `style.css`, vỏ trang gắn theo thứ tự danh sách và chờ chúng trước lần vẽ đầu. Khi tách, quy tắc nào chỉ tạo kiểu cho HTML của một lát thì vào lát đó, giữ thứ tự cũ trong lát; ảnh trang trước và sau khi tách trùng từng điểm ảnh.
- **Ba lớp của 0010 giữ nguyên**, chỉ đổi chỗ: trình bày không gọi `fetch` hay `localStorage`, nghiệp vụ không đụng DOM, dữ liệu không có luật, `core/business/services.js` là nơi duy nhất nối nghiệp vụ với dữ liệu. Nghiệp vụ là một lớp: tệp nghiệp vụ import nhau qua lát được (tiến độ chung đọc `readGame` của game, `weakReport` của weak); trình bày của một lát import `core/` và hàm của lát khác khi cần, không ai import vỏ trang.
- **Test phản chiếu cây:** `test/web/core/…`, `test/web/features/<tính năng>/…`; phủ 100% áp cho `core/business/`, `core/data/` và `features/*/business/`.
- **Mockup theo tính năng:** `docs/mockup/lms.html` chỉ còn khung trang, nạp script cổ điển (`<script src>`, không ES module, để vẫn mở được từ `file://`) mỗi tính năng một tệp `docs/mockup/js/<tính năng>.js`; sửa giao diện một trang là sửa tệp của trang đó. CSS của mockup tách thành các đoạn liền nhau theo đúng thứ tự cũ (`css/core.css`, `css/game.css` do `mockup-port.mjs` sinh, `css/play.css`, `css/friends.css`): thử chia theo từng tính năng thì đổi thứ tự cascade và ảnh của hơn 200 cảnh khác đi, nên chưa chia tiếp; khi chia, làm như `src/web/` (quy tắc chỉ tạo kiểu cho một trang mới vào tệp của trang, kèm so ảnh).

## Hệ quả

Thêm một nút ở Ôn tập chỉ đụng `features/study/` (và tệp mockup của Ôn tập). Thêm một trang mới là một thư mục mới cộng một dòng trong `features/index.js`. Hai người sửa hai tính năng không đụng cùng tệp. Đổi lại, vỏ trang có một hợp đồng nhỏ (các móc ghi trong `features/index.js`) phải giữ ổn định, và trang tải thêm vài tệp CSS nhỏ (đã lưu sẵn cho dùng không mạng).

## Xem lại khi

Một móc của vỏ trang chỉ một tính năng dùng mà làm vỏ trang phức tạp, hoặc số lát vượt quá mức một danh sách đọc được.
