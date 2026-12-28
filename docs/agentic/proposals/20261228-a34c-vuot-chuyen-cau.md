# 20261228-a34c. Vuốt ngang để chuyển câu khi thi

- Trạng thái: Đã giao
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Thi"

## Vấn đề

Thi thử trên điện thoại, người học phải với ngón tay xuống **←** **→** ở đáy cho cả 30 câu, trong khi thói quen là vuốt. Ngón cái cũng cần được nghỉ thi.

## Sự thật đã kiểm chứng

- `→` `←` và hai nút đều đi qua `move()` của lát `exam`; vuốt dùng lại đúng đường đó nên lưu đề, đọc số câu và hết giờ không đổi.
- Chromium giả lập cảm ứng (e2e, sự kiện chạm qua CDP): vuốt trên đáp án không chọn đáp án đó.

## Đề xuất

Vuốt sang trái trên khung câu hỏi là **Câu sau**, sang phải là **Câu trước**. Hai nút, dải số câu và phím tắt giữ nguyên, nên không ai bắt buộc phải vuốt (WCAG 2.5.1).

## Thay đổi đặc tả

Gạch đầu dòng **Vuốt ngang** ở mục "Thi", cùng commit.

## Test

- `test/web/features/exam/business/swipe.test.mjs`: hướng, quãng ngắn, cuộn dọc, mép màn hình.
- `test/e2e/exam.e2e.mjs`: vuốt qua lại trên điện thoại, câu đầu, cuộn dọc, hai ngón, không chọn nhầm đáp án.
- Mockup: trang thi trong `docs/mockup/lms.html` vuốt được, hình không đổi.

## Ngoài phạm vi

- **Xem lại bài**, **Câu hay sai** và các trang học khác.
- Hoạt ảnh trượt câu theo ngón tay.
