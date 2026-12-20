# 0030. Sân hình: B1 và các hạng E vẽ từ nét, xe theo hạng, rơ moóc kéo theo; người chấm theo bộ luật (mở rộng 0019, 0020)

- Trạng thái: Chấp nhận
- Ngày: 2026-12-13

## Bối cảnh

Bảy hạng có module nhưng chưa có sa hình: B1 (mô tô ba bánh), BE, D1E, D2E, DE và C1E, CE (xe kéo rơ moóc). Bài thi ngắn: B1 tiến qua **hình chữ chi** rồi lùi lại; BE…DE tiến qua **hình có 05 cọc chuẩn** và vòng trở lại; C1E, CE thêm **ghép xe dọc** vào nơi đỗ (Thông tư 12/2025 Phụ lục III, V, VI; Thông tư 108/2026 Phụ lục II, IV, V; QCVN 15:2026 2.1.14, 2.1.15.13–14).

Sân xe mô tô ([0019](0019-san-xe-mo-to.md), [0020](0020-xe-may-chay.md)) gần nhất: nét sơn tĩnh, đường đi mẫu path SVG, bước có `rule`, không khẩu lệnh, không hộp số. Nhưng nó khác ở bốn chỗ người học thấy:

1. **Xe**: B1 là mô tô ba bánh, có lùi; nhóm E là đoàn xe có rơ moóc (CE: đầu kéo và sơ mi rơ moóc, QCVN 2.2.11), rơ moóc đi phía trong đầu xe khi lượn và đi ngược chiều đánh lái khi lùi. **Xe máy thi** vẽ sai cả hai.
2. **Hình**: cần **cọc chuẩn** và vạch xe đi qua có chủ ý (xuất phát, kết thúc, vị trí đỗ), không chỉ vạch giới hạn, vạch cản, gồ ghề.
3. **Bài**: một bài có cả tiến và lùi; C1E, CE có giờ và lỗi riêng từng bài.
4. **Người chấm**: không theo hạng mà theo văn bản. Thông tư 12/2025 Điều 4 khoản 2 điểm b, d, đ: B1 và nhóm E *chấm điểm trực tiếp, sát hạch viên không ngồi trên xe*. Thông tư 108/2026 Phụ lục II mục B.I cho sát hạch viên B1 *điều hành thiết bị chấm điểm tự động*, như A1, A; Phụ lục IV, V của nhóm E ghi vừa *kiểm tra thiết bị chấm điểm tự động* vừa *theo dõi quá trình sát hạch để chấm điểm*, thân thông tư chưa đọc được. Nên câu *ai chấm* đổi theo bộ luật trong cùng một hạng; gắn nó vào loại sân là sai với B1 từ 01/03/2027.

## Quyết định

- Thêm loại sân thứ ba, **sân hình** (`course.kind: "figure"`), dùng lại gần như nguyên sân xe mô tô: kiểm dữ liệu, vẽ sơ đồ từ `marks`, đường đi mẫu `{ d }`, bước và câu có `rule`, `voice: null`, không chọn hộp số. Code đổi `isMotorbike(m)` thành `courseKind(m)` (`car`, `motorbike`, `figure`); nhánh *vẽ từ nét* là mọi loại khác `car`.
- **Người chấm** là dữ liệu của bộ luật sa hình: `scoring` là `device`, `examiner` hay `null` (chưa kiểm được; thiếu cũng là `null`), không phải của loại sân. Trang module, Lộ trình, thẻ Diễn tập và lời phán câu diễn tập đọc nó; `null` thì câu chữ trung tính và ghi *chưa kiểm được*. A1, A: `device` cả hai bộ; B1 và nhóm E: `examiner` cả hai bộ (sửa 20/12/2026, xem dưới).
- `course.vehicle` mô tả xe trên hình: `{ type: "trike", length, width }` (**xe ba bánh thi**) hoặc `{ type: "trailer", length, width, trailer: { length, width, hitch, tow, axle } }` (**đoàn xe thi**); `hitch` đặt **móc kéo** ở đuôi (rơ moóc thường) hay trước đuôi đầu kéo (sơ mi rơ moóc của CE). `illustrative: true` khi kích thước do trang chọn: trang ghi *minh họa, chưa kiểm* dưới sơ đồ và ở chú thích hình.
- **Rơ moóc kéo theo** không có trong dữ liệu đường đi: trang suy từ đầu xe (`trailerPoses`). Đoạn tiến kéo tiếp từ chỗ đoạn trước để lại; đoạn lùi tính ngược từ tư thế cuối của đoạn, nơi đầu xe và rơ moóc thẳng hàng (đẩy rơ moóc theo chiều thời gian thì sai số nhỏ thành gập xe). Bộ dựng dữ liệu (`docs/mockup/tools/course-b1e/gen.mjs`) đặt đường của đầu xe sao cho rơ moóc vào đúng nơi đỗ; `npm test` kiểm.
- Nét mới `gate` và `pole`; bài có thể có nhiều đoạn đường đi, `limitSeconds` và `faults` riêng; câu diễn tập được dùng lỗi riêng của bài mình; `every` thêm `30s` (Thông tư 108: *cứ quá 30 giây*).

## Sửa 20/12/2026: đã đọc thân Thông tư 108/2026

Điều 4 khoản 2 điểm b (B1), d (BE, D1E, D2E, DE), đ (C1E, CE): *chấm điểm trực tiếp, không bố trí sát hạch viên ngồi trên xe sát hạch*. Phụ lục VI 5.1.3.2 gọi tên B1, BE, D1E, D2E, DE ở cách chấm trực tiếp (không nhắc C1E, CE; hai hạng này theo điểm đ và Phụ lục V mục B.I 1.3). Phụ lục IV, V chỉ ghi *kiểm tra thiết bị chấm điểm tự động*. Riêng Phụ lục II mục B.I 2 ghi sát hạch viên B1 *điều hành thiết bị chấm điểm tự động* và qua thiết bị mà ghi lỗi, lệch với Điều 4; trang theo Điều 4, vì điều này quy định cách chấm của từng hạng: cách hiểu của trang. Phần Bối cảnh ở trên ghi điều biết được ngày 13/12/2026.

## Hệ quả

- Thêm bảy hạng là dữ liệu (`course.json`, khối `simulator`), cộng một lần sửa code cho loại sân, hình xe, rơ moóc và người chấm. A1, A thêm `scoring: "device"` vào dữ liệu, phát hành trước trang (trang cũ không đọc `scoring`), nên A1, A không lúc nào ghi người chấm *chưa kiểm được*.
- Hình đúng tới đâu phụ thuộc vào kích thước xe minh họa và các cách hiểu về đường đi (góc gấp chữ chi, LCF, hướng lượn, vòng trở lại, vị trí đỗ); `note` của sân nói rõ. Có số xe thật hay bản vẽ Hình 6, 18, 19, 20 thì chỉ chạy lại bộ dựng.
- Thứ tự phát hành: `scoring` của A1, A, rồi trang, rồi dữ liệu bảy hạng sân hình: trang cũ từ chối `kind: "figure"` là từ chối cả module, mất luôn lý thuyết của bảy hạng.
- Cấm (sân xe mô tô, sân hình): câu về người chấm suy từ loại sân hay hạng; sân ô tô giữ *Máy chấm*, *Xe tự chấm* theo loại sân; *như máy chấm* khi bộ luật không ghi `device`.

## Xem lại khi

Có bản vẽ hay video chính thức của hình chữ chi, 05 cọc hay ghép dọc nhóm E; có kích thước xe thi thật của B1 và các hạng E.
