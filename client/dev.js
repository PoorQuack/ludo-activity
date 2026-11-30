// The owner's tools: the Developer page in Settings (testing switches, find a player, rooms,
// people muted / banned / renamed) and the player lookup with its actions. Only shown to owner
// accounts (the server checks every action again).
import { t } from './i18n.js';
import { ITEMS } from '../shared/shop.js';

let ctx = null; // { send(obj), toast(text, kind), inspectPlayer(id, name), page: element }
let state = null; // the latest devState
let found = { q: '', players: [] };
let lookup = null; // the player open in the lookup panel

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dev = (obj) => ctx?.send({ type: 'dev', ...obj });

export function initDev(options) {
  ctx = options;
  ctx.page.addEventListener('click', onClick);
  ctx.page.addEventListener('submit', onSubmit);
}

// The page was opened: ask for a fresh state
export function openDevPage() {
  dev({ op: 'state' });
  render();
}

// Open one player's lookup (from their player card, or a search result)
export function openDevLookup(userId) {
  lookup = { id: userId, loading: true };
  dev({ op: 'lookup', userId });
  ctx.openPage?.();
  render();
}

export function onDevMessage(msg) {
  if (msg.type === 'devState') state = msg;
  else if (msg.type === 'devFound') found = msg;
  else if (msg.type === 'devInfo') lookup = msg.info;
  else if (msg.type === 'devDone') ctx.toast(`✓ ${msg.text}`, 'ok', 2500);
  render();
}

const until = (ms) => (ms === 0 ? t('for good') : t('until {time}', { time: new Date(ms).toLocaleString(document.documentElement.lang || undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' }) }));
const sw = (op, on, label, note) =>
  `<div class="set-row"><div class="set-row-text"><b>${esc(label)}</b><small>${esc(note)}</small></div><button type="button" class="switch" role="switch" aria-checked="${on}" data-dev-switch="${op}" aria-label="${esc(label)}"><i></i></button></div>`;

function render() {
  const el = ctx?.page;
  if (!el) return;
  const s = state || { free: false, hidden: false, rigged: false, muted: [], banned: [], renamed: [], rooms: [], admins: [] };
  const owner = s.role !== 'admin'; // Admins get the moderation part only
  const rooms = s.rooms.length
    ? s.rooms
        .map(
          (r) => `<li class="dev-room">
            <div><b>${esc(r.name)}</b> <small>${esc(r.code || '')} · ${esc(r.visibility === 'public' ? t('Public') : t('Private'))} · ${esc(r.phase === 'playing' ? t('In game') : r.phase === 'finished' ? t('Finished') : t('Lobby'))}${r.stake ? ` · 🪙${r.stake}` : ''}</small>
            <small>${r.seats.map((seat) => esc(seat.bot ? `🤖 ${seat.name}` : seat.name)).join(', ') || esc(t('No one seated'))} · ${esc(t('{n} watching or playing', { n: r.people }))}</small></div>
            <span class="dev-acts"><button type="button" class="btn small" data-dev-watch="${esc(r.id)}" data-hidden="1">👁 ${esc(t('Watch hidden'))}</button><button type="button" class="btn small quiet" data-dev-watch="${esc(r.id)}">${esc(t('Watch'))}</button>${r.phase === 'playing' ? `<button type="button" class="btn small danger" data-dev-end="${esc(r.id)}">${esc(t('End game'))}</button>` : ''}</span>
          </li>`,
        )
        .join('')
    : `<li class="dev-empty">${esc(t('No rooms open right now'))}</li>`;
  const people = (list, kind) =>
    list.length
      ? list
          .map((p) => `<li><button type="button" class="link-btn" data-dev-open="${esc(p.id)}">${esc(p.name)}</button> <small>${esc(kind === 'muted' ? until(p.until) : kind === 'renamed' ? t('was {name}', { name: p.was }) : '')}</small></li>`)
          .join('')
      : `<li class="dev-empty">${esc(t('Nobody'))}</li>`;
  el.innerHTML = `
    ${lookup ? lookupHtml(lookup, owner) : ''}
    <div class="set-label">${esc(t('Find a player'))}</div>
    <form class="dev-find" data-dev-form="find"><input name="q" type="search" maxlength="40" autocomplete="off" placeholder="${esc(t('Name or Discord ID'))}" value="${esc(found.q)}" /><button type="submit" class="btn small">${esc(t('Search'))}</button></form>
    <ul class="dev-list">${found.players.map((p) => `<li><button type="button" class="link-btn" data-dev-open="${esc(p.id)}">${p.online ? '🟢 ' : ''}${esc(p.name)}</button> <small>${esc(p.id)}</small></li>`).join('') || (found.q ? `<li class="dev-empty">${esc(t('No one found'))}</li>` : '')}</ul>

    ${owner ? funnelHtml(s.funnel || []) : ''}
    ${owner ? `
    <div class="set-label">${esc(t('Testing'))}</div>
    ${sw('free', s.free, t('Free shop'), t('Everything costs 0 for you, sets too, even when they aren’t on offer.'))}
    ${sw('rig', s.rigged, t('Rigged dice'), t('You start every turn with two 6s for an hour. Those games pay no coins or points.'))}
    ${sw('hide', s.hidden, t('Hide my DEV badge'), t('Play like a normal player: no DEV badge next to your name.'))}` : ''}

    <div class="set-label">${esc(t('Rooms'))} <button type="button" class="btn small quiet" data-dev-refresh>${esc(t('Refresh'))}</button></div>
    <ul class="dev-list">${rooms}</ul>

    <div class="set-label">${esc(t('Muted'))}</div><ul class="dev-list">${people(s.muted, 'muted')}</ul>
    <div class="set-label">${esc(t('Banned'))}</div><ul class="dev-list">${people(s.banned, 'banned')}</ul>
    ${owner ? `<div class="set-label">${esc(t('Admins'))}</div><ul class="dev-list">${people(s.admins || [], 'admins')}</ul>` : ''}
    <div class="set-label">${esc(t('Names reset'))}</div><ul class="dev-list">${people(s.renamed, 'renamed')}</ul>
    <small class="set-note">${esc(t('Announcements to everyone are posted from the Inbox.'))}</small>`;
}

// How players use the shop, day by day (players, not taps)
function funnelHtml(days) {
  if (!days.length) return '';
  const cols = [
    ['menu', t('Played')],
    ['nudgeSeen', t('Saw nudge')],
    ['nudgeTap', t('Tapped it')],
    ['shopOpen', t('Opened shop')],
    ['itemView', t('Opened an item')],
    ['buy', t('Bought')],
    ['buyFail', t('Buy failed')],
  ];
  const fails = {};
  for (const d of days) for (const [why, n] of Object.entries(d.fails || {})) fails[why] = (fails[why] || 0) + n;
  return `<div class="set-label">${esc(t('Shop, last 7 days'))}</div>
    <div class="dev-funnel"><table><thead><tr><th></th>${cols.map(([, label]) => `<th>${esc(label)}</th>`).join('')}</tr></thead><tbody>${days
      .map((d) => `<tr><th>${esc(d.day.slice(5))}</th>${cols.map(([k]) => `<td>${d.counts[k] || 0}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>
    ${Object.keys(fails).length ? `<small class="set-note">${esc(t('Why buys failed'))}: ${Object.entries(fails).map(([why, n]) => `${esc(why)} ×${n}`).join(' · ')}</small>` : ''}`;
}

function lookupHtml(u, owner = true) {
  if (u.loading) return `<div class="dev-card"><p>${esc(t('Loading…'))}</p></div>`;
  const items = (u.owned || []).map((id) => ITEMS[id]).filter(Boolean);
  const byType = {};
  for (const it of items) (byType[it.type] ||= []).push(t(it.name));
  const muted = u.mutedUntil !== null && u.mutedUntil !== undefined;
  const pl = u.played || {};
  const st = u.stats || {};
  return `<div class="dev-card">
    <div class="dev-card-head"><b>${u.online ? '🟢 ' : ''}${esc(u.name)}</b>${u.owner ? ' <span class="dev-tag">DEV</span>' : u.admin ? ' <span class="dev-tag admin-tag">ADMIN</span>' : ''}<button type="button" class="set-close" data-dev-close aria-label="${esc(t('Close'))}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
    <small class="dev-id">${esc(u.id)}${u.exists ? '' : ` · ${esc(t('never played'))}`}</small>
    ${u.room ? `<small>${esc(t('In {room}', { room: u.room.name }))} <button type="button" class="link-btn" data-dev-watch="${esc(u.room.id)}" data-hidden="1">${esc(t('Watch hidden'))}</button></small>` : ''}
    <div class="dev-stats">
      <span>🪙 <b>${(u.coins || 0).toLocaleString()}</b></span><span>💎 <b>${(u.gems || 0).toLocaleString()}</b></span>
      <span>${esc(t('Games'))} <b>${pl.games || 0}</b></span><span>${esc(t('Wins'))} <b>${pl.wins || st.win || 0}</b></span>
      <span>${esc(t('Purchases'))} <b>${u.purchases || 0}</b></span><span>${esc(t('Friends'))} <b>${u.friends || 0}</b></span>
      ${u.pass ? `<span>👑 ${esc(t('Battle Pass'))}</span>` : ''}${muted ? `<span>🔇 ${esc(until(u.mutedUntil))}</span>` : ''}${u.banned ? `<span>⛔ ${esc(t('Banned'))}</span>` : ''}
    </div>
    <details class="dev-owned"><summary>${esc(t('Owns {n} items', { n: items.length }))}</summary>${Object.entries(byType)
      .map(([type, names]) => `<p><b>${esc(type)}</b>: ${esc(names.join(', '))}</p>`)
      .join('')}</details>
    <button type="button" class="btn small quiet" data-dev-card="${esc(u.id)}">${esc(t('Open player card'))}</button>

    ${
      owner
        ? `<form class="dev-row" data-dev-form="give"><input name="amount" type="number" inputmode="numeric" step="1" placeholder="${esc(t('Amount (minus to take)'))}" required />
      <button type="submit" class="btn small" name="currency" value="coins">🪙 ${esc(t('Coins'))}</button><button type="submit" class="btn small" name="currency" value="gems">💎 ${esc(t('Gems'))}</button></form>
    <form class="dev-msg" data-dev-form="message"><input name="title" maxlength="80" placeholder="${esc(t('Message title'))}" required /><textarea name="body" maxlength="600" rows="2" placeholder="${esc(t('Message (optional)'))}"></textarea>
      <div class="dev-row"><input name="coins" type="number" min="0" step="1" inputmode="numeric" placeholder="${esc(t('Coins with it (optional)'))}" /><button type="submit" class="btn small">${esc(t('Send to their inbox'))}</button></div></form>`
        : ''
    }
    ${
      u.owner || (!owner && u.admin)
        ? ''
        : `<div class="dev-acts wrap">
      ${muted ? `<button type="button" class="btn small" data-dev-mute="0">${esc(t('Unmute'))}</button>` : `<button type="button" class="btn small" data-dev-mute="60">${esc(t('Mute 1 hour'))}</button><button type="button" class="btn small" data-dev-mute="1440">${esc(t('Mute 1 day'))}</button><button type="button" class="btn small" data-dev-mute="-1">${esc(t('Mute for good'))}</button>`}
      <button type="button" class="btn small" data-dev-rename="${u.renamed ? 0 : 1}">${esc(u.renamed ? t('Give their name back') : t('Reset their name'))}</button>
      ${owner ? `<button type="button" class="btn small${u.banned ? '' : ' danger'}" data-dev-ban="${u.banned ? 0 : 1}">${esc(u.banned ? t('Unban') : t('Ban from the game'))}</button>` : ''}
      ${owner && u.exists ? `<button type="button" class="btn small admin-btn" data-dev-admin="${u.admin ? 0 : 1}">${esc(u.admin ? t('Remove admin') : t('Make admin'))}</button>` : ''}
    </div>`
    }
  </div>`;
}

// Big actions take two taps (Discord blocks the browser's confirm boxes)
const armedAt = new Map();
function armed(key, warning) {
  if (Date.now() - (armedAt.get(key) || 0) < 4000) {
    armedAt.delete(key);
    return true;
  }
  armedAt.set(key, Date.now());
  ctx.toast(warning, 'notice', 4000);
  return false;
}

function onClick(e) {
  const b = e.target.closest('button');
  if (!b || b.type === 'submit') return;
  const d = b.dataset;
  if ('devSwitch' in d) return dev({ op: d.devSwitch, on: b.getAttribute('aria-checked') !== 'true' });
  if ('devRefresh' in d) return dev({ op: 'state' });
  if (d.devWatch) {
    ctx.closePage?.();
    return dev({ op: 'watch', roomId: d.devWatch, hidden: d.hidden === '1' });
  }
  if (d.devEnd) {
    if (!armed(`end:${d.devEnd}`, t('Tap End game again: nobody gets coins and stakes are given back.'))) return;
    return dev({ op: 'end', roomId: d.devEnd });
  }
  if (d.devOpen) return openDevLookup(d.devOpen);
  if (d.devCard) return ctx.inspectPlayer(d.devCard, lookup?.name);
  if ('devClose' in d) {
    lookup = null;
    return render();
  }
  if (!lookup?.id) return;
  if (d.devMute) return dev({ op: 'mute', userId: lookup.id, minutes: Number(d.devMute) });
  if (d.devAdmin) return dev({ op: 'admin', userId: lookup.id, on: d.devAdmin === '1' });
  if (d.devRename) return dev({ op: 'rename', userId: lookup.id, on: d.devRename === '1' });
  if (d.devBan) {
    const on = d.devBan === '1';
    if (on && !armed(`ban:${lookup.id}`, t('Tap Ban again to ban {name}: they can’t open the game until you unban them.', { name: lookup.name }))) return;
    return dev({ op: 'ban', userId: lookup.id, on });
  }
}

function onSubmit(e) {
  const form = e.target.closest('[data-dev-form]');
  if (!form) return;
  e.preventDefault();
  const data = new FormData(form);
  const kind = form.dataset.devForm;
  if (kind === 'find') return dev({ op: 'find', q: String(data.get('q') || '') });
  if (!lookup?.id) return;
  if (kind === 'give') {
    const amount = Math.trunc(Number(data.get('amount')));
    const currency = e.submitter?.value === 'gems' ? 'gems' : 'coins';
    if (!amount) return;
    return dev({ op: 'give', userId: lookup.id, amount, currency });
  }
  if (kind === 'message') {
    dev({ op: 'message', userId: lookup.id, title: String(data.get('title') || ''), body: String(data.get('body') || ''), coins: Math.max(0, Math.trunc(Number(data.get('coins')) || 0)) });
    form.reset();
  }
}
