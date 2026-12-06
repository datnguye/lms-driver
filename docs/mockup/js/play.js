function playCard({ id, href, icon, title, text, state, art = '', goLabel = 'Chơi' }) {
  return `<a class="panel path-card play-card" href="${href}" aria-labelledby="h-play-${id}" id="play-${id}">
    <span class="play-head"><span class="path-ico" aria-hidden="true">${icon}</span>${art}</span>
    <h2 id="h-play-${id}">${title}</h2><p class="muted">${text}</p><p class="path-state">${state}</p>
    <span class="path-go">${goLabel} ${ICON.chev}</span></a>`;
}
/** Trò chơi `#/m/<id>/play`: Chạy Bằng Lái and Gara by the class's vehicle type. */
function playHubView(m) {
  const g = S.game;
  const stats = gameStats();
  const type = vehicleType(m);
  const d = g.daily;
  const run = d.streak ? ` · chuỗi <b>${d.streak}</b> ngày` : '';
  const daily = d.date === S.today ? `✓ Hôm nay: <b>${num(d.score)}</b> điểm, đúng ${d.right}/${d.answered}${run}` : `Hôm nay chưa làm${run}`;
  const fresh = GARA.newlyUnlocked(stats, g.unlocks.seen, type).length;
  const bike = type === 'motorbike';
  return `<h1>Trò chơi</h1>
    <p class="muted">Ôn lý thuyết mà không thấy như đang ôn. Mỗi lần chọn Đúng ở Chạy Bằng Lái và Thử thách hằng ngày được lưu như một lần luyện ở Câu hay sai, nên chơi cũng là học.</p>
    <div class="play-grid">
      ${playCard({ id: 'game', href: `#/m/${m.id}/game`, icon: ICON[type], title: 'Chạy Bằng Lái', text: bike ? 'Lái qua đèn, người đi bộ, xe ngược chiều; giữa đường là câu Đúng/Sai.' : 'Lái bài thi đường trường: làm theo lệnh của sát hạch viên, xử lý tình huống, trả lời câu Đúng/Sai.', state: g.best ? `Kỷ lục <b>${num(g.best)}</b> điểm` : 'Chưa chạy lượt nào', art: SPRITES.spriteHtml('side', lookOf(m), 'play-art') })}
      ${playCard({ id: 'daily', href: `#/m/${m.id}/daily`, icon: ICON.calendar, title: 'Thử thách hằng ngày', text: '20 câu, ai cũng như ai, mỗi ngày tính điểm một lần.', state: daily })}
      ${playCard({ id: 'garage', href: `#/m/${m.id}/garage`, icon: ICON.spark, title: 'Gara', text: bike ? 'Xe, mũ và vệt đường cho dê, mở dần khi bạn chơi.' : 'Mẫu xe và vệt đường cho dê, mở dần khi bạn chơi.', goLabel: 'Vào gara', state: `Đã mở <b>${GARA.unlocked(stats, type).length}/${GARA.catalogue(type).length}</b> món${fresh ? ` · <span class="tag new">${fresh} món mới</span>` : ''}` })}
    </div>`;
}

