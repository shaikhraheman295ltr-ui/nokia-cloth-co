/* ============================================================
   NOKIA CLOTH CO. — main.js (SS26 · full rebuild)
   ------------------------------------------------------------
   01 utils/config   02 hero canvas engine   03 hero text + 3D
   04 cards render   05 filters              06 quick view
   07 cart           08 lookbook rows        09 newsletter
   10 anchors/reveal/tilt/cursor             11 boot

   All media streams locally (frames/ + videos/ + images/).
   Lenis CDN is optional — every feature below also works
   without it (native scroll + IntersectionObserver paths).
   ============================================================ */
(() => {
'use strict';

/* ------------------------------------------------------------
   01 · utils + config + data
   ------------------------------------------------------------ */
const q  = (sel, root = document) => root.querySelector(sel);
const qa = (sel, root = document) => [...root.querySelectorAll(sel)];

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE    = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fmt   = n => `₹${n.toLocaleString('en-IN')}`;
const esc   = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad2  = n => String(n).padStart(2, '0');

const CONFIG = {
  formats: [],          // add 'webp'/'avif' here when exports exist
  frames: {
    dir: 'frames/', pad: 0, ext: '.webp',   // webp exports cut the scrub payload by ~60%
    start: 66,          // scrub begins here — also the first paint + RM still
    end: 264,
    keyframes: 28,      // spread evenly preloaded before the loader releases
    batch: 8,           // frames streamed per timed batch afterwards
  },
  chapters: [
    { tag: '01', title: 'STUDIO',  src: 'videos/v1.mp4', poster: 'videos/poster-01.jpg',
      bio: 'CUT AND SEWN IN SMALL BATCHES. FLAT-LAY NOISE, RAW CANVAS, EVERY STITCH COUNTED UNDER STUDIO LIGHT. WHAT YOU SEE IS THE SAMPLE TABLE — SAME HANDS, SAME NEEDLE, SAME ROOM AS THE FINAL RUN. NO IRONING, NO STYLIST, NO SECOND TAKE. IF A SEAM SITS WRONG HERE, IT NEVER MAKES IT TO THE LINE.' },
    { tag: '02', title: 'STREET',  src: 'videos/v2.mp4', poster: 'videos/poster-02.jpg',
      bio: 'WEAR IT WRONG. MID-WALK SHOTS, NO LIGHTS, NO STYLING — IF IT SURVIVES THE STREET, IT SHIPS. EVERY FIT IS SHOT THE SAME DAY IT COMES OFF THE LINE, DUST AND ALL. IF THE DRAPE SITS WRONG AT WALKING SPEED, THE PATTERN GOES BACK TO THE TABLE. THE STREET IS THE ONLY EDITOR WE ANSWER TO.' },
    { tag: '03', title: 'MOTION',  src: 'videos/v3.mp4', poster: 'videos/poster-03.jpg',
      bio: 'EVERY CUT MOVES. 9:16 REELS SHOT ON THE SAME CAMERA AS THE FIT PICS — ZERO RE-TOUCH, ZERO COLOUR GRADE. WE CHECK THE SWING OF A HEM, THE GIVE OF A CUFF, THE WAY FLEECE DROPS OFF A SHOULDER. MOTION IS THE SECOND FITTING — A GARMENT THAT ONLY LOOKS RIGHT STANDING STILL IS NOT DONE YET.' },
    { tag: '04', title: 'DETAILS', src: 'videos/v4.mp4', poster: 'videos/poster-04.jpg',
      bio: 'FLAT-LOCK SEAMS, NUMBERED WASH TAGS, DIAL-UP PRINTS AT 200%. ZOOM DRAG FULL SCREEN AND READ THE CARE LABELS LIKE LAUNDRY LISTS. THIS IS WHERE THE CLAIMS GET CHECKED — STITCH DENSITY, CUFF GRIP, PRINT REGISTRATION, ZIP TEETH. IF THE COPY SAYS 480 GSM, THE SCALE HAS TO AGREE. WHAT SURVIVES THE CLOSE-UP SHIPS.' },
    { tag: '05', title: 'OUT',     src: 'videos/v5.mp4', poster: 'videos/poster-05.jpg',
      bio: 'SIGNED OFF AND SEALED. WHEN THE RUN ENDS THE FILE CLOSES — NO RESTOCKS, EVER, BECAUSE THE PATTERNS ARE DESTROYED AFTER THE LAST UNIT. WHAT SOLD OUT IS HISTORY; WHAT REMAINS IS ON THE RACK. EVERY PIECE LEAVES WITH ITS NUMBER AND THE LEDGER CLOSES WITH THE RUN. THE NEXT DROP IS A NEW FILE.' },
  ],
};

const PRODUCTS = [
  { id: 1,  name: 'REASON JOGGER',      cat: 'PANTS',   price: 4200, sale: true, was: 5600, sizes: ['S', 'M', 'L', 'XL'], file: 'images/product-01.jpg', w: 736, h: 883,  featured: true,  pos: '50% 62%', alt: 'Cyan joggers with REASON BRAND print on the left thigh, worn on a sunlit street', desc: 'Cyan loopback joggers with REASON BRAND printed down the left thigh — the reason is never on the receipt. 380gsm brushed-back cotton, relaxed through the seat and tapered to an elastic cuff that sits on the sneaker instead of eating it. Side pockets take a phone and a lighter, the drawcord has metal tips, and every inner seam is flat-locked so nothing rubs on the walk home. The cyan is garment-dyed and fades toward a washed-out pool blue over the first summer. Numbered run of 120 — when the colour is gone, it is gone.' },
  { id: 2,  name: 'R BADGE BAG',        cat: 'ACC',     price: 1800, sizes: ['ONE'], file: 'images/product-02.jpg', w: 710, h: 630,  featured: false, alt: 'Cream structured handbag with gold R badge and top handle', desc: 'Cream structured shoulder bag with a gold R badge doing all the talking. Pebbled vegan leather over a rigid frame, magnetic flap, one main compartment and a slip pocket that holds a phone standing up. The strap detaches, so it carries as a top handle or crossbody depending on how much you trust the city. Lined in house black with the number stamped inside the flap. Wipe it clean, keep it out of the rain, and it will outlast the outfit it was bought for.' },
  { id: 3,  name: 'LA BALL CAP',        cat: 'ACC',     price: 1900, sizes: ['ONE'], file: 'images/product-03.jpg', w: 735, h: 1105, featured: true,  alt: 'Navy ball cap with white LA embroidery and curved brim', desc: 'Navy structured ball cap with white LA embroidery and a curved brim that means business. Wool-blend crown, six panels, stitched eyelets, and an adjustable snapback that fits everyone who says one size fits all — this time it actually does. The undervisor stays black, the sweatband is cotton, and the shape holds past the hundredth wear. Part of the numbered accessory run, tag under the crown. Wear it forwards — the joke is already on the front.' },
  { id: 4,  placeholder: true, note: 'PHOTO PENDING' },
  { id: 5,  name: 'VELVET PARTY DRESS', cat: 'KIDS',    price: 2600, sizes: ['2-3Y', '4-5Y', '6-7Y'], file: 'images/product-05.jpg', w: 345, h: 455,  featured: false, alt: 'Little girl in a red velvet party dress with gold waist belt and puff sleeves', desc: 'Red velvet party dress with a square neckline, puff sleeves and a gold-trimmed waist belt that catches the light on every spin. Cut for kids who treat a wedding like a runway — full pleated skirt, lined bodice, hidden back zip, and an ankle length that still leaves room to run. The velvet is soft against the skin and holds its pile after a wash. Machine wash cold on gentle, hang dry, and it comes back for the next party. Numbered in the same ledger as the grown-up run.' },
  { id: 6,  name: 'MINI ZIP HOODIE',    cat: 'KIDS',    price: 2400, sale: true, was: 3200, sizes: ['2-3Y', '4-5Y', '6-7Y'], file: 'images/product-06.jpg', w: 736, h: 980,  featured: false, alt: 'Cream kids zip hoodie on a wooden hanger with kangaroo pockets', desc: 'Cream kids zip hoodie, built like the adult one but sized for playground abuse. 320gsm brushed fleece, double-lined hood, full zip with a chin guard so the pull never bites. Kangaroo pockets, ribbed cuffs and hem, and a name tag inside the collar because schools lose things. Machine wash hot, tumble dry — it is designed to survive both. Numbered in the same ledger as the grown-up run.' },
  { id: 7,  name: 'RIBBED BRA SET',     cat: 'SETS',    price: 1900, sizes: ['XS', 'S', 'M', 'L'], file: 'images/product-07.jpg', w: 736, h: 920,  featured: false, alt: 'Black ribbed bra and biker shorts set laid flat on a bed', desc: 'Black ribbed bra and biker shorts, sold as one set because they were always going to be worn together. The bra has a scoop neck, wide straps and a band that stays put through a full session; the shorts are high-rise with a 5-inch inseam and side panels that hold their shape. Four-way stretch rib, squat-proof, flat-locked seams that disappear under clothes. Cold wash, hang dry, no fabric softener. Numbered set — the elastic is not going anywhere.' },
  { id: 8,  name: 'SCOOP SPORTS BRA',   cat: 'TOPS',    price: 2400, sizes: ['XS', 'S', 'M', 'L'], file: 'images/product-08.jpg', w: 736, h: 1030, featured: true,  alt: 'Black scoop-neck sports bra worn by a model', desc: 'Black scoop-neck sports bra cut from a dense four-way stretch knit that keeps everything where the run put it. Medium support — enough for the gym, honest enough for a coffee after. Removable pads, wide underband, and a racer-style back that clears the shoulder blades. Flat-locked seams and a keyhole detail doing actual ventilation work. Wash cold with the pads in, hang dry, skip the dryer.' },
  { id: 9,  placeholder: true, note: 'PHOTO PENDING' },
  { id: 10, name: 'OFF-DUTY CO-ORD',    cat: 'SETS',    price: 6000, sizes: ['S', 'M', 'L', 'XL'], file: 'images/product-10.jpg', w: 736, h: 1308, featured: true, pos: '50% 35%', alt: 'White short-sleeve shirt and cream wide-leg pleated trousers on a ghost mannequin', desc: 'White short-sleeve shirt and cream wide-leg trousers, cut as a co-ord but strong enough to split. The shirt is a dry cotton-linen with chest pockets and an open collar; the trousers are pleated, high-rise, and break right on the shoe. Both are garment-washed so the white reads soft instead of showroom-bright. Wear them together for the full off-duty look, or steal the trouser for everything else. Cold wash, warm iron, keep the line.' },
  { id: 11, name: 'FROST WAVE TEE',     cat: 'TOPS',    price: 2200, sale: true, was: 2800, sizes: ['S', 'M', 'L', 'XL'], file: 'images/product-11.jpg', w: 736, h: 981,  featured: false, alt: 'Light-blue tee with FROST WAVE SURF CLUB back print, worn at the beach', desc: 'Light-blue heavyweight tee with FROST WAVE SURF CLUB printed big across the back — chill wear, repeat. 240gsm combed cotton, boxy body, dropped shoulder, ribbed collar that holds its shape. The front stays quiet so the back can do the yelling. Water-based ink that cracks slowly and honestly over the years. Wash inside out, hang dry, and let the sun do the rest.' },
  { id: 12, name: 'LILAC RIB SET',      cat: 'SETS',    price: 5200, sizes: ['XS', 'S', 'M', 'L'], file: 'images/product-12.jpg', w: 736, h: 978,  featured: false, alt: 'Lilac ribbed bra and leggings set laid flat on a quilted bed', desc: 'Lilac ribbed bra and leggings in a matching set that reads softer than it works. The bra is scoop-neck with a wide band; the leggings are high-rise, full-length, and squat-proof with a hidden waistband pocket. Four-way stretch rib that snaps back after every wash. Wear it to the mat, the shop, or the airport — it does all three. Numbered run, cold wash, hang dry.' },
  { id: 13, name: 'CAFÉ SHIRT DRESS',   cat: 'DRESSES', price: 4800, sizes: ['S', 'M', 'L'], file: 'images/product-13.jpg', w: 735, h: 980,  featured: false, alt: 'Burgundy shirt dress with fabric belt and cuffed sleeves, worn on the street', desc: 'Burgundy shirt dress with a collar, a full button placket and a fabric belt that ties where you want the waist. Mid-weight viscose-cotton with a dry hand, a straight fall to mid-calf, side slits for the stride, and cuffed sleeves that push up cleanly. Deep patch pockets that actually hold a phone and a coffee card. Wash cold, hang dry, and the burgundy deepens instead of fading. Numbered, small batch, no restock.' },
  { id: 14, name: 'OFF-GRID CROP SET',  cat: 'SETS',    price: 4400, sale: true, was: 5600, sizes: ['S', 'M', 'L'], file: 'images/product-14.jpg', w: 736, h: 1308, featured: true,  pos: '50% 42%', alt: 'White crop top and black joggers with a cap in hand', desc: 'White crop top and black joggers, sold as the set the mirror keeps recommending. The top is a dense cotton rib with a clean scoop neck and a hem that sits at the waistband; the joggers are brushed-back fleece, relaxed through the thigh, elastic cuff at the ankle. Both are garment-dyed separately, so the white stays white and the black stays black. Wear them together or split them across the week. Numbered run, cold wash, hang dry.' },
  { id: 15, name: 'SHADOW TRAINING SET', cat: 'SETS',   price: 3200, sizes: ['XS', 'S', 'M', 'L'], file: 'images/product-15.jpg', w: 736, h: 1308, featured: false, alt: 'Black short-sleeve crop top and shorts training set with keyhole cutout', desc: 'Black short-sleeve crop top and shorts set in a matte four-way stretch that photographs like a render and moves like fabric. The top has a scoop neck with a keyhole cutout and a wide underband; the shorts are high-rise with a four-inch inseam and flat side panels. Compression where it counts, none where it does not. Sweat-wicking, quick-dry, machine wash cold. Numbered set — the black is dyed to stay black.' },

  // —— RESERVED SLOTS · DROP 02 (activate by replacing placeholder:true) ——
  { id: 16, placeholder: true },
  { id: 17, placeholder: true },
  { id: 18, placeholder: true },
];

/* smoother smoothing only if the optional CDN lib exists */
let lenis = null;

/* ------------------------------------------------------------
   02 · hero canvas engine — 66 → 264 scrub, preloaded in waves
   ------------------------------------------------------------ */
const hero = {
  section: null, stage: null, canvas: null, ctx: null,
  frameMap: new Map(), pending: new Set(),
  cur: CONFIG.frames.start, tgt: CONFIG.frames.start,
  lastImg: null,
  word: null, wx: 0, wxTgt: 0,           // wordmark x-drift (mouseleave resets it)
  on: false,
  visible: true,          // IO-gated in initHeroEngine — off-screen skips the scrub math
};

const frameSrc = n => CONFIG.frames.dir + String(n).padStart(CONFIG.frames.pad, '0') + CONFIG.frames.ext;

/* reduce-motion visitors get this exact still; scrub range = 66..264 */
const keyframeSet = new Set();
{
  const K = CONFIG.frames.keyframes;
  for (let i = 0; i < K; i++) {
    keyframeSet.add(CONFIG.frames.start + Math.round((CONFIG.frames.end - CONFIG.frames.start) * i / (K - 1)));
  }
}

function drawCover(img) {
  const ctx = hero.ctx, W = hero.canvas.width, H = hero.canvas.height;
  if (!ctx || !img || !img.width) return;
  const ir = img.width / img.height;
  const cr = W / H;
  let dw, dh;
  if (ir > cr) { dh = H; dw = H * ir; } else { dw = W; dh = W / ir; }
  ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
}

function sizeCanvas() {
  if (!hero.canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = hero.canvas.getBoundingClientRect();
  hero.canvas.width  = Math.max(2, Math.round(r.width  * dpr));
  hero.canvas.height = Math.max(2, Math.round(r.height * dpr));
  if (hero.lastImg) drawCover(hero.lastImg);
}

function loadFrame(n) {
  if (hero.frameMap.has(n) || hero.pending.has(n)) return;
  hero.pending.add(n);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    hero.frameMap.set(n, img);
    hero.pending.delete(n);
    if (keyframeSet.has(n)) { loader.loaded++; nudgeLoader(); }
    if (n === CONFIG.frames.start && !loader.firstPainted) {
      loader.firstPainted = true;
      nudgeLoader();
      if (REDUCED) { sizeCanvas(); drawCover(img); hero.lastImg = img; releaseLoader(); }
    }
    if (n === Math.round(hero.cur)) { drawCover(img); hero.lastImg = img; }
  };
  img.onerror = () => { hero.pending.delete(n); hero.frameMap.set(n, false); };
  img.src = frameSrc(n);
}

function preloadKeyframes() { keyframeSet.forEach(loadFrame); }

function streamFrames() {
  if (REDUCED) return;
  const queue = [];
  for (let n = CONFIG.frames.start; n <= CONFIG.frames.end; n++) {
    if (!hero.frameMap.has(n)) queue.push(n);
  }
  let i = 0;
  const step = () => {
    queue.slice(i, i + CONFIG.frames.batch).forEach(loadFrame);
    i += CONFIG.frames.batch;
    if (i < queue.length) setTimeout(step, 140);
  };
  if (queue.length) step();
}

function heroTick() {
  if (!hero.visible) { requestAnimationFrame(heroTick); return; }
  const total = hero.section.offsetHeight - window.innerHeight;
  const p = clamp(window.scrollY / Math.max(1, total), 0, 1);
  hero.tgt = CONFIG.frames.start + p * (CONFIG.frames.end - CONFIG.frames.start);
  hero.cur += (hero.tgt - hero.cur) * 0.16;
  if (Math.abs(hero.tgt - hero.cur) < 0.02) hero.cur = hero.tgt;

  const img = hero.frameMap.get(Math.round(hero.cur));
  if (img) { drawCover(img); hero.lastImg = img; }

  /* wordmark is driven ONLY here — one writer, no drift */
  hero.wx += (hero.wxTgt - hero.wx) * 0.08;
  if (hero.word) {
    hero.word.style.transform = `translate3d(${hero.wx.toFixed(2)}px, ${(-p * 240).toFixed(1)}px, 0)`;
    hero.word.style.opacity = (1 - clamp((p - 0.66) / 0.34, 0, 0.9)).toFixed(3);
  }

  updateHeroText(p);
  requestAnimationFrame(heroTick);
}

function initHeroEngine() {
  hero.section = q('#hero');
  hero.stage   = q('.hero-sticky');
  hero.canvas  = q('#hero-canvas');
  hero.word    = q('#hero-word');
  if (!hero.section || !hero.canvas) return;
  hero.ctx = hero.canvas.getContext('2d', { alpha: false });
  loadFrame(CONFIG.frames.start);          // gates the loader
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);
  preloadKeyframes();
  /* pause the scrub math while the hero is off-screen */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { hero.visible = entries[0].isIntersecting; },
      { threshold: 0 }).observe(hero.section);
  }
  if (!REDUCED) { hero.on = true; requestAnimationFrame(heroTick); }
}

/* ------------------------------------------------------------
   03 · hero copy sync + pointer play
   ------------------------------------------------------------ */
let updateHeroText = () => {};

function initHeroText() {
  if (REDUCED) { updateHeroText = () => {}; return; }
  const chapters = qa('.hero-chapter');
  let last = 0;
  updateHeroText = p => {
    const ci = p < 0.34 ? 0 : p < 0.7 ? 1 : 2;
    if (ci !== last) {
      chapters.forEach((c, i) => c.classList.toggle('is-active', i === ci));
      last = ci;
    }
  };
}

function initHero3D() {
  if (REDUCED || !FINE) return;
  const stage = q('.hero-sticky');
  const box = q('#hero-3d');
  if (!stage || !box) return;

  let rx = 0, ry = 0, trx = 0, tryy = 0;
  stage.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / r.width  - 0.5, -0.5, 0.5);
    const py = clamp((e.clientY - r.top)  / r.height - 0.5, -0.5, 0.5);
    trx = -py * 4;
    tryy = px * 4;
    hero.wxTgt = px * 26;
  }, { passive: true });
  stage.addEventListener('mouseleave', () => {
    trx = 0; tryy = 0;
    hero.wxTgt = 0;                       // reset the x-drift (no sticky lean)
  });

  const loop = () => {
    rx += (trx - rx) * 0.08;
    ry += (tryy - ry) * 0.08;
    box.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------
   04 · cards — featured / shop / red tag
   ------------------------------------------------------------ */
function imgTag(p) {
  /* object-fit: cover never distorts, but wide slots over-crop portrait
     shots — per-product `pos` shifts the visible band to where the
     product actually sits in the frame (defaults to dead-centre) */
  return `<img src="${p.file}" width="${p.w || ''}" height="${p.h || ''}" loading="lazy" decoding="async" alt="${esc(p.alt)}"${p.pos ? ` style="object-position:${p.pos}"` : ''}>`;
}

function cardHTML(p, delay = 0) {
  return `<article class="card reveal" data-id="${p.id}" data-cat="${p.cat}"
      data-price="${p.price}" data-sizes="${p.sizes.join(',')}"
      style="transition-delay:${delay}ms">
    <p class="card-num" aria-hidden="true">${pad2(p.id)}</p>
    <div class="card-media">
      ${imgTag(p)}
      <button class="card-quick" data-quick="${p.id}" aria-haspopup="dialog"
        aria-label="Quick view — ${esc(p.name)}"><span>QUICK&nbsp;VIEW&nbsp;+</span></button>
    </div>
    <div class="card-info">
      <h3 class="card-name">${esc(p.name)}</h3>
      <p class="card-price">${fmt(p.price)}</p>
    </div>
    <p class="card-sizes">${p.sizes.join(' / ')} · ${p.cat}</p>
  </article>`;
}

function saleHTML(p, delay = 0) {
  const off = Math.round((1 - p.price / p.was) * 100);
  return `<article class="card reveal" data-id="${p.id}" data-cat="${p.cat}"
      data-price="${p.price}" data-sizes="${p.sizes.join(',')}"
      style="transition-delay:${delay}ms">
    <p class="card-num" aria-hidden="true">${pad2(p.id)}</p>
    <p class="card-tag">−${off}% RED TAG</p>
    <div class="card-media">
      ${imgTag(p)}
      <button class="card-quick" data-quick="${p.id}" aria-haspopup="dialog"
        aria-label="Quick view — ${esc(p.name)}"><span>QUICK&nbsp;VIEW&nbsp;+</span></button>
    </div>
    <div class="card-info">
      <h3 class="card-name">${esc(p.name)}</h3>
      <p class="card-price"><s aria-label="was ${fmt(p.was)}">${fmt(p.was)}</s>${fmt(p.price)}</p>
    </div>
    <p class="card-sizes">${p.sizes.join(' / ')} · ${p.cat}</p>
  </article>`;
}

function soonHTML(p) {
  return `<article class="card card--soon" data-id="${p.id}" data-cat="SOON"
      data-price="999999" data-sizes="" aria-label="Slot ${p.id} — coming soon">
    <p class="card-num" aria-hidden="true">${pad2(p.id)}</p>
    <div class="card-media card-media--soon">
      <span class="soon-glyph" aria-hidden="true">⌛</span>
      <span class="soon-text">${p.note || 'DROP 02'}</span>
    </div>
    <div class="card-info"><h3 class="card-name">SLOT ${pad2(p.id)}</h3><p class="card-price">—</p></div>
    <p class="card-sizes">COMING SOON · NO PREVIEW</p>
  </article>`;
}

function renderCards() {
  const fg = q('#featured-grid');
  const sg = q('#shop-grid');
  const sr = q('#sale-rail');
  if (fg) fg.innerHTML = PRODUCTS.filter(p => p.featured).map((p, i) => cardHTML(p, i * 70)).join('');
  if (sg) sg.innerHTML = PRODUCTS.map(p => p.placeholder ? soonHTML(p) : cardHTML(p)).join('');
  if (sr) sr.innerHTML = PRODUCTS.filter(p => p.sale).map((p, i) => saleHTML(p, i * 70)).join('');
}

/* optional <picture> upgrade — only listed formats, silent fallback */
function upgradeImages(scope) {
  if (!CONFIG.formats.length) return;
  qa('img', scope).forEach(img => {
    if (img.closest('picture')) return;
    const picture = document.createElement('picture');
    CONFIG.formats.forEach(f => {
      const src = document.createElement('source');
      src.type = `image/${f}`;
      src.srcset = img.src.replace(/\.[a-z]+$/i, `.${f}`);
      picture.appendChild(src);
    });
    img.replaceWith(picture);
    picture.appendChild(img);
  });
}

/* ------------------------------------------------------------
   05 · filters (cat / price / size) — Coming-soon stays under ALL
   ------------------------------------------------------------ */
function initFilters() {
  const groups = qa('.filter-group');
  const grid = q('#shop-grid');
  const empty = q('#shop-empty');
  const clearBtn = q('#filter-clear');
  const count = q('#shop-count');
  if (!grid || !groups.length) return;

  const state = { cat: 'all', price: 'all', size: 'all' };

  const apply = () => {
    let visibleCount = 0;
    qa('.card', grid).forEach(card => {
      const catOk   = state.cat  === 'all' || card.dataset.cat === state.cat;
      const sizeOk  = state.size === 'all' || (card.dataset.sizes || '').split(',').includes(state.size);
      const price   = Number(card.dataset.price || 0);
      const priceOk = state.price === 'all' ||
        (price >= Number(state.price.split('-')[0]) && price <= Number(state.price.split('-')[1]));
      const show = catOk && priceOk && sizeOk;
      card.hidden = !show;
      if (show) visibleCount++;
    });
    if (empty) empty.hidden = visibleCount > 0;
    if (count) count.textContent = `${visibleCount}/18 SHOWN — 04 + 09 AWAIT RE-SHOOT · 16–18 RESERVED`;
    if (clearBtn) {
      clearBtn.hidden = state.cat === 'all' && state.price === 'all' && state.size === 'all';
    }
  };

  groups.forEach(group => {
    qa('button', group).forEach(btn => {
      btn.addEventListener('click', () => {
        state[group.dataset.filter] = btn.dataset.val;
        qa('button', group).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        apply();
      });
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.cat = 'all'; state.price = 'all'; state.size = 'all';
      groups.forEach(group => {
        qa('button', group).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.val === 'all')));
      });
      apply();
    });
  }

  apply();
}

/* ------------------------------------------------------------
   06 · quick view (native dialog, delegated size clicks — bound ONCE)
   ------------------------------------------------------------ */
const qvState = { product: null, size: null, lastFocus: null };

function initQuickView() {
  const dlg = q('#quick-view');
  const img = q('#qv-img');
  const idx = q('#qv-index');
  const cat = q('#qv-cat');
  const name = q('#qv-name');
  const price = q('#qv-price');
  const desc = q('#qv-desc');
  const sizes = q('#qv-sizes');
  const hint = q('#qv-size-hint');
  const add = q('#qv-add');
  const stock = q('#qv-stock');
  if (!dlg) return;

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-quick]');
    if (!btn) return;
    openQuickView(Number(btn.dataset.quick), btn);
  });

  q('#qv-close-btn')?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    qvState.lastFocus?.focus?.();
    qvState.product = null;
    qvState.size = null;
    qvState.lastFocus = null;
  });

  /* single delegated listener — no re-binding per open (was a double-add bug) */
  if (sizes) {
    sizes.addEventListener('click', e => {
      const btn = e.target.closest('button[data-size]');
      if (!btn) return;
      qvState.size = btn.dataset.size;
      qa('button', sizes).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      hint.classList.remove('is-error');
      hint.textContent = 'SIZE LOCKED — ADD IT.';
    });
  }

  if (add) {
    add.addEventListener('click', () => {
      if (!qvState.product) return;
      if (!qvState.size) {
        hint.textContent = 'PICK A SIZE FIRST.';
        hint.classList.add('is-error');
        sizes?.animate?.(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(0)' }],
          { duration: 160, iterations: 2 }
        );
        return;
      }
      addToCart(qvState.product.id, qvState.size);
      hint.classList.remove('is-error');
      hint.textContent = 'ADDED — IN YOUR BAG.';
      /* the opener is about to go inert with the bag open — don't let
         dialog-close refocus it, hand focus to the drawer instead */
      qvState.lastFocus = null;
      dlg.close();
      q('#cart-close-btn')?.focus();
    });
  }

  function openQuickView(id, focusEl) {
    const p = PRODUCTS.find(x => x.id === id && !x.placeholder);
    if (!p) return;
    qvState.product = p;
    qvState.size = null;
    qvState.lastFocus = focusEl || null;

    if (img) { img.src = p.file; img.alt = p.alt; }
    if (idx) idx.textContent = pad2(p.id);
    if (cat) cat.textContent = p.cat;
    if (name) name.textContent = p.name;
    if (price) price.textContent = fmt(p.price);
    if (desc) desc.textContent = p.desc;
    if (sizes) {
      sizes.innerHTML = p.sizes.map((s, i) =>
        `<button data-size="${s}" aria-pressed="false"${i === 0 ? ' data-focusable="true"' : ''}>${s}</button>`
      ).join('');
    }
    if (hint) { hint.classList.remove('is-error'); hint.textContent = 'PICK A SIZE.'; }
    if (stock) stock.textContent = `UNITS LEFT ~${Math.max(3, 118 - p.id * 7)}`;

    /* <dialog>-less engines (older Safari/Firefox): degrade to the open
       attribute instead of throwing and killing the whole flow */
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }
}

/* ------------------------------------------------------------
   07 · cart drawer — localStorage keyed by id + size pair
   ------------------------------------------------------------ */
const CART_KEY = 'nokia-cart-v1';
let cart = [];
const drawer = { open: false };

function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* storage off */ } }
const findItem = (id, size) => cart.findIndex(it => it.id === id && it.size === size);

function addToCart(id, size) {
  const i = findItem(id, size);
  if (i > -1) {
    if (cart[i].qty >= 9) flashCartNote('MAX 9 PER SIZE — 9 IS THE CAP.');
    cart[i].qty = Math.min(cart[i].qty + 1, 9);
  }
  else cart.push({ id, size, qty: 1 });
  saveCart();
  renderCart();
  setDrawer(true, false);      // feedback without stealing dialog focus flow
}

/* cap feedback: flash the drawer note line, restore it after 2.2s */
let cartNoteTimer = null;
function flashCartNote(msg) {
  const note = q('.cart-note');
  if (!note) return;
  note.textContent = msg;
  clearTimeout(cartNoteTimer);
  cartNoteTimer = setTimeout(() => {
    note.textContent = 'SHIPS IN 48H — FRONT-END DEMO, NO REAL CHECKOUT.';
  }, 2200);
}

function removeFromCart(id, size) {
  const i = findItem(id, size);
  if (i > -1) { cart.splice(i, 1); saveCart(); renderCart(); }
}

function changeQty(id, size, delta) {
  const i = findItem(id, size);
  if (i < 0) return;
  cart[i].qty = Math.min(Math.max(cart[i].qty + delta, 1), 9);
  saveCart();
  renderCart();
}

function renderCart() {
  const list = q('#cart-items');
  const empty = q('#cart-empty');
  const subtotal = q('#cart-subtotal');
  const checkout = q('#cart-checkout');
  const countEl = q('#cart-count');
  const drawerEl = q('#cart-drawer');
  if (!list) return;

  const qtySum = cart.reduce((sum, it) => sum + it.qty, 0);
  list.innerHTML = cart.map(it => {
    const p = PRODUCTS.find(x => x.id === it.id && !x.placeholder) || { name: 'SOLD OUT', price: 0 };
    const capped = it.qty >= 9;
    return `<li class="cart-row" data-key="${it.id}:${it.size}">
      <div class="cart-row-head">
        <b>${esc(p.name)}</b>
        <button class="cart-x" data-cart-remove="${it.id}:${it.size}" aria-label="Remove ${esc(p.name)} size ${it.size}">✕</button>
      </div>
      <p class="cart-row-meta">SIZE ${it.size} · ${fmt(p.price)} EACH</p>
      <div class="cart-row-qty">
        <button class="cart-qty" data-cart-dec="${it.id}:${it.size}" aria-label="One less ${esc(p.name)} size ${it.size}"${it.qty <= 1 ? ' disabled' : ''}>−</button>
        <span aria-live="polite">×${it.qty}${capped ? ' <em>MAX</em>' : ''}</span>
        <button class="cart-qty" data-cart-inc="${it.id}:${it.size}" aria-label="One more ${esc(p.name)} size ${it.size}"${capped ? ' disabled' : ''}>+</button>
      </div>
    </li>`;
  }).join('');

  empty.hidden = cart.length > 0;
  if (drawerEl) drawerEl.dataset.hasItems = String(cart.length > 0);
  if (subtotal) subtotal.textContent = fmt(cart.reduce((sum, it) => {
    const p = PRODUCTS.find(x => x.id === it.id && !x.placeholder);
    return sum + (p ? p.price * it.qty : 0);
  }, 0));
  if (checkout) checkout.disabled = cart.length === 0;
  if (countEl) countEl.textContent = String(qtySum);
}

function setDrawer(open, moveFocus = true) {
  const el = q('#cart-drawer');
  const backdrop = q('#cart-backdrop');
  if (!el) return;
  drawer.open = open;
  el.classList.toggle('is-open', open);
  el.setAttribute('aria-hidden', String(!open));
  if (backdrop) {
    backdrop.classList.toggle('is-open', open);
    backdrop.hidden = !open;
  }
  document.body.classList.toggle('cart-lock', open);
  /* focus trap: while the drawer is open everything outside it goes inert,
     so Tab can no longer wander into the background page */
  qa('body > *').forEach(node => {
    if (node === el || node === backdrop || node.contains(el)) return;
    if (open) node.setAttribute('inert', '');
    else node.removeAttribute('inert');
  });
  if (lenis) open ? lenis.stop() : lenis.start();
  if (moveFocus) {
    if (open) q('#cart-close-btn')?.focus();
    else q('#cart-open-btn')?.focus();
  }
}

function initCart() {
  const openBtn = q('#cart-open-btn');
  const closeBtn = q('#cart-close-btn');
  const backdrop = q('#cart-backdrop');
  const list = q('#cart-items');
  if (openBtn) openBtn.addEventListener('click', () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
  if (backdrop) backdrop.addEventListener('click', () => setDrawer(false));
  list?.addEventListener('click', e => {
    const rm = e.target.closest('[data-cart-remove]');
    if (rm) {
      const [id, size] = rm.dataset.cartRemove.split(':');
      removeFromCart(Number(id), size);
      return;
    }
    const dec = e.target.closest('[data-cart-dec]');
    if (dec) {
      const [id, size] = dec.dataset.cartDec.split(':');
      changeQty(Number(id), size, -1);
      return;
    }
    const inc = e.target.closest('[data-cart-inc]');
    if (inc) {
      const [id, size] = inc.dataset.cartInc.split(':');
      changeQty(Number(id), size, +1);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.open) setDrawer(false);
  });
  try {
    cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    if (!Array.isArray(cart)) cart = [];
    /* catalog rewrites rename products and change size runs — drop any
       saved line that no longer maps to a live product + valid size,
       and clamp qty so a stale store cannot break the drawer */
    cart = cart
      .filter(it => {
        const p = PRODUCTS.find(x => x.id === it.id && !x.placeholder);
        return p && p.sizes.includes(it.size);
      })
      .map(it => ({ ...it, qty: Math.min(Math.max(Number(it.qty) || 1, 1), 9) }));
    saveCart();
  } catch { cart = []; }
  renderCart();
}

/* ------------------------------------------------------------
   08 · lookbook — editorial rows: one 9:16 reel + side bio each
   No pinning, no scroll-jack. IntersectionObserver plays what
   is actually on screen and highlights the loudest chapter.
   ------------------------------------------------------------ */
function lookRowHTML(c, i) {
  return `<div class="look-row" data-chapter="${i}">
    <figure class="look-tile">
      <video class="look-video" data-src="${c.src}" poster="${c.poster}"
        muted loop playsinline preload="none" aria-label="Look film ${esc(c.tag)} — ${esc(c.title)}"></video>
      <figcaption class="look-tag">${esc(c.tag)} / ${esc(c.title)}</figcaption>
    </figure>
    <article class="look-bio">
      <p class="look-bio-index">CH.${esc(c.tag)} — ${esc(c.title)}</p>
      <h3 class="look-bio-title">${esc(c.title)}</h3>
      <p class="look-bio-text">${esc(c.bio)}</p>
    </article>
  </div>`;
}

function renderLookbook() {
  const wrap = q('#look-rows');
  if (wrap) wrap.innerHTML = CONFIG.chapters.map(lookRowHTML).join('');
}

function setChapter(i) {
  qa('.look-row').forEach((row, ri) => row.classList.toggle('is-active', ri === i));
  qa('#look-nav button').forEach(b =>
    b.setAttribute('aria-pressed', String(Number(b.dataset.chapter) === i)));
}

function initLookbook() {
  const rows = qa('.look-row');
  const videos = qa('.look-video');
  if (!rows.length) return;

  if (!REDUCED) {
    const visible = new Map();     // row index -> intersection ratio
    const strongest = () => {
      let idx = -1, ratio = 0;
      visible.forEach((r, i) => { if (r > ratio) { ratio = r; idx = i; } });
      return idx;
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const i = Number(en.target.dataset.chapter);
        const v = videos[i];
        if (!v) return;
        if (en.isIntersecting && en.intersectionRatio > 0.22) {
          visible.set(i, en.intersectionRatio);
          if (!v.src) { v.src = v.dataset.src; v.load(); }
          v.play().catch(() => { /* autoplay blocked — poster stays */ });
        } else {
          visible.delete(i);
          v.pause();
        }
      });
      const best = strongest();
      if (best > -1) setChapter(best);
    }, { threshold: [0, 0.22, 0.45, 0.75, 1] });

    rows.forEach(row => io.observe(row));
  } else {
    /* reduced motion: native controls, load on approach, never autoplay */
    videos.forEach(v => {
      v.controls = true;
      const io = new IntersectionObserver((ens, obs) => {
        ens.forEach(en => {
          if (en.isIntersecting && !v.src) {
            v.src = v.dataset.src;
            v.load();
            obs.disconnect();
          }
        });
      }, { rootMargin: '200px' });
      io.observe(v);
    });
  }

  qa('#look-nav button').forEach(btn => btn.addEventListener('click', () => {
    const row = rows[Number(btn.dataset.chapter)];
    if (!row) return;
    if (!REDUCED && lenis) lenis.scrollTo(row, { offset: -120, duration: 1 });
    else row.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
  }));
}

/* ------------------------------------------------------------
   09 · newsletter — front-end demo validation only
   ------------------------------------------------------------ */
function initNewsletter() {
  const form = q('#newsletter-form');
  const input = q('#newsletter-input');
  const status = q('#newsletter-status');
  if (!form || !input || !status) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = input.value.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    /* require ≥7 real digits — "----------" and spaces-only must fail */
    const isPhone = /^\+?[\d\s-]{10,14}$/.test(value) && (value.match(/\d/g) || []).length >= 7;
    if (!isEmail && !isPhone) {
      status.textContent = 'ENTER A REAL EMAIL OR PHONE.';
      input.focus();
      return;
    }
    status.textContent = 'LOGGED. FIRST DROP HITS YOUR INBOX — FRIDAY.';
    form.reset();
    input.blur();
  });
}

/* ------------------------------------------------------------
   10 · anchors + reveal + tilt + cursor
   ------------------------------------------------------------ */
function initAnchors() {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    if (!REDUCED && lenis) lenis.scrollTo(target, { offset: -120, duration: 1 });
    else target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  });
}

function initReveal() {
  const els = qa('.reveal');
  if (!els.length) return;
  if (REDUCED || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -40px' });
  els.forEach(el => io.observe(el));
}

function initTilt() {
  if (REDUCED || !FINE) return;
  ['featured-grid', 'shop-grid', 'sale-rail'].forEach(zoneId => {
    const zone = q(`#${zoneId}`);
    if (!zone) return;
    zone.addEventListener('mousemove', e => {
      const card = e.target.closest('.card');
      if (!card) return;
      const media = card.querySelector('.card-media');
      if (!media) return;
      const r = media.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width  - 0.5;
      const py = (e.clientY - r.top)  / r.height - 0.5;
      media.style.transform =
        `perspective(900px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg)`;
    }, { passive: true });
    zone.addEventListener('mouseout', e => {
      const media = e.target.closest && e.target.closest('.card-media');
      if (media) media.style.transform = '';
    });
    zone.addEventListener('mouseleave', () => {
      qa('.card-media', zone).forEach(m => { m.style.transform = ''; });
    });
  });
}

function initCursor() {
  const dot = q('#cursor');
  if (!dot) return;
  if (REDUCED || !FINE) { dot.remove(); return; }
  let x = -100, y = -100, tx = -100, ty = -100;
  window.addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY;
    dot.classList.add('is-on');
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => dot.classList.remove('is-on'));
  (function raf() {
    x += (tx - x) * 0.24;
    y += (ty - y) * 0.24;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(raf);
  })();
}

/* ------------------------------------------------------------
   11 · loader + boot
   ------------------------------------------------------------ */
const loader = { el: null, count: null, bar: null, done: false, firstPainted: false, loaded: 0 };

function releaseLoader() {
  if (loader.done) return;
  loader.done = true;
  if (loader.count) loader.count.textContent = '100';
  if (loader.bar) loader.bar.style.width = '100%';
  if (loader.el) {
    loader.el.classList.add('is-done');
    setTimeout(() => { loader.el.hidden = true; }, 560);
  }
  streamFrames();
  restoreHashScroll();
}

/* #hash deep-links survive the boot force-top: the target is honoured once
   the loader releases (REDUCED releases immediately, so it works there too).
   Runs at most once per load. */
function restoreHashScroll() {
  const id = location.hash.slice(1);
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  requestAnimationFrame(() => {
    if (!REDUCED && lenis) lenis.scrollTo(el, { offset: -120, duration: 1 });
    else el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  });
}

function nudgeLoader() {
  if (loader.done) return;
  const pct = Math.min(96, Math.round((loader.loaded / CONFIG.frames.keyframes) * 100));
  if (loader.count) loader.count.textContent = String(pct).padStart(3, '0');
  if (loader.bar) loader.bar.style.width = `${pct}%`;
}

function initLoader() {
  loader.el = q('#loader');
  loader.count = q('#loader-count');
  loader.bar = q('#loader-bar-fill');
  if (REDUCED) { releaseLoader(); return; }
  setTimeout(() => { if (!loader.firstPainted) releaseLoader(); }, 6000);  // safety net
  const tick = () => {
    if (loader.done) return;
    if (loader.firstPainted && loader.loaded >= CONFIG.frames.keyframes) releaseLoader();
    else setTimeout(tick, 90);
  };
  tick();
}

function boot() {
  /* never resume a mid-page scroll offset on reload — the hero wordmark
     and the canvas scrub both key off scrollY and a restored position
     would open the page off-centre and out of frame. #hash deep-links are
     the exception: restoreHashScroll() honours them after the loader. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  initLoader();
  initSmoothScroll();
  initHeroEngine();
  initHeroText();
  initHero3D();
  renderCards();
  initFilters();
  initQuickView();
  initCart();
  renderLookbook();
  initLookbook();
  initAnchors();
  initNewsletter();
  initReveal();
  initTilt();
  initCursor();
}

/* Lenis (optional CDN) — own rAF, ScrollTrigger-free */
function initSmoothScroll() {
  if (REDUCED || typeof window.Lenis === 'undefined') return;
  lenis = new window.Lenis({ duration: 1.1 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

boot();
})();
