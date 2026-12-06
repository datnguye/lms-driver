# 20261206-8088. Học chung, chơi chung bằng link: Hỏi bạn câu này, Thi cùng đề, Đua cùng lượt

- Trạng thái: Đã giao
- Tác giả: chủ dự án (giao quyết khi vắng, 06/12/2026: *cố gắng làm sao để foster cái việc share câu hỏi, học chung, chơi chung*), Claude
- Mục đặc tả bị đụng: "Quyền riêng tư", "Kết quả", "Xem lại bài", "Ôn tập", "Học từ đầu", "Câu hay sai", "Chạy Bằng Lái" (màn hình hết lượt, Vì sao sai?), "Thử thách hằng ngày", "An toàn"; mục mới "Học chung, chơi chung", "Câu bạn gửi", "Thi cùng đề", "Đua cùng lượt"

## Vấn đề

Người học ôn một mình. Gặp câu khó muốn hỏi bạn thì phải chụp màn hình, và bạn nhận ảnh đã thấy luôn đáp án. Thi xong muốn rủ bạn cùng lớp thi thử *cùng một đề* để so điểm thì không có cách nào: mỗi người rút một đề khác. Chơi Chạy Bằng Lái được điểm cao muốn thách bạn thì bạn chạy câu khác, đường khác, so điểm không công bằng. Trang không có máy chủ và không được có ([0002](../decisions/0002-static-spa.md), [0004](../decisions/0004-progress-in-the-browser.md)), nên "cùng nhau" phải đi qua chính cái link người học gửi.

## Sự thật đã kiểm chứng

- `navigator.share({ title, text, url })` có trên Safari iOS, Chrome Android (bảng chia sẻ có Zalo, Messenger); máy tính phần lớn không có, nên cần chép link (`navigator.clipboard.writeText`, cần trang an toàn hay `localhost`), rồi hộp thoại hiện link để tự chép. Trang đã làm đúng chuỗi này ở **Rủ bạn ôn cùng** (`shareLink()` trong `presentation/app.js`).
- Id câu ở `lms-data`: `b` 1–600, `a1` các số của bộ 600 (module có `pool` có lỗ), nên id nào cũng viết được bằng 2 ký tự cơ số 36 (36² = 1296). Đề dài nhất (90 câu, luật mới của hạng kéo rơ moóc) là 180 ký tự; đề hạng B hiện nay 60 ký tự.
- Bộ luật `b` (`lms-data/b/module.json`): `tt12-2025` có `criticalFails` và lượt rút `critical` 1 câu, lượt rút chương bỏ câu điểm liệt; `tt108-2026` không có `criticalFails`, không có lượt rút `critical`. Nên câu điểm liệt **của đề** suy ra được từ id: bộ có `criticalFails` thì là các câu điểm liệt trong đề, không thì không có.
- Lượt chạy (`startRun` trong `business/game.js`) đã lặp lại được bằng `random` có hạt giống (Thử thách hằng ngày dùng `seeded('{id}:{ngày}:road')`), nhưng câu của lượt Chạy Bằng Lái rút theo câu hay sai của người chơi, nên bạn không rút lại được: link phải mang id câu, và hạt giống cho phần còn lại (đáp án hiện trên bảng, kế hoạch lái).
- Kế hoạch lái (`drawPlan(road, random, length)`) chỉ phụ thuộc đường trường của bộ luật và `random`, không phụ thuộc hộp số.

## Đề xuất

Một quyết định mới, [0026](../decisions/0026-link-mang-trang-thai.md): **link mang trạng thái**. Không máy chủ, không tài khoản; cái người học gửi chỉ là một link do người học tự bấm gửi, mang đúng thứ cần để bạn mở ra làm cùng (số câu, đề, hạt giống, điểm, tên tự gõ), không có tiến độ hay đáp án đã chọn.

1. **Hỏi bạn câu này** (nút có icon, chữ ngắn *Hỏi bạn*) ở mọi chỗ một câu hiện ra với người học: **Xem lại bài**, **Ôn tập**, **Học từ đầu**, **Câu hay sai**, **Vì sao sai?** của trò chơi. Gửi link `#/m/<id>/q/<câu>` qua bảng chia sẻ của máy, hay chép link. Bạn mở link thấy trang **Câu bạn gửi**: chọn đáp án trước, rồi mới thấy đúng sai, giải thích, và lời mời thi thử một đề, chạy Chạy Bằng Lái, hỏi lại bạn khác.
2. **Thi cùng đề**: ở **Kết quả**, nút **Thách bạn** mở hộp thoại **Thách bạn** (tên hiện cho bạn bè, không bắt buộc) rồi gửi link `#/m/<id>/duel?…` mang bộ luật, các câu của đề theo thứ tự, điểm và thời gian của người gửi. Bạn mở link thấy ai thách, điểm bao nhiêu, rồi **Nhận lời thách** là thi đúng đề đó; trang kết quả của bạn có khung **So điểm** hai người, và nút **Thách bạn** để gửi điểm mình lại.
3. **Đua cùng lượt**: màn hình hết lượt của Chạy Bằng Lái có **Thách bạn**: link `#/m/<id>/race?…` mang bản đồ, bộ luật, câu của lượt, hạt giống, điểm và Điểm thi. Bạn mở link: màn hình bắt đầu nói ai thách, điểm bao nhiêu; chạy đúng các câu đó, cùng đáp án trên bảng, cùng đường; hết lượt thì so điểm. **Thử thách hằng ngày** có **Thách bạn** (trang thử thách khi đã tính điểm và màn hình hết lượt của lượt tính điểm): link `#/m/<id>/daily?…` mang ngày và điểm; trang thử thách của bạn hiện điểm người gửi, và hết lượt thì so điểm.
4. Mọi link được đọc như dữ liệu lạ: tham số sai, câu không có trong bộ, đề không khớp cấu trúc đề của bộ luật, điểm ngoài khoảng, tên quá dài hay có ký tự lạ → một dòng nói link không đọc được và đường đi tiếp, không lỗi, không chạy gì từ link. Tên cắt còn 20 ký tự, chỉ vào trang qua `esc()`.

## Thay đổi đặc tả

Trong `docs/agentic/spec.md`: mục mới **Học chung, chơi chung** (nút, chia sẻ, hộp thoại **Thách bạn**, định dạng link, kiểm tra link), **Câu bạn gửi**, **Thi cùng đề**, **Đua cùng lượt**; **Kết quả** thêm **Thách bạn** và khung **So điểm**; **Xem lại bài**, **Ôn tập**, **Học từ đầu**, **Câu hay sai**, **Vì sao sai?** thêm **Hỏi bạn câu này**; **Thử thách hằng ngày** thêm **Thách bạn** và dòng điểm của bạn bè; **Quyền riêng tư** và **An toàn** thêm link người học tự gửi; **Kiến trúc** thêm `business/challenge.js` và `presentation/friend-page.js`; **Chạy Bằng Lái**: lượt chạy có **hạt giống**.

## Test

- Unit `test/web/business/challenge.test.mjs`: gói và mở id, tên, link Thi cùng đề, Đua cùng lượt, Thử thách hằng ngày, từng kiểu link hỏng (bảng trường hợp), so điểm; `game.test.mjs`: cùng hạt giống và cùng câu thì cùng đáp án trên bảng và cùng kế hoạch lái, dù `random` của trang khác; `progress.test.mjs`: thi một đề cho sẵn, lần thi giữ điểm của bạn bè.
- E2E `test/e2e/friends.e2e.mjs`, ở 390 và 1440 px: người gửi bấm **Hỏi bạn** (chép link), bạn mở link ở trình duyệt mới, chọn đáp án, thấy kết quả và lời mời; người gửi thi xong bấm **Thách bạn**, bạn mở link, **Nhận lời thách**, nộp, thấy **So điểm**; link bị sửa (câu lạ, điểm lạ, tên có `<script>`) ra dòng báo, không lỗi trang; Đua cùng lượt: cùng câu, cùng đáp án trên bảng; Thử thách hằng ngày hiện điểm bạn bè.
- Mockup: các kịch bản *Câu bạn gửi* (chưa chọn, đúng, sai, link hỏng), *Thách bạn* (hộp thoại), *Thi cùng đề* (lời thách, link hỏng, so điểm thắng, thua), *Đua cùng lượt* (bắt đầu, hết lượt), *Thử thách hằng ngày: điểm của bạn bè*, nút **Hỏi bạn** ở xem lại bài, ôn tập, câu hay sai.

## Ngoài phạm vi

- Bảng xếp hạng, nhóm học, bạn bè lưu trên máy chủ: cần máy chủ ([0002](../decisions/0002-static-spa.md)).
- Ảnh xem trước riêng cho từng link: link là `#…` của trang chính nên Zalo hay Facebook hiện ảnh và chữ chung của trang.
- Chống gian lận điểm trong link: điểm là lời người gửi tự khai; trang chỉ kiểm tra nó nằm trong khoảng có thể.

## Câu hỏi mở

Không.
