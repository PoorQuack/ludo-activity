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
