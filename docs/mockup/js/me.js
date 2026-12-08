function privacyView() {
  return `<h1>Quyền riêng tư</h1><div class="panel stack privacy">
    <p><b>Tiến độ, đáp án, lịch sử thi và điểm sa hình</b> của bạn chỉ nằm trong trình duyệt này (localStorage). Code của trang không gửi chúng đi đâu, trừ câu bạn bấm <b>Hỏi Google</b>.</p>
    <p><b>Ảnh kết quả</b> để chia sẻ được vẽ ngay trong trình duyệt; ảnh chỉ rời máy khi bạn tự chia sẻ hay tải về.</p>
    <p><b>Chép link câu</b> và <b>Thách bạn</b>: link chỉ rời máy khi bạn tự gửi, và chỉ mang số câu, đề hay lượt chạy, điểm và tên bạn tự gõ (tên chỉ lưu trong trình duyệt này); không có tiến độ hay đáp án bạn đã chọn. Mở link bạn bè gửi thì trang không gửi gì đi.</p>
    <p><b>Bản sao lưu</b> cũng vậy: tạo và đọc trong trình duyệt, chỉ rời máy khi bạn tự gửi tệp.</p>
    <p><b>Tin tức</b>: trang lấy tin qua máy chủ tin của trang; ảnh nhỏ tải thẳng từ báo gốc nên báo thấy địa chỉ IP của bạn, như khi bạn mở báo.</p>
    <p><b>Hỏi Google</b>: khi bạn bấm nút này ở một câu sai, câu đó và đáp án bạn chọn được gửi cho Google.</p>
    <p><b>Báo lỗi câu hỏi</b>: mở Google Form của chủ trang, hạng và số câu nằm trong link nên Google thấy ngay khi mở (không có đáp án bạn chọn). <b>Góp ý</b> mở form trống. Google nhận thêm những gì bạn tự gõ.</p>
    ${S.analytics ? '<p><b>Thống kê lượt truy cập</b>: khi bạn đồng ý, Google Analytics đặt cookie <code>_ga</code> và nhận địa chỉ trang bạn đang mở (đã bỏ phần sau dấu ?), lúc bạn cuộn gần hết trang, loại máy, trình duyệt và vùng (Google không lưu địa chỉ IP); không có đáp án, điểm hay tên của bạn.</p>' : ''}
    ${S.ads ? '<p><b>Quảng cáo</b>: khi bạn đồng ý, Google và đối tác dùng cookie, mã định danh để hiện và đo quảng cáo; quảng cáo phù hợp với bạn (cá nhân hóa) chỉ khi bạn chọn như vậy. Xem và chỉnh ở <a href="https://myadcenter.google.com">Trung tâm quảng cáo của tôi (Google)</a>.</p>' : ''}
    <p><b>Mời cà phê</b>: trên điện thoại, nút mở trang MoMo của chủ trang; trang không gửi gì kèm.</p>
    ${S.ads || S.analytics ? '<p><b>Rút lại đồng ý</b> bất cứ lúc nào: <button data-consent-settings="page">Cài đặt quyền riêng tư</button></p>' : ''}
    <p><b>Dữ liệu câu hỏi và hình</b> lấy từ <a href="https://github.com/datnguye/lms-data">lms-data</a>. Liên hệ chủ trang qua <a href="https://github.com/datnguye">GitHub</a>.</p></div>`;
}
/** Cá nhân: a Phân tích row per class being learnt, then Sao lưu tiến độ (download, restore and the result of the last restore). */
function meView() {
  const exams = S.history.length; const drills = exams ? 41 + (S.restore?.drills ?? 0) : 0;
  const learning = MODULES.filter((m) => m.id === MODULES[0].id && (exams || S.learned.size));
  const row = (m) => { const r = readiness(m, selectedRule(m)); const word = r.n < 5 ? 'Chưa đủ 5 đề' : r.miss ? 'Chưa sẵn sàng' : '<span class="ok-t">✓ Sẵn sàng</span>'; return `<li><a class="panel guide-card" href="#/m/${m.id}/stats"><span class="path-ico" aria-hidden="true">${ICON.chart}</span><span><b>${esc(m.short)}</b><span class="muted">${word} · ${exams ? `Lần gần nhất ${S.history[0].correct}/${S.history[0].total}` : 'Chưa thi lần nào'}</span></span>${ICON.chev}</a></li>`; };
  const game = !exams && S.restore?.game;
  const summary = exams ? `<p><b>${exams} lần thi, ${drills} lần luyện ở 1 hạng</b></p>` : game ? '<p><b>Có dữ liệu trò chơi (kỷ lục, chuỗi ngày, Gara).</b></p>' : '<p class="muted">Chưa có tiến độ nào để sao lưu.</p>';
  const msg = !S.restore ? '' : game ? '✓ Đã khôi phục dữ liệu trò chơi. Tiến độ đang có được giữ nguyên.' : S.restore.ok ? `✓ Đã khôi phục: thêm ${S.restore.exams} lần thi và ${S.restore.drills} lần luyện. Tiến độ đang có được giữ nguyên.` : '✕ Tệp này không phải bản sao lưu của Ôn thi bằng lái. Tiến độ không đổi.';
  return `<h1>Cá nhân</h1>
    <section class="me-sec" aria-labelledby="h-me-stats"><h2 id="h-me-stats">Phân tích kết quả</h2>${learning.length ? `<ul class="me-classes">${learning.map(row).join('')}</ul>` : '<div class="empty">Chưa có hạng nào có tiến độ. Chọn một hạng ở <a href="#/">Danh mục</a> để bắt đầu.</div>'}</section>
    <section class="me-sec" aria-labelledby="h-me-backup"><h2 id="h-me-backup">Sao lưu tiến độ</h2><p class="muted">Tiến độ chỉ nằm trong trình duyệt này. Muốn ôn tiếp trên máy hay trình duyệt khác: tải bản sao lưu, gửi tệp sang máy kia (Zalo, email, Drive), rồi khôi phục ở đó.</p>
    <div class="grid-2 backup">
      <section class="panel" aria-labelledby="h-save"><h3 id="h-save">Tải bản sao lưu</h3>${summary}<div class="row"><button class="primary" id="backup-download" ${exams || game ? '' : 'disabled'}>${ICON.download}Tải bản sao lưu</button></div></section>
      <section class="panel" aria-labelledby="h-restore"><h3 id="h-restore">Khôi phục</h3><p class="muted">Chọn tệp sao lưu từ máy kia. Trang gộp vào tiến độ đang có, không xóa gì.</p>
        <div class="row"><label class="btn file-pick">${ICON.upload}Chọn tệp sao lưu<input type="file" id="restore-file" class="sr-only" accept=".json,application/json"></label></div>
        <p class="restore-msg ${S.restore?.ok ? 'ok' : 'bad'}" role="status">${msg}</p></section>
    </div>
    <p class="muted small" style="margin-top:16px">Tệp chỉ tạo và đọc trong trình duyệt, không gửi đi đâu.</p></section>`;
}
