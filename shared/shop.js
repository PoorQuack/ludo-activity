// Everything in the shop. Two currencies:
//   coins (Gold Coins)  earned by playing: games, quests, the daily d20, badges, stakes rooms
//   gems  (VIP Gems)    bought with real money (the packs below, through Discord), never earned
// Common and Rare items are paid in coins; Epic and Legendary items in gems (they say
// priceCurrency: 'gems'; test/sets.test.js checks every item follows the rule). Gems never turn
// into coins anywhere, so stakes and the leaderboard can't be bought. Use currencyOf(item).

export const STARTING_COINS = 150;

// Coins by finishing place (1st, 2nd, …) plus a bonus per capture.
// A game with only one human (everyone else a bot) pays nothing, so bots can't be farmed.
export const REWARDS = { place: [25, 15, 10, 8, 6, 5], capture: 2, revenge: 5 };

// The most coins one player can earn in a single UTC day.
export const DAILY_COIN_CAP = 120;

// Betting in rooms:
//   Classic (`winnerTakeAll: false`): optional cash pot shared by all finishing places except last
//     (POT_SPLIT[n], or TEAM_POT_SPLIT for teams), on top of Classic placement rewards.
//   Stakes Rooms (`winnerTakeAll: true`): go big or go home — only 1st place wins 100% of the pot,
//     with no Classic placement coins, and higher leaderboard points for the extra risk.
// A new public room starts at this stake (the host can change it), so its games count for the leaderboards
export const DEFAULT_STAKE = 100;
export const STAKES = [
  0, 100, 500,
  1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000,
  5500, 6000, 6500, 7000, 7500, 8000, 8500, 9000, 9500, 10000,
];
export const POT_SPLIT = { 1: [100], 2: [100], 3: [70, 30], 4: [60, 30, 10], 5: [50, 25, 15, 10], 6: [45, 25, 15, 10, 5] };
// Team games (2v2, 3v3) have only two places, so POT_SPLIT[2] would hand the winners everything:
// in a Classic room the losing team gets 30% back between them instead
export const TEAM_POT_SPLIT = [70, 30];
// The % of the pot each place gets, best first. `places`: how many places paid in
export const potSplit = (places, { teams = false, winnerTakeAll = false } = {}) =>
  winnerTakeAll ? [100] : teams ? TEAM_POT_SPLIT : POT_SPLIT[Math.min(places, 6)] || [100];
// The house keeps a small cut of every pot from POT_FEE_MIN coins up (5%, at most POT_FEE_MAX), so
// coins leave the game as well as come in (daily rewards, quests and wins keep adding them).
export const POT_FEE = 0.05;
export const POT_FEE_MIN = 200;
export const POT_FEE_MAX = 250;
export const potFee = (total) => (total >= POT_FEE_MIN ? Math.min(POT_FEE_MAX, Math.floor(total * POT_FEE)) : 0);

// RARITY follows how an item looks (the owner's rule), and sets its price band (see RARITIES):
//   common     the basic model with a small change: a material or a simple pattern
//   rare       more changes, but still clearly the basic model (a pawn with a gem on top)
//   epic       a different shape and theme altogether
//   legendary  animation and effects
// Everything in a set shares one rarity, so a Legendary set is Legendary all through.
// `perk` (Legendary items): what it does that no other item does, shown in place of the usual
// description when you open it in the shop.
//
// ⚠ Item ids are PERMANENT save-file keys: they are stored in every owning player's
// profile. Never rename, reuse or delete an id — change `name`/`price` freely, and
// retire an item by removing it from this list's visibility (players keep ownership).
export const SHOP_ITEMS = [
  { id: 'token-classic', type: 'token', name: 'Classic', rarity: 'common', price: 0 },
  { id: 'token-wood', type: 'token', name: 'Wood', rarity: 'common', price: 100 },
  { id: 'token-two-tone', type: 'token', name: 'Two-Tone', rarity: 'common', price: 100 },
  { id: 'token-dotted', type: 'token', name: 'Dotted', rarity: 'common', price: 100 },
  { id: 'token-marble', type: 'token', name: 'Marble', rarity: 'common', price: 120 },
  { id: 'token-star', type: 'token', name: 'Star', rarity: 'rare', price: 200 },
  { id: 'token-gem', type: 'token', name: 'Gem', rarity: 'rare', price: 250 },
  { id: 'token-neon', type: 'token', name: 'Neon', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'token-candy', type: 'token', name: 'Candy', rarity: 'rare', price: 350 },
  { id: 'token-crown', type: 'token', name: 'Royal', rarity: 'legendary', price: 500, priceCurrency: 'gems', perk: 'When captured, it bursts into gold and re-forms on its base.' },
  { id: 'token-checker', type: 'token', name: 'Checker', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'token-ghost', type: 'token', name: 'Ghost', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'token-slime', type: 'token', name: 'Slime', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'token-rocket', type: 'token', name: 'Rocket', rarity: 'legendary', price: 400, priceCurrency: 'gems', perk: 'When captured, it blasts off and lands back on its base.' },
  { id: 'token-duck', type: 'token', name: 'Rubber Duck', rarity: 'epic', price: 220, priceCurrency: 'gems' },
  { id: 'token-cat', type: 'token', name: 'Cat', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  // Your zodiac sign by colour: ram (red), bull (green), crab (blue), lion (yellow), scorpion (purple), archer (orange)
  { id: 'token-constellation', type: 'token', name: 'Constellation', rarity: 'legendary', price: 400, priceCurrency: 'gems', perk: 'When captured, it folds into starlight and reappears on its base.' },
  { id: 'token-robot', type: 'token', name: 'Robot', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'token-penguin', type: 'token', name: 'Penguin', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'token-sakura', type: 'token', name: 'Sakura', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'token-dino', type: 'token', name: 'Dino', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'token-ufo', type: 'token', name: 'UFO', rarity: 'legendary', price: 500, priceCurrency: 'gems', perk: 'When captured, a beam of light carries it back to its base.' },
  { id: 'token-dragon', type: 'token', name: 'Dragon', rarity: 'legendary', price: 500, priceCurrency: 'gems', perk: 'When captured, it flies home on its own wings.' },
  { id: 'token-woodland-grove', type: 'token', name: 'Woodland Grove', rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Painted oak acorns with leafy plinths in each colour.' },
  { id: 'token-street-playground', type: 'token', name: 'Street Playground', rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Classic bottle-cap street tokens in each player colour.' },
  { id: 'token-space-odyssey', type: 'token', name: 'Space Odyssey', rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Astronaut explorers standing on lunar plinths.' },
  { id: 'token-pharaohs-oasis', type: 'token', name: "Pharaoh's Oasis", rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Gilded scarab jewels perched atop desert pedestals.' },
  { id: 'token-mystic-alchemy', type: 'token', name: 'Mystic Alchemy', rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Glowing potion flasks set on rune-carved pedestals.' },
  { id: 'token-christmas-holiday', type: 'token', name: 'Christmas Holiday', rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Santa, Tree, Gingerbread and Snowman festive tokens.' },
  { id: 'token-turtle-lotus', type: 'token', name: 'Turtle & Lotus Pond', rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Friendly pond turtles sporting painted player-coloured shells.' },
  { id: 'token-pirates-cove', type: 'token', name: "Pirate's Cove", rarity: 'epic', price: 190, priceCurrency: 'gems', desc: 'Tricorn-hatted brass ship anchors in pirate colours.' },
  { id: 'token-celestial-olympus', type: 'token', name: 'Celestial Olympus', rarity: 'legendary', price: 450, priceCurrency: 'gems', perk: 'When captured, it soars back to Olympus in golden starlight.' },
  { id: 'token-steampunk-workshop', type: 'token', name: 'Steampunk Workshop', rarity: 'legendary', price: 450, priceCurrency: 'gems', perk: 'When captured, its clockwork furnace rockets back to base.' },

  { id: 'dice-classic', type: 'dice', name: 'Classic', rarity: 'common', price: 0 },
  { id: 'dice-midnight', type: 'dice', name: 'Midnight', rarity: 'common', price: 120 },
  { id: 'dice-wood', type: 'dice', name: 'Wood', rarity: 'common', price: 120 },
  { id: 'dice-ruby', type: 'dice', name: 'Ruby', rarity: 'rare', price: 250 },
  // The Starter Pack's exclusive (STARTER below): never sold on its own
  { id: 'dice-jade', type: 'dice', name: 'Jade', rarity: 'epic', price: 0, starter: true, desc: 'Cut jade with pearl pips, the colour of Die Gems. Only in the Starter Pack.' },
  { id: 'dice-neon', type: 'dice', name: 'Neon', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'dice-gold', type: 'dice', name: 'Gold', rarity: 'legendary', price: 400, priceCurrency: 'gems', perk: 'Crowned and jewelled, with rays of light turning behind it.' },
  { id: 'dice-ice', type: 'dice', name: 'Ice', rarity: 'rare', price: 250 },
  { id: 'dice-candy', type: 'dice', name: 'Candy', rarity: 'rare', price: 250 },
  { id: 'dice-emerald', type: 'dice', name: 'Emerald', rarity: 'rare', price: 300 },
  { id: 'dice-ludo', type: 'dice', name: 'Ludo', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'dice-lava', type: 'dice', name: 'Lava', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-galaxy', type: 'dice', name: 'Galaxy', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'dice-cat', type: 'dice', name: 'Cat', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'dice-bubble', type: 'dice', name: 'Bubble', rarity: 'rare', price: 300 },
  { id: 'dice-slime', type: 'dice', name: 'Slime', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-robot', type: 'dice', name: 'Robot', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'dice-ghost', type: 'dice', name: 'Ghost', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'dice-duck', type: 'dice', name: 'Rubber Duck', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-snowball', type: 'dice', name: 'Snowball', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'dice-sakura', type: 'dice', name: 'Sakura', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-comet', type: 'dice', name: 'Comet', rarity: 'legendary', price: 400, priceCurrency: 'gems', perk: 'A lump of burning rock, a tail of fire streaming behind it.' },
  { id: 'dice-alien', type: 'dice', name: 'Alien', rarity: 'legendary', price: 400, priceCurrency: 'gems', perk: 'Eyes on stalks that look about and blink, rings of light beneath it.' },
  { id: 'dice-dragon', type: 'dice', name: 'Dragon', rarity: 'legendary', price: 500, priceCurrency: 'gems', perk: 'Horns, beating wings, and sparks on every roll.' },
  { id: 'dice-constellation', type: 'dice', name: 'Constellation', rarity: 'legendary', price: 400, priceCurrency: 'gems', perk: 'Shows the zodiac animal of your colour, from Aries the ram to Taurus the bull.' },
  { id: 'dice-woodland-grove', type: 'dice', name: 'Woodland Grove', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-street-playground', type: 'dice', name: 'Street Playground', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-space-odyssey', type: 'dice', name: 'Space Odyssey', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-pharaohs-oasis', type: 'dice', name: "Pharaoh's Oasis", rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-mystic-alchemy', type: 'dice', name: 'Mystic Alchemy', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-christmas-holiday', type: 'dice', name: 'Christmas Holiday', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-turtle-lotus', type: 'dice', name: 'Turtle & Lotus Pond', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-pirates-cove', type: 'dice', name: "Pirate's Cove", rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'dice-celestial-olympus', type: 'dice', name: 'Celestial Olympus', rarity: 'legendary', price: 450, priceCurrency: 'gems', perk: 'Forged solar gold with radiant sparks on every roll.' },
  { id: 'dice-steampunk-workshop', type: 'dice', name: 'Steampunk Workshop', rarity: 'legendary', price: 450, priceCurrency: 'gems', perk: 'Riveted brass clockwork with ember sparks on every roll.' },

  // Taunts: what pops up over the square when you capture someone. Everyone in the room sees it.
  { id: 'taunt-none', type: 'taunt', name: 'No taunt', rarity: 'common', price: 0 },
  { id: 'taunt-bonk', type: 'taunt', name: 'Bonk!', rarity: 'rare', price: 250, desc: 'A squeaky hammer flattens the square. They stay dizzy until their next turn.' },
  { id: 'taunt-bye', type: 'taunt', name: 'Bye!', rarity: 'rare', price: 250, desc: 'A glove waves their token all the way back to its base, to a slide whistle.' },
  { id: 'taunt-chicken', type: 'taunt', name: 'Rubber chicken', rarity: 'rare', price: 300, desc: 'A rubber chicken flops onto the square and lets out the longest squeak.' },
  { id: 'taunt-violin', type: 'taunt', name: 'Sad violin', rarity: 'rare', price: 300, desc: 'A tiny violin plays the saddest tune over their base. A rain cloud stays there until their next turn.' },
  { id: 'taunt-clown', type: 'taunt', name: 'Clown', rarity: 'epic', price: 100, priceCurrency: 'gems', desc: 'HONK. They wear a clown nose until their next turn.' },
  { id: 'taunt-l', type: 'taunt', name: 'L', rarity: 'epic', price: 100, priceCurrency: 'gems', desc: 'A giant L lands on their base, to a wah-wah trombone. It stays until their next turn.' },
  { id: 'taunt-ggez', type: 'taunt', name: 'GG EZ', rarity: 'epic', price: 100, priceCurrency: 'gems', desc: 'Sunglasses drop onto your token. GG EZ.' },
  { id: 'taunt-skill', type: 'taunt', name: 'Skill issue', rarity: 'epic', price: 100, priceCurrency: 'gems', desc: 'A rubber stamp slams SKILL ISSUE across their base, and the ink stays until their next turn.' },
  { id: 'taunt-cackle', type: 'taunt', name: 'Cackle', rarity: 'epic', price: 100, priceCurrency: 'gems', desc: 'A laughing skull bounces to their base and keeps giggling there until their next turn.' },
  { id: 'taunt-fireworks', type: 'taunt', name: 'Fireworks', rarity: 'legendary', price: 400, priceCurrency: 'gems', limited: true, perk: 'Fireworks over the whole board, three airhorn blasts, and their name up in lights.' },
  { id: 'board-classic', type: 'board', name: 'Classic', rarity: 'common', price: 0 },
  { id: 'board-midnight', type: 'board', name: 'Midnight', rarity: 'common', price: 150 },
  { id: 'board-wood', type: 'board', name: 'Wood', rarity: 'common', price: 150 },
  { id: 'board-candy', type: 'board', name: 'Candy', rarity: 'rare', price: 350 },
  { id: 'board-neon', type: 'board', name: 'Neon', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-ocean', type: 'board', name: 'Ocean', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'board-forest', type: 'board', name: 'Forest', rarity: 'epic', price: 160, priceCurrency: 'gems' },
  { id: 'board-ice', type: 'board', name: 'Ice', rarity: 'rare', price: 350 },
  { id: 'board-lava', type: 'board', name: 'Lava', rarity: 'epic', price: 220, priceCurrency: 'gems' },
  { id: 'board-desert', type: 'board', name: 'Desert', rarity: 'rare', price: 350 },
  { id: 'board-sakura', type: 'board', name: 'Sakura', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'board-crystal', type: 'board', name: 'Crystal', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'board-arcade', type: 'board', name: 'Arcade', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-haunted', type: 'board', name: 'Haunted', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-swamp', type: 'board', name: 'Swamp', rarity: 'epic', price: 190, priceCurrency: 'gems' },
  { id: 'board-factory', type: 'board', name: 'Factory', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-space', type: 'board', name: 'Space', rarity: 'legendary', price: 500, priceCurrency: 'gems' },
  { id: 'board-lair', type: 'board', name: "Dragon's lair", rarity: 'legendary', price: 500, priceCurrency: 'gems' },
  { id: 'board-royal', type: 'board', name: 'Royal', rarity: 'legendary', price: 500, priceCurrency: 'gems' },
  { id: 'board-cat', type: 'board', name: 'Cat', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-constellation', type: 'board', name: 'Constellation', rarity: 'legendary', price: 500, priceCurrency: 'gems' },
  { id: 'board-woodland-grove', type: 'board', name: 'Woodland Grove', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-street-playground', type: 'board', name: 'Street Playground', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-space-odyssey', type: 'board', name: 'Space Odyssey', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-pharaohs-oasis', type: 'board', name: "Pharaoh's Oasis", rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-mystic-alchemy', type: 'board', name: 'Mystic Alchemy', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-christmas-holiday', type: 'board', name: 'Christmas Holiday', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-turtle-lotus', type: 'board', name: 'Turtle & Lotus Pond', rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-pirates-cove', type: 'board', name: "Pirate's Cove", rarity: 'epic', price: 210, priceCurrency: 'gems' },
  { id: 'board-celestial-olympus', type: 'board', name: 'Celestial Olympus', rarity: 'legendary', price: 500, priceCurrency: 'gems' },
  { id: 'board-steampunk-workshop', type: 'board', name: 'Steampunk Workshop', rarity: 'legendary', price: 500, priceCurrency: 'gems' },

  // Emotes are pack stickers now: big in chat, and a solo sticker floats over your base.
  // Single stickers (type 'emote' with an img + slug) work the same way, just sold one at a time.
  { id: 'emote-cathappy', type: 'emote', name: 'Happy cat', rarity: 'common', img: '/emotes/cats/cathappy.gif', slug: 'cathappy', price: 150 },
  { id: 'emote-dancekitten', type: 'emote', name: 'Dancing kitten', rarity: 'common', img: '/emotes/cats/dancekitten.webp', slug: 'dancekitten', price: 150 },
  { id: 'emote-angrycat', type: 'emote', name: 'Angry cat', rarity: 'common', img: '/emotes/cats/angrycat.png', slug: 'angrycat', price: 150 },
  { id: 'emote-shooshoo', type: 'emote', name: 'Shoo shoo cat', rarity: 'common', img: '/emotes/cats/shooshoo.webp', slug: 'shooshoo', price: 150 },
  { id: 'emote-rudecat', type: 'emote', name: 'Rude cat', rarity: 'common', img: '/emotes/cats/rudecat.png', slug: 'rudecat', price: 150 },
  { id: 'emote-sadkitten', type: 'emote', name: 'Sad kitten', rarity: 'common', img: '/emotes/cats/sadkitten.png', slug: 'sadkitten', price: 150 },
  { id: 'emote-blepcat', type: 'emote', name: 'Blep cat', rarity: 'common', img: '/emotes/cats/blepcat.png', slug: 'blepcat', price: 150 },
  { id: 'emote-cathello', type: 'emote', name: 'Hello cat', rarity: 'common', img: '/emotes/cats/cathello.webp', slug: 'cathello', price: 150 },
  { id: 'emote-cozykitten', type: 'emote', name: 'Cozy kitten', rarity: 'common', img: '/emotes/cats/cozykitten.png', slug: 'cozykitten', price: 150 },
  { id: 'emote-buffcat', type: 'emote', name: 'Buff cat', rarity: 'common', img: '/emotes/cats/buffcat.png', slug: 'buffcat', price: 150 },
  { id: 'emote-groovingcat', type: 'emote', name: 'Grooving cat', rarity: 'common', img: '/emotes/cats/groovingcat.webp', slug: 'groovingcat', price: 150 },
  { id: 'emote-dontjoke', type: 'emote', name: "Don't even joke lad", rarity: 'common', img: '/emotes/meme/dontjoke.webp', slug: 'dontjoke', price: 150 },
  { id: 'emote-wadafak', type: 'emote', name: 'Wadafak', rarity: 'common', img: '/emotes/meme/wadafak.png', slug: 'wadafak', price: 150 },
  { id: 'emote-eatingchips', type: 'emote', name: 'Eating chips', rarity: 'common', img: '/emotes/meme/eating-chips.gif', slug: 'eatingchips', price: 150 },
  // Was in the Hamster pack by mistake: anyone with that pack keeps it for free
  { id: 'emote-nervouscat', type: 'emote', name: 'Nervous cat', rarity: 'common', img: '/emotes/cats/nervouscat.png', slug: 'nervouscat', price: 150, freeWith: 'emote-pack-hamster' },
  // Was in the Laugh pack by mistake: anyone with that pack keeps it for free
  { id: 'emote-dumb', type: 'emote', name: 'Dumb', rarity: 'common', img: '/emotes/meme/dumb.png', slug: 'dumb', price: 150, freeWith: 'emote-pack-laugh' },
  // Emote packs: one purchase unlocks a set of image emotes, served from /emotes/.
  // Every pack is our own art, drawn in tools/stickers/ (see client/public/emotes/CREDITS.md):
  // never add a pack made from someone else's emoji.
  // Sending one carries the pack id plus the entry index.
  {
    id: 'emote-pack-hamster',
    type: 'emote-pack',
    name: 'Hamster pack',
    rarity: 'epic',
    emoji: '🐹',
    price: 250, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/hamster/thumbsup.webp?v=2', slug: 'thumbsup', name: 'Thumbs up', anim: 'bounce' },
      { img: '/emotes/hamster/bonk.webp?v=2', slug: 'bonk', name: 'Bonk', anim: 'bonk' },
      { img: '/emotes/hamster/celebrate.webp?v=2', slug: 'celebrate', name: 'Celebration', anim: 'hop' },
      { img: '/emotes/hamster/chef.webp?v=2', slug: 'chef', name: 'Chef', anim: 'wobble' },
      { img: '/emotes/hamster/goodnight.webp?v=2', slug: 'goodnight', name: 'Goodnight', anim: 'wave' },
      { img: '/emotes/hamster/despair.webp?v=2', slug: 'despair', name: 'Despair', anim: 'droop' },
      { img: '/emotes/hamster/drool.webp?v=2', slug: 'drool', name: 'Drool', anim: 'wobble' },
      { img: '/emotes/hamster/shock.webp?v=2', slug: 'shock', name: 'Shock', anim: 'shake' },
      { img: '/emotes/hamster/happy.webp?v=2', slug: 'happy', name: 'Happy', anim: 'bounce' },
      { img: '/emotes/hamster/oxygen.webp?v=2', slug: 'oxygen', name: 'Oxygen', anim: 'pant' },
      { img: '/emotes/hamster/princess.webp?v=2', slug: 'princess', name: 'Princess', anim: 'tilt' },
      { img: '/emotes/hamster/shocked.webp?v=2', slug: 'shocked', name: 'Shocked', anim: 'tremble' },
      { img: '/emotes/hamster/skeleton.webp?v=2', slug: 'skeleton', name: 'Skeleton', anim: 'rock' },
      { img: '/emotes/hamster/sleepy.webp?v=2', slug: 'sleepy', name: 'Sleepy', anim: 'breathe' },
    ],
  },
  // Laughing and teasing stickers: our fox and kitty again (tools/stickers/pals.mjs).
  {
    id: 'emote-pack-laugh',
    type: 'emote-pack',
    name: 'Laugh pack',
    rarity: 'epic',
    emoji: '😂',
    price: 210, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/fox/rofl.webp?v=2', slug: 'rofl', name: 'ROFL', anim: 'rock' },
      { img: '/emotes/fox/lol.webp?v=2', slug: 'lol', name: 'Crying laughing', anim: 'cackle' },
      { img: '/emotes/fox/haha.webp?v=2', slug: 'haha', name: 'LOL', anim: 'cackle' },
      { img: '/emotes/fox/hehe.webp?v=2', slug: 'hehe', name: 'Giggle', anim: 'wiggle' },
      { img: '/emotes/kitty/pbbt.webp?v=2', slug: 'pbbt', name: 'Bleh', anim: 'wiggle' },
      { img: '/emotes/kitty/mwahaha.webp?v=2', slug: 'mwahaha', name: 'Evil grin', anim: 'cackle' },
      { img: '/emotes/fox/smug.webp?v=2', slug: 'smug', name: 'Smug', anim: 'nod' },
      { img: '/emotes/kitty/party.webp?v=2', slug: 'party', name: 'Party', anim: 'hop' },
    ],
  },
  // Our fox, in every mood. (The id says 'toshi' because ids are permanent; that art is gone.)
  {
    id: 'emote-pack-toshi',
    type: 'emote-pack',
    name: 'Fox pack',
    rarity: 'epic',
    emoji: '🦊',
    price: 250, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/fox/happy.webp?v=2', slug: 'fox-happy', name: 'Happy', anim: 'bounce' },
      { img: '/emotes/fox/grin.webp?v=2', slug: 'fox-grin', name: 'Grin', anim: 'bounce' },
      { img: '/emotes/fox/wink.webp?v=2', slug: 'fox-wink', name: 'Wink', anim: 'tilt' },
      { img: '/emotes/fox/bleh.webp?v=2', slug: 'fox-bleh', name: 'Bleh', anim: 'wiggle' },
      { img: '/emotes/fox/wide-eyed.webp?v=2', slug: 'fox-wide-eyed', name: 'Wide-eyed', anim: 'pulse' },
      { img: '/emotes/fox/surprised.webp?v=2', slug: 'fox-surprised', name: 'Surprised', anim: 'recoil' },
      { img: '/emotes/fox/pleading.webp?v=2', slug: 'fox-pleading', name: 'Pleading', anim: 'wiggle' },
      { img: '/emotes/fox/hungry.webp?v=2', slug: 'fox-hungry', name: 'Hungry', anim: 'wobble' },
      { img: '/emotes/fox/yawn.webp?v=2', slug: 'fox-yawn', name: 'Yawn', anim: 'droop' },
      { img: '/emotes/fox/exhausted.webp?v=2', slug: 'fox-exhausted', name: 'Exhausted', anim: 'rock' },
      { img: '/emotes/fox/squint.webp?v=2', slug: 'fox-squint', name: 'Squint', anim: 'stare' },
      { img: '/emotes/fox/unimpressed.webp?v=2', slug: 'fox-unimpressed', name: 'Unimpressed', anim: 'stare' },
      { img: '/emotes/fox/nervous.webp?v=2', slug: 'fox-nervous', name: 'Nervous', anim: 'tremble' },
      { img: '/emotes/fox/worried.webp?v=2', slug: 'fox-worried', name: 'Worried', anim: 'tremble' },
      { img: '/emotes/fox/wince.webp?v=2', slug: 'fox-wince', name: 'Wince', anim: 'shake' },
      { img: '/emotes/fox/sad.webp?v=2', slug: 'fox-sad', name: 'Sad', anim: 'droop' },
      { img: '/emotes/fox/cry.webp?v=2', slug: 'fox-cry', name: 'Cry', anim: 'tremble' },
      { img: '/emotes/fox/shout.webp?v=2', slug: 'fox-shout', name: 'Shout', anim: 'shake' },
      { img: '/emotes/fox/angry.webp?v=2', slug: 'fox-angry', name: 'Angry', anim: 'shake' },
    ],
  },
  // Our cream-and-ginger kitty with a bell.
  {
    id: 'emote-pack-kitty',
    type: 'emote-pack',
    name: 'Kitty pack',
    rarity: 'epic',
    emoji: '🐱',
    price: 220, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/kitty/happy.webp?v=2', slug: 'kitty-happy', name: 'Happy', anim: 'bounce' },
      { img: '/emotes/kitty/smile.webp?v=2', slug: 'kitty-smile', name: 'Smile', anim: 'breathe' },
      { img: '/emotes/kitty/excited.webp?v=2', slug: 'kitty-excited', name: 'Excited', anim: 'hop' },
      { img: '/emotes/kitty/wink.webp?v=2', slug: 'kitty-wink', name: 'Wink', anim: 'tilt' },
      { img: '/emotes/kitty/relaxed.webp?v=2', slug: 'kitty-relaxed', name: 'Relaxed', anim: 'breathe' },
      { img: '/emotes/kitty/stare.webp?v=2', slug: 'kitty-stare', name: 'Stare', anim: 'stare' },
      { img: '/emotes/kitty/paw.webp?v=2', slug: 'kitty-paw', name: 'Paw', anim: 'wave' },
      { img: '/emotes/kitty/cute.webp?v=2', slug: 'kitty-cute', name: 'Cute', anim: 'wiggle' },
      { img: '/emotes/kitty/kiss.webp?v=2', slug: 'kitty-kiss', name: 'Kiss', anim: 'pulse' },
      { img: '/emotes/kitty/huh.webp?v=2', slug: 'kitty-huh', name: 'Huh?', anim: 'tilt' },
      { img: '/emotes/kitty/shocked.webp?v=2', slug: 'kitty-shocked', name: 'Shocked', anim: 'shake' },
      { img: '/emotes/kitty/ew.webp?v=2', slug: 'kitty-ew', name: 'Ew', anim: 'recoil' },
      { img: '/emotes/kitty/sad.webp?v=2', slug: 'kitty-sad', name: 'Sad', anim: 'droop' },
      { img: '/emotes/kitty/mad.webp?v=2', slug: 'kitty-mad', name: 'Mad', anim: 'shake' },
    ],
  },
  // Our brown tabby: cheeky, loud and dramatic.
  {
    id: 'emote-pack-tabby',
    type: 'emote-pack',
    name: 'Tabby pack',
    rarity: 'epic',
    emoji: '🐈',
    price: 220, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/tabby/yay.webp', slug: 'tabby-yay', name: 'Yay', anim: 'hop' },
      { img: '/emotes/tabby/hmm.webp', slug: 'tabby-hmm', name: 'Hmm…', anim: 'tilt' },
      { img: '/emotes/tabby/starstruck.webp', slug: 'tabby-starstruck', name: 'Starstruck', anim: 'pulse' },
      { img: '/emotes/tabby/smirk.webp', slug: 'tabby-smirk', name: 'Smirk', anim: 'nod' },
      { img: '/emotes/tabby/drool.webp', slug: 'tabby-drool', name: 'Drool', anim: 'wobble' },
      { img: '/emotes/tabby/unimpressed.webp', slug: 'tabby-unimpressed', name: 'Unimpressed', anim: 'stare' },
      { img: '/emotes/tabby/hype.webp', slug: 'tabby-hype', name: 'Hype', anim: 'hop' },
      { img: '/emotes/tabby/scheming.webp', slug: 'tabby-scheming', name: 'Scheming', anim: 'cackle' },
      { img: '/emotes/tabby/kiss.webp', slug: 'tabby-kiss', name: 'Kiss', anim: 'pulse' },
      { img: '/emotes/tabby/confused.webp', slug: 'tabby-confused', name: 'Confused', anim: 'tilt' },
      { img: '/emotes/tabby/shook.webp', slug: 'tabby-shook', name: 'Shook', anim: 'shake' },
      { img: '/emotes/tabby/ew.webp', slug: 'tabby-ew', name: 'Ew', anim: 'recoil' },
      { img: '/emotes/tabby/sob.webp', slug: 'tabby-sob', name: 'Sob', anim: 'tremble' },
      { img: '/emotes/tabby/fuming.webp', slug: 'tabby-fuming', name: 'Fuming', anim: 'shake' },
      { img: '/emotes/tabby/bleh.webp', slug: 'tabby-bleh', name: 'Bleh', anim: 'wiggle' },
      { img: '/emotes/tabby/evil-grin.webp', slug: 'tabby-evil-grin', name: 'Evil grin', anim: 'cackle' },
      { img: '/emotes/tabby/party.webp', slug: 'tabby-party', name: 'Party', anim: 'hop' },
    ],
  },
  // Our calico: brown, dark and cream patches, very expressive.
  {
    id: 'emote-pack-calico',
    type: 'emote-pack',
    name: 'Calico pack',
    rarity: 'epic',
    emoji: '😺',
    price: 220, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/calico/joy.webp', slug: 'calico-joy', name: 'Joy' },
      { img: '/emotes/calico/smug.webp', slug: 'calico-smug', name: 'Smug', anim: 'nod' },
      { img: '/emotes/calico/starstruck.webp', slug: 'calico-starstruck', name: 'Starstruck', anim: 'pulse' },
      { img: '/emotes/calico/side-eye.webp', slug: 'calico-side-eye', name: 'Side-eye', anim: 'stare' },
      { img: '/emotes/calico/dizzy.webp', slug: 'calico-dizzy', name: 'Dizzy' },
      { img: '/emotes/calico/wide-eyed.webp', slug: 'calico-wide-eyed', name: 'Wide-eyed', anim: 'pulse' },
      { img: '/emotes/calico/hmph.webp', slug: 'calico-hmph', name: 'Hmph', anim: 'recoil' },
      { img: '/emotes/calico/pleading.webp', slug: 'calico-pleading', name: 'Pleading', anim: 'wiggle' },
      { img: '/emotes/calico/thinking.webp', slug: 'calico-thinking', name: 'Thinking', anim: 'tilt' },
      { img: '/emotes/calico/huh.webp', slug: 'calico-huh', name: 'Huh?', anim: 'tilt' },
      { img: '/emotes/calico/shocked.webp', slug: 'calico-shocked', name: 'Shocked', anim: 'shake' },
      { img: '/emotes/calico/ugh.webp', slug: 'calico-ugh', name: 'Ugh', anim: 'droop' },
      { img: '/emotes/calico/sob.webp', slug: 'calico-sob', name: 'Sob' },
      { img: '/emotes/calico/fuming.webp', slug: 'calico-fuming', name: 'Fuming' },
      { img: '/emotes/calico/silly.webp', slug: 'calico-silly', name: 'Silly', anim: 'wiggle' },
      { img: '/emotes/calico/scheming.webp', slug: 'calico-scheming', name: 'Scheming', anim: 'cackle' },
      { img: '/emotes/calico/party.webp', slug: 'calico-party', name: 'Party' },
    ],
  },
  // Tiny animated pixel pals: our own pixel cat and bat (tools/stickers/pixel.py).
  // (The id says 'aliaa' because ids are permanent; the art that name came from is gone.)
  {
    id: 'emote-pack-aliaa',
    type: 'emote-pack',
    name: 'Pixel pals pack',
    rarity: 'rare',
    emoji: '👾',
    price: 300,
    emotes: [
      { img: '/emotes/pixel/cat-wow.webp', slug: 'pixel-wow', name: 'Pixel cat wow' },
      { img: '/emotes/pixel/cat-shock.webp', slug: 'pixel-shock', name: 'Pixel cat shock' },
      { img: '/emotes/pixel/cat-handstand.webp', slug: 'pixel-flip', name: 'Pixel cat handstand' },
      { img: '/emotes/pixel/bat.webp', slug: 'pixel-bat', name: 'Pixel bat' },
    ],
  },
  // Our own art (tools/stickers/brainrot.mjs): the Ludo pawn mascot and the dice character
  {
    id: 'emote-pack-brainrot',
    type: 'emote-pack',
    name: 'Brainrot pack',
    rarity: 'epic',
    emoji: '🧠',
    price: 250, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/brainrot/aura-plus.webp', slug: 'aura-plus', name: '+1000 aura' },
      { img: '/emotes/brainrot/aura-minus.png', slug: 'aura-minus', name: '-1000 aura' },
      { img: '/emotes/brainrot/cooked.webp', slug: 'cooked', name: 'Bro is cooked' },
      { img: '/emotes/brainrot/skill-issue.png', slug: 'skill-issue', name: 'Skill issue' },
      { img: '/emotes/brainrot/w.webp', slug: 'big-w', name: 'W' },
      { img: '/emotes/brainrot/l.png', slug: 'big-l', name: 'L' },
      { img: '/emotes/brainrot/no-cap.png', slug: 'no-cap', name: 'No cap' },
      { img: '/emotes/brainrot/sigma.png', slug: 'sigma', name: 'Sigma' },
    ],
  },
  {
    id: 'emote-pack-dicerot',
    type: 'emote-pack',
    name: 'Dice brainrot pack',
    rarity: 'epic',
    emoji: '🎲',
    price: 250, priceCurrency: 'gems',
    emotes: [
      { img: '/emotes/dicerot/rigged.webp', slug: 'rigged', name: 'Rigged' },
      { img: '/emotes/dicerot/six-seven.webp', slug: 'six-seven', name: '6 7' },
      { img: '/emotes/dicerot/sus.webp', slug: 'sus', name: 'Sus' },
      { img: '/emotes/dicerot/touch-grass.png', slug: 'touch-grass', name: 'Touch grass' },
      { img: '/emotes/dicerot/its-giving.webp', slug: 'its-giving', name: "It's giving" },
      { img: '/emotes/dicerot/gg-ez.png', slug: 'gg-ez', name: 'GG EZ' },
      { img: '/emotes/dicerot/rizz.webp', slug: 'rizz', name: 'Rizz' },
      { img: '/emotes/dicerot/npc.png', slug: 'npc', name: 'NPC' },
    ],
  },
  // Profile frames (VIP): a ring around your avatar wherever people see it (the menu, the
  // seats, the players' list). Gems only.
  // Battle Pass exclusives (`pass`: the season they come from, shared/pass.js). Never sold: earned
  // on the pass's track only, so `price` is 0 and only whoever earned one owns it.
  { id: 'token-samurai', type: 'token', name: 'Samurai', rarity: 'legendary', price: 0, pass: 1, perk: 'A samurai in armour of your colour: light runs up the sword and the sash streams in the wind. Battle Pass Season 1 only.' },
  { id: 'token-football', type: 'token', name: 'Football', rarity: 'epic', price: 0, pass: 1, desc: 'A star striker in mid-kick, wearing your colour. Battle Pass Season 1 only.' },
  { id: 'board-dojo', type: 'board', name: 'Cyber Dojo', rarity: 'legendary', price: 0, pass: 1, perk: 'Woven carbon and glowing circuit tiles. Battle Pass Season 1 only.' },
  { id: 'board-pitch', type: 'board', name: 'Pitch', rarity: 'epic', price: 0, pass: 1, desc: 'A striped football pitch with chalk lines. Battle Pass Season 1 only.' },
  {
    id: 'emote-pack-mascot',
    type: 'emote-pack',
    name: 'Dice & Pawn pack',
    rarity: 'epic',
    emoji: '🎲',
    price: 0,
    pass: 1,
    emotes: [
      { img: '/emotes/mascot/dice-king.webp', slug: 'diceking', name: 'Dice king' },
      { img: '/emotes/mascot/dice-rage.webp', slug: 'dicerage', name: 'Dice rage' },
      { img: '/emotes/mascot/dice-rofl.webp', slug: 'dicerofl', name: 'Dice ROFL' },
      { img: '/emotes/mascot/dice-thumbsup.webp', slug: 'dicethumbs', name: 'Dice thumbs up' },
      { img: '/emotes/mascot/pawn-cool.webp', slug: 'pawncool', name: 'Cool pawn' },
      { img: '/emotes/mascot/pawn-dizzy.webp', slug: 'pawndizzy', name: 'Dizzy pawn' },
      { img: '/emotes/mascot/pawn-facepalm.webp', slug: 'pawnfacepalm', name: 'Facepalm pawn' },
      { img: '/emotes/mascot/pawn-panic.webp', slug: 'pawnpanic', name: 'Panicking pawn' },
      { img: '/emotes/mascot/pawn-party.webp', slug: 'pawnparty', name: 'Party pawn' },
    ],
  },
  { id: 'frame-none', type: 'frame', name: 'No frame', rarity: 'common', price: 0 },
  { id: 'frame-gold', type: 'frame', name: 'Gold', rarity: 'epic', price: 150, priceCurrency: 'gems', img: '/frames/frame-gold.webp', desc: 'Ornate gold scrollwork set with little jewels, catching the light.' },
  { id: 'frame-flame', type: 'frame', name: 'Flame', rarity: 'legendary', price: 500, priceCurrency: 'gems', limited: true, img: '/frames/frame-flame.webp', perk: 'Real flames curl round your picture, flickering and breathing.' },
  { id: 'frame-grove', type: 'frame', name: 'Enchanted Grove', rarity: 'rare', price: 300, img: '/frames/frame-grove.webp?v=2', desc: 'Twisted vines with leaves, little flowers and green gems.' },
  { id: 'frame-coral', type: 'frame', name: 'Coral Reef', rarity: 'rare', price: 300, img: '/frames/frame-coral.webp?v=2', desc: 'A curling wave with coral, starfish, shells and pearls.' },
  { id: 'frame-pirate', type: 'frame', name: 'Pirate’s Rope', rarity: 'rare', price: 300, img: '/frames/frame-pirate.webp?v=2', desc: 'Weathered planks and rope under a skull-and-crossbones hat.' },
  { id: 'frame-fluff', type: 'frame', name: 'Candy Fluff', rarity: 'rare', price: 250, img: '/frames/frame-fluff.webp?v=2', desc: 'A fluffy pink ring with bows, hearts and little stars.' },
  { id: 'frame-jester', type: 'frame', name: 'Jester', rarity: 'rare', price: 250, img: '/frames/frame-jester.webp?v=2', desc: 'Purple and gold diamonds with a jester’s bells.' },
  { id: 'frame-candy-cane', type: 'frame', name: 'Candy Cane', rarity: 'rare', price: 250, img: '/frames/frame-candy-cane.webp?v=2', desc: 'A candy cane ring with icing, holly and berries.' },
  { id: 'frame-velvet', type: 'frame', name: 'Royal Velvet', rarity: 'epic', price: 180, priceCurrency: 'gems', img: '/frames/frame-velvet.webp?v=2', desc: 'Red velvet in gold scrollwork, with rubies and a little crown.' },
  { id: 'frame-pharaoh', type: 'frame', name: 'Pharaoh’s Seal', rarity: 'epic', price: 180, priceCurrency: 'gems', img: '/frames/frame-pharaoh.webp?v=2', desc: 'A golden ring of hieroglyphs with a scarab and sapphires.' },
  { id: 'frame-porthole', type: 'frame', name: 'Brass Porthole', rarity: 'epic', price: 180, priceCurrency: 'gems', img: '/frames/frame-porthole.webp?v=2', desc: 'A riveted brass porthole with cogs, pipes and a pressure gauge.' },
  { id: 'frame-bat', type: 'frame', name: 'Bat Wing', rarity: 'epic', price: 200, priceCurrency: 'gems', img: '/frames/frame-bat.webp?v=2', desc: 'A spiked ring of glowing runes between two bat wings.' },
  { id: 'frame-prism', type: 'frame', name: 'Prism', rarity: 'epic', price: 200, priceCurrency: 'gems', img: '/frames/frame-prism.webp?v=2', desc: 'Steel blades round a ring of rainbow light.' },
  { id: 'frame-angel', type: 'frame', name: 'Angel Wings', rarity: 'legendary', price: 450, priceCurrency: 'gems', img: '/frames/frame-angel.webp?v=5', desc: 'Feathered wings and a golden halo.' },
  { id: 'frame-clock', type: 'frame', name: 'Clockwork', rarity: 'legendary', price: 500, priceCurrency: 'gems', img: '/frames/clock/ring.webp', desc: 'A brass clock round your picture: its hands keep the real time and its gears turn.' },
  { id: 'frame-galaxy', type: 'frame', name: 'Galaxy Orbit', rarity: 'legendary', price: 450, priceCurrency: 'gems', img: '/frames/frame-galaxy.webp', desc: 'A starry ring with crescent moons and planets, circled by a golden orbit.' },
  { id: 'frame-lava', type: 'frame', name: 'Molten Rock', rarity: 'epic', price: 220, priceCurrency: 'gems', img: '/frames/frame-lava.webp', desc: 'Cracked black rock with lava glowing through it.' },
  { id: 'frame-skulls', type: 'frame', name: 'Bone Crypt', rarity: 'epic', price: 200, priceCurrency: 'gems', img: '/frames/frame-skulls.webp', desc: 'Skulls and bones wreathed in ghostly green fire.' },
  { id: 'frame-void', type: 'frame', name: 'Void Thorns', rarity: 'epic', price: 220, priceCurrency: 'gems', img: '/frames/frame-void.webp', desc: 'Dark thorns and violet gems in swirling shadow.' },
  { id: 'frame-frost', type: 'frame', name: 'Frostbite', rarity: 'epic', price: 200, priceCurrency: 'gems', img: '/frames/frame-frost.webp', desc: 'Jagged ice crystals and snowflakes, glittering with frost.' },
  { id: 'frame-synth', type: 'frame', name: 'Synthwave', rarity: 'epic', price: 200, priceCurrency: 'gems', img: '/frames/frame-synth.webp', desc: 'A neon ring of cyan and pink light with pulsing music bars.' },
  { id: 'frame-sakura', type: 'frame', name: 'Sakura Blossom', rarity: 'epic', price: 190, priceCurrency: 'gems', img: '/frames/frame-sakura.webp', desc: 'A rose-copper ring with gold filigree, cherry blossoms and drifting petals.' },
  { id: 'frame-kitty', type: 'frame', name: 'Kitty Cuddle', rarity: 'epic', price: 200, priceCurrency: 'gems', img: '/frames/frame-kitty.webp?v=2', desc: 'A fluffy tabby cat hugging your picture, with balls of yarn and little bells.' },
  { id: 'frame-dragon', type: 'frame', name: 'Dragon', rarity: 'legendary', price: 500, priceCurrency: 'gems', img: '/frames/frame-dragon.webp?v=2', desc: 'A red dragon coiled round you, its eye watching.' },
  // Won, never bought: the top three of a weekly or monthly leaderboard get these (award: how to win)
  { id: 'frame-rank-1', type: 'frame', name: 'Champion', rarity: 'legendary', price: 0, award: 'Finish 1st on a weekly leaderboard', img: '/frames/frame-rank-1.webp' },
  { id: 'frame-rank-2', type: 'frame', name: 'Runner-up', rarity: 'epic', price: 0, award: 'Finish 2nd on a weekly leaderboard', img: '/frames/frame-rank-2.webp' },
  { id: 'frame-rank-3', type: 'frame', name: 'Gladiator', rarity: 'rare', price: 0, award: 'Finish 3rd on a weekly leaderboard', img: '/frames/frame-rank-3.webp' },
  { id: 'frame-month-1', type: 'frame', name: 'Monthly Champion', rarity: 'legendary', price: 0, award: 'Finish 1st on a monthly leaderboard', img: '/frames/frame-month-1.webp' },
  { id: 'frame-month-2', type: 'frame', name: 'Monthly Runner-up', rarity: 'epic', price: 0, award: 'Finish 2nd on a monthly leaderboard', img: '/frames/frame-month-2.webp' },
  { id: 'frame-month-3', type: 'frame', name: 'Monthly Contender', rarity: 'rare', price: 0, award: 'Finish 3rd on a monthly leaderboard', img: '/frames/frame-month-3.webp' },
  // Held, not kept: worn only while you're in that place on the all-time leaderboard
  { id: 'frame-all-1', type: 'frame', name: 'All-Time Legend', rarity: 'legendary', price: 0, award: 'Hold 1st place on the all-time leaderboard (yours only while you stay there)', held: true, img: '/frames/frame-all-1.webp' },
  { id: 'frame-all-2', type: 'frame', name: 'All-Time Elite', rarity: 'epic', price: 0, award: 'Hold 2nd place on the all-time leaderboard (yours only while you stay there)', held: true, img: '/frames/frame-all-2.webp' },
  { id: 'frame-all-3', type: 'frame', name: 'All-Time Contender', rarity: 'rare', price: 0, award: 'Hold 3rd place on the all-time leaderboard (yours only while you stay there)', held: true, img: '/frames/frame-all-3.webp' },
];

export const ITEMS = Object.fromEntries(SHOP_ITEMS.map((item) => [item.id, item]));

// Rarity: set on each item (not worked out from its price), shown on every item and used to
// group the shop. `min`/`max` is the price band its items must stay in (test/sets.test.js).
// gemMin/gemMax: the band for items priced in gems.
export const RARITIES = [
  { id: 'legendary', label: 'Legendary', min: 1000, max: 1500, gemMin: 400, gemMax: 600 },
  { id: 'epic', label: 'Epic', min: 400, max: 600, gemMin: 100, gemMax: 250 },
  { id: 'rare', label: 'Rare', min: 200, max: 350, gemMin: 40, gemMax: 100 },
  { id: 'common', label: 'Common', min: 0, max: 150, gemMin: 0, gemMax: 0 },
];
// What an item (or a set) is paid in: 'coins' or 'gems'
export const currencyOf = (item) => (item?.priceCurrency === 'gems' ? 'gems' : 'coins');
// A set is paid in gems when anything in it is (Legendary sets are Legendary all through)
export const setCurrency = (set) => (set.items.some((id) => currencyOf(ITEMS[id]) === 'gems') ? 'gems' : 'coins');
const RARITY_BY_ID = Object.fromEntries(RARITIES.map((r) => [r.id, r]));
export const rarityOf = (item) => RARITY_BY_ID[item.rarity] || RARITY_BY_ID.common;
// A set is as rare as the rarest thing in it (they all match: see the note at the top).
export const setRarity = (set) => RARITIES.find((r) => set.items.some((id) => ITEMS[id].rarity === r.id));

// The shop's front page, all picked from the date (UTC), so the server and every client agree
// without anything being stored:
//   Today's deals  three items a day, 30% off: one paid in coins (a token, dice, board or taunt),
//                  one Epic and one Legendary paid in gems. dailyDeal() is the coin one.
//   Featured       one Legendary in the spotlight, changing every FEATURE_DAYS days.
//   Limited        items marked `limited` are only in the shop for a week at a time,
//                  LIMITED_PER_WEEK of them each (ISO) week, taking turns. Owners keep them.
export const DEAL_DISCOUNT = 0.3;
export const FEATURE_DAYS = 3;
export const LIMITED_PER_WEEK = 2;
export const dayKeyOf = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
const dayNum = (day) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
const pick = (pool, seed) => {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return pool[(h >>> 0) % pool.length];
};
const sellable = (i) => i.price > 0 && !i.award && !i.pass && !i.starter;
export const LIMITED = SHOP_ITEMS.filter((i) => i.limited && sellable(i));
// The limited items in the shop on `day`: this week's turn
export function limitedNow(day = dayKeyOf()) {
  if (!LIMITED.length) return [];
  const week = Math.floor((dayNum(day) + 3) / 7); // weeks starting on Monday
  const n = Math.min(LIMITED_PER_WEEK, LIMITED.length);
  return Array.from({ length: n }, (_, k) => LIMITED[(week * n + k) % LIMITED.length]);
}
// Can it be bought on `day`? (Limited items only in their week.)
export const inShop = (item, day = dayKeyOf()) => sellable(item) && (!item.limited || limitedNow(day).includes(item));
export function dailyDeals(day = dayKeyOf()) {
  const kinds = ['token', 'dice', 'board', 'taunt'];
  const coins = SHOP_ITEMS.filter((i) => kinds.includes(i.type) && sellable(i) && currencyOf(i) === 'coins');
  const epic = SHOP_ITEMS.filter((i) => kinds.includes(i.type) && sellable(i) && !i.limited && i.rarity === 'epic' && currencyOf(i) === 'gems');
  const legendary = SHOP_ITEMS.filter((i) => kinds.includes(i.type) && sellable(i) && !i.limited && i.rarity === 'legendary');
  return [pick(coins, `deal-${day}`), pick(epic, `deal-epic-${day}`), pick(legendary, `deal-legendary-${day}`)];
}
export const dailyDeal = (day = dayKeyOf()) => dailyDeals(day)[0];
export function featured(day = dayKeyOf()) {
  const pool = SHOP_ITEMS.filter((i) => sellable(i) && i.rarity === 'legendary' && !i.limited);
  return pool[Math.floor(dayNum(day) / FEATURE_DAYS) % pool.length];
}
// When the featured item and the limited week change next (ms)
export const featuredEnds = (day = dayKeyOf()) => (Math.floor(dayNum(day) / FEATURE_DAYS) + 1) * FEATURE_DAYS * 86_400_000;
export const limitedEnds = (day = dayKeyOf()) => ((Math.floor((dayNum(day) + 3) / 7) + 1) * 7 - 3) * 86_400_000;
// What an item costs today: 30% off (to the nearest 10) when it's one of today's deals
export const priceOf = (item, day = dayKeyOf()) =>
  dailyDeals(day).some((d) => d.id === item.id) ? Math.round((item.price * (1 - DEAL_DISCOUNT)) / 10) * 10 : item.price;

// Coin items you don't own yet that your coins already cover, the dearest first (what the menu
// nudge and the shop's "For your coins" row offer). none: the cheapest ones, to save up for.
export function forYourCoins(profile, day = dayKeyOf(), n = 4) {
  const coins = profile?.coins ?? 0;
  const pool = SHOP_ITEMS.filter((i) => sellable(i) && currencyOf(i) === 'coins' && inShop(i, day) && !ownsItem(profile, i.id) && !['emote', 'emote-pack'].includes(i.type));
  const can = pool.filter((i) => priceOf(i, day) <= coins).sort((a, b) => priceOf(b, day) - priceOf(a, day) || a.id.localeCompare(b.id));
  // different looks first (one Street Playground, one Woodland Grove...), a mix of kinds, then the rest
  const mix = (list) => {
    const names = new Set();
    const kinds = new Set();
    const first = list.filter((i) => !names.has(i.name) && !kinds.has(i.type) && names.add(i.name) && kinds.add(i.type));
    const second = list.filter((i) => !first.includes(i) && !names.has(i.name) && names.add(i.name));
    return [...first, ...second, ...list.filter((i) => !first.includes(i) && !second.includes(i))].slice(0, n);
  };
  if (can.length) return { affordable: true, items: mix(can) };
  return { affordable: false, items: mix(pool.sort((a, b) => priceOf(a, day) - priceOf(b, day) || a.id.localeCompare(b.id))) };
}

// Sets: a matching token, dice and board (or two of them). They're sold as sets only while
// they're on the Featured page (setsNow: two at a time, one for coins and one for gems, changing
// every FEATURE_DAYS days), 25% off what they cost apart. Already own some of a set? You pay for
// the rest, still 25% off. (Prices are worked out from the full prices, so a daily deal on one of
// the items never stacks on top: only the bigger discount counts.)
export const SET_DISCOUNT = 0.25;
export const SETS = [
  { id: 'set-constellation', name: 'Constellation set', items: ['token-constellation', 'dice-constellation', 'board-constellation'] },
  { id: 'set-royal', name: 'Royal set', items: ['token-crown', 'dice-gold', 'board-royal'] },
  { id: 'set-dragon', name: 'Dragon set', items: ['token-dragon', 'dice-dragon', 'board-lair'] },
  { id: 'set-rocket', name: 'Rocket set', items: ['token-rocket', 'dice-comet', 'board-space'] },
  // (the Space board is in both space sets: whoever has one pays only for what's missing of the other)
  { id: 'set-ufo', name: 'UFO set', items: ['token-ufo', 'dice-alien', 'board-space'] },
  { id: 'set-neon', name: 'Neon set', items: ['token-neon', 'dice-neon', 'board-neon'] },
  { id: 'set-cat', name: 'Cat set', items: ['token-cat', 'dice-cat', 'board-cat'] },
  { id: 'set-ghost', name: 'Ghost set', items: ['token-ghost', 'dice-ghost', 'board-haunted'] },
  { id: 'set-robot', name: 'Robot set', items: ['token-robot', 'dice-robot', 'board-factory'] },
  { id: 'set-slime', name: 'Slime set', items: ['token-slime', 'dice-slime', 'board-swamp'] },
  { id: 'set-duck', name: 'Rubber Duck set', items: ['token-duck', 'dice-duck', 'board-ocean'] },
  { id: 'set-penguin', name: 'Penguin set', items: ['token-penguin', 'dice-snowball'] },
  { id: 'set-checker', name: 'Checker set', items: ['token-checker', 'dice-ludo'] },
  { id: 'set-candy', name: 'Candy set', items: ['token-candy', 'dice-candy', 'board-candy'] },
  { id: 'set-sakura', name: 'Sakura set', items: ['token-sakura', 'dice-sakura', 'board-sakura'] },
  { id: 'set-crystal', name: 'Crystal set', items: ['token-dino', 'board-crystal'] },
  { id: 'set-lava', name: 'Lava set', items: ['dice-lava', 'board-lava'] },
  { id: 'set-ice', name: 'Ice set', items: ['dice-ice', 'board-ice'] },
  { id: 'set-wood', name: 'Wood set', items: ['token-wood', 'dice-wood', 'board-wood'] },
  { id: 'set-midnight', name: 'Midnight set', items: ['dice-midnight', 'board-midnight'] },
  { id: 'set-woodland-grove', name: 'Woodland Grove set', items: ['token-woodland-grove', 'dice-woodland-grove', 'board-woodland-grove'] },
  { id: 'set-street-playground', name: 'Street Playground set', items: ['token-street-playground', 'dice-street-playground', 'board-street-playground'] },
  { id: 'set-space-odyssey', name: 'Space Odyssey set', items: ['token-space-odyssey', 'dice-space-odyssey', 'board-space-odyssey'] },
  { id: 'set-pharaohs-oasis', name: "Pharaoh's Oasis set", items: ['token-pharaohs-oasis', 'dice-pharaohs-oasis', 'board-pharaohs-oasis'] },
  { id: 'set-mystic-alchemy', name: 'Mystic Alchemy set', items: ['token-mystic-alchemy', 'dice-mystic-alchemy', 'board-mystic-alchemy'] },
  { id: 'set-christmas-holiday', name: 'Christmas Holiday set', items: ['token-christmas-holiday', 'dice-christmas-holiday', 'board-christmas-holiday'] },
  { id: 'set-turtle-lotus', name: 'Turtle & Lotus Pond set', items: ['token-turtle-lotus', 'dice-turtle-lotus', 'board-turtle-lotus'] },
  { id: 'set-pirates-cove', name: "Pirate's Cove set", items: ['token-pirates-cove', 'dice-pirates-cove', 'board-pirates-cove'] },
  { id: 'set-celestial-olympus', name: 'Celestial Olympus set', items: ['token-celestial-olympus', 'dice-celestial-olympus', 'board-celestial-olympus'] },
  { id: 'set-steampunk-workshop', name: 'Steampunk Workshop set', items: ['token-steampunk-workshop', 'dice-steampunk-workshop', 'board-steampunk-workshop'] },
];
export const SETS_BY_ID = Object.fromEntries(SETS.map((set) => [set.id, set]));

// Seasonal sets: only on offer in their months (1-12), and then always one of the two
const SEASONAL_SETS = { 'set-christmas-holiday': [12] };
const inSeason = (set, day) => !SEASONAL_SETS[set.id] || SEASONAL_SETS[set.id].includes(Number(day.slice(5, 7)));
// The two sets on offer on `day` (the same for everyone): one paid in coins, one in gems
export function setsNow(day = dayKeyOf()) {
  const period = Math.floor(dayNum(day) / FEATURE_DAYS);
  const pool = SETS.filter((set) => inSeason(set, day) && set.items.every((id) => sellable(ITEMS[id]) && !ITEMS[id].limited));
  const slot = (currency, k) => {
    const all = pool.filter((set) => setCurrency(set) === currency);
    const season = all.find((set) => SEASONAL_SETS[set.id]);
    if (season) return season;
    return all.length ? all[(period + k) % all.length] : null;
  };
  return [slot('coins', 0), slot('gems', 7)].filter(Boolean);
}
// When the sets on offer change next (ms): with the featured Legendary
export const setsEnd = (day = dayKeyOf()) => featuredEnds(day);

// What a set costs this player: { full, price, missing, currency } (price 0 and no missing items:
// owned). Every item in a set is paid in the same currency (test/sets.test.js checks).
export function setPrice(set, profile) {
  const missing = set.items.filter((id) => !ownsItem(profile, id));
  const full = missing.reduce((sum, id) => sum + ITEMS[id].price, 0);
  return { full, price: Math.round(full * (1 - SET_DISCOUNT)), missing, currency: setCurrency(set) };
}

// :slug: codes usable in chat. slug -> { item, idx } so the server can check the sender owns the pack.
export const EMOTE_SLUGS = {};
for (const item of SHOP_ITEMS) {
  if (item.type === 'emote-pack') {
    item.emotes.forEach((e, idx) => {
      if (e.slug) EMOTE_SLUGS[e.slug] = { item: item.id, idx, img: e.img, name: e.name, anim: e.anim || '' };
    });
  } else if (item.type === 'emote' && item.slug && item.img) {
    EMOTE_SLUGS[item.slug] = { item: item.id, idx: 0, img: item.img, name: item.name };
  }
}


// Items taken out of the game. Anyone who owned one gets back what it cost (server/store.js
// retireItems, on start-up) and an inbox note; one they were wearing comes off.
export const RETIRED = {
  'frame-bronze': { name: 'Walnut', type: 'frame', price: 250, currency: 'coins' },
  'frame-neon': { name: 'Cyber Neon', type: 'frame', price: 560, currency: 'gems' },
  'frame-crown': { name: 'Crown', type: 'frame', price: 600, currency: 'gems' },
};

export const DEFAULT_EQUIPPED = { token: 'token-classic', dice: 'dice-classic', board: 'board-classic', taunt: 'taunt-none', frame: 'frame-none' };

// Free items are owned by everyone.
export function ownsItem(profile, id) {
  const item = ITEMS[id];
  if (!item) return false;
  if (item.award || item.pass || item.starter) return !!profile?.owned.includes(id); // won, earned on the Battle Pass or in the Starter Pack: not free
  if (item.price === 0 || !!profile?.owned.includes(id)) return true;
  // some items come free with another one you own (see `freeWith`)
  return !!item.freeWith && !!profile?.owned.includes(item.freeWith);
}

// ---------- real-money gem packs and tips (paid through Discord) ----------
// The prices live in the Discord Developer Portal (one consumable SKU each); SHOP_SKUS in .env
// links each id here to its SKU. Real money buys VIP Gems only, never Gold Coins (coins are
// earned, and are what stakes rooms are played for). Bigger packs give more gems per pound/dollar
// (suggested prices £0.99 / £2.49 / £4.99 / £9.99). The ids stay pack-1..4 so the SKUs carry over.
export const COIN_PACKS = [
  { id: 'pack-1', gems: 100, name: 'Pouch of gems' },
  { id: 'pack-2', gems: 220, name: 'Bag of gems', bonus: 10 },
  { id: 'pack-3', gems: 600, name: 'Chest of gems', bonus: 20 },
  { id: 'pack-4', gems: 1300, name: 'Vault of gems', bonus: 30 },
];
export const GEM_PACKS = COIN_PACKS;
// "Buy me a coffee": fixed tips through Discord (any amount goes through TIP_URL instead).
export const TIPS = [
  { id: 'coffee-1', name: 'Small coffee', icon: '☕' },
];
// (coffee-2 and coffee-3, a large coffee and coffee and cake, were planned; their ids stay free)
// The Battle Pass: a monthly subscription SKU (shared/pass.js). Never consumed: the server reads
// when the current period ends, and the premium lane is open until then.
export const PASS_SKU_ID = 'pass';
// The Starter Pack: once per player, ever (a Durable SKU in Discord, so Discord also sells it only
// once). Gems, coins and an item no one can get any other way.
export const STARTER = { id: 'starter', name: 'Starter Pack', gems: 300, coins: 500, item: 'dice-jade' };
// A player's first gem pack gives double gems (not the Starter Pack, which is its own deal)
export const FIRST_PACK_BONUS = 2;
export const PAID_ITEMS = Object.fromEntries([
  ...COIN_PACKS.map((p) => [p.id, { ...p, kind: 'gems' }]),
  ...TIPS.map((t) => [t.id, { ...t, kind: 'tip' }]),
  [PASS_SKU_ID, { id: PASS_SKU_ID, name: 'Battle Pass', kind: 'pass' }],
  [STARTER.id, { ...STARTER, kind: 'starter' }],
]);

// Shop items new in the latest update: tagged "New" in the shop until the player has looked at
// them (on each device). Change this list with each update that adds items; items added later
// than a player's first visit are tagged automatically anyway.
export const NEW_ITEMS = new Set(['token-wood', 'token-two-tone', 'token-dotted', 'token-marble', 'emote-pack-tabby', 'emote-pack-calico', 'emote-pack-kitty', 'emote-pack-toshi', 'emote-pack-hamster', 'frame-sakura', 'frame-kitty', 'frame-galaxy', 'frame-lava', 'frame-skulls', 'frame-void', 'frame-frost', 'frame-synth', 'frame-clock', 'frame-grove', 'frame-coral', 'frame-pirate', 'frame-fluff', 'frame-jester', 'frame-candy-cane', 'frame-velvet', 'frame-pharaoh', 'frame-porthole', 'frame-bat', 'frame-prism', 'frame-angel', 'frame-dragon', 'frame-rank-1', 'frame-rank-2', 'frame-rank-3', 'frame-gold', 'frame-flame', 'emote-buffcat', 'emote-eatingchips', 'emote-cozykitten', 'emote-wadafak', 'emote-cathello', 'token-dino', 'board-crystal', 'emote-blepcat', 'token-sakura', 'dice-sakura', 'token-robot', 'token-penguin', 'token-ufo', 'token-dragon', 'dice-bubble', 'dice-slime', 'dice-robot', 'dice-ghost', 'dice-duck', 'dice-snowball', 'dice-comet', 'dice-alien', 'dice-dragon', 'taunt-bonk', 'taunt-bye', 'taunt-chicken', 'taunt-violin', 'taunt-clown', 'taunt-l', 'taunt-ggez', 'taunt-skill', 'taunt-cackle', 'taunt-fireworks', 'board-desert', 'board-sakura', 'board-arcade', 'board-haunted', 'board-swamp', 'board-factory', 'board-space', 'board-lair', 'token-woodland-grove', 'dice-woodland-grove', 'board-woodland-grove', 'token-street-playground', 'dice-street-playground', 'board-street-playground', 'token-space-odyssey', 'dice-space-odyssey', 'board-space-odyssey', 'token-pharaohs-oasis', 'dice-pharaohs-oasis', 'board-pharaohs-oasis', 'token-mystic-alchemy', 'dice-mystic-alchemy', 'board-mystic-alchemy', 'token-christmas-holiday', 'dice-christmas-holiday', 'board-christmas-holiday', 'token-turtle-lotus', 'dice-turtle-lotus', 'board-turtle-lotus', 'token-pirates-cove', 'dice-pirates-cove', 'board-pirates-cove', 'token-celestial-olympus', 'dice-celestial-olympus', 'board-celestial-olympus', 'token-steampunk-workshop', 'dice-steampunk-workshop', 'board-steampunk-workshop']);
