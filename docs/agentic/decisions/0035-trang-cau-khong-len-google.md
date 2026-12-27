# 0035. Trang từng câu hỏi không lên Google

- Trạng thái: Chấp nhận (thu hẹp [0017](0017-trang-cho-google.md))
- Ngày: 2026-12-27

## Bối cảnh

AdSense từ chối trang ngày 12/12/2026 vì *Low value content*. Search Console ngày 27/12/2026 (số liệu tới 21/12): 1 trang được lập chỉ mục, 974 trang chưa, trong đó 811 *Discovered* và 142 *Crawled - currently not indexed*. Sitemap có 816 địa chỉ, 600 là trang câu, phần lớn chữ là lời câu hỏi chính thức mà nhiều trang khác cùng chép ([0005](0005-official-question-bank.md) cấm viết lại).

## Quyết định

- Trang `/cau-hoi/<số>/` có `<meta name="robots" content="noindex">` và không nằm trong `sitemap.xml`. Không chặn ở `robots.txt`: bị chặn thì Google không đọc được `noindex`.
- Trang vẫn được dựng: link chia sẻ, ảnh xem trước và link từ trang chương, biển báo, hạng bằng cần nó.
- Trang chương, biển báo, hướng dẫn, hạng bằng và sa hình vẫn để Google lập chỉ mục.

## Hệ quả

Google có ít trang phải đọc hơn, phần lớn là nội dung trang tự viết. Người tìm nguyên văn một câu hỏi trên Google sẽ không thấy trang này. Không có gì bảo đảm Google lập chỉ mục phần còn lại hay AdSense duyệt.

## Xem lại khi

Phần lớn trang còn lại đã được lập chỉ mục mà lượt tìm vẫn ít, hoặc mỗi trang câu có thêm nội dung tự viết đáng kể.
