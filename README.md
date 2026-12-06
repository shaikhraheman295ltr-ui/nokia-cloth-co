# NOKIA CLOTH CO. — SS26

**Live demo → [nokia-cloth-co.vercel.app](https://nokia-cloth-co.vercel.app)**

Single-page, zero-build e-commerce front-end for a small-batch clothing brand.
Dark brutalist-minimal design: **Charcoal × Moonlit Silver × Acid Lime** (lime
reserved for CTAs, tags and active states only).

## Run it

Any static server from this folder, e.g.:

```
python -m http.server 8399
```

→ http://localhost:8399/index.html

No build step. No npm. Lenis (optional smooth scroll) is vendored locally in
`vendor/` — the page is fully functional if it fails to load.

## Deploy

Static, zero-config. The repo is linked to the Vercel project `nokia-cloth-co`
and pushes to `main` ship to production. Manual deploy:

```
vercel --prod
```

## Files

| File | What it is |
|---|---|
| `index.html` | Full page structure: ticker, dock header, hero, featured, shop, story, trust, RED TAG, lookbook rows, newsletter, cart drawer, quick-view dialog |
| `styles.css` | Design tokens + all components, responsive @1100/@760/@600, reduced-motion block |
| `main.js` | One IIFE: hero canvas engine, renders, filters, quick view, cart, lookbook rows, newsletter, UX utilities |
| `frames/` | Hero sequence `66.webp … 264.webp` (scrub range; `66.webp` is the first paint + reduced-motion still) |
| `videos/` | `v1..v5.mp4` + `poster-01..05.jpg` (720×1280 portrait look films) |
| `images/` | `product-01..15.jpg` product shots |

## How the big pieces work

**Hero** — 420vh sticky section. The canvas paints frame `66.webp` immediately,
then scrubs `66 → 264` as you scroll (lerp smoothing). The wordmark is
centered and driven from a single render loop; scroll position is reset on
load (`history.scrollRestoration = 'manual'`) so it always opens centered.

**Lookbook** — each chapter is its own editorial row: a 9:16 reel tile with
a red tag chip + a side bio card (zigzag on desktop, stacked on mobile).
IntersectionObserver plays whatever is on screen, pauses the rest, and
highlights the strongest chapter. Chapter buttons scroll to their row.
No pinning / scroll-jacking anywhere.

**Cart / Quick view** — quick view is a native `<dialog>`; size buttons are
delegated from one bound listener (re-opening never double-binds). Cart
items persist in `localStorage` under `nokia-cart-v1`, keyed by
`id` + `size` pairs. Front-end demo only — `CHECKOUT` is disabled.

**Filters** — category / price / size chips filter shop cards via
`data-*` attributes; the five reserved slots (04 + 09 await a re-shoot, 16–18
are DROP 02) only appear under the default "ALL" view.

## Editing

- Products live in `PRODUCTS` in `main.js` (13 live + 5 placeholder slots).
- Lookbook copy lives in `CONFIG.chapters` in `main.js` (`tag/title/src/poster/bio`).
- To preview newer image formats, add `'webp'` / `'avif'` to `CONFIG.formats`
  — a missing file just falls back to the source JPG.
- When you change `main.js` / `styles.css` and need browsers to drop their
  cached copy, bump the version query in `index.html` (`main.js?v=2` → `?v=3`).
