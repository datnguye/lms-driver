# 20261227-9c4e. Học bằng hình cho mọi hạng

- Trạng thái: Đã giao
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Học bằng hình", "Module" (`visual`)

## Vấn đề

Học bằng hình mới có ở hạng B. Người học 14 hạng còn lại hỏi cùng những câu đó mà vẫn phải học thuộc chữ.

## Sự thật đã kiểm chứng

Đếm bằng lệnh `node` trên `lms-data`, ngày 27/12/2026:

- C1, C, D1, D2, D, BE, C1E, CE, D1E, D2E, DE đọc trọn bộ 600 câu của `b`: 35 bài đang có dùng được nguyên vẹn.
- `a1` có 250 câu, chữ trùng từng câu với bộ 600 nhưng đánh số riêng: 15 câu Kỹ thuật lái, 35 câu Thế sa hình. `a` đọc bộ của `a1`.
- `b1` dùng 300 câu của `b`, giữ số gốc: 15 câu Kỹ thuật lái, 2 câu Cấu tạo (266, 285), 35 câu Thế sa hình.

## Đề xuất

- Module có `bank` mà không có `visual` thì dùng bài của module gốc; không chép dữ liệu.
- `a1` có 16 bài, `b1` có 17 bài riêng trong `module.json`: dùng lại các hình đã có, lời bỏ phần chỉ dành cho ô tô (vô lăng, phanh chân, gài cầu) và chỉ nhắc câu của hạng mình. Câu về xe tay ga xuống dốc, điện thoại và nhiên liệu vào bài *Ga, phanh, gương và xe tay ga*.
- `ride` trong bài: *xe bạn* vẽ là mô tô hai bánh (`a1`) hay ba bánh (`b1`).

## Thay đổi đặc tả

Mục **Học bằng hình** và **Module**, cùng commit.

## Test

- Unit: module lấy bài của module gốc, trừ khi có câu ngoài `pool` (`catalog.test.mjs`); `ride` sai là lỗi (`visual.test.mjs`); ba bộ bài phủ đúng câu của mình, mọi trạng thái vẽ được (`figures.test.mjs`).
- E2E: cả 15 hạng vào được từ Lý thuyết; axe trên mọi bài của `b`, `a1`, `b1`.
- Mockup: kịch bản hạng C, từng bài của A1 và B1.

## Ngoài phạm vi

- Hình riêng cho mô tô ba bánh ở bài phanh (câu trong đề hỏi mô tô hai bánh); bài riêng về phanh hơi, rơ moóc (bộ câu không hỏi).

## Câu hỏi mở

Không.
