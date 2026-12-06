function garageView(m) {
  const stats = gameStats();
  const type = vehicleType(m);
  const items = GARA.catalogue(type);
  const kinds = GARA.KINDS.filter((kind) => items.some((it) => it.kind === kind));
  const look = lookOf(m);
  const fresh = new Set(GARA.newlyUnlocked(stats, S.game.unlocks.seen, type));
  const facts = [[num(stats.totalRight), 'câu đúng trong trò chơi'], [num(stats.bestScore), 'kỷ lục Chạy Bằng Lái'], [stats.dailyStreak, 'ngày liền dài nhất ở Thử thách hằng ngày'], [stats.mapsCleared, 'bản đồ đã về đích']];
  const item = (it) => {
    const inUse = look[it.kind] === it.id;
    const left = GARA.remaining(it, stats);
    const view = it.kind === 'trail' ? 'top' : 'side';
    const state = inUse ? '<p class="garage-state ok">✓ Đang dùng</p>' : left ? `<p class="garage-state">${ICON.lock}<span><b>Chưa mở.</b> ${esc(GARA.ruleText(it))}</span></p><p class="garage-progress"><progress value="${it.rule.at - left}" max="${it.rule.at}" aria-hidden="true"></progress><span>${num(it.rule.at - left)}/${num(it.rule.at)}</span></p>` : `<button class="garage-pick" data-garage="${it.id}">Chọn<span class="sr-only"> ${esc(it.name)}</span></button>`;
    return `<li class="panel garage-item${left ? ' locked' : ''}${inUse ? ' current' : ''}"><div class="garage-shot garage-shot-${view}">${SPRITES.spriteHtml(view, { ...look, [it.kind]: it.id })}</div>
      <h3>${esc(it.name)}${fresh.has(it.id) ? ' <span class="tag new">Mới</span>' : ''}</h3>${state}</li>`;
  };
  const intro = type === 'motorbike' ? 'Chọn xe, mũ và vệt đường cho dê.' : `Chọn mẫu ${VEHICLE_NAME[type]} và vệt đường cho dê: ${esc(m.short.replace(/^Hạng/, 'hạng'))} lái ${VEHICLE_NAME[type]}, nên ở đây là mẫu ${VEHICLE_NAME[type]}; trang phục chỉ dành cho dê lái xe máy.`;
  return `<p class="back-row"><a href="#/m/${m.id}/play">${ICON.back}Về trò chơi</a></p>
    <h1>Gara</h1>
    <p class="muted">${intro} Ôn càng nhiều, gara càng rộng; dê không đòi tiền xăng, chỉ đòi bạn trả lời đúng.</p>
    <section class="panel garage-hero" aria-labelledby="garage-now">
      <div class="garage-stage">${SPRITES.spriteHtml('side', look, 'sprite-big')}${SPRITES.spriteHtml('top', look)}</div>
      <div class="garage-now"><h2 id="garage-now">Đang dùng</h2>
        <ul class="garage-look">${kinds.map((kind) => `<li><span class="muted">${KIND_NAME[kind]}</span> <b>${esc(GARA.itemOf(look[kind]).name)}</b></li>`).join('')}</ul>
        <p class="muted small">Đã mở <b>${GARA.unlocked(stats, type).length}/${items.length}</b> món${fresh.size ? ` · ${fresh.size} món mới` : ''}</p>
        <div class="facts garage-facts">${facts.map(([v, l]) => `<div class="fact"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      </div>
    </section>
    ${kinds.map((kind) => `<h2 class="section-h" id="garage-${kind}">${KIND_NAME[kind]}</h2><ul class="garage-grid" aria-labelledby="garage-${kind}">${items.filter((it) => it.kind === kind).map(item).join('')}</ul>`).join('')}`;
}

