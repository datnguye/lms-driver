# 20261219-6e2d. Trang biển báo, bài hướng dẫn và gộp trang sa hình trùng

- Trạng thái: Đã giao
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Trang cho Google", "Module" (`sign-groups.json`, `guides.json`)

## Vấn đề

AdSense từ chối trang vì nội dung ít giá trị (12/12/2026). Người tìm "biển cấm quay đầu" hay "60 câu điểm liệt" trên Google cũng không gặp trang này, dù trang có sẵn nội dung tự viết.

## Sự thật đã kiểm chứng

- `sitemap.xml` trên site thật (19/12/2026): 720 trang cho Google, 600 là trang câu hỏi, không trang biển báo nào.
- `signs.json`: 141 biển, 6 nhóm, mỗi biển có `look`, `statements`, `why`, `source` do trang viết.
- So phần nội dung các trang sa hình đã dựng: BE, D1E, D2E, DE giống hệt; C1E, CE giống hệt; C1, C, D1, D2, D khác nhau 2 đến 7 dòng mỗi bài, riêng bài 7 của C1 là ghép dọc, bốn hạng kia ghép ngang.
- 60 câu điểm liệt: 18 câu có dòng "Cả hai/ba ý trên", 14 câu dòng đó đúng, 4 câu (19, 26, 55, 72) là bẫy (lệnh `node` trên `b/questions.json`).
- Nội dung ba bài hướng dẫn và sáu đoạn giới thiệu nhóm biển: đối chiếu bằng `fact-prober` ngày 19/12/2026.

## Đề xuất

1. **Trang biển báo**: `/bien-bao/`, từng nhóm, từng biển.
2. **Cùng bài thi**: các hạng thi sa hình giống nhau chung trang; đường dẫn cũ là **trang chuyển**.
3. Ba **bài hướng dẫn**: 60 câu điểm liệt, lỗi sa hình hạng B, biển báo dễ nhầm.
4. Chân trang của trang học có link **Biển báo** và **Hướng dẫn** (mockup có cùng hai link).
5. Nộp lại AdSense sau khi Google đã lập chỉ mục các trang này (việc của chủ trang).

## Thay đổi đặc tả

Mục **Trang cho Google**, **Module** và [0032](../decisions/0032-gop-trang-sa-hinh-trung.md), cùng commit.

## Test

- Unit (`test/site/`): trang biển, nhóm, bài hướng dẫn; chữ giống nhau nói một lần, khác nhau ghi hạng; bài khác loại có trang riêng; trang chuyển đúng đích; tên biển không lộ ngoài phần gập của trang câu.
- Trên dữ liệu thật: mọi link và neo có đích, không trang nào dẫn vào trang chuyển, không hai trang bài sa hình nào giống nhau.
- Ảnh `google-*` của `npm run shots` có các trang mới. Mockup: không (0017).

## Ngoài phạm vi

- Bật quảng cáo (`ads` vẫn `null`).
- Kéo dài giải thích 600 câu; sáu câu chưa có giải thích.
- Sơ đồ sân trên trang tĩnh.

## Câu hỏi mở

Không.
