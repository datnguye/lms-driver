import { ICON, esc } from './format.js';

export const $ = (id) => document.getElementById(id);
export const announce = (text) => { $('live').textContent = text; };
export const route = () => (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].split('/');
/** The part of the route after `?`: the state a Học chung, chơi chung link carries. */
export const linkQuery = () => location.hash.split('?')[1] ?? '';
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A key press meant for the page: no dialog open, no modifier, not in a select. */
export const plainKey = (event) => !document.querySelector('dialog[open]') && !event.metaKey && !event.ctrlKey && !event.altKey && event.target.tagName !== 'SELECT';

export function openDialog(html, focusId = 'dlg-cancel', kind = '') {
  $('dlg').className = kind;
  $('dlg').innerHTML = html;
  $('dlg').showModal();
  $(focusId)?.focus();
}

let toastTimer = 0;

/** A line at the bottom of the screen for 4 seconds, read out: it outlives a re-render. */
export function toast(text) {
  announce(text);
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 4000);
}

/** The dialog when the link can be neither shared nor copied: the link to copy by hand (the page selects it). */
export const linkDialog = (url) => `<h2 id="dlg-title">Gửi link cho bạn</h2><p>Chép link này rồi dán vào Zalo hay nhóm lớp:</p><input id="share-url" class="share-url" type="text" readonly value="${esc(url)}" aria-labelledby="dlg-title"><div class="row"><button id="dlg-cancel">${ICON.close}Đóng</button></div>`;

/** Chép link: the link on the clipboard and said, or shown to copy by hand when the clipboard refuses. */
export async function copyLink(url, say) {
  try {
    await navigator.clipboard.writeText(url);
    say('Đã chép link, dán vào Zalo hay nhóm lớp để gửi.');
  } catch (error) {
    if (!(error instanceof TypeError) && error.name !== 'NotAllowedError') throw error;
    openDialog(linkDialog(url), 'share-url', 'share-link');
    $('share-url').select();
  }
}

/** Send a link: the phone's share sheet (Zalo is on it), else copy the link and `say` so, else show it to copy by hand. */
export async function sendLink(link, say) {
  if (navigator.share) {
    try {
      await navigator.share(link);
      return;
    } catch (error) {
      if (['AbortError', 'InvalidStateError'].includes(error.name)) return;
      if (!['NotAllowedError', 'DataError', 'TypeError'].includes(error.name)) throw error;
    }
  }
  await copyLink(link.url, say);
}

export function shareFailed(error) {
  if (error.name === 'AbortError') return;
  if (!['NotAllowedError', 'DataError', 'TypeError'].includes(error.name)) throw error;
  announce('Không mở được bảng chia sẻ; tải ảnh về để chia sẻ.');
  $('share-download')?.focus();
}
