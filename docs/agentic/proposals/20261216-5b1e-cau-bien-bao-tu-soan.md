# 20261216-5b1e. Câu biển báo tự soạn cho trò chơi

- Trạng thái: Chấp nhận
- Tác giả: datnguye
- Mục đặc tả bị đụng: Module, Trò chơi, Chạy Bằng Lái, Bản đồ, Thử thách hằng ngày, Đua cùng lượt

## Vấn đề

Cổng Đúng/Sai dùng lại câu của bộ 600 nên đọc dài và gượng: đang lái xe mà phải đọc một đề thi rồi phán một đáp án lẻ. Chủ dự án muốn chỉ lấy biển báo trong bộ 600 và tự soạn câu Đúng/Sai, có kiểm chứng.

## Sự thật đã kiểm chứng

`fact-prober` đối chiếu 141 biển, 424 câu với toàn văn QCVN 41:2024/BGTVT (còn hiệu lực; QCVN 41:2026/BXD mới là dự thảo) và hình trong phụ lục. Sửa trước khi nhận: R.305 (xe đạp, xe lăn được vào), đá lở là W.228a, P.125 (vẫn được vượt xe máy hai bánh), P.124b, e, f (cấm cả xe máy ba bánh), P.101 khi có rào chắn, I.406, I.401, và số hiệu chi tiết của 13 biển.

## Đề xuất

Xem quyết định [0031](../decisions/0031-cau-bien-bao-tu-soan.md): **Bộ câu biển báo**, **Câu biển báo**, **Biển dễ nhầm**.

## Thay đổi đặc tả

Đã áp vào `docs/agentic/spec.md` cùng thay đổi này.

## Test

- Unit: `core/business/signs`, `core/business/catalog`, `core/data/repository`, `game-maps`, `game`, `road-test`, `game-daily`, `challenge`; dữ liệu thật: đúng lược đồ, đủ hình, không chép câu của bộ 600, bản đồ nào cũng đủ 10 câu để về đích.
- E2E: cổng hiện biển và câu, *Vì sao* khi sai, không cuộn ở 320×568, 390×667, 390×844, 844×390, 1280×800; `signs.json` hỏng thì phần còn lại vẫn chạy.
- Mockup: các cảnh *Chạy Bằng Lái*, *Thử thách hằng ngày*, *Đua cùng lượt*.

## Ngoài phạm vi

Vạch kẻ đường, hiệu lệnh CSGT, câu ngoài biển báo; ưu tiên biển hay sai trong trò chơi.

## Câu hỏi mở

Không.
