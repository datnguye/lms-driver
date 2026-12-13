# 20261213-5a3e. Sơ đồ sân lên ngay dưới chỗ chọn sân

- Trạng thái: Chấp nhận
- Tác giả: Dat Nguyen
- Mục đặc tả bị đụng: "Sa hình `#/m/<id>/sim`", "Module" (`course.json` của sân hình: cột Sơ đồ sân)

## Vấn đề

Chủ trang: *sơ đồ sân di chuyển lên chỗ chọn sân chứ, sao để dưới cùng thế?* Người học bấm **Sân** ở đầu trang nhưng sơ đồ của sân vừa chọn nằm tận cuối, sau hai thẻ học và danh sách bài; trên điện thoại phải cuộn mấy màn mới thấy sân đã đổi, nên mới phải có dòng *Sơ đồ, thẻ bài và diễn tập theo {tên sân}.* để báo.

## Sự thật đã kiểm chứng

- `src/web/features/sim/sim-page.js`: thẻ **Sơ đồ sân** nằm trong `.sim-grid` cạnh danh sách bài, sau dòng bộ luật và hai thẻ **1. Học từng bài**, **2. Diễn tập bài thi**.
- Tỉ lệ rộng/cao của các sân trong `lms-data` (lệnh `node` trên mọi `course.json`, `b/mien-dong.json`): từ 0,93 (D1) tới 4,73 (DE). Sân gần vuông (C, C1, D, D1, D2, B) ở cả bề rộng màn 1440 px sẽ cao hơn màn hình nếu không chặn; chặn cao 60vh thì ở màn 390 × 844 sân hẹp nhất vẫn rộng 470 px (lớn hơn 324 px của thẻ), ở 320 × 568 là 317 px (lớn hơn 254 px): trên điện thoại sơ đồ vẫn cả bề rộng thẻ.

## Đề xuất

Thứ tự trang Sa hình: tiêu đề và hàng chọn (**Xe bạn thi**, **Sân**), dòng *Sơ đồ, thẻ bài và diễn tập theo {tên sân}.* (module có từ hai sân), rồi thẻ **Sơ đồ sân** cả bề rộng (cùng dòng `note` và *Bấm số trên sơ đồ để mở bài.*), rồi dòng bộ luật và báo trước, hai thẻ học và diễn tập, rồi thẻ **{n} bài sát hạch** cả bề rộng (màn rộng từ 901 px: các dòng bài chia hai cột), rồi **Nghe khẩu lệnh máy chấm**. Sơ đồ cao tối đa 60% chiều cao màn hình nhưng không hẹp hơn 480 px (điện thoại xoay ngang cao 320–390 px: 60% chỉ còn khoảng 200 px, số bài 30 px dính nhau), ở giữa thẻ (số bài vẫn đúng chỗ trên sơ đồ). Mọi module: một sân hay nhiều sân, ô tô, xe mô tô, sân hình. Màn rộng từ 901 px: mỗi dòng bài cao bằng cả hàng, số bài và `›` thẳng hàng với dòng bên cạnh.

## Thay đổi đặc tả

Xem mục **Sa hình `#/m/<id>/sim`** (câu mở đầu, gạch **Sơ đồ sân**, thứ tự) và câu cột Sơ đồ sân của sân hình rộng hơn 95 m trong **Module** của `docs/agentic/spec.md` (cùng commit).

## Test

- E2E (`test/e2e/exam.e2e.mjs`): thẻ **Sơ đồ sân** đứng trước dòng bộ luật, hai thẻ học và danh sách bài (sân ô tô một sân, nhiều sân, xe mô tô, sân hình); sơ đồ các sân C1, C, D1, D2, D không cao quá 60% màn hình ở 390 và 1440 px (cao 900), số bài vẫn trên sơ đồ; ở 844 × 390 (điện thoại xoay ngang) sơ đồ sân C rộng ít nhất 480 px, nằm giữa thẻ, số bài không dính nhau; ở 1024 px hai dòng bài đầu cùng hàng, bài 1 bên trái, mỗi link cao bằng cả hàng; ở 900 px một cột; sân hình rộng vẫn vẽ chữ đúng cỡ ở 1024 px.
- Unit: không đổi hành vi thuần (chỉ thứ tự HTML); test hiện có giữ 100%.
- Mockup: `docs/mockup/js/sim.js` (trang Sa hình ô tô, xe mô tô, sân hình) và `docs/mockup/css/core.css`.

## Ngoài phạm vi

- Thu gọn sơ đồ hay chuyển sơ đồ thành thẻ đóng mở.

## Câu hỏi mở

Không.
