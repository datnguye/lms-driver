import { findClasses } from '../../core/business/classes.js';
import { $, announce } from '../../core/presentation/dom.js';
import { here } from '../../core/presentation/views.js';
import { catalogGroups, catalogView } from './catalog-page.js';

/** Safari sends the Enter that ends a Vietnamese composition after it, marked only by this key code. */
const SAFARI_COMPOSING = 229;
const cardStop = (card) => card.querySelector('.card-link') ?? card.querySelector('.pin');
const searchClasses = (ctx) => findClasses(catalogGroups(ctx).flatMap((group) => group.cards), ctx.ui.query);

/** Hide the class cards the search leaves out, and the groups left empty; returns how many stay. */
function filterClasses(ctx) {
  const { ids } = searchClasses(ctx);
  document.querySelectorAll('.class-card').forEach((card) => { card.hidden = !ids.includes(card.dataset.class); });
  document.querySelectorAll('.class-group').forEach((group) => { group.hidden = !group.querySelector('.class-card:not([hidden])'); });
  $('class-none').hidden = ids.length > 0;
  return ids.length;
}

function clearSearch(ctx) {
  ctx.ui.query = '';
  $('class-q').value = '';
  filterClasses(ctx);
  $('class-q').focus();
}

function togglePin({ progress, render }, id) {
  progress.togglePin(id);
  render();
  document.querySelector(`[data-pin="${CSS.escape(id)}"]`).focus();
  announce(progress.pins().includes(id) ? 'Đã ghim' : 'Đã bỏ ghim');
}

/** The catalogue by keyboard: Ctrl/⌘ K to search, arrows between the box and the cards, Enter opens the class found, Escape clears. */
function onKey({ ctx }, event) {
  const box = $('class-q');
  if (!box || event.isComposing || event.keyCode === SAFARI_COMPOSING || $('dlg').open) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); box.focus(); box.select(); return; }
  const card = event.target.closest('.class-card');
  if (event.target !== box && !card) return;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const cards = [...document.querySelectorAll('.class-group:not([hidden]) .class-card:not([hidden])')];
    const at = cards.indexOf(card) + (event.key === 'ArrowDown' ? 1 : -1);
    if (at === -1) box.focus();
    else if (cards[at]) cardStop(cards[at]).focus();
  } else if (event.key === 'Escape') { event.preventDefault(); clearSearch(ctx); } else if (event.key === 'Enter' && event.target === box) {
    event.preventDefault();
    const { open } = searchClasses(ctx);
    const stop = open && cardStop(document.querySelector(`[data-class="${CSS.escape(open)}"]`));
    if (stop?.matches('a')) stop.click();
    else stop?.focus();
  }
}

/** Danh mục `#/`: every licence class, with search and pins; any route nobody else takes lands here. */
export default {
  routes: ['*'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ query: '' }),
  crumbs: () => here('Danh mục'),
  view: ({ ctx }) => ({ html: catalogView(ctx), kind: 'catalog' }),
  rendered({ ctx }) { if ($('class-q')) filterClasses(ctx); },
  onClick(app, t) {
    if (t.dataset.pin) { togglePin(app, t.dataset.pin); return true; }
    if (t.id === 'class-clear') { clearSearch(app.ctx); return true; }
    return false;
  },
  onInput({ ctx }, t) {
    if (t.id !== 'class-q') return false;
    ctx.ui.query = t.value;
    announce(`${filterClasses(ctx)} hạng`);
    return true;
  },
  onKey,
};
