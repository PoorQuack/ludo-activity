import 'dotenv/config';
import express from 'express';
import { createServer } from 'node:http';
import { randomUUID, createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { RoomDirectory } from './rooms.js';
import { Purchases, parseSkus } from './purchases.js';
import { parseStripePrices, renderResultPage, renderStorePage, StripeStore } from './stripe.js';
import { ProfileStore, JOIN_REWARD } from './store.js';
import { Leaderboard } from './leaderboard.js';
import { QuestBook } from './quests.js';
import { TokenBucket, KeyedLimiter, TtlCache } from './limits.js';
import { rig, unrig, riggedList, isRigged } from './rig.js';
import { DevBook } from './dev.js';
import { Funnel } from './funnel.js';
import { ITEMS } from '../shared/shop.js';
import { SupportDesk, SUPPORT_MAX_FILE } from './support.js';
import { ServerInvite, SNOOZE_MS } from './invite.js';
import { SocialBook, sendDm } from './social.js';
import { DiscordNotifier } from './notify.js';
import { Inbox } from './inbox.js';
import { LobbyChat, channelId } from './lobbychat.js';
import { DirectMessages, pairKey } from './dms.js';
import { Translator, LANGS } from './translate.js';
import { TranslationFeedback } from './tr-feedback.js';
import { PASS_XP } from '../shared/pass.js';
import { playerLevel } from '../shared/badges.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'profiles.json');
// Open rooms are written here when the server stops and read back when it starts, so an
// update (pm2 restart) doesn't end anyone's game: players reconnect and carry on.
const ROOMS_FILE = process.env.ROOMS_FILE || path.join(path.dirname(DATA_FILE), 'rooms.json');
// Weekly and monthly leaderboards (scores, last winners, prizes paid), next to the profiles.
const LEADERBOARD_FILE = process.env.LEADERBOARD_FILE || path.join(path.dirname(DATA_FILE), 'leaderboard.json');
const LOBBY_CHAT_FILE = process.env.LOBBY_CHAT_FILE || path.join(path.dirname(DATA_FILE), 'lobby-chat.json');
const DMS_FILE = process.env.DMS_FILE || path.join(path.dirname(DATA_FILE), 'dms.json');
// Today's daily quest progress (reset at midnight UTC).
const QUESTS_FILE = process.env.QUESTS_FILE || path.join(path.dirname(DATA_FILE), 'quests.json');
const WEEKLY_QUESTS_FILE = process.env.WEEKLY_QUESTS_FILE || path.join(path.dirname(DATA_FILE), 'quests-weekly.json');
const SUPPORT_FILE = process.env.SUPPORT_FILE || path.join(path.dirname(DATA_FILE), 'support.json');
const TR_FEEDBACK_FILE = process.env.TR_FEEDBACK_FILE || path.join(path.dirname(DATA_FILE), 'translation-feedback.json');
// Friends and "played with" lists
const SOCIAL_FILE = process.env.SOCIAL_FILE || path.join(path.dirname(DATA_FILE), 'social.json');
const CLIENT_ID = process.env.DISCORD_CLIENT_ID || '';
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET || '';
// Guests = playing in a normal browser tab without Discord (handy for testing).
const ALLOW_GUESTS = (process.env.ALLOW_GUESTS ?? 'true') === 'true';
// The website's guests play, chat and shop like everyone; adding friends and DMs wait until they
// log in with Discord. Off for local testing.
const GUEST_LIMITS = process.env.GUEST_LIMITS === 'true';
const GUEST_ONLY = 'Log in with Discord to add friends and send messages';
const guestCheck = (user) => {
  if (GUEST_LIMITS && String(user?.id || '').startsWith('guest-')) throw new Error(GUEST_ONLY);
};
// For testing skins: every shop item costs 0 coins.
const FREE_SHOP = process.env.FREE_SHOP === 'true';
const INBOX_FILE = process.env.INBOX_FILE || path.join(path.dirname(DATA_FILE), 'inbox.json');
const DEV_FILE = process.env.DEV_FILE || path.join(path.dirname(DATA_FILE), 'dev.json');
const FUNNEL_FILE = process.env.FUNNEL_FILE || path.join(path.dirname(DATA_FILE), 'funnel.json');
// Discord user ids (comma-separated) who can post announcements from inside the game
const ADMIN_IDS = new Set((process.env.ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean));
const PUBLIC_URL = (process.env.PUBLIC_URL || 'https://ludo.commontern.com').trim().replace(/\/+$/, '');
const ROOM_IDLE_MS = 2 * 60_000; // an empty room waits this long (for a refresh to rejoin) before closing
const LIST_EVERY_MS = 1000; // the room list in everyone's menu refreshes at most this often

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Permitted-Cross-Domain-Policies': 'none',
  });
  next();
});
// Stripe webhooks must see the unparsed request body for HMAC signature verification.
app.post('/api/stripe/webhook', express.raw({ type: 'application/json', limit: '256kb' }), async (req, res) => {
  try {
    const event = stripe.verifyWebhook(req.body, req.headers['stripe-signature']);
    await stripe.handleWebhook(event);
    res.json({ received: true });
  } catch (err) {
    console.warn('Stripe webhook rejected:', err.message);
    res.status(400).send(err.message);
  }
});
app.use(express.json({ limit: '4kb' }));

// The VM only listens behind a Cloudflare tunnel, so this header is trustworthy there; locally it's absent.
const clientIp = (req) => req.headers['cf-connecting-ip'] || req.socket.remoteAddress || 'unknown';

// Abuse limits: messages per socket, connections per IP, logins (each calls Discord), token exchanges.
const MAX_MSG_BURST = 20;
const MSG_PER_SEC = 8;
const MAX_MSG_DROPS = 60; // ignored this many messages and the socket is cut
const SLOW_NOTICE_MS = 2000; // 'Slow down' is sent at most this often per socket
// Discord Activities route every player's traffic through Discord's proxy, which hides their IPs —
// so everyone arrives behind a handful of shared egress addresses. Per-IP numbers are a loose
// backstop against gross floods only; the real per-person limits are keyed on the user id below.
const MAX_SOCKETS_PER_IP = 200;
const MAX_SOCKETS_TOTAL = 1500;
const connLimiter = new KeyedLimiter({ max: 300, windowMs: 60_000 }); // new sockets per IP per minute
const helloLimiter = new KeyedLimiter({ max: 300, windowMs: 60_000 }); // hellos per IP per minute
const tokenLimiter = new KeyedLimiter({ max: 200, windowMs: 60_000 }); // token exchanges per IP per minute
const purchaseLimiter = new KeyedLimiter({ max: 10, windowMs: 60_000 }); // purchase checks with Discord per player per minute
const MAX_SOCKETS_PER_USER = 5;
const HELLO_TIMEOUT_MS = 15_000;
const socketsByIp = new Map(); // ip -> open socket count
// Verified Discord access tokens (hashed, never stored raw) so repeat hellos skip the Discord API.
const tokenCache = new TtlCache({ ttlMs: 10 * 60_000, maxEntries: 5000 });
setInterval(() => {
  connLimiter.prune();
  helloLimiter.prune();
  purchaseLimiter.prune();
  tokenLimiter.prune();
  tokenCache.prune();
}, 60_000).unref();

// "Buy me a coffee" for any amount: a Ko-fi / Buy Me a Coffee page (the fixed coffees and the
// coin packs are paid through Discord, see SHOP_SKUS)
const TIP_URL = /^https:\/\/\S+$/.test((process.env.TIP_URL || '').trim()) ? process.env.TIP_URL.trim() : '';
app.get('/api/config', async (_req, res) => {
  const webPrices = stripe.enabled ? await stripe.listPrices().catch(() => ({})) : {};
  res.json({
    clientId: CLIENT_ID,
    allowGuests: ALLOW_GUESTS,
    webLogin: !!(CLIENT_ID && CLIENT_SECRET), // the website: "Log in with Discord"
    freeShop: FREE_SHOP,
    paid: {
      skus: purchases.enabled ? purchases.list() : [],
      tipUrl: TIP_URL,
      webStore: stripe.enabled,
      publicUrl: PUBLIC_URL,
      webPrices,
    },
  });
});

// Discord profile pictures, fetched from Discord's CDN by the server: the Activity can't load
// outside images itself. Kept in memory for an hour.
const avatarCache = new TtlCache({ ttlMs: 60 * 60_000, maxEntries: 500 });
app.get('/api/avatar/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!/^\d{5,25}$/.test(id)) return res.status(404).end();
  const hash = social.avatars.get(id);
  if (hash === undefined) return res.status(404).end();
  const key = `${id}/${hash}`;
  let img = avatarCache.get(key);
  if (!img) {
    const url = hash
      ? `https://cdn.discordapp.com/avatars/${id}/${hash}.png?size=128`
      : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`;
    try {
      const r = await fetch(url);
      if (!r.ok) return res.status(404).end();
      img = { type: r.headers.get('content-type') || 'image/png', body: Buffer.from(await r.arrayBuffer()) };
      avatarCache.set(key, img);
    } catch {
      return res.status(502).end();
    }
  }
  res.set({ 'Content-Type': img.type, 'Cache-Control': 'public, max-age=3600' }).send(img.body);
});

// Exchange the OAuth code from the Embedded App SDK for an access token.
app.post('/api/token', (req, res, next) => {
  if (!tokenLimiter.hit(clientIp(req))) return res.status(429).json({ error: 'Too many requests' });
  next();
}, async (req, res) => {
  try {
    const code = req.body?.code;
    if (!code) return res.status(400).json({ error: 'Missing code' });
    const r = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
      }),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error('Token exchange failed', data);
      return res.status(400).json({ error: 'Token exchange failed' });
    }
    res.json({ access_token: data.access_token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// One-tap "Join our Discord server" (see invite.js addMember): the code is from a second
// authorize in the game with the guilds.join permission, which the player approves in Discord.
app.post('/api/join-server', (req, res, next) => {
  if (!tokenLimiter.hit(clientIp(req))) return res.status(429).json({ error: 'Too many requests' });
  next();
}, async (req, res) => {
  try {
    const code = req.body?.code;
    if (!code || !invite.enabled) return res.status(400).json({ error: 'Missing code' });
    const r = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, grant_type: 'authorization_code', code }),
    });
    const tok = await r.json();
    if (!r.ok || !String(tok.scope || '').split(' ').includes('guilds.join')) return res.status(400).json({ error: 'Not approved' });
    const me = await fetch('https://discord.com/api/v10/users/@me', { headers: { Authorization: `Bearer ${tok.access_token}` } });
    const user = me.ok ? await me.json() : null;
    if (!user?.id) return res.status(400).json({ error: 'Not approved' });
    const done = await invite.addMember(user.id, tok.access_token);
    if (!done) {
      console.warn(`Join server for ${user.id} failed: ${invite.lastError}`);
      return res.status(502).json({ error: 'fallback', url: invite.url });
    }
    res.json({ ok: true, already: done === 'already', coins: joinedServer(user.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'fallback', url: invite.url });
  }
});

app.get('/healthz', (_req, res) => res.send('ok'));

// Requests from the VM itself only: anything through the Cloudflare tunnel carries
// cf-connecting-ip, and the game is only reachable from outside through the tunnel.
const fromVm = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && !req.headers['cf-connecting-ip'];

// Admin: give a player coins, or gems with { currency: 'gems' } (scripts/give-coins.sh). VM only. Takes effect at once, and the
// player's coin count updates live if they're online.
app.post('/api/admin/coins', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const userId = String(req.body?.userId || '');
  const amount = Number(req.body?.amount);
  if (!/^(\d{5,25}|guest-[a-z0-9-]{8,48})$/i.test(userId)) return res.status(400).json({ error: 'userId should be a Discord user id (digits)' });
  if (!Number.isInteger(amount) || Math.abs(amount) > 1e9) return res.status(400).json({ error: 'amount should be a whole number (up to 1,000,000,000)' });
  // { currency: 'gems' } gives VIP Gems instead (testing, or making up for a failed purchase)
  const gems = req.body?.currency === 'gems';
  const now = gems ? store.adminGems(userId, amount) : store.adminCoins(userId, amount);
  store.flush();
  const unit = gems ? 'gems' : 'coins';
  console.log(`Admin: ${amount >= 0 ? 'gave' : 'took'} ${Math.abs(amount)} ${unit} ${amount >= 0 ? 'to' : 'from'} ${userId} (now ${now})`);
  res.json({ userId, [unit]: now });
});

// Announcements (scripts/announce.sh), VM only: everyone gets it in their inbox, live if they're
// online. { title, body } posts; { delete: id } takes one down.
app.post('/api/admin/announce', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  try {
    if (req.body?.delete) {
      const deleted = inbox.unannounce(String(req.body.delete));
      for (const id of userSockets.keys()) sendInbox(id);
      return res.json({ deleted });
    }
    const item = inbox.announce(req.body?.title, req.body?.body);
    inbox.flush();
    announceToAll(item);
    console.log(`Admin: announced "${item.title}"`);
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Make someone an Admin, or not (VM only): { userId, on }
app.post('/api/admin/staff', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const id = String(req.body?.userId || '');
  if (!/^\d{5,25}$/.test(id)) return res.status(400).json({ error: 'userId should be a Discord user id' });
  dev.setAdmin(id, req.body?.on !== false);
  dev.flush();
  sendStaffBadges();
  sendTo(id, { type: 'role', admin: dev.isAdmin(id) });
  res.json({ admins: adminIds() });
});

// A personal inbox message to some players (scripts/message.sh), VM only, optionally with coins:
// { userIds: [...], title, body, coins? }. Live if they're online.
app.post('/api/admin/message', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const ids = [].concat(req.body?.userIds || []).map(String);
  const coins = Number(req.body?.coins || 0);
  if (!ids.length || !ids.every((id) => /^\d{5,25}$/.test(id))) return res.status(400).json({ error: 'userIds should be Discord user ids' });
  if (!Number.isInteger(coins) || coins < 0 || coins > 1e6) return res.status(400).json({ error: 'coins should be a whole number from 0 to 1,000,000' });
  try {
    const out = [];
    for (const id of ids) {
      inbox.message(id, req.body?.title, req.body?.body, coins);
      const now = coins ? store.adminCoins(id, coins) : undefined;
      sendInbox(id);
      out.push({ userId: id, coins: now });
    }
    inbox.flush();
    store.flush();
    console.log(`Admin: messaged ${ids.join(', ')}: "${req.body?.title}"${coins ? ` with ${coins} coins` : ''}`);
    res.json(out);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Testing (scripts/rig-dice.sh), VM only: a player starts every turn with two 6s for a while.
// Games with a rigged roll pay no coins or leaderboard points. Cleared by a restart.
app.post('/api/admin/rig', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const userId = String(req.body?.userId || '');
  if (req.body?.off) {
    unrig(userId);
    console.log(`Admin: dice back to normal for ${userId}`);
  } else if (userId) {
    if (!/^(\d{5,25}|guest-[a-z0-9-]{8,48})$/i.test(userId)) return res.status(400).json({ error: 'userId should be a Discord user id (digits)' });
    const minutes = Math.min(24 * 60, Math.max(1, Number(req.body?.minutes) || 60));
    rig(userId, minutes);
    console.log(`Admin: rigged dice for ${userId} for ${minutes} min`);
  }
  res.json({ rigged: riggedList() });
});

// The screenshot or video for a support request, sent as the raw file with the one-time ticket the
// request got back over the socket (the socket only takes small messages).
app.post('/api/support/upload', express.raw({ type: () => true, limit: SUPPORT_MAX_FILE + 1024 }), async (req, res) => {
  try {
    res.json(await support.uploadFile(req.query.ticket, req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Support setup check (scripts/support-test.sh), VM only: sends the owner a test DM and says
// what Discord answered, plus how many requests are saved and waiting.
app.post('/api/admin/support-test', async (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const ok = await support.dm({ content: '✅ Ludo support test: bug reports will arrive here.' });
  res.json({ ok, error: support.lastError, saved: support.data.requests.length, waiting: support.data.queue.length });
});

// Support, VM only (scripts/support-test.sh --send-waiting): send the digest of everything waiting
// now instead of at the daily time, and list the latest requests.
app.post('/api/admin/support-digest', async (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const waiting = support.data.queue.length;
  await support.digest();
  const latest = support.data.requests.slice(-5).map((r) => ({ id: r.id, kind: r.kind, from: r.name, at: new Date(r.at).toISOString(), file: r.file?.name || null }));
  res.json({ sentWaiting: waiting - support.data.queue.length, stillWaiting: support.data.queue.length, error: support.data.queue.length ? support.lastError : null, latest });
});

// Tell everyone a server update is coming: a line in every room's chat and a note on screen.
// scripts/deploy.sh calls this (VM only) a few seconds before restarting the server.
const UPDATE_SOON = "🔧 Updating the game in a few seconds. You'll be disconnected briefly and reconnect on your own: your game is saved.";
function announce(text, kind = 'soon') {
  for (const room of directory.rooms.values()) room.systemChat(text);
  const msg = JSON.stringify({ type: 'notice', kind, text });
  for (const ws of wss.clients) if (ws.readyState === 1) ws.send(msg);
}
app.post('/api/admin/announce', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  const text = String(req.body?.text || '').slice(0, 300).trim() || UPDATE_SOON;
  announce(text, req.body?.kind === 'info' ? 'info' : 'soon');
  console.log(`Admin: announced "${text}"`);
  res.json({ ok: true, connected: wss.clients.size });
});

// How busy the server is, for scripts/deploy.sh --when-quiet. Only answered on the VM itself:
// requests through the Cloudflare tunnel carry cf-connecting-ip and get a 404.
app.get('/api/status', (req, res) => {
  if (!fromVm(req)) return res.status(404).end();
  res.json({ rooms: directory.rooms.size, ...activity(), uptimeSec: Math.round(process.uptime()) });
});

const STORE_COOKIE = 'ludo_store';
const OAUTH_COOKIE = 'ludo_oauth';
const cookieOpts = (maxAgeSec) => [
  `Path=/`,
  `HttpOnly`,
  `SameSite=Lax`,
  `Max-Age=${maxAgeSec}`,
  ...(PUBLIC_URL.startsWith('https://') ? ['Secure'] : []),
].join('; ');
function readCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function storeUserFromReq(req) {
  const cookies = readCookies(req);
  const data = stripe.verifyToken(cookies[STORE_COOKIE]);
  if (!data?.userId) return null;
  const seen = social.avatars?.has?.(data.userId);
  return { id: data.userId, name: data.name || (seen ? undefined : null) || 'Player' };
}

app.get('/store', async (req, res) => {
  if (req.query.t) {
    const data = stripe.verifyToken(String(req.query.t));
    if (data?.userId) {
      const cookieTok = stripe.signToken({ userId: data.userId, name: data.name || 'Player' }, 7 * 86_400_000);
      res.setHeader('Set-Cookie', `${STORE_COOKIE}=${encodeURIComponent(cookieTok)}; ${cookieOpts(7 * 86_400)}`);
    }
    return res.redirect(302, '/store');
  }
  const user = storeUserFromReq(req);
  const profile = user ? store.peek(user.id) : null;
  const prices = stripe.enabled ? await stripe.listPrices().catch(() => ({})) : {};
  const notice = req.query.cancelled ? 'Checkout was cancelled. You were not charged.' : '';
  noCache(res);
  res.type('html').send(renderStorePage({ user, profile, prices, enabled: stripe.enabled, notice, authUrl: CLIENT_ID ? '/store/auth' : '' }));
});

app.get('/store/auth', (req, res) => {
  if (!CLIENT_ID) return res.status(503).send('Discord sign-in is not configured.');
  const nonce = randomUUID();
  // ?next=/ : the game on the website (only our own paths)
  const next = /^\/(?!\/)[\w\-./?=&%]*$/.test(String(req.query.next || '')) ? String(req.query.next) : '/store';
  const state = stripe.signToken({ nonce, next }, 10 * 60_000);
  res.setHeader('Set-Cookie', `${OAUTH_COOKIE}=${encodeURIComponent(nonce)}; ${cookieOpts(600)}`);
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: `${PUBLIC_URL}/store/callback`,
    scope: 'identify',
    state,
  });
  res.redirect(302, `https://discord.com/oauth2/authorize?${params}`);
});

app.get('/store/callback', async (req, res) => {
  try {
    const code = String(req.query.code || '');
    const state = String(req.query.state || '');
    const cookies = readCookies(req);
    const parsedState = stripe.verifyToken(state);
    if (!code || !parsedState?.nonce || parsedState.nonce !== cookies[OAUTH_COOKIE]) {
      return res.status(400).type('html').send(renderResultPage({ ok: false, title: 'Sign-in expired', body: 'Please go back to the store and try signing in with Discord again.' }));
    }
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: `${PUBLIC_URL}/store/callback`,
      }),
    });
    const tok = await tokenRes.json();
    if (!tokenRes.ok || !tok?.access_token) throw new Error('Discord login failed');
    const meRes = await fetch('https://discord.com/api/v10/users/@me', {
      headers: { Authorization: `Bearer ${tok.access_token}` },
    });
    const me = await meRes.json();
    if (!meRes.ok || !/^\d{5,25}$/.test(String(me?.id || ''))) throw new Error('Could not read Discord profile');
    const name = String(me.global_name || me.username || 'Player').slice(0, 40);
    // the same sign-in for the store and the game on the website (30 days)
    const sessionTok = stripe.signToken({ userId: String(me.id), name, avatar: String(me.avatar || '') }, 30 * 86_400_000);
    res.setHeader('Set-Cookie', [
      `${STORE_COOKIE}=${encodeURIComponent(sessionTok)}; ${cookieOpts(30 * 86_400)}`,
      `${OAUTH_COOKIE}=; ${cookieOpts(0)}`,
    ]);
    res.redirect(302, parsedState.next || '/store');
  } catch (err) {
    res.status(400).type('html').send(renderResultPage({ ok: false, title: 'Sign-in failed', body: err.message || 'Please try again.' }));
  }
});

// The website: log out of the game (and the store), back to playing as a guest
app.get('/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${STORE_COOKIE}=; ${cookieOpts(0)}`);
  res.redirect(302, '/');
});

app.post('/store/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${STORE_COOKIE}=; ${cookieOpts(0)}`);
  res.redirect(302, '/store');
});

app.get('/pay', async (req, res) => {
  try {
    let userId = '';
    let itemId = '';
    if (req.query.t) {
      const tok = stripe.verifyToken(String(req.query.t));
      if (!tok?.userId) throw new Error('Checkout link expired — tap the item in Ludo again.');
      userId = tok.userId;
      itemId = String(tok.itemId || req.query.item || '');
      // Also sign them into /store in case they press Back or Cancel in Stripe Checkout.
      const cookieTok = stripe.signToken({ userId, name: tok.name || 'Player' }, 7 * 86_400_000);
      res.setHeader('Set-Cookie', `${STORE_COOKIE}=${encodeURIComponent(cookieTok)}; ${cookieOpts(7 * 86_400)}`);
    } else {
      const u = storeUserFromReq(req);
      if (!u) return res.redirect(302, '/store');
      userId = u.id;
      itemId = String(req.query.item || '');
    }
    if (!itemId) return res.redirect(302, '/store');
    if (!purchaseLimiter.hit(`pay:${userId}`)) throw new Error('Too many checkout attempts — please wait a minute.');
    const session = await stripe.createCheckoutSession({ userId, itemId });
    res.redirect(303, session.url);
  } catch (err) {
    res.status(400).type('html').send(renderResultPage({ ok: false, title: 'Checkout unavailable', body: err.message || 'Please try again.' }));
  }
});

app.get('/pay/success', async (req, res) => {
  try {
    const sessionId = String(req.query.session_id || '');
    const r = await stripe.confirmSession(sessionId);
    if (!r.paid) {
      return res.type('html').send(renderResultPage({ ok: false, title: 'Payment pending', body: 'Your payment has not finished processing yet. Switch back to Discord in a moment and your items will arrive automatically.' }));
    }
    const label = r.item?.kind === 'gems'
      ? `${r.item.gems} Die Gems have been added to your account.`
      : r.item?.kind === 'pass'
        ? 'Your Battle Pass is now active! Claim your unlocked rewards in Discord.'
        : 'Thank you so much for your coffee!';
    noCache(res);
    res.type('html').send(renderResultPage({ ok: true, title: 'Purchase complete!', body: `${label} Switch back to Discord — your profile is already updated.` }));
  } catch (err) {
    res.status(400).type('html').send(renderResultPage({ ok: false, title: 'Could not verify payment', body: err.message || 'If you were charged, return to Discord in a minute — the webhook will finish crediting your account.' }));
  }
});

const dist = path.join(__dirname, '..', 'dist');
// The page itself is never cached, so players always get the newest version after an update.
// Built files have a hash in their name that changes with every build, so those can be kept.
const noCache = (res) => res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
// The sound list, with each file's address stamped with a fingerprint of its content
// (taunt-bye.mp3?v=1a2b3c4d): sounds are cached for a week, so a file replaced under the same
// name would otherwise keep playing the old one for days. Fingerprints are worked out once per
// file version (by size and time) and kept.
const soundPrints = new Map();
function soundPrint(file) {
  try {
    const full = path.join(dist, 'sounds', file);
    const st = fs.statSync(full);
    const key = `${file}|${st.size}|${st.mtimeMs}`;
    if (!soundPrints.has(key)) soundPrints.set(key, createHash('md5').update(fs.readFileSync(full)).digest('hex').slice(0, 8));
    return soundPrints.get(key);
  } catch {
    return null;
  }
}
function stampSounds(v) {
  if (typeof v === 'string') {
    if (!/^[\w.-]+\.(mp3|ogg|wav|m4a)$/i.test(v)) return v;
    const h = soundPrint(v);
    return h ? `${v}?v=${h}` : v;
  }
  if (Array.isArray(v)) return v.map(stampSounds);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, stampSounds(x)]));
  return v;
}
app.get('/sounds/sounds.json', (_req, res, next) => {
  try {
    const list = JSON.parse(fs.readFileSync(path.join(dist, 'sounds', 'sounds.json'), 'utf8'));
    noCache(res);
    res.json(stampSounds(list));
  } catch {
    next();
  }
});
app.use(
  express.static(dist, {
    setHeaders(res, file) {
      if (file.endsWith('.html') || file.endsWith('sounds.json')) noCache(res); // playlist edits must apply at once
      else if (file.includes(`${path.sep}sounds${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=604800'); // a week: sound names aren't hashed
      else if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  }),
);
app.get('*', (_req, res) => {
  noCache(res);
  res.sendFile(path.join(dist, 'index.html'));
});

const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });

/** @type {Map<string, Set<import('ws').WebSocket>>} */
const userSockets = new Map();
// The owner's tools (Settings → Developer): mutes, bans, names reset, the owner's free shop
const dev = new DevBook(DEV_FILE);
// How players use the shop (shown on the Developer page)
const funnel = new Funnel(FUNNEL_FILE);
const store = new ProfileStore(DATA_FILE, { onChange: sendProfile, onBadge: (id, reached) => sendTo(id, { type: 'badges', reached }), onTokenLevel: (id, up) => sendTo(id, { type: 'tokenLevel', ...up }), freeShop: FREE_SHOP, freeFor: (id) => ADMIN_IDS.has(id) && dev.isFree(id) });
// Coin packs and coffees bought with real money through Discord (SHOP_SKUS in .env)
const purchases = new Purchases({
  appId: CLIENT_ID,
  token: (process.env.DISCORD_BOT_TOKEN || '').trim(),
  skus: parseSkus(process.env.SHOP_SKUS),
  store,
});
// Stripe Web Store & Apple Pay / Safari checkout (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, STRIPE_PRICES)
const stripe = new StripeStore({
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  signingSecret: process.env.CHECKOUT_SECRET || CLIENT_SECRET || process.env.STRIPE_SECRET_KEY,
  publicUrl: PUBLIC_URL,
  prices: parseStripePrices(process.env.STRIPE_PRICES),
  store,
  onFulfill: (userId, granted) => {
    for (const g of granted) sendTo(userId, { type: 'purchased', ...g });
  },
});
// Pay out anything this player bought that hasn't been paid yet, and tell them.
function claimPurchases(userId) {
  purchases
    .claim(userId)
    .then((granted) => {
      for (const g of granted) sendTo(userId, { type: 'purchased', ...g });
    })
    .catch((err) => console.error(`Purchases for ${userId}: ${err.message}`));
}
// (a local test copy, with no Discord app set up, ranks its browser guests so the boards can be tried)
const leaderboard = new Leaderboard(LEADERBOARD_FILE, { profiles: store, onAward: sendAwards, rankGuests: ALLOW_GUESTS && !CLIENT_ID });

// The menu's chat (Global, and one channel per language) and chat translation
const lobbyChat = new LobbyChat(LOBBY_CHAT_FILE, { profiles: store });
// 👍 / 👎 and players' better translations (server/tr-feedback.js)
const trFeedback = new TranslationFeedback(TR_FEEDBACK_FILE);
const translator = new Translator({
  feedback: trFeedback,
  nvidiaKey: process.env.NVIDIA_API_KEY || process.env.NIM_API_KEY,
  llmModel: (process.env.NVIDIA_TRANSLATE_MODEL ?? 'nvidia/nemotron-3.5-super-vl-120b-a12b').trim(),
  deeplKey: process.env.DEEPL_API_KEY,
  azureKey: process.env.AZURE_TRANSLATOR_KEY,
  azureRegion: process.env.AZURE_TRANSLATOR_REGION,
});
const lobbyListeners = new Set(); // sockets with the menu chat open; ws.ctx.lobbyLang says which language

function handleLobbyChat(ws, msg) {
  const { ctx } = ws;
  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));
  if (msg.op === 'join') {
    ctx.lobbyLang = LANGS.has(msg.lang) ? msg.lang : 'en';
    ctx.chatLang = ctx.lobbyLang;
    lobbyListeners.add(ws);
    return send({ type: 'lobbyChat', op: 'history', lang: ctx.lobbyLang, global: lobbyChat.history('global'), local: lobbyChat.history(`lang:${ctx.lobbyLang}`) });
  }
  if (msg.op === 'leave') {
    lobbyListeners.delete(ws);
    return;
  }
  const channel = msg.channel === 'lang' ? 'lang' : 'global';
  const id = channelId(channel, ctx.lobbyLang || 'en');
  const reach = (obj) => {
    for (const c of lobbyListeners) {
      if (channel === 'lang' && c.ctx.lobbyLang !== ctx.lobbyLang) continue;
      if (c.readyState === 1) c.send(JSON.stringify(obj));
    }
  };
  if (msg.op === 'say') {
    if (!lobbyListeners.has(ws)) throw new Error('Open the chat first');
    dev.checkChat(ctx.user.id);
    const m = lobbyChat.say(ctx.user, id, msg.text, { replyId: msg.replyId, mentions: msg.mentions, nameOf: (uid) => social.names.get(uid) });
    if (m) {
      m.lang = ctx.lobbyLang || 'en'; // the language they chat in: what Translate guesses it's written in
      reach({ type: 'lobbyChat', op: 'msg', channel, msg: m });
      // @mentioned and not looking at this chat: a notice they can tap to open it
      for (const { id: uid } of m.mentions || []) {
        if (social.isBlocked?.(uid, ctx.user.id)) continue;
        if (!isOnline(uid)) notifier.mention(uid, { fromId: m.userId, from: m.name, text: m.text, where: channel });
        for (const c of userSockets.get(uid) || []) {
          if (c.readyState !== 1 || (lobbyListeners.has(c) && (channel === 'global' || c.ctx.lobbyLang === ctx.lobbyLang))) continue;
          if (channel === 'lang' && (c.ctx.lobbyLang || 'en') !== ctx.lobbyLang) continue; // (a language chat they're not in)
          c.send(JSON.stringify({ type: 'mention', channel, msgId: m.id, fromId: m.userId, from: m.name, text: m.text.slice(0, 140) }));
        }
      }
      const ping = JSON.stringify({ type: 'lobbyChat', op: 'ping', channel, userId: m.userId });
      for (const c of wss.clients) {
        if (c === ws || lobbyListeners.has(c) || c.readyState !== 1 || !c.ctx?.user) continue;
        if (channel === 'lang' && (c.ctx.lobbyLang || 'en') !== ctx.lobbyLang) continue;
        c.send(ping);
      }
    }
    return;
  }
  if (msg.op === 'react') {
    if (!lobbyListeners.has(ws)) throw new Error('Open the chat first');
    const res = lobbyChat.react(ctx.user.id, id, msg.id, String(msg.emoji || ''));
    if (res) reach({ type: 'lobbyChat', op: 'react', channel, id: res.id, reactions: res.reactions });
    return;
  }
  if (msg.op === 'delete') {
    if (!staffRole(ctx.user.id)) throw new Error("Only the game's owner can remove messages");
    if (lobbyChat.remove(id, Number(msg.id))) reach({ type: 'lobbyChat', op: 'removed', channel, id: Number(msg.id) });
  }
}

function sendDmSummary(userId) {
  if (!userId || String(userId).startsWith('guest-')) return;
  sendTo(userId, { type: 'dmSummary', threads: dms.threadsFor(userId), unread: dms.unreadCount(userId) });
}

function handleDm(ws, msg) {
  const { ctx } = ws;
  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));
  if (msg.op === 'list') return sendDmSummary(ctx.user.id);
  if (msg.op === 'open') {
    const friendId = String(msg.friendId || '');
    if (!/^\d{5,25}$/.test(friendId)) throw new Error('Pick a friend to message');
    const h = dms.history(ctx.user.id, friendId);
    return send({ type: 'dmHistory', friendId, friend: h.friend, msgs: h.msgs, unread: dms.unreadCount(ctx.user.id), threads: dms.threadsFor(ctx.user.id) });
  }
  if (msg.op === 'say') {
    guestCheck(ctx.user);
    dev.checkChat(ctx.user.id);
    const toId = String(msg.toId || '');
    const res = dms.send(ctx.user, toId, msg.text, { replyId: msg.replyId });
    if (!res) return;
    sendTo(ctx.user.id, { type: 'dmMsg', friendId: toId, msg: res.msg, unread: dms.unreadCount(ctx.user.id) });
    sendTo(toId, { type: 'dmMsg', friendId: ctx.user.id, msg: res.msg, unread: dms.unreadCount(toId) });
    if (!isOnline(toId) && !social.isBlocked?.(toId, ctx.user.id)) notifier.message(toId, { fromId: ctx.user.id, from: ctx.user.name, text: res.msg.text });
    return;
  }
  if (msg.op === 'react') {
    const toId = String(msg.toId || '');
    const res = dms.react(ctx.user.id, toId, msg.id, String(msg.emoji || ''));
    if (!res) return;
    sendTo(ctx.user.id, { type: 'dmReact', friendId: toId, id: res.id, reactions: res.reactions });
    sendTo(toId, { type: 'dmReact', friendId: ctx.user.id, id: res.id, reactions: res.reactions });
  }
}

// "Translate" under a chat message: the message is looked up here (so this can't be used to
// translate any text at all), then put into the player's language.
// The chat message a translation is about (in their room, or their menu chat channel)
function chatMessage(ctx, scope, msgId) {
  if (scope === 'room') return ctx.room?.chat.find((m) => m.id === msgId && !m.system) || null;
  if (scope === 'global' || scope === 'lang') return lobbyChat.find(channelId(scope, ctx.lobbyLang || 'en'), msgId) || null;
  // a DM: 'dm:<friend id>', looked up only in this player's own conversation with that friend
  if (scope.startsWith('dm:')) {
    const m = dms.threads[pairKey(ctx.user.id, scope.slice(3))]?.msgs.find((x) => x.id === msgId);
    return m ? { id: m.id, text: m.text, userId: m.from } : null;
  }
  return null;
}

// Up to 3 prior messages in the same thread so ambiguous short replies ("Main", "One more?") have context.
function chatContext(ctx, scope, msgId, limit = 3) {
  let list = null;
  if (scope === 'room') list = ctx.room?.chat.filter((m) => !m.system);
  else if (scope === 'global' || scope === 'lang') list = lobbyChat.channel(channelId(scope, ctx.lobbyLang || 'en'))?.msgs;
  else if (scope.startsWith('dm:')) list = dms.threads[pairKey(ctx.user.id, scope.slice(3))]?.msgs;
  if (!list?.length) return [];
  const i = list.findIndex((m) => m.id === msgId);
  if (i <= 0) return [];
  return list.slice(Math.max(0, i - limit), i).map((m) => ({ name: m.name || '', text: m.text || '' }));
}

// 👍 / 👎 on a translation, or a player's better one
function handleTrFeedback(ws, msg) {
  const { ctx } = ws;
  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));
  const scope = String(msg.scope);
  const msgId = Number(msg.id);
  const to = String(msg.to);
  const reply = { type: 'trFeedback', scope, id: msgId };
  const found = chatMessage(ctx, scope, msgId);
  if (!found || !LANGS.has(to) || found.userId === ctx.user.id) return send({ ...reply, error: 'That message is gone' });
  const base = { to, text: found.text, from: String(msg.from || '').slice(0, 8), shown: String(msg.shown || '').slice(0, 400) };
  try {
    const r = msg.op === 'suggest' ? trFeedback.suggest(ctx.user.id, { ...base, suggestion: String(msg.text || '') }) : trFeedback.vote(ctx.user.id, { ...base, up: !!msg.up });
    send({ ...reply, ok: true, op: msg.op === 'suggest' ? 'suggest' : 'vote', ...r });
  } catch (err) {
    send({ ...reply, error: err.message });
  }
}

function handleTranslate(ws, msg) {
  const { ctx } = ws;
  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));
  const scope = String(msg.scope);
  const msgId = Number(msg.id);
  const found = chatMessage(ctx, scope, msgId);
  const reply = { type: 'translated', scope, id: msgId };
  if (!found) return send({ ...reply, error: 'That message is gone' });
  // what it's probably written in: the writer's chat language (Riva Translate has to be told)
  let hint = found.lang || '';
  if (!hint) for (const c of userSockets.get(found.userId) || []) hint ||= c.ctx?.chatLang || '';
  const normCmp = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const context = chatContext(ctx, scope, msgId);
  translator
    .translate(ctx.user.id, found.text, String(msg.to), hint, { context })
    .then((r) => {
      const to = String(msg.to);
      // already in their language (Spanish from Spain for a Latin American player counts, unless it changed)
      const already = r.from === to || (r.from.split('-')[0] === to.split('-')[0] && normCmp(r.text) === normCmp(found.text));
      send({ ...reply, text: r.text, from: r.from, already: already && !r.approved, approved: !!r.approved });
    })
    .catch((err) => send({ ...reply, error: err.message }));
}
setInterval(() => leaderboard.rollover(), 60_000).unref(); // pays out as soon as a week or month ends
// Finished daily quests add their points to the leaderboards.
// Bug reports and feedback from players, forwarded to the owner's Discord DMs (see support.js)
const support = new SupportDesk(SUPPORT_FILE, {
  token: (process.env.DISCORD_BOT_TOKEN || '').trim(),
  ownerId: (process.env.SUPPORT_USER_ID || '398077353785294853').trim(), // the owner's Discord id
});
// "Join our Discord server" card in the menu (see invite.js). INVITE_URL= (empty) turns it off.
const invite = new ServerInvite({
  url: (process.env.INVITE_URL ?? 'https://discord.gg/vByCBThFbM').trim(),
  token: (process.env.DISCORD_BOT_TOKEN || '').trim(),
});
// They're in our Discord server (just joined, or found to be): DMs can reach them now, and the
// one-time thank-you coins. Returns the coins paid (0 if already paid).
function joinedServer(userId) {
  inServer.set(userId, true);
  notifier.refused.delete(userId);
  const coins = store.joinReward(userId);
  if (coins) {
    sendProfile(userId);
    sendTo(userId, { type: 'serverJoined', coins });
  }
  sendFriends(userId);
  return coins;
}
async function maybeInvite(ws, userId) {
  if (!invite.enabled) return;
  const member = await invite.isMember(userId);
  if (member === true && (inServer.get(userId) !== true || !store.peek(userId)?.joinPaid)) return joinedServer(userId);
  if (member === false && inServer.get(userId) !== false) {
    inServer.set(userId, false);
    sendFriends(userId);
  }
  if (!store.wantsInvite(userId)) return;
  if (member === true) return; // already in
  if (ws.readyState === 1 && store.wantsInvite(userId)) ws.send(JSON.stringify({ type: 'invite', url: invite.url }));
}
const social = new SocialBook(SOCIAL_FILE, { closed: ADMIN_IDS });
const isOnline = (id) => userSockets.has(id);
// Away from the game: @mentions and friends' messages reach them as a Discord DM (see notify.js)
const notifier = new DiscordNotifier({
  token: (process.env.DISCORD_BOT_TOKEN || '').trim(),
  allowed: (id, kind) => social.acceptsPings(id, kind),
  isOnline,
  quietNow: (id) => social.quietNow(id),
  appId: CLIENT_ID,
  publicUrl: PUBLIC_URL,
  profileOf: (id) => ({ name: social.names.get(id), avatar: social.avatars.get(id) || '' }),
});
// Whether the bot can reach someone on Discord (it shares our server with them): true / false,
// or unknown. Shown in Settings so players outside the server know to join for notifications.
const inServer = new Map();
const dms = new DirectMessages(DMS_FILE, { profiles: store, social, isOnline });
function sendFriends(userId) {
  const reach = notifier.refused.has(userId) ? false : inServer.get(userId);
  const prof = store.peek(userId);
  sendTo(userId, {
    type: 'friends',
    ...social.view(userId, isOnline),
    inviteUrl: invite.enabled ? invite.url : null,
    inServer: reach ?? null,
    joinCoins: prof && !prof.joinPaid && !String(userId).startsWith('guest-') ? JOIN_REWARD : 0, // the thank-you for joining
    joinNever: prof?.invite?.status === 'never', // ticked "Don't ask again"
  });
}
// The inbox: personal notices, announcements, and (from the friends book) requests waiting
const inbox = new Inbox(INBOX_FILE);
// Items taken out of the game (shared/shop.js RETIRED): refund their owners, with a note
for (const r of store.retireItems()) {
  const back = [r.coins && `${r.coins} coins`, r.gems && `${r.gems} gems`].filter(Boolean).join(' and ');
  inbox.message(r.id, `${r.items.join(', ')} ${r.items.length > 1 ? 'have' : 'has'} left the shop`, `We took ${r.items.length > 1 ? 'these frames' : 'this frame'} out of the game, so you got back what you paid: ${back}.`);
  console.log(`Retired ${r.items.join(', ')} from ${r.id}: refunded ${back}`);
}
function sendInbox(userId) {
  sendTo(userId, { type: 'inbox', ...inbox.view(userId), requests: social.requests(userId), canAnnounce: ADMIN_IDS.has(userId) });
}
function announceToAll(item) {
  for (const id of userSockets.keys()) sendInbox(id);
  for (const id of userSockets.keys()) sendTo(id, { type: 'announcement', item });
}
// Two people's friends lists and inboxes changed (a request sent, answered or a friend removed)
function bothChanged(a, b) {
  for (const id of [a, b]) {
    sendFriends(id);
    sendInbox(id);
  }
}
// Someone came online, went offline or played a game: refresh the lists that show them.
function friendsChanged(userId) {
  for (const other of userSockets.keys()) {
    const u = social.users.get(other);
    if (other === userId || u?.friends.includes(userId) || u?.met.some((m) => m.id === userId)) sendFriends(other);
    if (other !== userId && dms.threads[pairKey(other, userId)]) sendDmSummary(other);
  }
}
// DM invites to people who weren't online: if one opens the game for the first time, whoever
// invited them gets the referral. Kept in memory for a week (a restart forgets them).
const MAX_DM_INVITES = 5000;
const dmInvites = new Map();
setInterval(() => {
  for (const [id, v] of dmInvites) if (Date.now() - v.at > 7 * 86_400_000) dmInvites.delete(id);
}, 3_600_000).unref();
async function inviteFriend(ws, toId) {
  const { user, room } = ws.ctx;
  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));
  try {
    if (!room?.code) throw new Error('Make or join a room first, then invite');
    const u = social.users.get(user.id);
    if (!u?.friends.includes(toId) && !u?.met.some((m) => m.id === toId)) throw new Error('You can invite friends and people you have played with');
    if (room.seats.some((s) => s?.userId === toId) || room.people?.has(toId)) throw new Error("They're already in your room");
    const name = social.names.get(toId) || 'them';
    if (!social.acceptsInvites(toId)) throw new Error(`${name} has turned off invitations`);
    social.checkInvite(user.id, toId);
    if (isOnline(toId)) {
      sendTo(toId, { type: 'roomInvite', from: user.name, fromId: user.id, code: room.code });
      return send({ type: 'friendInvited', name, how: 'game' });
    }
    if (toId.startsWith('guest-')) throw new Error(`${name} isn't online`);
    if (social.quietNow(toId)) throw new Error(`${name} has quiet hours on right now`);
    await sendDm(
      (process.env.DISCORD_BOT_TOKEN || '').trim(),
      toId,
      `🎲 **${user.name.replace(/[*_~`|>]/g, '')}** invited you to play Ludo! Open the Ludo activity in Discord and join with the code **${room.code}**.`,
    );
    if (!dmInvites.has(toId) && dmInvites.size < MAX_DM_INVITES) dmInvites.set(toId, { from: user.id, at: Date.now() });
    send({ type: 'friendInvited', name, how: 'dm' });
  } catch (err) {
    send({ type: 'error', message: err.message });
  }
}

// Daily quests pay coins. (The leaderboards only count games.)
const quests = new QuestBook(QUESTS_FILE, { onCoins: (userId, name, coins) => store.rewardCoins(userId, coins) });
const weekly = new QuestBook(WEEKLY_QUESTS_FILE, { period: 'week', onCoins: (userId, name, coins) => store.rewardCoins(userId, coins) });
const directory = new RoomDirectory({
  idleMs: ROOM_IDLE_MS,
  roomOptions: {
    profiles: store,
    onGameEnd: (results) => {
      leaderboard.record(results);
      // Someone's first game since being invited: pay whoever invited them
      for (const r of results) {
        const paid = r.userId && store.gameFinished(r.userId);
        if (paid) sendTo(paid.to, { type: 'referral', name: r.name, coins: paid.coins });
      }
    },
    onGameStart: (players) => {
      social.played(players);
      for (const p of players) sendFriends(p.userId);
    },
    onStat: questProgress,
    onMention: (room, m) => {
      for (const { id: uid } of m.mentions) {
        if (!isOnline(uid) && !social.isBlocked?.(uid, m.userId)) notifier.mention(uid, { fromId: m.userId, from: m.name, text: m.text, where: 'room' });
      }
    },
    onChange: (room) => {
      broadcast(room);
      listsChanged();
    },
  },
  onRemove: (room) => {
    // the owner watching hidden is the only one left: back to the menu
    for (const c of [...room.clients]) {
      c.ctx.room = null;
      c.ctx.hidden = false;
      if (c.readyState === 1) c.send(JSON.stringify({ type: 'left', message: 'That room has closed' }));
    }
    listsChanged();
  },
});
const roomExtra = (id) => ({ onKick: (userId) => kickFromRoom(directory.get(id), userId) });

// Rooms saved by the last shutdown come back. The file is removed once read, so a room that
// somehow crashes the server can't be loaded over and over.
function restoreRooms() {
  if (!fs.existsSync(ROOMS_FILE)) return;
  try {
    const n = directory.restore(JSON.parse(fs.readFileSync(ROOMS_FILE, 'utf8')), { extra: roomExtra });
    if (n) console.log(`Restored ${n} room${n === 1 ? '' : 's'} from before the restart`);
    for (const room of directory.rooms.values()) room.systemChat('✅ Update finished, welcome back! The game carries on where it was.');
  } catch (err) {
    console.error(`Couldn't read saved rooms (${err.message}) — starting with none`);
  }
  try {
    fs.rmSync(ROOMS_FILE);
  } catch {
    // nothing to tidy up
  }
}

function saveRooms() {
  try {
    fs.mkdirSync(path.dirname(ROOMS_FILE), { recursive: true });
    const tmp = `${ROOMS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(directory.save()));
    fs.renameSync(tmp, ROOMS_FILE); // all or nothing: never a half-written file
  } catch (err) {
    console.error(`Couldn't save rooms: ${err.message}`);
  }
}

function sendProfile(userId) {
  const msg = JSON.stringify({ type: 'profile', profile: store.view(userId) });
  for (const ws of userSockets.get(userId) || []) if (ws.readyState === 1) ws.send(msg);
}

// Progress from a game: update the player's quest card, and tell them about finished quests.
function questProgress(userId, name, stat, n) {
  store.addStat(userId, stat, n); // lifetime totals for the badges
  const day = quests.track(userId, name, stat, n);
  const week = weekly.track(userId, name, stat, n);
  if (day.changed || week.changed) sendQuests(userId);
  const completed = [...day.completed, ...week.completed];
  if (completed.length) sendTo(userId, { type: 'questsDone', completed });
  // Battle Pass XP for each quest finished (not the all-done bonus)
  const xp = day.completed.filter((q) => !q.bonus).length * PASS_XP.daily + week.completed.filter((q) => !q.bonus).length * PASS_XP.weekly;
  if (xp) passXp(userId, store.addPassXp(userId, xp), xp);
}

// Tell them about XP gained, and a new tier reached
function passXp(userId, r, xp) {
  if (!r) return;
  sendTo(userId, { type: 'passXp', xp, tier: r.tier, tierUp: r.tier > r.before });
  sendProfile(userId);
}

function sendQuests(userId) {
  sendTo(userId, { type: 'quests', quests: quests.view(userId), weekly: weekly.view(userId) });
}

function sendTo(userId, obj) {
  const msg = JSON.stringify(obj);
  for (const ws of userSockets.get(userId) || []) if (ws.readyState === 1) ws.send(msg);
}

// "You came 2nd in last week's leaderboard: +200 coins" — sent once, when they're online.
function sendAwards(userId) {
  const sockets = [...(userSockets.get(userId) || [])].filter((ws) => ws.readyState === 1);
  if (!sockets.length) return; // told next time they connect
  const awards = leaderboard.takeAwards(userId);
  if (!awards.length) return;
  for (const ws of sockets) ws.send(JSON.stringify({ type: 'awards', awards }));
}

function broadcast(room) {
  const msg = JSON.stringify({ type: 'state', state: room.snapshot() });
  for (const ws of room.clients) if (ws.readyState === 1) ws.send(msg);
}

// Everyone's room list (in the menu) is sent again at most once a second after any change.
let listTimer = null;
function listsChanged() {
  if (listTimer) return;
  listTimer = setTimeout(() => {
    listTimer = null;
    for (const ws of wss.clients) if (ws.ctx?.user) sendList(ws);
  }, LIST_EVERY_MS);
}

function sendList(ws) {
  if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'rooms', rooms: directory.list(ws.ctx.instanceId), ...activity() }));
}

// How busy the server is: shown in everyone's menu, and by /api/status.
function activity() {
  let games = 0;
  let playersInGames = 0;
  for (const room of directory.rooms.values()) {
    if (room.phase !== 'playing') continue;
    const here = room.seats.filter((s) => s && !s.bot && room.connected.has(s.userId)).length;
    if (here) games++;
    playersInGames += here;
  }
  return { online: userSockets.size, games, playersInGames };
}

// ---------- moving between rooms ----------

function enterRoom(ws, room) {
  ws.ctx.room = room;
  room.clients.add(ws);
  broadcast(room); // the newcomer gets the room's state (everyone else already did)
  listsChanged();
}

function leaveRoom(ws, message = null) {
  const { room, user } = ws.ctx;
  if (!room) return;
  ws.ctx.room = null;
  room.clients.delete(ws);
  if (ws.ctx.hidden) {
    // the owner watching hidden: never counted in the room, so nothing to take away
    ws.ctx.hidden = false;
    if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'left', message }));
    return;
  }
  room.disconnect(user);
  directory.left(room);
  if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'left', message }));
  listsChanged();
}

// The host kicked someone: every connection they have to that room goes back to the menu.
function kickFromRoom(room, userId) {
  for (const ws of [...room.clients]) {
    if (ws.ctx.user.id === userId) leaveRoom(ws, `You were removed from ${room.name}`);
  }
}

// ---------- the owner's tools (Settings → Developer) ----------

// The owners whose DEV badge shows (an owner can hide theirs)
const shownDevs = () => [...ADMIN_IDS].filter((id) => !dev.isHidden(id));
// Admins: the owner's helpers (lilac ADMIN badge). They can look players up, mute, reset names,
// remove chat messages, watch rooms and end stuck games; not coins, gems, bans or the owner's switches.
const adminIds = () => Object.keys(dev.admins).filter((id) => !ADMIN_IDS.has(id));
const staffRole = (id) => (ADMIN_IDS.has(id) ? 'dev' : dev.isAdmin(id) ? 'admin' : null);
const ADMIN_OPS = new Set(['state', 'find', 'lookup', 'mute', 'rename', 'watch', 'end']);
function sendStaffBadges() {
  const out = JSON.stringify({ type: 'devs', devs: shownDevs(), admins: adminIds() });
  for (const c of wss.clients) if (c.readyState === 1 && c.ctx?.user) c.send(out);
}
const validId = (id) => /^(\d{5,25}|guest-[a-z0-9-]{8,48})$/i.test(id);
const nameOf = (id) => social.names.get(id) || leaderboard.allTime?.scores?.[id]?.name || 'Player';

// Everything the owner might want to know about one player
function devInfo(id) {
  const p = store.peek(id);
  const room = [...directory.rooms.values()].find((r) => r.connected.has(id));
  const s = social.users.get(id);
  return {
    id,
    name: nameOf(id),
    exists: !!p,
    online: isOnline(id),
    room: room ? { id: room.id, name: room.name, code: room.code, phase: room.phase } : null,
    coins: p?.coins ?? 0,
    gems: p?.gems ?? 0,
    owned: p ? p.owned.filter((itemId) => ITEMS[itemId]) : [],
    equipped: p?.equipped || {},
    purchases: (p?.bought || []).length,
    pass: !!(p && store.passActive(p)),
    played: p?.played || {},
    stats: p?.stats || {},
    streak: p?.streak || 0,
    lastDaily: p?.daily || '',
    friends: s?.friends?.length || 0,
    mutedUntil: dev.mutedUntil(id),
    banned: dev.isBanned(id),
    renamed: !!dev.renamed[id],
    owner: ADMIN_IDS.has(id),
    admin: dev.isAdmin(id),
  };
}

function devRooms() {
  return [...directory.rooms.values()].map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    phase: r.phase,
    visibility: r.visibility,
    stake: r.stake,
    people: r.connected.size,
    seats: r.seats.filter(Boolean).map((seat) => ({ name: seat.name, bot: !!seat.bot, userId: seat.bot ? null : seat.userId })),
  }));
}

function devState(userId) {
  const named = (id) => ({ id, name: nameOf(id) });
  const list = dev.list();
  return {
    type: 'devState',
    free: dev.isFree(userId),
    hidden: dev.isHidden(userId),
    rigged: isRigged(userId),
    muted: list.muted.map((m) => ({ ...named(m.id), until: m.until })),
    banned: list.banned.map(named),
    renamed: list.renamed.map((r) => ({ ...named(r.id), was: r.was })),
    rooms: devRooms(),
    funnel: ADMIN_IDS.has(userId) ? funnel.report(7) : [],
    role: staffRole(userId),
    admins: ADMIN_IDS.has(userId) ? adminIds().map(named) : [],
  };
}

function handleDev(ws, msg) {
  const me = ws.ctx.user.id;
  const role = staffRole(me);
  if (role !== 'dev' && !ADMIN_OPS.has(msg.op)) throw new Error('Only the game\'s owner can do that');
  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));
  const target = String(msg.userId || '');
  const needTarget = () => {
    if (!validId(target)) throw new Error('Pick a player first');
    if (ADMIN_IDS.has(target) && target !== me && ['mute', 'ban', 'rename'].includes(msg.op)) throw new Error("That's an owner account");
    if (role === 'admin' && dev.isAdmin(target) && target !== me && ['mute', 'rename'].includes(msg.op)) throw new Error("That's an admin account");
  };
  const done = (text) => {
    console.log(`Dev ${me}: ${text}`);
    if (validId(target)) send({ type: 'devInfo', info: devInfo(target) });
    send(devState(me));
    send({ type: 'devDone', text });
  };
  switch (msg.op) {
    case 'state':
      return send(devState(me));
    case 'admin': {
      needTarget();
      if (ADMIN_IDS.has(target)) throw new Error("That's an owner account");
      dev.setAdmin(target, !!msg.on);
      sendStaffBadges();
      sendTo(target, { type: 'role', admin: dev.isAdmin(target) });
      return done(`${msg.on ? 'made' : 'removed'} ${nameOf(target)} ${msg.on ? 'an admin' : 'as admin'}`);
    }
    case 'find': {
      const q = String(msg.q || '').trim().toLowerCase().slice(0, 40);
      if (!q) return send({ type: 'devFound', q, players: [] });
      const hits = [];
      for (const [id, name] of social.names) {
        if (id === q || String(name).toLowerCase().includes(q)) hits.push({ id, name, online: isOnline(id) });
        if (hits.length >= 25) break;
      }
      if (!hits.length && validId(q) && store.peek(q)) hits.push({ id: q, name: nameOf(q), online: isOnline(q) });
      hits.sort((a, b) => b.online - a.online || a.name.localeCompare(b.name));
      return send({ type: 'devFound', q, players: hits });
    }
    case 'lookup':
      needTarget();
      return send({ type: 'devInfo', info: devInfo(target) });
    case 'give': {
      needTarget();
      const amount = Number(msg.amount);
      if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 1e7) throw new Error('Type a whole number of coins or gems');
      const gems = msg.currency === 'gems';
      const now = gems ? store.adminGems(target, amount) : store.adminCoins(target, amount);
      store.flush();
      return done(`${amount > 0 ? 'gave' : 'took'} ${Math.abs(amount)} ${gems ? 'gems' : 'coins'} ${amount > 0 ? 'to' : 'from'} ${nameOf(target)} (now ${now})`);
    }
    case 'message': {
      needTarget();
      const coins = Math.max(0, Math.min(1e6, Math.floor(Number(msg.coins) || 0)));
      inbox.message(target, msg.title, msg.body, coins);
      if (coins) store.adminCoins(target, coins);
      inbox.flush();
      store.flush();
      sendInbox(target);
      return done(`messaged ${nameOf(target)}${coins ? ` with ${coins} coins` : ''}`);
    }
    case 'mute': {
      needTarget();
      const minutes = Math.trunc(Number(msg.minutes) || 0);
      dev.mute(target, minutes);
      if (minutes) sendTo(target, { type: 'error', message: "You're muted and can't chat right now" });
      return done(minutes ? `muted ${nameOf(target)} ${minutes < 0 ? 'for good' : `for ${minutes} min`}` : `unmuted ${nameOf(target)}`);
    }
    case 'ban': {
      needTarget();
      dev.ban(target, !!msg.on);
      if (msg.on) {
        for (const c of [...(userSockets.get(target) || [])]) {
          if (c.readyState === 1) c.send(JSON.stringify({ type: 'error', message: "You can't play Ludo any more" }));
          leaveRoom(c);
          c.close(4003, 'Banned');
        }
      }
      return done(`${msg.on ? 'banned' : 'unbanned'} ${nameOf(target)}`);
    }
    case 'rename': {
      needTarget();
      const was = msg.on ? nameOf(target) : dev.renamed[target]?.was;
      dev.rename(target, !!msg.on, was);
      const name = msg.on ? dev.nameFor(target, was) : was || nameOf(target);
      social.names.set(target, name);
      social.save();
      for (const c of userSockets.get(target) || []) {
        c.ctx.user = { ...c.ctx.user, name };
        const seat = c.ctx.room?.seats.find((st) => st && st.userId === target);
        if (seat) seat.name = name;
        if (c.ctx.room) broadcast(c.ctx.room);
      }
      return done(msg.on ? `reset ${was}'s name` : `gave ${name} their name back`);
    }
    case 'free':
      dev.setFree(me, !!msg.on);
      sendProfile(me);
      return done(`free shop ${msg.on ? 'on' : 'off'}`);
    case 'hide': {
      dev.setHidden(me, !!msg.on);
      sendStaffBadges();
      return done(`DEV badge ${msg.on ? 'hidden' : 'shown'}`);
    }
    case 'rig':
      if (msg.on) rig(me, Math.min(24 * 60, Math.max(1, Number(msg.minutes) || 60)));
      else unrig(me);
      return done(`rigged dice ${msg.on ? 'on' : 'off'}`);
    case 'watch': {
      const room = directory.get(String(msg.roomId || ''));
      if (!room) throw new Error('That room has closed');
      if (room === ws.ctx.room) return broadcast(room);
      leaveRoom(ws);
      if (msg.hidden) {
        // hidden: gets the room's updates, but isn't in it (no name in the list, not counted)
        ws.ctx.hidden = true;
        ws.ctx.room = room;
        room.clients.add(ws);
        broadcast(room);
        return done(`watching ${room.name} hidden`);
      }
      directory.keep(room);
      room.connect(ws.ctx.user); // watching: in the room, but not taking a seat
      enterRoom(ws, room);
      return done(`watching ${room.name}`);
    }
    case 'end': {
      const room = directory.get(String(msg.roomId || ''));
      if (!room) throw new Error('That room has closed');
      if (room.phase !== 'playing') throw new Error("That room isn't in a game");
      room.abandon('The game was ended by the owner. No coins this time; stakes were given back.');
      room.systemChat('The game was ended by the owner. No coins this time; stakes were given back.');
      broadcast(room);
      listsChanged();
      return done(`ended the game in ${room.name}`);
    }
    default:
      throw new Error('Unknown action');
  }
}

function handleLobby(ws, msg) {
  const { user, instanceId } = ws.ctx;
  if (msg.op === 'create') {
    leaveRoom(ws);
    const room = directory.create(user, {
      visibility: msg.visibility,
      mode: msg.mode,
      stake: Number(msg.stake) || 0,
      winnerTakeAll: msg.winnerTakeAll === true,
      quick: msg.quick === true,
      instanceId,
      extra: { onKick: (userId) => kickFromRoom(room, userId) },
    });
    return enterRoom(ws, room);
  }
  if (msg.op === 'join') {
    const withCode = !!msg.code;
    const room = withCode ? directory.findCode(msg.code) : directory.get(String(msg.id || ''));
    if (!room) throw new Error(withCode ? 'No room with that code' : 'That room has closed');
    if (room === ws.ctx.room) return broadcast(room);
    directory.check(room, user, { instanceId, withCode });
    leaveRoom(ws);
    directory.join(room, user, { instanceId, withCode });
    return enterRoom(ws, room);
  }
  if (msg.op === 'play') {
    // "Play now": sit down in an open game, or start a public one for others to find
    const open = directory.findOpen(user, instanceId);
    if (open) {
      leaveRoom(ws);
      directory.join(open, user, { instanceId });
      return enterRoom(ws, open);
    }
    leaveRoom(ws);
    const room = directory.create(user, { visibility: 'public', instanceId, extra: { onKick: (userId) => kickFromRoom(room, userId) } });
    enterRoom(ws, room);
    return ws.send(JSON.stringify({ type: 'playNew' }));
  }
  if (msg.op === 'leave') return leaveRoom(ws);
  if (msg.op === 'list') return sendList(ws);
}

async function resolveUser(hello, req = null) {
  if (hello.accessToken) {
    const tokenKey = createHash('sha256').update(hello.accessToken).digest('hex');
    const cached = tokenCache.get(tokenKey);
    if (cached) return cached;
    const r = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${hello.accessToken}` },
    });
    if (!r.ok) throw new Error('Discord auth failed');
    const u = await r.json();
    const user = { id: u.id, name: u.global_name || u.username, avatar: u.avatar || '' };
    tokenCache.set(tokenKey, user);
    return user;
  }
  // The website: signed in with Discord (the store's sign-in cookie, sent with the socket)
  if (req && !hello.accessToken) {
    const data = stripe.verifyToken(readCookies(req)[STORE_COOKIE]);
    if (data?.userId && /^\d{5,25}$/.test(String(data.userId))) return { id: String(data.userId), name: String(data.name || 'Player').slice(0, 40), avatar: String(data.avatar || '') };
  }
  if (!ALLOW_GUESTS) throw new Error('Open this inside Discord');
  const name = String(hello.guestName || 'Guest').slice(0, 24);
  const id = /^[a-z0-9-]{8,40}$/i.test(hello.guestId || '') ? `guest-${hello.guestId}` : `guest-${randomUUID()}`;
  return { id, name };
}

wss.on('connection', (ws, req) => {
  // ws reports oversized frames (and broken sockets) through 'error'; without a listener it crashes
  // the process — so it's attached before anything can return early.
  ws.on('error', () => {});
  const ip = clientIp(req);
  if (wss.clients.size > MAX_SOCKETS_TOTAL) return ws.close(1013, 'Server busy');
  if ((socketsByIp.get(ip) || 0) >= MAX_SOCKETS_PER_IP || !connLimiter.hit(ip)) {
    return ws.close(1008, 'Too many connections');
  }
  socketsByIp.set(ip, (socketsByIp.get(ip) || 0) + 1);

  // user: who this is; instanceId: their Discord call ('local' in a browser); room: where they are
  ws.ctx = { user: null, instanceId: null, room: null };
  ws.isAlive = true;
  ws.on('pong', () => (ws.isAlive = true));

  const bucket = new TokenBucket({ capacity: MAX_MSG_BURST, refillPerSec: MSG_PER_SEC });
  let drops = 0;
  let lastSlowNotice = 0;
  const helloTimer = setTimeout(() => {
    if (!ws.ctx.user) ws.close(1008, 'Login timed out');
  }, HELLO_TIMEOUT_MS);

  const send = (obj) => ws.readyState === 1 && ws.send(JSON.stringify(obj));

  ws.on('message', async (raw) => {
    ws.isAlive = true;
    if (!bucket.take()) {
      drops += 1;
      const now = Date.now();
      if (now - lastSlowNotice >= SLOW_NOTICE_MS) {
        lastSlowNotice = now;
        send({ type: 'error', message: 'Slow down' });
      }
      if (drops >= MAX_MSG_DROPS) ws.close(1008, 'Too many messages');
      return;
    }
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (msg.type === 'ping') return send({ type: 'pong', t: msg.t });
    try {
      const { ctx } = ws;
      if (msg.type === 'hello') {
        if (ctx.user || ctx.helloPending) return; // already in, or Discord is being asked right now
        if (!helloLimiter.hit(ip)) {
          send({ type: 'error', message: 'Too many logins' });
          return ws.close(1008, 'Too many logins');
        }
        ctx.helloPending = true;
        let user;
        try {
          user = await resolveUser(msg, req);
        } finally {
          ctx.helloPending = false;
        }
        if (ws.readyState !== 1) return; // closed while we were checking with Discord
        clearTimeout(helloTimer);
        if (dev.isBanned(user.id)) {
          send({ type: 'error', message: "You can't play Ludo any more" });
          return ws.close(4003, 'Banned');
        }
        user = { ...user, name: dev.nameFor(user.id, user.name) }; // (a name the owner reset)
        if ((userSockets.get(user.id)?.size || 0) >= MAX_SOCKETS_PER_USER) {
          send({ type: 'error', message: 'Too many open connections' });
          return ws.close(1008, 'Too many open connections');
        }
        ctx.user = user;
        ctx.instanceId = String(msg.instanceId || 'local').slice(0, 100);
        if (!userSockets.has(user.id)) userSockets.set(user.id, new Set());
        userSockets.get(user.id).add(ws);
        notifier.cancel(user.id); // back in the game: waiting pings are read here
        const isNew = !store.peek(user.id);
        store.get(user.id);
        funnel.hit(user.id, 'menu'); // opened the game today
        const loginXp = store.passLogin(user.id); // the day's first visit: Battle Pass XP
        // A first visit through someone's invite: Discord's share link says who shared it; a DM
        // invite sent while they were away counts too.
        if (isNew) store.setReferrer(user.id, msg.referrerId || dmInvites.get(user.id)?.from);
        dmInvites.delete(user.id);
        social.seen(user.id, user.name, user.id.startsWith('guest-') ? undefined : user.avatar);
        send({ type: 'welcome', you: { id: user.id, name: user.name, avatar: !user.id.startsWith('guest-'), dev: ADMIN_IDS.has(user.id), admin: staffRole(user.id) === 'admin' }, devs: shownDevs(), admins: adminIds() });
        sendProfile(user.id);
        if (loginXp) send({ type: 'passXp', xp: PASS_XP.login, tier: loginXp.tier, tierUp: loginXp.tier > loginXp.before, login: true });
        sendList(ws);
        listsChanged(); // everyone's "players online" count
        sendAwards(user.id); // any leaderboard prizes won while they were away
        sendQuests(user.id);
        maybeInvite(ws, user.id).catch(() => {});
        claimPurchases(user.id); // bought something while the game was closed?
        if (userSockets.get(user.id).size === 1) friendsChanged(user.id); // just came online
        sendFriends(user.id); // their own list, every connect (friendsChanged skips the person themselves)
        sendInbox(user.id);
        sendDmSummary(user.id);
        // Back after a refresh or a dropped connection: return to the same room if it's still open
        const room = msg.rejoin && directory.findCode(msg.rejoin);
        if (room) {
          try {
            directory.join(room, user, { instanceId: ctx.instanceId, withCode: true });
            enterRoom(ws, room);
          } catch (err) {
            send({ type: 'left', message: err.message });
          }
        } else if (msg.rejoin) {
          send({ type: 'left', message: null }); // it closed while they were away
        }
        return;
      }
      if (!ctx.user) return send({ type: 'error', message: 'Not connected yet' });
      if (msg.type === 'lobby') return handleLobby(ws, msg);
      if (msg.type === 'claimPurchases') {
        if (!purchaseLimiter.hit(ctx.user.id)) return;
        return claimPurchases(ctx.user.id);
      }
      if (msg.type === 'checkout') {
        const reqId = String(msg.reqId || '').slice(0, 64);
        if (!stripe.enabled) return send({ type: 'checkoutUrl', reqId, error: 'Web checkout is not enabled' });
        if (ctx.user.id.startsWith('guest-')) return send({ type: 'checkoutUrl', reqId, error: 'Sign in with Discord first' });
        if (!purchaseLimiter.hit(`tok:${ctx.user.id}`)) return send({ type: 'checkoutUrl', reqId, error: 'Too many requests — wait a moment' });
        const itemId = typeof msg.itemId === 'string' && stripe.hasPrice(msg.itemId) ? msg.itemId : '';
        if (itemId === 'starter' && store.peek(ctx.user.id)?.starter) return send({ type: 'checkoutUrl', reqId, error: 'You already have the Starter Pack' });
        const token = stripe.signToken({ userId: ctx.user.id, name: ctx.user.name, itemId }, 30 * 60_000);
        const url = itemId ? `${PUBLIC_URL}/pay?t=${encodeURIComponent(token)}` : `${PUBLIC_URL}/store?t=${encodeURIComponent(token)}`;
        return send({ type: 'checkoutUrl', reqId, itemId, url });
      }
      if (msg.type === 'leaderboard') return send({ type: 'leaderboard', boards: leaderboard.view(ctx.user.id) });
      if (msg.type === 'quests') return send({ type: 'quests', quests: quests.view(ctx.user.id), weekly: weekly.view(ctx.user.id) });
      if (msg.type === 'invite') return store.answerInvite(ctx.user.id, String(msg.answer), SNOOZE_MS);
      if (msg.type === 'daily') return send({ type: 'daily', ...store.rollDaily(ctx.user.id) });
      if (msg.type === 'friend') {
        const id = String(msg.id || '');
        if (msg.op === 'invites') social.setInvites(ctx.user.id, !!msg.on);
        else if (msg.op === 'pings') social.setPings(ctx.user.id, msg.kind === 'dm' ? 'dm' : 'mention', !!msg.on);
        else if (msg.op === 'quiet') social.setQuiet(ctx.user.id, msg.quiet || null);
        else if (msg.op === 'add') {
          guestCheck(ctx.user);
          const r = social.request(ctx.user.id, id);
          if (r === 'sent') sendTo(id, { type: 'friendRequest', from: { id: ctx.user.id, name: ctx.user.name } });
          if (r === 'accepted') inbox.add(id, { kind: 'friendAccepted', from: ctx.user.id, name: ctx.user.name });
          send({ type: 'friendResult', result: r, id });
          return bothChanged(ctx.user.id, id);
        } else if (msg.op === 'accept') {
          social.accept(ctx.user.id, id);
          inbox.add(id, { kind: 'friendAccepted', from: ctx.user.id, name: ctx.user.name });
          return bothChanged(ctx.user.id, id);
        } else if (msg.op === 'decline') {
          social.decline(ctx.user.id, id);
          return bothChanged(ctx.user.id, id);
        } else if (msg.op === 'cancel') {
          social.cancel(ctx.user.id, id);
          return bothChanged(ctx.user.id, id);
        } else if (msg.op === 'remove') {
          social.removeFriend(ctx.user.id, id);
          return bothChanged(ctx.user.id, id);
        } else if (msg.op === 'block') {
          social.block(ctx.user.id, id);
          sendDmSummary(ctx.user.id);
          return bothChanged(ctx.user.id, id);
        } else if (msg.op === 'unblock') {
          social.unblock(ctx.user.id, id);
          sendDmSummary(ctx.user.id);
          return sendFriends(ctx.user.id);
        }
        return sendFriends(ctx.user.id);
      }
      if (msg.type === 'inbox') {
        if (msg.op === 'read') inbox.markRead(ctx.user.id);
        return sendInbox(ctx.user.id);
      }
      if (msg.type === 'inspect') {
        const targetId = String(msg.userId || '');
        if (!/^(\d{5,25}|guest-[a-z0-9-]{8,48})$/i.test(targetId)) return;
        const p = store.peek(targetId);
        const meSocial = social.user(ctx.user.id);
        let friendState = 'none';
        if (targetId === ctx.user.id) friendState = 'self';
        else if (targetId.startsWith('guest-') || ctx.user.id.startsWith('guest-')) friendState = 'guest';
        else if (meSocial.friends.includes(targetId)) friendState = 'friends';
        else if (meSocial.out.some((r) => r.id === targetId)) friendState = 'sent';
        else if (meSocial.in.some((r) => r.id === targetId)) friendState = 'incoming';
        const badges = p?.badges || {};
        const level = p ? playerLevel(p) : 1;
        const monthLb = leaderboard.boards?.month?.scores?.[targetId];
        const allLb = leaderboard.allTime?.scores?.[targetId];
        const botWins = p?.played?.botWins || 0;
        const botGames = p?.played?.botGames || 0;
        const wins = Math.max(p?.played?.wins || 0, (p?.stats?.win || 0) + botWins, (allLb?.wins || 0) + botWins, (monthLb?.wins || 0) + botWins);
        const games = Math.max(p?.played?.games || 0, (allLb?.games || 0) + botGames, (monthLb?.games || 0) + botGames, wins);
        const captures = (p?.stats?.capture || 0) + (p?.played?.botCaptures || 0);
        const sixes = (p?.stats?.six || 0) + (p?.played?.botSixes || 0);
        return send({
          type: 'playerProfile',
          user: {
            id: targetId,
            name: social.names.get(targetId) || monthLb?.name || allLb?.name || 'Player',
            avatar: !targetId.startsWith('guest-') && social.avatars.has(targetId),
            vip: !!(p && store.passActive(p)),
            frame: p?.equipped?.frame || 'frame-none',
            title: p?.title || '',
            badges,
            pins: Array.isArray(p?.pins) ? p.pins : [],
            level,
            stats: { games, wins, captures, sixes, botGames },
            friendState,
            blocked: social.isBlocked(ctx.user.id, targetId),
            closed: social.closed.has(targetId), // only hears from people they added (the owner)
          },
        });
      }
      if (msg.type === 'dev') {
        if (!staffRole(ctx.user.id)) throw new Error('Only the game\'s owner can do that');
        return handleDev(ws, msg);
      }
      if (msg.type === 'announce') {
        if (!ADMIN_IDS.has(ctx.user.id)) throw new Error('Only the game\'s owner can post announcements');
        if (msg.op === 'delete') {
          inbox.unannounce(String(msg.id || ''));
          for (const uid of userSockets.keys()) sendInbox(uid);
          return;
        }
        const item = inbox.announce(msg.title, msg.body);
        console.log(`Announcement by ${ctx.user.id}: ${item.title}`);
        return announceToAll(item);
      }
      if (msg.type === 'friendInvite') return inviteFriend(ws, String(msg.to || ''));
      if (msg.type === 'lobbyChat') return handleLobbyChat(ws, msg);
      if (msg.type === 'dm') return handleDm(ws, msg);
      if (msg.type === 'pass') {
        const given = msg.op === 'claimAll' ? store.claimAllPass(ctx.user.id) : [{ lane: msg.lane, tier: Number(msg.tier), ...store.claimPass(ctx.user.id, String(msg.lane), Number(msg.tier)) }];
        sendProfile(ctx.user.id);
        return send({ type: 'passClaimed', given });
      }
      if (msg.type === 'translate') return handleTranslate(ws, msg);
      if (msg.type === 'trFeedback') return handleTrFeedback(ws, msg);
      if (msg.type === 'chatLang') {
        if (LANGS.has(msg.lang)) ctx.chatLang = msg.lang;
        return;
      }
      if (msg.type === 'support') {
        // ⚙ Settings → Contact the developer. The room and device help with bug reports.
        const room = ctx.room;
        const context = {
          room: room?.code,
          mode: room?.mode,
          phase: room?.phase,
          device: String(msg.device || '').slice(0, 200),
          version: String(msg.version || '').slice(0, 100),
        };
        const attach = msg.attach && typeof msg.attach === 'object' ? { size: Number(msg.attach.size) } : null;
        support
          .submit({ userId: ctx.user.id, name: ctx.user.name, kind: msg.kind, answers: msg.answers, attach, context })
          .then((r) => send({ type: 'supportSent', ...r }))
          .catch((err) => send({ type: 'supportError', message: err.message }));
        return;
      }
      if (msg.type === 'action') {
        if (!ctx.room) throw new Error('Join a room first');
        // the room's whole chat, once, when you arrive (updates only carry the newest messages)
        if (msg.action === 'chatHistory') return send({ type: 'chatHistory', roomId: ctx.room.id, msgs: ctx.room.chat });
        if (ctx.hidden) {
          if (msg.action === 'typing') return;
          throw new Error("You're watching hidden: leave the room to play or chat");
        }
        if (msg.action === 'chat') {
          dev.checkChat(ctx.user.id);
          return ctx.room.handle(ctx.user, { ...msg, lang: ctx.chatLang || '' });
        }
        return ctx.room.handle(ctx.user, msg);
      }
      if (msg.type === 'track') return funnel.hit(ctx.user.id, ['shopOpen', 'itemView', 'nudgeSeen', 'nudgeTap'].includes(msg.ev) ? msg.ev : '');
      if (msg.type === 'shop') {
        if (msg.op === 'buy' || msg.op === 'buySet') {
          try {
            if (msg.op === 'buy') store.buy(ctx.user.id, msg.item);
            else store.buySet(ctx.user.id, msg.item);
            funnel.hit(ctx.user.id, 'buy');
          } catch (err) {
            funnel.hit(ctx.user.id, 'buyFail', err.message);
            console.log(`Buy failed for ${ctx.user.id} (${msg.item}): ${err.message}`);
            throw err;
          }
        }
        else if (msg.op === 'equip') store.equip(ctx.user.id, msg.item);
        else if (msg.op === 'look') store.setLook(ctx.user.id, String(msg.item || ''), Number(msg.level)); // a token that levels up
        // badges: the title under your name, and the badges pinned beside it
        else if (msg.op === 'title') store.setTitle(ctx.user.id, typeof msg.badge === 'string' ? msg.badge : '');
        else if (msg.op === 'pins') store.setPins(ctx.user.id, msg.pins);
        else return;
        if (ctx.room) broadcast(ctx.room); // skins and themes are visible to everyone
      }
    } catch (err) {
      send({ type: 'error', message: err.message || 'Something went wrong' });
    }
  });

  ws.on('close', () => {
    clearTimeout(helloTimer);
    lobbyListeners.delete(ws);
    const n = (socketsByIp.get(ip) || 1) - 1;
    if (n > 0) socketsByIp.set(ip, n);
    else socketsByIp.delete(ip);
    const { user, room } = ws.ctx;
    if (!user) return;
    const sockets = userSockets.get(user.id);
    sockets?.delete(ws);
    if (sockets?.size === 0) {
      userSockets.delete(user.id);
      listsChanged(); // one fewer online
      friendsChanged(user.id);
    }
    if (room && ws.ctx.hidden) room.clients.delete(ws);
    else if (room) {
      ws.ctx.room = null;
      room.clients.delete(ws);
      room.disconnect(user);
      directory.left(room);
      listsChanged();
    }
  });
});

// Drop dead connections.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 15_000);

// Save coins and open rooms before exiting (pm2 restart sends SIGINT).
let stopping = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    // Rooms keep a chat line about it (saved with them), and open pages get a note and a
    // "service restart" close, so they say "updating" while they reconnect instead of just "offline".
    try {
      announce('🔧 Restarting for an update. Reconnecting in a few seconds…', 'restart');
    } catch (err) {
      console.error(`Couldn't announce the restart: ${err.message}`);
    }
    saveRooms();
    store.flush();
    leaderboard.flush();
    lobbyChat.flush();
    trFeedback.flush();
    dms.flush();
    quests.flush();
    weekly.flush();
    support.save();
    social.flush();
    dev.flush();
    funnel.flush();
    inbox.flush();
    for (const ws of wss.clients) ws.close(1012, 'Server update');
    setTimeout(() => process.exit(0), 300); // a moment for those messages to go out
  });
}

restoreRooms(); // last, once everything rooms talk to is set up

server.listen(PORT, () => {
  console.log(`Ludo server running on http://localhost:${PORT}`);
  if (!CLIENT_ID) console.log('⚠  DISCORD_CLIENT_ID is not set — only guest (browser) mode will work.');
  if (FREE_SHOP) console.log('🛒 FREE_SHOP is on — every shop item costs 0 coins.');
  if (!support.enabled) console.log('📬 Support requests are only saved to data/support.json: set DISCORD_BOT_TOKEN and SUPPORT_USER_ID in .env to get them in your DMs.');
});
