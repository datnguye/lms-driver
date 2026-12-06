# 0027. Mở ngay từ bản lưu trong máy, làm mới phía sau (thay một phần 0018)

- Trạng thái: Chấp nhận
- Ngày: 2026-12-06

## Bối cảnh

Theo [0018](0018-dung-khong-mang.md), mã trang và JSON dữ liệu đều lấy mạng trước. Vì vậy lần mở nào cũng phải chờ đủ chục tệp từ raw GitHub, và người học thấy *Đang nạp đề…* mỗi lần, kể cả khi máy đã có sẵn mọi thứ. Chủ trang nhận xét: "nạp đề 1 lần rồi cache rồi invalidate nó hợp lý".

## Quyết định

- **Tệp của bản phát hành** (danh sách `FILES` mà `npm run site` điền, cả `./`) lấy từ bộ lưu trước, kể cả khi có mạng, bất kể query.
  - Bộ lưu mang tên phiên bản (commit code và commit `lms-data`), nên mỗi bản phát hành là một bộ mới.
  - Service worker mới `skipWaiting` rồi `clients.claim`, nên chỉ một lần mở chạy bản cũ; lần mở sau chạy trọn bản mới.
  - Bản cũ bị xóa khi bản mới chạy.
- **JSON dữ liệu** (nguồn `data`) dùng bản đã lưu ngay, đồng thời tải lại phía sau để lưu cho lần mở sau.
  - Máy chưa có bản lưu thì lấy mạng như cũ.
  - Dữ liệu đẩy lên `lms-data` tới người học sau một lần mở, không cần phát hành lại trang.
  - Bản phát hành mới xóa bộ lưu, nên sau mỗi bản phát hành dữ liệu được nạp mới một lần.
- **Hình, phông, âm thanh**: lấy bản lưu trước, như 0018.
- **Trang khác của site** (trang cho Google, `cau-hoi/…`): lấy mạng trước, như 0018.
- **Dòng *Đang nạp đề…*** chỉ hiện khi nạp lâu hơn 0,4 giây, nên lần mở có sẵn bản lưu không chớp dòng này.

## Hệ quả

- **Mở gần như tức thì** từ lần thứ hai trở đi, và vẫn dùng được khi mất mạng như 0018.
- **Cái giá: dữ liệu chậm một lần mở.** Câu hỏi, luật hay tin vừa sửa thì phải tới lần mở thứ hai sau đó người học mới thấy.
- **Một lần mở có thể ghép mã cũ với dữ liệu mới hơn.** Đây vẫn là điều trang đã chịu từ trước: dữ liệu được đẩy trước, còn trang thì kiểm dữ liệu trước khi dùng.

## Xem lại khi

- Dữ liệu cần tới người học ngay trong cùng lần mở, chẳng hạn lỗi đáp án phải sửa gấp. Khi đó có thể báo *Có đề mới, tải lại*.
- Một bản phát hành đổi dạng dữ liệu mà bản trang cũ không đọc được.
