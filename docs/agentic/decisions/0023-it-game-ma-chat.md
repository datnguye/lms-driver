# 0023. Ít trò chơi mà chất: bỏ Ghép biển báo và Sa hình mini (thay một phần 0021)

- Trạng thái: Chấp nhận, thay một phần bởi [0031](0031-cau-bien-bao-tu-soan.md) (câu của trò chơi)
- Ngày: 2026-12-06

## Bối cảnh

Chủ dự án quyết (06/12/2026): *ít game mà chất*. Trang **Trò chơi** có năm thẻ, nhưng chỉ **Chạy Bằng Lái** và **Thử thách hằng ngày** ôn đúng thứ người học sẽ gặp ở bài thi lý thuyết: câu chính thức, nguyên văn, và mỗi lần chọn **Đúng** là một lần **luyện lại** ([0022](0022-cong-dung-sai.md)). **Ghép biển báo** chỉ dùng được ở module đủ câu biển báo có hình, không ghi câu trả lời nào, và trùng việc với bản đồ *Đại lộ biển báo* của Chạy Bằng Lái. **Sa hình mini** là trò lái tay trên sơ đồ 2D, phải thu hẹp [0012](0012-sa-hinh-on-bang-the-bai.md) và [0020](0020-xe-may-chay.md) để tồn tại ([0021](0021-game-chay-bang-lai.md)), không vào tiến độ sa hình, mà vẫn tốn một bộ luật chấm riêng, một trang canvas, một bộ CSS và hai hành trình E2E phải giữ. Hai trò này chiếm gần 1.000 dòng code và mockup mà không đưa người học tới gần ngày thi hơn.

## Quyết định

- **Bỏ hẳn** **Ghép biển báo** (`#/m/<id>/signs`, `business/sign-match.js`, `presentation/sign-match-page.js`, `assets/sign-match.css`) và **Sa hình mini** (`#/m/<id>/ride`, `business/ride-sim.js`, `presentation/ride-page.js`, `assets/ride.css`), cùng thẻ của chúng ở trang **Trò chơi**, kịch bản mockup, kiểm thử và hành trình E2E. **Trò chơi** còn **Chạy Bằng Lái**, **Thử thách hằng ngày** và **Gara**.
- **Đường dẫn cũ** `#/m/<id>/signs` và `#/m/<id>/ride` mở trang module, như mọi phần lạ sau `#/m/<id>/`; không thêm luật chuyển hướng riêng.
- **Dữ liệu cũ** ([0004](0004-progress-in-the-browser.md)): `readGame` bỏ qua khóa con `signs` và `ride` của `lms:<id>:game`, không báo lỗi; chúng mất ở lần ghi sau. Tệp sao lưu cũ có hai khóa con đó vẫn khôi phục được, hai khóa đó bị bỏ.
- **Gara** không có điều kiện mở nào dựa vào hai trò này (chưa từng có), nên không đổi.
- **Thu hẹp 0012 và 0020 của [0021](0021-game-chay-bang-lai.md) không còn**: không trang nào cho người học đánh lái hay chấm lỗi lái trên sơ đồ; mọi trang sa hình giữ đúng 0012 và 0020.
- Tên **Ghép biển báo**, **Sa hình mini**, **Cặp biển báo**, **Lượt lái** vào **Thuật ngữ đã bỏ** của ontology, để `npm run check` giữ chúng khỏi `src/` và `docs/mockup/`.

## Hệ quả

Ít trang, ít luật, ít thứ phải giữ: mọi trò chơi còn lại đều ôn câu chính thức và góp vào **Câu hay sai**. Mất hai trò vui cho ai thích lật thẻ hay lái thử; kỷ lục của chúng trong trình duyệt không còn hiện ở đâu. Một trò mới phải chứng minh nó ôn được thứ bài thi hỏi, không chỉ vui.

## Xem lại khi

Người học hỏi lại một trò ôn biển báo bằng hình hay một trò lái sa hình, hoặc có cách ôn sa hình bằng trò chơi mà góp được vào tiến độ sa hình.
