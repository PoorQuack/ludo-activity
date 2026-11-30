// How players use the shop, counted per UTC day as how many different players did each step:
// opened the shop, opened an item, bought one, a buy that failed (and why), and the menu nudge
// (seen / tapped). Kept for 30 days in FUNNEL_FILE; shown on the owner's Developer page.
import fs from 'node:fs';
import path from 'node:path';

export const FUNNEL_EVENTS = ['shopOpen', 'itemView', 'buy', 'buyFail', 'nudgeSeen', 'nudgeTap', 'menu'];
const KEEP_DAYS = 30;
const SAVE_DELAY_MS = 5000;

export class Funnel {
  constructor(file, { now = Date.now } = {}) {
    this.file = file;
    this.now = now;
    this.days = {}; // 'YYYY-MM-DD' -> { event: Set(userIds), fails: { reason: n } }
    if (file && fs.existsSync(file)) {
      try {
        const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
        for (const [day, d] of Object.entries(doc.days || {})) {
          this.days[day] = { fails: d.fails || {} };
          for (const ev of FUNNEL_EVENTS) this.days[day][ev] = new Set(d[ev] || []);
        }
      } catch (err) {
        console.error('funnel.json unreadable, starting empty:', err.message);
      }
    }
  }

  today() {
    const day = new Date(this.now()).toISOString().slice(0, 10);
    if (!this.days[day]) {
      this.days[day] = { fails: {} };
      for (const ev of FUNNEL_EVENTS) this.days[day][ev] = new Set();
      const days = Object.keys(this.days).sort();
      for (const old of days.slice(0, Math.max(0, days.length - KEEP_DAYS))) delete this.days[old];
    }
    return this.days[day];
  }

  hit(userId, ev, reason = '') {
    if (!FUNNEL_EVENTS.includes(ev) || !userId || String(userId).startsWith('guest-')) return;
    const d = this.today();
    d[ev].add(userId);
    if (ev === 'buyFail' && reason) d.fails[reason] = (d.fails[reason] || 0) + 1;
    this.save();
  }

  // The last `n` days, newest first: { day, counts: { event: players }, fails }
  report(n = 7) {
    this.today();
    return Object.keys(this.days)
      .sort()
      .reverse()
      .slice(0, n)
      .map((day) => ({ day, counts: Object.fromEntries(FUNNEL_EVENTS.map((ev) => [ev, this.days[day][ev].size])), fails: this.days[day].fails }));
  }

  save() {
    if (!this.file || this.saveTimer) return;
    this.saveTimer = setTimeout(() => this.flush(), SAVE_DELAY_MS);
    this.saveTimer.unref?.();
  }
  flush() {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    if (!this.file) return;
    const days = {};
    for (const [day, d] of Object.entries(this.days)) {
      days[day] = { fails: d.fails };
      for (const ev of FUNNEL_EVENTS) days[day][ev] = [...d[ev]];
    }
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(`${this.file}.tmp`, JSON.stringify({ days }));
    fs.renameSync(`${this.file}.tmp`, this.file);
  }
}
