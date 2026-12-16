# 0024. Đường trường trong trò chơi chấm bằng bảng lỗi nguyên văn của bộ luật, luật trò chơi ghi rõ

- Trạng thái: Chấp nhận, thay một phần bởi [0031](0031-cau-bien-bao-tu-soan.md) (câu của trò chơi)
- Ngày: 2026-12-06

## Bối cảnh

Chủ dự án quyết (06/12/2026, giao toàn quyền khi vắng): **Chạy Bằng Lái** thành bài lái đường trường. Sát hạch viên ra lệnh, tình huống giao thông tới, người học phản ứng đúng lúc; **Điểm thi** 100 thay ba **mũ bảo hiểm**; mỗi lỗi trừ đúng số điểm, mang đúng chữ của bảng lỗi theo bộ luật đang luyện; hết khi dưới điểm đạt hay bị đình chỉ, như thi thật. Câu Đúng/Sai vẫn nằm giữa các đoạn lái.

Đã kiểm, đọc nguyên văn các văn bản tải về:

- Thông tư 12/2025/TT-BCA (thi tới 28/02/2027): hạng B, C1, C, D1, D2, D ở Phụ lục IV mục C.II, thang 100, đạt từ 80, bốn bài xuất phát, tăng số, giảm số, kết thúc, cửa sổ 15 m, 100 m, 5 m. Hạng BE, D1E, D2E, DE ở Phụ lục V và C1E, CE ở Phụ lục VI mục C.II: cùng một bảng, **thang 20, đạt từ 15**, lỗi trừ 2, vi phạm quy tắc giao thông trừ 5.
- Thông tư 108/2026/TT-BCA (thi từ 01/03/2027): hạng B tới D ở Phụ lục III mục B.4, 12 bài, mỗi bài một bảng lỗi riêng; hạng BE, D1E, D2E, DE ở Phụ lục IV và C1E, CE ở Phụ lục V mục B.II, một bảng chung; mọi hạng thang 100, đạt từ 80.
- Hạng A1, A (Phụ lục II của Thông tư 12, Phụ lục I của Thông tư 108) và B1 (Phụ lục III của Thông tư 12) chỉ thi trong hình, không thi đường trường.
- Văn bản có những điều không cho con số (khoảng mét của lệnh rẽ, dừng; *giảm tốc độ về mức an toàn*) và những điều trang không mô phỏng được (chết máy khi không có côn, vòng tua, rung giật, quan sát gương).

[0003](0003-modules-are-folders.md) nói luật thi là dữ liệu; [0005](0005-official-question-bank.md) giữ chữ của văn bản nguyên văn; [0010](0010-three-layers.md) đặt luật trong `business/` không DOM; [0021](0021-game-chay-bang-lai.md) đặt trò chơi trong canvas tự vẽ.

## Quyết định

- **Bảng lỗi là dữ liệu**: mỗi bộ luật thi của hạng có thi đường trường mang `road` (thang, điểm đạt, lệnh, tình huống, lỗi, nguồn) trong `module.json`. Chữ của lỗi chép nguyên văn từ văn bản; đình chỉ ghi `"stop"`. Code chỉ biết *điều chấm* (`check`) và đọc lỗi theo lệnh hay tình huống; không con số của văn bản nào nằm trong code.
- **Luật trò chơi ở code, ghi rõ**: con số văn bản không cho (tốc độ mỗi số, khoảng 80 m của lệnh, tình huống hiện 60 m trước vạch, chờ 4 giây, 1,5 giây cho *hai làn cùng lúc*, *giảm tốc* là phanh hay chậm 5 km/h) là hằng trong `business/road-test.js`, đặc tả gọi là luật trò chơi. Đường của hạng A1, A, B1 là của trò chơi, mọi lỗi ghi *(luật trò chơi)*.
- **Chỉ chấm điều mô phỏng được**: lỗi văn bản có mà trò chơi không mô phỏng thì không có trong `road` (đặc tả liệt kê); thêm sau là thêm dữ liệu và một `check`.
- **Lõi trước, trang sau**: `business/road-test.js` (xe, kế hoạch lái, chấm, Điểm thi) và `vehicleOf()` xong và phủ 100% trước khi trang đổi; phần nhìn thấy đi qua mockup như mọi thay đổi người học thấy. Cổng Đúng/Sai nối bằng `theoryFault()`: sai trừ 5% thang, sai câu điểm liệt hết lượt.
- **Xe theo hạng từ dữ liệu**: loại xe là nhóm của hạng trong `classes.json`; Gara có mẫu xe theo loại, trang phục và vệt đường dùng chung.

- **Bước trang** (chủ dự án giao quyết khi vắng, 06/12/2026):
  - Cổng Đúng/Sai mở sau mỗi lệnh hay tình huống xong, khi không còn gì đang diễn ra; trong lúc cổng mở **xe đứng yên** (quãng đường, lệnh không trôi), nên không lệnh nào chồng lên câu hỏi và **Chờ tôi đọc xong** chỉ còn là bỏ thời gian đọc.
  - **Vật trên đường** (ổ gà, nón, can xăng) bỏ: né vật phải đổi làn, mà đổi làn không xi nhan là lỗi; chúng đánh nhau với bài lái. Điểm trò chơi thêm +50 cho mỗi lệnh, tình huống xong sạch.
  - Một lượt tối đa 12 câu (bản đồ về đích ở 10 câu đúng) để lượt lái dài vừa phải (khoảng 2 km); Thử thách hằng ngày giữ 20 câu, lượt lái **luyện tập**: lỗi vẫn trừ nhưng không hết sớm.
  - Hộp số chọn ở màn hình bắt đầu, chung với **Xe bạn thi** của sa hình; mọi hạng có số đều được chọn số tự động.
  - Trang phục chỉ có ở xe máy; xe khác có mẫu xe và vệt đường.
  - Lệnh đọc to bằng giọng tiếng Việt của trình duyệt khi có, không thì tiếng chuông; lần đầu mỗi loại lệnh có một dòng hướng dẫn bằng tên nút.

- **Bước chơi thử** (chủ dự án giao quyết khi vắng, 06/12/2026, sau một buổi chơi thử độc lập: đề xuất 20261206-3c21 (đã gộp vào đặc tả)):
  - **Về đích chốt Điểm thi**: kết quả bài thi của lượt là cuối cùng ở câu về đích; đường thưởng 300 m không trừ gì, chỉ cộng điểm. Lý do: thắng rồi mà thành trượt vì một lỗi trên đoạn ăn mừng là phạt người chơi giỏi; đoạn đó để vui, có lối ra rõ.
  - **Nguyên nhân** cạnh chữ nguyên văn: chữ luật (*Vi phạm quy tắc giao thông đường bộ*) giữ nguyên văn, nhưng người học cần biết mình làm sai gì; nguyên nhân là lời của trò chơi theo `check`, không thay chữ của văn bản.
  - **Sạch cần phản ứng, không thêm lỗi thi**: bảng không có lỗi giảm tốc ở xe ngược chiều (Thông tư 12) thì không trừ, nhưng không phanh nhẹ, không về làn phải thì không có +50. Học được phản xạ mà không bịa luật.
  - **Thời gian để tắt xi nhan**: lỗi `signalOff` chấm 20 m sau khoảng xuất phát; chấm ngay ở mét 15 là không cho người học kịp làm.
  - **Cổng chưa chọn**: không chọn thì không phải chọn **Đúng**; hết giờ là câu sai, không lưu lần luyện (lần luyện chỉ ghi điều người học thật sự chọn).
  - **Nhịp**: khoảng giữa các bài ngắn lại, kế hoạch vừa số cổng, một phần ba tình huống **bất ngờ** (45 m: vẫn đủ 2 giây phản xạ và phanh ở 50 km/h).
  - **Hướng dẫn hai lần** mỗi loại thay cho một lần: người chơi thử thấy dòng hướng dẫn biến mất mà chưa kịp đọc.
  - **Lệnh kết thúc báo trước 50 m** (bong bóng *sắp tới*): văn bản cho 5 m để bật xi nhan phải, ở 30 km/h là 0,6 giây, ngắn hơn phản xạ người; xi nhan bật trước khi có lệnh vẫn tính.
  - **Số sàn chỉ xuất phát ở số 1, 2** (luật trò chơi, vì không mô phỏng chết máy): trước đây xuất phát ở số 5 không bị gì; bong bóng nhắc *Bấm Số − về số 1 rồi Số + để chạy.*

## Hệ quả

- Khi thông tư đổi bảng lỗi, chỉ dữ liệu đổi; `npm test` kiểm mọi `road` thật và mỗi lỗi của mỗi bảng có một kịch bản test làm nó xảy ra.
- Lượt chơi không phải bài thi đầy đủ: thiếu những lỗi không mô phỏng, khoảng mét và tốc độ là của trò chơi. Trang không được nói người học *đạt đường trường*; chỉ nói Điểm thi của lượt chơi.
- Bị cấm: viết cứng số điểm, chữ của lỗi hay điểm đạt của văn bản trong code; diễn đạt lại chữ của lỗi; đưa luật trò chơi tới người học mà không ghi *(luật trò chơi)*.

## Xem lại khi

Có thông tư mới về sát hạch đường trường, hay trò chơi mô phỏng thêm (côn, vòng tua, quan sát) để chấm những lỗi đang bỏ.
