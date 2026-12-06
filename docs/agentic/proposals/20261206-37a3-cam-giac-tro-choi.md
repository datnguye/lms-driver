# 20261206-37a3. Cảm giác trò chơi: đường có xe, đường to hơn, phản hồi rõ, màn hình mở và kết thúc

- Trạng thái: Đã giao
- Tác giả: chủ dự án (*UI trò chơi chán quá, review kĩ nha*, giao quyết khi vắng, 06/12/2026), Claude
- Mục đặc tả bị đụng: "Chạy Bằng Lái" (Màn hình bắt đầu, Lượt lái, Lệnh và tình huống trên màn hình, Trong lúc chạy, Hình, Màn hình hết lượt), "Thử thách hằng ngày" (Trang)

## Vấn đề

Chủ dự án thấy giao diện trò chơi chán. Chơi thật (390×844 cảm ứng và 1440×900, hạng B theo TT12 và TT108, A1; ảnh `temp/shots/game-*` và lượt chơi ghi lại mỗi vài giây): giữa các lệnh, đường ba làn trống trơn, mấy giây liền khung hình gần như không đổi, nên năm phút lái thấy như không có gì xảy ra. Trên máy tính, mặt đường chỉ là một dải 168px giữa vùng chơi 735px, xe 28px. Lệnh xong sạch, lỗi, cổng đúng sai chỉ có một dòng chữ và tiếng bíp; rung 2 điểm ảnh; không rung máy. Hàng trên, bảng đồng hồ, thanh điều khiển trông như biểu mẫu. Màn hình bắt đầu là một trang biểu mẫu với hình xem trước nhỏ đứng yên; màn hình hết lượt là một bản báo cáo, không có gì kéo người chơi chạy lại. Thử thách hằng ngày để nút chạy dưới một đoạn chữ dài.

## Sự thật đã kiểm chứng

- `fitCanvas` (`presentation/game-art.js`) đòi canvas thấp ít nhất 240 điểm ảnh, nên ở 1440×900 (vùng chơi cao 660px) hệ số phóng chỉ là 2: đường 84 × 2 = 168px. Mục tiêu 128 × 200 cho hệ số 3 (đường 252px), điện thoại DPR 3 tăng khoảng 15%; xe đặt ở 70% chiều cao thì phía trước vẫn thấy khoảng 55 m (200 × 0,7 / 2,5).
- Chỉ ba tình huống có xe khác (xe ngược chiều, xe phải vượt, xe trên đường chính); không còn gì động trên mặt đường.
- `navigator.vibrate` có trên Chrome Android, không có trên Safari iOS: gọi khi có, không có thì thôi.
- Không phát hiện luật chơi nào làm giảm vui: không đổi luật, điểm, nhịp cổng.

## Đề xuất

1. **Xe cùng chiều** (thuật ngữ mới, trang trí, không phải luật, không bao giờ là lỗi): ô tô và xe máy cùng chiều tới từ phía sau (hay từ phía trước khi người học chạy nhanh hơn) và vượt qua ở một làn trống: không bao giờ ở làn của xe người học, làn của xe ngược chiều hay làn của xe phải vượt; làn của nó bị chiếm thì nó tránh sang làn trống gần nhất; giữ khoảng cách trong làn; dừng trước vạch của đèn tín hiệu, vạch người đi bộ, vạch nhường đường và nguy hiểm phía trước khi những cái đó chưa xong (đứng thì sáng đèn phanh), xong thì chạy tiếp. Màu riêng, không đỏ. Đứng yên khi cổng mở (như xe của người học). Rút bằng hạt giống riêng mỗi lượt, không dùng `random` của câu hỏi. **Giảm chuyển động**: không có.
2. **Đường to hơn**: canvas nhắm 128 × 200 điểm ảnh, xe ở 70% chiều cao vùng chơi.
3. **Phản hồi**: lỗi: khung đỏ quanh vùng chơi mờ dần trong 0,45 giây, rung mạnh hơn (3 điểm ảnh, 0,35 giây), rung máy ngắn ba nhịp; lệnh, tình huống xong sạch: hạt sáng quanh xe (10), rung máy rất ngắn; cổng đúng, sai: rung máy ngắn, dài; đổi số: số trên bảng đồng hồ nảy lên. Từ 25 km/h, vệt tốc độ mờ trong hai mép đường, dài theo tốc độ. **Giảm chuyển động**: không rung, không hạt, không vệt, không nảy; khung đỏ vẫn có (không chuyển động).
4. **Bong bóng lời**: mỗi lệnh, tình huống mới (và *sắp tới* của lệnh kết thúc) bật vào (trượt xuống, phóng nhẹ) với một vòng sáng quanh biểu tượng; còn từ 10 m trở xuống thì viền và số mét đỏ, số đập nhẹ. Giảm chuyển động: chỉ đổi màu.
5. **Hàng trên, bảng đồng hồ, thanh điều khiển**: Điểm thi và Điểm thành hai ô bo tròn cao cố định (không xuống dòng, không đổi cao); bảng đồng hồ là một dải tối như mặt đồng hồ xe ở cả hai giao diện sáng, tối (số to, ô số sáng vàng, xi nhan sáng); thanh điều khiển như tay cầm trò chơi: phím bo tròn có gờ dưới, lún xuống khi bấm, **Phanh** đỏ đặc.
6. **Màn hình bắt đầu**: hình xem trước lớn, cận cảnh xe (cả bề ngang, tỉ lệ 16:9, cao tối đa 240px trên điện thoại; 240–340px bên trái trên máy tính); có chuyển động thì xe chạy và lượn qua các làn, xe cùng chiều chạy qua (đứng yên khi giảm chuyển động); nút **Bắt đầu chạy** có gờ và sáng nhịp nhẹ.
7. **Màn hình hết lượt**: tiêu đề và dòng lý do trong một khung lớn: xanh khi về đích hay đạt, đỏ khi trượt, đình chỉ, sai câu điểm liệt, trung tính khi dừng; tiêu đề cỡ 2–2,75rem. Dưới các ô số, khi lượt không mở món nào và còn món khóa: **Món tiếp ở Gara**: *Món tiếp ở Gara: {tên} · {cách mở}* với thanh tiến độ *{có}/{cần}* như ở Gara; món tiếp là món khóa của loại xe của hạng còn thiếu ít nhất (theo tỉ lệ).
8. **Biểu tượng trước chữ** (chủ dự án thêm: *ưu tiên icon thay vì chữ cho mấy cái buttons, canh chuẩn UI vào*): năm phím của thanh điều khiển là biểu tượng nét riêng của trò chơi (ký hiệu bảng đồng hồ: mũi tên xi nhan, hai mũi tên số, vòng phanh có chấm than) với chữ nhỏ ngay dưới, cùng cỡ; nút lúc cần mở đầu bằng biểu tượng (dây an toàn, vòng phanh chữ P, hai tam giác lồng, biển tam giác trên chân, kèn, đèn pha có tia, mũi tên); xi nhan trên bảng đồng hồ cùng biểu tượng; ô ✓ ✕ của cổng 34px. Chữ nhỏ vẫn giữ vì người học lần đầu chưa thuộc ký hiệu; tên đọc được không đổi. Tạm dừng, Âm thanh vốn chỉ có biểu tượng. Canh: hai ô hàng trên cao đúng 44px như hai nút, không co, đích nhường chỗ; mọi độ rộng 320–1440 hàng trên một dòng, cao 44px (đo bằng Playwright).
9. **Thử thách hằng ngày**, chưa chạy hôm nay: nút **Chạy thử thách hôm nay** ngay sau phần giới thiệu và công tắc, đoạn giải thích cách tính điểm chuyển xuống dưới nút (chữ nhỏ); chuỗi ngày đang cháy to hơn.

## Thay đổi đặc tả

`docs/agentic/spec.md` › **Chạy Bằng Lái**: mục mới **Cảm giác trò chơi** (1–7 như trên); **Màn hình bắt đầu** thêm hình xem trước lớn, động; **Màn hình hết lượt** thêm khung kết quả và **Món tiếp ở Gara**. **Thử thách hằng ngày** › Trang: thứ tự mới. Ontology: **Xe cùng chiều**, **Món tiếp ở Gara**.

## Test

- E2E (`test/e2e/game.e2e.mjs`): màn hình hết lượt có khung kết quả (lớp `ok`/`bad`) và *Món tiếp ở Gara* với thanh tiến độ khi không mở món nào; bong bóng có lớp `new` khi lệnh tới; mọi hành trình cũ (lái, cổng, hết lượt, axe) vẫn qua với xe cùng chiều. `test/e2e/daily.e2e.mjs`: nút chạy đứng trước đoạn cách tính điểm.
- Unit (`test/web/presentation/game-traffic.test.mjs`): xe cùng chiều không bao giờ ở làn bị chặn, dừng trước vạch chưa xong, giữ khoảng cách.
- Mockup: `game-*` vẽ xe cùng chiều, khung kết quả và Món tiếp ở Gara; `daily-new` thứ tự mới; `npm run shots` 0 vấn đề.

## Ngoài phạm vi

Xe cùng chiều va chạm hay chấm lỗi; camera nghiêng; vết phanh; đổi nhạc.
