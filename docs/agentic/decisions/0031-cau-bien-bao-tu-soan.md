# 0031. Trò chơi hỏi câu biển báo tự soạn, không dùng lại câu của bộ 600

- Trạng thái: Chấp nhận
- Ngày: 2026-12-16

## Bối cảnh

Cổng Đúng/Sai ghép nội dung một câu của bộ 600 với một đáp án của câu đó ([0022](0022-cong-dung-sai.md)). Câu thi viết để chọn một trong nhiều đáp án, nên tách một đáp án ra thì lủng củng: phải loại đáp án gộp và đáp án đúng một phần ([0025](0025-dap-an-gop-va-bang-phu.md)), câu dài che cả đường, và hình có ba biển mà chỉ hỏi một. Chủ dự án (16/12/2026): không dùng lại câu lý thuyết trong trò chơi; chỉ lấy biển báo của bộ 600, tự soạn câu Đúng/Sai và kiểm chứng.

## Quyết định

- **Bộ câu biển báo** (`lms-data/signs.json`): từng biển cắt ra từ hình của bộ 600, mỗi biển có câu đúng và câu sai do trang soạn, giải thích, số hiệu và căn cứ. Mọi module dùng chung: biển báo không khác nhau theo hạng bằng.
- **Kiểm chứng trước khi vào dữ liệu**: mỗi câu đối chiếu với toàn văn quy chuẩn đang có hiệu lực (QCVN 41:2024/BGTVT lúc soạn). Câu đọc theo hai nghĩa được thì viết lại.
- **Không lẫn với bộ chính thức** ([0005](0005-official-question-bank.md) giữ nguyên): trang nói rõ câu trò chơi do trang soạn, không phải câu thi; không câu nào chép bộ 600; trả lời trong trò chơi không ghi **luyện lại**, không tính vào **Câu hay sai**.
- **Bỏ** đáp án gộp, đáp án một phần, câu điểm liệt và cách hết lượt vì sai câu điểm liệt trong trò chơi. Bản đồ chia theo nhóm biển; Cao tốc đêm là các biển dễ nhầm.

## Hệ quả

- Câu ngắn (tối đa 60 ký tự) và một biển to: điện thoại 320px không phải cuộn.
- Trò chơi chỉ ôn biển báo; lý thuyết khác ôn ở **Học từ đầu**, **Ôn tập**, **Thi thử**.
- Trò chơi không còn góp lần luyện cho **Câu hay sai**. Link **Đua cùng lượt** cũ không đọc được nữa.
- Quy chuẩn đổi thì phải đối chiếu lại cả tệp. Dự thảo QCVN 41:2026/BXD (chưa ban hành lúc soạn) bỏ câu "không cấm xe buýt" của P.107a và sửa phạm vi P.106a về máy kéo: hai biển `id` 3 và 7 phải xem lại trước tiên.

## Xem lại khi

Quy chuẩn báo hiệu mới được ban hành, hay cần câu ngoài biển báo trong trò chơi.
