# 20261227-b7a4. Thương hiệu uy tín hơn, bỏ Beta, trang câu không lên Google

- Trạng thái: Đã giao
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Giao diện", "Hình thương hiệu", "Danh mục", "Trang module", "Sa hình", "Trang cho Google"

## Vấn đề

Người học mới mở trang chưa thấy ngay câu hỏi lấy từ đâu, thấy màu đỏ ở cả nút lẫn chỗ sai, và thấy nhãn *Beta* ở phần sa hình. Google thì mới lập chỉ mục một trang.

## Sự thật đã kiểm chứng

- Tương phản giữa màu nhấn và màu báo sai cũ là 1,16:1 (sáng), 1,25:1 (tối), tính theo công thức WCAG.
- Search Console, 27/12/2026: xem [0035](../decisions/0035-trang-cau-khong-len-google.md).
- `simulator.beta` là `true` ở cả 15 module của `lms-data`, chỉ dùng để hiện nhãn.

## Đề xuất

1. Bảng màu xanh biển chỉ dẫn, logo con dê vẽ lại, **đầu dê** cho chỗ nhỏ ([0034](../decisions/0034-xanh-bien-chi-dan.md)).
2. **Dòng nguồn** ở đầu **Danh mục**; chân trang ghi *Trang độc lập, không thuộc cơ quan nhà nước*.
3. Bớt kiểu nút: một nút tô kín cho việc chính, còn lại như chữ.
4. Trang cho Google theo sáng tối của máy.
5. Bỏ nhãn *Beta*; thẻ hạng ghi *{n} bài sa hình*.
6. Trang câu `noindex`, ra khỏi `sitemap.xml`.

## Thay đổi đặc tả

Các mục trên, cùng commit.

## Test

- `test/web/assets/style.test.mjs`: chữ đạt 4,5:1 trên mọi nền, cả hai giao diện, trang và mockup; `auto` khớp giao diện sáng; ảnh chia sẻ khớp giao diện tối.
- `test/site/`: chỉ trang câu có `noindex`; sitemap bỏ trang câu; không trang nào có *Beta*.
- E2E: tiêu đề Sa hình không nhãn; **Dòng nguồn** ở Danh mục.
- `npm run shots`: 0 lỗi.

## Ngoài phạm vi

- Nộp lại AdSense (chờ lập chỉ mục), đổi ảnh đại diện Facebook và TikTok (việc của chủ trang).
- Màu trong hình bài học, sơ đồ sân, trò chơi.

## Câu hỏi mở

Không.
