/* Keeps the app and its data on the device so it opens at once and without a network (decisions 0018, 0027). `npm run site` fills VERSION, FILES and DATA; unfilled (dev, or src/web served as is) it keeps nothing. */
const VERSION = "f3960fe-a630d3f";
const FILES = ["./","assets/brand/apple-touch-icon.png","assets/brand/goat-head.svg","assets/brand/goat-licence.svg","assets/brand/icon-192.png","assets/brand/icon-512.png","assets/brand/icon-maskable-512.png","assets/donate-qr.png","assets/fonts/montserrat-latin-ext.woff2","assets/fonts/montserrat-latin.woff2","assets/fonts/montserrat-vietnamese.woff2","assets/style.css","config.json","core/business/ask.js","core/business/catalog.js","core/business/classes.js","core/business/consent.js","core/business/exam.js","core/business/progress.js","core/business/random.js","core/business/services.js","core/business/signs.js","core/data/load-error.js","core/data/repository.js","core/data/storage.js","core/presentation/app.js","core/presentation/common.js","core/presentation/consent.js","core/presentation/dom.js","core/presentation/format.js","core/presentation/views.js","features/catalog/catalog-page.js","features/catalog/index.js","features/catalog/style.css","features/daily/business/game-daily.js","features/daily/game-daily.js","features/daily/game-share.js","features/daily/index.js","features/exam/business/swipe.js","features/exam/fit.js","features/exam/index.js","features/exam/style.css","features/exam/view.js","features/friends/business/challenge.js","features/friends/friend-page.js","features/friends/index.js","features/friends/style.css","features/game/business/game-maps.js","features/game/business/game.js","features/game/business/road-test.js","features/game/game-art.js","features/game/game-drive.js","features/game/game-map-pick.js","features/game/game-maps-art.js","features/game/game-music.js","features/game/game-page.js","features/game/game-road-art.js","features/game/game-sprites.js","features/game/game-traffic.js","features/game/index.js","features/game/style.css","features/garage/business/game-unlocks.js","features/garage/game-garage.js","features/garage/index.js","features/garage/style.css","features/hub/index.js","features/hub/style.css","features/hub/view.js","features/index.js","features/learn/business/journey.js","features/learn/business/stages.js","features/learn/index.js","features/learn/learn-page.js","features/learn/style.css","features/me/business/backup.js","features/me/index.js","features/me/me-page.js","features/me/style.css","features/news/business/news.js","features/news/index.js","features/news/news-page.js","features/news/style.css","features/play/index.js","features/play/play-hub.js","features/play/style.css","features/result/index.js","features/result/share.js","features/result/style.css","features/result/view.js","features/sim/business/course.js","features/sim/business/path.js","features/sim/business/rehearsal.js","features/sim/business/voice-queue.js","features/sim/course-map.js","features/sim/index.js","features/sim/sim-page.js","features/sim/sound.js","features/sim/style.css","features/stats/business/stats.js","features/stats/index.js","features/stats/stats-page.js","features/stats/style.css","features/study/index.js","features/study/style.css","features/study/view.js","features/theory/index.js","features/theory/style.css","features/theory/view.js","features/visual/business/motion.js","features/visual/business/readouts.js","features/visual/business/scenes.js","features/visual/business/visual.js","features/visual/figures/car.js","features/visual/figures/draw.js","features/visual/figures/drive.js","features/visual/figures/index.js","features/visual/figures/lamps.js","features/visual/figures/paint.js","features/visual/figures/scene.js","features/visual/figures/scenery.js","features/visual/index.js","features/visual/style.css","features/visual/view.js","features/weak/business/weak.js","features/weak/index.js","features/weak/view.js","index.html","manifest.webmanifest"];
const DATA = "https://raw.githubusercontent.com";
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
