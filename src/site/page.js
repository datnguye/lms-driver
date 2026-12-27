/** The shell of every page for Google and the pieces more than one kind of page uses. */
import { CREDIT, ICON, esc, fmtDate } from '../web/core/presentation/format.js';

export const PREVIEW = 'assets/brand/og.png';

/** The icon, home-screen and manifest links every page shares, relative to the site root `up`. */
const appLinks = (up) => `<link rel="icon" href="${up}assets/brand/goat-head.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}assets/brand/apple-touch-icon.png">
<link rel="manifest" href="${up}manifest.webmanifest">
<meta name="theme-color" content="#0b4f9e">`;

export const cut = (text, n) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);

/** One page: `path` is the folder (`cau-hoi/12/`), links inside are relative so the site runs from any base; `image` is the picture's path in the site; `noindex` keeps it out of search results while links to it still work. */
export function page({ path, site, logo, news, title, description, preview = description, crumbs, body, image, noindex = false }) {
  const up = '../'.repeat(path.split('/').filter(Boolean).length);
  const url = `https://${site}/${path}`;
  const here = crumbs.at(-1);
  const trail = [...crumbs.slice(0, -1).map(([text, href]) => `<a href="${up}${href}">${esc(text)}</a>`), `<span aria-current="page">${esc(here[0])}</span>`].join(' › ');
  return `<!doctype html>
<html lang="vi" data-theme="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(preview)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://${site}/${image ?? PREVIEW}">
${appLinks(up)}
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body>
<a class="skip" href="#main">Bỏ qua, tới nội dung</a>
<header class="top">
  <a class="brand" href="${up}">${logo}Ôn thi bằng lái</a>
  <nav class="menu" aria-label="Menu"><a href="${up}#/">${ICON.grid}Danh mục</a>${news ? `<a href="${up}#/news">${ICON.news}Tin tức</a>` : ''}</nav>
  <nav class="crumbs" aria-label="Vị trí">${trail}</nav>
</header>
<main id="main" class="google-page">
${body(up)}
</main>
<footer class="site-foot google-foot">${CREDIT} · <a href="${up}gioi-thieu/">Giới thiệu</a> · <a href="${up}bien-bao/">Biển báo</a> · <a href="${up}huong-dan/">Hướng dẫn</a> · <a href="${up}#/privacy">Quyền riêng tư</a></footer>
</body>
</html>
`;
}

export const qList = (up, qs) => `<ol class="q-list">${qs.map((q) => `<li><a href="${up}cau-hoi/${esc(q.id)}/"><b>Câu ${esc(q.id)}.</b> ${esc(q.text)}</a>${q.critical ? ' <span class="tag crit">Điểm liệt</span>' : ''}</li>`).join('')}</ol>`;
export const plainList = (items) => `<ul class="dots">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

export const dayBefore = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);

/** When a rule set applies, from its own day to the day before the next one, so the page stays true without a rebuild. */
export const ruleSpan = (rules, i) => `Từ ${fmtDate(rules[i].effective)}${rules[i + 1] ? ` tới ${fmtDate(dayBefore(rules[i + 1].effective))}` : ''}`;
