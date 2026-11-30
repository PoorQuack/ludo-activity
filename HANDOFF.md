
## 2026-11-30 — `antigravity/animated-stickers`
- Replaced 5 static `calico` stickers (`joy`, `dizzy`, `sob`, `fuming`, `party`) with `256×256` multi-frame animated WebPs (< 60 KB each) built directly from the `origin/main` originals so dark-brown outlines, shading, and transparent backgrounds match the rest of the pack, with >= 8 px margin on all sides and fixed head/body/collar/bell placement.
- Removed `anim` from those 5 entries in `shared/shop.js` (keeping CSS `[data-anim]` off) and added `loading="lazy"` / `decoding="async"` in `client/item-view.js`.
- Verified `npm run build` and `npm test` (306/306 passing).
