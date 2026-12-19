import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEclipseRadius,
  resolveEclipseOrigin,
  resolveThemeTransitionMode,
} from './theme';

test('resolveEclipseOrigin centers on target button rect and clamps to viewport', () => {
  const origin = resolveEclipseOrigin(
    { left: 1300, top: 20, width: 80, height: 32 },
    1440,
    900
  );
  assert.deepEqual(origin, { x: 1340, y: 36 });

  const clamped = resolveEclipseOrigin(
    { left: 1500, top: -40, width: 40, height: 20 },
    1440,
    900
  );
  assert.deepEqual(clamped, { x: 1440, y: 0 });
});

test('resolveEclipseOrigin falls back to viewport center when rect is missing or collapsed', () => {
  assert.deepEqual(resolveEclipseOrigin(null, 1440, 900), { x: 720, y: 450 });
  assert.deepEqual(
    resolveEclipseOrigin({ left: 0, top: 0, width: 0, height: 0 }, 1000, 800),
    { x: 500, y: 400 }
  );
});

test('computeEclipseRadius always covers the farthest viewport corner', () => {
  // From top-right header toggle (1340, 36) in 1440x900, farthest corner is bottom-left (0, 900)
  const expected = Math.ceil(Math.hypot(1340, 900 - 36));
  assert.equal(computeEclipseRadius(1340, 36, 1440, 900), expected);

  // From exact center (500, 400) in 1000x800
  assert.equal(computeEclipseRadius(500, 400, 1000, 800), Math.ceil(Math.hypot(500, 400)));
});

test('resolveThemeTransitionMode respects reduced motion and feature support', () => {
  assert.equal(resolveThemeTransitionMode(true, true), 'instant');
  assert.equal(resolveThemeTransitionMode(true, false), 'instant');
  assert.equal(resolveThemeTransitionMode(false, true), 'view-transition');
  assert.equal(resolveThemeTransitionMode(false, false), 'fallback');
});
