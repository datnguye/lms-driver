# 0022. Chạy Bằng Lái hỏi Đúng/Sai về một đáp án, bảng câu hỏi gọn (thay một phần 0021)

- Trạng thái: Chấp nhận, thay một phần bởi [0025](0025-dap-an-gop-va-bang-phu.md), [0031](0031-cau-bien-bao-tu-soan.md)
- Ngày: 2026-12-06

## Bối cảnh

Chủ dự án chơi **Chạy Bằng Lái** và thấy câu dài bắt phải cuộn bảng câu hỏi lên xuống mới trả lời được (06/12/2026): bảng hiện nội dung, hình và mọi đáp án nguyên văn, cao tới 55% vùng chơi (68% trên điện thoại), nên đường bị che và tay phải rời trò chơi để đọc. Ở bộ `b` và `a1`, nội dung dài 156 ký tự ở p90 (dài nhất 379), một đáp án 198 ký tự ở p90 (dài nhất 509); bốn đáp án nối lại thì gần như câu nào cũng tràn bảng trên điện thoại. Trò chơi là để lái, câu hỏi phải ngắn.

## Quyết định

- **Cổng Đúng/Sai**: mỗi câu hiện nội dung và **một** đáp án của câu, cả hai nguyên văn ([0005](0005-official-question-bank.md)); đường lúc đọc có hai làn, làn trái là cổng ✓ **Đúng**, làn phải là cổng ✕ **Sai**. Đáp án hiện là đáp án đúng một nửa số lần, còn lại một đáp án sai (mỗi đáp án sai như nhau), rút bằng `random` của lượt lúc bắt đầu, nên **Thử thách hằng ngày** (hạt giống theo module và ngày) vẫn giống nhau cho mọi người. Phán đúng là trả lời đúng: điểm, chuỗi, mũ, điểm liệt, về đích như cũ.
- **Luyện lại chỉ khi chọn Đúng**: chọn **Đúng** là chọn đáp án đang hiện, nên ghi một lần **luyện lại** với đáp án đó (đúng hay sai); chọn **Sai** không phải chọn một đáp án nào nên không ghi. Trang không tự nghĩ ra đáp án người học “đã chọn”.
- **Bảng gọn, nút luôn thấy**: bảng chiếm tối đa 50% vùng chơi (60% trên điện thoại, vẫn ít hơn 68% trước đây); hai nút **Đúng** và **Sai** ghim ở đáy bảng, không bao giờ bị cuộn khuất; chỉ phần chữ (nội dung, hình, đáp án) cuộn trong bảng khi thật dài. Bỏ nút *Còn đáp án … bên dưới* của bảng.

## Hệ quả

- Thay phần “cổng chỉ mang số đáp án”, “mỗi câu trả lời là một lần luyện lại” và “bảng tới 55%, 68%” của [0021](0021-game-chay-bang-lai.md); phần còn lại của 0021 giữ nguyên (chữ của câu chỉ ở HTML, canvas tự vẽ, ba lớp, không quảng cáo).
- Thời gian đọc ngắn hơn vì chỉ tính nội dung và đáp án đang hiện (trung vị khoảng 8 giây thay vì 14).
- Một câu trong trò chơi không còn là một câu thi trọn vẹn: phán đúng một đáp án sai chưa chắc biết đáp án đúng. **Vì sao sai?** vẫn hiện trọn câu và mọi đáp án.
- Lần chọn **Sai** (đúng hay sai) không vào **Câu hay sai** hay **Thuộc**: trò chơi đóng góp ít lần luyện hơn trước.

## Xem lại khi

Người học cần trả lời trọn câu trong trò chơi (khi đó cần bảng khác, không cuộn), hay số lần luyện từ trò chơi quá ít để **Câu hay sai** có ích.
