import { vehicleOf } from '../../core/business/classes.js';
import { dailyStatus } from '../daily/business/game-daily.js';
import { catalogue, gameStats, newlyUnlocked, selection, unlocked } from '../garage/business/game-unlocks.js';
import { ICON, fmtNumber } from '../../core/presentation/format.js';
import { spriteHtml } from '../game/game-sprites.js';


function card({ id, href, icon, title, text, state, art = '', go = 'Chơi' }) {
  return `<a class="panel path-card play-card" href="${href}" aria-labelledby="h-play-${id}" id="play-${id}">
    <span class="play-head"><span class="path-ico" aria-hidden="true">${icon}</span>${art}</span>
    <h2 id="h-play-${id}">${title}</h2>
    <p class="muted">${text}</p>
    <p class="path-state">${state}</p>
    <span class="path-go">${go} ${ICON.chev}</span></a>`;
}

function dailyState(saved, today) {
  const { played, streak } = dailyStatus(saved, today);
  const run = streak ? ` · chuỗi <b>${streak}</b> ngày` : '';
  return played ? `✓ Hôm nay: <b>${fmtNumber(played.score)}</b> điểm, đúng ${played.right}/${played.answered}${run}` : `Hôm nay chưa làm${run}`;
}

/** Trò chơi `#/m/<id>/play`: one card a game with its best or today's state, then Gara. */
export function playHubView(ctx, m) {
  const game = ctx.progress.game(m);
  const stats = gameStats(game);
  const { type } = vehicleOf(ctx.catalog.classes, m.id);
  const look = selection(game.unlocks, stats, type);
  const fresh = newlyUnlocked(stats, game.unlocks?.seen, type).length;
  return `<h1>Trò chơi</h1>
    <p class="muted">Ôn biển báo mà không thấy như đang ôn. Câu Đúng/Sai do trang tự soạn từ biển báo trong bộ 600 câu, đối chiếu quy chuẩn biển báo; không phải câu của đề thi.</p>
    <div class="play-grid">
      ${card({ id: 'game', href: `#/m/${m.id}/game`, icon: ICON[type], title: 'Chạy Bằng Lái', text: type === 'motorbike' ? 'Lái qua đèn, người đi bộ, xe ngược chiều; giữa đường là câu biển báo Đúng/Sai.' : 'Lái bài thi đường trường: làm theo lệnh của sát hạch viên, xử lý tình huống, trả lời câu biển báo Đúng/Sai.', state: game.best ? `Kỷ lục <b>${fmtNumber(game.best)}</b> điểm` : 'Chưa chạy lượt nào', art: spriteHtml('side', look, 'play-art') })}
      ${card({ id: 'daily', href: `#/m/${m.id}/daily`, icon: ICON.calendar, title: 'Thử thách hằng ngày', text: '20 câu biển báo, ai cũng như ai, mỗi ngày tính điểm một lần.', state: dailyState(game.daily, ctx.progress.today()) })}
      ${card({ id: 'garage', href: `#/m/${m.id}/garage`, icon: ICON.spark, title: 'Gara', text: type === 'motorbike' ? 'Xe, mũ và vệt đường cho dê, mở dần khi bạn chơi.' : 'Mẫu xe và vệt đường cho dê, mở dần khi bạn chơi.', go: 'Vào gara', state: `Đã mở <b>${unlocked(stats, type).length}/${catalogue(type).length}</b> món${fresh ? ` · <span class="tag new">${fresh} món mới</span>` : ''}` })}
    </div>`;
}
