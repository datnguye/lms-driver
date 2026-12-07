import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adSlot, adsEnabled, analyticsEnabled, createConsent, enabledServices, isNarrower, pageLocation, showConsent } from '../../../../src/web/core/business/consent.js';
import { createStorage } from '../../../../src/web/core/data/storage.js';
import { memoryStorage } from '../../../helpers.mjs';

const ADS = { client: 'ca-pub-1', slots: { catalog: '11', module: '22', result: '33', study: '44', sim: '55' } };
const GA = 'G-ABC123';
const ALL_ON = { analytics: true, ads: 'personalized' };
const STANDARD = { analytics: true, ads: 'standard' };
const NONE = { analytics: false, ads: 'none' };
const setup = (entries) => createConsent({ storage: createStorage(memoryStorage(entries)), now: () => 42 });

for (const raw of ['"yes"', '{"choice":"standard","at":1}', '{"analytics":"yes","ads":"none"}', '{"analytics":true,"ads":"maybe"}', 'not json']) {
  test(`the record ${raw} reads as not chosen`, () => assert.equal(setup({ 'lms:consent': raw }).record(), null));
}

test('nobody has chosen at first', () => assert.equal(setup().record(), null));

for (const [name, act, saved] of [['accept', (c) => c.accept(), ALL_ON], ['reject', (c) => c.reject(), NONE], ['save', (c) => c.save(STANDARD), STANDARD]]) {
  test(`${name} is remembered with its time`, () => {
    const consent = setup();
    act(consent);
    assert.deepEqual(consent.record(), { ...saved, at: 42 });
  });
}

for (const bad of [{ analytics: 1, ads: 'none' }, { analytics: true, ads: 'all' }]) {
  test(`save refuses ${JSON.stringify(bad)}`, () => assert.throws(() => setup().save(bad), RangeError));
}

for (const [before, after, narrower] of [
  [null, NONE, false], [null, ALL_ON, false], [ALL_ON, STANDARD, true], [ALL_ON, NONE, true], [STANDARD, { analytics: false, ads: 'standard' }, true],
  [STANDARD, ALL_ON, false], [NONE, STANDARD, false], [STANDARD, STANDARD, false], [{ analytics: false, ads: 'standard' }, STANDARD, false],
]) {
  test(`isNarrower(${JSON.stringify(before)} → ${JSON.stringify(after)}) is ${narrower}`, () => assert.equal(isNarrower(before, after), narrower));
}

for (const [page, slot] of [['catalog', null], ['module', '22'], ['day', '22'], ['theory', null], ['result', null], ['study', '44'], ['sim', '55'], ['lesson', '55'], ['rehearse', null], ['game', null], ['play', null], ['garage', null], ['exam', null], ['review', null], ['privacy', null], ['empty', null], ['missing', null]]) {
  test(`adSlot(${page})`, () => {
    assert.equal(adSlot(page, ADS, STANDARD), slot);
    assert.equal(adSlot(page, ADS, NONE), null);
    assert.equal(adSlot(page, ADS, null), null);
    assert.equal(adSlot(page, null, ALL_ON), null);
  });
}

test('a page whose slot id is not configured gets no ad', () => assert.equal(adSlot('study', { client: 'c', slots: { catalog: '1' } }, STANDARD), null));

test('ads without slots or without a client never yield a slot and never throw', () => {
  assert.equal(adSlot('module', { client: 'c' }, STANDARD), null);
  assert.equal(adSlot('module', { slots: { module: '1' } }, STANDARD), null);
});

for (const [ads, enabled] of [[ADS, true], [{ client: 'c' }, true], [{ client: '' }, false], [{ slots: {} }, false], [null, false], ['yes', false]]) {
  test(`adsEnabled(${JSON.stringify(ads)}) is ${enabled}`, () => assert.equal(adsEnabled(ads), enabled));
}

for (const [id, enabled] of [[GA, true], ['GTM-WJ6235MH', false], ['', false], [null, false], ['G-', false], [1, false]]) {
  test(`analyticsEnabled(${JSON.stringify(id)}) is ${enabled}`, () => assert.equal(analyticsEnabled(id), enabled));
}

for (const [page, config, consent, reopened, shown] of [
  ['catalog', { ads: ADS }, null, false, true], ['catalog', { analytics: GA }, null, false, true], ['catalog', { ads: ADS, analytics: GA }, null, false, true],
  ['catalog', { ads: null, analytics: null }, null, false, false], ['privacy', { analytics: GA }, null, false, true], ['sim', { analytics: GA }, null, false, true],
  ...['exam', 'review', 'rehearse', 'play', 'game', 'daily', 'garage', 'race'].map((page) => [page, { analytics: GA }, null, false, false]),
  ['catalog', { analytics: GA }, NONE, false, false], ['catalog', { analytics: GA }, NONE, true, true], ['exam', { analytics: GA }, NONE, true, false],
]) {
  test(`showConsent(${page}, ${JSON.stringify(config)}, ${JSON.stringify(consent)}, ${reopened}) is ${shown}`, () => assert.equal(showConsent(page, config, consent, reopened), shown));
}

for (const [href, cut] of [
  ['https://x.me/#/m/b/daily?d=2026-12-07&s=90&n=An', 'https://x.me/#/m/b/daily'],
  ['https://x.me/#/m/b/race?map=pho&n=B%C3%ACnh', 'https://x.me/#/m/b/race'],
  ['https://x.me/#/m/b/study/3', 'https://x.me/#/m/b/study/3'],
  ['https://x.me/', 'https://x.me/'],
  ['https://x.me/#/m/b/h/1733550000000', 'https://x.me/#/m/b/h'],
  ['https://x.me/#/m/b/h/1733550000000/review', 'https://x.me/#/m/b/h/review'],
  ['https://x.me/?utm=1#/', 'https://x.me/?utm=1#/'],
]) {
  test(`pageLocation(${href}) is ${cut}`, () => assert.equal(pageLocation(href), cut));
}

test('enabledServices names only what config.json turns on for real', () => {
  assert.deepEqual(enabledServices({ ads: ADS, analytics: GA }), { ads: true, analytics: true });
  assert.deepEqual(enabledServices({ ads: {}, analytics: 'GTM-1' }), { ads: false, analytics: false });
});
