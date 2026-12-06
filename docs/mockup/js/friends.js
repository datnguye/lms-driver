const who = (nick) => nick || 'người thách';
const Who = (nick) => nick || 'Người thách';
const askQuestionOf = (m) => m.questions.find((q) => q.chapter === 1 && q.explain && !q.image && q.options.length === 3 && !q.critical);
const FRIEND_ROUTES = (m) => {
  const q = askQuestionOf(m);
  return {
    'ask-question': `#/m/${m.id}/q/${q.id}`, 'ask-right': `#/m/${m.id}/q/${q.id}`, 'ask-wrong': `#/m/${m.id}/q/${q.id}`, 'ask-revealed': `#/m/${m.id}/q/${q.id}`, 'ask-missing': `#/m/${m.id}/q/9999`, 'ask-copied': `#/m/${m.id}/study/${m.chapters[0].id}`,
    'result-challenge': `#/m/${m.id}/result`, 'result-duel-win': `#/m/${m.id}/result`, 'result-duel-lose': `#/m/${m.id}/result`,
    'duel-invite': `#/m/${m.id}/duel`, 'duel-invite-anon': `#/m/${m.id}/duel`, 'duel-broken': `#/m/${m.id}/duel`,
    'race-start': `#/m/${m.id}/race`, 'race-over': `#/m/${m.id}/race`, 'race-broken': `#/m/${m.id}/race`,
    'daily-friend': `#/m/${m.id}/daily`, 'daily-friend-old': `#/m/${m.id}/daily`, 'daily-friend-broken': `#/m/${m.id}/daily`, 'daily-friend-over': `#/m/${m.id}/daily`,
  };
};

/** The friend states of a scenario: the question picked, the challenger in the link, the copied-link toast. */
function friendScenario(m, name) {
  const q = askQuestionOf(m);
  S.asked = { 'ask-right': { id: q.id, chosen: q.answer }, 'ask-wrong': { id: q.id, chosen: (q.answer % q.options.length) + 1 }, 'ask-revealed': { id: q.id, chosen: null } }[name] ?? null;
  S.toast = name === 'ask-copied' ? 'Đã chép link, dán vào Zalo hay nhóm lớp để gửi.' : null;
  S.rival = { 'result-duel-win': { score: 25, seconds: 902, nick: 'Lan' }, 'result-duel-lose': { score: 28, seconds: 655, nick: 'Lan' } }[name] ?? null;
  S.duel = { 'duel-invite': { score: 26, seconds: 812, nick: 'Lan' }, 'duel-invite-anon': { score: 24, seconds: 1015, nick: '' } }[name] ?? null;
  if (name === 'duel-invite-anon') S.exam = { ...drawExam(m, m.rules[0], seeded(3)), submitted: false };
  S.race = name.startsWith('race') && name !== 'race-broken' ? { score: 2450, exam: 85, nick: 'Minh', count: 12 } : null;
  if (name === 'race-over') {
    gameScenario('game-over-pass', m.id);
    S.run.race = true;
    S.run.notes = ['Minh: 2.450 điểm, Điểm thi 85/100.', `✓ Bạn hơn Minh ${num(S.run.score - 2450)} điểm.`];
  }
  S.dailyRival = { 'daily-friend': { date: S.today, score: 2400, right: 17, nick: 'Hà' }, 'daily-friend-over': { date: S.today, score: 2400, right: 17, nick: 'Hà' }, 'daily-friend-old': { date: '2026-11-28', score: 1900, right: 15, nick: '' }, 'daily-friend-broken': 'broken' }[name] ?? null;
  if (name === 'daily-friend-over') {
    gameScenario('daily-over', m.id);
    S.run.notes = [...S.run.notes, 'Hà: 2.400 điểm, đúng 17/20.', `✕ Hà hơn bạn ${num(2400 - S.run.score)} điểm.`];
  }
}

/** Câu bạn gửi `#/m/<id>/q/<question>` (friend-page.js `askView`). */
function friendAskView(m, arg) {
  const q = /^\d+$/.test(arg ?? '') ? qById(m, Number(arg)) : null;
  if (!q) return `<div class="empty">✕ Không tìm thấy câu này trong bộ câu ${esc(m.short)}. Link có thể bị cắt khi chép. <a href="#/m/${m.id}">Về ${esc(m.short)}</a></div>`;
  const rule = selectedRule(m);
  const asked = S.asked?.id === q.id ? S.asked : null;
  const chosen = asked?.chosen ?? null;
  const right = chosen === q.answer;
  const verdict = chosen ? (right ? '✓ Đúng' : `✕ Sai, đáp án đúng là ${q.answer}`) : `Đáp án đúng là ${q.answer}`;
  const options = asked
    ? `${optionsHtml(m, q, chosen, 'review')}<div class="reh-verdict ${chosen && !right ? 'bad' : ''}"><p><b>${verdict}</b></p>${explainHtml(q)}</div>`
    : `<fieldset class="options"><legend class="sr-only">Chọn đáp án câu ${q.id}</legend>${q.options.map((o, i) => `<button class="option drill" data-asked="${q.id}" data-n="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(o)}</span></button>`).join('')}</fieldset>
      <div class="row ask-reveal-row"><button id="ask-reveal" data-reveal-asked="${q.id}">${ICON.eye}Hiện đáp án</button></div>`;
  const next = asked ? `<section class="panel ask-next" aria-labelledby="h-ask-next"><h2 id="h-ask-next" tabindex="-1">Ôn tiếp ${esc(m.short)}</h2>
      <p>${rule.draw ? `Đề thi thử rút đúng cấu trúc đề thật: ${rule.questions} câu, ${rule.minutes} phút. ` : ''}Miễn phí, không cần tài khoản, tiến độ chỉ ở trong trình duyệt của bạn.</p>
      <div class="row">${rule.draw ? `<button class="primary" id="start-exam">${ICON.play}Thi thử một đề</button>` : ''}<a class="btn" href="#/m/${m.id}/game">${ICON.motorbike}Chạy Bằng Lái</a><a class="btn" href="#/m/${m.id}/learn">${ICON.book}Học từ đầu</a></div></section>` : '';
  return `<h1 id="h-ask" tabindex="-1">Bạn chọn đáp án nào?</h1>
    <p class="muted">Một người bạn gửi bạn câu ${q.id} trong bộ câu lý thuyết ${esc(m.short)}. Chọn trước, rồi xem đáp án.</p>
    <section class="panel" aria-labelledby="qt-${q.id}"><div class="row q-tags"><span class="tag">Câu ${q.id}</span>${asked && q.critical && rule.criticalFails ? '<span class="tag crit">⚠ Điểm liệt</span>' : ''}${askBtn(q.id)}</div>
      ${questionHtml(m, q, '')}${options}</section>${next}`;
}

/** Thi cùng đề `#/m/<id>/duel?…` (friend-page.js `duelView`). */
function duelView(m) {
  if (!S.duel) return `<div class="empty">✕ Link thách thi này không đọc được: có thể bị cắt khi chép, hoặc đề không còn khớp bộ câu. <a href="#/m/${m.id}/theory">Về lý thuyết</a></div>`;
  const rule = m.rules[0];
  const { score, seconds, nick } = S.duel;
  return `<h1 id="h-duel" tabindex="-1">${nick ? `${esc(nick)} thách bạn thi cùng đề` : 'Bạn được thách thi cùng đề'}</h1>
    <section class="panel duel-card" aria-labelledby="h-duel">
      <div class="duel-facts"><div class="fact"><b>${score}/${rule.questions}</b><span>câu đúng của ${esc(who(nick))}</span></div><div class="fact"><b>${mmss(seconds)}</b><span>thời gian làm</span></div></div>
      <p>Đề ${rule.questions} câu, ${rule.minutes} phút, đạt từ ${rule.passMark} câu đúng, theo ${esc(rule.name)}. Bạn làm đúng các câu đó, cùng thứ tự; nộp xong thì so điểm.</p>
      ${S.exam && !S.exam.submitted ? '<p class="notice">Bạn đang có đề chưa nộp; nhận lời thách thì bỏ đề đó.</p>' : ''}
      <div class="row"><button class="primary" id="challenge-start">${ICON.play}Nhận lời thách</button></div>
    </section>`;
}

/** So điểm at the result of a Thi cùng đề attempt (views.js `duelCompare`). */
function duelCompareHtml(m, e, r) {
  if (!S.rival) return '';
  const total = e.ids.length;
  const mine = taken(m, e);
  const { score, seconds, nick } = S.rival;
  const gap = r.correct - score;
  const line = gap > 0 ? `✓ Bạn hơn ${who(nick)} ${gap} câu.` : gap < 0 ? `✕ ${Who(nick)} hơn bạn ${-gap} câu.` : mine < seconds ? `✓ Bằng điểm, bạn nhanh hơn ${mmss(seconds - mine)}.` : mine > seconds ? `✕ Bằng điểm, ${who(nick)} nhanh hơn ${mmss(mine - seconds)}.` : 'Hòa: cùng điểm, cùng thời gian.';
  return `<section class="panel duel-compare" aria-labelledby="h-compare"><h2 id="h-compare">So điểm với ${esc(who(nick))}</h2>
    <div class="duel-facts"><div class="fact"><b>${r.correct}/${total}</b><span>Bạn · ${mmss(mine)}</span></div><div class="fact"><b>${score}/${total}</b><span>${esc(Who(nick))} · ${mmss(seconds)}</span></div></div>
    <p class="duel-line"><b>${esc(line)}</b></p>
    <div class="row">${challengeBtn('duel')}</div></section>`;
}

/** Đua cùng lượt `#/m/<id>/race?…` (friend-page.js `raceSetup`): the start screen with the challenge, or the end screen. */
function raceView(m) {
  if (!S.race) return `<div class="empty">✕ Link đua này không đọc được: có thể bị cắt khi chép, hoặc câu không còn trong bộ. <a href="#/m/${m.id}/game">Chạy Bằng Lái</a></div>`;
  const map = mapsOf(m).find((x) => x.id === 'pho-co');
  if (S.run?.over) return gameOverHtml(m, map);
  if (S.run) return gamePlayHtml(m, 'Đua cùng lượt', map.target);
  const { score, exam, nick, count } = S.race;
  return `<section class="game game-start" aria-labelledby="game-h">${backRow(m)}<h1 id="game-h" tabindex="-1">${nick ? `${esc(nick)} thách bạn đua cùng lượt` : 'Bạn được thách đua cùng lượt'}</h1>
    <p class="race-rival">${esc(Who(nick))}: <b>${num(score)} điểm</b>, Điểm thi ${exam}/${roadOf(selectedRule(m)).start}.</p>
    <p class="muted">Cùng ${count} câu, cùng đáp án trên bảng, cùng đường ${esc(map.name)}. Chạy xong thì so điểm.</p>
    ${driveWhat(m)}${vehicleHtml(m)}${gameSwitches(false)}
    <div class="row"><button class="primary" id="game-start">${ICON.play}Nhận lời thách</button></div>${rulesHtml(m)}</section>`;
}

/** The friend's day on Thử thách hằng ngày (friend-page.js `dailyRivalHtml`). */
function dailyRivalHtml() {
  const rival = S.dailyRival;
  if (!rival) return '';
  if (rival === 'broken') return '<p class="notice daily-rival">✕ Link thách này không đọc được, nhưng thử thách hôm nay vẫn chạy được.</p>';
  const name = esc(rival.nick || 'Bạn của bạn');
  if (rival.date !== S.today) return `<p class="notice daily-rival">${ICON.flag}${name} gửi điểm thử thách ngày ${fmtDate(rival.date)}: ${num(rival.score)} điểm. Hôm nay là ${DAILY_QUESTIONS} câu khác.</p>`;
  return `<p class="notice daily-rival">${ICON.flag}${name} được <b>${num(rival.score)} điểm</b>, đúng ${rival.right}/${DAILY_QUESTIONS} hôm nay. Chạy để so điểm.</p>`;
}

/** The Thách bạn dialog (friend-page.js `challengeDialog`). */
function openChallenge(m, kind) {
  const r = S.run;
  const about = {
    duel: () => { const e = S.exam; return `Bạn bè mở link là thi đúng đề này, cùng thứ tự câu, rồi so điểm với bạn: ${score(m, e).correct}/${e.ids.length} câu đúng, làm trong ${mmss(taken(m, e))}.`; },
    race: () => `Bạn bè mở link là chạy đúng lượt này: cùng câu, cùng đáp án trên bảng, cùng đường. Điểm của bạn: ${num(r.score)} điểm, Điểm thi ${r.drive.score}/${r.drive.road.start}.`,
    daily: () => `Bạn bè mở link thấy điểm hôm nay của bạn (${num(S.game.daily.score)} điểm, đúng ${S.game.daily.right}/${DAILY_QUESTIONS}) trên trang thử thách của họ.`,
  }[kind]();
  const dlg = document.getElementById('dlg');
  dlg.className = 'challenge';
  dlg.innerHTML = `<h2 id="dlg-title">Thách bạn</h2><p>${esc(about)}</p>
    <form id="challenge-form" class="stack-form"><label for="nick">Tên hiện cho bạn bè <span class="muted">(không bắt buộc)</span></label>
      <input id="nick" type="text" maxlength="20" autocomplete="nickname" value="${esc(S.nick ?? '')}" aria-describedby="nick-note">
      <p class="muted small" id="nick-note">Link chỉ mang ${{ duel: 'đề', race: 'lượt chạy', daily: 'điểm hôm nay' }[kind]} và tên này. Tên chỉ lưu trong trình duyệt này.</p>
      <div class="row" style="justify-content:flex-end"><button type="button" id="dlg-cancel">${ICON.close}Đóng</button><button type="submit" class="primary" id="challenge-send">${ICON.share}Gửi link</button></div></form>`;
  dlg.showModal();
  document.getElementById('nick').focus();
}

let toastTimer = 0;
/** The copied-link line at the bottom of the screen, 4 seconds (app.js `toast`). */
function showToast(text) {
  S.toast = text;
  announce(text);
  Object.assign(document.getElementById('toast'), { textContent: text, hidden: false });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { S.toast = null; document.getElementById('toast').hidden = true; }, 4000);
}
const COPIED = 'Đã chép link, dán vào Zalo hay nhóm lớp để gửi.';

/** Clicks of Học chung, chơi chung: the mockup has no share sheet, so every link is "copied". */
function friendClick(t) {
  const m = mod(S.route.split('/')[2]) ?? MODULES[0];
  if (t.dataset.askFriend) showToast(COPIED);
  else if (t.dataset.challenge) openChallenge(m, t.dataset.challenge);
  else if (t.dataset.revealAsked) { S.asked = { id: Number(t.dataset.revealAsked), chosen: null }; custom(); render(); document.getElementById('h-ask-next').focus(); announce(`Đáp án đúng là ${qById(m, S.asked.id).answer}`); }
  else if (t.dataset.asked) { S.asked = { id: Number(t.dataset.asked), chosen: Number(t.dataset.n) }; custom(); render(); document.getElementById('h-ask-next').focus(); const q = qById(m, S.asked.id); announce(S.asked.chosen === q.answer ? 'Đúng' : `Sai, đáp án đúng là ${q.answer}`); }
  else if (t.id === 'challenge-start') startExam(m);
  else return false;
  return true;
}
document.addEventListener('submit', (ev) => {
  if (ev.target.id !== 'challenge-form') return;
  ev.preventDefault();
  S.nick = document.getElementById('nick').value.trim();
  document.getElementById('dlg').close();
  showToast(COPIED);
});

