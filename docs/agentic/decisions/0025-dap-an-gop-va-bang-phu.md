# 0025. Cổng Đúng/Sai bỏ đáp án gộp, bảng câu hỏi phủ vùng chơi trên điện thoại (thay một phần 0022)

- Trạng thái: Chấp nhận, phần đáp án gộp thay bởi [0031](0031-cau-bien-bao-tu-soan.md)
- Ngày: 2026-12-06

## Bối cảnh

[0022](0022-cong-dung-sai.md) cho cổng hiện **một** đáp án. Có đáp án chỉ gọi chung các đáp án khác (*Cả hai ý trên.*, *Ý 1 và ý 2.*, *Cả ba biển.*): đứng một mình nó không nói gì, và khi nó là đáp án đúng thì phán **Sai** một ý lẻ (đúng một phần) là dạy sai. Ở bộ `b`, 83 trên 600 câu có đáp án đúng như vậy; `a1` 36 trên 250. Trên điện thoại câu dài khó đọc: bảng 75% vùng chơi, chữ nhỏ màu nhạt, trong khi xe đứng yên và bảng đồng hồ, thanh điều khiển không làm gì (chủ dự án, 06/12/2026; đề xuất 20261206-d040 (đã gộp vào đặc tả)).

## Quyết định

- **Đáp án gộp** (luật trò chơi, `isCombined()`): không bao giờ là đáp án trên bảng; câu có đáp án đúng là đáp án gộp không bao giờ là cổng (lượt chạy, số câu và mốc về đích của bản đồ, câu của Thử thách hằng ngày). Cùng lý do, một đáp án sai chỉ gọi các mục trong hình mà đáp án đúng cũng gọi (*Biển 1.* khi đáp án là *Biển 1 và biển 2.*) không bao giờ là đáp án trên bảng. Không ghép chữ để thay đáp án gộp: chữ phải nguyên văn ([0005](0005-official-question-bank.md)).
- **Bảng phủ vùng chơi** trên điện thoại (rộng ≤520px) và cửa sổ thấp (cao ≤600px): bảng phủ cả vùng chơi, bảng đồng hồ và thanh điều khiển ẩn khi bảng hiện, chữ cỡ thường, nút **Đúng**, **Sai** cao 56px. Thay phần “60% trên điện thoại” của 0022. Máy tính, máy tính bảng giữ bảng đè phần trên đường.

## Hệ quả

- Khoảng 14% câu của bộ không bao giờ gặp trong Chạy Bằng Lái; vẫn có ở thi, ôn, **Câu hay sai**.
- Bản đồ nhỏ có ít câu hơn (Gara của `b1`: 1 câu), mốc về đích tính lại theo số câu làm được cổng.
- Trên bảng phủ không chạm mặt đường để **Đi ngay** được: chạm lại nút đã chọn hay **Đi ngay**.

## Xem lại khi

Bộ câu hỏi đổi kiểu đáp án gộp (mẫu chữ mới), hay người học cần trả lời trọn câu trong trò chơi.
