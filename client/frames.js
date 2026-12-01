// Profile frames (shop type 'frame', VIP, paid in gems): a ring drawn around an avatar, in CSS
// (.pf[data-frame=…] in style.css). The same element is used in the menu's top bar, the seats,
// the players' list and the shop's previews, so a frame looks the same everywhere.

// Wraps `inner` (an <img> or any element; a plain silhouette if none) in a frame.
export function framedAvatar(frameId, inner = null, size = 40) {
  const pf = document.createElement('span');
  pf.className = 'pf';
  pf.style.setProperty('--pf', `${size}px`);
  setFrame(pf, frameId);
  const face = inner || document.createElement('span');
  if (!inner) face.className = 'pf-blank';
  face.classList.add('pf-face');
  pf.appendChild(face);
  return pf;
}

// Puts a frame on (or takes it off) an existing .pf element
export function setFrame(pf, frameId) {
  if (frameId && frameId !== 'frame-none') pf.dataset.frame = frameId;
  else delete pf.dataset.frame;
  // Frame effects (glints, pulses, a glowing eye) run on the wall clock: pictures are rebuilt on
  // every game update, and an effect started from zero each time kept fading in and out
  pf.style.setProperty('--pf-t', `-${(Date.now() / 1000).toFixed(3)}s`);
  setMoving(pf, frameId);
}

// Frames with moving parts (more than the two layers CSS gives a frame): extra elements inside
// the picture, styled in style.css. Clockwork: gears turning behind the ring, and hands over the
// picture showing the real time (a CSS rotation started at the right point of the day, so it
// keeps time with no timers).
const MOVING = {
  'frame-clock'(box) {
    const now = new Date();
    const sec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
    box.innerHTML = '<i class="pf-gear big"></i><i class="pf-gear small"></i><i class="pf-hand hour"></i><i class="pf-hand min"></i>';
    box.querySelector('.hour').style.animationDelay = `-${sec % 43200}s`;
    box.querySelector('.min').style.animationDelay = `-${sec % 3600}s`;
    // the gears too: cards are rebuilt on every game update, and a gear started from zero each
    // time jumped back; set from the clock, a new gear carries on exactly where the old one was
    const ms = Date.now();
    box.querySelector('.big').style.animationDelay = `-${(ms % 14000) / 1000}s`;
    box.querySelector('.small').style.animationDelay = `-${(ms % 7000) / 1000}s`;
  },
  // Angel Wings: the two upper wings flap behind the ring, timed from the clock like the gears
  'frame-angel'(box) {
    box.innerHTML = '<i class="pf-wing l"></i><i class="pf-wing r"></i>';
    const d = `-${(Date.now() % 2600) / 1000}s`;
    for (const w of box.children) w.style.animationDelay = d;
  },
  // Dragon: eyes flare, a small fire burns at the nostrils, then smoke puffs out; clock-timed
  'frame-dragon'(box) {
    box.innerHTML = '<i class="pf-dfx eyes"></i><i class="pf-dfx smoke c"></i><i class="pf-dfx fire l"></i><i class="pf-dfx fire r"></i><i class="pf-dfx smoke a"></i><i class="pf-dfx smoke b"></i>';
    const d = `-${(Date.now() % 7000) / 1000}s`;
    for (const el of box.children) el.style.animationDelay = d;
  },
};
function setMoving(pf, frameId) {
  let box = pf.querySelector(':scope > .pf-moving');
  const make = MOVING[frameId];
  if (!make) return box?.remove();
  if (box?.dataset.for === frameId) return;
  if (!box) {
    box = document.createElement('span');
    box.className = 'pf-moving';
    box.setAttribute('aria-hidden', 'true');
    pf.appendChild(box);
  }
  box.dataset.for = frameId;
  make(box);
}
