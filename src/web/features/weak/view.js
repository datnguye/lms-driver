import { MASTERY_STREAK } from './business/weak.js';
import { ICON, askFriendButton, esc } from '../../core/presentation/format.js';
import { explainHtml, optionsHtml, questionHtml } from '../../core/presentation/views.js';

const missRate = (t) => Math.round((t.wrong / t.seen) * 100);
function chapterRow(name, tally, href, label) {
  const rate = tally.seen ? `<span class="rate"><span class="rate-bar" aria-hidden="true"><i style="width:${missRate(tally)}%"></i></span>${missRate(tally)}%</span>` : '—';
  return `<tr><td>${name}</td><td class="num hide-sm">${tally.seen || '—'}</td><td class="num hide-sm">${tally.seen ? tally.wrong : '—'}</td><td>${rate}</td><td><a href="${href}" aria-label="${label}">Ôn tập</a></td></tr>`;
}

function drillVerdict(q, done) {
  if (done.chosen !== q.answer) return `✕ Sai, đáp án đúng là ${q.answer}`;
  return done.mastered ? '✓ Đã thuộc' : '✓ Đúng';
}

export function weakView(ctx, m) {
  const title = `<h1>Câu hay sai · ${esc(m.short)}</h1>`;
  const attempts = ctx.progress.history(m).length;
  const report = ctx.progress.weak(m);
  if (!report.seen.size) return `${title}<div class="empty">Chưa có câu trả lời nào. Phân tích câu hay sai có sau bài thi hoặc chặng đầu tiên. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const byId = new Map(report.missed.map((row) => [row.question.id, row]));
  const rows = ctx.ui.weakIds.map((id) => byId.get(id)).filter(Boolean);
  const at = Math.min(ctx.ui.weakAt, rows.length - 1);
  const drillHtml = () => {
    const { question: q, wrong, seen, lastChosen } = rows[at];
    const done = ctx.ui.drill[q.id];
    const last = at === rows.length - 1;
    const next = last ? `<p><b>✓ Xong lượt luyện</b></p><button class="primary" id="drill-again">${ICON.refresh}Làm lại từ đầu</button>` : `<button class="primary" id="weak-next">Câu tiếp theo${ICON.chev}</button>`;
    return `<p class="muted" style="margin:6px 0 12px">Từng câu một: bấm một đáp án để luyện lại; đáp án đúng hiện ngay.</p>
      <div class="weak-drill"><p class="q-num">Câu ${at + 1}/${rows.length}</p><div class="row q-tags"><span class="tag">Câu ${q.id}</span><span class="tag bad">Sai ${wrong}/${seen} lần</span>${q.critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}<span class="muted">${lastChosen ? `Lần trước bạn chọn ${lastChosen}` : 'Lần trước bạn bỏ trống'}</span>${askFriendButton(q.id)}</div>
        ${questionHtml(ctx, m, q, '')}${done ? optionsHtml(q, done.chosen, 'review') : `<fieldset class="options"><legend class="sr-only">Luyện lại câu ${q.id}</legend>${q.options.map((text, i) => `<button class="option drill" data-drill="${q.id}" data-n="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(text)}</span></button>`).join('')}</fieldset>`}${done ? `<div class="reh-verdict ${done.chosen === q.answer ? '' : 'bad'}"><p><b>${drillVerdict(q, done)}</b></p>${explainHtml(q)}${next}</div>` : ''}</div>`;
  };
  return `${title}<p class="muted">Từ ${attempts} bài thi đã lưu trên trình duyệt này, các chặng đã học và các lần luyện ở đây. Một câu <b>thuộc</b> khi ${MASTERY_STREAK} lần trả lời gần nhất đều đúng.</p>
    <section class="panel" aria-labelledby="h-weaklist"><div class="row"><h2 id="h-weaklist" style="margin:0">Câu hay sai (${rows.length})</h2>${rows.length ? `<button class="quiet" id="drill-reset" style="margin-left:auto">${ICON.refresh}Làm lại từ đầu</button>` : ''}</div>
      ${rows.length ? drillHtml() : '<p>✓ Bạn đã thuộc mọi câu từng sai.</p>'}</section>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-chap"><h2 id="h-chap">Sai theo chương</h2>
      <div class="table-wrap"><table><thead><tr><th>Chương</th><th class="num hide-sm">Làm</th><th class="num hide-sm">Sai</th><th>Tỉ lệ sai</th><th><span class="sr-only">Ôn tập</span></th></tr></thead><tbody>
      ${report.chapters.map((c) => chapterRow(esc(c.short), c, `#/m/${m.id}/study/${c.id}`, `Ôn ${esc(c.name)}`)).join('')}${chapterRow('<span class="tag crit">⚠ Câu điểm liệt</span>', report.critical, `#/m/${m.id}/study/critical`, 'Ôn câu điểm liệt')}
      </tbody></table></div></section>`;
}
