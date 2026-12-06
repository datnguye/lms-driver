const NEWS_SOURCES = [['vnexpress', 'VnExpress'], ['tuoitre', 'Tuổi Trẻ'], ['vietnamnet', 'VietNamNet']];
const NEWS = [
  ['tuoitre', 0, '11:00', 'Mẫu tiêu đề: phát hiện thí sinh mang thiết bị điện tử vào phòng thi sát hạch', 'Đoạn mô tả ngắn lấy từ RSS của báo, tối đa khoảng hai dòng để người đọc biết bài nói gì trước khi bấm sang báo gốc.'],
  ['vietnamnet', 0, '07:28', 'Mẫu tiêu đề tin về đề xuất trừ điểm giấy phép lái xe', 'Phần xem trước cắt gọn, không chép nội dung bài viết.'],
  ['vnexpress', 0, '07:41', 'Mẫu tiêu đề tin về lịch thi sát hạch cuối năm', 'Một hai câu đầu do báo tự viết trong RSS.'],
  ['tuoitre', 1, '20:15', 'Mẫu tiêu đề tin hôm qua về một trung tâm sát hạch mới đủ điều kiện', 'Đoạn xem trước của tin hôm qua.'],
  ['vietnamnet', 1, '18:02', 'Mẫu tiêu đề tin hôm qua về tài xế lớn tuổi phải kiểm tra để giữ bằng lái', 'Đoạn xem trước, có khi dài nên được cắt bớt bằng dấu ba chấm cho gọn trong hai dòng trên điện thoại…'],
  ['vnexpress', 1, '09:30', 'Mẫu tiêu đề tin hôm qua về quy định mới cho người học lái', 'Đoạn xem trước.'],
];
/** A drawn stand-in for a source's thumbnail (the mockup loads nothing remote); a source without pictures gets the news icon. */
const thumb = (src) => (src === 'vnexpress' ? `<span class="news-thumb" aria-hidden="true">${ICON.news}</span>` : `<svg class="news-thumb" viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" fill="#7a8b6f"/><circle cx="92" cy="20" r="10" fill="#e9d49a"/><path d="M0 80 40 38 70 62 90 46 120 70V80Z" fill="#4f5d47"/></svg>`);
function newsView() {
  const head = '<h1>Tin tức</h1><p class="muted">Tin về học và thi bằng lái hôm nay và hôm qua, từ các báo. Bấm để đọc bài ở trang gốc.</p>';
  if (S.news === 'loading') return `${head}<div class="empty" role="status">Đang tải tin…</div>`;
  if (S.news === 'error') return `${head}<div class="empty" role="alert">Chưa tải được tin lúc này. <button id="news-retry">${ICON.refresh}Thử lại</button></div>`;
  const shown = S.news === 'empty' ? [] : NEWS.filter(([src]) => !S.newsSource || src === S.newsSource);
  const name = (id) => NEWS_SOURCES.find(([x]) => x === id)[1];
  const chips = S.news === 'empty' ? '' : `<div class="chips" role="group" aria-label="Nguồn tin" style="margin:12px 0">${[['', 'Mọi nguồn'], ...NEWS_SOURCES].map(([id, label]) => `<button class="btn" data-source="${id}" aria-pressed="${S.newsSource === id}">${esc(label)}</button>`).join('')}</div>`;
  const day = (d, title) => {
    const items = shown.filter(([, at]) => at === d);
    return items.length ? `<section aria-labelledby="h-day-${d}"><h2 class="section-h" id="h-day-${d}">${title}</h2><ul class="news-list">${items.map(([src, , time, title, text]) => `<li class="panel news-card">${thumb(src)}<div><h3><a href="https://example.com/" target="_blank" rel="noopener noreferrer">${esc(title)}<span class="sr-only"> (mở tab mới)</span></a></h3><p class="news-text">${esc(text)}</p><p class="muted small">${esc(name(src))} · ${time}</p></div></li>`).join('')}</ul></section>` : '';
  };
  const latest = S.news === 'latest' ? `<section aria-labelledby="h-latest"><h2 class="section-h" id="h-latest">Tin mới nhất</h2><p class="muted">Hôm nay và hôm qua chưa có tin mới. Đây là 3 tin gần nhất.</p><ul class="news-list">${NEWS.slice(3, 6).map(([src, , time, title, text]) => `<li class="panel news-card"><span class="news-thumb" aria-hidden="true">${ICON.news}</span><div><h3><a href="https://example.com/" target="_blank" rel="noopener noreferrer">${esc(title.replace(' hôm qua', ''))}</a></h3><p class="news-text">${esc(text)}</p><p class="muted small">${esc(name(src))} · 18/11/2026 ${time}</p></div></li>`).join('')}</ul></section>` : '';
  const body = latest || (shown.length ? `${day(0, 'Hôm nay')}${day(1, 'Hôm qua')}` : '<div class="empty">Chưa có tin nào về học và thi bằng lái.</div>');
  return `${head}${chips}${body}<p class="muted small news-note">Trang chỉ hiện tiêu đề, ảnh nhỏ và đoạn mô tả mà nguồn tự đăng; bài viết thuộc về trang gốc.</p>`;
}

