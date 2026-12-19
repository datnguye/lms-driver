import { questionOf, stepPool } from '../../../core/business/exam.js';
import { GATES, SEED_LIMIT } from '../../game/business/game.js';
import { DAILY_QUESTIONS } from '../../daily/business/game-daily.js';
import { findMap } from '../../game/business/game-maps.js';
import { signOf } from '../../../core/business/signs.js';
import { roadOf } from '../../game/business/road-test.js';

/** Học chung, chơi chung as pure functions ([0026]): the query of each link the learner sends, reading one back (every parameter checked, null when any is wrong), the nickname, and who is ahead. */

export const NICK_MAX = 20;
/** lazy: two base-36 characters write ids up to 1295; a bigger bank makes links unreadable (safely) until this grows. */
const ID_WIDTH = 2;
const ID_DIGITS = new RegExp(`^(?:[0-9a-z]{${ID_WIDTH}})+$`);
const WHOLE = /^\d{1,9}$/;
const SEED = /^[0-9a-z]{1,7}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const SCORE_MAX = 999999;
/** A `YYYY-MM-DD` that is a day of the calendar. */
function realDate(text) {
  if (!DATE.test(text ?? '')) return false;
  const [y, m, d] = text.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d));
  return day.getUTCMonth() === m - 1 && day.getUTCDate() === d;
}
const CONTROL = /\p{Cc}|\p{Cf}/gu;

/** The nickname as shown: control and format characters dropped, spaces collapsed and trimmed, at most `NICK_MAX` characters; '' when none. */
export function cleanNick(value) {
  if (typeof value !== 'string') return '';
  return [...value.replace(CONTROL, '').replace(/\s+/g, ' ').trim()].slice(0, NICK_MAX).join('').trim();
}

/** Question ids as one text, `ID_WIDTH` base-36 characters each, in order. */
export const packIds = (ids) => ids.map((id) => id.toString(36).padStart(ID_WIDTH, '0')).join('');

/** The ids of a `packIds` text, null when it is not one. */
export function unpackIds(text) {
  if (typeof text !== 'string' || !ID_DIGITS.test(text)) return null;
  return text.match(new RegExp(`.{${ID_WIDTH}}`, 'g')).map((part) => parseInt(part, 36));
}

/** A whole number from `min` to `max` written in decimal, else null. */
function whole(text, min, max) {
  if (typeof text !== 'string' || !WHOLE.test(text)) return null;
  const n = Number(text);
  return n >= min && n <= max ? n : null;
}

/** The ids of `text` when each is a different item `find` knows in `module` (`questionOf`, `signOf`), else null. */
function idsIn(module, text, find) {
  const ids = unpackIds(text);
  return ids && new Set(ids).size === ids.length && ids.every((id) => find(module, id)) ? ids : null;
}

const query = (fields, nick) => new URLSearchParams({ ...fields, ...(cleanNick(nick) && { n: cleanNick(nick) }) }).toString();
const read = (text) => new URLSearchParams(typeof text === 'string' ? text : '');

/** A link query from a Thách bạn button with the name the learner typed in the dialog (any name it had is replaced). */
export const withNick = (text, nick) => query(Object.fromEntries([...read(text)].filter(([key]) => key !== 'n')), nick);

/** Thi cùng đề: the query carrying an attempt (`rule`, `ids` in exam order), its right answers and seconds, and the nickname. */
export const duelQuery = ({ rule, ids, score, seconds }, nick) => query({ rule, q: packIds(ids), s: score, t: seconds }, nick);

/** The exam ids match `rule`'s draw: each step has exactly its count among its pool, and nothing else. */
function fitsDraw(rule, module, ids) {
  const questions = ids.map((id) => questionOf(module, id));
  const total = rule.draw.reduce((sum, step) => sum + step.count, 0);
  return ids.length === total && rule.draw.every((step) => stepPool(rule, step, questions).length === step.count);
}

/** The challenge a Thi cùng đề query describes for `module` — `{ rule, ids, criticalIds, rival: { score, seconds, nick } }` — or null when any part is wrong. */
export function readDuel(module, text) {
  const params = read(text);
  const rule = module.rules.find((r) => r.id === params.get('rule'));
  const ids = rule?.draw ? idsIn(module, params.get('q'), questionOf) : null;
  if (!ids || !fitsDraw(rule, module, ids)) return null;
  const score = whole(params.get('s'), 0, ids.length);
  const seconds = whole(params.get('t'), 0, rule.minutes * 60);
  if (score === null || seconds === null) return null;
  const criticalIds = rule.criticalFails ? ids.filter((id) => questionOf(module, id).critical) : [];
  return { rule: rule.id, ids, criticalIds, rival: { score, seconds, nick: cleanNick(params.get('n')) } };
}

/** The rival kept with an attempt of `rule` with `total` questions, cleaned like a link; null when missing or out of range. */
export function readRival(rival, rule, total) {
  if (!rival || typeof rival !== 'object') return null;
  const fits = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  if (!fits(rival.score, total) || !fits(rival.seconds, rule.minutes * 60)) return null;
  return { score: rival.score, seconds: rival.seconds, nick: cleanNick(rival.nick) };
}

/** Đua cùng lượt: the query carrying a run (map, rule, its signs in order as `b`, its seed), its points and Điểm thi, and the nickname. */
export const raceQuery = ({ map, rule, ids, seed, score, exam }, nick) => query({ map, rule, b: packIds(ids), seed: seed.toString(36), s: score, e: exam }, nick);

/** The race a Đua cùng lượt query describes for `module` — `{ map, rule, ids, seed, rival: { score, exam, nick } }` — or null when any part is wrong. */
export function readRace(module, text) {
  const params = read(text);
  const map = findMap(module, params.get('map'));
  const rule = module.rules.find((r) => r.id === params.get('rule'));
  const ids = map && rule ? idsIn(module, params.get('b'), signOf) : null;
  if (!ids || ids.length > GATES) return null;
  const seedText = params.get('seed');
  const seed = SEED.test(seedText ?? '') ? parseInt(seedText, 36) : SEED_LIMIT;
  const score = whole(params.get('s'), 0, SCORE_MAX);
  const exam = whole(params.get('e'), 0, roadOf(rule).start);
  if (seed >= SEED_LIMIT || score === null || exam === null) return null;
  return { map: map.id, rule: rule.id, ids, seed, rival: { score, exam, nick: cleanNick(params.get('n')) } };
}

/** Thử thách hằng ngày: the query carrying a scored day (`date`, points, right answers) and the nickname. */
export const dailyQuery = ({ date, score, right }, nick) => query({ d: date, s: score, w: right }, nick);

/** The friend's day a daily query describes — `{ date, score, right, nick }` — or null when any part is wrong; no query at all is `undefined`. */
export function readDailyRival(text) {
  if (!text) return undefined;
  const params = read(text);
  const date = params.get('d');
  const score = whole(params.get('s'), 0, SCORE_MAX);
  const right = whole(params.get('w'), 0, DAILY_QUESTIONS);
  if (!realDate(date) || score === null || right === null) return null;
  return { date, score, right, nick: cleanNick(params.get('n')) };
}

/**
 * So điểm: who is ahead, comparing `mine` and `theirs` key by key (higher is better, the first key that differs decides);
 * `{ lead: 'me' | 'them' | 'tie', key (the index that decided, -1 on a tie), gap (how far ahead on that key) }`.
 */
export function versus(mine, theirs) {
  const key = mine.findIndex((value, i) => value !== theirs[i]);
  if (key < 0) return { lead: 'tie', key, gap: 0 };
  const gap = mine[key] - theirs[key];
  return { lead: gap > 0 ? 'me' : 'them', key, gap: Math.abs(gap) };
}
