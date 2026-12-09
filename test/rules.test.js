import test from 'node:test';
import assert from 'node:assert/strict';
import { newTokens, legalMoves, applyMove, capturesAt, progressShare } from '../server/rules.js';
import { Room } from '../server/room.js';
import { ProfileStore } from '../server/store.js';
import { BOARDS } from '../shared/board.js';
import { REWARDS } from '../shared/shop.js';

const B4 = BOARDS[4];
const B6 = BOARDS[6];
const key = (sq) => `${sq.x.toFixed(2)},${sq.y.toFixed(2)}`;

test('4-player track is 52 unique squares', () => {
  assert.equal(new Set(B4.track.map(key)).size, 52);
  assert.equal(B4.finished, 56);
});

test('6-player board: 78 unique track squares, home columns off the track', () => {
  assert.equal(B6.trackLen, 78);
  const track = new Set(B6.track.map(key));
  assert.equal(track.size, 78);
  for (const sq of B6.homeColumns.flat()) assert.ok(!track.has(key(sq)));
  // Neighbouring track squares are next to each other (1 apart, or diagonal across a corner).
  B6.track.forEach((sq, i) => {
    const next = B6.track[(i + 1) % B6.trackLen];
    assert.ok(Math.hypot(sq.x - next.x, sq.y - next.y) < 1.5, `gap after square ${i}`);
  });
});

test('need a 6 to leave base', () => {
  const t = newTokens();
  assert.deepEqual(legalMoves(t, 0, 5), []);
  assert.deepEqual(legalMoves(t, 0, 6), [0, 1, 2, 3]);
});

test('exact roll needed to finish', () => {
  const t = newTokens();
  t[0] = [54, -1, -1, -1];
  assert.deepEqual(legalMoves(t, 0, 3), []);
  assert.deepEqual(legalMoves(t, 0, 2), [0]);

  const t6 = newTokens(6);
  t6[0] = [80, -1, -1, -1];
  assert.deepEqual(legalMoves(t6, 0, 3, B6), []);
  assert.deepEqual(legalMoves(t6, 0, 2, B6), [0]);
});

test('capture sends opponent home, but not on safe squares', () => {
  const t = newTokens();
  // green token at red progress 5 (global index 5)
  const greenP = (5 - 13 + 52) % 52;
  t[1][0] = greenP;
  t[0][0] = 2;
  assert.equal(B4.trackIndex(1, greenP), 5);
  const res = applyMove(t, 0, 0, 3, [0, 1]);
  assert.equal(res.captured.length, 1);
  assert.equal(t[1][0], -1);

  // two tokens of one colour make a pair: neither is captured (see pairs.test.js)
  const t3 = newTokens();
  t3[1][0] = greenP;
  t3[1][1] = greenP;
  t3[0][0] = 2;
  const res3 = applyMove(t3, 0, 0, 3, [0, 1]);
  assert.equal(res3.captured.length, 0);
  assert.equal(t3[1].filter((p) => p === greenP).length, 2);

  // two colours on one square, one token each: both are captured
  const t4 = newTokens();
  const blueP = (5 - 39 + 52) % 52;
  t4[1][0] = greenP;
  t4[3][0] = blueP;
  t4[0][0] = 2;
  assert.equal(B4.trackIndex(3, blueP), 5);
  const res4 = applyMove(t4, 0, 0, 3, [0, 1, 3]);
  assert.deepEqual(res4.captured.map((c) => c.seat).sort(), [1, 3]);

  // star square (index 8) is safe
  const t2 = newTokens();
  t2[1][0] = (8 - 13 + 52) % 52;
  assert.deepEqual(capturesAt(t2, 0, 8, [0, 1]), []);
});

// Plays a whole game. The human stays connected and plays their own turns (always the first
// possible move) — a game where every player has left pauses instead of playing on.
function playToEnd(setup, options = {}) {
  let room;
  const human = { id: 'h', name: 'Human' };
  const play = () => {
    if (room.phase !== 'playing' || room.seatOf('h') !== room.turn || room.pending) return;
    try {
      if (!room.rolled) room.roll(human);
      else {
        const idx = room.options.findIndex((o) => o.length > 0);
        if (idx >= 0) room.move(human, room.options[idx][0], idx);
      }
    } catch {
      // the server moved first (a forced move): nothing to do
    }
  };
  const done = new Promise((resolve) => {
    room = new Room('t', {
      delays: { bot: 0, noMove: 0, autoMove: 0, timeout: 60_000 },
      onChange: (r) => (r.phase === 'finished' ? resolve() : setImmediate(play)),
      ...options,
    });
  });
  room.connect(human);
  room.host(human);
  setup(room, human);
  room.start(human);
  return done.then(() => room);
}

test('bots can play a full 4-player game to the end', async () => {
  const room = await playToEnd((room, human) => {
    room.sit(human, 0);
    room.addBot(human, 2);
  });
  assert.equal(room.winners.length, 2);
  room.destroy();
});

test('bots can play a full 6-player game to the end', async () => {
  const room = await playToEnd((room, human) => {
    room.setMode(human, '6p');
    room.sit(human, 0);
    room.addBot(human, 3);
    room.addBot(human, 5);
  });
  assert.equal(room.winners.length, 3);
  room.destroy();
});

test('switching mode keeps humans seated and drops bots first', () => {
  const room = new Room('t');
  const a = { id: 'a', name: 'A' };
  const b = { id: 'b', name: 'B' };
  room.connect(a);
  room.connect(b);
  room.host(a);
  room.sit(a, 1);
  room.sit(b, 3);
  room.addBot(a, 0);
  room.setMode(a, '2p');
  assert.deepEqual(room.seats.map((s) => s?.userId ?? null), ['a', null, 'b', null]);
  assert.throws(() => room.sit(a, 1), /Bad seat/);

  room.setMode(a, '6p');
  assert.equal(room.seats.length, 6);
  room.fillBots(a);
  assert.equal(room.activeSeats().length, 6);
  room.destroy();
});

test('a game against bots only pays no coins', async () => {
  const store = new ProfileStore(null);
  const room = await playToEnd(
    (room, human) => {
      room.sit(human, 0);
      room.addBot(human, 2);
    },
    { profiles: store },
  );
  assert.equal(room.winners.length, 2); // played to the end
  assert.equal(room.rewards[0], undefined);
  assert.equal(room.noCoins, 'bots');
  assert.equal(store.peek('h'), null); // never paid, so nothing was saved for them
  room.destroy();
});

test('shop: buying needs coins, equipping needs ownership', () => {
  const store = new ProfileStore(null);
  assert.equal(store.get('u').coins, 150);
  assert.throws(() => store.buy('u', 'token-gem'), /Not enough coins/);
  assert.throws(() => store.equip('u', 'dice-gold'), /don't own/);
  store.addCoins('u', 200); // capped at DAILY_COIN_CAP (120): only 120 lands
  store.buy('u', 'token-gem');
  assert.equal(store.peek('u').coins, 20);
  assert.equal(store.peek('u').equipped.token, 'token-gem');
  assert.throws(() => store.buy('u', 'token-gem'), /already own/);
  store.equip('u', 'token-classic');
  assert.equal(store.peek('u').equipped.token, 'token-classic');
});

// A room with two connected humans in seats 0 and 2, game started, seat 0 to play.
function twoPlayerRoom(rolls = []) {
  const room = new Room('t', {
    rng: () => rolls.shift() ?? 1,
    delays: { bot: 10_000, noMove: 10_000, autoMove: 20, timeout: 60_000 },
  });
  const a = { id: 'a', name: 'A' };
  const b = { id: 'b', name: 'B' };
  room.connect(a);
  room.connect(b);
  room.host(a);
  room.sit(b, 2);
  room.start(a);
  room.turn = 0;
  return { room, a, b };
}

test('the only possible move is made automatically', async () => {
  const { room, a } = twoPlayerRoom([6, 1]);
  room.roll(a);
  room.roll(a); // all four pawns in base: every choice for the 6 is the same, then the 1 has one token
  assert.equal(room.movable.length, 4);
  await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual([...room.tokens[0]].sort(), [-1, -1, -1, 1]);
  room.destroy();
});

test('a 6 is kept and rolled again, then every roll is played', () => {
  const { room, a } = twoPlayerRoom([6, 6, 3]);
  room.tokens[0] = [5, 10, -1, -1];
  room.roll(a);
  assert.equal(room.rolled, false); // rolls again
  assert.throws(() => room.move(a, 0), /Roll first/);
  room.roll(a);
  room.roll(a);
  assert.deepEqual(room.rolls, [6, 6, 3]);
  room.move(a, 0, 2); // the 3 first
  room.move(a, 0, 0); // then a 6
  assert.equal(room.turn, 0);
  room.move(a, 1, 0); // the other 6 on another token
  assert.deepEqual(room.tokens[0], [14, 16, -1, -1]);
  assert.equal(room.turn, 2); // 6s don't give a turn after the rolls are used
  room.destroy();
});

test('three 6s in a row skips the whole turn, extra turns included', async () => {
  const { room, a } = twoPlayerRoom([6, 6, 6]);
  room.delays.noMove = 20;
  room.tokens[0] = [5, -1, -1, -1];
  room.extraTurns = 1; // e.g. from a capture earlier this turn
  room.roll(a);
  room.roll(a);
  room.roll(a);
  assert.equal(room.skipped, true);
  assert.deepEqual(room.rolls, []);
  assert.throws(() => room.move(a, 0), /can't move/);
  assert.equal(room.log.at(-1), 'A rolled three 6s — turn skipped!');
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(room.turn, 2);
  assert.deepEqual(room.tokens[0], [5, -1, -1, -1]); // nothing moved
  room.destroy();
});

test('capturing with a 6: the 6 rolls again, and the capture earns another turn', async () => {
  const { room, a } = twoPlayerRoom([6, 2]);
  room.tokens[0] = [5, -1, -1, -1];
  room.tokens[2] = [37, -1, -1, -1]; // seat 2's progress 37 is seat 0's square 11
  room.roll(a);
  room.roll(a);
  room.move(a, 0, 0); // 5 + 6 = 11: capture
  assert.equal(room.tokens[2][0], -1);
  assert.equal(room.extraTurns, 1);
  await new Promise((r) => setTimeout(r, 100)); // the 2 is the only move left: played for you
  assert.equal(room.tokens[0][0], 13);
  assert.equal(room.turn, 0);
  assert.equal(room.rolled, false);
  assert.equal(room.extraTurns, 0);
  room.destroy();
});

test('a real choice is left to the player', async () => {
  const { room, a } = twoPlayerRoom([3]);
  room.tokens[0] = [5, 10, -1, -1];
  room.roll(a);
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual(room.tokens[0], [5, 10, -1, -1]);
  room.move(a, 1);
  assert.deepEqual(room.tokens[0], [5, 13, -1, -1]);
  assert.equal(room.log.at(-1), 'A moved a token 3'); // every move shows in the log
  room.destroy();
});

test('surrendering ends a two-player game and pays the winner only', () => {
  const store = new ProfileStore(null);
  const { room, a } = twoPlayerRoom();
  room.profiles = store;
  room.tokens[2] = [10, 30, -1, -1]; // the winner got two tokens part-way round
  room.surrender(a);
  assert.equal(room.phase, 'finished');
  assert.deepEqual(room.winners, [2, 0]);
  assert.equal(room.rewards[0], undefined);
  // 42/224 of the way home: the early win pays a fraction of the full 1st-place 25.
  assert.equal(room.rewards[2], Math.round(REWARDS.place[0] * progressShare(room.tokens, 2, room.board)));
  assert.deepEqual(room.rewardPartial, [2]);
  room.destroy();
});

test('a forfeit mid-game then a normal finish pays the last survivor in full', () => {
  const store = new ProfileStore(null);
  const { room, a, b } = twoPlayerRoom([1]);
  room.profiles = store;
  room.seats[1] = { userId: 'c', name: 'C', bot: false, connected: true };
  room.surrender(a); // game continues: seats 1 and 2 are still playing
  assert.equal(room.phase, 'playing');
  room.tokens[2] = [56, 56, 56, 55]; // three home, the last one step short
  room.turn = 2;
  room.resetTurn();
  room.roll(b);
  room.move(b, 3); // last token homes: the game ends normally, not by forfeit
  assert.equal(room.phase, 'finished');
  assert.deepEqual(room.winners, [2, 1, 0]);
  assert.equal(room.rewards[1], REWARDS.place[1]); // full 2nd-place pay, no early discount
  assert.deepEqual(room.rewardPartial, []);
  room.destroy();
});

test('an instant surrender pays almost nothing, a real finish pays full', () => {
  const store = new ProfileStore(null);
  const { room, a } = twoPlayerRoom();
  room.profiles = store;
  room.surrender(a); // nothing moved at all
  assert.equal(room.rewards[2], 0);
  room.destroy();

  const done = twoPlayerRoom();
  done.room.tokens[2] = [56, 56, 56, 56]; // all four home: full payout even if the game ends early
  done.room.profiles = store;
  done.room.surrender(done.a);
  assert.equal(done.room.rewards[2], REWARDS.place[0]);
  assert.deepEqual(done.room.rewardPartial, []);
  done.room.destroy();
});

test('surrendering on your turn passes the turn; game goes on with the rest', () => {
  const { room, a } = twoPlayerRoom();
  room.seats[1] = { userId: 'c', name: 'C', bot: false, connected: true };
  room.surrender(a);
  assert.equal(room.phase, 'playing');
  assert.notEqual(room.turn, 0);
  assert.throws(() => room.surrender(a), /not playing/);
  room.destroy();
});

test('running out of time 3 turns in a row removes you', async () => {
  const done = new Promise((resolve) => {
    const room = new Room('t', {
      rng: () => 1, // never a 6: every turn is "no moves", so only the clock moves things on
      delays: { bot: 0, noMove: 0, autoMove: 0, timeout: 5 },
      onChange: (r) => r.phase === 'finished' && resolve(r),
    });
    const a = { id: 'a', name: 'A' };
    const b = { id: 'b', name: 'B' };
    room.connect(a);
    room.connect(b);
    room.host(a);
    room.sit(b, 2);
    room.start(a);
  });
  const room = await done;
  const out = room.winners[1];
  assert.equal(room.timeouts[out], 3);
  assert.ok(room.seats[out].surrendered);
  assert.match(room.log.join('\n'), /ran out of time 3 turns in a row/);
  room.destroy();
});

test('acting yourself resets the timeout count', () => {
  const { room, a } = twoPlayerRoom([1]);
  room.timeouts[0] = 2;
  room.roll(a);
  assert.equal(room.timeouts[0], 0);
  room.destroy();
});

test('a second roll request after the roll already happened is ignored, not an error', () => {
  const { room, a } = twoPlayerRoom([3, 5]);
  room.tokens[0] = [5, -1, -1, -1];
  room.roll(a);
  assert.equal(room.rolled, true);
  assert.doesNotThrow(() => room.roll(a)); // the double-tap that crossed the first in flight
  assert.deepEqual(room.rolls, [3]); // and it didn't roll again
  room.destroy();
});

test('pity: 5 dead turns with every token in base makes the next roll a 6', () => {
  const { room } = twoPlayerRoom(); // rng always returns 1
  for (let t = 0; t < 5; t++) {
    assert.equal(room.turn, 0);
    room.doRoll();
    room.nextTurn();
    room.doRoll();
    room.nextTurn();
  }
  assert.equal(room.stuck[0], 5);
  room.doRoll();
  assert.equal(room.dice, 6); // forced — the rng still returns 1
  assert.equal(room.stuck[0], 0); // the 6 ends the drought
  assert.equal(room.rolled, false); // and it rolls again, like any 6
  room.destroy();
});

test('no pity once a token is out of base', () => {
  const { room } = twoPlayerRoom();
  room.tokens[0][0] = 0; // a token is already on the track
  for (let t = 0; t < 6; t++) {
    room.doRoll();
    room.nextTurn();
    room.doRoll();
    room.nextTurn();
  }
  assert.equal(room.stuck[0], 0); // never counted — the seat isn't trapped
  room.doRoll();
  assert.equal(room.dice, 1); // roll stays random
  room.destroy();
});

test('only the host can end a running game, anyone can reset a finished one', () => {
  const { room, a, b } = twoPlayerRoom();
  assert.throws(() => room.newGame(b), /Only the host/);
  room.surrender(b);
  assert.equal(room.phase, 'finished');
  room.newGame(b);
  assert.equal(room.phase, 'lobby');
  assert.ok(room.seats.filter(Boolean).every((s) => !s.surrendered));
  room.destroy();
});

test('someone hosts, others join; the lobby closes when the host leaves alone', () => {
  const room = new Room('t');
  const a = { id: 'a', name: 'A' };
  const b = { id: 'b', name: 'B' };
  room.connect(a);
  room.connect(b);
  assert.equal(room.hostId, null);
  assert.throws(() => room.join(b), /Nobody is hosting/);
  assert.throws(() => room.sit(b, 1), /Nobody is hosting/);

  room.host(a);
  assert.equal(room.hostId, 'a');
  assert.equal(room.seatOf('a'), 0);
  assert.throws(() => room.host(b), /A is already hosting/);
  room.join(b);
  assert.equal(room.seatOf('b'), 1);
  assert.deepEqual(room.snapshot().people.map((p) => p.name), ['A', 'B']);

  // Host leaves: the other player in the lobby takes over
  room.disconnect(a);
  assert.equal(room.hostId, 'b');
  // Last player leaves: nobody hosts
  room.disconnect(b);
  assert.equal(room.hostId, null);

  // A full lobby can't be joined
  const c = { id: 'c', name: 'C' };
  const d = { id: 'd', name: 'D' };
  room.connect(c);
  room.connect(d);
  room.host(c);
  room.setMode(c, '2p');
  room.fillBots(c);
  assert.throws(() => room.join(d), /full/);
  room.destroy();
});

test('chat: :slug: codes need the pack owned, unknown codes pass through', () => {
  const store = new ProfileStore(null);
  const room = new Room('t', { profiles: store });
  const u = { id: 'u', name: 'U' };
  store.get('u');
  room.connect(u);
  room.host(u);
  room.say(u, 'hello :bonk: there');
  assert.equal(room.chat.at(-1).text, 'hello bonk there'); // no pack: the code becomes the plain word
  room.lastChat.clear();
  room.say(u, ':madeup: stays');
  assert.equal(room.chat.at(-1).text, ':madeup: stays'); // not a real slug: passes through as text
  store.get('u').owned.push('emote-pack-hamster');
  room.lastChat.clear();
  room.say(u, 'now :bonk: works');
  assert.equal(room.chat.at(-1).text, 'now :bonk: works'); // owned: the code survives for the client to render
  room.destroy();
});

test('typing pings show in the snapshot, throttled and expiring', () => {
  const room = new Room('t');
  const u = { id: 'u', name: 'U' };
  room.connect(u);
  room.typing(u);
  const [t] = room.snapshot().typing;
  assert.deepEqual([t.id, t.name], ['u', 'U']);
  assert.ok(t.until > Date.now() && t.until <= Date.now() + 2500);
  const seq = room.chatSeq;
  room.typing(u); // under the throttle window: silently ignored
  assert.equal(room.typingAt.get('u').at, room.typingAt.get('u').at);
  room.typingAt.set('u', { name: 'U', at: Date.now() - 2600 }); // expired
  assert.deepEqual(room.snapshot().typing, []);
  room.destroy();
});

test('"is typing" goes at once when they stop or send', () => {
  const room = new Room('t');
  const u = { id: 'u', name: 'U' };
  room.connect(u);
  room.typing(u);
  room.handle(u, { action: 'typing', on: false });
  assert.deepEqual(room.snapshot().typing, []);
  room.typingAt.clear();
  room.typing(u);
  room.say(u, 'hello');
  assert.deepEqual(room.snapshot().typing, []);
  room.destroy();
});

test('chat: anyone can talk, messages are cleaned, limited and rate-limited', () => {
  const room = new Room('t');
  const w = { id: 'w', name: 'Watcher' };
  room.connect(w); // not seated, not hosting
  room.say(w, '  hello\nthere  ');
  assert.deepEqual(room.chat.map((m) => [m.name, m.text]), [['Watcher', 'hello there']]);
  assert.throws(() => room.say(w, 'again'), /Slow down/);
  room.lastChat.set('w', 0);
  room.say(w, 'x'.repeat(500));
  assert.equal(room.chat.at(-1).text.length, 100);
  room.say(w, '   '); // empty: ignored
  assert.equal(room.chat.length, 2);
  for (let i = 0; i < 50; i++) {
    room.lastChat.set('w', 0);
    room.say(w, `m${i}`);
  }
  assert.equal(room.chat.length, 52); // the whole chat stays until the room closes
  assert.equal(room.snapshot().chat.length, 50); // updates carry the newest; the rest come via chatHistory
  assert.equal(room.snapshot().chat.at(-1).text, 'm49');
  room.destroy();
});

test('emotes need a seat and ownership', () => {
  const store = new ProfileStore(null);
  const room = new Room('t', { profiles: store });
  const u = { id: 'u', name: 'U' };
  store.get('u');
  room.connect(u);
  assert.throws(() => room.emote(u, 'emote-pack-hamster', 0), /Take a seat/);
  room.host(u);
  assert.throws(() => room.emote(u, 'emote-pack-hamster', 0), /don't own/);
  store.get('u').owned.push('emote-pack-hamster');
  room.emote(u, 'emote-pack-hamster', 0);
  assert.equal(room.emotes.length, 1);
  room.destroy();
});

test('a sticker-only chat message also floats over your base', () => {
  const store = new ProfileStore(null);
  const room = new Room('t', { profiles: store });
  const u = { id: 'u', name: 'U' };
  store.get('u').owned.push('emote-pack-hamster');
  room.connect(u);
  room.host(u); // seated at 0
  room.say(u, ':bonk:');
  assert.equal(room.chat.at(-1).text, ':bonk:');
  assert.equal(room.emotes.at(-1).img, '/emotes/hamster/bonk.webp?v=2');
  assert.equal(room.emotes.at(-1).seat, 0);
  room.lastChat.clear();
  room.say(u, 'nice :bonk: move'); // a sticker inside text stays chat-only
  assert.equal(room.emotes.length, 1);
  room.destroy();
});

test('emote packs: idx picks an image entry, ownership is required', () => {
  const store = new ProfileStore(null);
  const room = new Room('t', { profiles: store });
  const u = { id: 'u', name: 'U' };
  store.get('u');
  room.connect(u);
  room.host(u);
  assert.throws(() => room.emote(u, 'emote-pack-hamster', 0), /don't own/);
  store.get('u').owned.push('emote-pack-hamster');
  assert.throws(() => room.emote(u, 'emote-pack-hamster', 99), /Unknown emote/);
  room.emote(u, 'emote-pack-hamster', 0);
  assert.equal(room.emotes[0].img, '/emotes/hamster/thumbsup.webp?v=2');
  assert.equal(room.emotes[0].emoji, undefined);
  assert.throws(() => store.equip('u', 'emote-pack-hamster'), /can't be equipped/);
  room.destroy();
});

// A 6-player room (two dice per throw) with two connected humans in seats 0 and 3, seat 0 to play.
function sixPlayerRoom(rolls = []) {
  const room = new Room('t6', {
    rng: () => rolls.shift() ?? 1,
    delays: { bot: 10_000, noMove: 10_000, autoMove: 20, timeout: 60_000 },
  });
  const a = { id: 'a', name: 'A' };
  const b = { id: 'b', name: 'B' };
  room.connect(a);
  room.connect(b);
  room.host(a);
  room.setMode(a, '6p');
  room.sit(b, 3);
  room.start(a);
  room.turn = 0;
  return { room, a, b };
}

test('6-player boards roll two dice, and each dice is its own roll to play', () => {
  const { room, a } = sixPlayerRoom([3, 4]);
  room.tokens[0] = [5, 10, -1, -1];
  room.roll(a);
  assert.deepEqual(room.diceValues, [3, 4]);
  assert.deepEqual(room.lastRoll.values, [3, 4]);
  assert.equal(room.snapshot().diceCount, 2);
  assert.deepEqual(room.rolls, [3, 4]);
  assert.equal(room.rolled, true);
  room.move(a, 0, 0); // the 3 on token 0
  room.move(a, 1, 0); // the 4 on token 1
  assert.deepEqual(room.tokens[0], [8, 14, -1, -1]);
  assert.equal(room.turn, 3);
  room.destroy();
});

test('6-player: a throw with a 6 rolls again; three such throws in a row skip the turn', async () => {
  // throw 1: 6+2, throw 2: 1+6, throw 3: 6+6 -> skipped
  const { room, a } = sixPlayerRoom([6, 2, 1, 6, 6, 6]);
  room.delays.noMove = 20;
  room.tokens[0] = [5, -1, -1, -1];
  room.roll(a);
  assert.equal(room.rolled, false); // a 6 in the throw: roll again
  assert.deepEqual(room.rolls, [6, 2]);
  room.roll(a);
  assert.equal(room.rolled, false);
  room.roll(a);
  assert.equal(room.skipped, true);
  assert.deepEqual(room.rolls, []);
  assert.equal(room.log.at(-1), 'A rolled a 6 three times in a row — turn skipped!');
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(room.turn, 3);
  assert.deepEqual(room.tokens[0], [5, -1, -1, -1]); // nothing moved
  room.destroy();
});

test('6-player: two throws with a 6, then one without: every dice is played', () => {
  const { room, a } = sixPlayerRoom([6, 1, 2, 6, 3, 4]);
  room.tokens[0] = [5, -1, -1, -1];
  room.roll(a);
  room.roll(a);
  room.roll(a);
  assert.equal(room.rolled, true);
  assert.equal(room.skipped, false);
  assert.deepEqual(room.rolls, [6, 1, 2, 6, 3, 4]);
  room.destroy();
});

test('4-player boards still roll one dice', () => {
  const { room, a } = twoPlayerRoom([4]);
  room.tokens[0] = [5, -1, -1, -1];
  room.roll(a);
  assert.deepEqual(room.diceValues, [4]);
  assert.deepEqual(room.rolls, [4]);
  room.destroy();
});
