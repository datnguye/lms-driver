# 0033. Vẽ bài học trực quan bằng SVG trong trang, soạn theo skill Visualize

- Trạng thái: Chấp nhận (mở rộng bởi [0036](0036-hinh-giong-that.md): hình giống thật, chuyển động liền mạch)
- Ngày: 2026-12-27

## Bối cảnh

Chủ dự án (27/12/2026) muốn bài học trực quan về cấu tạo và sửa chữa ô tô, dùng skill [Visualize](https://github.com/aaryan1524/visualize), làm cho hạng B trước, và cài skill vào harness. Xem bản mẫu chín bài xong, chủ dự án duyệt và mở rộng sang chương Kỹ thuật lái và Thế sa hình.

Đã đọc mã skill ở commit `7acb74b` và đo: bài mẫu trong `gallery/lessons/` nặng 2 tới 19 MB mỗi tệp HTML, là trang riêng có giao diện tiếng Anh, 3D bằng three.js; skill cần Node 24 và bước build. Trang này không build ([0002](0002-static-spa.md)), chạy khi mất mạng ([0018](0018-dung-khong-mang.md)), người học phần lớn dùng điện thoại.

## Quyết định

- **Dùng phương pháp của skill, không dùng HTML nó xuất ra.** Mỗi bài có: câu đoán trước, thứ để kéo hay chọn, hậu quả thấy được, căn cứ, và hình đơn giản hóa những gì.
- **Hình là SVG do mã của trang vẽ**, hàm thuần từ trạng thái ra SVG, theo màu của giao diện sáng và tối. Không thêm thư viện.
- **Chữ của bài là dữ liệu** (`visual` trong `module.json`); hình, chữ trên hình và ô kết quả là mã, vì chúng đổi theo trạng thái. Nối nhau bằng `id` bài. Dữ liệu có hình mà mã chưa biết thì trang bỏ phần Học bằng hình, không bỏ module.
- **Tình huống trên đường là dữ liệu của mã**: một bộ vẽ chung cho đường, xe, biển, đèn; mỗi tình huống khai báo xe nào từ đâu tới đâu và vì sao được đi trước, nên hình và ô kết quả không thể nói khác nhau. Test cho mọi tình huống chạy từ đầu tới cuối và bắt lỗi hai xe đè nhau.
- **Bản mẫu dùng lại mã của trang**: `mockup-port.mjs` sinh hình và trang của phần này từ `src/web/`, không viết hai lần.
- **Kiến thức kỹ thuật kiểm chứng trước** bằng `fact-prober`, nguồn là quy chuẩn, luật, sách của hãng, giáo trình; đáp án thi theo bộ câu chính thức ([0005](0005-official-question-bank.md)).
- **Skill nằm trong harness** ở `.claude/skills/visualize`, thư mục trong `.gitignore`: repo không chứa mã skill, không dùng submodule. Lệnh cài ở `CONTRIBUTING.md` ghim đúng commit đã đọc; CI không tải. Đổi commit thì đọc phần khác biệt trước, vì skill chạy với quyền của agent.

## Hệ quả

- 35 bài thêm khoảng 120 KB chữ và mã, dùng được khi mất mạng.
- Hình 2D không giống thật bằng 3D; bài nào cũng phải nói đã bỏ bớt gì.
- Thêm một loại hình mới phải viết mã, không chỉ thêm dữ liệu.
- Người muốn soạn bài phải cài skill và có Node 24; người khác không cần.

## Xem lại khi

Skill xuất được bài nhẹ, dịch được giao diện và nhúng được vào trang; hay người học cần hình 3D mới hiểu.
