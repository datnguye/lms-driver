function dailyView(m) {
  if (S.run) return S.run.over ? gameOverHtml(m) : gamePlayHtml(m, 'Thử thách hằng ngày');
  const d = S.game.daily;
  const done = d.date === S.today;
  const switches = `${driveWhat(m)}${vehicleHtml(m)}${gameSwitches(false)}`;
  const streak = d.streak ? `<p class="daily-streak lit">${FLAME}<span><b>Chuỗi ${d.streak} ngày</b> liên tiếp${d.longest > d.streak ? ` (dài nhất từng có: ${d.longest} ngày)` : ''}</span></p>` : `<p class="daily-streak">${FLAME}<span>Chưa có chuỗi ngày nào. Chạy hôm nay để nhóm lửa.</span></p>`;
  const body = done
    ? `<p class="daily-score"><b>${num(d.score)}</b> điểm · đúng ${d.right}/${DAILY_QUESTIONS}</p>${streak}
      <p class="muted">Hôm nay đã tính điểm rồi. Chạy lại thì cứ chạy, dê không chấm nữa; mai quay lại để giữ lửa.</p>${switches}
      <div class="row"><button class="primary" id="daily-share">${ICON.share}Chia sẻ ảnh</button>${challengeBtn('daily')}<button id="daily-replay">${ICON.refresh}Chạy lại (không tính điểm)</button></div>`
    : `${streak}${switches}
      <div class="row game-go-row"><button class="primary" id="daily-start">${ICON.play}Chạy thử thách hôm nay</button></div>
      <p class="muted small">Lượt chạy đầu tiên trong ngày được tính điểm và giữ chuỗi, kể từ câu trả lời đầu tiên. Thử thách luôn chạy đủ ${DAILY_QUESTIONS} câu và lái tới hết đường: lỗi và câu sai (cả câu điểm liệt) vẫn trừ Điểm thi nhưng không bao giờ hết lượt sớm. Đã trả lời câu đầu là ngày được tính, kể cả khi rời trang giữa chừng.</p>`;
  return `<section class="game game-start" aria-labelledby="game-h">${backRow(m)}<h1 id="game-h" tabindex="-1">Thử thách hằng ngày · ${esc(m.short)}</h1>
    <p class="muted">${fmtDate(S.today)} · ${DAILY_QUESTIONS} câu, ai ôn ${esc(m.short.replace(/^Hạng/, 'hạng'))} hôm nay cũng chạy đúng ${DAILY_QUESTIONS} câu này. Không ai được chép bài.</p>
    ${dailyRivalHtml()}
    <section class="panel daily-card" aria-labelledby="h-daily"><h2 id="h-daily">${done ? 'Kết quả hôm nay' : 'Hôm nay chưa chạy'}</h2>${body}</section>${rulesHtml(m, true)}</section>`;
}

/** Gara `#/m/<id>/garage`: the class's vehicle type (game-garage.js): models and trails, or on a xe máy bikes, outfits and trails. */
