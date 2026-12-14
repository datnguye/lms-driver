# 20261213-7a8e. Sân miền Đông chạy đúng chiều: xuất phát xong rẽ trái

- Trạng thái: Chấp nhận
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Module" (`note` của sân miền Đông), "Sơ đồ sân" (chữ *Dốc* của dốc chạy dọc)

## Vấn đề

Chủ trang: *sân miền Đông hình như bị ngược, tao nhớ xuất phát xong là quẹo trái.* Trên sơ đồ cũ xe xuất phát ở hàng dưới cùng đi về phía tây, không có khúc cua nào sau vạch; hết dốc bài 3 lại quay đầu bằng hai lần rẽ phải mới vào bài 4. Người đã thấy sân thật nhìn vào là biết sai, mà người chưa thấy thì học thuộc một chiều không có thật.

## Sự thật đã kiểm chứng

Xem lại video 2 ([sA87lDSKLgs](https://www.youtube.com/watch?v=sA87lDSKLgs), flycam bay sau xe nên trái màn hình là trái người lái), từng khung 0:01–0:47:

- 0:01 xe dưới mái che có barie, chữ XUẤT PHÁT phía trước; 0:03–0:05 cua trái rộng cỡ 90°.
- 0:06–0:17 đoạn thẳng dài, bãi xe bên phải, vạch người đi bộ bài 2; 0:20–0:27 dốc hẹp có lan can đỏ trắng (bài 3).
- 0:29–0:31 hết dốc là rẽ trái ra đường rộng; 0:35–0:37 đi thẳng vào làn hẹp bài 4; 0:41–0:45 góc vuông trái rồi phải; 0:47 rẽ trái ra đường có dải phân cách, đi thẳng qua ngã tư (bài 5).
- Video 1 ([Kw588RAV3As](https://www.youtube.com/watch?v=Kw588RAV3As)) 0:41: xuất phát bật xi nhan trái. Video 2 3:42: KẾT THÚC sau một lần rẽ phải qua ngã tư.

Cộng các khúc rẽ (trái, trái, góc trái, góc phải, trái) thì đoạn thẳng bài 2, bài 3 chạy ngược chiều với lúc vào ngã tư lần 1, tức là chạy dọc sơ đồ. Việt Nam đi bên phải, nên không lật gương cả sân (lật thì ngã tư rẽ phải thành rẽ trái, xe chạy bên trái).

## Đề xuất

Vẽ lại riêng phần dưới ngã tư của `b/mien-dong.json`, phần còn lại giữ nguyên: hết bài 11 (sau lần rẽ phải qua ngã tư) xe rẽ phải về đường xuất phát; xuất phát đi về phía tây, cua trái, đoạn thẳng đi xuống có bài 2 và dốc bài 3, hết dốc rẽ trái, bài 4 (góc trái rồi phải), rẽ trái lên đường vào ngã tư, đi thẳng (lần 1). Sân cao thêm (174 × 194 m, gần với khổ 154 × 189 m của ranh sân trên OpenStreetMap). Vị trí, kích thước bài vẫn là ước lượng; dòng `note` nói chiều chạy nay theo video. Chuỗi `route` bắt đầu ở x = 115 trên đường xuất phát để mũi tên chiều đi (cứ 30 điểm một cái) rơi vào dốc bài 3 (đi xuống) và đoạn đáy trước bài 4 (sang đông); bài 11 khung rộng hơn cho thấy cả hai làn, biển và khúc rẽ phải. Thẻ bài 1 thêm một dòng *Mốc căn tham khảo* về sân miền Đông: qua vạch xuất phát là cua trái rộng, hết dốc bài 3 lại rẽ trái. Gốc `route` dời nên hình thoi tình huống nguy hiểm số 2 lùi xuống nam 1 m (y 53,5 → 54,5) để vẫn cách mũi tên chiều đi 6 m; vị trí này vẫn là đoán, vì video 2 không quay tới điểm số 2. Khung bài 5 cao thêm 0,7 m (37,8 → 38,5) cho vừa hình thoi đó.

Dốc bài 3 nay chạy dọc (từ bắc xuống nam), lần đầu có ở một sân. Chữ *Dốc 10%* đặt phía trên dốc sẽ nằm ngang qua đường, đè lên xe ở thẻ bài 3, nên với dốc chạy dọc chữ nằm bên trái dốc trên sơ đồ, ngang giữa dốc, canh vào mép trái; dốc chạy ngang giữ chỗ cũ.

## Thay đổi đặc tả

Câu `note` của sân miền Đông trong mục **Module**: *… Thứ tự bài, chiều chạy (xuất phát xong rẽ trái) và vị trí tình huống nguy hiểm theo hai video hướng dẫn tháng 11/2026; …*

Mục **Sơ đồ sân**: *dốc bài 3 tô màu kèm *Dốc {độ dốc}%* phía trên dốc, canh theo đầu hết dốc xuống (dốc chạy dọc thì nằm bên trái dốc trên sơ đồ, ngang giữa dốc, để chữ không đè lên đường)*.

## Test

- Unit: bảng test dốc trong `course-map` thêm dốc chạy về nam: chữ *Dốc* nằm bên trái hộp dốc (x nhỏ hơn mép trái), ngang giữa dốc.
- Unit: các test chung cho mọi sân (đường mẫu qua vạch đúng thứ tự, bánh xe không đè vạch, khung hình, mũi tên, chữ sơn) chạy trên dữ liệu mới, không đổi code. Test riêng sân miền Đông thêm chiều chạy: ở bước đầu bài 1 xe đi về tây, bài 2 đi xuống nam, bước 2 bài 4 sang đông, vào ngã tư lần 1 đi lên bắc (ba lần rẽ trái); sơ đồ cũ (bài 2 đi về tây) làm test này đỏ. Vẫn giữ bốn lần qua ngã tư: thẳng, thẳng, trái, phải.
- Mockup: `npm run mockup-data` chép dữ liệu mới; kịch bản *Sa hình: chọn sân miền Đông* hiện sơ đồ mới.

## Ngoài phạm vi

- Bãi xe bên phải bài 2 và mái che xuất phát trên sơ đồ. Nhà điều hành dời về khoảng trống phía tây khúc cua xuất phát, để nó nằm phía trước xe lúc xuất phát và lúc cua trái như video 2 (0:01–0:04); vị trí và kích thước vẫn đoán. Video 2 còn cho thấy mái che xuất phát nằm cạnh nhà điều hành và chữ KẾT THÚC gần đó; sơ đồ giữ vạch kết thúc trên nhánh nam ngã tư, trước khúc rẽ phải về đường xuất phát, nên nhà chỉ được đặt theo cảnh lúc xuất phát.

- Mũi tên trên chính đường xuất phát: mọi gốc `route` đặt được một mũi tên ở đó (giữa vạch xuất phát và khúc cua) đều kéo một mũi tên khác vào trong 6 m quanh hình thoi tình huống nguy hiểm trên đường lên ngã tư; chiều cua trái vẫn đọc được từ mũi tên trên dốc và số bài 1 → 2 → 3.

## Câu hỏi mở

Không.
