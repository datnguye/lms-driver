import assert from 'node:assert/strict';
import { test } from 'node:test';
import { swipeStep } from '../../../../../src/web/features/exam/business/swipe.js';

const CASES = [
  ['leftwards is the next question', [300, 400], [250, 400], 1],
  ['rightwards is the previous question', [100, 400], [150, 400], -1],
  ['a slightly slanted swipe still counts', [300, 400], [200, 449], 1],
  ['too short', [300, 400], [251, 400], 0],
  ['a scroll that drifts sideways', [300, 400], [200, 450], 0],
  ['a scroll upwards', [300, 400], [240, 100], 0],
  ['a tap', [300, 400], [300, 400], 0],
  ['the back gesture from the left edge', [23, 400], [200, 400], 0],
  ['the gesture from the right edge', [367, 400], [200, 400], 0],
  ['just inside either edge', [24, 400], [200, 400], -1],
  ['just inside the right edge', [366, 400], [200, 400], 1],
];

for (const [name, [x, y], [toX, toY], step] of CASES) {
  test(`swipeStep: ${name}`, () => assert.equal(swipeStep({ x, y }, { x: toX, y: toY }, 390), step));
}
