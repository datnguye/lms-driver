# Quyết định

Vì sao LMS được xây như vậy. Pull request trái với một quyết định đã chấp nhận thì thêm một bản ghi mới thay thế nó. Sao chép `0000-template.md`.

| # | Quyết định | Trạng thái |
|---|---|---|
| [0001](0001-spec-first-quality-gates.md) | Hợp đồng đi trước, mọi thay đổi qua cổng | Chấp nhận, thu hẹp bởi 0008 |
| [0002](0002-static-spa.md) | Một SPA tĩnh, không máy chủ | Chấp nhận, thu hẹp bởi 0017, 0029 |
| [0003](0003-modules-are-folders.md) | Module là một thư mục dữ liệu | Chấp nhận, thu hẹp bởi 0016 |
| [0004](0004-progress-in-the-browser.md) | Tiến độ người học nằm trong trình duyệt | Chấp nhận |
| [0005](0005-official-question-bank.md) | Dùng nguyên văn bộ 600 câu chính thức | Chấp nhận |
| [0006](0006-dated-rule-sets.md) | Luật thi là các bộ có ngày hiệu lực | Chấp nhận |
| [0007](0007-github-pages.md) | Phát hành lên GitHub Pages, tên miền riêng | Chấp nhận, thu hẹp bởi 0017 |
| [0008](0008-coverage-pure-e2e-page.md) | Phủ 100% hàm thuần, trang đo bằng hành trình E2E | Chấp nhận, đường dẫn theo 0028 |
| [0009](0009-data-repo.md) | Dữ liệu module nằm ở repo riêng, trang nạp qua link raw đặt trong cấu hình | Chấp nhận, thu hẹp bởi 0017 |
| [0010](0010-three-layers.md) | Mã nguồn chia ba lớp: trình bày, nghiệp vụ, dữ liệu | Chấp nhận, thay một phần bởi 0028 |
| [0011](0011-adsense-with-consent.md) | Quảng cáo Google AdSense, chỉ sau khi người học chọn (thay một phần 0002, 0009; thu hẹp 0004) | Chấp nhận, thay một phần bởi 0029 |
| [0012](0012-sa-hinh-on-bang-the-bai.md) | Ôn sa hình bằng thẻ bài, diễn tập và hình 2D, không 3D | Chấp nhận, thu hẹp bởi 0019 (thu hẹp của 0021 bỏ ở 0023) |
| [0013](0013-hoi-google-bang-link.md) | Hỏi Google bằng một link người học tự bấm (thu hẹp 0004) | Chấp nhận |
| [0014](0014-luat-moi-tam-tinh.md) | Luyện luật mới với cấu trúc đề tạm tính (thu hẹp 0006) | Chấp nhận |
| [0015](0015-may-chu-tin.md) | Máy chủ tin nhỏ cho trang Tin tức (thu hẹp 0002) | Chấp nhận |
| [0016](0016-bo-cau-goc.md) | Hạng dùng chung bộ câu gốc (thu hẹp 0003) | Chấp nhận |
| [0017](0017-trang-cho-google.md) | Trang tĩnh cho Google lúc build (thu hẹp 0002, 0007, 0009) | Chấp nhận, thu hẹp bởi 0035 |
| [0018](0018-dung-khong-mang.md) | Cài lên màn hình chính và dùng không cần mạng (thu hẹp 0002, 0009) | Chấp nhận, thay một phần bởi 0027 |
| [0019](0019-san-xe-mo-to.md) | Sân xe mô tô: sơ đồ tĩnh có mốc từng bước, không khẩu lệnh (thu hẹp 0012) | Chấp nhận, thay một phần bởi 0020 |
| [0020](0020-xe-may-chay.md) | Xe máy chạy trên sân xe mô tô theo đường đi mẫu (thay một phần 0019) | Chấp nhận (thu hẹp của 0021 bỏ ở 0023) |
| [0021](0021-game-chay-bang-lai.md) | Trò chơi là các trang canvas trong SPA, tự vẽ, nhạc tự soạn, không tài nguyên từ nơi khác | Chấp nhận, thay một phần bởi 0022, 0023 |
| [0022](0022-cong-dung-sai.md) | Chạy Bằng Lái hỏi Đúng/Sai về một đáp án, bảng câu hỏi gọn (thay một phần 0021) | Chấp nhận, thay một phần bởi 0025 |
| [0023](0023-it-game-ma-chat.md) | Ít trò chơi mà chất: bỏ Ghép biển báo và Sa hình mini (thay một phần 0021) | Chấp nhận |
| [0024](0024-duong-truong-trong-tro-choi.md) | Đường trường trong trò chơi chấm bằng bảng lỗi nguyên văn của bộ luật, luật trò chơi ghi rõ | Chấp nhận |
| [0025](0025-dap-an-gop-va-bang-phu.md) | Cổng Đúng/Sai bỏ đáp án gộp, bảng câu hỏi phủ vùng chơi trên điện thoại (thay một phần 0022) | Chấp nhận |
| [0026](0026-link-mang-trang-thai.md) | Học chung, chơi chung bằng link mang trạng thái, không máy chủ | Chấp nhận, thu hẹp bởi 0029 |
| [0027](0027-mo-ngay-tu-may.md) | Mở ngay từ bản lưu trong máy, dữ liệu làm mới phía sau (thay một phần 0018) | Chấp nhận |
| [0028](0028-lat-tinh-nang.md) | Mã nguồn xếp theo lát tính năng, tệp trung tâm chỉ đăng ký (thay một phần 0010) | Chấp nhận |
| [0029](0029-google-analytics-co-hoi-y.md) | Đếm lượt truy cập bằng Google Analytics, chỉ sau khi người học đồng ý (thu hẹp 0002, 0026; thay một phần 0011) | Chấp nhận |
| [0030](0030-san-hinh-xe-theo-hang.md) | Sân hình: B1 và các hạng E vẽ từ nét, xe theo hạng, rơ moóc kéo theo; người chấm theo bộ luật (mở rộng 0019, 0020) | Chấp nhận |
| [0031](0031-cau-bien-bao-tu-soan.md) | Trò chơi hỏi câu biển báo tự soạn, không dùng lại câu của bộ 600 (thay 0025 về đáp án gộp, một phần 0021, 0022, 0023, 0024) | Chấp nhận |
| [0032](0032-gop-trang-sa-hinh-trung.md) | Gộp trang sa hình của các hạng cùng bài thi, thêm trang biển báo và bài hướng dẫn (mở rộng 0017) | Chấp nhận |
| [0033](0033-bai-hoc-hinh-ve-svg.md) | Bài học trực quan vẽ bằng SVG trong trang, soạn theo skill Visualize, không nhúng trang 3D của skill | Chấp nhận, mở rộng bởi 0036 |
| [0034](0034-xanh-bien-chi-dan.md) | Màu nhấn xanh biển chỉ dẫn, logo đầu dê, bớt kiểu nút, bỏ nhãn Beta | Chấp nhận |
| [0035](0035-trang-cau-khong-len-google.md) | Trang từng câu hỏi không lên Google (thu hẹp 0017) | Chấp nhận |
| [0036](0036-hinh-giong-that.md) | Hình bài học giống thật bằng ánh sáng và chất liệu tự vẽ trong SVG, không ảnh chụp, không 3D (mở rộng 0033) | Chấp nhận |
