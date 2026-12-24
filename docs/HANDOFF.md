# Handover notes

Newest entry first. Whoever finishes a piece of work adds an entry: date, who, branch, what
changed (item ids), and anything half-done. Rules for agents: see `AGENTS.md`.


## 24 Dec 2026, Claude: shields hold the whole token (`claude/project-thread-85b9ke`)

- A shield was one size for every token, so stands, rings, swords and wings stuck out. `tokenCircle` (`client/draw-tokens.js`) now
  measures the circle each token needs, all its animation frames included, and `shieldFit` (`client/draw-board.js`) makes the globe
  that big. New tokens need nothing extra. The few that would need a very wide globe (Dragon, Samurai) shrink a little inside it.
- The coloured ring under a shielded token is 0.8 of its size (`SHIELD_RING`), so it stays inside too. `cut` is gone from `art.shield`.
- Client only, no restart. Checked in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: Constellation dice and tokens with zodiac animals (`claude/project-thread-85b9ke`)

- `token-constellation` and `dice-constellation` (ids unchanged) show each colour's own animal, painted by Gemini: red Aries the ram,
  green Taurus the bull, yellow Leo, blue Cancer, purple Scorpio, orange Sagittarius (same signs as the board's star charts).
- Token: `token_<colour>_anim.webp`, 30 frames at 100 ms, movement made by Gemini ("Animate this image into a GIF"): ram, bull, lion,
  crab, scorpion and archer each have their own, while the stars of their constellation light up.
  The old glass pawn with its ring (`TOKEN_FX.starRing`) is gone. Dice: a folder for each colour, `legendary/constellation_dice_<colour>`;
  `ownEdge` keeps the navy and gold edges for every colour.
- The dice's shop text (`perk` in `shared/shop.js`) is new, so one server restart. Checked in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: Bot Neko plays with slime (`claude/project-thread-85b9ke`)

- `BOT_LOOKS` in `server/room.js`: Bot Neko has `token-slime` and `dice-slime`. The board stays each player's own choice.
- Server change: one restart.

## 23 Dec 2026, Claude: a shining gold name for Battle Pass holders (`claude/project-thread-85b9ke`)

- `.gold-name` in `client/style.css` (`goldName()` in `client/main.js`): a metal gradient in the letters, a glint every few
  seconds and two small sparkles. Deep gold in the beige chats, bright gold on dark panels. Used in both chats, the inbox and
  the profile card. Only the last few chat messages move; still with "reduce motion" on.
- Client only, no restart. Checked in a desktop browser with a sample page, not in Discord.

## 23 Dec 2026, Claude: all 33 boards painted, each with its own shield (`claude/project-thread-85b9ke`)

- Every board theme has `art.kit`: a folder in `client/public/bundles/boards/<kit>/` with the painted yards and squares (one per
  player colour), floor, safe square, medallion for the middle, and `shield` (a glass globe with a rim made for that board).
- `client/draw-board.js` (`kitPic`, `drawKitYard`, `drawTile`) and `client/renderer.js` draw them. Until a picture has loaded,
  and in colour-blind mode, the yards and coloured squares are drawn in code as before.
- On the 6 player board only the middle of the yard is used, cut to a circle, because the yards there are triangles.
- Replacing a picture under the same name: browsers may keep the old one, so use a new folder name (`kit`).
- Each board keeps its one moving effect (snow, petals, embers...). Neon, Ocean, Lava and Dojo had a drifting floor, which the
  painting replaces; they now have a light sweep, bubbles, embers and a cyan sheen (`fxRgb`).
- Client only, no restart. Checked by eye in a desktop browser on 4 and 6 player boards, not in Discord.

## 23 Dec 2026, Claude: every other dice painted, Epic and Legendary (`claude/project-thread-85b9ke`)

- All remaining Epic and Legendary dice are painted squares with script-made dots, and roll as the round `soft` cube. Their old
  props (crown, wings, eyes on stalks, flames, bobble hat) are gone.
- `dice-neon` has a folder per player colour (`bundles/epic/neon_dice_<colour>`, `colours` in DICE_STYLES).
- Legendary dice have `live: 'glow' | 'glint'`: `die_live.webp` holds the bright parts of the frame, and `livingLight` in
  `client/draw-dice.js` passes a calm wave of light over them. It replaces the sparkles (`sparks`).
- `DIE_FIX` versions raised for every folder whose dice art changed under the same file name.
- Client only, no restart. Checked by eye in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: painted Emerald and Bubble dice, richer Ruby (`claude/project-thread-85b9ke`)

- `dice-emerald` (`bundles/rare/emerald`): straight step cuts, gold dots. `dice-bubble` (`bundles/rare/bubble`): soap film
  rim, deep blue dots (they were white). `dice-ruby`: facets all the way into the middle. All five Rare dice are painted now.
- Client only, no restart. Checked by eye in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: painted Candy dice (`claude/project-thread-85b9ke`)

- `dice-candy` is painted (`bundles/rare/candy`): a candy cane frame round a peppermint swirl, glossy dots in six candy
  colours. The wrapper ends at its sides are gone: a Rare dice keeps the plain cube shape.
- Client only, no restart. Checked by eye in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: painted Ice dice (`claude/project-thread-85b9ke`)

- `dice-ice` is painted (`bundles/rare/ice`): a block of ice with a ring of frost crystals, crystal planes and cracks inside (all painted),
  dark blue dots. The icicles under it are gone: a Rare dice keeps the plain cube shape.
- Client only, no restart. Checked by eye in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: painted Ruby dice (`claude/project-thread-85b9ke`)

- `dice-ruby` is painted (`bundles/rare/ruby`): a cut gem with a ring of facets round a flat table, white dots. First Rare
  dice. Its corner flash is gone, but the `flash` prop stays in the code because Jade and Emerald still use it.
- Client only, no restart. Checked by eye in a desktop browser, not in Discord.

## 23 Dec 2026, Claude: painted Wood and Midnight dice (`claude/project-thread-85b9ke`)

- `dice-wood` is painted (`bundles/common/wood`), a plain varnished cube like the Classic. Its sprout is gone: Common dice
  have nothing sticking out.
- `dice-midnight` too (`bundles/common/midnight`), without its moon. `dim` in DICE_STYLES: the shadow colour on its
  rolling sides, lighter than `shade`, so bright dots on a dark dice stay clear. All three Common dice are done; Rare next.

## 23 Dec 2026, Claude: painted Classic dice (`claude/project-thread-85b9ke`)

- `dice-classic` (everyone's default) is painted: `bundles/common/classic`, made like the Cat, without parts (`die_props`
  isn't there and isn't asked for). It rolls as the soft cube. Sides seen almost edge-on fade out for all painted dice.
- Arsonild's plan: dice from Common upwards (Classic, Wood, Midnight, then the five Rare). Common dice are plain cubes.

## 23 Dec 2026, Claude: animated UFO token (`claude/project-thread-85b9ke`)

- `token-ufo` is a picture token (`bundles/legendary/ufo`, 48 frames in rows of 12, a 4 s loop): Arsonild's saucer over the
  Rocket's podium. The hover, the lamps running round the rim, the beam and the blink are painted by script.
- `fly: true` (UFO and Rocket): above 1.6 r of lift, `token_<colour>_fly.webp` is drawn, without the podium, so the stone
  doesn't fly along when the UFO abducts a piece or the Rocket blasts off. Hops between squares stay below that.
- The old drawn UFO and its `saucer` effect are gone. Script: the project's `ludo-ufo/build.py`.

## 23 Dec 2026, Claude: animated Rocket token (`claude/project-thread-85b9ke`)

- `token-rocket` is a picture token (`bundles/legendary/rocket`, 46 frames in rows of 12): the engine idles, then the
  rocket hops off its podium, hovers and lands, about 6 s in all (`rocketOrder`). One Gemini still, split into rocket and
  podium by script; the flame and the movement are painted by script (no video). No smoke or sparkles, on purpose.
- The old drawn rocket and its `thrust` effect are gone. Script: the project's `ludo-rocket/build.py`.

## 23 Dec 2026, Claude: animated Dragon token (`claude/project-thread-85b9ke`)

- `token-dragon` is a picture token now (`bundles/legendary/dragon`, 53 frames in rows of 11), cut from a Gemini video
  by script: it sits, beats its wings once, breathes fire once, about 9.5 s in all (`dragonOrder`). The flame is drawn
  at 62% of its length so it stays about one square long. Five colours are recoloured from red; purple has silver
  horns, belly and claws instead of gold, on purpose (a purple dragon with gold horns looks like Spyro): keep that.
- The old drawing, its aura and embers, and `tokens/dragon-*.webp` are gone. A picture token whose `shape` has no
  drawing falls back to the plain pawn until its picture loads (`test/draw-tokens.test.js` checks every token).
- Script and source video: the project's `ludo-dragon/` folder.

## 23 Dec 2026, Claude: painted dice, Cat, Rubber Duck, Slime (`claude/project-thread-85b9ke`)

- `dice-cat` is painted (`bundles/epic/cat/die_*.webp`): one empty front view by Gemini, cut up by script; the
  paw print dots of all six sides are added by script. `die_props` holds what sticks out (ears, tail,
  whiskers), drawn behind the dice by `propPicture`; `ownProps` shows it on the
  waiting "?" dice too and turns it with the rolling cube (`spinProps`).
  `soft` gives it a rolling cube with round edges and one outline (`drawSoftCube`), so it looks like the
  resting picture; `side_1..6` are its sides, fading out at the rim.
  `dice-duck` and `dice-slime` are done the same way; its beak and tuft lie over the dice (`propsOver`, `over`). `parts` says
  where each piece sits on the rolling cube.
  The other dice drawn in code are to follow one at a time.

## 23 Dec 2026, Claude: new Samurai token (`claude/project-thread-85b9ke`)
- `token-samurai` is a warrior with a katana (`bundles/legendary/samurai`), 38 frames in
  rows of 13 (`cols`), shown in the order `order` gives: 5 seconds on guard (light on the blade,
  sash streaming), then a sweep of the sword cut out of a Gemini video. Colours by script. New shop text in all
  languages. `client/public/tokens/samurai-*.webp` are unused now.
- The shop's Featured and Starter Pack pictures are drawn at the size they're shown (were blurry).
- The turn line in the panel (`#turn-text`) keeps a fixed height during a game, so the chat beside
  it no longer shrinks and grows every turn. Player cards in one line (left column on PCs, phone
  strip) follow the turn order; two to a row, they follow the board. Admin/Dev badges are smaller and never wrap.

## 23 Dec 2026, Claude: tokens that level up, Football first (`claude/project-thread-85b9ke`)
- `shared/token-levels.js`: a token can have levels, each a new look after a number of games
  against people finished with it on. `token-football`: Striker, Captain (15), Champion (40).
- A look (`token-football-2`, `-3`) is only a drawing in `PAWN_STYLES`, never an item: profiles
  keep the item id in `equipped`, games in `uses` and an earlier look they picked in `looks`. The
  room sends everyone the look. To add a level to another token: its pictures, a `PAWN_STYLES`
  line, a line in `TOKEN_LEVELS`, and the level's name in `tools/i18n/extra-keys.json`.

## 23 Dec 2026, Claude: Sakura, Football and Dino tokens redrawn (`claude/project-thread-85b9ke`)
- `token-sakura` (one doll, on the dark stone podium) and `token-football` (a striker in mid-kick
  for every colour, `bundles/epic/football`; was a different object per colour). New shop text for
  Football in all languages. `client/public/tokens/football-*.webp` are no longer used.
- `token-dino` (`bundles/epic/dino`) is a different dinosaur for each colour: triceratops, T. rex,
  long-neck, stegosaurus, ankylosaurus, pterodactyl (red, green, yellow, blue, orange, purple).
  All six pictures share one frame, so the podiums line up. `tokens/dino-*.webp` are unused now.

## 23 Dec 2026, Claude: new Royal token (`claude/project-thread-85b9ke`)
- `token-crown` is a crown floating over a velvet cushion (`bundles/legendary/royal`), 20 frames of
  110 ms: the crown bobs, a glint crosses it and the tassels swing. Gemini painted one still red
  picture; the movement and the other colours are made by script. The gold glitter is off.

## 23 Dec 2026, Claude: rarity follows looks (`claude/project-thread-85b9ke`)
- The owner's rule: Common is the basic model with a small change, Rare is changed more but still
  the basic model, Epic is a different shape and theme, Legendary has animation and effects.
- New Common tokens: `token-wood`, `token-two-tone`, `token-dotted` (100c), `token-marble` (120c).
- Woodland Grove, Street Playground, Space Odyssey and Pharaoh's Oasis (token, dice, board) are
  Epic now: 190 / 190 / 210 gems. Their pictures stay in `bundles/common|rare/`. Owners keep them.
- Wood and Midnight dice (120c) and boards (150c) are Common now.

## 23 Dec 2026, Claude: Epic redo, twelve tokens (`claude/project-thread-85b9ke`)
- `token-cat`, `token-duck`, `token-ghost` and `token-slime` are painted pictures now, in all 6
  colours (`bundles/epic/cat|rubber_duck|ghost|slime`). `plain: true` in `PAWN_STYLES`: these have
  no glow or aura files. The drawn shapes show until the pictures load.
- `token-checker`, `token-robot`, `token-penguin` (`bundles/epic/checker|robot|penguin`) and
  `token-turtle-lotus` likewise. The turtle's splash and square glow are gone, so its
  `token_glow.webp` and `vfx_aura.webp` are no longer used.
- `token-mystic-alchemy` (a potion), `token-christmas-holiday` (one nutcracker for every colour,
  was a different figure per colour) and `token-pirates-cove` (a parrot, was an anchor) likewise:
  no more frozen swirls, and their `token_glow.webp` and `vfx_aura.webp` are no longer used.
- `token-neon` is an arcade machine with neon tubes (`bundles/epic/neon`), was a glowing pawn.
- Still to redo: the Epic dice, boards and frames.

## 23 Dec 2026, Claude: four Common and Rare tokens redrawn (`claude/project-thread-85b9ke`)
- New still art in all 6 colours for `token-woodland-grove`, `token-street-playground`,
  `token-space-odyssey` and `token-pharaohs-oasis`: the painted swirls, sparkles and glow are gone
  and the player's colour covers more of each piece. Gemini painted the red ones; the rest are
  recoloured by script. The bottle cap is drawn a little smaller (`TOKEN_SIZE`).
- `token-star`, `token-gem` and `token-candy` are pictures now too (`bundles/rare/star|gem|candy`):
  still pawns, with a big star, crystal or lollipop on top. The drawn ones show until they load.
- Replaces the branch `claude/street-playground-clean`, which was never merged.

## 23 Dec 2026, Claude: clockwork on the Steampunk Workshop token (`claude/project-thread-85b9ke`)
- `token-steampunk-workshop`: 16 painted frames (170 ms each) in all 6 colours: the
  key and gear turn, the eyes and furnace glow. No steam (the owner's choice). Gemini painted the
  red robot; the gear was redrawn by script so it turns exactly one tooth a loop.
- The star sparkle is off for this token, as on Celestial Olympus.

## 23 Dec 2026, Claude: moving fire on the Celestial Olympus token (`claude/project-thread-85b9ke`)
- `token-celestial-olympus`: new art in all 6 colours, with 8 painted frames of fire each
  (`token_<colour>_anim.webp`, frames side by side). The still `token_<colour>.webp` is frame 7,
  and shows on Low graphics and until the strip loads. The red frames came from Gemini; the other
  colours are recoloured from them.
- To animate another bundle token: add its strips and `frames: n` in `PAWN_STYLES`.

## 2026-11-30 — `antigravity/animated-stickers`
- Replaced 5 static `calico` stickers (`joy`, `dizzy`, `sob`, `fuming`, `party`) with `256×256` multi-frame animated WebPs (< 60 KB each) built directly from the `origin/main` originals so dark-brown outlines, shading, and transparent backgrounds match the rest of the pack, with >= 8 px margin on all sides and fixed head/body/collar/bell placement.
- Removed `anim` from those 5 entries in `shared/shop.js` (keeping CSS `[data-anim]` off) and added `loading="lazy"` / `decoding="async"` in `client/item-view.js`.
- Verified `npm run build` and `npm test` (306/306 passing).

## 30 Nov 2026, Antigravity: fix chat translation caching, layout, and detection (`antigravity/fix-translations`)
- Client (`client/main.js`, `client/style.css`):
  - Fixed room / channel / language cache collisions where `translations` keyed only by
    `${scope}:${id}` could display an old room's or old language's translation under a new
    message (`room:1` across rooms, switching Settings chat language or language channels). Cache
    keys now include room code / language channel, target language, and original message text, plus
    pending race checks in `onTranslated()`.
  - Fixed `openRatePop()` and `onTranslated()` error recovery splitting `dataset.tr` on `:` (which
    broke `dm:<friendId>:<msgId>` feedback).
  - Separated `.tr-out` into `.tr-text` and a clean wrapped `.tr-meta` row (`Translated from …`,
    `Rate`, `Undo`) so metadata no longer runs inline into the translated sentence or indents when
    wrapping.
- Server (`server/translate.js`, `server/room.js`, `server/index.js`):
  - Upgraded routing to DeepL (with dynamic unbilled `context` carrying up to 3 prior chat lines
    from `chatContext()` plus XML `<x>` whole-sentence sticker continuity) → Azure (covers
    Albanian `sq` and other non-DeepL languages) → Nemotron 3.5 Super 120B
    (`nvidia/nemotron-3.5-super-vl-120b-a12b`, `enable_thinking: false`, `NVIDIA_TRANSLATE_MODEL`)
    → Riva → Google → MyMemory.
  - Separated confident language detection from blind UI-language `hint` fallbacks so DeepL/Azure
    auto-detect instead of locking `source_lang` on wrong-language guesses (and expanded `ENGLISH`
    vocabulary + Azure tie-breaking so plain English from non-English users isn't forced to their
    UI language).
  - Keyed server translation cache by `${hint}|${to}|${text}` so short ambiguous words (e.g. `Main`)
    stay isolated per speaker language.
  - Applied `plainIndonesian` + local Indonesian/English detection even without NVIDIA/Azure keys,
    expanded Indonesian chat slang (`maen`, `klo`, `kalo`, `hrs`, `nyerah`, `gpp`, keeping `'W'`),
    passed `plain` to Google too, applied `DETECT_ALIAS` (`ms` -> `id`) to fallback responses,
    recorded `lang` on room chat messages (`Room.say`), and expanded supported source language
    detection beyond the 37 UI/Riva languages (`SOURCE_LANGS` including Albanian `sq`, `NON_DEEPL_SRC`
    skip so Azure/Google translate unsupported DeepL source languages cleanly, and `langInMine`
    display in `client/main.js` so non-37 detections aren't discarded as `"Already in English"`).
- Verified with `npm run build`, `npm test` (305/305 passing, including new regression tests in
  `test/lobbychat.test.js`), and headless Edge checks on desktop and 390px mobile (Indonesian +
  Albanian live translations, 0 console errors). Note: pre-existing `npm run smoke` fails at
  `scripts/smoke-browser.mjs:162` (`7 !== 8`) due to earlier commit `ff36917` removing the Sets
  shop tab.

## 29 Nov 2026, Antigravity: remake 6 taunt voices with Gemini TTS Puck (`antigravity/taunt-puck`)
- Branch: `antigravity/taunt-puck` (sound-only, no code changes).
- Remade 6 MP3s in `art/incoming/sounds/` using Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice
  with `speech_metadata`; plus `Kore`/`Charon` layered crowd for fireworks) + `numpy` SFX +
  `ffmpeg` (`silenceremove`, `loudnorm`): mono, 44.1 kHz, 96 kbps, ~-16 LUFS, peaks <= -1 dB,
  17.2–27.9 KB each. Notes in `art/incoming/NOTES.md`.
- Item ids: `taunt-bonk` (1.60 s), `taunt-chicken` (1.41 s), `taunt-clown` (1.59 s),
  `taunt-l` (1.68 s), `taunt-cackle` (1.96 s), `taunt-fireworks` (2.32 s).
- Left `taunt-violin`, `taunt-bye`, `taunt-ggez-v2`, and `taunt-skill-v2` untouched.
- Ready for Claude to review, move to `client/public/sounds/`, and update timings/credits.

## 29 Nov 2026, Antigravity: remake taunt-bye (`antigravity/taunt-bye`)
- Branch: `antigravity/taunt-bye` (sound-only, no code changes).
- Remade `art/incoming/sounds/taunt-bye.mp3` (item id: `taunt-bye`): clear cheeky sing-song
  "Bye-byeee!" via Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice, ~0.95 s, gentle +7% pitch)
  followed cleanly by a quieter descending slide whistle (no overlap, 1.72 s total, 20.9 KB,
  mono 44.1 kHz 96 kbps MP3, -16.65 LUFS, TP -1.11 dB). Notes in `art/incoming/NOTES.md`.
- Ready for Claude to review, move to `client/public/sounds/taunt-bye.mp3`, and update timings/credits.

## 29 Nov 2026, Antigravity: taunt voice sound effects (`antigravity/taunt-voices`)
- Branch: `antigravity/taunt-voices` (sound-only, no code changes).
- Added 10 original cartoon voice & SFX MP3s (mono, 44.1 kHz, 96 kbps, ~-16 LUFS, TP < -1 dB,
  silence-trimmed, 9.5–27.3 KB each) in `art/incoming/sounds/` with notes in `art/incoming/NOTES.md`.
- Item ids: `taunt-bonk`, `taunt-bye`, `taunt-chicken`, `taunt-violin`, `taunt-clown`, `taunt-l`,
  `taunt-ggez`, `taunt-skill`, `taunt-cackle`, `taunt-fireworks`.
- Ready for Claude to review, move to `client/public/sounds/`, and wire into `sounds.json`.

## 29 Nov 2026, Claude: clean bundle art (effects move into code)
- Bundle tokens and 3D dice are being redrawn WITHOUT painted-in effects (no sparkles, swirls,
  splashes, steam, flames): the game will draw effects itself, for Epic and Legendary only.
- Gemini sheets: 4 tokens side by side (red, green, blue, yellow) on solid magenta #FF00FF, plus
  the 3D die. `python3 tools/sprites/clean_tokens.py sheet.png out/` cuts them out, makes orange
  and purple, and sizes them to 156x220. Fix the die's pips by hand if needed (three different
  faces; opposite faces add up to 7).
- Done: Steampunk Workshop (tokens + die_iso, right face fixed to 6). The waiting dice now shows
  a set's die_iso on its own instead of inside a flat face.
- Done: Constellation (token-constellation, dice-constellation; Legendary, replaces the code-drawn
  one, same ids so owners keep it): pictures in bundles/legendary/constellation. Effects are
  pieces the code moves: ring_back/ring_front (the gold ring, flat, split in half) orbit the pawn
  (TOKEN_FX.starRing), vfx_aura (zodiac ring) turns under a token you can move. Effect pictures
  come from Gemini on BLACK; objects on magenta.
- Removed: the "mini explosion" picture on captures (vfx_capture) for every set: owner found it cheap.
- To do: the other 9 sets' tokens and die_iso; Epic/Legendary effects for them.

## 26 Nov 2026, Claude: state of `main` (live on ludo.commontern.com)
- Translation: DeepL → Azure → NVIDIA Riva → Google → MyMemory, with Indonesian slang rewriting
  and player ratings ("Rate" on a translation; 3 matching suggestions become the translation).
  Keys live only in the VM's `.env`.
- Every purchase goes through the Stripe checkout link (web store); Discord's own purchase
  window is only a fallback if Stripe is switched off. Gifting is removed.
- All In rooms show in the main room list with an ALL IN tag.
- Design pass: crown Pass icon, line icons in buttons (`client/icons.js`), rarity rings on shop
  cards, calmer chat, toasts clear of buttons, phone game screen with a player strip under the
  board and the tutorial docked at the bottom.
- Antigravity (merged): redrawn taunt cards, painted icons (crown/gift/pass/scroll/trophy),
  monthly leaderboard frames (`frame-month-1..3`), 10 new bundles (token/dice/board/set each:
  woodland-grove, street-playground, space-odyssey, pharaohs-oasis, mystic-alchemy,
  christmas-holiday, turtle-lotus, pirates-cove, celestial-olympus, steampunk-workshop).
- To do (art): the shop previews for the Woodland Grove, Street Playground, Space Odyssey and
  Pharaoh's Oasis tokens are small and dark; redraw them bigger and brighter.
- To do (owner): Starter Pack needs a Discord Durable SKU (`starter:<id>` in `SHOP_SKUS`) and a
  Stripe price (`starter:price_…` in `STRIPE_PRICES`).

## 27 Nov 2026, Claude: reverted Antigravity's reworked existing VFX pack (owner's call)
- The owner didn't like the overhauled original sprites, so commit 4ec7d39 is reverted: Classic,
  Neon, Dino, Samurai, Football, Crown, Dragon and Constellation are back to their original look,
  with the original frames, stickers, icons and textures. The 3 dice it added (football, crystal,
  samurai) are gone. One player (1211649569352450090) had bought all three (830 gems); refund is up to the owner.
- Kept: wide bundle tokens fit in shop cards (7df0788).
- Antigravity: don't reapply that pack. The 10 Carbon bundles (VFX remake) are unaffected.

## 26 Nov 2026 (evening), Claude: reviewed and shipped Antigravity's reworked existing VFX pack
- Antigravity's commit 4ec7d39 (made in the owner's local copy, not pushed) was brought over, reviewed and deployed.
- Classic (everyone's default), Neon, Dino, Samurai, Football, Crown, Dragon, Constellation tokens, dice
  and boards now use painted 6-colour bundles with safe zones, shielded tokens and glow.
  Legendary dice lost their animated props (dragon wings, crown) for painted faces.
- New dice: dice-football, dice-crystal (Crystal set now has 3 items), dice-samurai. Prices in band.
- Fixed: the die gem icon had been replaced by a pink crystal; restored the jade die gem.
- Fixed: wide bundle tokens (bottle caps) overlapped in shop cards; now sized to fit.
- Note: icons/pass.webp has "VIP" baked in (AGENTS.md says no words in images).

## 26 Nov 2026, Claude: bundle VFX remake (live)
- New art for all 10 bundles from Antigravity (VFX + safe zones + shields). Prices unchanged
  (its notes said 1,500 coins; the price bands in AGENTS.md win).
- Board (bundle boards): star squares use `safe_zone_neutral` with `safe_zone_aura` glow; start
  squares use `safe_zone_<colour>` (orange/purple made from yellow/blue). `art.bundle` in skins.js.
- Tokens (bundle tokens): own shield on safe squares (`token_shield_back/front`, pops up), turning
  `vfx_aura` round a token you can move, `vfx_capture` burst when it captures (game and Try it).
  Code: `drawBundleShield`, `drawBundleAura`, `bundleCaptureArt` in client/draw-tokens.js.
- Not used: `token_<colour>_shielded.webp` and `token_shield.webp` (the layered shield covers all
  six colours and animates). Shop previews of bundle tokens drawn bigger.

---

## Older notes (25 Nov 2026)

## Live on ludo.commontern.com (branch `main`)
- Chat translation: NVIDIA Nemotron 3.5 Lightning checks the language, Riva Translate translates
  (with four Ludo example phrases in each of 37 languages), Google then MyMemory if NVIDIA is busy.
  Key: `NVIDIA_API_KEY` in the VM's `.env` (same key as Scottbott).
- Chat language setting (Settings → Language → Chat language): 37 languages.
- Phones: pop-ups start below Discord's bar; Settings tabs fit narrow phones.
- Chats (in game, Global, language, DMs): beige, picture + name above a bubble in the player's
  colour, Translate chip outside the bubble, times between gaps, Arabic reads right to left.

## Ready but NOT live (branch `shop-v3`)
Everything above, plus:
- **New gem prices**: Epic 150–250, Legendary 400–600 gems; Battle Pass premium lane 380 gems.
- **Shop front page (Featured tab)**: featured Legendary (changes every 3 days), Starter Pack card,
  today's 3 deals (−30%), limited items this week, two bundles.
- **Limited items**: in the shop one week at a time ("⏳ Back soon" otherwise; the server refuses).
- **Starter Pack** (£1.99, once per player): 300 gems, 500 coins, Jade dice (only in the pack).
- **First gem pack doubled**, shown in the gem store and the web store.
- **Can't afford something**: the gem store opens and highlights the pack that covers it.
- **"≈ £…" under gem prices**, from Discord's prices (only shows inside Discord).
- **All In** scores 1.5× for losses as well as wins (trading wins no longer farms the board).
- **House fee**: 5% of stakes pots from 200 coins, at most 250 per game (coins leave the game).
- **Leaderboard footer** warns that from 1 December it ranks coins won in public stakes rooms.
- **DM safety** (from the audit): DMs only to real players, at most 10 new chats with strangers a day.
- 262 tests pass; checked on PC and phones, in English, German and Arabic.

## Before deploying `shop-v3`
1. Discord Developer Portal → Monetization → new **Durable** SKU "Starter Pack", £1.99.
   Add `starter:<SKU id>` to `SHOP_SKUS` in the VM's `.env`. (Until then the Starter Pack card
   simply doesn't show.)
2. Optional, for the web store: a £1.99 Stripe price, added as `starter:price_…` to `STRIPE_PRICES`.
3. Deploy: merge `shop-v3` into `main` (it is `main` plus the commits above), push, then on the VM
   `cd ~/ludo-activity && bash scripts/deploy.sh`. The server restarts; open games carry over.

## Numbers worth knowing
- Pot split by place: 2p 100 · 3p 70/30 · 4p 60/30/10 · 5p 50/25/15/10 · 6p 45/25/15/10/5.
- The fee lives in `shared/shop.js` (`POT_FEE`, `POT_FEE_MIN`, `POT_FEE_MAX`); set `POT_FEE = 0`
  to turn it off.
