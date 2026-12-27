function resultView(m) {
  const e = S.exam;
  if (!e || !e.submitted) return `<div class="empty">Chưa có kết quả. <a href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a></div>`;
  const r = score(m, e);
  const reason = r.passed ? `Đúng ${r.correct}/${e.ids.length} câu và không sai câu điểm liệt.`
    : r.criticalMissed.length ? `Sai câu điểm liệt (câu số ${r.criticalMissed.map((x) => e.ids.indexOf(x.q.id) + 1).join(', ')}). Sai câu điểm liệt là trượt, dù đúng bao nhiêu câu.`
    : `Đúng ${r.correct} câu, cần ít nhất ${ruleById(m, e.rule).passMark}.`;
  const wrong = r.rows.filter((x) => !x.right);
  return `<div class="stack">
    <section class="verdict-box ${r.passed ? 'pass' : 'fail'}" aria-labelledby="h-verdict">
      <h1 id="h-verdict" class="big">${r.passed ? '✓ ĐẠT' : '✕ KHÔNG ĐẠT'}</h1>
      <p class="score">${r.correct}/${e.ids.length} câu đúng</p>
      <p class="muted">Làm trong <b>${mmss(taken(m, e))}</b></p>
      <p>${esc(reason)}</p>
      <div class="mascot ${r.passed ? 'happy' : 'sad'}">${r.passed ? HAPPY_GOAT : SAD_GOAT}<p class="bubble">${esc(pickFor(r.passed ? CHEERS : r.criticalMissed.length ? CRITICAL_COMFORTS : COMFORTS, e.ids[0]))}</p></div>
      <div class="row verdict-actions">${r.passed ? '' : `<a class="btn primary" href="#/m/${m.id}/weak">${ICON.target}Ôn lại các câu sai</a>`}${r.passed ? `<a class="btn${r.passed ? ' primary' : ''}" href="#/m/${m.id}/review">${ICON.eye}Xem lại bài</a><button id="start-exam">${ICON.play}Thi đề mới</button>` : `<button id="start-exam">${ICON.play}Thi đề mới</button><a class="btn${r.passed ? ' primary' : ''}" href="#/m/${m.id}/review">${ICON.eye}Xem lại bài</a>`}<a class="btn" href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a><button class="quiet" id="share-result">${ICON.camera}Chia sẻ ảnh kết quả</button>${S.rival ? '' : challengeBtn('duel')}</div>
      ${r.passed ? `<div class="donate-ask"><span class="muted">Trang giúp được bạn?</span><details class="donate"><summary class="btn" id="donate-open">${ICON.coffee}Mời mình ly cà phê</summary><div class="donate-qr"><img src="${DONATE}" loading="lazy" alt="Mã VietQR chuyển tiền cho chủ trang, quét bằng MoMo hoặc app ngân hàng">
      <p class="muted small">Quét mã bằng MoMo hoặc app ngân hàng. Trên điện thoại: tải ảnh mã về, rồi mở app › <b>Quét mã</b> › chọn ảnh vừa tải. Cảm ơn bạn!</p>
      <a class="btn" id="donate-download" href="${DONATE}" download="moi-ca-phe.png">${ICON.download}Tải ảnh mã</a></div></details></div>` : ''}
    </section>${duelCompareHtml(m, e, r)}
    <section class="panel" aria-labelledby="h-wrong"><h2 id="h-wrong">Câu sai (${wrong.length})</h2>
      ${wrong.length ? `<div class="table-wrap"><table class="wrong-table"><thead><tr><th class="num">Câu</th><th>Nội dung</th><th class="num">Bạn chọn</th><th class="num">Đáp án</th></tr></thead><tbody>${wrong.map((x) => `
        <tr><td class="num"><a class="wrong-link" href="#/m/${m.id}/review" data-review="${e.ids.indexOf(x.q.id)}">${e.ids.indexOf(x.q.id) + 1}</a></td><td>${e.criticalIds.includes(x.q.id) ? '<span class="tag crit">⚠ Điểm liệt</span> ' : ''}${esc(x.q.text)}</td><td class="num" data-label="Bạn chọn">${x.chosen ?? '—'}</td><td class="num" data-label="Đáp án">${x.q.answer}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="muted">Không sai câu nào.</p>'}
      ${wrong.length && r.passed ? `<div class="row" style="margin-top:12px"><a class="btn" href="#/m/${m.id}/weak">${ICON.target}Ôn lại các câu sai</a></div>` : ''}
    </section></div>`;
}

function reviewView(m) {
  const e = S.exam;
  if (!e || !e.submitted) return `<div class="empty">Chưa có bài để xem lại. <a href="#/m/${m.id}/theory">${ICON.back}Về lý thuyết</a></div>`;
  const r = score(m, e);
  const shown = reviewIndexes(r);
  const at = shown.includes(S.reviewAt) ? S.reviewAt : shown[0];
  const x = r.rows[at];
  const pos = shown.indexOf(at);
  return `<div class="exam-bar"><h1 class="grow" style="margin:0;font-size:1.2rem">Xem lại bài · ${r.correct}/${e.ids.length}</h1>
      <div class="chips"><span class="tag">${r.correct}/${e.ids.length} đúng</span><button id="only-wrong" aria-pressed="${S.study.onlyWrong}" ${r.correct === r.rows.length ? 'disabled' : ''}>${ICON.close}Chỉ câu sai (${r.rows.length - r.correct})</button><a class="btn" href="#/m/${m.id}/result">${ICON.back}Về kết quả</a></div></div>
    <div class="exam">
      <section class="panel" aria-labelledby="qt-${x.q.id}">
        <div class="q-body" tabindex="0"><div class="row q-tags">${x.chosen ? '' : '<span class="tag">Bỏ trống</span>'}${x.right ? '<span class="tag ok">✓ Đúng</span>' : '<span class="tag bad">✕ Sai</span>'}${e.criticalIds.includes(x.q.id) ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}<span class="tag">Câu ${x.q.id} trong bộ ${m.questions.length}</span><a id="report-question" class="small" href="${esc(feedbackUrl(m.id, x.q.id))}" target="_blank" rel="noopener noreferrer">Báo lỗi câu hỏi<span class="sr-only"> (mở tab mới)</span></a>${askBtn(x.q.id)}</div>
        ${questionHtml(m, x.q, `Câu ${at + 1}/${e.ids.length}`)}${optionsHtml(m, x.q, x.chosen, 'review')}${explainHtml(x.q)}<button class="more-below" id="more-below" hidden></button></div>
        <div class="q-actions"><button id="rv-prev" ${pos <= 0 ? 'disabled' : ''}>← <span class="lbl">${S.study.onlyWrong ? 'Câu sai trước' : 'Câu trước'}</span></button><span class="grow"></span>${x.right ? '' : `<a class="btn" id="ask-google" href="${esc(askGoogleUrl(m, x.q, x.chosen))}" target="_blank" rel="noopener noreferrer" aria-label="Hỏi Google vì sao sai (mở tab mới)">${ICON.spark}Hỏi Google</a><span class="grow"></span>`}<button id="rv-next" class="primary" ${pos >= shown.length - 1 ? 'disabled' : ''}><span class="lbl">${S.study.onlyWrong ? 'Câu sai sau' : 'Câu sau'}</span> →</button></div>
      </section>
      <aside class="panel" aria-labelledby="h-rgrid"><h2 id="h-rgrid" style="font-size:1rem">Đúng sai từng câu</h2>
        <div class="nav-wrap">${navGrid(m, { ...e, current: at }, 'review')}</div><div class="legend"><span>✓ đúng</span><span>✕ sai</span></div></aside>
    </div>`;
}
const FEEDBACK = 'https://docs.google.com/forms/d/e/1FAIpQLScarL5h0YpM_RCTbvl2QuxoTAVWlHx5mRApesgKSragTnfjrQ/viewform?usp=pp_url&entry.2013322924={module}&entry.553974513={question}';
const DONATE = 'donate-qr.png';
const feedbackUrl = (module = '', question = '') => FEEDBACK.replace('{module}', encodeURIComponent(module)).replace('{question}', encodeURIComponent(question));
function askGoogleUrl(m, q, chosen) {
  const prompt = [`Tôi đang ôn thi lý thuyết bằng lái xe ở Việt Nam và làm sai câu này${q.image ? ' (hình kèm theo)' : ''}.`, `Câu hỏi: ${q.text}`, ...q.options.map((text, i) => `${i + 1}. ${text}`), `${chosen ? `Tôi chọn: ${chosen}` : 'Tôi bỏ trống'}. Đáp án đúng: ${q.answer}.`, `Giải thích vì sao đáp án đúng là đúng, vì sao các đáp án còn lại sai, dựa vào ${q.image ? 'hình và ' : ''}luật giao thông đường bộ Việt Nam hiện hành (nêu điều khoản), rồi cho một mẹo dễ nhớ.`].join('\n');
  const image = q.image && `https://raw.githubusercontent.com/datnguye/lms-data/main/${m.bank ?? m.id}/images/${q.image}`;
  return image ? `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(image)}&q=${encodeURIComponent(prompt)}` : `https://www.google.com/search?q=${encodeURIComponent(prompt)}`;
}
function reviewIndexes(r) {
  const all = r.rows.map((_, i) => i);
  const wrong = all.filter((i) => !r.rows[i].right);
  return S.study.onlyWrong && wrong.length ? wrong : all;
}
function reviewMove(step) {
  const shown = reviewIndexes(score(mod(S.exam.module), S.exam));
  const pos = Math.max(0, shown.indexOf(S.reviewAt));
  S.reviewAt = shown[Math.min(shown.length - 1, Math.max(0, pos + step))];
  render(); document.getElementById(step < 0 ? 'rv-prev' : 'rv-next')?.focus();
}

