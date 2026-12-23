import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ProfileStore } from '../server/store.js';
import { Room } from '../server/room.js';
import { ITEMS } from '../shared/shop.js';
import { TOKEN_LEVELS, lookOf, tokenLevel, wornLevel } from '../shared/token-levels.js';

const ID = '123456789';
const FOOTBALL = 'token-football';
const player = (opts) => {
  const store = new ProfileStore(null, opts);
  store.get(ID).owned.push(FOOTBALL);
  store.equip(ID, FOOTBALL);
  return store;
};
const play = (store, n, how = {}) => {
  for (let i = 0; i < n; i++) store.recordGame(ID, how);
};

test('levels belong to real tokens, start at the token itself, and every look can be drawn', async () => {
  const { PAWN_STYLES } = await import('../client/draw-tokens.js');
  for (const [id, levels] of Object.entries(TOKEN_LEVELS)) {
    assert.equal(ITEMS[id]?.type, 'token');
    assert.deepEqual([levels[0].look, levels[0].games], [id, 0]);
    levels.forEach((l, i) => {
      assert.ok(PAWN_STYLES[l.look], l.look);
      if (i) assert.ok(l.games > levels[i - 1].games && !ITEMS[l.look], 'later, and not an item of its own');
    });
  }
});

test('games against people with the token on unlock its looks, once each', () => {
  const ups = [];
  const store = player({ onTokenLevel: (id, up) => ups.push(up) });
  play(store, 14);
  assert.equal(lookOf(store.get(ID), FOOTBALL), FOOTBALL);
  play(store, 1);
  assert.equal(lookOf(store.get(ID), FOOTBALL), 'token-football-2');
  play(store, 30);
  assert.equal(lookOf(store.get(ID), FOOTBALL), 'token-football-3');
  assert.deepEqual(ups, [{ item: FOOTBALL, level: 2 }, { item: FOOTBALL, level: 3 }]);
});

test('bot games, surrendered games and other tokens do not count', () => {
  const store = player();
  play(store, 50, { vsBotsOnly: true });
  play(store, 50, { quit: true });
  store.equip(ID, 'token-classic');
  play(store, 50);
  assert.equal(tokenLevel(store.get(ID), FOOTBALL), 1);
  assert.deepEqual(store.get(ID).uses, {});
});

test('an earlier look can be picked, a locked one cannot, and a new level goes on by itself', () => {
  const store = player();
  assert.throws(() => store.setLook(ID, FOOTBALL, 2), /own/);
  play(store, 15);
  store.setLook(ID, FOOTBALL, 1);
  assert.equal(lookOf(store.get(ID), FOOTBALL), FOOTBALL);
  store.setLook(ID, FOOTBALL, 2);
  assert.equal(wornLevel(store.get(ID), FOOTBALL), 2);
  store.setLook(ID, FOOTBALL, 1);
  play(store, 25);
  assert.equal(wornLevel(store.get(ID), FOOTBALL), 3);
  for (const bad of [0, 4, 1.5, NaN]) assert.throws(() => store.setLook(ID, FOOTBALL, bad));
  assert.throws(() => store.setLook(ID, 'token-cat', 1));
  assert.throws(() => store.setLook('987654321', FOOTBALL, 1), /own/);
});

test('games and the picked look survive a restart', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ludo-levels-')), 'p.json');
  const a = new ProfileStore(file);
  a.get(ID).owned.push(FOOTBALL);
  a.equip(ID, FOOTBALL);
  play(a, 41);
  a.setLook(ID, FOOTBALL, 2);
  a.flush();
  const b = new ProfileStore(file);
  assert.equal(b.get(ID).uses[FOOTBALL], 41);
  assert.equal(lookOf(b.get(ID), FOOTBALL), 'token-football-2');
  assert.equal(b.get(ID).equipped.token, FOOTBALL, 'the item they own is what is saved');
});

test('the whole room sees the look', () => {
  const store = player();
  play(store, 15);
  const equipped = Room.prototype.equipped.call({ profiles: store }, ID);
  assert.equal(equipped.token, 'token-football-2');
  assert.equal(store.get(ID).equipped.token, FOOTBALL);
});
