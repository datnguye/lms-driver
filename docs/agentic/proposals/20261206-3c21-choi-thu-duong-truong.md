# 20261206-3c21. Chạy Bằng Lái sau buổi chơi thử: chốt Điểm thi ở đích, lỗi có lời dễ hiểu, phản xạ thật, nhịp nhanh hơn

- Trạng thái: Đã giao
- Tác giả: chủ dự án (giao quyết khi vắng, 06/12/2026), Claude
- Mục đặc tả bị đụng: "Chạy Bằng Lái", "Đường trường trong trò chơi", "Thử thách hằng ngày", "Gara"

## Vấn đề

Một người chơi thử độc lập chấm Vui 5, Chỉn chu 8, Học được 5, Rõ ràng 6. Lượt đã về đích vẫn thành *trượt* vì một lỗi trên đường thưởng; hạng E bị trừ lỗi *không tắt xi nhan trái* ngay ở mét 15 rồi nút xi nhan cho lần rẽ sau lại tắt đúng cái xi nhan đó; lỗi chỉ hiện chữ luật (*Vi phạm quy tắc giao thông đường bộ*) nên không biết mình sai gì; *xe đi ngược chiều* không cần làm gì vẫn +50; đường trống 10–25 giây, một lượt hơn ba phút; cổng tự chọn **Đúng** khi hết giờ và lưu thành một lần luyện; màn hình bắt đầu dài hai màn hình rưỡi trên điện thoại.

## Sự thật đã kiểm chứng

- Bảng lỗi trong `lms-data` (đã đối chiếu ở [0024](../decisions/0024-duong-truong-trong-tro-choi.md)): `signalOff` chỉ có ở hạng E (Thông tư 12, 108) — hạng B không bị trừ khi quên tắt xi nhan là đúng bảng; `oncoming` `slow` chỉ có ở Thông tư 108 hạng B tới D; Thông tư 12 hạng B tới D không có bài rẽ, chuyển làn, vượt xe, dừng khi nguy hiểm (nên lượt Thông tư 12 không bao giờ có các lệnh đó).
- CI: `test/e2e/daily.e2e.mjs` được 65/100 thay vì 80 vì đồng hồ giả của Playwright (`clock.install`) vẫn trôi theo giờ thật giữa các bước `runFor`.

## Đề xuất

Luật trò chơi mới, ghi ở [0024](../decisions/0024-duong-truong-trong-tro-choi.md) (*Bước chơi thử*):

- **Về đích chốt Điểm thi**: câu đúng làm lượt đủ mốc thì kết quả bài thi của lượt là cuối cùng (Điểm thi giữ nguyên, *đạt*). **Đường thưởng** không trừ gì (lỗi, câu sai, câu điểm liệt), chỉ cộng điểm trò chơi, dài 300 m (hàng trên đếm ngược), rồi lượt hết; **Dừng chạy** trên đường thưởng vẫn giữ kết quả.
- **Lỗi có lời dễ hiểu**: mỗi lỗi trong nhật ký có thêm **nguyên nhân** (`cause`, lời của trò chơi: *Vượt đèn đỏ*, *Không dừng cho người đi bộ*, *Đổi làn không xi nhan*…) hiện trong dòng nổi (*−10 Vượt đèn đỏ*), lời đọc và **Vì sao trừ điểm?** cạnh chữ nguyên văn.
- **Xi nhan**: lỗi `signalOff` chấm sau 20 m quá khoảng của lệnh xuất phát; hướng dẫn xuất phát nhắc tắt xi nhan khi đã vào làn; bong bóng ghi *Xi nhan ◁ đang bật* khi xi nhan bật.
- **Phản xạ thật**: lệnh, tình huống chỉ *sạch* (+50) khi không lỗi **và** đã làm điều bong bóng nhắc (xe ngược chiều: giảm tốc và ở làn phải; rẽ: giảm tốc); không thêm lỗi thi nào. Ở bộ luật có vượt xe, xe ngược chiều tới ngay sau lệnh vượt xe ở vòng đầu.
- **Nhịp**: khoảng cách giữa các bài ngắn lại (đầu 50 m, rồi 110 m giảm 4 m mỗi lần tới 80 m, cộng 0–20 m); kế hoạch chỉ dài vừa số cổng (ít nhất một vòng đủ mọi bài); lệnh kết thúc thêm 60 m sau, để báo trước; một phần ba người đi bộ, đường nhánh, xe ngược chiều tới **bất ngờ**: hiện 45 m trước vạch, không thấy trước (đủ 2 giây phản xạ và phanh ở 50 km/h).
- **Cổng**: dòng kết quả *✓ Chính xác +{điểm}*, *✕ Chưa đúng, …*; cổng bắt đầu **chưa chọn**: hết giờ mà chưa chọn là câu sai (*✕ Hết giờ, …*), không lưu lần luyện; **Đi ngay** chỉ khi đã chọn.
- **Nhỏ**: lệnh xuất phát đếm *còn {s} giây* khi xe chưa rời vạch; hết lượt *Đình chỉ* không lặp chữ, ô Điểm thi không tô màu khi đình chỉ hay hết lượt vì câu điểm liệt; hướng dẫn hiện hai lần đầu mỗi loại; màn hình bắt đầu một câu + nút lớn, luật trong **Luật chơi** (gập), dòng bàn phím chỉ khi con trỏ chính là chuột, không chữ phím trên nút khi cảm ứng; bảng đồng hồ mờ đi khi xe đứng ở cổng; số sàn chỉ xuất phát ở số 1, 2 (số cao hơn: xe không chạy, lời nhắc); *✓ Điểm cao nhất* thay *✓ Kỷ lục mới* khi lượt trượt, đình chỉ hay hết vì câu điểm liệt; màn hình bắt đầu ghi *thang {thang}, đạt từ {điểm đạt}*.
- **Lệnh kết thúc báo trước**: 50 m trước lệnh kết thúc, bong bóng *Sát hạch viên · sắp tới* **Kết thúc** *sau {m} m*, *Chuẩn bị bật xi nhan ▷ ngay khi có lệnh.* (5 m của văn bản ngắn hơn phản xạ).
- **Gara**: hình xem trước của xe dài thu nhỏ cho thấy vệt; vệt khói vẽ lại.

## Thay đổi đặc tả

Các mục **Chạy Bằng Lái**, **Đường trường trong trò chơi**, **Thử thách hằng ngày** trong `docs/agentic/spec.md` (sửa tại chỗ, đánh dấu bằng các câu ở trên).

## Test

- Unit `road-test.test.mjs`: `cause` của mọi lỗi; `signalOff` sau 20 m; khóa (`lock`) không trừ gì; xuất phát số cao; kế hoạch (độ dài, vòng đầu đủ, bất ngờ, vượt xe rồi xe ngược chiều); sạch cần phản ứng. `game.test.mjs`: chốt ở đích và 300 m đường thưởng, cổng chưa chọn, hết giờ không lưu, cổng thừa ở cuối.
- E2E `game.e2e.mjs`, `daily.e2e.mjs`: đồng hồ giả dừng từ lúc mở trang, mọi thời gian trò chơi chạy bằng `runFor`; lượt về đích rồi phạm lỗi vẫn *Về đích!* đạt; dòng nổi có nguyên nhân; cổng hết giờ không lưu.
- Mockup: kịch bản lỗi có nguyên nhân, lệnh xong sạch, đường thưởng, màn hình bắt đầu gọn.

## Ngoài phạm vi

- Lỗi thi mới cho điều bảng không có (xe ngược chiều ở Thông tư 12 vẫn chỉ có lỗi gây tai nạn).
- Lệnh rẽ, vượt xe ở Thông tư 12 hạng B tới D: văn bản không có.
