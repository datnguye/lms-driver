/* Keeps the app and its data on the device so it opens at once and without a network (decisions 0018, 0027). `npm run site` fills VERSION, FILES and DATA; unfilled (dev, or src/web served as is) it keeps nothing. */
const VERSION = '__VERSION__';
const FILES = /* FILES */[];
const DATA = '__DATA__';
const STORE = `lms-${VERSION}`;
const MEDIA = /\.(webp|png|jpe?g|svg|woff2)$/;

/** Keep a good answer; a full or refusing store never costs the learner the answer itself. */
async function keep(request, response) {
  if (!response.ok) return response;
  try {
    await (await caches.open(STORE)).put(request, response.clone());
  } catch (error) {
    if (!['QuotaExceededError', 'TypeError'].includes(error.name)) throw error;
  }
  return response;
}

/** The kept copy; a page that was never kept leads to the kept home page, by redirect because the home page's paths are relative. */
async function kept(request) {
  const copy = await caches.match(request, { ignoreSearch: true });
  if (copy || request.mode !== 'navigate') return copy;
  return (await caches.match('./')) && Response.redirect('./');
}

async function networkFirst(request) {
  let response;
  try {
    response = await fetch(request, request.mode === 'navigate' ? undefined : { cache: 'no-cache' });
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    const copy = await kept(request);
    if (copy) return copy;
    throw error;
  }
  return response.ok ? keep(request, response) : (await kept(request)) ?? response;
}

/** Data JSON: the kept copy at once, refreshed from the network behind it for the next load; nothing kept yet, the network. */
async function keptThenFresh(event, request) {
  const copy = await caches.match(request);
  const fresh = fetch(request, { cache: 'no-cache' }).then((response) => keep(request, response));
  if (!copy) return fresh;
  event.waitUntil(fresh.catch((error) => { if (!(error instanceof TypeError)) throw error; }));
  return copy;
}

async function cacheFirst(request, options) {
  return (await caches.match(request, options)) ?? keep(request, await fetch(request));
}

if (VERSION !== '__VERSION__') {
  const RELEASE = new Set(FILES.map((file) => new URL(file, self.location).href));

  self.addEventListener('install', (event) => event.waitUntil(caches.open(STORE).then((store) => store.addAll(FILES)).then(() => self.skipWaiting())));

  self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name !== STORE).map((name) => caches.delete(name)))).then(() => self.clients.claim())));

  self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    if (request.method !== 'GET' || ![self.location.origin, DATA].includes(url.origin)) return;
    const release = RELEASE.has(url.origin + url.pathname);
    if (release || MEDIA.test(url.pathname)) event.respondWith(cacheFirst(request, { ignoreSearch: release }));
    else if (url.origin === DATA && url.pathname.endsWith('.json')) event.respondWith(keptThenFresh(event, request));
    else event.respondWith(networkFirst(request));
  });
}
