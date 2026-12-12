# 20261212-b1fb. Nhiều sân sa hình cho một module

- Trạng thái: Chấp nhận
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Kiến trúc", "Sa hình của module", "Trang cho Google", "Trang module", "Sa hình", "Thẻ bài", "Diễn tập"

## Vấn đề

Người học hạng B ở TP.HCM thi ở sân miền Đông, thứ tự bài và chỗ đặt bài khác sân mẫu. Trang chỉ đọc được một sân cho mỗi module (`simulator.course`), nên muốn thêm sân thứ hai phải sửa code, trái với lời hứa "sân khác là tệp khác". Người học cũng không có chỗ chọn sân mình sẽ thi.

## Sự thật đã kiểm chứng

- `lms-data` (12/12/2026): `a`, `a1`, `b` mỗi module một `simulator.course: "course.json"`; tệp khẩu lệnh `b/voice/*.mp3` chung cho module, `welcome.mp3` đọc *Xe số 17*.
- Code đọc `module.course` ở `services.sim` (đường đi mẫu, bài học, câu diễn tập, khẩu lệnh, đường), `progress.unseen`, trang Sa hình, Thẻ bài, Diễn tập, thẻ Sa hình của trang module và trang cho Google (`grep -rn "\.course\b" src`). Ngày thi và Lộ trình chỉ đọc bộ luật sa hình, không đọc sân.
- Sân miền Đông dựng theo video hướng dẫn tháng 11/2026 và OpenStreetMap; vị trí, kích thước các bài là phỏng đoán (dữ liệu do `lms-data` thêm, không thuộc đề xuất này).

## Đề xuất

1. `simulator.course` (tên tệp) thay bằng `simulator.courses`: danh sách `{ id, file }`, ít nhất một, `id` không trùng; sân đầu là **sân mặc định**. Code không đọc khóa cũ. Thứ tự phát hành: `lms-data` thêm `courses` và tạm giữ `course` (trang cũ còn đọc), rồi phát hành trang này, rồi một lần sửa dữ liệu bỏ `course`; vì trang đọc `main` của `lms-data`, đẩy theo thứ tự ngược lại thì trang đang chạy từ chối cả module.
2. Mỗi tệp sân giữ đúng cấu trúc `course.json` hôm nay, có `name` và `note` riêng. Mọi sân của một module dùng chung tệp khẩu lệnh, nên cùng `car.number`.
3. Trang Sa hình có nhóm **Sân** cạnh **Xe bạn thi**, chỉ khi module có từ hai sân; mỗi sân một lựa chọn mang `name` của sân. Lựa chọn nhớ theo module (`lms:<id>:course`, `id` của sân; `id` không còn thì về sân mặc định).
4. Mọi trang sa hình đọc **sân đang chọn**: sơ đồ và danh sách bài của trang Sa hình, Thẻ bài, Diễn tập, link bài của Ngày thi và Lộ trình (mở thẻ bài của sân đang chọn), thẻ Sa hình của trang module, Nên làm tiếp. Trang cho Google dùng sân mặc định.
5. Bài đã xem và lần diễn tập gần nhất giữ theo module, không theo sân (`lms:<id>:sim`).

## Thay đổi đặc tả

- **Kiến trúc**: trang tải mọi tệp trong `simulator.courses` cùng module khi `simulator` khác `null`.
- **Sa hình của module**: `simulator`: `{ name, beta, courses, voice, rules }`; `courses` như mục 1–2 trên; danh mục từ chối module có `courses` sai hoặc một sân sai, lỗi của sân ghi tên tệp sân ở đầu (*mien-dong.json: sân: …*); các sân khác `car.number` với sân mặc định là lỗi.
- **Sa hình `#/m/<id>/sim`**: nhóm **Sân** như mục 3; đổi sân giữ hộp số, vẽ lại sơ đồ, `note` dưới sơ đồ, thẻ bài và câu diễn tập theo sân mới, đọc *Đã chọn {tên sân}.*; dưới hàng chọn có *Sơ đồ, thẻ bài và diễn tập theo {tên sân}.*; mọi lần diễn tập của module bắt đầu lại ngay lúc đổi (đổi về sân cũ cũng vậy), và khi lần đang làm theo sân, hộp số, bộ luật hiện tại đã trả lời ít nhất một câu thì trang báo: câu đọc lên và một dòng dưới tiêu đề *Lần diễn tập đang làm đã bắt đầu lại.*
- **Thẻ bài**, **Diễn tập**, **Trang module**: đọc sân đang chọn; Diễn tập của module có từ hai sân ghi tên sân dưới hình.
- **Sơ đồ sân**: chỗ đường gấp góc vuông (bài 4) mép đường vuông góc, không vát; nhãn *Dốc* phía trên dốc, canh theo đầu hết dốc xuống (dốc chạy dọc thì canh mép phải); số bài của sân miền Đông có tâm ngoài đường, không che vạch sơn (kể cả vạch mép đường), chuồng ghép xe hay hình thoi tình huống của bài; hình thoi tình huống không đè mũi tên chiều đi; *Bấm số trên sơ đồ để mở bài.* và chú thích hình thoi là một dòng riêng dưới `note`.
- **Kiểm dữ liệu**: `at` (điểm `[x, y]`) của bước và câu diễn tập cách đường đi mẫu không quá 1 m, xe ở đó nằm trong `view` của bài; nếu không, danh mục từ chối module.
- **Trang cho Google**: thẻ bài dạng chữ dựng từ sân mặc định.

## Test

- Unit: `repository` tải mọi tệp sân, lỗi một tệp là lỗi module; `catalog` kiểm `courses` (thiếu, rỗng, trùng `id`, thiếu `file`), kiểm từng sân với tên tệp ở đầu lỗi, khác `car.number`; `progress.course`/`pickCourse` nhớ theo module, `id` lạ về sân mặc định, `unseen` theo sân đang chọn; `services.sim` dùng sân đang chọn, đường đi mẫu lưu theo module và sân; `sim-page` hiện nhóm **Sân** khi có hai sân, không hiện khi một; trang cho Google dùng sân mặc định.
- E2E: đổi **Sân** trên trang Sa hình giữ **Xe bạn thi**, `note` đổi theo sân, nhớ sau khi tải lại; lần diễn tập đang làm bắt đầu lại ở câu 1 và ghi tên sân; sơ đồ sân miền Đông không có lỗi console và tâm số bài ngoài đường và số bài không che vạch sơn (kể cả vạch mép đường), chuồng ghép xe hay hình thoi tình huống ở 320, 390 và 1440 px, không số nào che số khác ở 320 và 390 px trên cả hai sân; đổi sân giữa lần diễn tập thì báo *Lần diễn tập đang làm đã bắt đầu lại.*; `a1` không có nhóm **Sân**.
- Unit: `catalog` từ chối bước hay câu diễn tập có `at` cách đường đi mẫu quá 1 m hoặc xe ngoài `view` (sân ô tô và sân xe mô tô).
- Unit (dữ liệu thật): trên mỗi sân ô tô, các câu diễn tập nằm dọc đường đi mẫu theo thứ tự thi (vị trí trên đường đi không lùi); không hình thoi tình huống nào đè mũi tên chiều đi.
- E2E: trên sân miền Đông, mỗi câu diễn tập có xe nằm trong hình; đổi sân A→B→A rồi mở Diễn tập là câu 1; dòng *Sơ đồ, thẻ bài và diễn tập theo …* đổi theo sân.
- Unit: Sao lưu mang `lms:<id>:course`; trang cho Google với hai sân chỉ dùng chữ của sân mặc định.
- Mockup: kịch bản *Sa hình: chọn sân miền Đông, số tự động* hiện nhóm **Sân** với *Sân mẫu loại 2* và *Sân miền Đông (phỏng đoán)*, sơ đồ và thẻ bài vẽ từ `mien-dong.json`; kịch bản *Sa hình: diễn tập trên sân miền Đông* hiện tên sân dưới hình, câu hỏi, lựa chọn và lời giải lấy từ `mien-dong.json` như trang thật.

## Chia việc

| Phần | Người làm | Đường dẫn | Sau |
|---|---|---|---|
| Dữ liệu | agent lms-data | `lms-data/{a,a1,b}/module.json`, `lms-data/b/mien-dong.json` | — |
| Trang | agent lms-driver | `src/`, `test/`, `docs/` | — |

**Đường nối:** `simulator.courses: [{ id, file }]`; `b`: `[{ "id": "mau", "file": "course.json" }, { "id": "mien-dong", "file": "mien-dong.json" }]`; `a`, `a1`: `[{ "id": "mau", "file": "course.json" }]`.

## Ngoài phạm vi

- Vẽ sân miền Đông đúng thực tế (sân thật xoay chéo so với hình; dữ liệu ghi rõ là phỏng đoán).
- Tiến độ, lần diễn tập riêng cho từng sân.
- Chọn sân trên trang cho Google; khẩu lệnh riêng từng sân.
- Trò chơi Chạy Bằng Lái (không đọc sân).

## Chi phí đã biết

- Mọi người vào trang tải cả hai tệp sân của `b` (khoảng 130 KB chưa nén) lúc nạp, kể cả người chỉ học lý thuyết; một tệp sân hỏng làm cả module `b` bị từ chối, lý thuyết cũng vậy. Chấp nhận lúc này; sau có thể tải sân khác mặc định khi được chọn và chỉ từ chối sân hỏng.

## Câu hỏi mở

- Khi có sân của nhiều tỉnh, nhóm **Sân** có cần thành danh sách thả xuống không? Với hai, ba sân, nút chọn như **Xe bạn thi** đủ dùng.
