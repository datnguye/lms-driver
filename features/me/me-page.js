import { backupSummary } from './business/backup.js';
import { enabledServices } from '../../core/business/consent.js';
import { readiness } from '../stats/business/stats.js';
import { coverage } from '../weak/business/weak.js';
import { ICON, esc } from '../../core/presentation/format.js';

const RESULT = {
  full: '<p class="restore-msg bad" id="restore-result" tabindex="-1">✕ Bộ nhớ của trình duyệt đã đầy nên chưa khôi phục hết. Xóa bớt dữ liệu trang web khác rồi thử lại.</p>',
  bad: '<p class="restore-msg bad" id="restore-result" tabindex="-1">✕ Tệp này không phải bản sao lưu của Ôn thi bằng lái. Tiến độ không đổi.</p>',
  game: '<p class="restore-msg ok" id="restore-result" tabindex="-1">✓ Đã khôi phục dữ liệu trò chơi. Tiến độ đang có được giữ nguyên.</p>',
  done: ({ attempts, drills }) => `<p class="restore-msg ok" id="restore-result" tabindex="-1">✓ Đã khôi phục: thêm ${attempts} lần thi và ${drills} lần luyện. Tiến độ đang có được giữ nguyên.</p>`,
};

const VERDICT = (v) => (v.ready ? '<span class="ok-t">✓ Sẵn sàng</span>' : v.enough ? 'Chưa sẵn sàng' : 'Chưa đủ 5 đề');

/** Phân tích kết quả: one card per class being learnt, with its readiness and last score. */
function statsList({ catalog, progress }) {
  const modules = catalog.modules.filter((m) => progress.learning(catalog.modules).includes(m.id));
  if (!modules.length) return '<div class="empty">Chưa có hạng nào có tiến độ. Chọn một hạng ở <a href="#/">Danh mục</a> để bắt đầu.</div>';
  return `<ul class="me-classes">${modules.map((m) => {
    const history = progress.history(m);
    const verdict = readiness({ history, rule: progress.selectedRule(m), cover: coverage(m.questions, progress.weak(m)) });
    const last = history[0] ? `Lần gần nhất ${esc(history[0].correct)}/${esc(history[0].total)}` : 'Chưa thi lần nào';
    return `<li><a class="panel guide-card" href="#/m/${m.id}/stats"><span class="path-ico" aria-hidden="true">${ICON.chart}</span><span><b>${esc(m.short)}</b><span class="muted">${VERDICT(verdict)} · ${last}</span></span>${ICON.chev}</a></li>`;
  }).join('')}</ul>`;
}

/** Cá nhân `#/me`: the classes being learnt with their Phân tích, then Sao lưu: download the progress as a file, restore one by merging it in. */
export function mePage(ctx) {
  const { attempts, drills, games, classes } = backupSummary(ctx.backup().data);
  const any = attempts + drills + games > 0;
  const { restored } = ctx.ui;
  const result = RESULT[restored] ?? (!restored ? '' : restored.attempts + restored.drills === 0 && restored.games ? RESULT.game : RESULT.done(restored));
  return `<h1>Cá nhân</h1>
    <section class="me-sec" aria-labelledby="h-me-stats"><h2 id="h-me-stats">Phân tích kết quả</h2>${statsList(ctx)}</section>
    <section class="me-sec" aria-labelledby="h-me-backup"><h2 id="h-me-backup">Sao lưu tiến độ</h2>
    <p class="muted">Tiến độ chỉ nằm trong trình duyệt này. Muốn ôn tiếp trên máy hay trình duyệt khác: tải bản sao lưu, gửi tệp sang máy kia (Zalo, email, Drive), rồi khôi phục ở đó.</p>
    <div class="grid-2 backup">
      <section class="panel" aria-labelledby="h-save"><h3 id="h-save">Tải bản sao lưu</h3>
        ${!any ? '<p class="muted">Chưa có tiến độ nào để sao lưu.</p>' : attempts + drills ? `<p><b>${attempts} lần thi, ${drills} lần luyện ở ${classes} hạng</b></p>` : '<p><b>Có dữ liệu trò chơi (kỷ lục, chuỗi ngày, Gara).</b></p>'}
        <button class="primary" id="backup-download" ${any ? '' : 'disabled'}>${ICON.download}Tải bản sao lưu</button></section>
      <section class="panel" aria-labelledby="h-restore"><h3 id="h-restore">Khôi phục</h3>
        <p class="muted">Chọn tệp sao lưu từ máy kia. Trang gộp vào tiến độ đang có, không xóa gì.</p>
        <label class="btn" for="restore-file">${ICON.upload}Chọn tệp sao lưu</label><input class="sr-only" type="file" id="restore-file" accept=".json,application/json">
        ${result}</section>
    </div>
    <p class="muted small me-note">Tệp chỉ tạo và đọc trong trình duyệt, không gửi đi đâu.</p></section>`;
}

export function privacyView(ctx) {
  const on = enabledServices(ctx.catalog);
  return `<h1>Quyền riêng tư</h1><div class="panel stack privacy">
    <p><b>Tiến độ, đáp án, lịch sử thi và điểm sa hình</b> của bạn chỉ nằm trong trình duyệt này (localStorage). Code của trang không gửi chúng đi đâu, trừ câu bạn bấm <b>Hỏi Google</b>.</p>
    <p><b>Ảnh kết quả</b> để chia sẻ được vẽ ngay trong trình duyệt; ảnh chỉ rời máy khi bạn tự chia sẻ hay tải về.</p>
    <p><b>Chép link câu</b> và <b>Thách bạn</b>: link chỉ rời máy khi bạn tự gửi, và chỉ mang số câu, đề hay lượt chạy, điểm và tên bạn tự gõ (tên chỉ lưu trong trình duyệt này); không có tiến độ hay đáp án bạn đã chọn. Mở link bạn bè gửi thì trang không gửi gì đi.</p>
    <p><b>Bản sao lưu</b> cũng vậy: tạo và đọc trong trình duyệt, chỉ rời máy khi bạn tự gửi tệp.</p>
    ${ctx.catalog.news ? '<p><b>Tin tức</b>: trang lấy tin qua máy chủ tin của trang; ảnh nhỏ tải thẳng từ báo gốc nên báo thấy địa chỉ IP của bạn, như khi bạn mở báo.</p>\n    ' : ''}<p><b>Hỏi Google</b>: khi bạn bấm nút này ở một câu sai, câu đó và đáp án bạn chọn được gửi cho Google.</p>
    ${ctx.catalog.feedback ? '<p><b>Báo lỗi câu hỏi</b>: mở Google Form của chủ trang, hạng và số câu nằm trong link nên Google thấy ngay khi mở (không có đáp án bạn chọn). <b>Góp ý</b> mở form trống. Google nhận thêm những gì bạn tự gõ.</p>' : ''}
    ${on.analytics ? '<p><b>Thống kê lượt truy cập</b>: khi bạn đồng ý, Google Analytics đặt cookie <code>_ga</code> và nhận địa chỉ trang bạn đang mở (đã bỏ phần sau dấu ?), lúc bạn cuộn gần hết trang, loại máy, trình duyệt và vùng (Google không lưu địa chỉ IP); không có đáp án, điểm hay tên của bạn.</p>' : ''}
    ${on.ads ? '<p><b>Quảng cáo</b>: khi bạn đồng ý, Google và đối tác dùng cookie, mã định danh để hiện và đo quảng cáo; quảng cáo phù hợp với bạn (cá nhân hóa) chỉ khi bạn chọn như vậy. Xem và chỉnh ở <a href="https://myadcenter.google.com">Trung tâm quảng cáo của tôi (Google)</a>.</p>' : ''}
    ${ctx.catalog.donate?.link ? '<p><b>Mời cà phê</b>: trên điện thoại, nút mở trang MoMo của chủ trang; trang không gửi gì kèm.</p>' : ''}
    ${on.ads || on.analytics ? '<p><b>Rút lại đồng ý</b> bất cứ lúc nào: <button data-consent-settings="page">Cài đặt quyền riêng tư</button></p>' : ''}
    <p><b>Dữ liệu câu hỏi và hình</b> lấy từ <a href="https://github.com/datnguye/lms-data">lms-data</a>. Liên hệ chủ trang qua <a href="https://github.com/datnguye">GitHub</a>.</p></div>`;
}
