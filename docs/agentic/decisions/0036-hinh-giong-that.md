# 0036. Làm hình bài học giống thật bằng ánh sáng và chất liệu tự vẽ

- Trạng thái: Chấp nhận
- Ngày: 2026-12-29

## Bối cảnh

Chủ dự án (29/12/2026) gửi một video ngắn: cùng một đoàn tàu, từ khối màu phẳng thành cảnh như thật nhờ sáu lớp: nhân bản cảnh vật, chất liệu bề mặt, phản chiếu, đèn phát sáng, luồng sáng trong không khí và chỉnh màu. Yêu cầu: các bài **Học bằng hình** giống thật và sinh động hơn.

Hình của [0033](0033-bai-hoc-hinh-ve-svg.md) là màu phẳng, nhảy bước 20 lần một giây. Video dùng 3D; 3D cần thư viện nặng hoặc bộ vẽ thứ hai cạnh SVG, còn trang không build ([0002](0002-static-spa.md)), chạy khi mất mạng ([0018](0018-dung-khong-mang.md)) và phần lớn xem trên điện thoại. Ảnh chụp thật thì không kéo được theo trạng thái và phải xin quyền từng ảnh.

Đã đo trên Chromium giả lập điện thoại 390 px, chậm CPU 4 lần: năm bài nặng nhất chạy 59 tới 61 khung hình một giây.

## Quyết định

- **Vẫn là SVG do mã vẽ**, một bộ hình; đem sáu lớp đó vào: cây, mây, vạch lặp lại từ vài mẫu; chất liệu mặt đường, cỏ, đá, bê tông; nước và đường ướt; đèn phanh, xi nhan, đèn báo có quầng sáng; đèn pha, sương, mưa; lớp chỉnh màu phủ cả cảnh.
- **Chất liệu vẽ một lần lúc mở phần này** (`paint.js`, canvas, ngẫu nhiên có seed), không tải tệp nào. `style.css` gọi bằng `url(#p-…)` và luôn kèm màu trơn dự phòng.
- **Không dùng bộ lọc SVG** (`filter`): vẽ lại mỗi khung hình thì điện thoại không kịp. Bóng và quầng sáng là dải màu.
- **Cảnh vật không mang nghĩa.** Thứ người học cần đọc (biển, đèn, vạch, xe, chữ) nằm trên cảnh và không bị che.
- **Hoạt ảnh tự chạy chỉ chạy khi hình "đang thức"** (5 giây sau một thay đổi, hoặc trong lúc **Cho chạy**), và nối tiếp đúng nhịp khi hình được vẽ lại.

## Hệ quả

- 35 hình của mọi hạng đổi cùng lúc vì dùng chung nét vẽ.
- Vẫn là nhìn từ trên hay nhìn ngang, không xoay được góc nhìn như 3D.
- Hình mới phải dùng nét vẽ chung (`tube`, `lit`, `wheel`, `sideCar`, `carBody`) để cùng một ánh sáng.

## Xem lại khi

Người học cần xoay góc nhìn mới hiểu, hay máy phổ biến không còn giữ được 30 khung hình một giây.
