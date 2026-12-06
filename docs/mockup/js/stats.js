function statsView(m) {
  const head = `<h1>Phân tích · ${esc(m.short)}</h1>`;
  if (!S.history.length && !S.learned.size) return `${head}<div class="empty">Chưa có dữ liệu. Phân tích có sau bài thi hoặc chặng đầu tiên. <a class="nowrap" href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a></div>`;
  const rule = selectedRule(m);
  const elsewhere = S.history.length - ruleRuns(rule).length;
  const moved = elsewhere && !ruleRuns(rule).length ? `<p class="notice" role="note">${ICON.info}Bạn có ${elsewhere} lần thi theo luật khác, không tính ở đây. Đổi <b>Luyện theo</b> để xem.</p>` : '';
  return `${head}<div class="row rule-line"><p class="muted">Theo ${esc(rule.name)}, từ các lần thi, chặng và lần luyện trên trình duyệt này.</p>${rulePick(m)}</div>${moved}<div class="stats">${tilesHtml(m, rule)}<div class="grid-2">${readinessHtml(m, rule)}${timeHtml(rule)}</div>${scoreChartHtml(rule)}${chapterAccuracyHtml(m)}</div>`;
}
const ruleRuns = (rule) => S.history.filter((h) => h.rule === rule.name);
/** Six headline tiles: label with a ✓/✕ status tag, the number in text colour, a line saying what it counts and the bar it is held to. */
function tilesHtml(m, rule) {
  const runs = ruleRuns(rule);
  const recent = runs.slice(0, 5); const n = recent.length; const p = recent.filter((h) => h.passed).length;
  const avg = n ? recent.reduce((a, h) => a + h.correct, 0) / n : 0;
  const { total, seen } = coverOf(m.questions); const x = Math.floor((seen / total) * 100);
  const allPassed = runs.filter((h) => h.passed).length; const last10 = runs.slice(0, 10); const perExam = last10.reduce((a, h) => a + h.taken, 0) / (last10.length || 1);
  const mark = (ok) => (ok === null ? '' : ok ? '<span class="tag ok">✓<span class="sr-only"> đạt mức</span></span>' : '<span class="tag bad">✕<span class="sr-only"> chưa đạt mức</span></span>');
  const tile = (label, ok, value, sub, href) => `<${href ? `a href="${href}"` : 'div'} class="panel tile"><span class="tile-head"><span class="tile-label">${label}</span>${mark(ok)}${href ? ICON.chev : ''}</span><span class="tile-value">${value}</span><span class="tile-sub">${sub}</span></${href ? 'a' : 'div'}>`;
  return `<section class="tiles" aria-label="Tóm tắt">
    ${tile('Đạt gần nhất', n ? p >= 4 : null, n ? `${p}/${n}` : '—', n ? 'đề gần nhất · cần 4/5' : 'Chưa thi lần nào')}
    ${tile('Điểm TB', n ? avg >= rule.passMark : null, n ? `${avg.toFixed(1).replace('.', ',')}/${rule.questions}` : '—', n ? `${n} đề gần nhất · đạt từ ${rule.passMark}` : 'Chưa thi lần nào')}
    ${tile('Đã làm qua', x >= 90, `${x}%`, `${seen}/${total} câu · cần 90%`)}
    ${tile('Đề đã thi', null, runs.length, runs.length ? `${allPassed} lần đạt · tỉ lệ đạt ${Math.round((allPassed / runs.length) * 100)}%` : 'Chưa thi lần nào')}
    ${tile('Câu hay sai', null, S.weak.rows.length, 'câu chưa thuộc', `#/m/${m.id}/weak`)}
    ${tile('Tốc độ làm bài', null, last10.length ? `${Math.round(perExam / rule.questions)} <small>giây/câu</small>` : '—', last10.length ? `${mmss(Math.round(perExam))} mỗi đề · đề cho ${Math.round((rule.minutes * 60) / rule.questions)} giây/câu` : 'Chưa thi lần nào')}
  </section>`;
}
/** The three Mức sẵn sàng lines, each [met, text, next-step button], and the first one not met. */
function readiness(m, rule) {
  const recent = ruleRuns(rule).slice(0, 5); const n = recent.length; const p = recent.filter((h) => h.passed).length;
  const { total, seen } = coverOf(m.questions); const x = Math.floor((seen / total) * 100);
  const lines = [[p >= 4, n ? `Đạt ${p}/${n} đề gần nhất (cần 4/5)` : 'Chưa thi đề nào theo luật này (cần đạt 4/5 đề gần nhất)', `<button class="primary" id="start-exam">${ICON.play}Thi đề mới</button>`], [x >= 90, `Đã làm qua ${x}% bộ câu (cần 90%)`, `<a class="btn primary" href="#/m/${m.id}/learn">${ICON.cap}Học từ đầu</a>`]];
  const k = recent.filter((h) => h.reason === 'Sai câu điểm liệt').length;
  if (rule.criticalFails) lines.push([n > 0 && !k, !n ? 'Chưa thi đề nào để biết có sai câu điểm liệt không' : k ? `Sai câu điểm liệt ${k} lần trong ${n} đề gần nhất` : `Không sai câu điểm liệt trong ${n} đề gần nhất`, `<a class="btn primary" href="#/m/${m.id}/study/critical">${ICON.book}Ôn câu điểm liệt</a>`]);
  return { n, lines, miss: lines.find(([ok]) => !ok) };
}
function readinessHtml(m, rule) {
  const { n, lines, miss } = readiness(m, rule);
  const verdict = n < 5 ? `<b>Thi đủ 5 đề để biết mức sẵn sàng (đã thi ${n}).</b>` : miss ? '<b class="bad-t">Chưa sẵn sàng</b>' : '<b class="ok-t">✓ Bạn sẵn sàng đi thi lý thuyết.</b>';
  return `<section class="panel" aria-labelledby="h-ready"><h2 id="h-ready">Mức sẵn sàng</h2><p>${verdict}</p>
    <ul class="ready-list">${lines.map(([ok, text]) => `<li><span aria-hidden="true" class="${ok ? 'ok-t' : 'bad-t'}">${ok ? '✓' : '✕'}</span><span><span class="sr-only">${ok ? 'Đạt: ' : 'Chưa đạt: '}</span>${text}</span></li>`).join('')}</ul>
    ${miss ? `<div class="row">${miss[2]}</div>` : ''}
    <p class="muted small" style="margin:12px 0 0">Ngưỡng 4/5 và 90% là lựa chọn của trang, không phải luật thi.</p></section>`;
}
/** Điểm các lần thi: correct answers per attempt, oldest left, each a ✓ / ✕ dot, the pass mark dashed; the y axis starts just under the lowest score or the pass mark; the lines stretch, dots and labels keep their size; a table says the same to screen readers. */
function scoreChartHtml(rule) {
  const runs = ruleRuns(rule).slice(0, 20).reverse();
  const title = '<h2 id="h-score">Điểm các lần thi</h2>';
  if (!runs.length) return `<section class="panel" aria-labelledby="h-score">${title}<p class="muted">Chưa có lần thi nào theo ${esc(rule.name)}.</p></section>`;
  const total = rule.questions;
  const floor = Math.max(0, Math.min(rule.passMark, ...runs.map((h) => h.correct)) - 3);
  const x = (i) => (runs.length === 1 ? 50 : (i * 100) / (runs.length - 1));
  const y = (v) => (1 - (v - floor) / (total - floor)) * 100;
  const passed = runs.filter((h) => h.passed).length;
  const label = `Điểm ${runs.length} lần thi gần nhất: từ ${runs[0].correct} tới ${runs.at(-1).correct}, đạt ${passed} lần`;
  const line = runs.length > 1 ? `<polyline class="score-line" points="${runs.map((h, i) => `${x(i)},${y(h.correct)}`).join(' ')}"/>` : '';
  const dots = runs.map((h, i) => `<span class="dot ${h.passed ? 'pass' : 'fail'}" style="left:${x(i).toFixed(2)}%;top:${y(h.correct).toFixed(2)}%" title="${esc(h.at)}: ${h.correct}/${total}${h.passed ? '' : `, không đạt: ${esc(h.reason.toLowerCase())}`}">${h.passed ? '✓' : '✕'}</span>`).join('');
  const axis = [total, rule.passMark, floor].map((v) => `<span class="axis" style="top:${y(v).toFixed(2)}%">${v}</span>`).join('');
  return `<section class="panel" aria-labelledby="h-score">${title}<div class="chart" role="img" aria-label="${esc(label)}"><div class="chart-area" aria-hidden="true">${axis}
      <svg class="score-chart" viewBox="0 0 100 100" preserveAspectRatio="none"><line class="pass-line" x1="0" x2="100" y1="${y(rule.passMark)}" y2="${y(rule.passMark)}"/><line class="base" x1="0" x2="100" y1="100" y2="100"/>${line}</svg>${dots}</div></div>
    <p class="muted small chart-key">Cũ bên trái, mới bên phải · <span class="dot-key pass" aria-hidden="true">✓</span> đạt · <span class="dot-key fail" aria-hidden="true">✕</span> không đạt · <span class="dash-key" aria-hidden="true"></span> điểm đạt ${rule.passMark}${rule.criticalFails ? ' (✕ từ vạch đạt trở lên: sai câu điểm liệt)' : ''}</p>
    <div class="sr-only"><table><caption>${esc(label)}</caption><thead><tr><th>Lần</th><th>Ngày</th><th>Điểm</th><th>Kết quả</th></tr></thead><tbody>${runs.map((h, i) => `<tr><td>${i + 1}</td><td>${esc(h.at)}</td><td>${h.correct}/${total}</td><td>${h.passed ? 'Đạt' : `Không đạt: ${esc(h.reason)}`}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function chapterAccuracyHtml(m) {
  const rows = [...S.weak.chapters.map(({ c, seen, wrong }) => ({ name: esc(c.short), full: c.name, seen, wrong, href: `#/m/${m.id}/study/${c.id}` })), { name: '⚠ Câu điểm liệt', full: 'câu điểm liệt', ...S.weak.critical, href: `#/m/${m.id}/study/critical` }];
  const acc = (r) => (r.seen ? (r.seen - r.wrong) / r.seen : 2);
  const line = (r) => { const pct = Math.round(acc(r) * 100); return `<tr><td>${r.name}${r.seen ? `<span class="muted small">${r.seen - r.wrong}/${r.seen} lần trả lời</span>` : ''}</td><td>${r.seen ? `<span class="acc">${meter(r.seen - r.wrong, r.seen, `${r.full}: ${pct}% đúng`)}<b>${pct}%</b></span>` : '<span class="muted">Chưa làm</span>'}</td><td><a href="${r.href}" aria-label="Ôn ${esc(r.full)}">Ôn tập</a></td></tr>`; };
  return `<section class="panel" aria-labelledby="h-acc"><h2 id="h-acc">Theo chương</h2><p class="muted small" style="margin:0 0 4px">Yếu nhất trước. Tính từ mọi lần thi, chặng và lần luyện.</p>
    <div class="table-wrap"><table class="acc-table"><thead><tr><th>Chương</th><th>Đúng</th><th><span class="sr-only">Ôn tập</span></th></tr></thead><tbody>${rows.sort((a, b) => acc(a) - acc(b)).map(line).join('')}</tbody></table></div></section>`;
}
function timeHtml(rule) {
  const t = ruleRuns(rule).slice(0, 10).map((h) => h.taken);
  const body = t.length ? `<p>Trung bình <b>${mmss(Math.round(t.reduce((a, b) => a + b, 0) / t.length))}</b> mỗi đề, đề cho ${rule.minutes} phút</p><p class="muted" style="margin:0">Nhanh nhất ${mmss(Math.min(...t))}, chậm nhất ${mmss(Math.max(...t))}</p>` : `<p class="muted" style="margin:0">Chưa có lần thi nào theo ${esc(rule.name)}.</p>`;
  return `<section class="panel" aria-labelledby="h-time"><h2 id="h-time">Thời gian làm bài</h2>${body}</section>`;
}

/** Học chung, chơi chung (friend-page.js): Câu bạn gửi, Thi cùng đề, Đua cùng lượt, the Thách bạn dialog, the copied-link toast. */
