import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DevBook } from '../server/dev.js';
import { ProfileStore } from '../server/store.js';
import { SETS, setsNow } from '../shared/shop.js';

test('mutes run out on their own, last for good with -1, and stop chat', () => {
  let now = 1_800_000_000_000;
  const dev = new DevBook(null, { now: () => now });
  dev.mute('1', 60);
  assert.throws(() => dev.checkChat('1'), /muted/);
  dev.checkChat('2');
  now += 61 * 60_000;
  dev.checkChat('1');
  dev.mute('1', -1);
  now += 1e10;
  assert.equal(dev.mutedUntil('1'), 0);
  dev.mute('1', 0);
  assert.equal(dev.mutedUntil('1'), null);
});

test('bans, reset names and the owner switches are saved and come back', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ludo-dev-')), 'dev.json');
  const dev = new DevBook(file);
  dev.ban('5', true);
  dev.rename('6', true, 'RudeName');
  dev.setFree('9', true);
  dev.setHidden('9', true);
  dev.mute('7', -1);
  dev.flush();
  const again = new DevBook(file);
  assert.ok(again.isBanned('5'));
  assert.equal(again.nameFor('123456', 'RudeName'), 'RudeName');
  assert.equal(again.nameFor('6', 'RudeName'), 'Player 6');
  assert.ok(again.isFree('9') && again.isHidden('9'));
  assert.deepEqual(again.list(), { muted: [{ id: '7', until: 0 }], banned: ['5'], renamed: [{ id: '6', was: 'RudeName' }] });
  again.ban('5', false);
  assert.ok(!again.isBanned('5'));
});

test("the owner's free shop: their buys cost nothing, any set too; everyone else pays", () => {
  const free = new Set(['9']);
  const store = new ProfileStore(null, { freeFor: (id) => free.has(id) });
  const owner = store.get('9');
  const player = store.get('1');
  const day = store.dayKey();
  const off = SETS.find((set) => !setsNow(day).includes(set));
  const start = { coins: owner.coins, gems: owner.gems };
  store.buySet('9', off.id);
  assert.deepEqual({ coins: owner.coins, gems: owner.gems }, start);
  assert.ok(off.items.every((id) => owner.owned.includes(id)));
  assert.equal(store.view('9').free, true);
  assert.equal(store.view('1').free, undefined);
  assert.throws(() => store.buySet('1', off.id), /isn't on offer/);
  const before = { coins: owner.coins, gems: owner.gems };
  store.buy('9', 'token-neon');
  assert.deepEqual({ coins: owner.coins, gems: owner.gems }, before);
  player.coins = 0;
  assert.throws(() => store.buy('1', 'token-neon'), /Not enough/);
});

test('retired items: taken off their owners, refunded once, and a worn one comes off', () => {
  const store = new ProfileStore(null);
  const p = store.get('1');
  p.owned.push('frame-old', 'frame-oldgem');
  p.equipped.frame = 'frame-old';
  const coins = p.coins;
  const retired = { 'frame-old': { name: 'Old', type: 'frame', price: 250, currency: 'coins' }, 'frame-oldgem': { name: 'Gem one', type: 'frame', price: 560, currency: 'gems' } };
  assert.deepEqual(store.retireItems(retired), [{ id: '1', items: ['Old', 'Gem one'], coins: 250, gems: 560 }]);
  assert.equal(p.coins, coins + 250);
  assert.equal(p.gems, 560);
  assert.equal(p.equipped.frame, 'frame-none');
  assert.ok(!p.owned.includes('frame-old'));
  assert.deepEqual(store.retireItems(retired), [], 'only once');
});

test('shop funnel: counts players (not taps) per day, keeps why buys failed, ignores guests', async () => {
  const { Funnel } = await import('../server/funnel.js');
  let now = Date.parse('2026-11-30T12:00:00Z');
  const f = new Funnel(null, { now: () => now });
  f.hit('1', 'shopOpen');
  f.hit('1', 'shopOpen');
  f.hit('2', 'shopOpen');
  f.hit('guest-abc12345', 'shopOpen');
  f.hit('2', 'buyFail', 'Not enough coins');
  f.hit('2', 'nope');
  now += 86_400_000;
  f.hit('3', 'buy');
  const [today, yesterday] = f.report(7);
  assert.equal(today.counts.buy, 1);
  assert.equal(yesterday.counts.shopOpen, 2);
  assert.deepEqual(yesterday.fails, { 'Not enough coins': 1 });
});

test('forYourCoins: what your coins buy (different looks first), or the cheapest to save for', async () => {
  const { forYourCoins } = await import('../shared/shop.js');
  const rich = forYourCoins({ coins: 1000, owned: [] });
  assert.ok(rich.affordable && rich.items.length === 4);
  assert.equal(new Set(rich.items.map((i) => i.name)).size, 4, 'four different looks');
  assert.ok(rich.items.every((i) => i.price <= 1000 && !i.priceCurrency));
  const poor = forYourCoins({ coins: 10, owned: [] });
  assert.equal(poor.affordable, false);
  assert.ok(poor.items.length > 0);
});

test('admins are saved with the rest and can be removed', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ludo-dev-')), 'dev.json');
  const d = new DevBook(file);
  d.setAdmin('939246794708254730', true);
  d.flush();
  const again = new DevBook(file);
  assert.ok(again.isAdmin('939246794708254730'));
  again.setAdmin('939246794708254730', false);
  assert.ok(!again.isAdmin('939246794708254730'));
});
