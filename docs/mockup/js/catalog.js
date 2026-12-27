const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd');
const className = (text) => plain(text).trim().replace(/^((giay phep lai xe|gplx|bang( lai( xe)?)?|hang|xe(?=\s+(hang\s+)?[a-e]\d?e?$))\b\s*)+/, '');
function classCard(c) {
  const m = S.soon && !['b', 'a1'].includes(c.id) ? null : mod(c.id);
  const on = S.pins.has(c.id);
  const group = window.LMS_CLASSES.groups.find((g) => g.id === c.group).name;
  return `<li class="panel class-card ${m ? '' : 'off'}" data-name="${c.id}" data-old="${esc(plain(c.old.join(' ')))}" data-search="${esc(plain(`hang ${c.name} ${c.covers} ${group} ${c.keywords} ${c.old.join(' ')}`))}">
    <span class="class-badge" aria-hidden="true">${ICON[c.group]}</span>
    <div><h3>${m ? `<a class="card-link" href="#/m/${m.id}">Hạng ${esc(c.name)}</a>` : `Hạng ${esc(c.name)}`}${m ? '' : ' <span class="tag">Sắp có</span>'}</h3>
      <p class="muted">${esc(c.covers)} · từ ${c.age} tuổi${c.old.length ? `<br>Trước 2025 là hạng ${c.old.join(', ')}` : ''}</p>
      ${m ? `<ul class="card-tracks"><li>${ICON.book}<span><b>${m.questions.length}</b> câu lý thuyết</span></li><li class="${hasSim(m) || isMoto(m) ? '' : 'muted'}">${ICON.wheel}<span>${hasSim(m) || isMoto(m) ? `<b>${simRule(m).exercises.length}</b> bài sa hình` : 'Sa hình sắp có'}</span></li></ul>` : ''}</div>
    <button class="icon-btn pin" data-pin="${c.id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ ghim' : 'Ghim'} hạng ${esc(c.name)}" title="${on ? 'Bỏ ghim' : 'Ghim'}">${ICON.pin}</button></li>`;
}
function filterClasses() {
  const words = className(S.query).split(/\s+/).filter(Boolean);
  const cards = [...document.querySelectorAll('.class-card')];
  const byName = words.length === 1 && cards.some((card) => card.dataset.name.startsWith(words[0]));
  cards.forEach((card) => { if (byName) { card.hidden = !card.dataset.name.startsWith(words[0]) && !card.dataset.old.split(' ').includes(words[0]); return; } const have = card.dataset.search.split(/[\s,()·]+/); card.hidden = !words.every((w) => have.some((x) => x.startsWith(w))); });
  document.querySelectorAll('.class-group').forEach((g) => { g.hidden = !g.querySelector('.class-card:not([hidden])'); });
  const left = cards.filter((card) => !card.hidden).length;
  document.getElementById('class-none').hidden = left > 0;
  return left;
}
const INSTALL_STEPS = {
  ios: ['Mở trang này bằng <b>Safari</b>.', 'Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).', 'Chọn <b>Thêm vào MH chính</b>, rồi bấm <b>Thêm</b>.'],
  android: ['Mở trang này bằng <b>Chrome</b>.', 'Bấm <b>⋮</b> ở góc trên bên phải.', 'Chọn <b>Cài đặt ứng dụng</b> (có máy ghi <b>Thêm vào màn hình chính</b>).'],
  desktop: ['Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b>.', 'Bấm biểu tượng cài đặt ở cuối thanh địa chỉ.', 'Chọn <b>Cài đặt</b>.'],
};
function installGuide(wide) {
  const title = `<span class="path-ico" aria-hidden="true">${ICON.phone}</span><span><b>Cài lên điện thoại</b><span class="muted">Dùng như app, ôn cả khi mất sóng</span></span>`;
  if (S.scenario === 'install') return `<div class="panel guide-card install-now${wide ? ' wide' : ''}">${title}<button class="primary" id="install-app">${ICON.download}Cài ngay</button></div>`;
  const platform = { 'install-ios': 'ios', 'install-android': 'android' }[S.scenario] ?? 'desktop';
  const note = `Mở trang một lần khi có mạng, lần sau mất sóng vẫn ôn được.${platform === 'ios' ? ' App trên màn hình chính có tiến độ riêng, không chung với Safari.' : ''}${platform === 'desktop' ? ' Muốn cài lên điện thoại thì mở trang này trên điện thoại.' : ''}`;
  return `<details class="panel guide-card install-card${wide ? ' wide' : ''}" ${S.scenario.startsWith('install-') ? 'open' : ''}><summary>${title}${ICON.down}</summary>
    <div class="guide"><ol class="install-steps">${INSTALL_STEPS[platform].map((step) => `<li>${step}</li>`).join('')}</ol><p class="muted">${note}</p></div></details>`;
}
function catalogView() {
  if (!MODULES.length) return `<h1>Danh mục</h1><div class="empty">Chưa có module nào. Thêm module vào <span class="mono">lms-data</span>.</div>`;
  const { groups, classes } = window.LMS_CLASSES;
  const pinned = classes.filter((c) => S.pins.has(c.id));
  const learning = classes.filter((c) => !S.pins.has(c.id) && c.id === MODULES[0].id && (S.history.length || S.learned.size));
  const section = (id, name, list) => (list.length ? `<section class="class-group" aria-labelledby="g-${id}"><h2 class="section-h" id="g-${id}">${esc(name)}</h2><ul class="class-list">${list.map(classCard).join('')}</ul></section>` : '');
  return `<h1>Danh mục</h1><p class="muted">Chọn hạng bằng bạn cần. Ghim hạng bạn cần để luôn thấy ở đầu trang.</p>
    <p class="proof">${ICON.check}<span>Bộ <b>${mod('b').questions.length} câu chính thức</b> của Cục CSGT, giữ nguyên văn. Đề theo <b>${esc(selectedRule(mod('b')).name)}</b>. <a href="https://thibanglai.datnguye.me/gioi-thieu/">Nguồn và người làm</a></span></p>
    <div class="class-search"><label class="sr-only" for="class-q">Tìm hạng bằng</label>${ICON.search}<input id="class-q" type="search" placeholder="Tìm: B, xe tải, 16 chỗ…" value="${esc(S.query)}" autocomplete="off" aria-describedby="class-keys" aria-keyshortcuts="Control+K Meta+K"><kbd aria-hidden="true">${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd><span class="sr-only" id="class-keys">Mũi tên lên xuống để đi giữa các hạng, Enter để mở hạng vừa tìm, Escape để xóa.</span></div>
    ${section('pinned', 'Đã ghim', pinned)}${section('learning', 'Đang học', learning)}${groups.map((g) => section(g.id, g.name, classes.filter((c) => c.group === g.id && !S.pins.has(c.id) && !learning.includes(c)))).join('')}
    <div class="empty" id="class-none" hidden>Không có hạng nào khớp. <button id="class-clear">${ICON.close}Xóa tìm kiếm</button></div>
    ${installGuide(true)}`;

}

/** A short guide to the theory exam, written from the module's own rule so it stays true when the rule changes. */
/** How many questions of chapter `c` an exam of `rule` takes; a step shared by several chapters says so. */
