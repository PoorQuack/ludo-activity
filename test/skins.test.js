// Every dice and board sold in the shop has a look defined (a missing one would draw as Classic).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SHOP_ITEMS } from '../shared/shop.js';
import { DICE_STYLES, BOARD_THEMES } from '../client/skins.js';

test('every shop dice and board has a style', () => {
  for (const item of SHOP_ITEMS) {
    if (item.type === 'dice') assert.ok(DICE_STYLES[item.id], `${item.id} has no dice style`);
    if (item.type === 'board') {
      const theme = BOARD_THEMES[item.id];
      assert.ok(theme, `${item.id} has no board theme`);
      for (const c of ['red', 'green', 'yellow', 'blue', 'purple', 'orange']) assert.match(theme.players[c], /^#[0-9a-f]{6}$/i, `${item.id} ${c}`);
    }
  }
});

test('every board has a safe-square shield and its textures exist', async () => {
  const { existsSync } = await import('node:fs');
  const shields = ['bubble', 'fire', 'frost', 'force', 'candy', 'orbit', 'constellation', 'picture'];
  for (const [id, theme] of Object.entries(BOARD_THEMES)) {
    const s = theme.art?.shield;
    assert.ok(shields.includes(typeof s === 'string' ? s : s?.kind), `${id} has no shield`);
    const specs = [...Object.values(theme.art.tex || {}), theme.art.under, s?.src ? s : null].filter(Boolean);
    for (const spec of specs) assert.ok(existsSync(new URL(`../client/public${spec.src}`, import.meta.url)), `${id}: ${spec.src} missing`);
    for (const tile of [theme.art.tilePath, theme.art.tileSafe].filter(Boolean)) {
      assert.ok(existsSync(new URL(`../client/public${tile}`, import.meta.url)), `${id}: ${tile} missing`);
    }
  }
});

test('every painted board has all its pictures', () => {
  for (const [id, { art = {}, players }] of Object.entries(BOARD_THEMES)) {
    if (!art.kit) continue;
    const names = ['floor', 'tile', 'safe', 'hub', 'shield', ...Object.keys(players).flatMap((c) => [`yard_${c}`, `tile_${c}`])];
    for (const name of names) assert.ok(fs.existsSync(new URL(`../client/public/bundles/boards/${art.kit}/${name}.webp`, import.meta.url)), `${id}: ${name} missing`);
  }
});

test('the Nervous cat comes free with the Hamster pack, and the pack has no cat in it', async () => {
  const { ownsItem, ITEMS } = await import('../shared/shop.js');
  assert.equal(ownsItem({ owned: ['emote-pack-hamster'] }, 'emote-nervouscat'), true);
  assert.equal(ownsItem({ owned: [] }, 'emote-nervouscat'), false);
  assert.equal(ownsItem({ owned: ['emote-nervouscat'] }, 'emote-nervouscat'), true);
  assert.ok(ITEMS['emote-pack-hamster'].emotes.every((e) => e.img.startsWith('/emotes/hamster/') && !/cat/.test(e.img)));
});

test('every sticker pack is our own art: its files exist and live in our own folders', () => {
  const ours = ['hamster', 'fox', 'kitty', 'tabby', 'calico', 'pixel', 'brainrot', 'dicerot', 'mascot'];
  const slugs = new Set();
  for (const pack of SHOP_ITEMS.filter((i) => i.type === 'emote-pack')) {
    for (const e of pack.emotes) {
      assert.ok(ours.includes(e.img.split('/')[2]), `${pack.id}: ${e.img} is not in one of our folders`);
      assert.ok(fs.existsSync(new URL(`../client/public${e.img}`, import.meta.url)), `${e.img} is missing`);
      assert.ok(!slugs.has(e.slug), `two stickers share the code :${e.slug}:`);
      slugs.add(e.slug);
    }
  }
});

test('animated tokens have a strip of whole frames for every colour, shaped like the still one', async () => {
  const { readFileSync } = await import('node:fs');
  const { PAWN_STYLES, tokenFrame } = await import('../client/draw-tokens.js');
  // width and height from a lossy WebP with transparency (its VP8X header)
  const size = (file) => {
    const b = readFileSync(new URL(`../client/public/bundles/${file}.webp`, import.meta.url));
    assert.equal(b.toString('latin1', 12, 16), 'VP8X', file);
    return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  };
  const animated = Object.values(PAWN_STYLES).filter((s) => s.frames);
  assert.ok(animated.length > 0);
  for (const { bundle, frames, cols = frames, order = [] } of animated) {
    assert.ok(order.every((n) => Number.isInteger(n) && n >= 0 && n < frames), `${bundle}: only frames it has`);
    for (const col of ['red', 'green', 'yellow', 'blue', 'orange', 'purple']) {
      const [w, h] = size(`${bundle}/token_${col}`);
      assert.deepEqual(size(`${bundle}/token_${col}_anim`), [w * cols, h * Math.ceil(frames / cols)], `${bundle} ${col}`);
    }
    for (const t of [0, 109, 110, 5000.5, -300]) {
      const n = tokenFrame(frames, 12.5, 40, t);
      assert.ok(Number.isInteger(n) && n >= 0 && n < frames);
    }
  }
});

test('every picture token has its picture in all six colours', async () => {
  const { PAWN_STYLES } = await import('../client/draw-tokens.js');
  for (const [id, style] of Object.entries(PAWN_STYLES)) {
    if (!style.bundle) continue;
    for (const c of ['red', 'green', 'yellow', 'blue', 'orange', 'purple']) {
      assert.ok(fs.existsSync(new URL(`../client/public/bundles/${style.bundle}/token_${c}.webp`, import.meta.url)), `${id}: ${c} is missing`);
    }
  }
});
