import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { CARD } from '../../../src/web/core/presentation/views.js';

const ROOT = path.join(import.meta.dirname, '../../..');
const SHEETS = ['src/web/assets/style.css', 'docs/mockup/css/core.css'];
const THEMES = ['dark', 'light'];
const PAIRS = [['--rail', '--grass'], ['--rail', '--rail-bed']];

const SURFACES = ['--bg', '--panel', '--panel-2', '--sel'];
const READ = [['--on-accent', '--accent-fill'], ...['--text', '--muted', '--accent'].flatMap((fore) => SURFACES.map((back) => [fore, back])), ...['--ok', '--bad'].flatMap((fore) => ['--bg', '--panel', '--panel-2'].map((back) => [fore, back]))];
const TOKEN = /--[\w-]+: #[0-9a-f]{6};/g;

const colour = (block, name) => block.match(new RegExp(`${name}: (#[0-9a-f]{6});`))[1];
const channel = (hex) => {
  const c = parseInt(hex, 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => [1, 3, 5].map((i) => channel(hex.slice(i, i + 2))).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const blockOf = (css, theme, token) => [...css.matchAll(new RegExp(`\\[data-theme="${theme}"\\] \\{([^}]*)\\}`, 'g'))].map((m) => m[1]).find((b) => b.includes(token));

for (const sheet of SHEETS) {
  const css = fs.readFileSync(path.join(ROOT, sheet), 'utf8');
  for (const theme of THEMES) {
    test(`${sheet} ${theme}: text reads at 4.5:1 or more on every surface`, () => {
      const block = blockOf(css, theme, '--bg:');
      for (const [fore, back] of READ) assert.ok(contrast(colour(block, fore), colour(block, back)) >= 4.5, `${fore} on ${back}`);
    });
    for (const [fore, back] of PAIRS) {
      test(`${sheet} ${theme}: ${fore} against ${back} is at least 3:1`, () => {
        const block = blockOf(css, theme, '--rail:');
        assert.ok(contrast(colour(block, fore), colour(block, back)) >= 3);
      });
    }
  }
}

const page = fs.readFileSync(path.join(ROOT, SHEETS[0]), 'utf8');

test('a page that follows the device gets exactly the light theme when the device is light', () => {
  assert.deepEqual(blockOf(page, 'auto', '--bg:').match(TOKEN), blockOf(page, 'light', '--bg:').match(TOKEN));
});

test('share pictures use the dark theme colours', () => {
  const dark = blockOf(page, 'dark', '--bg:');
  for (const [part, token] of [['bg', '--bg'], ['panel', '--panel'], ['inset', '--panel-2'], ['line', '--line-strong'], ['text', '--text'], ['muted', '--muted'], ['accent', '--accent'], ['band', '--accent-fill'], ['ok', '--ok'], ['bad', '--bad']]) assert.equal(CARD[part], colour(dark, token), part);
});
