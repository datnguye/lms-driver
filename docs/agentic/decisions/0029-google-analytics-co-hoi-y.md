# 0029. Đếm lượt truy cập bằng Google Analytics, chỉ sau khi người học đồng ý

- Trạng thái: Chấp nhận (thu hẹp [0002](0002-static-spa.md) và [0026](0026-link-mang-trang-thai.md): mở link bạn bè thì Google nhận địa chỉ trang đã cắt, không tên hay điểm; thay một phần [0011](0011-adsense-with-consent.md): một **Hộp hỏi ý** chung thay ba nút chọn quảng cáo)
- Ngày: 2026-12-07

## Bối cảnh

Chủ trang muốn biết bao nhiêu người dùng trang và trang nào được mở. Trang không có máy chủ ([0002](0002-static-spa.md)), nên không có nhật ký truy cập để đếm. Google Analytics 4 (`gtag.js`) đặt cookie `_ga` và gửi URL, thông tin máy cho Google; Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 không nhận im lặng là đồng ý ([0011](0011-adsense-with-consent.md)). Chủ trang chọn một hộp hỏi ý có **Chấp nhận** và **Quản lý cài đặt** với ô đánh dấu từng dịch vụ; `gtag.js` chỉ được chèn khi lựa chọn đã lưu có `analytics`, không Consent Mode. Link mang trạng thái ([0026](0026-link-mang-trang-thai.md)) có tên người học tự gõ và điểm trong phần sau `?` của hash.

## Quyết định

- Bật bằng `config.json` › `analytics` (mã đo lường GA4 `G-…`); `null` là không tải gì của Google cho thống kê.
- Một **Hộp hỏi ý** chung cho thống kê và quảng cáo; **Từ chối** cùng cỡ, cùng mức nổi bật với **Chấp nhận** ngay ở lớp đầu (giữ điều *không bị giấu* của 0011).
- **Hộp hỏi ý** là hộp thoại chặn, làm tối trang (chủ trang chọn, thay cho thanh nằm trong trang mà người học cuộn qua là khuất): chưa chọn thì không dùng được trang, trừ trang thi, xem lại bài, diễn tập và **Trò chơi**, nơi hộp không hiện.
- Chưa chọn, hay đã từ chối thống kê: không tải `gtag.js`, không gửi gì. Không Consent Mode, không ping không cookie.
- Đồng ý: tải `https://www.googletagmanager.com/gtag/js?id=<mã>` một lần, tắt Google signals và tín hiệu cá nhân hóa quảng cáo của Analytics, đặt `page_location` (địa chỉ đã bỏ mọi thứ sau `?` của hash) cho mọi lần gửi, kể cả sự kiện gtag tự gửi, và tự gửi `page_view` mỗi lần đổi trang. Không sự kiện nào của trang ngoài `page_view`; Google chỉ thêm `scroll`: không đáp án, điểm, tiến độ, tên.
- *Enhanced measurement* của luồng dữ liệu GA4 chỉ bật **Scrolls** (chủ trang chọn, 2026-12-08: biết người học có đọc hết trang không; sự kiện không mang gì ngoài địa chỉ đã cắt). Mọi mục khác tắt: *Outbound clicks* gửi nguyên link (link **Hỏi Google** mang câu và đáp án), *Page changes based on browser history events* gửi địa chỉ đầy đủ kèm phần sau `?`, *Site search*, *Form interactions*, *Video engagement*, *File downloads* không thu được gì có ích ở trang này.
- Trong **Quản lý cài đặt**, lần đầu các ô đã tích sẵn, theo chủ trang chọn. Đồng ý vẫn là một hành động: người học phải bấm **Chấp nhận** hay **Lưu lựa chọn**; **Từ chối** ngang hàng ở cả hai lớp; im lặng (không bấm) thì không tải gì.
- Rút đồng ý thì tải lại trang, như 0011, vì script đã chạy không gỡ ra được.

## Hệ quả

Chủ trang thấy lượt truy cập theo trang trong Google Analytics; số đếm chỉ gồm người đồng ý, nên thấp hơn thực tế. Người vào từ Google để đọc một câu phải chọn trước khi đọc; Google không phạt hộp hỏi ý về cookie do luật yêu cầu. Thêm một bên thứ ba chạy trong trang (sau khi đồng ý) và một miền từ xa. Lựa chọn cũ dạng `{ choice }` không còn đọc được: người học được hỏi lại một lần.

## Xem lại khi

Luật sư kết luận ô tích sẵn không phải đồng ý hợp lệ theo Luật 91/2025 (bỏ tích lần đầu), số người đồng ý quá thấp để số đếm có nghĩa, Google đổi cách GA4 xử lý trang hash, hoặc có lưu lượng đáng kể từ EEA cần CMP được chứng nhận.
