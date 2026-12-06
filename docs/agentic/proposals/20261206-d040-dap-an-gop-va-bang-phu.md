# 20261206-d040. Cổng Đúng/Sai bỏ đáp án gộp; bảng câu hỏi phủ vùng chơi trên điện thoại

- Trạng thái: Đã giao
- Tác giả: chủ dự án (giao quyết khi vắng, 06/12/2026), Claude
- Mục đặc tả bị đụng: "Chạy Bằng Lái" (Câu của lượt chạy, Bảng câu hỏi, Thời gian đọc, Điều khiển, Trong lúc chạy, Luật chơi), "Bản đồ" (Về đích), "Thử thách hằng ngày" (Câu của ngày)

## Vấn đề

Ở cổng Đúng/Sai, bảng hiện nội dung câu và **một** đáp án. Có đáp án chỉ gọi chung các đáp án khác (*Cả hai ý trên.*, *Ý 1 và ý 2.*): đứng một mình trên bảng nó không nói gì. Tệ hơn, khi đáp án đúng là *Cả hai ý trên.* mà bảng hiện *ý 1*, người học phải chọn **Sai** cho một ý đúng một phần: trò chơi dạy sai.

Trên điện thoại, câu dài khó đọc: bảng đè phần trên của đường, cao tối đa 75%, chữ nhỏ màu nhạt, nút Đúng/Sai 44px; trong khi xe đứng yên ở cổng, đường, bảng đồng hồ và thanh điều khiển vẫn chiếm chỗ mà không làm gì.

## Sự thật đã kiểm chứng

- Quét `lms-data` (bộ `b` 600 câu, `a1` 250 câu; 13 module khác đọc một trong hai qua `bank`) bằng `isCombined()`: `b` có 178 câu có ít nhất một đáp án gộp, 83 câu mà đáp án đúng là đáp án gộp; `a1` 84 và 36. Đáp án gộp nguyên văn, đủ cả hai bộ: *Cả ba ý trên.*, *Cả hai ý trên.*, *Ý 1 và ý 2.*, *Ý 1 và ý 3.*, *Ý 2 và ý 3.*, *Cả ba biển.*, *Cả hai biển.*, *Cả ba vạch.*, *Cả ba xe.*, *Cả hai xe.*, *Cả bốn xe.*, *Cả ba hướng.*, *Cả bốn hướng.*, *Cả hai xe đều đúng.*, *Cả 2 xe đều đúng.*, *Cả hai hướng đều được.*, *Cả ba vị trí A, B, C.*, *Tất cả các loại xe trên.*, *Tất cả các hướng trừ hướng 3.*, *Tất cả các hướng trừ hướng 4.* Một test trên `lms-data` ghim đúng danh sách này. *Tất cả các xe phải dừng lại trước ngã tư…* là một câu trọn, không gộp.
- Bỏ các câu đó, số câu làm được cổng của từng bản đồ (mọi module): Phố cổ 517/600 (`b`), 214/250 (`a1`); nhỏ nhất là Gara của `b1` (1 câu, trước là 2: mốc về đích cũ 2 không thể đạt nếu không đếm lại) và Làng quê của `a`, `a1`, `b1` (8 câu). Thử thách hằng ngày vẫn đủ 20 câu ở mọi module.
- Ảnh `temp/shots/game-board-long-light-390.png` (trước): câu dài nhất chiếm hết bảng 75%, nội dung cuộn, chữ 13px màu nhạt.

## Đề xuất

- **Đáp án gộp** (thuật ngữ mới, luật trò chơi): câu có đáp án đúng là đáp án gộp không bao giờ là cổng (không vào lượt chạy, số câu và mốc về đích của bản đồ, 20 câu của ngày); đáp án gộp không bao giờ là đáp án trên bảng (đáp án sai rút trong các đáp án sai không gộp; không còn thì hiện đáp án đúng). Câu đó vẫn có ở thi, ôn, Câu hay sai. Cùng lý do, một đáp án sai là **một phần của đáp án đúng** (*Biển 1.* khi đáp án là *Biển 1 và biển 2.*; *Hướng 1 và 4.* khi là *Hướng 1, 3 và 4.*; 24 cặp ở `b`, 4 ở `a1`, tìm bằng `shownWrong()`) không bao giờ là đáp án trên bảng.
- **Bảng phủ vùng chơi** trên điện thoại (rộng ≤520px) và cửa sổ thấp (cao ≤600px): bảng phủ cả vùng chơi, bảng đồng hồ và thanh điều khiển ẩn khi bảng hiện (hàng trên không đổi); nội dung cỡ, màu chữ thường, giãn dòng 1,5; đáp án trên bảng đậm, lớn hơn; hình tối đa 25%; nút Đúng/Sai 56px ở đáy, đáp án ngay trên; chỉ khi chữ thật dài phần nội dung mới cuộn riêng (bóng mờ ở mép); dòng nổi ở khoảng một phần ba từ trên, chỉ khi có dòng kết quả. Máy tính, máy tính bảng giữ bảng đè như cũ.
- **Luật chơi**, dòng điện thoại: *Ở cổng: chạm Đúng hay Sai, rồi chạm nút đó lần nữa hoặc Đi ngay để đi.* (bảng phủ đường nên không còn chạm mặt đường).

## Thay đổi đặc tả

Trong `docs/agentic/spec.md`, **Chạy Bằng Lái**: *Câu của lượt chạy* thêm “mà đáp án đúng không phải đáp án gộp” và đáp án sai “không phải đáp án gộp”; mục mới **Đáp án gộp**; **Bảng câu hỏi** thay “75%, 88%, chữ nhỏ hơn, hình 14%” bằng **Bảng phủ vùng chơi** như trên; **Thời gian đọc**: chạm mặt đường chỉ khi bảng không phủ vùng chơi; dòng điện thoại của **Luật chơi**; **Điều khiển** và **Trong lúc chạy**: thanh điều khiển, bảng đồng hồ ẩn khi bảng phủ. **Bản đồ** › **Về đích**: số câu của bản đồ chỉ đếm câu làm được cổng. **Thử thách hằng ngày** › **Câu của ngày**: chỉ câu làm được cổng. Ontology: **Đáp án gộp**, sửa **Đáp án trên bảng**, **Bảng câu hỏi**, **Đi ngay**. Quyết định mới [0025](../decisions/0025-dap-an-gop-va-bang-phu.md), thay một phần [0022](../decisions/0022-cong-dung-sai.md).

## Test

- Unit: `test/web/business/game-maps.test.mjs` (bảng `isCombined` có và không; `canGate`; `mapsOf` đếm câu làm được cổng, bỏ bản đồ không còn câu; đáp án gộp của `lms-data` đúng danh sách), `game.test.mjs` (`startRun` bỏ câu có đáp án gộp đúng; bảng đáp án trên bảng không gộp, mọi đáp án sai gộp thì hiện đáp án đúng), `game-daily.test.mjs` (20 câu, không câu nào có đáp án gộp đúng).
- E2E: mọi cổng của mọi hành trình kiểm câu trên bảng không có đáp án gộp đúng và đáp án trên bảng không gộp; ở 390×844, 390×667 và 320×568 khi bảng hiện: bảng phủ vùng chơi, bảng đồng hồ và thanh điều khiển ẩn, hai nút Đúng/Sai trọn và cao từ 56px, hàng trên không đổi chiều cao; chạm mặt đường để đi ngay chuyển sang máy tính bảng cảm ứng.
- Mockup: `game-board`, `game-board-long`, `game-board-fix`, `game-board-none`, `game-board-timeout`, `daily-board` ở 390 px cho thấy bảng phủ.

## Chia việc

Một người làm, không chia.

| Phần | Người làm | Đường dẫn | Sau |
|---|---|---|---|
| Luật và bảng | Claude | `src/web/business/game*.js`, `src/web/assets/game.css`, `src/web/presentation/game-page.js`, test | — |

**Đường nối:** `isCombined(option)`, `canGate(question)` export từ `business/game-maps.js`.

## Ngoài phạm vi

- Hiện đáp án gộp bằng cách ghép chữ các ý nó gọi (sẽ là chữ không nguyên văn, trái [0005](../decisions/0005-official-question-bank.md)).
- Đổi bảng trên máy tính, máy tính bảng (cao >600px và rộng >520px).
- Câu có đáp án gộp nhưng đáp án đúng là một ý lẻ: vẫn là cổng, chỉ không hiện đáp án gộp.

## Câu hỏi mở

Không có.
