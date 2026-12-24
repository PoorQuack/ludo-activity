import test from 'node:test';
import assert from 'node:assert/strict';
import { shieldFit } from '../client/draw-board.js';

test('a shield always holds the circle its token needs, and never grows over the next squares', () => {
  for (const need of [{ R: 1.3, cy: -0.9 }, { R: 1.8, cy: -1.3 }, { R: 2.5, cy: -1.6 }]) {
    const { R, cy, scale } = shieldFit(need);
    assert.ok(Math.abs(cy - need.cy) + need.R <= R + 1e-9, `holds a circle of ${need.R}`);
    assert.ok(R * scale <= 2.1 + 1e-9 && scale <= 1 && scale > 0.75);
  }
});
