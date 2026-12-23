// Tokens that level up: play games against people with one on, and it unlocks better looks.
// Looks only, never an advantage. `games` is how many it takes; `look` is what gets drawn
// (PAWN_STYLES in client/draw-tokens.js), and the first level is the token itself.
// A look is never an item: it can't be owned, bought or equipped on its own.
export const TOKEN_LEVELS = {
  'token-football': [
    { name: 'Striker', games: 0, look: 'token-football' },
    { name: 'Captain', games: 15, look: 'token-football-2' },
    { name: 'Champion', games: 40, look: 'token-football-3' },
  ],
};

// How many levels of a token this player has unlocked (1 at the start; 0: it has no levels)
export function tokenLevel(profile, id) {
  const games = profile?.uses?.[id] || 0;
  return (TOKEN_LEVELS[id] || []).filter((l) => games >= l.games).length;
}

// The level they wear: the one they picked, or else the newest
export function wornLevel(profile, id) {
  const max = tokenLevel(profile, id);
  return Math.min(profile?.looks?.[id] || max, max);
}

// What to draw for a token this player has on
export const lookOf = (profile, id) => TOKEN_LEVELS[id]?.[wornLevel(profile, id) - 1]?.look || id;
