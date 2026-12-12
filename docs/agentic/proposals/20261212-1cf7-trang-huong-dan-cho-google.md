# 20261212-1cf7. Trang hướng dẫn cho Google: lộ trình, ngày thi, sa hình

- Trạng thái: Chấp nhận
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Trang cho Google", "Module" (`chapters[].intro`, `groups[].intro`)

## Vấn đề

AdSense từ chối trang (12/12/2026) với hai lý do: *Low value content* và *Google-served ads on screens without publisher-content*. Google chỉ thấy trang chủ (phần lớn là thẻ dẫn), 600 trang câu hỏi nguyên văn bộ đề chính thức (hàng trăm trang khác cũng đăng) và vài trang chương, hạng chỉ có danh sách. Phần trang tự viết (lộ trình lấy bằng, ngày thi, 11 thẻ bài sa hình với các bước, mốc căn, lỗi hay mắc) nằm sau `#` của SPA nên máy tìm kiếm và người duyệt không thấy.

## Sự thật đã kiểm chứng

- `npm run site` dựng 624 trang (`sitemap.xml` trên site thật, 12/12/2026): 600 trang câu, 6 trang chương, trang bộ câu, trang hạng.
- `lms-data`: `b` có `journey` (9 bước, 5 mốc), `day`, `simulator`; `a1` có `journey`, `simulator`; `a` có `simulator`. `course.json` của `b` có 11 bài, mỗi bài có `lesson` (`goal`, `steps`, `look`, `traps`); tổng chữ của `journey`, `day` và sân khoảng 4.600 từ, đều do trang viết.
- Giải thích câu hỏi: 594/600 câu có `explain`, trung bình 43 từ (lệnh `node` trên `b/questions.json`).
- Trang khởi đầu đã 11 ngày (commit đầu tiên 01/12/2026).

## Đề xuất

1. Trang cho Google thêm, cho mỗi hạng có module tương ứng:
   - `/hang/<id>/lo-trinh/` (module có `journey`): **Lộ trình lấy bằng**.
   - `/hang/<id>/ngay-thi/` (module có `day`): **Chuẩn bị ngày thi**.
   - `/hang/<id>/sa-hinh/` và `/hang/<id>/sa-hinh/bai-<no>/` (module có `simulator`): danh sách 11 bài và **Thẻ bài** dạng chữ.
   Chữ lấy nguyên từ dữ liệu, không viết lại; trang không phụ thuộc ngày build (mục có `from`/`until` ghi nhãn ngày thay vì ẩn; bảng lỗi theo từng bộ luật kèm khoảng ngày).
2. `chapters[].intro` và `groups[].intro` (tùy chọn) trong `module.json`: một đoạn giới thiệu chương hay nhóm, hiện trên trang chương cho Google.
3. Trang hạng và phần giới thiệu tĩnh của trang chủ dẫn tới các trang mới.
4. Trang **Giới thiệu** tĩnh `/gioi-thieu/` (trang là gì, dữ liệu từ đâu, ai làm, liên hệ), link ở chân mọi trang cho Google: mọi hướng dẫn duyệt AdSense đều khuyên có.

## Thay đổi đặc tả

Xem mục **Trang cho Google** và **Module** trong `docs/agentic/spec.md` (cùng commit).

## Test

- Unit (`test/site/pages.test.mjs`): mỗi trang mới có đúng đường dẫn, tiêu đề, chữ của dữ liệu đã `esc`; module không có `journey`/`day`/`simulator` thì không có trang đó; mục `from`/`until` có nhãn ngày; thẻ bài có bước số sàn, bước số tự động khi khác, bảng lỗi mỗi bộ luật; trang chương có `intro` khi có, không có thì như cũ; trang hạng có link khi có trang; sitemap liệt kê trang mới.
- E2E: không (trang tĩnh, không script). Ảnh `google-*` của `npm run shots` có thêm các trang mới.
- Mockup: không (0017: trang cho Google duyệt trên bản dựng thật).

## Chia việc

| Phần | Người làm | Đường dẫn | Sau |
|---|---|---|---|
| Trang | Claude | `src/site/pages.js`, `test/site/` | — |
| Dữ liệu | Claude | `lms-data/b/module.json` (`intro`) | — |

**Đường nối:** `sitePages()` giữ nguyên chữ ký; trang mới nằm trong mảng trả về.

## Ngoài phạm vi

- Sơ đồ sân trên trang tĩnh (cần biến màu của `features/sim/style.css`); trang tĩnh chỉ có chữ, link **Học bài này** mở SPA.
- Nghe khẩu lệnh, diễn tập, ô đánh dấu của ngày thi (cần script).
- Viết lại hay kéo dài giải thích 600 câu; bài viết hướng dẫn mới ngoài dữ liệu đã có.
- Ô quảng cáo trên trang cho Google (trang không có script).
- Bỏ hộp hỏi ý ở trang chủ.

## Câu hỏi mở

Không.
