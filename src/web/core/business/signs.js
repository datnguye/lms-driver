import { isText } from './classes.js';

const TEXTS = ['group', 'code', 'name', 'look', 'image', 'why', 'source'];

const isStatement = (s) => isText(s?.text) && typeof s.right === 'boolean';

/** A sign the game can ask about: every text it shows, and at least one true and one false statement, so a gate is never guessed from the sign alone. */
const isSign = (sign) => Number.isInteger(sign?.id) && sign.id > 0 && TEXTS.every((key) => isText(sign[key])) && Array.isArray(sign.statements)
  && sign.statements.every(isStatement) && [true, false].every((right) => sign.statements.some((s) => s.right === right));

/** Why `signs.json` cannot be used, as sentences for the page; an empty list means well-formed. */
export function signProblems(data) {
  if (data?.error) return [data.error];
  if (!Array.isArray(data)) return ['cần một danh sách biển báo'];
  const bad = data.filter((sign) => !isSign(sign)).map((sign) => `biển ${sign?.id}: cần ${TEXTS.join(', ')} và statements có câu đúng, câu sai`);
  return new Set(data.map((sign) => sign?.id)).size === data.length ? bad : [...bad, 'id của biển báo phải khác nhau'];
}

/** The sign `id` of the module's Bộ câu biển báo, undefined when it has none. */
export const signOf = (module, id) => module.signs.find((sign) => sign.id === id);
