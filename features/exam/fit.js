import { ICON } from '../../core/presentation/format.js';
import { $ } from '../../core/presentation/dom.js';

const MIN_FIT = 0.78;

/** Shrink the question until every answer shows, then point at any answer still below the fold. */
export function fitQuestion() {
  const body = document.querySelector('.exam-page .q-body');
  if (!body) return;
  let fit = 1;
  body.style.setProperty('--fit', fit);
  while (body.scrollHeight > body.clientHeight + 1 && fit > MIN_FIT) {
    fit = Math.max(MIN_FIT, fit - 0.04);
    body.style.setProperty('--fit', fit);
  }
  markHidden(body);
}

/** Point at the answers below the fold, counting the space the pointer itself takes once shown. */
function markHidden(body) {
  const more = $('more-below');
  const below = (reserve) => [...body.querySelectorAll('.option')].map((option, i) => [option, i + 1]).filter(([option]) => option.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom - reserve + 1).map(([, n]) => n);
  more.hidden = false;
  const hidden = below(0).length ? below(more.offsetHeight + 8) : [];
  more.hidden = !hidden.length;
  more.innerHTML = `${ICON.down}Còn đáp án ${hidden.join(', ')} bên dưới`;
}

/** A question page that fits the screen (Thi, Xem lại bài): the current cell in view, the question fitted again when it scrolls, its picture or the font arrives. */
export function fitPage() {
  document.querySelector('.nav-wrap [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  const body = document.querySelector('.exam-page .q-body');
  if (!body) return;
  fitQuestion();
  body.addEventListener('scroll', () => markHidden(body), { passive: true });
  body.querySelector('img')?.decode().then(fitQuestion, fitQuestion);
  document.fonts?.ready.then(fitQuestion);
}
