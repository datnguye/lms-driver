# Thực hành code

Những gì một thay đổi trong `src/` hay `.claude/hooks/` phải làm đúng. `code-reviewer` đi qua từng mục, theo thứ tự, và nói mục nào đạt; mỗi phát hiện dẫn số mục. Phát hiện nào dạy điều mới thì thành một mục ở đây.

## Hình dạng

1. **JavaScript ES module thuần**, không build, không TypeScript. JSDoc cho hàm export khi tên chưa đủ rõ.
2. **Hàm thay vì class.** Chỉ dùng class khi giữ trạng thái qua nhiều lần gọi; khi đó một class một tệp, đặt tên theo class.
3. **Import tĩnh, tất cả ở đầu tệp**, đường dẫn tương đối trong `src/`, `node:` cho thư viện chuẩn. Không `import()` động.
4. **Giữ ba lớp** ([0010](../decisions/0010-three-layers.md)): trình bày (DOM, định tuyến, sự kiện: `core/presentation/` và các tệp của một lát) → nghiệp vụ (luật, tiến độ; không DOM: `core/business/` và `business/` của một lát) → dữ liệu (`fetch`, Web Storage; không luật: `core/data/`). Trình bày không gọi `fetch` hay `localStorage`; chỉ `core/business/services.js` nối nghiệp vụ với dữ liệu. Không phụ thuộc runtime nào khi chưa có bản ghi quyết định; thư viện trình duyệt được vendor vào `src/web/vendor/` kèm giấy phép.
5. **Tính năng nằm trong lát của nó** ([0028](../decisions/0028-lat-tinh-nang.md)): trang, sự kiện, HTML, luật riêng và CSS của một tính năng ở `src/web/features/<tính năng>/` (`index.js` khai đường dẫn, đầu trang, trang, sự kiện, trạng thái trang, `css`); test ở `test/web/features/<tính năng>/`. Các tệp trung tâm chỉ đăng ký: `features/index.js` một import và một mục mỗi tính năng; vỏ trang (`core/presentation/app.js`, `common.js`) và `assets/style.css` không có nhánh hay quy tắc riêng cho một tính năng. Một thứ chỉ vào `core/` khi từ hai tính năng trở lên dùng nó. Một thay đổi tính năng mà diff đụng `core/` hay lát khác thì phải nói vì sao.
6. **Không comment trong dòng.** Tên tự giải thích; ngoại lệ là dấu `lazy:` và một *lý do* thật sự. JSDoc thì được.
7. **Không tùy chọn phòng xa.** Không cấu hình không ai đặt, không interface một cài đặt, không factory một sản phẩm.
8. **Code bằng tiếng Anh**: định danh, JSDoc, thông báo lỗi trong log. Chữ người học thấy bằng tiếng Việt, theo ontology.

## Hành vi

9. **Lỗi cụ thể.** `catch` kiểm thứ nó bắt (`error.code`, `instanceof`) và ném lại phần còn lại; không nuốt mọi lỗi.
10. **Tác dụng phụ được tiêm vào** lớp nghiệp vụ và dữ liệu (`now`, `random`, `storage`, `fetch`) để test nhanh, kín, có seed và không chạm mạng.
11. **Văn bản được escape.** Nội dung câu hỏi, đáp án, tên module tới HTML chỉ qua `esc()` hoặc `textContent`.
12. **Tĩnh và đường dẫn tương đối.** Trang chạy được dưới mọi đường dẫn gốc của static host; không URL tuyệt đối trong code (trừ link ra ngoài), không tài nguyên từ xa ngoài dữ liệu ở URL của `config.json`, script AdSense theo [0011](../decisions/0011-adsense-with-consent.md) và `gtag.js` của Google Analytics theo [0029](../decisions/0029-google-analytics-co-hoi-y.md), mỗi script sau khi người học đồng ý mục của nó, và máy chủ tin cùng ảnh nhỏ của trang gốc ở **Tin tức** theo [0015](../decisions/0015-may-chu-tin.md).
13. **Luật thi là dữ liệu có ngày.** Số câu, điểm đạt, thời gian, câu điểm liệt nằm trong các bộ luật của `module.json`; code đọc bộ luật của đề, không viết cứng, không giả định chỉ có một bộ. Ngày hôm nay luôn là `now` tiêm vào.
14. **Đáp án không rời trình duyệt.** Code của trang không gửi gì đi; tiến độ chỉ trong `localStorage`. Script AdSense ([0011](../decisions/0011-adsense-with-consent.md)) và `gtag.js` ([0029](../decisions/0029-google-analytics-co-hoi-y.md)) là hai bên thứ ba duy nhất chạy trong trang, mỗi script chỉ tải sau khi người học đồng ý; Analytics chỉ nhận `page_view` với `page_location` đã cắt (`pageLocation`) và `scroll` của Enhanced measurement, không sự kiện nào khác của trang; link **Hỏi Google** ([0013](../decisions/0013-hoi-google-bang-link.md)) chỉ gửi câu đang xem khi người học bấm; link **Góp ý** và **Báo lỗi câu hỏi** chỉ mang hạng và số câu (không có đáp án) tới Google Form khi người học bấm; **Tin tức** chỉ gửi một `GET` trơn tới máy chủ tin ([0015](../decisions/0015-may-chu-tin.md)).

## Test

15. **Mỗi module code có test** ở `test/<cùng đường dẫn>/<module>.test.mjs` (`node:test`), fail khi không có thay đổi.
16. **Phủ 100% dòng, nhánh và hàm** (`npm test`). Nhánh chưa phủ: hỏi trước nó có xảy ra không; không thì xóa. Chỉ khối CLI cuối script được nằm trong `node:coverage disable`.
17. **Test DRY.** Phần dựng chung nằm trong `test/helpers.mjs`; lặp qua bảng trường hợp thay vì chép test.
18. **Không test nào chạm home thật hay mạng.** Rút đề dùng `random` có seed.
