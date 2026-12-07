# 0026. Học chung, chơi chung bằng link mang trạng thái, không máy chủ

- Trạng thái: Chấp nhận, thu hẹp bởi [0029](0029-google-analytics-co-hoi-y.md)
- Ngày: 2026-12-06

## Bối cảnh

Chủ dự án muốn người học hỏi nhau câu khó, thi cùng một đề và đua cùng một lượt chơi. Trang là SPA tĩnh ([0002](0002-static-spa.md)), tiến độ chỉ ở trong trình duyệt ([0004](0004-progress-in-the-browser.md)), không tài khoản. Một bảng xếp hạng hay phòng thi chung cần máy chủ lưu điểm và danh tính: trái hai quyết định đó. Nhưng mọi thứ cần để làm *cùng* đã nằm trong dữ liệu công khai: id câu của bộ chính thức, cấu trúc đề của bộ luật, và `random` có hạt giống của trò chơi (Thử thách hằng ngày đã cho mọi người cùng 20 câu bằng hạt giống). Đề hạng B 30 câu viết được trong 60 ký tự (id cơ số 36, 2 ký tự mỗi câu).

## Quyết định

- **Link mang trạng thái.** Học chung, chơi chung chỉ đi qua link `#/m/<id>/…` của chính trang, do người học tự bấm gửi (bảng chia sẻ của máy, hay chép link): **Hỏi bạn câu này** mang số câu; **Thi cùng đề** mang bộ luật, các câu của đề theo thứ tự, điểm, thời gian; **Đua cùng lượt** mang bản đồ, bộ luật, câu của lượt, hạt giống, điểm, Điểm thi; **Thử thách hằng ngày** mang ngày và điểm. Kèm **tên** người học tự gõ, không bắt buộc, tối đa 20 ký tự, chỉ lưu trong trình duyệt (`lms:nick`, không vào bản sao lưu).
- Link không mang tiến độ, lịch sử hay đáp án đã chọn. Trang không gửi gì khi mở link; trang của bạn bè tự dựng lại đề, lượt chạy từ dữ liệu của chính nó.
- **Link là dữ liệu lạ.** Mọi tham số được kiểm ở lớp nghiệp vụ (`business/challenge.js`, hàm thuần): id phải có trong bộ, đề phải khớp từng lượt rút của bộ luật, câu của lượt chạy phải làm được cổng, điểm trong khoảng có thể; tên bỏ ký tự điều khiển, cắt 20 ký tự, chỉ vào HTML qua `esc()`. Link hỏng thì một dòng nói không đọc được, kèm đường đi tiếp; không bao giờ lỗi trang.
- Điểm trong link là lời người gửi tự khai, không chứng thực; trang không xếp hạng ai.

## Hệ quả

- Không thêm máy chủ, không thêm bên thứ ba, không thêm cookie; Zalo hay Facebook chỉ thấy link khi người học tự gửi qua đó.
- Bạn bè so điểm từng cặp, không có bảng xếp hạng chung. Sửa link để khai điểm cao hơn được: chấp nhận, vì không có gì để thắng ngoài trò vui.
- Đổi cách rút lượt chạy (`startRun`) hay bỏ câu khỏi bộ có thể làm link cũ không mở được: link cũ ra dòng báo, không sai lặng lẽ.
- Lượt chạy có **hạt giống** riêng cho phần đáp án trên bảng và kế hoạch lái, tách khỏi phần rút câu theo câu hay sai.

## Xem lại khi

Trang có máy chủ hay tài khoản cho việc khác, người học cần nhóm học nhiều người hơn từng cặp, hay link dài quá giới hạn của ứng dụng nhắn tin.
