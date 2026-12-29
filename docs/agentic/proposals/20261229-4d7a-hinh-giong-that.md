# 20261229-4d7a. Hình bài học giống thật, chuyển động liền mạch

- Trạng thái: Đã giao
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Học bằng hình"

## Vấn đề

Hình của 35 bài đúng nhưng phẳng như biểu đồ: xe là hộp màu, đường là dải xám, đổi bước thì hình nhảy cóc. Người học khó nối với đường ngoài đời, và chẳng ai rủ nhau xem một cái hộp màu đỏ.

## Sự thật đã kiểm chứng

- Video tham khảo của chủ dự án: sáu lớp biến một cảnh phẳng thành giống thật (xem [0036](../decisions/0036-hinh-giong-that.md)).
- Chromium 390 px, chậm CPU 4 lần, bài 3, 13, 19, 24, 25: 59 tới 61 khung hình một giây khi **Cho chạy**.
- WCAG 2.2.2: chuyển động tự chạy quá 5 giây phải dừng được.

## Đề xuất

- Ánh sáng, chất liệu, cảnh vật và đèn cho mọi hình; nghĩa, chữ, ô kết quả và luật giữ nguyên.
- Đổi bước hay đoán thì hình đi dần tới trạng thái mới; chữ đổi ngay.
- **Cho chạy** mượt theo khung hình của máy.

## Thay đổi đặc tả

Mục **Học bằng hình**: *Hình giống thật*, *Chuyển trạng thái*, câu về hoạt ảnh tự chạy.

## Test

- Unit: `glideStep`, `playStep` theo thời gian, số trên thanh kéo làm tròn (`visual.test.mjs`); mọi chất liệu mà `style.css` gọi đều được vẽ, mọi trạng thái vẽ được (`figures.test.mjs`).
- E2E: chữ đổi trước, hình tới sau; hết 5 giây thì đứng yên; giảm chuyển động thì tới thẳng; rời bài khi đang chạy không lỗi.
- Mockup: `mockup-port.mjs` sinh lại từ mã của trang.

## Ngoài phạm vi

- 3D, ảnh chụp, âm thanh.

## Câu hỏi mở

Không.
