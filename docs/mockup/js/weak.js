function weakView(m) {
  if (!S.history.length && !S.learned.size) return `<h1>Câu hay sai · ${esc(m.short)}</h1><div class="empty">Chưa có câu trả lời nào. Phân tích câu hay sai có sau bài thi hoặc chặng đầu tiên. <a href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a></div>`;
  const { rows, chapters, critical } = S.weak;
  const rate = (t) => (t.seen ? Math.round((t.wrong / t.seen) * 100) : null);
  const bar = (t) => (t.seen ? `<span class="rate"><span class="rate-bar" aria-hidden="true"><i style="width:${rate(t)}%"></i></span>${rate(t)}%</span>` : '—');
  const line = (name, t, href, label) => `<tr><td>${name}</td><td class="num hide-sm">${t.seen || '—'}</td><td class="num hide-sm">${t.seen ? t.wrong : '—'}</td><td>${bar(t)}</td><td><a href="${href}" aria-label="${label}">Ôn tập</a></td></tr>`;
  const at = Math.min(S.drillAt ?? 0, rows.length - 1);
  const drillHtml = () => {
    const { q, wrong, seen, last } = rows[at];
    const done = S.drill[q.id];
    const right = done?.chosen === q.answer;
    const tag = !done ? '' : right ? (done.streak >= 2 ? '<span class="tag ok">✓ Đã thuộc</span>' : '<span class="tag ok">✓ Đúng</span>') : `<span class="tag bad">✕ Sai, đáp án đúng là ${q.answer}</span>`;
    const end = at === rows.length - 1;
    return `<div class="weak-list"><p class="q-num" id="drill-pos" tabindex="-1">Câu ${at + 1}/${rows.length}</p><div class="row q-tags"><span class="tag">Câu ${q.id}</span><span class="tag bad">Sai ${wrong}/${seen} lần</span>${q.critical ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}<span class="muted">${last ? `Lần trước bạn chọn ${last}` : 'Lần trước bạn bỏ trống'}</span>${askBtn(q.id)}</div>
      ${questionHtml(m, q, '')}${done ? optionsHtml(m, q, done.chosen, 'review') : `<fieldset class="options"><legend class="sr-only">Luyện lại câu ${q.id}</legend>${q.options.map((o, i) => `<button class="option drill" data-drill="${q.id}" data-n="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(o)}</span></button>`).join('')}</fieldset>`}
      ${done ? `<div class="reh-verdict ${right ? '' : 'bad'}"><p>${tag}</p>${explainHtml(q)}${end ? `<p><b>✓ Xong lượt luyện</b></p><button class="primary" id="drill-again">${ICON.refresh}Làm lại từ đầu</button>` : `<button class="primary" id="drill-next">Câu tiếp theo${ICON.chev}</button>`}</div>` : ''}</div>`;
  };
  return `<h1>Câu hay sai · ${esc(m.short)}</h1>
    <p class="muted">Từ ${S.history.length} bài thi đã lưu trên trình duyệt này, các chặng đã học và các lần luyện ở đây. Một câu <b>thuộc</b> khi 2 lần trả lời gần nhất đều đúng.</p>
    <section class="panel" aria-labelledby="h-weaklist"><div class="row"><h2 id="h-weaklist" style="margin:0">Câu hay sai (${rows.length})</h2>${rows.length ? `<button class="quiet" id="drill-reset" style="margin-left:auto">${ICON.refresh}Làm lại từ đầu</button>` : ''}</div>
      ${rows.length ? `<p class="muted" style="margin:6px 0 12px">Từng câu một: bấm một đáp án để luyện lại; đáp án đúng hiện ngay.</p>${drillHtml()}` : '<p>✓ Bạn đã thuộc mọi câu từng sai.</p>'}</section>
    <section class="panel" style="margin-top:16px" aria-labelledby="h-chap"><h2 id="h-chap">Sai theo chương</h2>
      <div class="table-wrap"><table><thead><tr><th>Chương</th><th class="num hide-sm">Làm</th><th class="num hide-sm">Sai</th><th>Tỉ lệ sai</th><th><span class="sr-only">Ôn tập</span></th></tr></thead><tbody>
      ${chapters.map(({ c, ...t }) => line(esc(c.short), t, `#/m/${m.id}/study/${c.id}`, `Ôn ${esc(c.name)}`)).join('')}${line('<span class="tag crit">⚠ Câu điểm liệt</span>', critical, `#/m/${m.id}/study/critical`, 'Ôn câu điểm liệt')}
      </tbody></table></div></section>`;
}

