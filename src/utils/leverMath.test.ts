import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LEVER_MAX_TRAVEL_PX,
  computeLeverProgress,
  getLeverLitNotchCount,
} from './leverMath';

test('computeLeverProgress maps drag distance linearly then adds soft rubber-band resistance', () => {
  assert.equal(computeLeverProgress(-20), 0);
  assert.equal(computeLeverProgress(0), 0);
  assert.equal(computeLeverProgress(LEVER_MAX_TRAVEL_PX / 2), 0.5);
  assert.equal(computeLeverProgress(LEVER_MAX_TRAVEL_PX), 1);
  const over = computeLeverProgress(LEVER_MAX_TRAVEL_PX * 1.5);
  assert.ok(over > 1 && over <= 1.08);
});

test('getLeverLitNotchCount lights notches progressively across lever travel', () => {
  assert.equal(getLeverLitNotchCount(0), 0);
  assert.equal(getLeverLitNotchCount(0.05), 0);
  assert.equal(getLeverLitNotchCount(0.2), 1);
  assert.equal(getLeverLitNotchCount(0.6), 3);
  assert.equal(getLeverLitNotchCount(1), 5);
  assert.equal(getLeverLitNotchCount(1.08), 5);
});
