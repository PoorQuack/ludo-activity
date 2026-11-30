// The owner's tools (ADMIN_IDS): moderation that lasts (mutes, bans, names reset) and the owner's
// own testing switches (free shop, hiding the DEV badge). Saved in DEV_FILE.
import fs from 'node:fs';
import path from 'node:path';

const SAVE_DELAY_MS = 500;
const FOREVER = 0; // a mute with no end

export class DevBook {
  constructor(file, { now = Date.now } = {}) {
    this.file = file;
    this.now = now;
    this.muted = {}; // userId -> { until (ms, 0 = for good), at }
    this.banned = {}; // userId -> { at }
    this.renamed = {}; // userId -> { at, was }
    this.free = {}; // ownerId -> true: everything in the shop costs 0 for them
    this.hidden = {}; // ownerId -> true: no DEV badge next to their name
    this.admins = {}; // userId -> { at }: Admins (lilac badge), the owner's helpers with fewer powers
    if (file && fs.existsSync(file)) {
      try {
        const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
        for (const k of ['muted', 'banned', 'renamed', 'free', 'hidden', 'admins']) if (doc[k] && typeof doc[k] === 'object') this[k] = doc[k];
      } catch (err) {
        console.error('dev.json unreadable, starting empty:', err.message);
      }
    }
  }

  // ----- mutes: no chat anywhere (game, Global, language, DMs) -----
  // minutes > 0: for that long; minutes < 0: for good; 0: unmute
  mute(id, minutes) {
    if (!minutes) delete this.muted[id];
    else this.muted[id] = { until: minutes < 0 ? FOREVER : this.now() + minutes * 60_000, at: this.now() };
    this.save();
  }
  mutedUntil(id) {
    const m = this.muted[id];
    if (!m) return null;
    if (m.until !== FOREVER && m.until <= this.now()) {
      delete this.muted[id];
      this.save();
      return null;
    }
    return m.until;
  }
  checkChat(id) {
    if (this.mutedUntil(id) !== null) throw new Error("You're muted and can't chat right now");
  }

  // ----- bans: can't come into the game at all -----
  ban(id, on) {
    if (on) this.banned[id] = { at: this.now() };
    else delete this.banned[id];
    this.save();
  }
  isBanned(id) {
    return !!this.banned[id];
  }

  // ----- names: a rude name shows as "Player 1234" -----
  rename(id, on, was = '') {
    if (on) this.renamed[id] = { at: this.now(), was: String(was).slice(0, 64) };
    else delete this.renamed[id];
    this.save();
  }
  nameFor(id, name) {
    return this.renamed[id] ? `Player ${String(id).slice(-4)}` : name;
  }

  // ----- the owner's own switches -----
  setFree(id, on) {
    if (on) this.free[id] = true;
    else delete this.free[id];
    this.save();
  }
  isFree(id) {
    return !!this.free[id];
  }
  setHidden(id, on) {
    if (on) this.hidden[id] = true;
    else delete this.hidden[id];
    this.save();
  }
  isHidden(id) {
    return !!this.hidden[id];
  }

  // ----- Admins: chosen by the owner -----
  setAdmin(id, on) {
    if (on) this.admins[id] = { at: this.now() };
    else delete this.admins[id];
    this.save();
  }
  isAdmin(id) {
    return !!this.admins[id];
  }

  // Who's muted, banned or renamed (for the Developer page)
  list() {
    for (const id of Object.keys(this.muted)) this.mutedUntil(id); // drop the ones that ran out
    return {
      muted: Object.entries(this.muted).map(([id, m]) => ({ id, until: m.until })),
      banned: Object.keys(this.banned),
      renamed: Object.entries(this.renamed).map(([id, r]) => ({ id, was: r.was })),
    };
  }

  save() {
    if (!this.file || this.saveTimer) return;
    this.saveTimer = setTimeout(() => this.flush(), SAVE_DELAY_MS);
  }
  flush() {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    if (!this.file) return;
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ muted: this.muted, banned: this.banned, renamed: this.renamed, free: this.free, hidden: this.hidden, admins: this.admins }));
    fs.renameSync(tmp, this.file);
  }
}
