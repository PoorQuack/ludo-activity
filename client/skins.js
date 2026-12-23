// How the shop's board themes and dice look. Token skins are drawn in renderer.js.
//
// Each board theme has its own six player colours, tuned to sit well on that board.
// Pawns, bases, home columns, the dice glow and the side panel all use them, so
// everything on one board matches.

export const BOARD_THEMES = {
  // art.shield: what wraps a token standing on a safe square (renderer.js SHIELDS)
  'board-classic': {
    // Safe squares stand out: a warm gold tile, a darker ring and a big outlined star
    art: {
      kit: 'classic', // painted: yards, floor, tiles, middle and shield (bundles/boards/classic)
      shield: { kind: 'picture', src: '/bundles/boards/classic/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 220, 120, 0.45)' },
      mark: 'star', markSize: 0.34,
    },
    bg: '#e9e2d3', // shows between the squares
    cell: '#fbf8f1',
    safe: '#fbdc85',
    star: '#a8690a',
    baseInner: '#fbf8f1',
    players: { red: '#d24d47', green: '#2f9467', yellow: '#e2a92a', blue: '#3a68c8', purple: '#7e57bd', orange: '#dd7433' },
  },
  // Every board is painted: art.kit names its folder in bundles/boards (yards, floor, squares, middle,
  // shield; see drawKitYard in draw-board.js). The textures below draw the yards while those pictures
  // load, and in colour-blind mode.
  //
  // The textured themes all work the same way (see art in renderer.js): a surface texture under
  // the board shows through the grout and through each base's "window", a second copy of it
  // is blended over that (art.under), and the squares and bases get their own textures (art.tex).
  //
  // ONE moving effect per board: something that floats over it (art.fx: mist, dust, sprinkles, fireflies, snow, paw prints, blown sand, petals, falling
  // pixels, a golden sheen, the stars).
  // Stars are the Constellation board's alone.
  'board-midnight': {
    // Moonlight on dark slate: charcoal squares with a silver edge, crescent moons on the safe
    // squares and a moonlit patch in every yard. Its one effect: mist drifting across the board.
    // (No stars here: the night sky belongs to the Constellation board.)
    art: {
      kit: 'midnight', // painted: yards, floor, tiles, middle and shield (bundles/boards/midnight)
      shield: { kind: 'picture', src: '/bundles/boards/midnight/shield.webp', R: 170, cut: 143, glow: 'rgba(150, 190, 255, 0.45)' },
      base: 'moonlit', frame: ['#2b3048', '#c3cbe6', 0.3], panel: 'moonlit',
      tex: {
        base: { src: '/textures/midnight-slate.jpg', size: 5, blend: 'soft-light', alpha: 0.4 },
        tile: { src: '/textures/midnight-slate.jpg', size: 3, blend: 'multiply', alpha: 0.9 },
      },
      tile: 'slate', mark: 'moon', markSize: 0.3,
      fx: 'mist', fxCount: 6,
    },
    bg: '#0d0f18',
    cell: '#454a60',
    safe: '#6a7093',
    star: '#f1f3ff',
    baseInner: '#1b1e2c',
    players: { red: '#e2645f', green: '#43bd86', yellow: '#e8bd4c', blue: '#5c8be8', purple: '#a283ea', orange: '#ea8f4f' },
  },
  'board-dojo': {
    // Battle Pass Season 1: a cyber samurai's dojo in carbon and steel. Its one effect: a band of
    // cyan light gliding across.
    art: {
      kit: 'dojo', // painted: yards, floor, tiles, middle and shield (bundles/boards/dojo)
      shield: { kind: 'picture', src: '/bundles/boards/dojo/shield.webp', R: 170, cut: 143, glow: 'rgba(90, 220, 255, 0.5)' },
      base: 'outline', frame: ['#22e3ff', '#b84dff', 0.16], panel: 'window',
      tex: {
        tile: { src: '/textures/samurai-tile.jpg', size: 2, blend: 'screen', alpha: 0.85 },
      },
      tile: 'neon', mark: 'star', fx: 'sheen', fxRgb: '90, 220, 255',
      pins: 'ring', decor: 'neon',
    },
    bg: '#0a0c14',
    cell: '#1d2233',
    safe: '#2a2350',
    star: '#22e3ff',
    baseInner: '#0e111b',
    players: { red: '#ff4d5e', green: '#33e39a', yellow: '#ffd84a', blue: '#3fb4ff', purple: '#c060ff', orange: '#ff913a' },
  },
  'board-pitch': {
    // Battle Pass Season 1: a striped pitch with chalk-white squares
    art: {
      kit: 'pitch', // painted: yards, floor, tiles, middle and shield (bundles/boards/pitch)
      shield: { kind: 'picture', src: '/bundles/boards/pitch/shield.webp', R: 170, cut: 143, glow: 'rgba(230, 255, 230, 0.45)' },
      base: 'solid', frame: ['#ffffff', '#e8f5e0', 0.3],
      tex: {
        base: { src: '/textures/football-surface.jpg', size: 5, blend: 'multiply', alpha: 0.35 },
      },
      tile: 'gloss', mark: 'star',
      pins: 'recess',
    },
    bg: '#2f7d2a',
    cell: '#f7fbf3',
    safe: '#c9ecb7',
    star: '#2f7d2a',
    baseInner: '#e9f6e1',
    players: { red: '#d9433b', green: '#1f8f4a', yellow: '#e2b52b', blue: '#2f6fcf', purple: '#7d4fc4', orange: '#e57a2a' },
  },
  'board-wood': {
    // A walnut board with pale maple squares, inlaid bases
    art: {
      kit: 'wood', // painted: yards, floor, tiles, middle and shield (bundles/boards/wood)
      shield: { kind: 'picture', src: '/bundles/boards/wood/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 190, 110, 0.45)' },
      base: 'inlay', frame: ['#3a200c', '#8a5a2c', 0.4],
      tex: {
        base: { src: '/textures/wood-maple.jpg', size: 6, blend: 'multiply', alpha: 0.5 },
        tile: { src: '/textures/wood-maple.jpg', size: 4, blend: 'multiply', alpha: 0.9 },
        panel: { src: '/textures/wood-maple.jpg', size: 5 },
      },
      tile: 'gloss', mark: 'star', fx: 'dust', fxCount: 18,
      pins: 'recess', decor: 'wood',
    },
    bg: '#4a2a12',
    cell: '#fff6e6',
    safe: '#f2cf8f',
    star: '#7f5220',
    baseInner: '#f5e7cd',
    players: { red: '#a8432f', green: '#4b7a3a', yellow: '#c48c22', blue: '#395c84', purple: '#6c4a7c', orange: '#b5622a' },
  },
  'board-candy': {
    // Painted (art.kit: yards, tiles, middle and shield in bundles/boards/candy): icing and
    // candy cane yards on marbled fondant, caramel hearts for the safe squares
    art: {
      kit: 'candy', frame: ['#ff8fb8', '#ffffff', 0.32],
      tile: 'gloss', mark: 'heart', fx: 'sprinkles', fxCount: 22, decor: 'candy',
      shield: { kind: 'picture', src: '/bundles/boards/candy/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 140, 190, 0.45)' },
    },
    bg: '#ebaac6',
    cell: '#fff8fb',
    safe: '#f9d48c',
    star: '#d97aa6',
    baseInner: '#fffafc',
    players: { red: '#ee7486', green: '#4fbf95', yellow: '#f2bf57', blue: '#6c98ee', purple: '#b087ec', orange: '#f3965f' },
  },
  'board-neon': {
    // Neon tubes on black glass. Its one effect: a band of light sweeping down
    art: {
      kit: 'neon', // painted: yards, floor, tiles, middle and shield (bundles/boards/neon)
      shield: { kind: 'picture', src: '/bundles/boards/neon/shield.webp', R: 170, cut: 143, glow: 'rgba(90, 230, 255, 0.45)' },
      base: 'outline', frame: ['#ff2fd1', '#2ef2ff', 0.14], panel: 'window',
      tex: {
        tile: { src: '/textures/neon-tarmac.jpg', size: 3, blend: 'multiply', alpha: 1 },
      },
      tile: 'neon', mark: 'star', fx: 'scan',
      pins: 'ring', decor: 'neon',
    },
    bg: '#07070d',
    cell: '#24263a',
    safe: '#2c2860',
    star: '#8d84ff',
    baseInner: '#0c0d15',
    players: { red: '#ff4d6d', green: '#2ef29a', yellow: '#ffe04a', blue: '#3db2ff', purple: '#c35cff', orange: '#ff8e3a' },
  },
  // bg2 (optional): the board glows from this colour in the middle out to bg at the edges
  'board-ocean': {
    // Each base is a lagoon in a coral reef; sandy tiles. Its one effect: bubbles rising
    art: {
      kit: 'ocean', // painted: yards, floor, tiles, middle and shield (bundles/boards/ocean)
      shield: { kind: 'picture', src: '/bundles/boards/ocean/shield.webp', R: 170, cut: 143, glow: 'rgba(120, 230, 240, 0.45)' },
      base: 'solid', frame: ['#e9d3a1', '#fff2cf', 0.36], panel: 'window',
      tex: {
        base: { src: '/textures/ocean-water.jpg', size: 5, blend: 'soft-light', alpha: 0.32 },
        tile: { src: '/textures/ocean-sand.jpg', size: 3.2, blend: 'multiply', alpha: 0.55 },
      },
      mark: 'starfish', markSize: 0.32,
      fx: 'bubbles', fxCount: 14, pins: 'islet', decor: 'ocean',
    },
    bg: '#0d4a6b',
    bg2: '#1f8db5',
    cell: '#f6ecd2',
    safe: '#bfeaf5',
    star: '#ff7a59',
    baseInner: '#eaf7fb',
    players: { red: '#f0605a', green: '#1fb38a', yellow: '#f5c33b', blue: '#2f6fd6', purple: '#8b6fe0', orange: '#f08a3e' },
  },
  'board-forest': {
    // A mossy clearing in each base, stepping-stone squares, sunlight drifting through the leaves
    art: {
      kit: 'forest', // painted: yards, floor, tiles, middle and shield (bundles/boards/forest)
      shield: { kind: 'picture', src: '/bundles/boards/forest/shield.webp', R: 170, cut: 143, glow: 'rgba(190, 240, 130, 0.45)' },
      base: 'solid', frame: ['#3b2a16', '#8a6a3a', 0.38], panel: 'window',
      tex: {
        base: { src: '/textures/forest-moss.jpg', size: 5, blend: 'soft-light', alpha: 0.5 },
        tile: { src: '/textures/forest-stone.jpg', size: 3.4, blend: 'multiply', alpha: 0.85 },
      },
      tile: 'moss', mark: 'leaf', fx: 'fireflies', fxCount: 16,
      pins: 'stump', decor: 'forest',
    },
    bg: '#263f23',
    cell: '#f4f2e6',
    safe: '#dcebb0',
    star: '#5d7d22',
    baseInner: '#f3f7e6',
    players: { red: '#c94f3d', green: '#3a8a40', yellow: '#d6a425', blue: '#3d6ea8', purple: '#7a5aa6', orange: '#d07a32' },
  },
  'board-ice': {
    // Looking down into deep cracked ice; snowy squares; snow falling
    art: {
      kit: 'ice', // painted: yards, floor, tiles, middle and shield (bundles/boards/ice)
      shield: { kind: 'picture', src: '/bundles/boards/ice/shield.webp', R: 170, cut: 143, glow: 'rgba(150, 220, 255, 0.45)' },
      base: 'frosted', frame: ['#ffffff', '#9fd4f0', 0.32], panel: 'window',
      tex: {
        base: { src: '/textures/ice-snow.jpg', size: 5, blend: 'soft-light', alpha: 0.6 },
        tile: { src: '/textures/ice-snow.jpg', size: 3.2, blend: 'multiply', alpha: 0.8 },
      },
      tile: 'frost', mark: 'snowflake', fx: 'snow', fxCount: 40,
      pins: 'crystal', decor: 'ice',
    },
    bg: '#78badf',
    cell: '#f2faff',
    safe: '#bfe7fb',
    star: '#4aa3cf',
    baseInner: '#fbfeff',
    players: { red: '#e2566a', green: '#25a585', yellow: '#e3ad1f', blue: '#3a74d8', purple: '#8a6be0', orange: '#ec8a46' },
  },
  'board-lava': {
    // Molten lava glowing between basalt squares. Its one effect: a few embers rising
    art: {
      kit: 'lava', // painted: yards, floor, tiles, middle and shield (bundles/boards/lava)
      shield: { kind: 'picture', src: '/bundles/boards/lava/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 130, 40, 0.45)' },
      base: 'rock', frame: ['#2a120a', '#ff7a2a', 0.3], panel: 'window',
      tex: {
        base: { src: '/textures/lava-basalt.jpg', size: 4, blend: 'overlay', alpha: 0.8 },
        tile: { src: '/textures/lava-basalt.jpg', size: 3, blend: 'multiply', alpha: 1 },
      },
      tile: 'stone', mark: 'flame', markSize: 0.3, fx: 'embers', fxCount: 14,
      pins: 'slab', decor: 'lava',
    },
    bg: '#2a0c05',
    cell: '#6a5d58',
    safe: '#8a5a3a',
    star: '#ffb347',
    baseInner: '#211310',
    players: { red: '#ff4a3d', green: '#48d18a', yellow: '#ffc83a', blue: '#4f8dff', purple: '#c06bff', orange: '#ff7b2a' },
  },
  // Warm and cosy: knitted squares whose stitches follow the route, felt bases with a fluffy
  // cushion for the pins, a paw print, a ball of yarn and claw scratches in the corners
  'board-cat': {
    art: {
      kit: 'cat', // painted: yards, floor, tiles, middle and shield (bundles/boards/cat)
      shield: { kind: 'picture', src: '/bundles/boards/cat/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 190, 170, 0.45)' },
      base: 'cushion', baseLight: 0.14, stitch: '#3a2010', frame: ['#b9784a', '#f3c79c', 0.3],
      panel: 'fluffy', pins: 'dents', decor: 'cat', center: 'stitched',
      tex: {
        base: { src: '/textures/cat-linen.jpg', size: 4, blend: 'multiply', alpha: 0.55 },
        panel: { src: '/textures/cat-linen.jpg', size: 3 },
      },
      tile: 'knit', mark: 'paw', fx: 'paws', fxColor: '#8a5a3c', fxCount: 18,
    },
    bg: '#b98a5e',
    cell: '#f2e6d4',
    safe: '#ecc9a2',
    star: '#a8683e',
    baseInner: '#f7ecdc',
    players: { red: '#d9665c', green: '#5fae7a', yellow: '#e8b84a', blue: '#6a8fd0', purple: '#a57fcc', orange: '#e88f55' },
  },
  'board-desert': {
    // Sandstone squares on blown sand; a water hole for every pin; cactus in the corners.
    // Its one effect: sand streaking past on the wind.
    art: {
      kit: 'desert', // painted: yards, floor, tiles, middle and shield (bundles/boards/desert)
      shield: { kind: 'picture', src: '/bundles/boards/desert/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 215, 120, 0.45)' },
      base: 'solid', frame: ['#8a5a2a', '#f6dc9a', 0.3], panel: 'window',
      tex: {
        base: { src: '/textures/ocean-sand.jpg', size: 5, blend: 'soft-light', alpha: 0.55 },
        tile: { src: '/textures/ocean-sand.jpg', size: 3, blend: 'multiply', alpha: 0.45 },
      },
      tile: 'sandstone', mark: 'star', fx: 'sand', fxCount: 26,
      pins: 'oasis', decor: 'desert',
    },
    bg: '#c79a55',
    cell: '#f7e6bd',
    safe: '#f0b866',
    star: '#a85a1a',
    baseInner: '#f3dca6',
    players: { red: '#d9553f', green: '#3f9a6a', yellow: '#e6a52a', blue: '#3d7fc4', purple: '#8a5fc0', orange: '#e07a34' },
  },
  'board-sakura': {
    // Pale wood under cherry blossom: a flower for every pin, twigs in bloom in the corners.
    // Its one effect: petals drifting down.
    art: {
      kit: 'sakura', // painted: yards, floor, tiles, middle and shield (bundles/boards/sakura)
      shield: { kind: 'picture', src: '/bundles/boards/sakura/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 140, 185, 0.45)' },
      base: 'solid', frame: ['#f29ab8', '#ffffff', 0.32],
      tex: {
        base: { src: '/textures/candy-icing.jpg', size: 5, blend: 'soft-light', alpha: 0.5 },
        tile: { src: '/textures/wood-maple.jpg', size: 3.5, blend: 'multiply', alpha: 0.35 },
      },
      tile: 'gloss', mark: 'heart', fx: 'petals', fxCount: 20,
      // Golden-hour lighting (scene.js): trees, dappled shade, light shafts, bloom. With it off
      // (Settings) the board is the plain one, with the `fx` petals.
      scene: 'golden',
      pins: 'blossom', decor: 'sakura',
      // a pink glass globe with petals on the glass (painted; draw-board.js picture shields)
    },
    bg: '#e5a4ba',
    cell: '#fff6f8',
    safe: '#ffb9cf',
    star: '#d6497a',
    baseInner: '#fff3f6',
    players: { red: '#e0566e', green: '#4aa77d', yellow: '#e9b23c', blue: '#5a86dc', purple: '#a274dc', orange: '#ee8a52' },
  },
  'board-arcade': {
    // An old arcade screen: pixel-bevelled squares, pixel pads, an invader in every corner.
    // Its one effect: pixels falling, a row at a time.
    art: {
      kit: 'arcade', // painted: yards, floor, tiles, middle and shield (bundles/boards/arcade)
      shield: { kind: 'picture', src: '/bundles/boards/arcade/shield.webp', R: 170, cut: 143, glow: 'rgba(80, 230, 255, 0.45)' },
      base: 'solid', frame: ['#0c0c1c', '#2ef2ff', 0.2],
      tile: 'pixel', mark: 'star', fx: 'blocks', fxCount: 18,
      pins: 'pad', decor: 'arcade',
    },
    bg: '#0c0c1c',
    cell: '#34346a',
    safe: '#6a4fd0',
    star: '#ffe04a',
    baseInner: '#15152e',
    players: { red: '#ff4a5e', green: '#3fe08a', yellow: '#ffd23f', blue: '#4f9dff', purple: '#b96bff', orange: '#ff8a3d' },
  },
  'board-haunted': {
    // A graveyard at night: worn slate, headstones in the corners, a ghost in the middle.
    // Its one effect: will-o'-the-wisps rising.
    art: {
      kit: 'haunted', // painted: yards, floor, tiles, middle and shield (bundles/boards/haunted)
      shield: { kind: 'picture', src: '/bundles/boards/haunted/shield.webp', R: 170, cut: 143, glow: 'rgba(120, 240, 160, 0.45)' },
      base: 'moonlit', frame: ['#2a2140', '#b9b0ff', 0.3], panel: 'moonlit',
      tex: {
        base: { src: '/textures/midnight-slate.jpg', size: 5, blend: 'soft-light', alpha: 0.5 },
        tile: { src: '/textures/forest-stone.jpg', size: 3.2, blend: 'multiply', alpha: 0.85 },
      },
      tile: 'slate', mark: 'moon', markSize: 0.3, fx: 'wisps', fxCount: 12,
      pins: 'slab', decor: 'grave',
    },
    bg: '#15101f',
    cell: '#6f6a86',
    safe: '#8f86c9',
    star: '#eafff0',
    baseInner: '#1d1730',
    players: { red: '#e0607a', green: '#4fd09a', yellow: '#e8c04c', blue: '#6c8cf0', purple: '#b07bff', orange: '#f0935a' },
  },
  'board-swamp': {
    // Mossy stones in green water: a lily pad for every pin, a pool of goo in the middle.
    // Its one effect: bubbles rising.
    art: {
      kit: 'swamp', // painted: yards, floor, tiles, middle and shield (bundles/boards/swamp)
      shield: { kind: 'picture', src: '/bundles/boards/swamp/shield.webp', R: 170, cut: 143, glow: 'rgba(130, 240, 140, 0.45)' },
      base: 'solid', frame: ['#2f5a2a', '#b8f26a', 0.3], panel: 'window',
      tex: {
        base: { src: '/textures/forest-moss.jpg', size: 5, blend: 'soft-light', alpha: 0.6 },
        tile: { src: '/textures/forest-stone.jpg', size: 3.4, blend: 'multiply', alpha: 0.9 },
      },
      tile: 'moss', mark: 'leaf', fx: 'bubbles', fxCount: 20,
      pins: 'lily', decor: 'forest',
    },
    bg: '#1f3a1c',
    cell: '#c9d8a8',
    safe: '#9fcf6a',
    star: '#2f6b2a',
    baseInner: '#274a22',
    players: { red: '#d9564a', green: '#3fae6a', yellow: '#e0b52e', blue: '#3f84c9', purple: '#9060c9', orange: '#e0803a' },
  },
  'board-factory': {
    // A factory floor: steel plates, a cog for every pin, circuit traces in the corners.
    // Its one effect: a scanner sweeping down the board.
    art: {
      kit: 'factory', // painted: yards, floor, tiles, middle and shield (bundles/boards/factory)
      shield: { kind: 'picture', src: '/bundles/boards/factory/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 200, 80, 0.45)' },
      base: 'solid', frame: ['#2a3140', '#ffd23f', 0.24],
      tex: {
        base: { src: '/textures/neon-tarmac.jpg', size: 5, blend: 'soft-light', alpha: 0.5 },
        tile: { src: '/textures/neon-tarmac.jpg', size: 3, blend: 'multiply', alpha: 0.5 },
      },
      tile: 'pixel', mark: 'star', fx: 'scan',
      pins: 'gear', decor: 'neon',
    },
    bg: '#1b2233',
    cell: '#aab4c6',
    safe: '#ffd23f',
    star: '#1b2233',
    baseInner: '#232c40',
    players: { red: '#e0514a', green: '#3fb07a', yellow: '#e6b02a', blue: '#3f7fd9', purple: '#8f63d9', orange: '#e6813a' },
  },
  'board-space': {
    // Deep space: dark plates, landing rings for the pins, a ringed planet in the middle and
    // little ones in the corners. Its one effect: asteroids tumbling past.
    art: {
      kit: 'space', // painted: yards, floor, tiles, middle and shield (bundles/boards/space)
      shield: { kind: 'picture', src: '/bundles/boards/space/shield.webp', R: 170, cut: 143, glow: 'rgba(170, 110, 255, 0.5)' },
      base: 'celestial', frame: ['#1b2040', '#8fb6ff', 0.26],
      tile: 'slate', mark: 'star', fx: 'asteroids', fxCount: 12,
      pins: 'ring', decor: 'planet',
    },
    bg: '#070914',
    cell: '#2b3358',
    safe: '#4a58a8',
    star: '#ffe9a8',
    baseInner: '#0c1024',
    players: { red: '#ff5a66', green: '#3fe09a', yellow: '#ffd23f', blue: '#5c9dff', purple: '#b97bff', orange: '#ff914a' },
  },
  'board-lair': {
    // A dragon's lair: basalt over molten rock, the pins on gold medallions, heaps of coins in
    // the corners. Its one effect: embers rising.
    art: {
      kit: 'lair', // painted: yards, floor, tiles, middle and shield (bundles/boards/lair)
      shield: { kind: 'picture', src: '/bundles/boards/lair/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 160, 50, 0.5)' },
      base: 'rock', frame: ['#2a120a', '#ffd23f', 0.3], panel: 'window',
      tex: {
        base: { src: '/textures/lava-basalt.jpg', size: 4, blend: 'overlay', alpha: 0.8 },
        tile: { src: '/textures/lava-basalt.jpg', size: 3, blend: 'multiply', alpha: 1 },
      },
      tile: 'stone', mark: 'flame', markSize: 0.3, fx: 'embers', fxCount: 22,
      pins: 'medal', decor: 'hoard',
    },
    bg: '#1a0a06',
    cell: '#7a6a5a',
    safe: '#b98a2a',
    star: '#ffe14d',
    baseInner: '#1c100c',
    players: { red: '#ff4a3d', green: '#48d18a', yellow: '#ffc83a', blue: '#4f8dff', purple: '#c06bff', orange: '#ff7b2a' },
  },
  'board-royal': {
    // Purple velvet and white marble, gold everywhere
    art: {
      kit: 'royal', // painted: yards, floor, tiles, middle and shield (bundles/boards/royal)
      shield: { kind: 'picture', src: '/bundles/boards/royal/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 215, 110, 0.5)' },
      base: 'frame', frame: ['#b8860b', '#ffe9a0', 0.32],
      tex: {
        base: { src: '/textures/royal-velvet.jpg', size: 5, blend: 'soft-light', alpha: 0.6 },
        tile: { src: '/textures/royal-marble.jpg', size: 4, blend: 'multiply', alpha: 1 },
        panel: { src: '/textures/royal-velvet.jpg', size: 5 },
      },
      patternColor: 'rgba(255, 228, 150, 0.22)', patternSize: 0.2, patternSpin: 0,
      tile: 'gilded', mark: 'crown', emblemAlpha: 0.3, emblemColor: '#e9c35a', fx: 'sheen',
      pins: 'medal', decor: 'royal',
    },
    bg: '#25114a',
    cell: '#ffffff',
    safe: '#f3dc95',
    star: '#c9971c',
    baseInner: '#3a2068',
    players: { red: '#c8364a', green: '#23875f', yellow: '#dfa923', blue: '#3159b8', purple: '#7d3fb8', orange: '#d66a2a' },
  },
  'board-crystal': {
    // A jeweller's board: dark marble veined with gold, black squares cut like gems, and each
    // yard a slab of its own stone's colour in a gold frame. The pins wait on gems cut the way
    // that stone usually is (a ruby for red, an emerald for green, a sapphire for blue…: see
    // YARD_GEMS), a marquise sits at every corner of the frame, rough stones spill over the
    // board's corners, and a diamond shines in the middle. Its one effect: glints of light.
    art: {
      kit: 'crystal', // painted: yards, floor, tiles, middle and shield (bundles/boards/crystal)
      shield: { kind: 'picture', src: '/bundles/boards/crystal/shield.webp', R: 170, cut: 143, glow: 'rgba(190, 140, 255, 0.45)' },
      base: 'jewel', panel: 'jewel', center: 'jewel', frame: ['#7a5418', '#ffe39a', 0.3],
      tex: {
        base: { src: '/textures/crystal-gold.png', size: 6, blend: 'source-over', alpha: 0.85 },
        panel: { src: '/textures/crystal-gold.png', size: 4.5, blend: 'source-over', alpha: 0.6 },
      },
      tile: 'facet', mark: 'sparkle', markSize: 0.3, fx: 'sparkle', fxColor: '#fff6dc', fxCount: 22,
      pins: 'crystal', decor: 'jewel',
    },
    bg: '#2a2a31',
    bg2: '#3c3c46',
    cell: '#23242b',
    safe: '#6b3fd8',
    star: '#fff6dc',
    baseInner: '#120d1c',
    // ruby, emerald, topaz, sapphire, amethyst, fire opal
    players: { red: '#e8193f', green: '#14b866', yellow: '#f7bb1c', blue: '#2f66f0', purple: '#9447f2', orange: '#ff6a1c' },
  },
  // A night sky in gold lines. Each base is a window onto the stars holding its player's
  // constellation (Aries, Taurus, Cancer, Leo…), whose brightest stars are where the tokens wait.
  'board-constellation': {
    art: {
      kit: 'constellation', // painted: yards, floor, tiles, middle and shield (bundles/boards/constellation)
      shield: { kind: 'picture', src: '/bundles/boards/constellation/shield.webp', R: 170, cut: 143, glow: 'rgba(130, 190, 255, 0.5)' },
      base: 'celestial', frame: ['#8a6a24', '#f3d98a', 0.22], panel: 'window', windowRim: '#e2bf6a', pins: 'constellation',
      tile: 'celestial', mark: 'sparkle', markSize: 0.3, fx: 'cosmos', fxColor: '#fff3c4', fxCount: 26,
      decor: 'cosmos',
    },
    bg: '#070a26',
    cell: 'rgba(12, 16, 56, 0.62)',
    safe: 'rgba(120, 92, 30, 0.72)',
    star: '#ffe08a',
    baseInner: '#0b0f30',
    players: { red: '#e8475f', green: '#2fbf7a', yellow: '#f2c14e', blue: '#4f8ff0', purple: '#a674f0', orange: '#f08a3e' },
  },
  // 10 Carbon cosmetic bundle boards
  'board-woodland-grove': {
    art: {
      kit: 'woodland-grove', // painted: yards, floor, tiles, middle and shield (bundles/boards/woodland-grove)
      shield: { kind: 'picture', src: '/bundles/boards/woodland-grove/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 225, 120, 0.45)' },
      base: 'solid', frame: ['#3b2a16', '#8BC34A', 0.35], panel: 'window',
      tilePath: '/bundles/common/woodland_grove/tile_path.webp',
      bundle: 'common/woodland_grove',
      tileSafe: '/bundles/common/woodland_grove/tile_safe.webp',
      tile: 'gloss', mark: 'leaf', pins: 'stump',
    },
    bg: '#2c3d1e',
    cell: '#c9a679',
    safe: '#9b7b4e',
    star: '#5a3a18',
    baseInner: '#f1ecd9',
    players: { red: '#cf4838', green: '#459648', yellow: '#dca829', blue: '#3b73b8', purple: '#815cb2', orange: '#d97b32' },
  },
  'board-street-playground': {
    art: {
      kit: 'street-playground', // painted: yards, floor, tiles, middle and shield (bundles/boards/street-playground)
      shield: { kind: 'picture', src: '/bundles/boards/street-playground/shield.webp', R: 170, cut: 143, glow: 'rgba(90, 230, 255, 0.45)' },
      base: 'solid', frame: ['#2a3038', '#90CAF9', 0.3], panel: 'window',
      tilePath: '/bundles/common/street_playground/tile_path.webp',
      bundle: 'common/street_playground',
      tileSafe: '/bundles/common/street_playground/tile_safe.webp',
      tile: 'gloss', mark: 'star', pins: 'recess',
    },
    bg: '#262b33',
    cell: '#4a525e',
    safe: '#677487',
    star: '#d7ebff',
    baseInner: '#1e2228',
    players: { red: '#e04f47', green: '#38b56c', yellow: '#f0c035', blue: '#4287f5', purple: '#9b6bf2', orange: '#f28a38' },
  },
  'board-space-odyssey': {
    art: {
      kit: 'space-odyssey', // painted: yards, floor, tiles, middle and shield (bundles/boards/space-odyssey)
      shield: { kind: 'picture', src: '/bundles/boards/space-odyssey/shield.webp', R: 170, cut: 143, glow: 'rgba(130, 210, 255, 0.45)' },
      base: 'outline', frame: ['#1c2838', '#00E5FF', 0.25], panel: 'window',
      tilePath: '/bundles/rare/space_odyssey/tile_path.webp',
      bundle: 'rare/space_odyssey',
      tileSafe: '/bundles/rare/space_odyssey/tile_safe.webp',
      tile: 'neon', mark: 'star', pins: 'recess',
    },
    bg: '#1c212b',
    cell: '#5c6678',
    safe: '#2f6ea6',
    star: '#00E5FF',
    baseInner: '#141922',
    players: { red: '#ff4f62', green: '#2ce08e', yellow: '#ffd447', blue: '#2ea8ff', purple: '#b36dff', orange: '#ff8a3d' },
  },
  'board-pharaohs-oasis': {
    art: {
      kit: 'pharaohs-oasis', // painted: yards, floor, tiles, middle and shield (bundles/boards/pharaohs-oasis)
      shield: { kind: 'picture', src: '/bundles/boards/pharaohs-oasis/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 210, 100, 0.45)' },
      base: 'inlay', frame: ['#7a531a', '#FFD54F', 0.36], panel: 'window',
      tilePath: '/bundles/rare/pharaohs_oasis/tile_path.webp',
      bundle: 'rare/pharaohs_oasis',
      tileSafe: '/bundles/rare/pharaohs_oasis/tile_safe.webp',
      tile: 'sandstone', mark: 'star', pins: 'gold',
    },
    bg: '#a87d3a',
    cell: '#e6c88e',
    safe: '#d4a652',
    star: '#6e4212',
    baseInner: '#f4e4bd',
    players: { red: '#d63e38', green: '#299968', yellow: '#e8ad25', blue: '#2e68c4', purple: '#8452be', orange: '#df782e' },
  },
  'board-mystic-alchemy': {
    art: {
      kit: 'mystic-alchemy', // painted: yards, floor, tiles, middle and shield (bundles/boards/mystic-alchemy)
      shield: { kind: 'picture', src: '/bundles/boards/mystic-alchemy/shield.webp', R: 170, cut: 143, glow: 'rgba(120, 240, 170, 0.45)' },
      base: 'outline', frame: ['#2a2038', '#CE93D8', 0.25], panel: 'window',
      tilePath: '/bundles/epic/mystic_alchemy/tile_path.webp',
      bundle: 'epic/mystic_alchemy',
      tileSafe: '/bundles/epic/mystic_alchemy/tile_safe.webp',
      tile: 'slate', mark: 'sparkle', pins: 'gold',
    },
    bg: '#1c1828',
    cell: '#39334d',
    safe: '#5e3c82',
    star: '#e5b8ff',
    baseInner: '#151120',
    players: { red: '#eb4968', green: '#35d18c', yellow: '#f5c747', blue: '#4a90f5', purple: '#b975ff', orange: '#f58947' },
  },
  'board-christmas-holiday': {
    art: {
      kit: 'christmas-holiday', // painted: yards, floor, tiles, middle and shield (bundles/boards/christmas-holiday)
      shield: { kind: 'picture', src: '/bundles/boards/christmas-holiday/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 220, 130, 0.45)' },
      base: 'solid', frame: ['#154a29', '#FFCA28', 0.34], panel: 'window',
      tilePath: '/bundles/epic/christmas_holiday/tile_path.webp',
      bundle: 'epic/christmas_holiday',
      tileSafe: '/bundles/epic/christmas_holiday/tile_safe.webp',
      tile: 'frost', mark: 'snowflake', fx: 'snow', fxCount: 24, pins: 'cookie',
    },
    bg: '#134224',
    cell: '#f5f2eb',
    safe: '#e8d7b7',
    star: '#c72c3b',
    baseInner: '#faf5ec',
    players: { red: '#d93844', green: '#249451', yellow: '#e6b235', blue: '#3e7bd6', purple: '#8c5cc4', orange: '#e07c38' },
  },
  'board-turtle-lotus': {
    art: {
      kit: 'turtle-lotus', // painted: yards, floor, tiles, middle and shield (bundles/boards/turtle-lotus)
      shield: { kind: 'picture', src: '/bundles/boards/turtle-lotus/shield.webp', R: 170, cut: 143, glow: 'rgba(140, 240, 190, 0.45)' },
      base: 'solid', frame: ['#165e54', '#7de0d2', 0.34], panel: 'window',
      tilePath: '/bundles/epic/turtle_lotus/tile_path.webp',
      bundle: 'epic/turtle_lotus',
      tileSafe: '/bundles/epic/turtle_lotus/tile_safe.webp',
      tile: 'gloss', mark: 'leaf', pins: 'lily',
    },
    bg: '#125046',
    cell: '#5eb59a',
    safe: '#f4b3c8',
    star: '#166b5d',
    baseInner: '#dff5ef',
    players: { red: '#df5555', green: '#299c6d', yellow: '#e3b034', blue: '#3c78d0', purple: '#8a62c4', orange: '#e38042' },
  },
  'board-pirates-cove': {
    art: {
      kit: 'pirates-cove', // painted: yards, floor, tiles, middle and shield (bundles/boards/pirates-cove)
      shield: { kind: 'picture', src: '/bundles/boards/pirates-cove/shield.webp', R: 170, cut: 143, glow: 'rgba(110, 235, 225, 0.45)' },
      base: 'inlay', frame: ['#4a2c16', '#FFB300', 0.35], panel: 'window',
      tilePath: '/bundles/epic/pirates_cove/tile_path.webp',
      bundle: 'epic/pirates_cove',
      tileSafe: '/bundles/epic/pirates_cove/tile_safe.webp',
      tile: 'gloss', mark: 'starfish', pins: 'islet',
    },
    bg: '#593b22',
    cell: '#8f623d',
    safe: '#e8c488',
    star: '#472811',
    baseInner: '#f0dfbe',
    players: { red: '#cf423a', green: '#35945e', yellow: '#e3ad29', blue: '#366ebd', purple: '#7e55b5', orange: '#d9762e' },
  },
  'board-celestial-olympus': {
    art: {
      kit: 'celestial-olympus', // painted: yards, floor, tiles, middle and shield (bundles/boards/celestial-olympus)
      shield: { kind: 'picture', src: '/bundles/boards/celestial-olympus/shield.webp', R: 170, cut: 143, glow: 'rgba(255, 224, 130, 0.55)' },
      base: 'inlay', frame: ['#b88a28', '#fff5d0', 0.3], panel: 'window',
      tilePath: '/bundles/legendary/celestial_olympus/tile_path.webp',
      bundle: 'legendary/celestial_olympus',
      tileSafe: '/bundles/legendary/celestial_olympus/tile_safe.webp',
      tile: 'gilded', mark: 'sparkle', fx: 'sparkle', fxColor: '#ffe082', fxCount: 18, pins: 'gold',
    },
    bg: '#e8e0cf',
    cell: '#f9f6ee',
    safe: '#fae3a2',
    star: '#b37a10',
    baseInner: '#fdfaf2',
    players: { red: '#d93848', green: '#249c64', yellow: '#e6ae1e', blue: '#2e6ad6', purple: '#8854cc', orange: '#e6782a' },
  },
  'board-steampunk-workshop': {
    art: {
      kit: 'steampunk-workshop', // painted: yards, floor, tiles, middle and shield (bundles/boards/steampunk-workshop)
      shield: { kind: 'picture', src: '/bundles/boards/steampunk-workshop/shield.webp', R: 170, cut: 143, glow: 'rgba(90, 230, 220, 0.5)' },
      base: 'inlay', frame: ['#3b2416', '#FF8A65', 0.28], panel: 'window',
      tilePath: '/bundles/legendary/steampunk_workshop/tile_path.webp',
      bundle: 'legendary/steampunk_workshop',
      tileSafe: '/bundles/legendary/steampunk_workshop/tile_safe.webp',
      tile: 'stone', mark: 'flame', fx: 'embers', fxCount: 16, pins: 'gold',
    },
    bg: '#2b241f',
    cell: '#8c6949',
    safe: '#d47c48',
    star: '#ffd08a',
    baseInner: '#1f1a17',
    players: { red: '#e0483a', green: '#38a86b', yellow: '#f0b835', blue: '#4282d6', purple: '#9b64c9', orange: '#f07c38' },
  },
};

// ---------- colour-blind modes ----------
// Each player picks one for themselves. Every board theme then uses that mode's palette, and
// every player gets a shape too, so colour is never the only way to tell players apart.
// The palettes were chosen by simulating each kind of colour blindness (Machado et al. 2009) and
// picking the six colours that stay furthest apart for it: about twice the separation of the
// usual Okabe–Ito palette for protanopia and deuteranopia, three times for tritanopia
// (tools/colorblind/palettes.py).
export const CB_MODES = {
  protanopia: { label: 'Protanopia', note: 'red-weak', colors: { red: '#822b41', green: '#63eec1', yellow: '#e6d319', blue: '#1919e6', purple: '#a17dd4', orange: '#9c5a11' } },
  deuteranopia: { label: 'Deuteranopia', note: 'green-weak', colors: { red: '#8f1e1e', green: '#63eed7', yellow: '#e6d319', blue: '#1e538f', purple: '#6e19e6', orange: '#e1a770' } },
  tritanopia: { label: 'Tritanopia', note: 'blue-yellow', colors: { red: '#e6194c', green: '#3eea47', yellow: '#eed063', blue: '#11119c', purple: '#e619dd', orange: '#82522b' } },
};
export const SHAPES = { red: 'triangle', green: 'square', yellow: 'circle', blue: 'diamond', purple: 'plus', orange: 'cross' };
export const SYMBOLS = { red: '▲', green: '■', yellow: '●', blue: '◆', purple: '✚', orange: '✖' };

const A11Y_KEY = 'ludo-a11y';
let cbMode = 'off';
try {
  const saved = JSON.parse(localStorage.getItem(A11Y_KEY) || '{}');
  if (CB_MODES[saved.mode]) cbMode = saved.mode;
  else if (saved.colorBlind === true) cbMode = 'deuteranopia'; // the old on/off switch: the most common kind
} catch {
  // storage unavailable: off
}

export function colorBlindMode() {
  return cbMode;
}

export function isColorBlind() {
  return cbMode !== 'off';
}

export function setColorBlindMode(mode) {
  cbMode = CB_MODES[mode] ? mode : 'off';
  try {
    localStorage.setItem(A11Y_KEY, JSON.stringify({ mode: cbMode }));
  } catch {
    // not saved: fine, it's only a preference
  }
}

// The colour-blind colour for a player colour name, or null when colour-blind mode is off.
export function cbColor(name) {
  return CB_MODES[cbMode]?.colors[name] || null;
}

// A player's colour on a board theme (e.g. 'red' on 'board-neon').
export function playerColor(themeId, name) {
  return cbColor(name) || (BOARD_THEMES[themeId] || BOARD_THEMES['board-classic']).players[name];
}

// How each dice looks. face/edge/pip: the base colours; art: a painting on the face (renderer.js
// DICE_ART), pips: how the spots are drawn (PIP_STYLES), outline: a glowing border,
// sparks: the Legendary dice's effect, sparkles in these colours (a few at rest, a swirl when rolled).
// prop: what sticks out of it and moves (DICE_PROPS in renderer.js): ears, flames, a crown…
export const DICE_STYLES = {
  'dice-classic': {
    bundle: 'common/classic', face: '#f2eee4', shine: '#ffffff', edge: '#c8c0af', pip: '#242429', pips: 'inset',
    soft: true, line: '#7b6350', lit: '#ffffff', shade: '#cdbba6', // painted (its rolling cube: drawSoftCube)
  },
  'dice-midnight': {
    bundle: 'common/midnight', face: '#232c78', edge: '#3b4580', pip: '#ffe28c', art: 'night', pips: 'glow',
    soft: true, line: '#0d1130', lit: '#8fa3dc', shade: '#1a2058', dim: '#8b8fae',
  },
  'dice-wood': {
    bundle: 'common/wood', face: '#cf9558', edge: '#7f5226', pip: '#3e1f0a', art: 'grain', pips: 'inset',
    soft: true, line: '#552b10', lit: '#f3cf9c', shade: '#a5622f',
  },
  // The Starter Pack's die: cut jade, the colour of Die Gems
  'dice-jade': {
    bundle: 'epic/jade', face: '#58b89c', edge: '#0b5c51', pip: '#fcfffa',
    soft: true, line: '#06352f', lit: '#c8f4e0', shade: '#1f7466', dim: '#98b4ac',
  },
  'dice-ruby': {
    bundle: 'rare/ruby', face: '#cf1b38', edge: '#6b0614', pip: '#fff4f4', pipDark: '#c9b8bb', art: 'gem', facets: ['#ff6b7f', '#d42a42', '#8c0a1f', '#5e0413'], pips: 'pearl',
    soft: true, line: '#4a0012', lit: '#ff9dab', shade: '#8d0c24', dim: '#b98a92',
  },
  // Glows in the colour of whoever is rolling (green in shop previews), and pulses.
  'dice-neon': {
    bundle: 'epic/neon_dice_green', colours: ['red', 'green', 'yellow', 'blue', 'purple', 'orange'], playerColor: true,
    face: '#23262f', edge: '#2ef29a', pip: '#61ffbd', outline: '#2ef29a', pips: 'glow',
    soft: true, line: '#05060c', lit: '#2ef29a', shade: '#0b0c14', dim: '#8a90a0',
  },
  // The crown jewels: ruby pips, a crown on top, gems in the corners, rays of light behind
  'dice-gold': {
    bundle: 'legendary/gold', face: '#d8a640', edge: '#8c6512', pip: '#c4143a', live: 'glint',
    soft: true, line: '#4a2c06', lit: '#fff0b0', shade: '#8c5e18',
  },
  'dice-ice': {
    bundle: 'rare/ice', face: '#7cc0ea', edge: '#4f96c4', pip: '#123e70', pipDark: '#0b2d4a', art: 'frost', pips: 'pearl',
    soft: true, line: '#1f5a88', lit: '#e6f8ff', shade: '#4a90c4',
  },
  'dice-candy': {
    bundle: 'rare/candy', face: '#f2809f', edge: '#e4577f', pip: '#c2185b', pipColors: ['#ff5ca8', '#3fd8a4', '#ffd23f', '#5aa8ff', '#b07bff', '#ff8a3d'], art: 'peppermint', pips: 'candy',
    soft: true, line: '#5c0c30', lit: '#ffdce6', shade: '#b32650', dim: '#c97a92',
  },
  'dice-emerald': {
    bundle: 'rare/emerald', face: '#14804f', edge: '#064a2c', pip: '#ffd86a', pipDark: '#9a6b00', art: 'stepcut', facets: ['#6ff0b0', '#1fae6e', '#08502f'], pips: 'pearl',
    soft: true, line: '#03281a', lit: '#a8f5d0', shade: '#0a4a2e', dim: '#8aa89a',
  },
  // The four corners of a Ludo board, in the Classic board's colours
  'dice-ludo': {
    bundle: 'epic/ludo', face: '#b98a4a', edge: '#cfc8b8', pip: '#542e14',
    soft: true, line: '#4a2a12', lit: '#f2dcae', shade: '#7a5228',
  },
  'dice-lava': {
    bundle: 'epic/lava', face: '#8c2a10', edge: '#ff6a2a', pip: '#ffe25c', pips: 'magma',
    soft: true, line: '#120504', lit: '#ff9a4a', shade: '#3a1008', dim: '#b08a7a',
  },
  'dice-galaxy': {
    bundle: 'epic/galaxy', face: '#4a2a94', edge: '#5b3fb0', pip: '#ffffff', pips: 'glow',
    soft: true, line: '#0a0420', lit: '#dcb8ff', shade: '#2a1466', dim: '#9a90b8',
  },
  // Painted: navy and gold with the roller's own zodiac animal in the night sky and on the frame
  // (ram, Taurus bull, lion, crab, scorpion, archer): a folder for each colour
  'dice-constellation': {
    bundle: 'legendary/constellation_dice_red', colours: ['red', 'green', 'yellow', 'blue', 'purple', 'orange'], playerColor: true, ownEdge: true,
    face: '#b98d48', edge: '#141743', pip: '#fff0c4', live: 'glint',
    soft: true, line: '#0a0c28', lit: '#f8dca0', shade: '#2a2c5a', dim: '#9498b8',
  },
  'dice-cat': {
    bundle: 'epic/cat', face: '#f5b26b', edge: '#b0641f', pip: '#5a2d0c', prop: 'painted',
    soft: true, line: '#84401a', lit: '#ffdca6', shade: '#c4662b', // its rolling cube (drawSoftCube)
    // ears, tail, whiskers: where their picture sits, and its parts on the rolling cube (spinProps)
    ownProps: true, propsAt: [-81.1, -88.5, 168.7, 160.1],
    parts: [{ side: 'left', from: 10, to: 32, z: 30 }, { side: 'right', from: -22, to: 38 }, { side: 'top', from: -43.5, to: -13.5, z: 26 }, { side: 'top', from: 13.5, to: 43.5, z: 26 }],
  },
  // Pale pink with blossom pips, a flowering twig on top, petals drifting past
  'dice-sakura': {
    bundle: 'epic/sakura', face: '#8a5540', edge: '#c98a78', pip: '#ce2668',
    soft: true, line: '#3a1220', lit: '#e0a988', shade: '#4e2a22', dim: '#d8b0b4',
  },
  'dice-bubble': {
    bundle: 'rare/bubble', face: '#b9d8f8', edge: '#2a86b0', pip: '#2254be', pipDark: '#102c80', art: 'water', pips: 'pearl',
    soft: true, line: '#2f6fa8', lit: '#ffe3f6', shade: '#8fc8e8',
  },
  'dice-slime': {
    bundle: 'epic/slime', face: '#74d63f', edge: '#2f8a26', pip: '#0e3e12', prop: 'painted',
    soft: true, line: '#1a6614', lit: '#d9ffa8', shade: '#3a9a34',
    ownProps: true, propsAt: [-86.8, -86.8, 173.6, 173.6],
    parts: [
      { side: 'left', from: -22, to: 14, hide: 0.5 }, { side: 'right', from: -5, to: 24.5, hide: 0.5 }, { side: 'top', from: -17, to: 17, z: 30, hide: 0.45 },
      { side: 'bottom', from: -42.5, to: -10, z: 36, hide: 0.68 }, { side: 'bottom', from: -4.5, to: 25, z: 36, hide: 0.68 }, { side: 'bottom', from: 28.5, to: 43, z: 36, hide: 0.68 },
    ],
  },
  'dice-robot': {
    bundle: 'epic/robot', face: '#aeb9c8', edge: '#4a5466', pip: '#6cf4ff',
    soft: true, line: '#1a2233', lit: '#ffffff', shade: '#6a7a92', dim: '#8a96a8',
  },
  'dice-ghost': {
    bundle: 'epic/ghost', face: '#cfc3f0', edge: '#8b7ad6', pip: '#5c3ebe',
    soft: true, line: '#1f0f3f', lit: '#ffffff', shade: '#9a8cd8',
  },
  'dice-duck': {
    bundle: 'epic/rubber_duck', face: '#ffd23f', edge: '#d99a1a', pip: '#8a4208', prop: 'painted',
    soft: true, line: '#924f04', lit: '#fff3b0', shade: '#e08a1e',
    ownProps: true, propsOver: true, propsAt: [-86.8, -86.8, 173.6, 173.6],
    // `over`: how far a part's root lies over the side it lands on (the beak, the tuft);
    // `least`: it never looks shorter than this when it points at you
    parts: [
      { side: 'left', from: -12, to: 32 }, { side: 'bottom', from: -42, to: -8.5, least: 0.75 }, { side: 'bottom', from: 8, to: 41, least: 0.75 },
      { side: 'top', from: -15, to: 14, z: 36, over: 5 }, { side: 'right', from: -20.5, to: 9, z: 36, over: 11, least: 0.6 },
    ],
  },
  'dice-snowball': {
    bundle: 'epic/snowball', face: '#c8403c', edge: '#a9cfe6', pip: '#26283a',
    soft: true, line: '#3f0c16', lit: '#ff9a8c', shade: '#7f1f26', dim: '#a9bdd6',
  },
  // Legendary: a lump of burning rock trailing fire
  'dice-comet': {
    bundle: 'legendary/comet', face: '#7a5a50', edge: '#ff8a2a', pip: '#ffe25a', live: 'glow',
    soft: true, line: '#0c0510', lit: '#ffb060', shade: '#2e2230', dim: '#9a90a4',
  },
  // Legendary: eyes on stalks that look about and blink, rings of light under it
  'dice-alien': {
    bundle: 'legendary/alien', face: '#6fb84e', edge: '#2a8a3a', pip: '#beff60', live: 'glow',
    soft: true, line: '#06201a', lit: '#d8f8b0', shade: '#2f6a4a', dim: '#8fa8a4',
  },
  // Legendary: horns, beating wings, smoke from its nostrils, and sparks when it rolls
  'dice-dragon': {
    bundle: 'legendary/dragon_dice', face: '#4c8a44', edge: '#17442a', pip: '#ffd440', live: 'glow',
    soft: true, line: '#0c2014', lit: '#b8d880', shade: '#1f4a2a', dim: '#a09890',
  },
  // Carbon bundle dice (6 sculpted webp faces + glow backdrop)
  'dice-woodland-grove': {
    bundle: 'common/woodland_grove', face: '#6d5a34', edge: '#465239', pip: '#fff8de',
    soft: true, line: '#1e120a', lit: '#c8a878', shade: '#3a2814', dim: '#8a9080',
  },
  'dice-street-playground': {
    bundle: 'common/street_playground', face: '#e8a33c', edge: '#4d5259', pip: '#fffffc',
    soft: true, line: '#181b22', lit: '#ffe08a', shade: '#7a4a9c', dim: '#9a98a0',
  },
  'dice-space-odyssey': {
    bundle: 'rare/space_odyssey', face: '#dfe4ee', edge: '#0a1429', pip: '#ffffff',
    soft: true, line: '#0a1126', lit: '#ffffff', shade: '#8c98b0', dim: '#8f9cb8',
  },
  'dice-pharaohs-oasis': {
    bundle: 'rare/pharaohs_oasis', face: '#cf9a34', edge: '#b8862d', pip: '#ffd652',
    soft: true, line: '#3a2208', lit: '#ffe9a0', shade: '#7e5414', dim: '#9ab0a8',
  },
  'dice-mystic-alchemy': {
    bundle: 'epic/mystic_alchemy', face: '#94703c', edge: '#261a38', pip: '#eed6ff',
    soft: true, line: '#160a2a', lit: '#e6c890', shade: '#4e3820', dim: '#a094b4',
  },
  'dice-christmas-holiday': {
    bundle: 'epic/christmas_holiday', face: '#3f6e3a', edge: '#6b131c', pip: '#ffd454',
    soft: true, line: '#22100c', lit: '#c8d890', shade: '#1e3e24', dim: '#a89890',
  },
  'dice-turtle-lotus': {
    bundle: 'epic/turtle_lotus', face: '#7d8a3e', edge: '#174739', pip: '#fafffa',
    soft: true, line: '#0c2a22', lit: '#d8dc90', shade: '#3c5a30', dim: '#8fa8a0',
  },
  'dice-pirates-cove': {
    bundle: 'epic/pirates_cove', face: '#7a5030', edge: '#332012', pip: '#ffce46',
    soft: true, line: '#1e1008', lit: '#e0b070', shade: '#3e2412', dim: '#a09080',
  },
  'dice-celestial-olympus': {
    bundle: 'legendary/celestial_olympus', face: '#e8dcc4', edge: '#966b14', pip: '#2242a0', live: 'glint',
    soft: true, line: '#5a3a0e', lit: '#ffffff', shade: '#b39a6c',
  },
  'dice-steampunk-workshop': {
    bundle: 'legendary/steampunk_workshop', face: '#a8703a', edge: '#4a2a14', pip: '#ffbe54', live: 'glow',
    soft: true, line: '#1c0e06', lit: '#f0c080', shade: '#4a2a14', dim: '#a09488',
  },
};

// How a token behaves, beyond how it looks. Used by the game and by the shop's "Try it" demo.
//  home: its own way of going back to base when it is captured (signatures.js):
//        launch (blasts off, comes down on its base) · beam (lifted away in a beam of light, set
//        down again) · warp (folds into a point of light, unfolds at base) · coins (bursts into
//        gold, re-forms at base) · fly (flies back in a high arc) · fade (melts away, drifts back
//        in) · splat (flattens into a puddle and oozes home) · bounce (hops home) · slide (shoots
//        home flat on its belly) · blink (flickers out, flickers back in)
//  ms: how long that takes (an ordinary token flies home in 650)
//  colors: its puffs and bursts
//  legend: a Legendary one. It also leaves a trail as it hops and makes a bigger burst when it
//        captures somebody.
//  win: how it celebrates winning the game (renderer.celebrate): 'lap' flies a lap of the board
//        first; the rest jump for joy in the middle
export const TOKEN_SIGNATURES = {
  'token-rocket': { legend: true, home: 'launch', ms: 1500, win: 'lap', colors: ['#ffb02e', '#ff5a1a', '#e9e6f0'] },
  'token-ufo': { legend: true, home: 'beam', ms: 1600, captureMs: 1750, win: 'lap', colors: ['#aaffe6', '#5cf2ff', '#ffffff'] },
  'token-constellation': { legend: true, home: 'warp', ms: 1200, colors: ['#fff1c2', '#bcd0ff', '#f3d98a'] },
  'token-crown': { legend: true, home: 'coins', ms: 1200, colors: ['#ffd23f', '#fff1b0', '#d9a92e'] },
  'token-dragon': { legend: true, home: 'fly', ms: 1300, win: 'lap', colors: ['#ff5a1a', '#ffb02e', '#ffe14d'] },
  // Epic: a small moment of their own
  'token-ghost': { home: 'fade', ms: 900, colors: ['#ffffff', '#d9d4ff', '#b9b0ff'] },
  'token-slime': { home: 'splat', ms: 950, colors: ['#b8f26a', '#7ed957', '#4fbf3a'] },
  'token-duck': { home: 'bounce', hops: 3, ms: 950, colors: ['#ffffff', '#ffe14d', '#ff9a2e'] },
  'token-cat': { home: 'bounce', hops: 2, ms: 750, colors: ['#f5b26b', '#fff3dc', '#b0641f'] },
  'token-checker': { home: 'bounce', hops: 5, ms: 900, colors: ['#ffffff', '#ffd23f', '#d24d47'] },
  'token-penguin': { home: 'slide', ms: 800, colors: ['#ffffff', '#dff3fc', '#9fd4f0'] },
  'token-sakura': { home: 'fade', ms: 900, colors: ['#fff3f7', '#ffb7d0', '#ff8fb6'] },
  'token-dino': { home: 'bounce', hops: 2, ms: 850, colors: ['#eaf3ff', '#cdb8ff', '#7ef0b8'] },
  'token-robot': { home: 'blink', ms: 900, colors: ['#5cf2ff', '#ffffff', '#9aa6ba'] },
  'token-neon': { home: 'blink', ms: 800, colors: ['#2ef2ff', '#ff2fd1', '#ffe04a'] },
  'token-mystic-alchemy': { home: 'warp', ms: 950, colors: ['#CE93D8', '#f3d1ff', '#9c5ad8'] },
  'token-christmas-holiday': { home: 'bounce', hops: 3, ms: 900, colors: ['#ffffff', '#ff4d5e', '#FFCA28'] },
  'token-turtle-lotus': { home: 'splat', ms: 950, colors: ['#26A69A', '#f4b3c8', '#ffffff'] },
  'token-pirates-cove': { home: 'coins', ms: 950, colors: ['#FFB300', '#ffe082', '#ffffff'] },
  'token-celestial-olympus': { legend: true, home: 'fly', ms: 1300, win: 'lap', colors: ['#FFE082', '#ffffff', '#ffb300'] },
  'token-steampunk-workshop': { legend: true, home: 'launch', ms: 1350, win: 'lap', colors: ['#FF8A65', '#ffd08a', '#b56e3a'] },
};
