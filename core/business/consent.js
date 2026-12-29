/** The learner's choice in Hộp hỏi ý (Thống kê lượt truy cập, Quảng cáo) and where ads may appear; nothing from Google loads before a choice (decisions 0011, 0029). */

export const AD_CHOICES = ['personalized', 'standard', 'none'];
const KEY = 'lms:consent';
/** Only pages whose main content is the site's own text (exam guides, question bank, course, lessons, exam day), by the config slot each uses; AdSense refuses ads on navigation or score screens. */
const SLOT_OF = { module: 'module', day: 'module', study: 'study', sim: 'sim', lesson: 'sim' };
const FOCUS_PAGES = ['exam', 'review', 'rehearse', 'play', 'game', 'daily', 'garage', 'race'];
const isChoice = (choice) => typeof choice?.analytics === 'boolean' && AD_CHOICES.includes(choice.ads);

export function createConsent({ storage, now }) {
  const record = () => {
    const saved = storage.get(KEY, null);
    return isChoice(saved) ? saved : null;
  };
  const save = ({ analytics, ads }) => {
    if (!isChoice({ analytics, ads })) throw new RangeError(`unknown consent: ${JSON.stringify({ analytics, ads })}`);
    storage.set(KEY, { analytics, ads, at: now() });
  };
  return {
    record,
    save,
    accept: () => save({ analytics: true, ads: 'personalized' }),
    reject: () => save({ analytics: false, ads: 'none' }),
  };
}

/** Taking back statistics or narrowing ads cannot unload a script that already ran, so the page must reload. */
export function isNarrower(before, after) {
  return before !== null && ((before.analytics && !after.analytics) || AD_CHOICES.indexOf(after.ads) > AD_CHOICES.indexOf(before.ads));
}

/** Ads are on only with a publisher id; anything else in config.json turns them off rather than breaking the page. */
export const adsEnabled = (ads) => typeof ads?.client === 'string' && ads.client.length > 0;

/** Statistics are on only with a GA4 measurement id. */
export const analyticsEnabled = (id) => typeof id === 'string' && /^G-[A-Z0-9]+$/.test(id);

/** Which services the page runs: only those config.json turns on for real. */
export const enabledServices = ({ ads, analytics }) => ({ ads: adsEnabled(ads), analytics: analyticsEnabled(analytics) });

/** The AdSense slot id for a page, or null where ads are off, not chosen, refused or never allowed. */
export function adSlot(page, ads, consent) {
  if (!adsEnabled(ads) || !consent || consent.ads === 'none' || !SLOT_OF[page]) return null;
  return ads.slots?.[SLOT_OF[page]] ?? null;
}

/** Hộp hỏi ý shows until a choice is made, or when the learner reopens it, never on focus pages. */
export function showConsent(page, { ads, analytics }, consent, reopened = false) {
  return (adsEnabled(ads) || analyticsEnabled(analytics)) && (!consent || reopened) && !FOCUS_PAGES.includes(page);
}

/** The address Google Analytics may see: everything after `?` in the hash dropped (shared links carry names and scores there) and an exam's start time in `/h/<startedAt>` dropped. */
export const pageLocation = (href) => href.replace(/(#[^?]*)\?.*$/, '$1').replace(/(#\/m\/[^/]+\/h)\/\d+/, '$1');
