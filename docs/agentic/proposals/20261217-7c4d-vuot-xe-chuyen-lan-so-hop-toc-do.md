# 20261217-7c4d. Vượt xe, chuyển làn ở mọi lượt và số hợp tốc độ

- Trạng thái: Đã giao
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: Chạy Bằng Lái (Đường trường: Chấm, Không chấm, Luật trò chơi, Đường của trò chơi; bảng đồng hồ; Màn hình bắt đầu, Luật chơi)

## Vấn đề

Chủ dự án muốn Chạy Bằng Lái luôn bắt chuyển làn, vượt xe, và bắt tốc độ đúng với số của xe số sàn. Hiện chỉ bộ luật Thông tư 108 có lệnh vượt xe, chuyển làn; Thông tư 12 hạng B và đường của trò chơi (A1, A, B1) thì không, nên người học chạy cả lượt mà không phải đổi làn lần nào. Còn số thì xe tự chạy theo số, cài số 5 mà phanh xuống 20 km/h cũng chẳng sao (trừ lỗi số cao chạy chậm của Thông tư 12), nên bài học "số nào tốc độ nấy" chưa có: chiếc xe ảo hiền hơn xe thật nhiều.

## Sự thật đã kiểm chứng

- `../lms-data/b/module.json`: `tt12-2025` có lệnh `start`, `gearUp`, `gearDown`, `finish`, không có `overtake`, `laneChange`; có lỗi `any ignored` (đình chỉ). `tt108-2026` có cả hai lệnh. Hạng E của `tt12-2025` có `laneChange`, không có `overtake`.
- Văn bản không cho khoảng tốc độ của từng số; Thông tư 12 chỉ có lỗi dùng từ số 3 khi dưới 20 km/h. Khoảng tốc độ là luật trò chơi, ghi *(luật trò chơi)*.

## Đề xuất

- Lệnh vượt xe, chuyển làn của trò chơi (`gameRoad()`) thêm vào bộ luật thiếu, chấm bằng lỗi riêng *Vi phạm quy tắc giao thông (luật trò chơi)*, 10% thang; không dùng lỗi `any` (đình chỉ) của bộ luật, vì đó là lỗi của bài thi thật.
- **Số hợp tốc độ**: số n hợp 10n ± 10 km/h; lệch quá 3 giây thì lỗi `gearSpeed`, 2% thang; không chồng lên `lowGear`. Bảng đồng hồ tô đỏ ô số và hiện ↑ hay ↓.

## Thay đổi đặc tả

Xem diff của `docs/agentic/spec.md` (Chấm, Không chấm, Luật trò chơi, Đường của trò chơi, bảng đồng hồ, Màn hình bắt đầu, Luật chơi) và `ontology.md` (Luật trò chơi, Số hợp tốc độ).

## Test

- Unit: `test/web/features/game/business/road-test.test.mjs` (`gameRoad`, `gearAdvice`, lỗi `gearSpeed`, mọi lỗi của trò chơi được chấm trên mọi đường), `game.test.mjs` (người lái mẫu làm vượt xe, chuyển làn).
- Mockup: cảnh *game-gear-off* (số 5 ở 22 km/h).

## Ngoài phạm vi

Chân ga, côn, chết máy, vòng tua: trò chơi vẫn không mô phỏng.
