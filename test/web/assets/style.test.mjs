import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.join(import.meta.dirname, '../../..');
const SHEETS = ['src/web/assets/style.css', 'docs/mockup/css/core.css'];
const THEMES = ['dark', 'light'];
const PAIRS = [['--rail', '--grass'], ['--rail', '--rail-bed']];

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

for (const sheet of SHEETS) {
  const css = fs.readFileSync(path.join(ROOT, sheet), 'utf8');
  for (const theme of THEMES) {
    for (const [fore, back] of PAIRS) {
      test(`${sheet} ${theme}: ${fore} against ${back} is at least 3:1`, () => {
        const block = [...css.matchAll(new RegExp(`\\[data-theme="${theme}"\\] \\{([^}]*)\\}`, 'g'))].map((m) => m[1]).find((b) => b.includes('--rail:'));
        assert.ok(contrast(colour(block, fore), colour(block, back)) >= 3);
      });
    }
  }
}
