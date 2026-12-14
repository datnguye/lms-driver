# 20261214-9c2f. Thẻ bài: xe chạy tới bước mới, khung trượt theo, không nhảy cóc

- Trạng thái: Chấp nhận
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Thẻ bài `#/m/<id>/sim/<no>`" (**Xem từng bước**)

## Vấn đề

Chủ trang: *mấy bài sa hình tự chạy phải animate cái xe chạy chứ không phải tốc biến.* Khi bấm **Tự chạy** hay **Bước sau** ở thẻ bài sân hình (CE, C1E, BE…) hay bài 9 sân C, D, xe biến mất ở chỗ cũ rồi hiện ra ở chỗ mới, như được dịch chuyển tức thời. Người học không thấy xe đi đường nào giữa hai bước, mà đó lại đúng là thứ họ cần xem.

## Sự thật đã kiểm chứng

Quy tắc cũ: vị trí cũ nằm ngoài khung của bước mới thì xe nhảy thẳng. Đếm trên `../lms-data` (vị trí bước trước so với `view` của bước sau, bằng `buildPath` và `pathIndex`): CE 8/14 lần đổi bước nhảy, C1E 8/14, BE, D1E, DE 5/9, D2E 4/9, B1 1/6, bài 9 của C, C1, D, D1, D2 3 lần mỗi sân; sân B (mẫu và miền Đông), A, A1 không lần nào, vì các bước dùng chung khung của bài.

## Đề xuất

Đổi bước thì xe chạy dọc đường đi mẫu như trước, nhưng cùng lúc khung hình trượt từ khung đang thấy sang khung mới, nên xe luôn nằm trong hình. Khung cũ được nới đều hai bên cho cùng tỉ lệ rộng/cao với khung mới trước khi trượt, để hình không co giãn. Chuyển động nhanh dần rồi chậm dần, vẫn tối đa 2,2 giây (trước nhịp 2,6 giây của **Tự chạy**). Chỗ đường đi cong ra xa đường thẳng nối hai khung (như bài 2 sân CE, bước 5 → 6, xe từng ra hẳn ngoài hình), khung lệch theo cho tâm xe và rơ moóc cách mép tới 5 m (hay ít hơn nếu ở hai đầu đã sát mép hơn, để đầu và cuối không giật). Bấm bước khác khi xe đang chạy: xe chạy tiếp từ chỗ đang thấy, không quay về bước vừa rời. Chữ của sân hình được giữ đủ 9 px và cọc chuẩn đủ 6 px ở mỗi khung hình. Giảm chuyển động: tới thẳng như cũ. **Tạm dừng** hay rời trang: dừng ngay, hình ở bước mới. Không thuật ngữ mới. Bấm **Tự chạy** ở bước cuối thì về thẳng Bước 1 (xe đặt ngay ở đầu bài, không chạy lùi cả bài) rồi chạy tiếp: lần đổi bước duy nhất xe không chạy.

## Thay đổi đặc tả

Mục **Thẻ bài**, ý **Xem từng bước**, thay câu *Đổi bước thì xe chạy dọc đường đi mẫu … không chạy vào từ ngoài hình.* bằng:

*Đổi bước thì xe **chạy dọc đường đi mẫu** từ vị trí cũ tới vị trí mới (tiến hay lùi đúng như đường đi, rơ moóc theo sau, nhanh dần rồi chậm dần, tối đa 2,2 giây), và cùng lúc khung hình **trượt** từ khung đang thấy sang khung của bước mới (khung cũ nới đều hai bên cho cùng tỉ lệ với khung mới trước khi trượt, để hình không đổi cỡ; chỗ đường đi cong ra xa đường trượt thì khung lệch theo cho tâm xe và rơ moóc vẫn trong hình), nên xe không bao giờ ra khỏi hình hay nhảy cóc, kể cả khi vị trí cũ nằm ngoài khung mới (như bài 9 của sân C, D, hay các bước của sân hình); chữ trên sân hình vẫn đủ 9 px suốt lúc trượt. Bấm bước khác khi xe đang chạy thì xe chạy tiếp từ chỗ đang thấy tới bước mới. Giảm chuyển động thì xe và khung tới thẳng chỗ mới; vị trí và khung không đổi thì không có gì chạy. Bấm **Tạm dừng** hay rời trang thì dừng ngay, hình ở bước mới.*

## Test

- E2E: thẻ bài 1 sân CE, bước 4 → 5 (khung đổi, xe cũ ngoài khung mới) và bài 9 sân C bước 1 → 2: lấy `transform` của xe và `viewBox` qua nhiều khung hình, có giá trị ở giữa, cuối cùng đúng vị trí và `view` của bước mới, nhãn đủ 9 px. Sân B miền Đông bài 6: xe chạy qua nhiều khung hình rồi dừng ở bước mới. Mọi khung hình: tâm xe và rơ moóc trong hình, rơ moóc đổi chỗ, chữ đủ 9 px, xe không dời quá 1/4 hình giữa hai khung hình; thêm bài 2 sân CE bước 5 → 6. Bấm **Bước sau** hai lần cách 400 ms (CE bài 1): không nhảy, dừng ở bước thứ hai. **Tạm dừng** giữa lúc chạy: hình ở bước mới ngay. Bấm lại bước đang xem: không có gì chạy. Test cũ *xe được đặt, không chạy vào* đổi thành test này.
- Không đổi phần business, không có unit test mới.
- Mockup: `docs/mockup/js/sim.js` (`drive`, dùng cho cả xe ô tô và xe máy, đoàn xe) làm y như vậy; sân có `pose` cố định cho từng bước (miền Đông, sân mẫu C1, C, D1, D2, D) thì xe đi thẳng từ chỗ đang thấy tới `pose` mới, quay theo hướng ngắn nhất.

## Ngoài phạm vi

- Diễn tập: mỗi câu một hình đứng yên, không có xe chạy.

## Câu hỏi mở

Không.
