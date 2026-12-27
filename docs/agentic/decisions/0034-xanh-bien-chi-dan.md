# 0034. Màu nhấn xanh biển chỉ dẫn, logo đầu dê, bớt kiểu nút

- Trạng thái: Chấp nhận
- Ngày: 2026-12-27

## Bối cảnh

Màu nhấn đỏ (`#8c2a22`) gần trùng màu báo sai (`#9a3412`): ở trang thi, câu đã trả lời trông như câu làm sai, nút **Nộp bài** trông như nút xóa. Trên đường, đỏ là cấm và dừng, còn xanh dương là hiệu lệnh và chỉ dẫn. Logo cũ có đầu tròn, sừng thẳng, nhìn ra robot và nhòe ở 16px. Nhiều trang có bốn, năm nút đóng khung cạnh nhau, không rõ nên bấm nút nào. Nhãn *Beta* làm người học ngại phần sa hình đã dùng ổn định.

## Quyết định

- Màu nhấn là xanh dương, chữ trên mọi nền đạt 4,5:1 (test đo). Đỏ chỉ dành cho sai, trượt, điểm liệt và cảnh báo.
- Hình minh họa bài học, sơ đồ sân và trò chơi giữ màu vật thật: đổi theo thương hiệu thì dây đai lẫn với người, nước mát lẫn với máy.
- Logo là con dê giơ bằng lái; chỗ nhỏ chỉ dùng đầu dê. Không dùng huy hiệu hay hình dễ nhầm với trang của cơ quan nhà nước; chân trang nói rõ trang độc lập.
- Nút tô kín chỉ cho việc chính của khối. Link chuyển trang và việc phụ trông như chữ, vùng bấm vẫn cao 44px. Thao tác lúc thi, học và chơi giữ khung.
- Trang không có script theo sáng tối của máy bằng CSS; giá trị chép lại của giao diện sáng có test giữ cho khớp.
- Bỏ nhãn *Beta* và trường `simulator.beta`.

## Hệ quả

Câu sai nổi lên vì chỉ nó màu đỏ. Người quen giao diện cũ sẽ thấy lạ vài hôm. Icon đã cài trên điện thoại đổi theo lịch của hệ điều hành, không đổi ngay. Đổi màu thì sửa `style.css`, `CARD` (`views.js`) và mockup; test báo khi lệch.

## Xem lại khi

Người học nhầm trang với trang của Cục CSGT, hoặc không tìm ra link vì nó trông như chữ thường.
