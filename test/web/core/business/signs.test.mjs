import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { signOf, signProblems } from '../../../../src/web/core/business/signs.js';
import { DATA, dataIds, readData, signFixture } from '../../../helpers.mjs';

test('signOf: the sign by id, undefined when there is none', () => {
  const module = { signs: [signFixture(1), signFixture(2)] };
  assert.equal(signOf(module, 2), module.signs[1]);
  assert.equal(signOf(module, 3), undefined);
});

for (const [name, data, problem] of [
  ['well-formed signs', [signFixture(1), signFixture(2, { rights: 2, wrongs: 2 })], null],
  ['no signs at all', [], null],
  ['an unread file', { error: 'HTTP 404' }, 'HTTP 404'],
  ['nothing', undefined, 'cần một danh sách biển báo'],
  ['not a list', { signs: [] }, 'cần một danh sách biển báo'],
  ['an empty slot', [null], 'biển undefined: cần'],
  ['an id that is not a whole number', [signFixture('1')], 'biển 1: cần'],
  ['an id of 0', [signFixture(0)], 'biển 0: cần'],
  ['no source', [signFixture(3, { source: '' })], 'biển 3: cần'],
  ['no statements', [signFixture(4, { statements: null })], 'biển 4: cần'],
  ['a statement without text', [signFixture(5, { statements: [{ text: '', right: true }, { text: 'a', right: false }] })], 'biển 5: cần'],
  ['a statement without a verdict', [signFixture(6, { statements: [{ text: 'a' }, { text: 'b', right: true }] })], 'biển 6: cần'],
  ['only true statements', [signFixture(7, { wrongs: 0, rights: 2 })], 'biển 7: cần'],
  ['two signs with one id', [signFixture(8), signFixture(8)], 'id của biển báo phải khác nhau'],
]) {
  test(`signProblems: ${name}`, () => {
    const found = signProblems(data);
    if (problem) assert.ok(found.length === 1 && found[0].startsWith(problem), found.join());
    else assert.deepEqual(found, []);
  });
}

test('lms-data/signs.json: well-formed, every picture there, cut from a question of the bank, no statement copied from it', { skip: !dataIds.length }, () => {
  const signs = readData('signs.json');
  assert.deepEqual(signProblems(signs), []);
  const bank = new Map(readData('b', 'questions.json').map((q) => [q.id, q]));
  const plain = (text) => text.toLowerCase().replace(/[.?!]$/, '');
  const official = new Set([...bank.values()].flatMap((q) => [q.text, ...q.options]).map(plain));
  for (const sign of signs) {
    assert.ok(fs.existsSync(path.join(DATA, 'signs', sign.image)), sign.image);
    assert.ok(bank.get(sign.from)?.image, `${sign.id}: from`);
    for (const { text } of sign.statements) assert.ok(!official.has(plain(text)), text);
  }
});
