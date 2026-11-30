/* ==================================================================
   "I hired 100 tiny workers to build my website" — build engine
   ------------------------------------------------------------------
   Everything is a pure function of one clock `t` (seconds), so
   R (restart), S (slow-mo), P (pause) and L (loop) are exact.
   - Page content = real DOM (crisp text, real links)
   - Workers, crane, blueprints, sparks = one canvas overlay
   - Sound = synthesized with Web Audio (no files)
   ================================================================== */
(() => {
'use strict';

/* ----------------------------- timeline ----------------------------- */
const T = {
  whistle0: 1.0,           // foreman whistle
  workersIn: 1.2,          // workers start streaming in
  hookUp: 2.6,             // crane hook reels up out of frame
  headStart: 3.8,          // heading appears from above, carried across
  headOver: 5.2,           // heading above its slot, starts lowering
  headLand: 7.3,           // THUD
  words: 7.75, wordGap: 0.075,
  cards: 9.4, cardGap: 0.27, cardSpeed: 620,
  paint: [[15.2, 16.9], [16.2, 18.2], [17.4, 19.0]],
  weld: [[19.0, 1.0], [19.45, 1.1], [19.9, 1.2], [20.4, 1.4]],
  whistle: 22.3, line: 22.4, craneOut: 22.4,
  salute: 23.6, march: 24.1, marchSpeed: 650,
  stamp: 25.0, hudOut: 25.6, badge: 26.6,
};
const BUILD_SECS = 25, LOOP_PAUSE = 5, DEMO = 4.6, N = 100;
const MOVING = new Set(['run', 'carry', 'paint', 'march', 'weld']);

/* ----------------------------- helpers ------------------------------ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, u) => a + (b - a) * u;
const E = {
  lin: u => u,
  inOut: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  out: u => 1 - Math.pow(1 - u, 3),
  in: u => u * u * u,
  sine: u => -(Math.cos(Math.PI * u) - 1) / 2,
  back: u => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
};
function rng(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}
function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function setS(el, prop, val) { const c = el._s || (el._s = {}); if (c[prop] !== val) { c[prop] = val; el.style[prop] = val; } }
function rect(el) { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }; }

/* ------------------------------- DOM -------------------------------- */
const html = document.documentElement;
const stage = $('#stage'), page = $('#page'), fg = $('#fg'), ctx = fg.getContext('2d');
const heading = $('#heading'), stampEl = $('#stamp'), hud = $('#hud');
const hudBar = $('#hudBar');
const STAGES = [[0, 'SITE OPEN'], [1.2, 'CREW ARRIVING'], [3.8, 'CRANE DROP'], [7.6, 'BRICKWORK'], [9.4, 'CARRY-IN'], [15.2, 'PAINT CREW'], [19, 'WELDING'], [22.3, 'CLOCK-OUT'], [25, 'DONE ✓']];
const hudLabel = $('#hudLabel'), hudTime = $('#hudTime'), hudCount = $('#hudCount');
const toastEl = $('#toast'), helpEl = $('#help'), startEl = $('#start'), muteBtn = $('#mute');

// split the about line into word "bricks"
const aboutEl = $('#aboutLine');
const wordTxt = aboutEl.textContent.trim().split(/\s+/);
aboutEl.textContent = '';
const wordEls = wordTxt.map((w, i) => {
  const s = document.createElement('span'); s.className = 'w'; s.textContent = w; aboutEl.appendChild(s);
  if (i < wordTxt.length - 1) aboutEl.appendChild(document.createTextNode(' '));
  return s;
});
// split the heading into letters (for the landing ripple + final glow)
const chEls = [];
[...heading.querySelectorAll(':scope > span')].forEach(word => {
  const txt = word.textContent; word.textContent = ''; word.classList.add('wd');
  for (const ch of txt) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; s.style.setProperty('--i', chEls.length); word.appendChild(s); chEls.push(s); }
});
const btnEls = ['#btnSub', '#btn1', '#btn2', '#btnCode'].map(s => $(s));
const cardEls = $$('.card');
const navLinkEls = $$('.nav nav a:not(.btn)');
const logoEl = $('.logo');
const els = { eyebrow: $('#eyebrow'), projTitle: $('#projTitle'), projMeta: $('#projMeta'), ctaBox: $('#ctaBox'), ctaTitle: $('#ctaTitle'), ctaSub: $('#ctaSub'), footer: $('#footer'), pass: $('#passCard') };
const coats = [0, 1, 2].map(() => { const d = document.createElement('div'); d.className = 'coat'; page.appendChild(d); return d; });
$$('.card').forEach((el, i) => el.style.setProperty('--i', i));
// film grain texture
(() => { const g = document.createElement('canvas'); g.width = g.height = 128; const x = g.getContext('2d'), d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); $('#grain').style.backgroundImage = `url(${g.toDataURL()})`; })();
const animEls = [heading, ...chEls, ...wordEls, ...btnEls, ...cardEls, ...navLinkEls, logoEl, ...Object.values(els), ...coats];

/* ------------------------------ state ------------------------------- */
let W = 0, H = 0, dpr = 1, P = 3, L = null;
let workers = [], events = [], pieces = [], cardPlans = [], shakes = [], blueprints = [], buckets = [];
let D = null, Dmin = 0, keepD = false, TDONE = 27.3, lastWordT = 9;
let t = 0, prevT = 0, playing = false, paused = false, slow = false, loopOn = false, clean = false;
let cold = true, preStart = true, needsMeasure = false, dirty = true;
let particles = [], rings = [], floats = [], flashes = [], camKeys = [];
let lc = null, lctx = null;
let stepAcc = 0, tapAcc = 0, ratchetAcc = 0, crackAcc = 0;

/* ============================ SPRITES =============================== */
// 8 x 12 pixel workers, facing right. Letters map to palette entries.
const ROWS = (() => {
  const HEAD = ['..hhhh..', '.hhhhhh.', '.HHHHHHH', '..ssss..', '..sses..'];
  const MASK = ['..hhhh..', '.hhhhhh.', '.HHHHHHH', '..mmmm..', '..mmnn..'];
  const UP   = ['s.hhhh.s', 'vhhhhhhv', 'vHHHHHHv', 'v.ssss.v', 'v.sses.v'];
  const HUP  = ['..hhhh..', '.hhhhhh.', '.HHHHHHH', '..ssss.s', '..sses.v'];
  const SAL  = ['..hhhh..', '.hhhhhh.', '.HHHHHHs', '..ssss.v', '..sses.v'];
  const B_IDLE = ['.vvvvvv.', '.vyyyyv.', '.svvvvs.'];
  const B_WA   = ['.vvvvvv.', '.vyyyyv.', '..vvvvs.'];
  const B_WB   = ['.vvvvvv.', '.vyyyyv.', '.svvvv..'];
  const B_FWD  = ['.vvvvvv.', '.vyyyyvs', '..vvvv..'];
  const B_UP   = ['.vvvvvv.', '..yyyy..', '..vvvv..'];
  const B_HUP  = ['.vvvvvv.', '.vyyyyv.', '.svvvv..'];
  const LI = ['..pppp..', '..p..p..', '..p..p..', '..bb.bb.'];
  const LA = ['..pppp..', '.pp..pp.', '.p....p.', 'bb....bb'];
  const LB = ['..pppp..', '...pp...', '...pp...', '...bbb..'];
  return {
    idle: [...HEAD, ...B_IDLE, ...LI], walkA: [...HEAD, ...B_WA, ...LA], walkB: [...HEAD, ...B_WB, ...LB],
    carryA: [...UP, ...B_UP, ...LA], carryB: [...UP, ...B_UP, ...LB], cheer: [...UP, ...B_UP, ...LI],
    armUp: [...HUP, ...B_HUP, ...LI], armFwd: [...HEAD, ...B_FWD, ...LI], salute: [...SAL, ...B_HUP, ...LI],
    paintA: [...HEAD, ...B_FWD, ...LA], paintB: [...HEAD, ...B_FWD, ...LB],
    weldA: [...MASK, ...B_FWD, ...LA], weldB: [...MASK, ...B_FWD, ...LB], weld: [...MASK, ...B_FWD, ...LI],
  };
})();
const SKINS = ['#f3c79a', '#e0a96d', '#b97a4a', '#7d4f2c'];
const HATS = [['#FFD400', '#c9a300'], ['#f4f4ef', '#b9b9b3'], ['#ff8f1f', '#c0620a']];
let sprites = null, spriteKey = '';
const NVAR = 12;
function buildSprites() {
  const R = rng(77); sprites = [];
  for (let v = 0; v < NVAR; v++) {
    const hat = HATS[[0, 0, 0, 0, 0, 0, 1, 1, 2][Math.floor(R() * 9)]];
    const pal = { h: hat[0], H: hat[1], s: SKINS[Math.floor(R() * 4)], e: '#141418', v: R() < .75 ? '#ff7a1a' : '#a6ee3a', y: '#fff6c4', p: '#3f5cab', b: '#5a3d27', m: '#2e333b', n: '#86dcff' };
    const set = {};
    for (const name in ROWS) set[name] = [paintSprite(ROWS[name], pal, false), paintSprite(ROWS[name], pal, true)];
    sprites.push(set);
  }
}
function paintSprite(rows, pal, flip) {
  const s = P * dpr, c = document.createElement('canvas');
  c.width = Math.round(8 * s); c.height = Math.round(12 * s);
  const x = c.getContext('2d');
  for (let r = 0; r < 12; r++) for (let col = 0; col < 8; col++) {
    const ch = rows[r][col]; if (ch === '.') continue;
    x.fillStyle = pal[ch];
    const cc = flip ? 7 - col : col;
    x.fillRect(Math.round(cc * s), Math.round(r * s), Math.ceil(s), Math.ceil(s));
  }
  return c;
}

/* ============================ MEASURE =============================== */
function sizeCanvas() {
  W = innerWidth; H = innerHeight;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  fg.width = Math.round(W * dpr); fg.height = Math.round(H * dpr);
  P = Math.max(2, Math.min(4, Math.round(Math.min(W, H * 1.6) / 470)));
  const key = P + 'x' + dpr;
  if (key !== spriteKey) { spriteKey = key; buildSprites(); }
}
function measure() {
  for (const el of animEls) {
    el.style.transform = ''; el.style.opacity = ''; el.style.clipPath = ''; el.style.visibility = '';
    el.style.boxShadow = ''; el.style.display = ''; el._s = {};
  }
  page.style.transform = ''; page._s = {}; stage.style.transform = ''; stage._s = {};
  sizeCanvas();
  const hero = rect($('.hero')), proj = rect($('.projects')), cta = rect($('.cta'));
  const cards = cardEls.map(rect);
  const rows = [];
  cards.forEach((c, i) => {
    let r = rows.find(r => Math.abs(r.t - c.t) < 4);
    if (!r) { r = { t: c.t, b: c.b, idx: [] }; rows.push(r); }
    r.idx.push(i); r.b = Math.max(r.b, c.b);
  });
  rows.sort((a, b) => a.t - b.t);
  rows.forEach(r => r.idx.sort((a, b) => cards[a].l - cards[b].l));
  const docH = Math.max(page.scrollHeight, H);
  const y1 = (hero.b + proj.t) / 2, y2 = (proj.b + cta.t) / 2;
  L = {
    hero, proj, cta, cards, rows,
    h1: rect(heading), words: wordEls.map(rect), about: rect(aboutEl),
    btns: btnEls.map(rect), grid: rect($('.grid')), navLinks: navLinkEls.map(rect), logo: rect(logoEl),
    stampW: stampEl.offsetWidth, stampH: stampEl.offsetHeight,
    bands: [{ t: 0, b: y1 }, { t: y1, b: y2 }, { t: y2, b: docH }],
  };
  for (const k in els) L[k] = rect(els[k]);
  // resting place for the stamp: slapped onto the corner of the site pass, like an inspection sticker
  L.badgeScale = clamp(L.pass.h * .42 / L.stampH, .2, .28);
  const bw = L.stampW * L.badgeScale, bh = L.stampH * L.badgeScale;
  if (L.pass.w > 0 && L.pass.t < H && W >= 1050) { L.badgeX = L.pass.r - bw * .5 + 8; L.badgeY = L.pass.b - bh * .24; L.badgeFixed = false; }
  else { L.badgeX = W - 18 - bw / 2; L.badgeY = H - 18 - bh / 2; L.badgeFixed = true; }
  html.classList.toggle('badge-fixed', L.badgeFixed);
  L.bands.forEach((b, i) => { coats[i].style.top = b.t + 'px'; coats[i].style.height = (b.b - b.t) + 'px'; });
  needsMeasure = false;
}

/* ============================ PLANS ================================= */
class Plan {
  constructor(w) { this.s = w.segs; this.t = 0; this.x = 0; this.y = 0; this.face = 1; this.pose = 'idle'; }
  spawn(x, y, t, face = 1) {
    const last = this.s[this.s.length - 1]; if (last && last.gone) last.t1 = t;
    this.x = x; this.y = y; this.t = t; this.face = face; this.pose = 'idle'; return this;
  }
  push(g) { this.s.push(g); this.t = g.t1; this.x = g.x1; this.y = g.y1; this.face = g.face; this.pose = g.pose; return this; }
  rest() { return MOVING.has(this.pose) ? 'idle' : this.pose; }
  hold(d, pose, o = {}) { return this.push({ t0: this.t, t1: this.t + d, x0: this.x, y0: this.y, x1: this.x, y1: this.y, pose: pose || this.rest(), face: o.face || this.face, ...o }); }
  until(t, pose, o = {}) { return t > this.t + 1e-4 ? this.hold(t - this.t, pose, o) : this; }
  go(x, y, o = {}) {
    const d = Math.hypot(x - this.x, y - this.y);
    const dur = o.dur ?? Math.max(.06, d / (o.speed || 420));
    const face = Math.abs(x - this.x) > .5 ? Math.sign(x - this.x) : this.face;
    const dy = Math.abs(y - this.y);
    return this.push({ t0: this.t, t1: this.t + dur, x0: this.x, y0: this.y, x1: x, y1: y, pose: o.pose || 'run', face, ease: o.ease, arc: o.arc ?? (dy > 14 ? Math.min(44, dy * .3 + 8) : 0), ...(o.meta || {}) });
  }
  by(x, y, tArr, o = {}) {
    const d = Math.hypot(x - this.x, y - this.y); let dur = d / (o.speed || 420);
    if (this.t + dur > tArr) dur = Math.max(.06, tArr - this.t); else this.until(tArr - dur, o.wait || this.rest());
    return this.go(x, y, { ...o, dur });
  }
  gone() { return this.push({ t0: this.t, t1: Infinity, x0: this.x, y0: this.y, x1: this.x, y1: this.y, pose: 'idle', face: this.face, gone: true }); }
}

function wstate(w, t) {
  const s = w.segs; if (!s.length || t < s[0].t0) return null;
  let i = w.ci; if (i >= s.length || s[i].t0 > t) i = 0;
  while (i < s.length - 1 && t >= s[i].t1) i++;
  w.ci = i;
  const g = s[i]; if (g.gone) return null;
  const u = g.t1 > g.t0 ? clamp((t - g.t0) / (g.t1 - g.t0)) : 1;
  const e = (E[g.ease] || E.lin)(u);
  let y = lerp(g.y0, g.y1, e); if (g.arc) y -= g.arc * Math.sin(Math.PI * u);
  return { x: lerp(g.x0, g.x1, e), y, pose: g.pose, face: g.face, g, u, moving: u < 1 && (g.x0 !== g.x1 || g.y0 !== g.y1) };
}

function buildPlans() {
  const R = rng(1130);
  events = []; shakes = []; pieces = []; cardPlans = []; blueprints = []; buckets = [];
  const ev = (t, fn) => events.push({ t, fn });
  rings = []; floats = []; flashes = [];
  workers = Array.from({ length: N }, (_, i) => ({ id: i, segs: [], phase: R() * 10, v: Math.floor(R() * NVAR), ci: 0, role: 'crew' }));
  workers.forEach(w => (w.p = new Plan(w)));
  const S = 12 * P, ground = H - 7;
  const vis = y => y > S * .7 && y < H - 4;

  // --- ledges the crew can stand on (top edges of slots + the ground)
  const ledges = [];
  L.rows.forEach((r, ri) => {
    if (!vis(r.t)) return;
    // first row sits under "Things I built" + meta: only stand in the gap between them
    const x0 = ri === 0 ? Math.max(L.grid.l + 14, L.projTitle.r + 24) : L.grid.l + 14;
    const x1 = ri === 0 ? Math.min(L.grid.r - 14, L.projMeta.l - 24) : L.grid.r - 14;
    if (x1 - x0 > 60) ledges.push({ y: r.t + 1, x0, x1, w: ri === 0 ? 2 : 3 });
  });
  if (vis(L.ctaBox.t)) ledges.push({ y: L.ctaBox.t + 1, x0: L.ctaBox.l + 18, x1: L.ctaBox.r - 18, w: 1 });
  ledges.push({ y: ground, x0: 40, x1: W - 130, w: 4 });
  const late = [...ledges, { y: L.h1.t + 2, x0: L.h1.l + 24, x1: L.h1.r - 24, w: 2 }];
  const pick = arr => {
    const tot = arr.reduce((a, b) => a + b.w, 0); let r = R() * tot;
    for (const l of arr) if ((r -= l.w) <= 0) return { x: l.x0 + R() * (l.x1 - l.x0), y: l.y };
    const l = arr[arr.length - 1]; return { x: l.x0 + R() * (l.x1 - l.x0), y: l.y };
  };
  const workPose = () => R() < .72 ? 'hammer' : 'idle';
  const crewAfter = w => {
    let tm = w.p.t + .3 + R() * 1.6;
    while (tm < 18.5) { const s = pick(late); w.p.until(tm, workPose()); w.p.go(s.x, s.y, { speed: 420 + R() * 140 }); tm = w.p.t + 2.5 + R() * 5; }
    w.hold = workPose();
  };

  // --- entry order: all 100 stream in from both sides
  shuffle([...workers], R).forEach((w, k) => (w.enterT = T.workersIn + k * .025 + R() * .05));
  const enter = (w, spot, side) => {
    side = side ?? (spot.x < W / 2 ? -1 : 1);
    w.p.spawn(side < 0 ? -14 : W + 14, spot.y, w.enterT, -side).go(spot.x, spot.y, { speed: 380 + R() * 160, arc: 0 });
  };

  // --- project cards: rows alternate sides, far slot first
  const rowLists = L.rows.map((r, ri) => { const side = ri % 2 === 0 ? -1 : 1; const list = side < 0 ? [...r.idx].reverse() : [...r.idx]; return list.map(i => ({ i, side })); });
  const seq = [];
  for (let k = 0; seq.length < cardEls.length; k++) rowLists.forEach(l => { if (l[k]) seq.push(l[k]); });
  seq.forEach(({ i, side }, n) => {
    const c = L.cards[i];
    const X0 = side < 0 ? -(c.r + 40) : (W - c.l + 40);
    const s = T.cards + n * T.cardGap, e = s + Math.abs(X0) / T.cardSpeed;
    cardPlans[i] = { s, e, X0, side, feetY: c.b + S - 3, fall: null, dir: R() < .5 ? -1 : 1 };
    ev(e + .3, at => { SFX.clunk(); dust(c.l + 10, c.b, c.w - 20, 14); rings.push({ t0: at, x: c.cx, y: c.b, R: c.w * .7, f: .22, d: .55, a: .8, w: 4, c: '255,226,120' }); floats.push({ t0: at, x: c.cx, y: c.t - 4, s: cp_label(i) }); });
    blueprints.push({ r: c, label: `CARD 0${i + 1} · CARRY-IN`, placed: e + .3 });
  });

  const landOrder = cardPlans.map((cp, i) => ({ i, e: cp.e })).sort((a, b) => a.e - b.e).map(o => o.i);
  function cp_label(i) { return `PROJECT ${landOrder.indexOf(i) + 1}/${cardPlans.length}`; }

  // --- carriers (0..31): 4 per card
  const F = [.14, .38, .62, .86];
  for (let i = 0; i < 32; i++) {
    const w = workers[i], ci = Math.floor(i / 4), j = i % 4, cp = cardPlans[ci];
    if (!cp) continue;
    w.role = 'carrier';
    const c = L.cards[ci];
    const spot = { x: cp.side < 0 ? 50 + R() * W * .3 : W - 140 - R() * W * .3, y: ground };
    enter(w, spot, cp.side);
    const offX = c.l + cp.X0 + F[j] * c.w;
    const d = Math.hypot(offX - spot.x, cp.feetY - spot.y);
    w.p.until(Math.max(w.p.t + .2, cp.s - .25 - d / 560 - R() * .3), workPose());
    w.p.go(offX, cp.feetY, { speed: 560 });
    w.p.until(cp.s, 'idle');
    w.p.go(c.l + F[j] * c.w, cp.feetY, { dur: cp.e - cp.s, pose: 'carry', arc: 0 });
    w.p.hold(.45 + R() * .2, 'cheer');
    crewAfter(w);
  }

  // --- painters (32..34): one per band, roller = painter.x + 26
  for (let k = 0; k < 3; k++) {
    const w = workers[32 + k], b = L.bands[k], [ps, pe] = T.paint[k];
    w.role = 'painter'; w.band = k;
    const fy = Math.min(b.b, H) - 6;
    enter(w, { x: 26, y: fy }, -1);
    w.p.until(ps, 'idle', { face: 1 });
    w.p.go(W + 14, fy, { dur: pe - ps, pose: 'paint', ease: 'sine', arc: 0, meta: { band: k } });
    w.p.gone();
    if (fy < H - 2 && fy > S) buckets.push({ x: 4, y: fy });
    ev(ps, () => SFX.splat());
  }

  // --- welders (35..38): one per button
  btnEls.forEach((el, b) => {
    const w = workers[35 + b], r = L.btns[b], [ws, wd] = T.weld[b], tip = 6.5 * P;
    w.role = 'welder';
    const fy = r.cy + 5.5 * P;
    enter(w, { x: r.l - tip, y: fy });
    w.p.until(ws, 'idle', { face: 1 });
    w.p.go(r.r - tip, fy, { dur: wd, pose: 'weld', arc: 0, meta: { btn: b } });
    w.p.hold(.45, 'cheer');
    crewAfter(w);
    ev(ws + wd, at => { SFX.ting(); floats.push({ t0: at, x: r.cx, y: r.t - 6, s: 'WELDED!' }); rings.push({ t0: at, x: r.r, y: r.cy, R: 60, f: 1, d: .4, a: .9, w: 3, c: '255,240,190' }); });
    blueprints.push({ r, label: r.w > 150 ? 'BTN · WELD' : 'WELD', placed: ws + .05 });
  });

  // --- bricklayers (39..46) + text pieces
  const standY = r => (r.t < S + 8) ? r.b + S - 2 : r.t + 1;
  const addPiece = (el, r, at, by) => pieces.push({ el, r, t: at, by, fall: null, dir: R() < .5 ? -1 : 1 });
  addPiece(els.eyebrow, L.eyebrow, 7.6, 39);
  addPiece(logoEl, L.logo, 7.95, 40);
  navLinkEls.forEach((el, i) => addPiece(el, L.navLinks[i], 8.2 + i * .2, 41));
  wordEls.forEach((el, i) => addPiece(el, L.words[i], T.words + i * T.wordGap, 42 + i % 3));
  lastWordT = T.words + (wordEls.length - 1) * T.wordGap;
  addPiece(els.projTitle, L.projTitle, 9.0, 45);
  addPiece(els.projMeta, L.projMeta, 9.25, 45);
  addPiece(els.ctaBox, L.ctaBox, 13.5, 46);
  addPiece(els.ctaTitle, L.ctaTitle, 13.85, 46);
  addPiece(els.ctaSub, L.ctaSub, 14.15, 39);
  addPiece(els.footer, L.footer, 14.4, -1);
  addPiece(els.pass, L.pass, 14.55, 45);
  pieces.forEach(pc => ev(pc.t, () => SFX.tap()));
  for (let i = 39; i < 47; i++) {
    const w = workers[i]; w.role = 'brick';
    const mine = pieces.filter(p => p.by === i && p.r.t < H - 10).sort((a, b) => a.t - b.t);
    if (!mine.length) { enter(w, pick(ledges)); crewAfter(w); continue; }
    const f0 = mine[0];
    enter(w, { x: clamp(f0.r.cx + (R() - .5) * 60, 20, W - 20), y: standY(f0.r) });
    for (const pc of mine) {
      const x = pc.r.w > 140 ? pc.r.l + 40 + R() * 30 : pc.r.cx;
      w.p.by(x, standY(pc.r), pc.t - .04, { speed: 900, wait: 'idle' });
      w.p.until(pc.t + .2, 'hammer');
    }
    crewAfter(w);
  }

  // --- general crew (47..99)
  for (let i = 47; i < N; i++) {
    const w = workers[i];
    enter(w, pick(ledges));
    w.p.until(T.headLand - .1 + R() * .2, workPose());
    w.p.hold(.6 + R() * .35, 'cheer');
    crewAfter(w);
  }

  // --- blueprints (work orders shown before each thing exists)
  blueprints.push({ r: L.h1, label: 'H1 · CRANE DROP', placed: T.headLand, big: true });
  blueprints.push({ r: L.about, label: 'ABOUT · BRICK BY BRICK', placed: lastWordT + .25 });
  blueprints.push({ r: L.eyebrow, label: '', placed: 7.6 });
  blueprints.push({ r: L.projTitle, label: '', placed: 9.0 });
  blueprints.push({ r: L.ctaBox, label: 'CTA · ASSEMBLE', placed: 13.5 });
  if (L.pass.w > 0) blueprints.push({ r: L.pass, label: 'ID · SITE PASS', placed: 14.55 });

  // --- finale: line up, salute, clock out
  const tl = T.line, cols = Math.ceil(N / 3), sx = Math.min(36, (W - 200) / cols);
  const clockX = W - 64;
  const at = workers.map(w => { const s = wstate(w, tl); return { w, x: s ? s.x : W + 60 }; }).sort((a, b) => a.x - b.x);
  let lastExit = 0;
  at.forEach(({ w }, k) => {
    const col = Math.floor(k / 3), row = k % 3;
    const x = 46 + col * sx + row * sx * .34, y = H - 8 - row * 11;
    w.ci = 0;
    if (!wstate(w, tl)) w.p.spawn(W + 20, y, tl + .05 + R() * .2, -1);
    else w.p.until(tl + R() * .25, w.hold || 'hammer');
    w.ci = 0;
    w.p.go(x, y, { speed: 1150 });
    w.p.until(T.salute + col * .012, 'idle', { face: 1 });
    w.p.until(T.march + (cols - 1 - col) * .016, 'salute', { face: 1 });
    const st = w.p.t;
    w.p.go(W + 30, y, { speed: T.marchSpeed, pose: 'march', arc: 0 });
    if (x < clockX) ev(st + (clockX - x) / T.marchSpeed, () => SFX.ding());
    lastExit = Math.max(lastExit, w.p.t);
    w.p.gone();
  });
  TDONE = Math.max(27.3, lastExit + .15);

  // --- one-shot events
  ev(T.whistle0, () => SFX.whistle(1));
  ev(T.headLand, at => {
    SFX.thud(); SFX.squeaks(16); dust(L.h1.l, L.h1.b - 8, L.h1.w, 70);
    rings.push({ t0: at, x: L.h1.cx, y: L.h1.b - 4, R: L.h1.w * .8, f: .16, d: .75, a: 1, w: 7, c: '255,226,120' });
    rings.push({ t0: at + .08, x: L.h1.cx, y: L.h1.b - 4, R: L.h1.w * 1.1, f: .16, d: .9, a: .5, w: 3, c: '255,255,255' });
    flashes.push({ t0: at, a: .3, d: .35 });
  });
  ev(.55, () => SFX.click()); ev(.66, () => SFX.click()); ev(.77, at => { SFX.lightsOn(); flashes.push({ t0: at, a: .1, d: .25 }); });
  shakes.push({ t: T.headLand, d: .4, a: 6 });
  ev(T.whistle, () => SFX.whistle(2));
  ev(T.salute + .1, () => SFX.squeaks(24));
  ev(T.craneOut, () => SFX.whoosh());
  ev(T.stamp - .2, () => SFX.whoosh());
  ev(T.stamp, at => {
    SFX.stamp(); stampBurst();
    flashes.push({ t0: at, a: .7, d: .55 });
    rings.push({ t0: at, x: W / 2, y: H / 2, R: Math.max(W, H) * .62, f: .62, d: .9, a: .9, w: 10, c: '255,212,0' });
  });
  shakes.push({ t: T.stamp, d: .5, a: 10 });

  // --- loop: demolition plan
  D = (loopOn || keepD) ? Math.max(TDONE + LOOP_PAUSE, Dmin) : null;
  if (D != null) buildDemolition(R, ev);
  buildCamera();

  workers.forEach(w => (w.ci = 0));
  events.sort((a, b) => a.t - b.t);
}

function buildDemolition(R, ev) {
  const S = 12 * P, ground = H - 7;
  ev(D, () => SFX.whistle(2));
  ev(D + .3, () => SFX.whoosh());
  ev(D + 1.0, () => SFX.powerDown());
  ev(D + 2.9, () => SFX.whoosh());
  ev(D + 4.2, () => SFX.click());
  const order = shuffle(cardEls.map((_, i) => i), R);
  order.forEach((ci, n) => {
    const ft = D + 1.7 + n * .1; cardPlans[ci].fall = ft;
    ev(ft, () => SFX.crash()); shakes.push({ t: ft, d: .22, a: 2.5 });
  });
  pieces.forEach(pc => (pc.fall = D + 1.45 + R() * .7));
  const exit = w => w.p.go(w.p.x < W / 2 ? -20 : W + 20, w.p.y, { speed: 720, arc: 0 }).gone();
  let wi = 0;
  const spawnAt = (w, x, y, t0) => { const side = x < W / 2 ? -1 : 1; w.p.spawn(side < 0 ? -14 : W + 14, y, t0, -side).go(x, y, { speed: 820, arc: 0 }); };
  // wreckers on every card
  order.forEach(ci => {
    const c = L.cards[ci];
    for (let j = 0; j < 3 && c.t < H - 10; j++) {
      const w = workers[wi++]; const x = c.l + (.22 + .28 * j) * c.w;
      spawnAt(w, x, c.t + 1, D + R() * .5);
      w.p.until(cardPlans[ci].fall - .02, 'hammer');
      w.p.go(clamp(x + (R() - .5) * 80, 20, W - 20), ground, { speed: 700 });
      w.p.until(D + 2.9 + R() * .4, 'cheer'); exit(w);
    }
  });
  // heading + about line crew
  for (let k = 0; k < 10; k++) {
    const w = workers[wi++]; const onH1 = k < 6; const r = onH1 ? L.h1 : L.about;
    const x = r.l + 30 + R() * Math.max(10, r.w - 60);
    spawnAt(w, x, r.t + 1, D + R() * .5);
    w.p.until(onH1 ? D + 2.5 : D + 1.4, 'hammer');
    w.p.go(clamp(x + (R() - .5) * 120, 20, W - 20), ground, { speed: 760 });
    w.p.until(D + 3.0 + R() * .3, 'cheer'); exit(w);
  }
  // ground crowd
  while (wi < 64) {
    const w = workers[wi++]; const x = 60 + R() * (W - 220);
    spawnAt(w, x, ground, D + .1 + R() * .7);
    w.p.until(D + 2.7 + R() * .6, R() < .55 ? 'hammer' : 'cheer'); exit(w);
  }
}

/* ============================ CRANE ================================= */
function craneState(t) {
  const mast = W - 46, P0 = mast - 150, hx = L.h1.cx, hTop = L.h1.t, hang = 34, hidden = -(L.h1.h + 70);
  const s = { slide: 0, tx: P0, hookY: 72, hd: 'hidden', att: false, slack: 0, moving: false, mast, P0 };
  const sway = k => Math.sin(k * 1.7) * 2;
  if (t < T.hookUp) s.hookY = 72 + sway(t);
  else if (t < T.headStart) { const u = clamp((t - T.hookUp) / (T.headStart - T.hookUp - .2)); s.hookY = lerp(72, -50, E.inOut(u)); s.moving = u < 1; }
  else if (t < T.headOver) {
    const u = (t - T.headStart) / (T.headOver - T.headStart);
    s.tx = lerp(P0, hx, E.inOut(u));
    const top = lerp(hidden, 34, E.out(u));
    s.hd = { dx: s.tx - hx, dy: top - hTop, rot: -3.4 * Math.sin(Math.PI * u) };
    s.hookY = top - hang; s.att = true; s.moving = true;
  } else if (t < T.headLand) {
    const u = (t - T.headOver) / (T.headLand - T.headOver), k = t - T.headOver;
    const top = lerp(34, hTop, E.inOut(u));
    const rot = 2.8 * Math.sin(k * 5.2) * Math.pow(1 - u, 1.4);
    s.tx = hx + rot * 2.2; s.hd = { dx: rot * 2.2, dy: top - hTop, rot };
    s.hookY = top - hang; s.att = true; s.moving = true;
  } else if (t < 9.4) {
    s.hd = null; const k = t - T.headLand;
    s.tx = k < .7 ? hx : lerp(hx, P0, E.inOut(clamp((k - .7) / 1.3)));
    if (k < .3) { s.att = true; s.slack = k / .3; s.hookY = hTop - hang + 8 * s.slack; }
    else s.hookY = lerp(hTop - hang + 8, 72, E.inOut(clamp((k - .3) / .9)));
    s.moving = k > .3 && k < 2.0;
  } else { s.hd = null; s.hookY = 72 + sway(t); }

  if (t >= T.craneOut) { const u = clamp((t - T.craneOut) / .6); s.slide = 320 * E.in(u); s.moving = u < 1; }

  if (D != null && t >= D) {
    const k = t - D;
    s.slide = k < 1.4 ? 320 : 320 * (1 - E.out(clamp((k - 1.4) / .6)));
    s.moving = k >= 1.4 && k < 2.0;
    s.hd = null; s.tx = P0; s.hookY = 72; s.att = false; s.slack = 0;
    if (k >= 2.0 && k < 2.6) { const u = (k - 2) / .6; s.tx = lerp(P0, hx, E.inOut(u)); s.hookY = lerp(72, hTop - hang, E.inOut(u)); s.moving = true; }
    else if (k >= 2.6 && k < 2.85) { const u = (k - 2.6) / .25; s.tx = hx; s.hookY = hTop - hang + 8 * (1 - u); s.att = true; s.slack = 1 - u; }
    else if (k >= 2.85 && k < 3.8) {
      const u = (k - 2.85) / .95; const top = lerp(hTop, hidden - 20, E.in(u)); const rot = 1.6 * Math.sin(u * 9) * (1 - u * .5);
      s.tx = hx; s.hd = { dx: 0, dy: top - hTop, rot }; s.hookY = top - hang; s.att = true; s.moving = true;
    } else if (k >= 3.8) { const u = clamp((k - 3.8) / .6); s.tx = lerp(hx, P0, E.inOut(u)); s.hookY = lerp(-50, 72, E.out(u)); s.hd = 'hidden'; s.moving = u < 1; }
  }
  return s;
}

/* ============================ CAMERA ================================ */
function buildCamera() {
  const c = (z, x, y) => ({ z, x, y }), full = c(1, W / 2, H / 2);
  const h = L.h1, b = L.btns, heroY = (b[0].cy + b[1].cy) / 2, heroX = (b[1].l + b[2].r) / 2;
  camKeys = [
    [0, full], [3.3, full],
    [4.5, c(1.22, h.cx, h.cy - 30)],
    [6.9, c(1.42, h.cx, h.cy + 10)],
    [7.8, c(1.42, h.cx, h.cy + 24)],
    [9.0, c(1.28, L.about.cx, L.about.cy - 10)],
    [10.1, c(1.14, W / 2, L.grid.cy)],
    [13.5, c(1.14, W / 2, L.grid.cy + 10)],
    [14.7, full], [19.0, full],
    [19.5, c(1.7, heroX, heroY)], [20.8, c(1.7, heroX, heroY)],
    [21.3, c(1.5, b[3].cx, b[3].cy - 30)], [22.0, c(1.5, b[3].cx, b[3].cy - 30)],
    [22.7, full], [1e9, full],
  ];
  if (W < 760) camKeys = [[0, full], [1e9, full]];
}
function camAt(t) {
  let z = 1, x = W / 2, y = H / 2;
  const demo = D != null && t >= D;
  if (!preStart && !demo && t < TDONE && camKeys.length) {
    let i = 0; while (i < camKeys.length - 2 && t >= camKeys[i + 1][0]) i++;
    const [t0, a] = camKeys[i], [t1, b] = camKeys[i + 1];
    const u = E.inOut(clamp((t - t0) / (t1 - t0)));
    z = lerp(a.z, b.z, u); x = lerp(a.x, b.x, u); y = lerp(a.y, b.y, u);
    if (t >= T.stamp && t < T.stamp + .6) z *= 1 + .05 * Math.pow(1 - (t - T.stamp) / .6, 2);
  }
  const hw = W / (2 * z), hh = H / (2 * z);
  x = clamp(x, hw, W - hw); y = clamp(y, hh, H - hh);
  return { z, tx: W / 2 - x * z, ty: H / 2 - y * z };
}
function introAt(t) {
  if (W < 760) return 0;
  if (preStart) return 1;
  if (D != null && t >= D) { const k = t - D; return k < 3.8 ? 0 : E.inOut(clamp((k - 3.8) / .8)); }
  if (t < .9) return 1;
  return 1 - E.inOut(clamp((t - .9) / 2.5));
}
// night shift: how dark the site is, and whether the floodlights are on
function darkAt(t) {
  if (preStart) return .72;
  if (D != null && t >= D) { const k = t - D; return k < 1 ? lerp(0, .52, k) : k < 4.2 ? .52 : lerp(.52, .72, clamp((k - 4.2) / .4)); }
  if (t >= T.stamp) return Math.max(0, .32 * (1 - (t - T.stamp) / .35));
  if (t < .77) return .72;
  if (t < 1.4) return lerp(.72, .55, (t - .77) / .63);
  if (t < 15.2) return .55;
  if (t < 19) return lerp(.55, .32, (t - 15.2) / 3.8);
  return .32;
}
function lightsOn(t) {
  if (preStart) return 0;
  if (D != null && t >= D) { const k = t - D; return k < 4.2 ? 1 : k < 4.3 ? .4 : 0; }
  const f = [[0, 0], [.55, 1], [.6, 0], [.66, .8], [.71, .1], [.77, 1]];
  let v = 0; for (const [a, b] of f) if (t >= a) v = b; return v;
}

/* ============================ DOM STATE ============================= */
function applyDOM(t, cs) {
  const demo = D != null && t >= D;
  const done = !demo && t >= TDONE;
  const cam = camAt(t), sh = shakeAt(t);
  const ptx = cam.tx + (sh ? sh.x : 0), pty = cam.ty + (sh ? sh.y : 0);
  setS(page, 'transform', (cam.z === 1 && !sh && !cam.tx && !cam.ty) ? '' : `translate(${ptx.toFixed(2)}px,${pty.toFixed(2)}px) scale(${cam.z.toFixed(4)})`);
  // drone-shot tilt (intro, and the end of each demolition so the loop is seamless)
  const ia = introAt(t);
  setS(stage, 'transformOrigin', `${(W / 2).toFixed(0)}px ${(H * .6).toFixed(0)}px`);
  setS(stage, 'transform', ia > .001 ? `perspective(1400px) translateY(${(ia * 26).toFixed(1)}px) rotateX(${(ia * 24).toFixed(2)}deg) rotateZ(${(-ia * 3).toFixed(2)}deg) scale(${(1 - ia * .15).toFixed(4)})` : '');
  // heading letters: ripple on landing, smaller ripple on the stamp
  chEls.forEach((el, i) => {
    let tr = '';
    if (!demo) {
      const w1 = t - T.headLand - i * .028, w2 = t - T.stamp - .05 - i * .03;
      if (w1 > 0 && w1 < .45) { const u = w1 / .45; tr = `translateY(${(-Math.sin(Math.PI * u) * 18).toFixed(1)}px) scaleY(${(1 + .1 * Math.sin(Math.PI * u)).toFixed(3)})`; }
      else if (w2 > 0 && w2 < .4) { const u = w2 / .4; tr = `translateY(${(-Math.sin(Math.PI * u) * 10).toFixed(1)}px)`; }
    }
    setS(el, 'transform', tr);
  });
  const lit = !preStart && !demo && t >= T.stamp;
  if (lit !== html.classList.contains('lit')) html.classList.toggle('lit', lit);

  // heading (crane)
  if (cs.hd === 'hidden') setS(heading, 'visibility', 'hidden');
  else {
    setS(heading, 'visibility', '');
    setS(heading, 'transform', cs.hd ? `translate(${cs.hd.dx.toFixed(2)}px,${cs.hd.dy.toFixed(2)}px) rotate(${cs.hd.rot.toFixed(3)}deg)` : '');
  }

  // bricks (text pieces)
  for (const pc of pieces) {
    let op = '', tr = '';
    if (demo && pc.fall != null && t >= pc.fall) {
      const u = t - pc.fall, ty = -120 * u + 1500 * u * u;
      if (ty > H + 200) op = '0'; else tr = `translate(${(pc.dir * 50 * u).toFixed(1)}px,${ty.toFixed(1)}px) rotate(${(pc.dir * 260 * u * u).toFixed(1)}deg)`;
    } else if (t < pc.t) op = '0';
    else if (t < pc.t + .3) {
      const u = (t - pc.t) / .3;
      op = String(Math.min(1, u * 3).toFixed(2));
      tr = `translateY(${(-18 * (1 - E.out(u))).toFixed(1)}px) scale(${(.45 + .55 * E.back(u)).toFixed(3)})`;
    }
    setS(pc.el, 'opacity', op); setS(pc.el, 'transform', tr);
  }

  // cards (carried in on heads)
  cardEls.forEach((el, i) => {
    const cp = cardPlans[i]; let vis = '', tr = '';
    if (!cp) return;
    if (demo && cp.fall != null && t >= cp.fall) {
      const u = t - cp.fall, ty = -80 * u + 1400 * u * u;
      if (ty > H + 300) vis = 'hidden';
      else tr = `translate(${(cp.dir * 70 * u).toFixed(1)}px,${ty.toFixed(1)}px) rotate(${(cp.dir * (30 * u + 160 * u * u)).toFixed(1)}deg)`;
    } else if (t < cp.s) vis = 'hidden';
    else if (t < cp.e) {
      const k = t - cp.s, u = k / (cp.e - cp.s);
      const dx = lerp(cp.X0, 0, u), bob = -Math.abs(Math.sin(k * 9)) * 3;
      tr = `translate(${dx.toFixed(1)}px,${bob.toFixed(1)}px) rotate(${(Math.sin(k * 4.5) * .9).toFixed(2)}deg)`;
    } else if (t < cp.e + .42) {
      const u = (t - cp.e) / .42;
      tr = `translateY(${(-Math.sin(Math.PI * u) * 14).toFixed(1)}px) rotate(${(Math.sin(Math.PI * u) * cp.dir * 1.5).toFixed(2)}deg)`;
    }
    let glow = '';
    if (!demo && t >= cp.e + .3 && t < cp.e + 1.2) { const a = 1 - (t - cp.e - .3) / .9; glow = `0 0 0 2px rgba(255,212,0,${a.toFixed(2)}), 0 0 ${(44 * a).toFixed(0)}px rgba(255,212,0,${(a * .55).toFixed(2)})`; }
    setS(el, 'visibility', vis); setS(el, 'transform', tr); setS(el, 'boxShadow', glow);
  });

  // buttons (welded in)
  btnEls.forEach((el, b) => {
    const [ws, wd] = T.weld[b]; let clip = '', glow = '';
    const us = demo ? D + .8 + b * .08 : 0;
    if (demo && t >= us) { const u = clamp((t - us) / .5); clip = `inset(0 ${(u * 100).toFixed(1)}% 0 0)`; }
    else if (t < ws) clip = 'inset(0 100% 0 0)';
    else if (t < ws + wd) clip = `inset(0 ${((1 - (t - ws) / wd) * 100).toFixed(1)}% 0 0)`;
    else if (t < ws + wd + .9) { const u = (t - ws - wd) / .9; glow = `0 0 ${(30 * (1 - u)).toFixed(1)}px rgba(255,212,0,${(.9 * (1 - u)).toFixed(2)})`; }
    setS(el, 'clipPath', clip); setS(el, 'boxShadow', glow);
  });

  // grey coat → painted
  coats.forEach((el, k) => {
    const [ps, pe] = T.paint[k]; let disp = '', clip = '';
    if (demo) { const st = D + 1.0 + k * .12; if (t < st) disp = 'none'; else clip = `inset(0 0 0 ${(W * (1 - E.inOut(clamp((t - st) / .7)))).toFixed(1)}px)`; }
    else if (done) disp = 'none';
    else if (t < ps) clip = '';
    else if (t < pe) clip = `inset(0 0 0 ${(rollerX(k, t) - 3).toFixed(1)}px)`;
    else disp = 'none';
    setS(el, 'display', disp); setS(el, 'clipPath', clip);
  });

  // stamp
  const base = 'translate(-50%,-50%)', bs = L.badgeScale;
  const bx = L.badgeX - W / 2, by = L.badgeY - H / 2;
  let sO = '0', sT = base;
  const badge = u => `translate(${(bx * u).toFixed(1)}px,${(by * u).toFixed(1)}px) ${base} rotate(${lerp(-8, -6, u).toFixed(2)}deg) scale(${lerp(1, bs, u).toFixed(3)})`;
  if (demo) {
    const k = t - D;
    if (k < .3) { sO = '1'; sT = badge(1); }
    else if (k < .95) { const u = (k - .3) / .65; sO = String((1 - u).toFixed(2)); sT = `translate(${(bx + u * 120).toFixed(1)}px,${(by - E.in(u) * H).toFixed(1)}px) ${base} rotate(${(-6 + 70 * u).toFixed(1)}deg) scale(${bs})`; }
  } else if (!preStart && t >= T.stamp - .18) {
    if (t < T.stamp) { const u = (t - (T.stamp - .18)) / .18; sO = String(Math.min(1, u * 2).toFixed(2)); sT = `${base} rotate(-8deg) scale(${(3.4 - 2.4 * E.in(u)).toFixed(3)})`; }
    else if (t < T.badge) { const k = t - T.stamp; const sq = k < .16 ? 1 - .07 * Math.sin(Math.PI * k / .16) : 1; sO = '1'; sT = `${base} rotate(-8deg) scale(${sq.toFixed(3)})`; }
    else { sO = '1'; sT = badge(E.inOut(clamp((t - T.badge) / .6))); }
  }
  setS(stampEl, 'opacity', sO); setS(stampEl, 'transform', sT);

  // HUD
  let hO = 0;
  if (preStart) hO = 0;
  else if (demo) {
    hO = 1; setText(hudLabel, 'DEMOLITION'); setText(hudTime, 'REBUILD ' + Math.max(0, D + DEMO - t).toFixed(1) + 's');
  } else if (t < TDONE) {
    hO = cold ? clamp(t / .3) : 1;
    if (t > T.hudOut) hO *= 1 - clamp((t - T.hudOut) / .8);
    let st = STAGES[0][1]; for (const [a, n] of STAGES) if (t >= a) st = n;
    setText(hudLabel, st); setText(hudTime, Math.min(t, BUILD_SECS).toFixed(1).padStart(4, '0') + 's');
    setS(hudBar, 'width', (clamp(t / BUILD_SECS) * 100).toFixed(2) + '%');
  }
  if (demo) setS(hudBar, 'width', (clamp(1 - (t - D) / DEMO) * 100).toFixed(2) + '%');
  setS(hud, 'opacity', hO.toFixed(2));
}
function setText(el, s) { if (el._t !== s) { el._t = s; el.textContent = s; } }
function rollerX(k, t) { const [ps, pe] = T.paint[k]; return lerp(52, W + 40, E.sine(clamp((t - ps) / (pe - ps)))); }
function shakeAt(t) {
  let x = 0, y = 0;
  for (const s of shakes) { const k = t - s.t; if (k < 0 || k > s.d) continue; const a = s.a * Math.pow(1 - k / s.d, 2); x += a * Math.sin(k * 97); y += a * Math.cos(k * 131); }
  return (x || y) ? { x: +x.toFixed(2), y: +y.toFixed(2) } : null;
}

/* ============================ DRAWING =============================== */
const PIX = '14px Silkscreen, ui-monospace, Menlo, monospace';
function draw(t, pdt, cs) {
  const cam = camAt(t), sh = shakeAt(t);
  const tx = cam.tx + (sh ? sh.x : 0), ty = cam.ty + (sh ? sh.y : 0);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = false;
  const demo = D != null && t >= D;

  drawDarkness(t, cam);                                                  // screen space
  ctx.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * tx, dpr * ty);  // world space
  drawHazard(t, demo);
  drawBlueprints(t, demo);
  drawPaintFX(t, demo);
  drawProps(t, demo);
  drawCrane(cs, t);

  const list = []; const c = { nWalk: 0, nHam: 0, onSite: 0, welding: false };
  for (const w of workers) {
    const s = wstate(w, t); if (!s) continue;
    if (s.x < -40 || s.x > W + 40) continue;
    if (s.x > -4 && s.x < W + 4) c.onSite++;
    s.w = w; list.push(s);
    if (MOVING.has(s.pose) && s.moving) c.nWalk++;
    if (s.pose === 'hammer') c.nHam++;
    if (s.pose === 'weld' && s.moving) c.welding = true;
  }
  list.sort((a, b) => a.y - b.y);
  for (const s of list) drawWorker(s, t, pdt);
  if (demo) drawDemoFX(t, pdt, c);
  drawParticles(pdt);
  drawRings(t); drawFloats(t);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawBeams(t, cam, cs);
  drawFlashes(t);
  return c;
}

const motes = Array.from({ length: 90 }, (_, i) => { const R = rng(900 + i); return { x: R(), y: R(), s: .3 + R() * .9, ph: R() * 6.28, sz: R() < .25 ? 3 : 2 }; });
function pools(t) {
  return [
    { x: W / 2, y: H * .54, r: Math.max(W, H) * .52 },
    { x: W * (.5 + .34 * Math.sin(t * .42 + 1)), y: H * (.66 + .1 * Math.sin(t * .7)), r: Math.max(W, H) * .3 },
  ];
}
function drawDarkness(t) {
  const dark = darkAt(t); if (dark <= .01) return;
  const on = lightsOn(t);
  if (!lc || lc.width !== fg.width || lc.height !== fg.height) { lc = document.createElement('canvas'); lc.width = fg.width; lc.height = fg.height; lctx = lc.getContext('2d'); }
  lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(4,4,14,${dark.toFixed(3)})`; lctx.fillRect(0, 0, W, H);
  if (on > 0) {
    lctx.globalCompositeOperation = 'destination-out';
    pools(t).forEach((p, i) => {
      const k = on * (i ? .7 : .95), g = lctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.5, `rgba(0,0,0,${k * .68})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g; lctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    });
  }
  ctx.drawImage(lc, 0, 0, W, H);
}
function drawBeams(t, cam, cs) {
  const dark = darkAt(t), on = lightsOn(t);
  if (dark <= .01 || on <= 0) return;
  const k = on * Math.min(1, dark * 2.2);
  const craneLamp = cs.slide < 300 ? { x: (cs.mast - 26 + cs.slide) * cam.z + cam.tx, y: 46 * cam.z + cam.ty } : { x: W + 40, y: -60 };
  const lamps = [{ x: -40, y: -70 }, craneLamp];
  const P2 = pools(t);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  P2.forEach((p, i) => {
    const L0 = lamps[i], dx = p.x - L0.x, dy = p.y - L0.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = p.r * .5;
    const g = ctx.createLinearGradient(L0.x, L0.y, p.x, p.y);
    g.addColorStop(0, `rgba(255,244,205,${(.15 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,244,205,0)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(L0.x - nx * 8, L0.y - ny * 8); ctx.lineTo(L0.x + nx * 8, L0.y + ny * 8);
    ctx.lineTo(p.x + nx * w, p.y + ny * w); ctx.lineTo(p.x - nx * w, p.y - ny * w); ctx.closePath(); ctx.fill();
  });
  for (const m of motes) {
    const x = ((m.x * W + Math.sin(t * m.s + m.ph) * 30) % W + W) % W, y = (((m.y * H - t * 14 * m.s) % H) + H) % H;
    let l = 0; for (const p of P2) { const q = 1 - Math.hypot(x - p.x, y - p.y) / p.r; if (q > l) l = q; }
    if (l <= 0) continue;
    ctx.fillStyle = `rgba(255,240,200,${(.6 * l * l * k).toFixed(3)})`; ctx.fillRect(x, y, m.sz, m.sz);
  }
  ctx.restore();
}
function drawHazard(t, demo) {
  let a = demo ? clamp((t - D) / .5) : (t < T.stamp ? 1 : 1 - clamp((t - T.stamp) / .4));
  if (preStart) a = 1;
  if (a <= 0) return;
  const y = H - 6;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#FFD400'; ctx.fillRect(-20, y, W + 40, 6);
  ctx.fillStyle = '#111'; ctx.beginPath();
  for (let x = -20; x < W + 20; x += 16) { ctx.moveTo(x, y + 6); ctx.lineTo(x + 6, y); ctx.lineTo(x + 12, y); ctx.lineTo(x + 6, y + 6); }
  ctx.fill(); ctx.restore();
}
function drawRings(t) {
  rings = rings.filter(r => t < r.t0 + r.d + .05);
  ctx.save();
  for (const r of rings) {
    const k = (t - r.t0) / r.d; if (k < 0 || k > 1) continue;
    const R = r.R * E.out(k);
    ctx.strokeStyle = `rgba(${r.c},${((1 - k) * r.a).toFixed(3)})`; ctx.lineWidth = r.w * (1 - k) + 1;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, R, R * r.f, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
function drawFloats(t) {
  floats = floats.filter(f => t < f.t0 + 1.1);
  ctx.save(); ctx.font = '700 16px Silkscreen, ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const f of floats) {
    const k = (t - f.t0) / 1.1; if (k < 0 || k > 1) continue;
    const y = f.y - 38 * E.out(k), s = k < .15 ? E.back(k / .15) : 1;
    ctx.globalAlpha = 1 - Math.pow(k, 3);
    ctx.save(); ctx.translate(f.x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.strokeText(f.s, 0, 0);
    ctx.fillStyle = '#FFD400'; ctx.fillText(f.s, 0, 0); ctx.restore();
  }
  ctx.restore();
}
function drawFlashes(t) {
  flashes = flashes.filter(f => t < f.t0 + f.d);
  for (const f of flashes) {
    const k = (t - f.t0) / f.d; if (k < 0 || k > 1) continue;
    ctx.fillStyle = `rgba(255,252,235,${(f.a * Math.pow(1 - k, 2)).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
  }
}

function drawBlueprints(t, demo) {
  if (!demo && t >= TDONE) return;
  // cards currently travelling across the grid
  const moving = [];
  cardPlans.forEach((cp, i) => { if (cp && t >= cp.s && t < cp.e) { const c = L.cards[i], dx = lerp(cp.X0, 0, (t - cp.s) / (cp.e - cp.s)); moving.push({ l: c.l + dx, r: c.r + dx, t: c.t, b: c.b }); } });
  ctx.save();
  ctx.lineWidth = 1.5; ctx.font = PIX; ctx.textBaseline = 'alphabetic';
  blueprints.forEach((bp, i) => {
    const din = preStart || !cold ? 1 : clamp((t - .05 - i * .035) / .45);
    let a = t < bp.placed ? 1 : 1 - clamp((t - bp.placed) / .35);
    if (demo) a = 1 - presence(bp, t);
    const r = bp.r;
    for (const m of moving) if (m.r > r.l && m.l < r.r && m.b > r.t && m.t < r.b) { a *= .18; break; }
    if (bp.big && !demo && t > T.headOver - .4) a *= .22;
    a *= din; if (a <= .01) return;
    ctx.setLineDash([7, 5]); ctx.lineDashOffset = -t * 18;
    ctx.strokeStyle = `rgba(110,205,255,${.62 * a})`;
    ctx.strokeRect(r.l + .5, r.t + .5, r.w - 1, r.h - 1);
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(110,205,255,${.95 * a})`; ctx.lineWidth = 2;
    const k = 9;
    ctx.beginPath();
    ctx.moveTo(r.l, r.t + k); ctx.lineTo(r.l, r.t); ctx.lineTo(r.l + k, r.t);
    ctx.moveTo(r.r - k, r.b); ctx.lineTo(r.r, r.b); ctx.lineTo(r.r, r.b - k);
    ctx.stroke(); ctx.lineWidth = 1.5;
    if (bp.label && r.h >= 24) { ctx.fillStyle = `rgba(110,205,255,${.9 * a})`; ctx.fillText(bp.label, r.l + 8, r.t + 20); }
    if (bp.big && !demo) {
      ctx.save(); ctx.font = '18px Silkscreen, ui-monospace, monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(110,205,255,${.55 * a})`;
      ctx.fillText('▼  CRANE DROP ZONE  ▼', r.cx, r.cy + 8); ctx.restore();
    }
  });
  ctx.restore();
}
function presence(bp, t) {
  // during demolition: how present is the element behind this blueprint (1 = fully there)
  if (bp.r === L.h1) return t < D + 3.1 ? 1 : 1 - clamp((t - D - 3.1) / .4);
  const ci = L.cards.indexOf(bp.r);
  if (ci >= 0) { const f = cardPlans[ci].fall; return f == null || t < f ? 1 : 1 - clamp((t - f) / .5); }
  const bi = L.btns.indexOf(bp.r);
  if (bi >= 0) return 1 - clamp((t - (D + .8 + bi * .08)) / .5);
  return 1 - clamp((t - (D + 1.6)) / .6);
}

function drawPaintFX(t, demo) {
  if (demo) return;
  T.paint.forEach(([ps, pe], k) => {
    if (t < ps || t > pe + .9) return;
    const b = L.bands[k], top = b.t, bot = Math.min(b.b, H), x = rollerX(k, t);
    const fade = t > pe ? 1 - (t - pe) / .9 : 1;
    const g = ctx.createLinearGradient(x - 220, 0, x, 0);
    g.addColorStop(0, 'rgba(255,212,0,0)'); g.addColorStop(1, `rgba(255,226,80,${.16 * fade})`);
    ctx.fillStyle = g; ctx.fillRect(Math.max(0, x - 220), top, Math.min(220, x), bot - top);
  });
}

function drawProps(t, demo) {
  if (demo) return;
  // paint buckets
  if (t > 2.2 && t < T.line) for (const b of buckets) {
    const x = b.x, y = b.y, p = P;
    ctx.fillStyle = '#8f98a3'; ctx.fillRect(x, y - 5 * p, 5 * p, 5 * p);
    ctx.fillStyle = '#FFD400'; ctx.fillRect(x, y - 5 * p, 5 * p, p);
    ctx.fillStyle = '#6b737d'; ctx.fillRect(x, y - 2 * p, 5 * p, p);
    ctx.fillStyle = '#c9a300'; ctx.fillRect(x + 4 * p, y - 4 * p, p, 2 * p);
  }
  // punch clock
  if (t > 22.1 && t < TDONE - .2) {
    const u = E.back(clamp((t - 22.1) / .35)), out = clamp((t - (TDONE - .6)) / .4);
    const cx = W - 64, base = H - 8;
    ctx.save(); ctx.globalAlpha = 1 - out;
    ctx.translate(cx, base); ctx.scale(u, u);
    ctx.fillStyle = '#4a4a52'; ctx.fillRect(-3, -58, 6, 58);
    ctx.fillStyle = '#26262d'; ctx.fillRect(-24, -100, 48, 44);
    ctx.strokeStyle = '#FFD400'; ctx.lineWidth = 2.5; ctx.strokeRect(-24, -100, 48, 44);
    ctx.fillStyle = '#f4f4ef'; ctx.beginPath(); ctx.arc(0, -82, 13, 0, Math.PI * 2); ctx.fill();
    const a = t * 6;
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(Math.cos(a) * 9, -82 + Math.sin(a) * 9); ctx.moveTo(0, -82); ctx.lineTo(0, -91); ctx.stroke();
    ctx.fillStyle = '#ff3b3b'; ctx.fillRect(-10, -64, 20, 4);
    ctx.font = PIX; ctx.textAlign = 'center'; ctx.fillStyle = '#FFD400';
    ctx.fillText('CLOCK OUT', 0, -110);
    ctx.restore();
  }
}

function drawCrane(cs, t) {
  if (cs.slide > 300) return;
  const sl = cs.slide, mast = cs.mast + sl, jb = 12, jt = -8;
  ctx.save();
  // mast lattice
  ctx.strokeStyle = '#FFD400'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(mast - 12, jt); ctx.lineTo(mast - 12, H); ctx.moveTo(mast + 12, jt); ctx.lineTo(mast + 12, H); ctx.stroke();
  ctx.strokeStyle = '#c9a300'; ctx.lineWidth = 2; ctx.beginPath();
  for (let y = jb, i = 0; y < H; y += 24, i++) { ctx.moveTo(mast - 12, y); ctx.lineTo(mast + 12, y + 24); ctx.moveTo(mast - 12, y); ctx.lineTo(mast + 12, y); }
  ctx.stroke();
  ctx.fillStyle = '#5b5b63'; ctx.fillRect(mast - 26, H - 16, 52, 16);
  ctx.fillStyle = '#FFD400'; for (let x = mast - 26; x < mast + 26; x += 12) ctx.fillRect(x, H - 16, 6, 3);
  // jib truss
  const xl = W * .04 + sl, xr = mast + 86;
  ctx.strokeStyle = '#FFD400'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(xl, jb); ctx.lineTo(xr, jb); ctx.moveTo(xl, jt); ctx.lineTo(xr, jt); ctx.stroke();
  ctx.strokeStyle = '#c9a300'; ctx.lineWidth = 2; ctx.beginPath();
  for (let x = xl, i = 0; x < xr; x += 18, i++) { ctx.moveTo(x, i % 2 ? jb : jt); ctx.lineTo(x + 18, i % 2 ? jt : jb); }
  ctx.stroke();
  // counterweight + cab
  ctx.fillStyle = '#3c3c44'; ctx.fillRect(mast + 34, jb, 46, 26);
  ctx.fillStyle = '#FFD400'; for (let x = mast + 36; x < mast + 78; x += 10) ctx.fillRect(x, jb + 10, 5, 5);
  ctx.fillStyle = '#e8c000'; ctx.fillRect(mast - 40, jb + 2, 28, 26);
  ctx.fillStyle = '#86dcff'; ctx.fillRect(mast - 36, jb + 6, 15, 11);
  ctx.fillStyle = '#FFD400'; ctx.fillRect(mast - 32, jb + 8, 7, 3);
  ctx.fillStyle = '#e0a96d'; ctx.fillRect(mast - 31, jb + 11, 5, 4);
  // floodlight on the cab, rotating amber beacon, blinking red aviation lights
  const on = lightsOn(t);
  ctx.fillStyle = '#9aa3ad'; ctx.fillRect(mast - 38, jb + 30, 14, 8);
  ctx.fillStyle = on > .5 ? '#fffbe0' : '#555'; ctx.fillRect(mast - 36, jb + 32, 10, 4);
  if (on > .5) glowC(mast - 31, jb + 34, 34, .5 * on, '255,245,200');
  const pulse = (Math.sin(t * 9) + 1) / 2;
  ctx.fillStyle = '#ff9a1f'; ctx.fillRect(mast - 30, jb - 3, 6, 5);
  glowC(mast - 27, jb, 22 + 10 * pulse, .55 * pulse, '255,150,30');
  if ((t * 1.1) % 1 < .45) { ctx.fillStyle = '#ff3b3b'; ctx.fillRect(xl + 2, jb - 4, 5, 5); glowC(xl + 4.5, jb - 1.5, 18, .7, '255,60,60'); ctx.fillRect(mast - 2, jb - 12, 5, 5); }
  // trolley + cable + hook
  const tx = cs.tx + sl, hy = cs.hookY;
  ctx.fillStyle = '#6b6b74'; ctx.fillRect(tx - 11, jb, 22, 7);
  ctx.fillStyle = '#222'; ctx.fillRect(tx - 9, jb - 2, 4, 3); ctx.fillRect(tx + 5, jb - 2, 4, 3);
  if (hy > jb + 6) {
    ctx.strokeStyle = '#cfcfd6'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(tx - 2.5, jb + 7); ctx.lineTo(tx - 2.5, hy); ctx.moveTo(tx + 2.5, jb + 7); ctx.lineTo(tx + 2.5, hy); ctx.stroke();
  }
  ctx.fillStyle = '#e8c000'; ctx.fillRect(tx - 9, hy, 18, 13);
  ctx.fillStyle = '#111'; ctx.fillRect(tx - 9, hy + 4, 18, 3);
  ctx.strokeStyle = '#b9c2cc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tx, hy + 20, 5.5, -Math.PI * .1, Math.PI * 1.05); ctx.stroke();
  // slings to the heading
  if (cs.att) {
    const hd = cs.hd && cs.hd !== 'hidden' ? cs.hd : { dx: 0, dy: 0, rot: 0 };
    const top = L.h1.t + hd.dy, cx = L.h1.cx + hd.dx, a = hd.rot * Math.PI / 180;
    const pt = off => ({ x: cx + off * Math.cos(a), y: top + off * Math.sin(a) });
    const o = L.h1.w * .32, A = pt(-o), B = pt(o), hk = { x: tx, y: hy + 24 };
    ctx.strokeStyle = '#dcdce2'; ctx.lineWidth = 2;
    ctx.beginPath();
    const sag = cs.slack * 26;
    ctx.moveTo(hk.x, hk.y); ctx.quadraticCurveTo((hk.x + A.x) / 2, (hk.y + A.y) / 2 + sag, A.x, A.y);
    ctx.moveTo(hk.x, hk.y); ctx.quadraticCurveTo((hk.x + B.x) / 2, (hk.y + B.y) / 2 + sag, B.x, B.y);
    ctx.stroke();
    ctx.fillStyle = '#FFD400'; ctx.fillRect(A.x - 3, A.y - 3, 6, 6); ctx.fillRect(B.x - 3, B.y - 3, 6, 6);
  }
  ctx.restore();
}

function frameFor(s, t, w) {
  const ph = t + w.phase, alt = r => (Math.floor(ph * r) % 2) ? 'A' : 'B';
  switch (s.pose) {
    case 'run': return s.moving ? 'walk' + alt(11) : 'idle';
    case 'march': return s.moving ? 'walk' + alt(8) : 'idle';
    case 'carry': return s.moving ? 'carry' + alt(7) : 'cheer';
    case 'paint': return s.moving ? 'paint' + alt(6) : 'armFwd';
    case 'weld': return s.moving ? 'weld' + alt(4) : 'weld';
    case 'hammer': return (Math.floor(ph * 5) % 2) ? 'armUp' : 'armFwd';
    case 'salute': return 'salute';
    case 'cheer': return 'cheer';
    default: return 'idle';
  }
}

function drawWorker(s, t, pdt) {
  const w = s.w, f = frameFor(s, t, w), p = P, face = s.face < 0 ? -1 : 1;
  let y = s.y;
  if (s.pose === 'cheer') y -= Math.abs(Math.sin((t + w.phase) * 9)) * p * 2.2;
  if (s.moving && f.endsWith('B')) y -= 1;
  const ox = Math.round(s.x - 4 * p), oy = Math.round(y - 12 * p);
  const px = (cx, cy, col) => { ctx.fillStyle = col; ctx.fillRect(ox + (face > 0 ? cx : 7 - cx) * p, oy + cy * p, p, p); };

  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(Math.round(s.x - 3 * p), Math.round(s.y), 6 * p, Math.max(2, Math.round(p * .7)));
  if (s.moving && (s.pose === 'run' || s.pose === 'carry' || s.pose === 'march') && Math.random() < pdt * 2.4 && particles.length < 900)
    particles.push({ x: s.x - face * 2 * p, y: s.y, vx: -face * (20 + Math.random() * 30), vy: -12 - Math.random() * 24, g: 60, life: 0, max: .35 + Math.random() * .25, size: 2 + Math.random() * 2, c: 'd' });

  if (s.pose === 'paint' && s.g.band != null) drawRoller(s, ox, oy, t, pdt);
  ctx.drawImage(sprites[w.v][f][face < 0 ? 1 : 0], ox, oy, 8 * p, 12 * p);

  if (f === 'armUp' && s.pose === 'hammer') { px(7, 2, '#9b6a3c'); px(7, 1, '#9b6a3c'); px(7, 0, '#9b6a3c'); px(6, -1, '#c3ccd6'); px(7, -1, '#c3ccd6'); px(8, -1, '#c3ccd6'); }
  if (f === 'armFwd' && s.pose === 'hammer') { px(8, 6, '#9b6a3c'); px(9, 6, '#9b6a3c'); px(10, 5, '#c3ccd6'); px(10, 6, '#c3ccd6'); px(10, 7, '#c3ccd6'); }
  if (s.pose === 'weld') {
    px(8, 6, '#8d96a0'); px(9, 6, '#8d96a0');
    if (s.moving) {
      const fl = Math.random();
      px(10, 6, fl < .5 ? '#ffffff' : '#a9e6ff');
      const tx = ox + (face > 0 ? 10.5 : -2.5) * p, ty = oy + 6.5 * p;
      const r = L.btns[s.g.btn];
      ctx.fillStyle = '#fff6c0'; ctx.fillRect(tx - 1, r.t + 2, 2, r.h - 4);
      glow(tx, ty, 54 + fl * 12, .55 + fl * .45);
      emitSparks(tx, ty, pdt * 150);
    }
  }
}

function drawRoller(s, ox, oy, t, pdt) {
  const b = L.bands[s.g.band], p = P;
  const rx = s.x + 26, top = Math.max(8, b.t + 10), bot = s.y - 9 * p;
  if (bot - top < 20) return;
  const mid = (top + bot) / 2;
  const hx = ox + 7.5 * p, hy = oy + 6.5 * p;
  ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(rx - 3 * p, mid + (bot - mid) * .4); ctx.lineTo(rx - 3 * p, mid - (mid - top) * .6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(rx - 3 * p, top + 6); ctx.lineTo(rx - 1.5 * p, top + 6); ctx.moveTo(rx - 3 * p, bot - 6); ctx.lineTo(rx - 1.5 * p, bot - 6); ctx.stroke();
  ctx.fillStyle = '#FFD400'; ctx.fillRect(rx - 1.5 * p, top, 3 * p, bot - top);
  ctx.fillStyle = '#fff3a0'; ctx.fillRect(rx - .5 * p, top + 2, Math.max(1, p * .6), bot - top - 4);
  ctx.fillStyle = '#d3a900'; ctx.fillRect(rx + 1.5 * p - 2, top, 2, bot - top);
  if (Math.random() < pdt * 12) particles.push({ x: rx - p, y: top + Math.random() * (bot - top), vx: -20, vy: 10, g: 900, life: 0, max: 1.1, size: p, c: 'p' });
  let n = pdt * 38;
  while (n > 0) { if (Math.random() < n) particles.push({ x: rx, y: top + Math.random() * (bot - top), vx: -40 - Math.random() * 180, vy: -60 - Math.random() * 180, g: 900, life: 0, max: .6, size: 2 + Math.round(Math.random() * 2), c: Math.random() < .7 ? 'p' : 'w' }); n -= 1; }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const wg = ctx.createLinearGradient(rx - 70, 0, rx + 10, 0);
  wg.addColorStop(0, 'rgba(255,230,120,0)'); wg.addColorStop(.85, 'rgba(255,236,150,.32)'); wg.addColorStop(1, 'rgba(255,255,230,0)');
  ctx.fillStyle = wg; ctx.fillRect(rx - 70, top, 80, bot - top); ctx.restore();
}

function drawDemoFX(t, pdt) {
  btnEls.forEach((el, b) => {
    const us = D + .8 + b * .08; if (t < us || t > us + .5) return;
    const r = L.btns[b], x = r.r - (t - us) / .5 * r.w;
    glow(x, r.cy, 46, .8); emitSparks(x, r.cy, pdt * 120);
  });
  L.bands.forEach((b, k) => {
    const st = D + 1.0 + k * .12; if (t < st || t > st + .7) return;
    const x = W * (1 - E.inOut((t - st) / .7));
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - 2, b.t, 4, Math.min(b.b, H) - b.t);
  });
}

function glowC(x, y, r, a, rgb) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function glow(x, y, r, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(220,245,255,${a})`); g.addColorStop(.22, `rgba(255,220,90,${a * .45})`); g.addColorStop(1, 'rgba(255,150,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}

/* ============================ PARTICLES ============================= */
let sparkAcc = 0;
function emitSparks(x, y, n) {
  sparkAcc += n;
  while (sparkAcc >= 1) {
    sparkAcc--;
    particles.push({ x, y, vx: (Math.random() - .35) * 420, vy: -40 - Math.random() * 340, g: 1100, life: 0, max: .25 + Math.random() * .45, size: Math.random() < .3 ? 3 : 2, c: 's' });
  }
}
function dust(x, y, w, n) {
  for (let i = 0; i < n; i++) particles.push({ x: x + Math.random() * w, y: y + Math.random() * 6, vx: (Math.random() - .5) * 150, vy: -20 - Math.random() * 90, g: 140, life: 0, max: .5 + Math.random() * .6, size: 3 + Math.random() * 4, c: 'd' });
}
function stampBurst() {
  const cx = W / 2, cy = H / 2, hw = L.stampW / 2, hh = L.stampH / 2;
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.05;
    particles.push({ x: cx + Math.cos(a) * hw * r, y: cy + Math.sin(a) * hh * r, vx: Math.cos(a) * (120 + Math.random() * 260), vy: Math.sin(a) * (80 + Math.random() * 200), g: 200, life: 0, max: .5 + Math.random() * .6, size: 4 + Math.random() * 5, c: 'd' });
  }
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * Math.PI * 2;
    particles.push({ x: cx, y: cy, vx: Math.cos(a) * (300 + Math.random() * 500), vy: Math.sin(a) * (200 + Math.random() * 400) - 200, g: 1300, life: 0, max: .9 + Math.random() * .6, size: 4 + Math.round(Math.random() * 3), c: 'y' });
  }
}
function drawParticles(dt) {
  const out = [];
  for (const q of particles) {
    q.life += dt; if (q.life > q.max) continue;
    q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.y > H + 20) continue;
    out.push(q);
    const u = q.life / q.max;
    if (q.c === 's') ctx.fillStyle = u < .3 ? '#ffffff' : u < .65 ? '#ffe14a' : '#ff8a1f';
    else if (q.c === 'd') ctx.fillStyle = `rgba(185,185,195,${.4 * (1 - u)})`;
    else if (q.c === 'y') ctx.fillStyle = Math.floor(q.life * 20) % 2 ? '#FFD400' : '#fff3a0';
    else if (q.c === 'w') ctx.fillStyle = '#fff8d6';
    else ctx.fillStyle = '#FFD400';
    const sz = q.c === 'd' ? q.size + u * 10 : q.size;
    ctx.fillRect(Math.round(q.x - sz / 2), Math.round(q.y - sz / 2), Math.round(sz), Math.round(sz));
  }
  particles = out;
}

/* ============================ AUDIO ================================= */
const SFX = {
  ctx: null, out: null, muted: false, voices: {}, last: {}, nb: null,
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C();
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .2;
    this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : .9;
    this.out.connect(comp); comp.connect(c.destination);
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.nb = buf;
  },
  get on() { return !!this.ctx && this.ctx.state === 'running'; },
  setMuted(m) { this.muted = m; if (this.out) this.out.gain.setTargetAtTime(m ? 0 : .9, this.ctx.currentTime, .02); },
  limit(name, ms) { const n = performance.now(); if (this.last[name] && n - this.last[name] < ms) return false; this.last[name] = n; return true; },
  env(g, t0, a, peak, d) { g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + d); },
  noise({ dur = .1, type = 'bandpass', freq = 1000, to, q = 1, gain = .2, a = .002, when = 0 } = {}) {
    if (!this.on) return; const c = this.ctx, t0 = c.currentTime + when;
    const s = c.createBufferSource(); s.buffer = this.nb;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t0);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t0 + a + dur);
    f.Q.value = q;
    const g = c.createGain(); this.env(g, t0, a, gain, dur);
    s.connect(f); f.connect(g); g.connect(this.out);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + a + dur + .05);
  },
  tone({ freq = 440, to, dur = .2, type = 'sine', gain = .2, a = .003, when = 0 } = {}) {
    if (!this.on) return; const c = this.ctx, t0 = c.currentTime + when;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + a + dur);
    const g = c.createGain(); this.env(g, t0, a, gain, dur);
    o.connect(g); g.connect(this.out); o.start(t0); o.stop(t0 + a + dur + .05);
  },
  step() { this.noise({ dur: .03, freq: 1200 + Math.random() * 1800, q: 1.4, gain: .05 + Math.random() * .05 }); this.tone({ freq: 150 + Math.random() * 60, to: 70, dur: .035, type: 'triangle', gain: .035 }); },
  tap() { if (!this.limit('tap', 45)) return; const f = 1700 + Math.random() * 700; this.tone({ freq: f, dur: .06, type: 'square', gain: .025 }); this.tone({ freq: f * 1.48, dur: .05, gain: .03 }); this.noise({ dur: .02, type: 'highpass', freq: 3500, gain: .05 }); },
  ratchet() { this.noise({ dur: .012, freq: 2600, q: 5, gain: .07 }); this.tone({ freq: 900, dur: .015, type: 'square', gain: .012 }); },
  thud() { this.tone({ freq: 120, to: 36, dur: .5, gain: .85 }); this.noise({ dur: .35, type: 'lowpass', freq: 600, to: 120, gain: .6 }); this.noise({ dur: .06, freq: 1400, gain: .25 }); },
  clunk() { this.tone({ freq: 190, to: 70, dur: .16, type: 'triangle', gain: .32 }); this.noise({ dur: .09, freq: 900, q: .8, gain: .22 }); this.tap(); },
  squeaks(n) { for (let i = 0; i < n; i++) { const f = 800 + Math.random() * 700; this.tone({ freq: f, to: f * (1.3 + Math.random() * .5), dur: .07 + Math.random() * .07, type: 'square', gain: .012, when: Math.random() * .5 }); } },
  whistle(n = 1) {
    if (!this.on) return; const c = this.ctx;
    for (let k = 0; k < n; k++) {
      const t0 = c.currentTime + k * .28;
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 2250;
      const l = c.createOscillator(); l.frequency.value = 32; const lg = c.createGain(); lg.gain.value = 90; l.connect(lg); lg.connect(o.frequency);
      const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.09, t0 + .02); g.gain.setValueAtTime(.09, t0 + .18); g.gain.exponentialRampToValueAtTime(.0001, t0 + .24);
      o.connect(g); g.connect(this.out); o.start(t0); l.start(t0); o.stop(t0 + .3); l.stop(t0 + .3);
    }
  },
  ding() { if (!this.limit('ding', 70)) return; this.tone({ freq: 1568, dur: .45, gain: .05 }); this.tone({ freq: 3136, dur: .25, gain: .02 }); },
  whoosh() { this.noise({ dur: .35, freq: 300, to: 2600, q: .9, gain: .22, a: .12 }); },
  stamp() { this.tone({ freq: 100, to: 30, dur: .7, gain: 1 }); this.noise({ dur: .3, type: 'lowpass', freq: 1800, to: 200, gain: .9 }); this.noise({ dur: .04, type: 'highpass', freq: 2500, gain: .45 }); this.tone({ freq: 240, to: 120, dur: .12, type: 'square', gain: .07 }); },
  crash() { this.noise({ dur: .4, type: 'lowpass', freq: 2500, to: 250, gain: .35 }); this.tone({ freq: 150, to: 45, dur: .3, gain: .35 }); this.tap(); },
  click() { this.noise({ dur: .02, type: 'highpass', freq: 2500, gain: .25 }); this.tone({ freq: 140, to: 60, dur: .05, type: 'square', gain: .08 }); },
  lightsOn() {
    this.tone({ freq: 90, to: 40, dur: .35, gain: .55 }); this.noise({ dur: .12, type: 'lowpass', freq: 1500, gain: .4 });
    this.tone({ freq: 100, dur: .5, type: 'sawtooth', gain: .03, a: .02 }); this.tone({ freq: 200, dur: .45, type: 'sawtooth', gain: .015, a: .02 });
  },
  ting() { this.tone({ freq: 2400, dur: .25, gain: .05 }); this.tone({ freq: 3600, dur: .18, gain: .025 }); },
  splat() { this.noise({ dur: .18, freq: 500, to: 1500, q: .7, gain: .18 }); },
  powerDown() { this.tone({ freq: 700, to: 55, dur: 1, type: 'sawtooth', gain: .05 }); },
  crackle() { this.noise({ dur: .012 + Math.random() * .02, type: 'highpass', freq: 3000 + Math.random() * 3000, gain: .04 + Math.random() * .05 }); },

  voice(name, on) {
    if (!this.on) return;
    const v = this.voices[name];
    if (on && !v) this.voices[name] = this.make[name].call(this);
    else if (!on && v) { v.stop(); delete this.voices[name]; }
  },
  stopAll() { for (const k in this.voices) this.voices[k].stop(); this.voices = {}; },
  sus(nodes, g, level) {
    const c = this.ctx, t0 = c.currentTime;
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(level, t0 + .08);
    return { stop: () => { const t1 = c.currentTime; g.gain.cancelScheduledValues(t1); g.gain.setValueAtTime(g.gain.value, t1); g.gain.setTargetAtTime(.0001, t1, .05); nodes.forEach(n => { try { n.stop(t1 + .35); } catch (e) { /* already stopped */ } }); } };
  },
  make: {
    crane() {
      const c = this.ctx, o1 = c.createOscillator(), o2 = c.createOscillator();
      o1.type = o2.type = 'sawtooth'; o1.frequency.value = 48; o2.frequency.value = 48.7;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280;
      const g = c.createGain(); o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.out);
      o1.start(); o2.start(); return this.sus([o1, o2], g, .16);
    },
    drill() {
      const c = this.ctx, o = c.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(130, c.currentTime); o.frequency.linearRampToValueAtTime(210, c.currentTime + .6);
      const sq = c.createOscillator(); sq.type = 'square'; sq.frequency.value = 65;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1600;
      const amp = c.createGain(); amp.gain.value = .5;
      const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 28;
      const lg = c.createGain(); lg.gain.value = .5; lfo.connect(lg); lg.connect(amp.gain);
      o.connect(f); sq.connect(f); f.connect(amp);
      const g = c.createGain(); amp.connect(g); g.connect(this.out);
      [o, sq, lfo].forEach(n => n.start()); return this.sus([o, sq, lfo], g, .06);
    },
    roller() {
      const c = this.ctx, s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = .7;
      const lfo = c.createOscillator(); lfo.frequency.value = 3.2; const lg = c.createGain(); lg.gain.value = 250; lfo.connect(lg); lg.connect(f.frequency);
      const g = c.createGain(); s.connect(f); f.connect(g); g.connect(this.out);
      s.start(); lfo.start(); return this.sus([s, lfo], g, .14);
    },
    sizzle() {
      const c = this.ctx, s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3200;
      const g = c.createGain(); s.connect(f); f.connect(g); g.connect(this.out);
      s.start(); return this.sus([s], g, .07);
    },
  },
};

function sounds(t, sdt, c, cs) {
  if (!SFX.on) return;
  const active = playing && !paused && !preStart && sdt > 0;
  const inR = (a, b) => t >= a && t < b, demo = D != null && t >= D;
  SFX.voice('crane', active && cs.moving);
  SFX.voice('drill', active && inR(T.words - .05, lastWordT + .15));
  SFX.voice('roller', active && T.paint.some(([a, b]) => inR(a, b)));
  SFX.voice('sizzle', active && (c.welding || (demo && inR(D + .8, D + 1.55))));
  if (!active) return;
  stepAcc += Math.min(16, c.nWalk * .8) * sdt; while (stepAcc >= 1) { SFX.step(); stepAcc -= 1 + Math.random() * .4; }
  tapAcc += Math.min(6, c.nHam * .22) * sdt; while (tapAcc >= 1) { SFX.tap(); tapAcc -= 1 + Math.random() * .5; }
  if (cs.moving) { ratchetAcc += 13 * sdt; while (ratchetAcc >= 1) { SFX.ratchet(); ratchetAcc -= 1; } }
  if (c.welding) { crackAcc += 26 * sdt; while (crackAcc >= 1) { SFX.crackle(); crackAcc -= 1 + Math.random(); } }
}

/* ============================ MAIN LOOP ============================= */
let last = performance.now();
function frame(now) {
  const rdt = Math.min(.05, (now - last) / 1000); last = now;
  const running = playing && !paused;
  const pdt = running ? rdt * (slow ? .3 : 1) : 0;
  let sdt = 0;
  if (running && !preStart) {
    const frozen = D == null && t >= TDONE;
    if (!frozen) { t += pdt; sdt = pdt; if (D == null && t > TDONE) t = TDONE; }
    if (D != null && t >= D + DEMO) { restart(false); requestAnimationFrame(frame); return; }
  }

  updateBuildingClass();
  const changed = t !== prevT || particles.length || dirty || preStart;
  if (changed) {
    for (const e of events) if (e.t > prevT && e.t <= t) e.fn(e.t);
    const cs = craneState(t);
    applyDOM(t, cs);
    const c = draw(t, pdt, cs);
    setText(hudCount, String(c.onSite).padStart(3, '0'));
    sounds(t, sdt, c, cs);
    dirty = false;
  } else SFX.stopAll();
  prevT = t;
  requestAnimationFrame(frame);
}

function updateBuildingClass() {
  const b = preStart || t < TDONE || (D != null && t >= D);
  if (b !== html.classList.contains('building')) {
    html.classList.toggle('building', b);
    if (b) {
      window.scrollTo(0, 0);
      if (needsMeasure) { measure(); buildPlans(); }
    }
    dirty = true;
  }
}

function restart(isCold) {
  preStart = false; cold = isCold; keepD = false; Dmin = 0;
  html.classList.add('building'); window.scrollTo(0, 0);
  measure(); buildPlans();
  t = 0; prevT = -1e-6; particles = []; SFX.stopAll();
  html.classList.remove('lit');
  stepAcc = tapAcc = ratchetAcc = crackAcc = 0;
  playing = true; paused = false; dirty = true;
  startEl.classList.add('gone');
}
function start() { SFX.init(); restart(true); }
function skipToEnd() {
  preStart = false; playing = true; paused = false; cold = false;
  t = TDONE; prevT = TDONE - .001; dirty = true;
  startEl.classList.add('gone');
}
function setLoop(on) {
  loopOn = on;
  if (on) {
    keepD = false;
    if (D == null) { Dmin = t >= TDONE ? t + 2 : 0; buildPlans(); }
  } else if (D != null) {
    if (t < D) { keepD = false; Dmin = 0; buildPlans(); }
    else keepD = true; // finish this demolition, then stop looping
  }
  dirty = true;
  toast(on ? 'LOOP ON · DEMOLISH + REBUILD' : 'LOOP OFF');
}

/* ============================ CONTROLS ============================== */
let toastTimer;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1200); }
function setMute(m) { SFX.setMuted(m); muteBtn.classList.toggle('off', m); toast(m ? 'SOUND OFF' : 'SOUND ON'); }
function toggleFS() {
  const d = document, el = d.documentElement;
  if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
}

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (preStart && (k === 'r' || k === 'enter' || k === ' ')) { e.preventDefault(); start(); return; }
  switch (k) {
    case 'r': SFX.init(); restart(true); break;
    case 's': slow = !slow; toast(slow ? 'SLOW-MO ON' : 'SLOW-MO OFF'); break;
    case 'h': clean = !clean; html.classList.toggle('clean', clean); toast(clean ? 'CURSOR HIDDEN' : 'CURSOR VISIBLE'); break;
    case 'f': toggleFS(); break;
    case 'm': SFX.init(); setMute(!SFX.muted); break;
    case 'l': setLoop(!loopOn); break;
    case 'p': paused = !paused; toast(paused ? 'PAUSED' : 'PLAYING'); break;
    case '?': case '/': helpEl.hidden = !helpEl.hidden; break;
    case 'escape': helpEl.hidden = true; break;
    default: return;
  }
});
startEl.addEventListener('click', e => { e.preventDefault(); if (e.target.id === 'skip') { SFX.init(); skipToEnd(); } else start(); });
muteBtn.addEventListener('click', () => { SFX.init(); setMute(!SFX.muted); });
addEventListener('pointerdown', () => SFX.init(), { passive: true });

cardEls.forEach(el => {
  el.addEventListener('pointermove', e => {
    if (html.classList.contains('building')) return;
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
  });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
});
page.addEventListener('pointermove', e => { page.style.setProperty('--px', e.pageX + 'px'); page.style.setProperty('--py', e.pageY + 'px'); });

let rz;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    if (html.classList.contains('building')) { const keep = t; measure(); buildPlans(); t = keep; prevT = keep - 1e-6; particles = []; }
    else { sizeCanvas(); needsMeasure = true; }
    dirty = true;
  }, 120);
});

/* ============================ BOOT ================================== */
function boot() {
  measure(); buildPlans();
  t = 0; prevT = 0; preStart = true; dirty = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (innerWidth < 760 || reduce || /^#work\//.test(location.hash)) skipToEnd();
  if (/^#work\//.test(location.hash) && window.__site) setTimeout(() => window.__site.deepLink(), 60);
  requestAnimationFrame(frame);
  // debugging / recording hook: window.__tiny.seek(12.5)
  window.__tiny = { seek: s => { preStart = false; playing = true; startEl.classList.add('gone'); t = s; prevT = s - 1e-6; dirty = true; }, get t() { return t; }, pause: v => (paused = v), get D() { return D; }, loop: v => setLoop(v) };
}
const fontsReady = document.fonts ? Promise.race([Promise.all([document.fonts.load(PIX), document.fonts.load('700 100px "Space Grotesk"'), document.fonts.ready]), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve();
fontsReady.then(boot, boot);
})();
