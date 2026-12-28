function render() {
  document.documentElement.dataset.theme = S.theme;
  const parts = S.route.replace(/^#\/?/, '').split('/');
  let body;
  if (parts[0] === 'privacy') body = privacyView();
  else if (parts[0] === 'news') body = newsView();
  else if (parts[0] === 'me') body = meView();
  else if (parts[2] === 'sim' && mod(parts[1])) body = simRoute(mod(parts[1]), parts[3], parts[4]);
  else if ((GAME_NAMES[parts[2]] || parts[2] === 'play') && mod(parts[1])) body = gameRoute(mod(parts[1]), parts[2], parts[3]);
  else if (parts[0] !== 'm') body = catalogView();
  else {
    const m = mod(parts[1]);
    if (!m) body = `<div class="empty">Không tìm thấy module. <a href="#/">Về danh mục</a></div>`;
    else body = { undefined: hubView, theory: moduleView, day: dayView, journey: journeyView, exam: examView, result: resultView, review: reviewView, weak: weakView, stats: statsView, visual: (mm) => visualRoute(mm, parts[3]), q: (mm) => friendAskView(mm, parts[3]), duel: duelView, learn: (mm) => (parts[3] ? stageView(mm, Number(parts[3])) : learnView(mm)), study: (mm) => studyView(mm, parts[3], parts[4]) }[parts[2]]?.(m) ?? hubView(m);
  }
  document.getElementById('app').innerHTML = `${header()}<main id="main" tabindex="-1" class="${(parts[2] === 'exam' && S.exam && !S.exam.submitted) ? 'exam-page' : parts[2] === 'review' && S.exam?.submitted ? (PHONE.matches ? 'review-page' : 'exam-page') : ''}">${body}${['exam', 'review'].includes(parts[2]) || gameFitted() ? '' : siteFooter()}</main>`;
  paintGame();
  syncConsent();
  const board = document.getElementById('game-board');
  const fix = board && !board.hidden && board.querySelector('.game-fix');
  if (fix) { const [box, area] = [fix.getBoundingClientRect(), fix.parentElement.getBoundingClientRect()]; fix.parentElement.scrollTop += Math.max(0, Math.min(box.top - area.top, box.bottom - area.bottom)); }
  if (document.getElementById('class-q')) filterClasses();
  fitLabels();
  if (S.scenario === 'share' && !document.getElementById('dlg').open) openShare(MODULES[0]);
  Object.assign(document.getElementById('toast'), { textContent: S.toast ?? '', hidden: !S.toast });
  if (S.scenario === 'exam-confirm' && S.exam && !S.exam.submitted && !document.getElementById('dlg').open) openConfirm();
  document.querySelector('.nav-wrap [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  const resumeAt = S.studyResume?.route === S.route && !S.studyResume.scrolled && document.querySelector(`.study-list > li[data-q="${S.studyResume.id}"]`);
  if (resumeAt) { S.studyResume.scrolled = true; scrollTo(0, resumeAt.getBoundingClientRect().top + scrollY - document.querySelector('main .exam-bar').offsetHeight - 16); }
  studyPos();
  const qBody = document.querySelector('.exam-page .q-body');
  if (qBody) { fitQuestion(qBody); qBody.addEventListener('scroll', () => markHidden(qBody), { passive: true }); qBody.querySelector('img')?.decode().then(() => fitQuestion(qBody), () => fitQuestion(qBody)); document.fonts?.ready.then(() => fitQuestion(qBody)); }
}

function studyPos() {
  const pos = document.getElementById('study-at'); if (!pos) return;
  const top = document.querySelector('main .exam-bar').getBoundingClientRect().bottom;
  const items = [...document.querySelectorAll('.study-list > li[data-q]')];
  pos.textContent = `Câu ${Math.max(1, items.filter((li) => li.getBoundingClientRect().top < top + 24).length)}/${items.length}`;
}
window.addEventListener('scroll', studyPos, { passive: true });
function fitQuestion(body) {
  let fit = 1; body.style.setProperty('--fit', fit);
  while (body.scrollHeight > body.clientHeight + 1 && fit > 0.78) { fit = Math.max(0.78, fit - 0.04); body.style.setProperty('--fit', fit); }
  markHidden(body);
}
function markHidden(body) {
  const more = document.getElementById('more-below');
  const bottom = body.getBoundingClientRect().bottom - (more.hidden ? 0 : more.offsetHeight + 8);
  const hidden = [...body.querySelectorAll('.option')].map((o, i) => [o, i + 1]).filter(([o]) => o.getBoundingClientRect().bottom > bottom + 1).map(([, n]) => n);
  more.hidden = !hidden.length; more.textContent = `↓ Còn đáp án ${hidden.join(', ')} bên dưới`;
}
function openConfirm() {
  const m = mod(S.exam.module);
  const left = S.exam.ids.filter((id) => !S.exam.answers[id]).length;
  const dlg = document.getElementById('dlg');
  dlg.className = '';
  dlg.innerHTML = `<h2 id="dlg-title">Nộp bài?</h2>
    <p>${left ? `Bạn còn <b>${left} câu chưa trả lời</b>; câu bỏ trống tính là sai.` : 'Bạn đã trả lời đủ mọi câu.'} Còn ${mmss(S.exam.secondsLeft)}.</p>
    <p class="muted">Nộp xong không sửa được đáp án.</p>
    <div class="row" style="justify-content:flex-end"><button id="dlg-cancel">${ICON.back}Làm tiếp</button><button class="primary" id="dlg-submit">${ICON.check}Nộp bài, xem kết quả</button></div>`;
  dlg.showModal();
  document.getElementById('dlg-cancel').focus();
  return m;
}
function submitExam() {
  S.exam.submitted = true;
  const m = mod(S.exam.module);
  const r = score(m, S.exam);
  S.history.unshift({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), taken: taken(m, S.exam), correct: r.correct, total: S.exam.ids.length, passed: r.passed, rule: ruleById(m, S.exam.rule).name, reason: r.passed ? '' : r.criticalMissed.length ? 'Sai câu điểm liệt' : `Dưới ${ruleById(m, S.exam.rule).passMark} câu đúng` });
  go(`#/m/${m.id}/result`);
}
function shareSummary(m) {
  const r = score(m, S.exam); const rule = ruleById(m, S.exam.rule);
  const reason = r.passed ? `Đúng ${r.correct}/${S.exam.ids.length} câu và không sai câu điểm liệt.` : r.criticalMissed.length ? `Sai câu điểm liệt (câu số ${r.criticalMissed.map((x) => S.exam.ids.indexOf(x.q.id) + 1).join(', ')}). Sai câu điểm liệt là trượt, dù đúng bao nhiêu câu.` : `Đúng ${r.correct} câu, cần ít nhất ${rule.passMark}.`;
  return { title: `Lý thuyết · ${m.short}`, passed: r.passed, score: `${r.correct}/${S.exam.ids.length} câu đúng`, rule: rule.name, reason, goat: pickFor(r.passed ? CHEERS : r.criticalMissed.length ? CRITICAL_COMFORTS : COMFORTS, S.exam.ids[0]), when: `30/11/2026 20:14 · Làm trong ${mmss(taken(m, S.exam))}` };
}
function wrapLines(g, text, width) { const words = text.split(' '); const lines = ['']; for (const w of words) { const next = lines.at(-1) ? `${lines.at(-1)} ${w}` : w; if (g.measureText(next).width > width && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = next; } return lines; }
const LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><rect width="32" height="32" rx="7" fill="#0b4f9e" stroke="none"/><path d="M13.1 10.4C13 6.4 11 3.8 7 3.2M18.9 10.4C19 6.4 21 3.8 25 3.2" fill="none" stroke-width="2.6"/><path d="M10 13C7 12.4 4.4 14 3.4 17 6.4 17.8 9 17 10.6 15.4M22 13C25 12.4 27.6 14 28.6 17 25.6 17.8 23 17 21.4 15.4M16 9.6C11.6 9.6 9.6 11.4 9.8 14.4 10.1 18.6 12 21.8 13.6 23.6L16 29.2 18.4 23.6C20 21.8 21.9 18.6 22.2 14.4 22.4 11.4 20.4 9.6 16 9.6Z"/><g fill="#0b4f9e" stroke="none"><circle cx="13" cy="15.6" r="1.5"/><circle cx="19" cy="15.6" r="1.5"/></g></svg>';
function goatSvg(passed) { return (passed ? HAPPY_GOAT : SAD_GOAT).replace('<svg class="mascot-goat"', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"').replaceAll('currentColor', '#8ab8f0').replaceAll('var(--panel)', '#17212e'); }
async function svgImage(svg) { const img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; try { await img.decode(); return img; } catch { return null; } }
function shareCard(x, art = {}) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const g = c.getContext('2d');
  const write = (text, y, font, color, xx = 540) => { g.font = font; g.fillStyle = color; g.fillText(text, xx, y); };
  const block = (text, top, width, maxLines, size) => { let px = size; g.font = `600 ${px}px Montserrat, sans-serif`; while (px > 20 && wrapLines(g, text, width).length > maxLines) { px -= 2; g.font = `600 ${px}px Montserrat, sans-serif`; } wrapLines(g, text, width).forEach((line, i) => g.fillText(line, 540, top + i * (px + 10))); };
  g.fillStyle = '#0f1620'; g.fillRect(0, 0, 1080, 1080); g.fillStyle = '#17212e'; g.fillRect(60, 60, 960, 960); g.fillStyle = '#1f63b5'; g.fillRect(60, 60, 960, 14);
  const col = x.passed ? '#86cf9b' : '#ff9d92';
  g.textAlign = 'center'; write(x.title, 150, '700 44px Montserrat, sans-serif', '#a5b4c4'); write(x.when, 200, '600 28px Montserrat, sans-serif', '#a5b4c4');
  g.strokeStyle = col; g.lineWidth = 14; g.beginPath(); g.arc(540, 320, 80, 0, Math.PI * 2); g.stroke();
  write(x.passed ? '✓' : '✕', 362, '800 110px Montserrat, sans-serif', col);
  write(x.passed ? 'ĐẠT' : 'KHÔNG ĐẠT', 490, '800 84px Montserrat, sans-serif', col);
  write(x.score, 555, '800 52px Montserrat, sans-serif', '#e8eef5');
  write(x.rule, 605, '600 32px Montserrat, sans-serif', '#a5b4c4');
  g.fillStyle = '#a5b4c4'; block(x.reason, 655, 860, 3, 30);
  if (art.goat) g.drawImage(art.goat, 110, 760, 140, 140);
  g.fillStyle = '#202d3d'; g.strokeStyle = '#66788c'; g.lineWidth = 2; g.beginPath(); g.moveTo(290, 775); g.arcTo(960, 775, 960, 895, 24); g.arcTo(960, 895, 270, 895, 24); g.arcTo(270, 895, 270, 775, 24); g.lineTo(270, 845); g.lineTo(254, 830); g.lineTo(270, 815); g.arcTo(270, 775, 960, 775, 24); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e8eef5'; g.textAlign = 'left'; let px = 30; g.font = `700 ${px}px Montserrat, sans-serif`;
  while (px > 20 && wrapLines(g, x.goat, 650).length > 3) { px -= 2; g.font = `700 ${px}px Montserrat, sans-serif`; }
  const lines = wrapLines(g, x.goat, 650); lines.forEach((line, i) => g.fillText(line, 295, 835 - ((lines.length - 1) * (px + 8)) / 2 + i * (px + 8) + px / 3));
  if (art.logo) g.drawImage(art.logo, 330, 925, 64, 64);
  write('Ôn thi bằng lái', 960, '800 40px Montserrat, sans-serif', '#8ab8f0', 410);
  write('thibanglai.datnguye.me', 1000, '700 30px Montserrat, sans-serif', '#e8eef5', 410);
  return c;
}
async function openShare(m, x = shareSummary(m)) {
  await document.fonts?.ready; const [goat, logo] = await Promise.all([svgImage(goatSvg(x.passed)), svgImage(LOGO_SVG)]); const c = shareCard(x, { goat, logo }); const url = c.toDataURL('image/png');
  const blob = await new Promise((r) => c.toBlob(r, 'image/png')); const file = new File([blob], 'ket-qua-on-thi-bang-lai.png', { type: 'image/png' });
  const canShare = Boolean(navigator.canShare?.({ files: [file] })); S.shareFile = file;
  const dlg = document.getElementById('dlg'); dlg.className = 'share';
  dlg.innerHTML = `<h2 id="dlg-title">Chia sẻ ảnh kết quả</h2><img class="share-img" src="${url}" alt="Ảnh kết quả: ${esc(x.title)}, ${x.passed ? 'đạt' : 'không đạt'}, ${esc(x.score)}">
    <p class="muted">${canShare ? 'Chọn Facebook (hoặc ứng dụng khác) trong bảng chia sẻ của máy.' : 'Trình duyệt này không chia sẻ ảnh thẳng được: tải ảnh về rồi đăng lên Facebook như một ảnh bình thường.'} ${x.sim ? 'Ảnh ghi địa chỉ trang, không có số điện thoại hay tài khoản.' : 'Ảnh ghi địa chỉ trang, không có câu hỏi hay đáp án.'}</p>
    <div class="row" style="justify-content:flex-end"><button id="dlg-cancel">${ICON.close}Đóng</button><a class="btn${canShare ? '' : ' primary'}" id="share-download" href="${url}" download="ket-qua-on-thi-bang-lai.png">${ICON.download}Tải ảnh</a>${canShare ? `<button class="primary" id="share-native">${ICON.share}Chia sẻ ảnh</button>` : ''}</div>`;
  dlg.showModal(); document.getElementById(canShare ? 'share-native' : 'share-download').focus();
}
function go(route) { S.consentOpen = false; S.consentManage = false; S.openSteps = undefined; S.historyShown = 3; S.route = route; location.hash = route; render(); document.getElementById("main").focus(); }
function custom() { S.scenario = 'custom'; }
/** Hộp hỏi ý: a blocking dialog while no choice is saved (or reopened); content only rewritten when it changes, so focus stays put. */
function syncConsent() {
  const dlg = document.getElementById('consent'); const html = consentDialog();
  if (!html) { if (dlg.open) dlg.close(); return; }
  if (dlg.dataset.html !== html) { dlg.innerHTML = html; dlg.dataset.html = html; }
  if (!dlg.open) { dlg.showModal(); dlg.querySelector('button, input')?.focus(); }
}
document.getElementById('consent').addEventListener('cancel', (ev) => { ev.preventDefault(); if (S.consent) { S.consentOpen = false; S.consentManage = false; render(); document.querySelector(`[data-consent-settings="${S.consentFrom}"]`)?.focus(); } });
/** After a choice the bar goes; focus returns to Cài đặt quyền riêng tư when the bar was reopened, else to the page heading. */
function closeConsent() { const back = S.consentOpen && S.consentFrom; S.consentOpen = false; S.consentManage = false; custom(); render(); (back ? document.querySelector(`[data-consent-settings="${back}"]`) : document.getElementById('main'))?.focus(); }
function startExam(m) {
  S.exam = drawExam(m, selectedRule(m), Math.random); custom(); go(`#/m/${m.id}/exam`);
}
function answer(n) {
  const e = S.exam; const m = mod(e.module); const q = qById(m, e.ids[e.current]);
  if (n < 1 || n > q.options.length) return;
  e.answers[q.id] = n; custom(); render(); announce(`Đã chọn đáp án ${n} cho câu ${e.current + 1}`);
  document.querySelector(`input[data-answer="${n}"]`)?.focus();
}
function move(i, focusSel) {
  const e = S.exam; if (i < 0 || i >= e.ids.length) return;
  e.current = i; custom(); render(); announce(`Câu ${i + 1}/${e.ids.length}`);
  (document.querySelector(focusSel) || document.querySelector('.q-text'))?.focus?.();
}

document.addEventListener('click', (ev) => {
  const zoom = ev.target.closest('[data-zoom]');
  if (zoom) { const img = zoom.querySelector('img'); const dlg = document.getElementById('dlg'); dlg.className = 'zoom'; dlg.innerHTML = `<h2 id="dlg-title" class="sr-only">${esc(img.alt)}</h2><img class="zoom-img" src="${esc(img.currentSrc || img.src)}" alt="${esc(img.alt)}"><div class="row" style="justify-content:flex-end"><button class="primary" id="dlg-close">${ICON.close}Đóng</button></div>`; dlg.showModal(); document.getElementById('dlg-close').focus(); return; }
  if (ev.target.closest('#dlg-close')) { document.getElementById('dlg').close(); return; }
  const t = ev.target.closest('button, a'); if (!t) return;
  if (t.tagName === 'A' && S.exam && !S.exam.submitted && S.route.endsWith('/exam') && t.getAttribute('href')?.startsWith('#')) {
    ev.preventDefault();
    const dlg = document.getElementById('dlg');
    dlg.className = ""; dlg.innerHTML = `<h2 id="dlg-title">Rời bài đang thi?</h2><p>Bài vẫn tính giờ khi bạn rời đi; quay lại bằng <b>Làm tiếp đề đang thi</b> ở trang lý thuyết. Hết giờ thì bài tự nộp.</p><div class="row" style="justify-content:flex-end"><button id="dlg-cancel">${ICON.back}Ở lại làm bài</button><button class="primary" id="dlg-leave" data-href="${esc(t.getAttribute('href'))}">${ICON.close}Rời trang</button></div>`;
    dlg.showModal(); document.getElementById('dlg-cancel').focus(); return;
  }
  if (friendClick(t)) return;
  if (visualClick(t)) return;
  if (simClick(t)) return;
  if (gameClick(t)) return;
  if (t.id === 'share-result') { openShare(mod(S.route.split('/')[2]) ?? MODULES[0]); return; }
  if (t.id === 'share-link') { S.shareNote = 'Đã chép link, dán vào Zalo hay nhóm lớp để gửi.'; render(); return; }
  if (t.id === 'share-native' && S.shareFile) { navigator.share({ files: [S.shareFile] }).catch((error) => { if (error.name !== 'AbortError') announce('Không mở được bảng chia sẻ; tải ảnh về để chia sẻ.'); }); return; }
  if (t.id === 'dlg-leave') { document.getElementById('dlg').close(); go(t.dataset.href); return; }
  if (t.dataset.consent) { S.consent = t.dataset.consent === 'accept' ? { analytics: true, ads: 'personalized' } : { analytics: false, ads: 'none' }; closeConsent(); announce(t.dataset.consent === 'accept' ? 'Đã chấp nhận.' : 'Đã từ chối.'); return; }
  if (t.id === 'consent-manage') { S.consentManage = true; render(); document.querySelector('#consent-list input')?.focus(); return; }
  if (t.id === 'consent-save') { const on = (id) => document.getElementById(id)?.checked ?? false; S.consent = { analytics: on('consent-analytics'), ads: !on('consent-ads') ? 'none' : on('consent-personal') ? 'personalized' : 'standard' }; closeConsent(); announce('Đã lưu lựa chọn.'); return; }
  if (t.dataset.consentSettings) { S.consentFrom = t.dataset.consentSettings; S.consentOpen = true; S.consentManage = true; custom(); render(); document.querySelector('#consent-list input')?.focus(); return; }
  if (t.id === 'more-below') { document.querySelector('.q-body .option:last-child')?.scrollIntoView({ block: 'end' }); return; }
  if (t.matches('a[href$="/review"]') && S.exam?.submitted) { const first = score(mod(S.exam.module), S.exam).rows.findIndex((x) => !x.right); S.study.onlyWrong = first >= 0; S.reviewAt = t.dataset.review ? Number(t.dataset.review) : Math.max(first, 0); }
  const m = mod(S.route.split('/')[2]) ?? MODULES[0];
  if (t.dataset.source !== undefined) { S.newsSource = t.dataset.source; custom(); render(); document.querySelector(`[data-source="${S.newsSource}"]`).focus(); return; }
  if (t.id === 'news-retry') { S.news = 'ok'; custom(); render(); return; }
  if (t.id === 'theme') { S.theme = S.theme === 'dark' ? 'light' : 'dark'; render(); document.getElementById('theme').focus(); }
  else if (t.id === 'start-exam') startExam(m);
  else if (t.id === 'backup-download') { const url = URL.createObjectURL(new Blob([JSON.stringify({ kind: 'on-thi-bang-lai', version: 1, at: new Date().toISOString(), data: { 'lms:b:history': S.history } })], { type: 'application/json' })); const link = Object.assign(document.createElement('a'), { href: url, download: `on-thi-bang-lai-${S.today}.json` }); link.click(); URL.revokeObjectURL(url); announce('Đã tải bản sao lưu'); }
  else if (t.id === 'prev') move(S.exam.current - 1, '#prev');
  else if (t.id === 'next') move(S.exam.current + 1, '#next');
  else if (t.id === 'flag') { const id = S.exam.ids[S.exam.current]; S.exam.flagged.has(id) ? S.exam.flagged.delete(id) : S.exam.flagged.add(id); custom(); render(); document.getElementById('flag').focus(); }
  else if (t.dataset.goto) { if (S.exam.submitted) { S.reviewAt = Number(t.dataset.goto); render(); document.querySelector(`[data-goto="${t.dataset.goto}"]`)?.focus(); } else move(Number(t.dataset.goto), `[data-goto="${t.dataset.goto}"]`); }
  else if (t.id === 'submit') openConfirm();
  else if (t.id === 'dlg-cancel') document.getElementById('dlg').close();
  else if (t.id === 'dlg-submit') { document.getElementById('dlg').close(); custom(); submitExam(); }
  else if (t.id === 'rv-prev') reviewMove(-1);
  else if (t.id === 'rv-next') reviewMove(1);
  else if (t.id === 'only-wrong') { S.study.onlyWrong = !S.study.onlyWrong; render(); document.getElementById('only-wrong').focus(); }
  else if (t.dataset.drill) { const q = qById(m, Number(t.dataset.drill)); const chosen = Number(t.dataset.n); const prev = S.drill[q.id]; S.drill[q.id] = { chosen, streak: chosen === q.answer ? (prev?.streak ?? 0) + 1 : 0 }; custom(); render(); (document.getElementById('drill-next') ?? document.getElementById('drill-again')).focus(); announce(chosen === q.answer ? 'Đúng' : `Sai, đáp án đúng là ${q.answer}`); }
  else if (t.dataset.pin) { const id = t.dataset.pin; S.pins.has(id) ? S.pins.delete(id) : S.pins.add(id); custom(); render(); document.querySelector(`[data-pin="${id}"]`).focus(); announce(S.pins.has(id) ? 'Đã ghim' : 'Đã bỏ ghim'); }
  else if (t.id === 'class-clear') { S.query = ''; render(); document.getElementById('class-q').focus(); }
  else if (t.dataset.learn) { const q = qById(m, Number(t.dataset.learn)); const n = Number(t.dataset.n); S.pickNow = { id: q.id, n }; S.later = S.later.filter((id) => id !== q.id); if (n === q.answer) S.learned.add(q.id); else S.later.push(q.id); custom(); render(); document.getElementById('learn-next').focus(); announce(n === q.answer ? 'Đúng' : `Sai, đáp án đúng là ${q.answer}`); }
  else if (t.id === 'learn-next') { S.pickNow = null; custom(); render(); (document.querySelector('[data-learn]') ?? document.querySelector('#main a.btn')).focus(); }
  else if (t.id === 'drill-reset' || t.id === 'drill-again') { S.drill = {}; S.drillAt = 0; custom(); render(); document.getElementById('drill-pos').focus(); announce(`Câu 1/${S.weak.rows.length}`); }
  else if (t.id === 'drill-next') { S.drillAt += 1; custom(); render(); document.getElementById('drill-pos').focus(); announce(`Câu ${S.drillAt + 1}/${S.weak.rows.length}`); }
  else if (t.dataset.reveal) { const id = Number(t.dataset.reveal); S.study.reveal.has(id) ? S.study.reveal.delete(id) : S.study.reveal.add(id); render(); document.querySelector(`[data-reveal="${id}"]`).focus(); }
  else if (t.id === 'study-pos') {
    const m = mod(S.route.split('/')[2]); const [, , , , key, groupId] = S.route.split('/');
    const qs = m.questions.filter((q) => (key === 'critical' ? q.critical : String(q.chapter) === key && (!groupId || q.group === groupId)));
    const top = document.querySelector('main .exam-bar').getBoundingClientRect().bottom;
    const items = [...document.querySelectorAll('.study-list > li[data-q]')];
    const current = Number(items[Math.max(0, items.filter((li) => li.getBoundingClientRect().top < top + 24).length - 1)].dataset.q);
    const dlg = document.getElementById('dlg'); dlg.className = 'jump';
    dlg.innerHTML = `<h2 id="dlg-title">Đến câu</h2>
    <form class="jump-form" id="study-jump" novalidate><input id="study-go" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="go" autocomplete="off" placeholder="Số câu, 1–${m.questions.length}" aria-label="Số câu trong bộ, 1 đến ${m.questions.length}" aria-describedby="study-go-err"><button class="primary" aria-label="Đến câu">${ICON.right}</button></form>
    <p class="jump-err" id="study-go-err" role="alert"></p>
    <p class="muted small">Hoặc chạm một câu của trang này:</p>
    <ol class="nav-grid jump-grid">${qs.map((q) => `<li><button data-jump="${q.id}"${q.id === current ? ' class="current" aria-current="true"' : ''}>${q.id}</button></li>`).join('')}</ol>
    <div class="row" style="justify-content:flex-end"><button id="dlg-cancel">${ICON.close}Đóng</button></div>`;
    dlg.showModal(); document.getElementById('study-go').focus();
  }
  else if (t.dataset.jump || t.closest('#study-jump')) {
    const m = mod(S.route.split('/')[2]);
    const id = Number(t.dataset.jump ?? document.getElementById('study-go').value.trim());
    if (!m.questions.some((q) => q.id === id)) { const go = document.getElementById('study-go'); go.setAttribute('aria-invalid', 'true'); document.getElementById('study-go-err').textContent = `Không có câu ${go.value.trim() || 'nào'}: bộ có câu 1 tới ${m.questions.length}.`; go.focus(); return; }
    document.getElementById('dlg').close();
    const show = () => { const li = document.getElementById(`sq-${id}`); scrollTo(0, li.getBoundingClientRect().top + scrollY - document.querySelector('main .exam-bar').offsetHeight - 4); li.tabIndex = -1; li.focus({ preventScroll: true }); li.classList.add('jumped'); };
    if (document.getElementById(`sq-${id}`)) show();
    else { location.hash = `#/m/${m.id}/study/${m.questions.find((q) => q.id === id).chapter}`; setTimeout(show, 50); }
  }
  else if (t.id === 'study-top') { S.studyResume = null; render(); scrollTo(0, 0); document.querySelector('[data-reveal]').focus({ preventScroll: true }); announce('Về đầu chương'); }
  else if (t.id === 'reveal-all') { const [, , , , key, groupId] = S.route.split('/'); S.study.reveal = S.study.reveal.size ? new Set() : new Set(mod(S.route.split('/')[2]).questions.filter((q) => (key === 'critical' ? q.critical : String(q.chapter) === key && (!groupId || q.group === groupId))).map((q) => q.id)); render(); document.getElementById('reveal-all').focus(); }
  else if (t.id === 'history-more') { const from = S.historyShown; S.historyShown += 10; render(); document.querySelectorAll('#h-hist ~ .table-wrap tbody a')[from]?.focus(); announce(`Đang hiện ${Math.min(S.historyShown, S.history.length)}/${S.history.length} lần thi`); }
  else if (t.id === 'clear-history') {
    const dlg = document.getElementById('dlg');
    dlg.className = ""; dlg.innerHTML = `<h2 id="dlg-title">Xóa lịch sử thi?</h2><p>Mất ${S.history.length} bài thi đã lưu trên trình duyệt này, cùng tiến độ <b>Học từ đầu</b> và các lần luyện câu hay sai. Không hoàn tác được.</p><div class="row" style="justify-content:flex-end"><button id="dlg-cancel">${ICON.back}Giữ lại</button><button class="primary" id="dlg-clear">${ICON.trash}Xóa ${S.history.length} bài thi</button></div>`;
    dlg.showModal(); document.getElementById('dlg-cancel').focus();
  }
  else if (t.id === 'dlg-clear') { S.history = []; document.getElementById('dlg').close(); custom(); render(); announce('Đã xóa lịch sử thi'); }
});
document.addEventListener('submit', (ev) => { if (ev.target.id === 'study-jump') ev.preventDefault(); });
document.addEventListener('change', (ev) => {
  if (ev.target.id === 'consent-ads') { const p = document.getElementById('consent-personal'); p.disabled = !ev.target.checked; if (!ev.target.checked) p.checked = false; return; }
  if (ev.target.id === 'rule-pick') { const steps = [...document.querySelectorAll('.journey details')]; S.openSteps = steps.length ? steps.flatMap((d, i) => (d.open ? [i] : [])) : undefined; const m = mod(S.route.split('/')[2]); S.pick[m.id] = ev.target.value; custom(); render(); document.getElementById('rule-pick').focus(); announce(`Luyện theo ${selectedRule(m).name}`); return; }
  if (ev.target.name === 'course') { const m = mod(S.route.split('/')[2]); const restarts = Boolean(S.reh && !S.reh.done && (S.reh.i > 0 || S.reh.picked !== null)); S.course[m.id] = ev.target.value; S.reh = null; S.card = null; custom(); render(); if (restarts) document.querySelector('.course-now').insertAdjacentHTML('afterend', '<p class="small course-reset">Lần diễn tập đang làm đã bắt đầu lại.</p>'); document.querySelector(`input[name=course][value="${ev.target.value}"]`).focus(); announce(`Đã chọn ${courseOf(m).name}.${restarts ? ' Lần diễn tập đang làm đã bắt đầu lại.' : ''}`); return; }
  if (ev.target.name === 'gearbox') { const m = mod(S.route.split('/')[2]); S.gearbox[m.id] = ev.target.value; custom(); render(); document.querySelector(`input[name=gearbox][value=${ev.target.value}]`).focus(); announce(ev.target.value === 'manual' ? 'Số sàn' : 'Số tự động'); return; }
  if (ev.target.id === 'restore-file' && ev.target.files[0]) { ev.target.files[0].text().then((text) => { let kind; try { kind = JSON.parse(text).kind; } catch { kind = null; } S.restore = kind === 'on-thi-bang-lai' ? { ok: true, exams: 0, drills: 0 } : { ok: false }; custom(); render(); document.getElementById('restore-file').focus(); announce(document.querySelector('.restore-msg').textContent); }); return; }
  if (ev.target.dataset.check) { S.checks[ev.target.dataset.check] = ev.target.checked; custom(); return; }
  if (ev.target.id === 'scenario') { scenario(ev.target.value); location.hash = S.route; render(); document.getElementById('scenario').focus(); }
  else if (ev.target.dataset.answer && S.exam && !S.exam.submitted) answer(Number(ev.target.dataset.answer));
});
document.addEventListener('input', (ev) => { if (ev.target.id === 'class-q') { S.query = ev.target.value; announce(`${filterClasses()} hạng`); } });
function moveClass(from, step) {
  const stops = [document.getElementById('class-q'), ...[...document.querySelectorAll('.class-card')].filter((card) => card.offsetParent).map((card) => card.querySelector('.card-link') ?? card.querySelector('.pin'))];
  const at = stops.findIndex((el) => el === from || el.closest('.class-card')?.contains(from));
  stops[at + step]?.focus();
}
document.addEventListener('keydown', (ev) => {
  const q = document.getElementById('class-q');
  if (!q || ev.isComposing || document.getElementById('dlg').open) return;
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); q.focus(); q.select(); return; }
  if (ev.target !== q && !ev.target.closest?.('.class-card')) return;
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); moveClass(ev.target, ev.key === 'ArrowDown' ? 1 : -1); }
  else if (ev.key === 'Escape') { ev.preventDefault(); S.query = ''; q.value = ''; filterClasses(); q.focus(); }
  else if (ev.key === 'Enter' && ev.target === q && S.query.trim()) { ev.preventDefault(); const exact = document.querySelector(`.class-card[data-name="${CSS.escape(className(S.query))}"]`); if (exact && !exact.querySelector('.card-link')) exact.querySelector('.pin').focus(); else (exact?.querySelector('.card-link') ?? document.querySelector('.class-card:not([hidden]) .card-link'))?.click(); }
});
document.addEventListener('keydown', (ev) => {
  if (document.getElementById('dlg').open || ev.target.tagName === 'SELECT' || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (!S.exam || S.exam.submitted || !S.route.endsWith('/exam')) return;
  if (/^[1-9]$/.test(ev.key)) { ev.preventDefault(); answer(Number(ev.key)); }
  else if (ev.key === 'ArrowRight') { ev.preventDefault(); move(S.exam.current + 1, '#next'); }
  else if (ev.key === 'ArrowLeft') { ev.preventDefault(); move(S.exam.current - 1, '#prev'); }
  else if (ev.key.toLowerCase() === 'f' && ev.target.tagName !== 'INPUT') { document.getElementById('flag').click(); }
});
let swipeFrom = null;
document.addEventListener('touchstart', (ev) => { const [t] = ev.touches; swipeFrom = ev.touches.length === 1 && window.visualViewport.scale <= 1.01 && ev.target.closest('.q-body') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
document.addEventListener('touchcancel', () => { swipeFrom = null; });
document.addEventListener('touchend', (ev) => {
  const from = swipeFrom; swipeFrom = null;
  if (!from || !S.exam || S.exam.submitted || !S.route.endsWith('/exam')) return;
  const across = ev.changedTouches[0].clientX - from.x; const down = ev.changedTouches[0].clientY - from.y;
  if (from.x < 24 || from.x > innerWidth - 24 || Math.abs(across) < 50 || Math.abs(across) <= 2 * Math.abs(down)) return;
  if (across < 0) move(S.exam.current + 1, '#next'); else move(S.exam.current - 1, '#prev');
});
window.addEventListener('hashchange', () => { S.cardPlay = false; clearTimeout(playTimer); if (location.hash !== S.route) { visualLeave(); S.pickNow = null; S.consentOpen = false; S.consentManage = false; S.historyShown = 3; S.route = location.hash || '#/'; render(); document.getElementById('main').focus(); } });
window.addEventListener('beforeunload', (ev) => { if ((S.exam && !S.exam.submitted && S.scenario === 'custom')) ev.preventDefault(); });
setInterval(() => {
  const e = S.exam;
  if (!e || e.submitted || !S.route.endsWith('/exam') || S.scenario !== 'custom') return;
  e.secondsLeft -= 1;
  const timer = document.querySelector('.timer');
  if (e.secondsLeft <= 0) { if (document.getElementById('dlg').open) document.getElementById('dlg').close(); announce('Hết giờ, bài đã được nộp'); submitExam(); return; }
  if (timer) { timer.textContent = `⏱ ${mmss(e.secondsLeft)}`; timer.classList.toggle('low', e.secondsLeft <= 60); timer.setAttribute('aria-label', `Thời gian còn lại ${mmss(e.secondsLeft)}`); }
  if (e.secondsLeft === 60) announce('Còn 1 phút');
}, 1000);


