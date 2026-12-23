import { test } from 'node:test';
import assert from 'node:assert/strict';

// A canvas that accepts everything
const grad = { addColorStop() {} };
const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => grad), set: (o, k, v) => ((o[k] = v), true) });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const { PAWN_STYLES, TOKEN_MARKS, drawToken } = await import('../client/draw-tokens.js');

test('every token can be drawn before its picture has loaded', () => {
  for (const skin of Object.keys(PAWN_STYLES))
    for (const t of [null, 1000]) assert.doesNotThrow(() => drawToken(ctx, 50, 50, 20, '#e23b3b', skin, { sign: 'blue', t }), skin);
});

test('every token shape has a spot for the colour-blind mark', () => {
  for (const [skin, style] of Object.entries(PAWN_STYLES)) assert.ok(TOKEN_MARKS[style.shape || 'pawn'], skin);
});
