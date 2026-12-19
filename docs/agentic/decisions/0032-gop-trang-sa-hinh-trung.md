# 0032. Gộp trang sa hình của các hạng cùng bài thi, thêm trang biển báo và bài hướng dẫn

- Trạng thái: Chấp nhận (mở rộng [0017](0017-trang-cho-google.md))
- Ngày: 2026-12-19

## Bối cảnh

AdSense từ chối trang ngày 12/12/2026 với lý do *Low value content*. So từng dòng các trang sa hình cho Google đã dựng: trang của C1, C, D1, D2, D gần như chép nhau (bài 1 khác 2 đến 3 dòng trên 25), trang của BE, D1E, D2E, DE giống hệt nhau, C1E và CE cũng vậy. Google khuyên gộp trang trùng và chuyển đường dẫn cũ về trang còn lại. Trong khi đó 141 biển báo trang tự soạn chỉ nằm trong trò chơi, máy tìm kiếm không thấy. GitHub Pages không chuyển hướng được bằng mã HTTP.

## Quyết định

- Các hạng cùng bài thi chung trang sa hình cho Google, ở đường dẫn của hạng đầu tiên; chỗ khác nhau ghi rõ hạng. Không gộp trang hạng: mỗi hạng có đề lý thuyết riêng.
- Đường dẫn cũ không biến mất: để lại trang chuyển (`meta refresh` 0 giây và `canonical`), không vào sitemap. Đây là cách duy nhất được đổi một đường dẫn cho Google.
- Mỗi biển báo, mỗi nhóm biển một trang; đường dẫn dùng `id` của biển vì `id` không đổi, còn tên thì có thể sửa.
- Bài hướng dẫn là dữ liệu (`guides.json` trong `lms-data`), trỏ tới câu, biển và bài sa hình bằng số, không chép lại nội dung; mỗi bài ghi căn cứ và ngày kiểm chứng.

## Hệ quả

Ít trang giống nhau hơn, người thi hạng C thấy ngay xe mình khác hạng D ở đâu. Trang chung dài hơn một chút. Thêm hạng mới trước hạng đầu tiên của một nhóm trong `classes.json` sẽ đổi đường dẫn trang chung, nên đừng đổi thứ tự đó. Bài hướng dẫn phải đối chiếu lại khi luật đổi (mốc gần nhất: 01/03/2027).

## Xem lại khi

Search Console báo trang chuyển bị coi là lỗi, hoặc hai hạng trong một nhóm có bài thi khác nhau nhiều hơn giống nhau.
