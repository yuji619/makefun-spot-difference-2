// Coral Cove Twins — four procedural SVG scenes.
// One draw function renders both twins: draw(false) is the left picture,
// draw(true) applies every difference. d('id') is true only in the right
// picture, so the twins match exactly except where they deliberately don't.

const f = (n) => Math.round(n * 10) / 10;
const c = (x, y, r, fill, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${extra}/>`;
const e = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${extra}/>`;
const rr = (x, y, w, h, r, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" ${extra}/>`;
const ln = (x1, y1, x2, y2, stroke, w, extra = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const path = (dAttr, fill, extra = '') => `<path d="${dAttr}" fill="${fill}" ${extra}/>`;
const grp = (inner, extra = '') => `<g ${extra}>${inner}</g>`;

// Deterministic scatter so both twins get identical decoration.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function scatter(seed, n, fn) {
  const rand = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) out += fn(rand, i);
  return out;
}
const pick = (rand, arr) => arr[Math.floor(rand() * arr.length) % arr.length];

function fish(x, y, s, body, fin, flip = 1) {
  return grp(
    poly(`${-34 * s},0 ${-58 * s},${-20 * s} ${-58 * s},${20 * s}`, fin) +
    e(0, 0, 38 * s, 24 * s, body) +
    path(`M ${-6 * s} ${-22 * s} Q ${10 * s} ${-38 * s} ${24 * s} ${-20 * s} Q ${8 * s} ${-14 * s} ${-6 * s} ${-22 * s} Z`, fin) +
    path(`M ${-18 * s} ${-20 * s} Q ${-10 * s} 0 ${-18 * s} ${20 * s} Q ${-26 * s} 0 ${-18 * s} ${-20 * s} Z`, fin, 'opacity="0.65"') +
    c(20 * s, -6 * s, 5.5 * s, '#ffffff') + c(21 * s, -6 * s, 3 * s, '#17323f') +
    path(`M ${30 * s} ${6 * s} Q ${24 * s} ${11 * s} ${17 * s} ${7 * s}`, 'none', `stroke="#17323f" stroke-width="${2.4 * s}" fill="none" stroke-linecap="round"`),
    `transform="translate(${x} ${y}) scale(${flip} 1)"`);
}
function balloon(x, y, s, main, alt, pattern = 'stripes') {
  let inner = e(0, 0, 46 * s, 56 * s, main);
  if (pattern === 'stripes') {
    inner += path(`M ${-20 * s} ${-50 * s} Q ${-34 * s} 0 ${-16 * s} ${52 * s} L ${-2 * s} ${55 * s} Q ${-14 * s} 0 ${-4 * s} ${-55 * s} Z`, alt, 'opacity="0.9"');
    inner += path(`M ${18 * s} ${-52 * s} Q ${32 * s} 0 ${16 * s} ${53 * s} L ${4 * s} ${55 * s} Q ${14 * s} 0 ${6 * s} ${-55 * s} Z`, alt, 'opacity="0.9"');
  } else {
    inner += scatter(99, 9, (r) => c((r() - 0.5) * 64 * s, (r() - 0.5) * 84 * s, (5 + r() * 5) * s, alt, 'opacity="0.85"'));
  }
  inner += e(-16 * s, -24 * s, 12 * s, 20 * s, '#ffffff', 'opacity="0.35"');
  inner += poly(`${-10 * s},${54 * s} ${10 * s},${54 * s} ${6 * s},${66 * s} ${-6 * s},${66 * s}`, '#8a5a33');
  inner += ln(-16 * s, 44 * s, -8 * s, 66 * s, '#6b4423', 2 * s) + ln(16 * s, 44 * s, 8 * s, 66 * s, '#6b4423', 2 * s);
  inner += rr(-11 * s, 66 * s, 22 * s, 16 * s, 3 * s, '#b07a45') + ln(-11 * s, 74 * s, 11 * s, 74 * s, '#8a5a33', 2.4 * s);
  return grp(inner, `transform="translate(${x} ${y})"`);
}
function cloud(x, y, s, fill = '#ffffff', op = 0.95) {
  return grp(e(0, 0, 42 * s, 20 * s, fill) + e(-30 * s, 6 * s, 28 * s, 15 * s, fill) +
    e(30 * s, 6 * s, 30 * s, 16 * s, fill) + e(2 * s, -13 * s, 28 * s, 18 * s, fill),
    `transform="translate(${x} ${y})" opacity="${op}"`);
}
function flower(x, y, s, petal, center = '#ffd93d') {
  let petals = '';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    petals += c(Math.cos(a) * 9 * s, Math.sin(a) * 9 * s, 7.5 * s, petal);
  }
  return grp(petals + c(0, 0, 6 * s, center), `transform="translate(${x} ${y})"`);
}
function tree(x, y, s, leaf, trunk = '#7a4a2b') {
  return grp(rr(-7 * s, 0, 14 * s, 62 * s, 6 * s, trunk) +
    c(0, -34 * s, 44 * s, leaf) + c(-36 * s, -10 * s, 32 * s, leaf) + c(36 * s, -10 * s, 32 * s, leaf) +
    c(-14 * s, -52 * s, 26 * s, leaf, 'opacity="0.85"'),
    `transform="translate(${x} ${y})"`);
}
function star(x, y, s, fill, rot = 0) {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 16 * s : 7 * s;
    pts += `${f(Math.cos(a) * r)},${f(Math.sin(a) * r)} `;
  }
  return poly(pts.trim(), fill, `transform="translate(${x} ${y}) rotate(${rot})"`);
}
function heart(x, y, s, fill) {
  return path(`M 0 ${10 * s} C ${-22 * s} ${-6 * s} ${-12 * s} ${-22 * s} 0 ${-10 * s} C ${12 * s} ${-22 * s} ${22 * s} ${-6 * s} 0 ${10 * s} Z`,
    fill, `transform="translate(${x} ${y})"`);
}
function bunting(x1, y1, x2, y2, sag, colors, n = 9) {
  let out = path(`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}`, 'none',
    'stroke="#5b4636" stroke-width="2.5" fill="none"');
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    out += poly(`${f(bx - 13)},${f(by)} ${f(bx + 13)},${f(by)} ${f(bx)},${f(by + 30)}`, colors[i % colors.length]);
  }
  return out;
}

/* ---------------- Level 1 · Coral Reef ---------------- */
function drawReef(d) {
  let s = '';
  s += `<defs><linearGradient id="reef-bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2ec5d8"/><stop offset="0.55" stop-color="#1288b8"/>
    <stop offset="1" stop-color="#0b5e8f"/></linearGradient></defs>`;
  s += rr(0, 0, 640, 480, 0, 'url(#reef-bg)');
  // light rays + surface sparkle
  for (let i = 0; i < 5; i++) {
    s += poly(`${40 + i * 130},0 ${110 + i * 130},0 ${30 + i * 130},330 ${-30 + i * 130},330`, '#ffffff', 'opacity="0.10"');
  }
  s += scatter(11, 26, (r) => e(r() * 640, 8 + r() * 26, 14 + r() * 26, 3.5, '#ffffff', 'opacity="0.5"'));
  // distant reef silhouettes
  s += path('M0 480 L0 360 Q90 300 170 356 Q260 300 340 360 Q450 296 540 356 Q600 322 640 352 L640 480 Z', '#0a4d75', 'opacity="0.55"');
  // sand
  s += path('M0 480 L0 428 Q160 398 330 424 Q500 448 640 420 L640 480 Z', '#f6dd9a');
  s += scatter(23, 40, (r) => c(r() * 640, 432 + r() * 42, 2 + r() * 3.4, '#e3c478'));
  // seaweed
  const weed = (x, h, col) => path(`M ${x} 440 Q ${x - 16} ${440 - h * 0.4} ${x + 4} ${440 - h * 0.7} Q ${x + 20} ${440 - h * 0.9} ${x + 6} ${440 - h} Q ${x - 8} ${440 - h * 0.75} ${x - 2} ${440 - h * 0.45} Q ${x - 12} ${440 - h * 0.2} ${x + 10} 440 Z`, col);
  s += weed(28, 150, '#1d9e75') + weed(52, 108, '#27b98a') + weed(596, 164, '#1d9e75') + weed(620, 116, '#27b98a') + weed(196, 84, '#27b98a');
  // coral fans + branches
  const coral = (x, y, col, sc = 1) => grp(
    ln(0, 0, 0, -44, col, 11) + ln(0, -26, -26, -56, col, 9) + ln(0, -32, 26, -64, col, 9) +
    ln(-26, -56, -38, -80, col, 7) + ln(26, -64, 40, -88, col, 7) + ln(0, -44, -4, -78, col, 7) +
    c(-38, -82, 7, col) + c(40, -90, 7, col) + c(-4, -80, 7, col),
    `transform="translate(${x} ${y}) scale(${sc})"`);
  s += coral(96, 446, d('coral') ? '#ffd93d' : '#ff6b9d', 1.05);            // DIFF coral colour
  s += coral(560, 452, '#ff8c42', 0.85);
  s += coral(300, 458, '#c77dff', 0.62);
  // anemone puffs
  s += scatter(31, 7, (r, i) => flower(150 + i * 62 + r() * 18, 442 + r() * 14, 0.85,
    pick(r, ['#ff8fab', '#ffa8c5', '#c77dff', '#ff9770']), '#fff3b0'));
  // small fish school
  s += scatter(41, 12, (r, i) => fish(60 + (i % 6) * 46 + r() * 16, 66 + Math.floor(i / 6) * 40 + r() * 18,
    0.34 + r() * 0.12, pick(r, ['#ffd93d', '#ff9770', '#7bf1a8', '#90e0ef']), '#ffffff', 1));
  s += fish(500, 250, 0.55, '#7bf1a8', '#2ec4b6', -1) + fish(96, 262, 0.5, '#90e0ef', '#4361ee', 1);
  s += fish(300, 210, 0.42, '#ffb703', '#fb8500', -1);
  // big hero fish — colour diff
  s += fish(150, 158, 1.25, d('bigfish') ? '#9d4edd' : '#ff7b33', d('bigfish') ? '#ff70a6' : '#ffd93d', 1);
  // jellyfish — vanishes in the twin
  if (!d('jelly')) {
    s += grp(path('M -34 0 A 34 30 0 0 1 34 0 Q 22 12 12 2 Q 0 14 -12 2 Q -22 12 -34 0 Z', '#ff8fab', 'opacity="0.92"') +
      c(-13, -16, 6, '#ffc2d4') + c(12, -22, 4.5, '#ffc2d4') +
      path('M -24 8 Q -32 34 -22 58', 'none', 'stroke="#ff8fab" stroke-width="5" fill="none" stroke-linecap="round"') +
      path('M -6 10 Q -12 38 -4 64', 'none', 'stroke="#ffb3c9" stroke-width="5" fill="none" stroke-linecap="round"') +
      path('M 12 10 Q 6 38 14 62', 'none', 'stroke="#ff8fab" stroke-width="5" fill="none" stroke-linecap="round"') +
      path('M 26 6 Q 32 30 24 52', 'none', 'stroke="#ffb3c9" stroke-width="5" fill="none" stroke-linecap="round"') +
      c(-9, -6, 3.4, '#5c2e4a') + c(9, -6, 3.4, '#5c2e4a'),
      'transform="translate(322 96)"');
  }
  // turtle — shell pattern diff
  const shell = d('turtle')
    ? path('M -52 6 A 54 40 0 0 1 52 6 Z', '#2a9d8f') +
      path('M -38 -22 Q 0 -34 38 -22', 'none', 'stroke="#ffd93d" stroke-width="7" fill="none"') +
      path('M -48 -4 Q 0 -16 48 -4', 'none', 'stroke="#ffd93d" stroke-width="7" fill="none"')
    : path('M -52 6 A 54 40 0 0 1 52 6 Z', '#40916c') +
      c(-26, -16, 11, '#95d5b2') + c(4, -26, 13, '#95d5b2') + c(30, -12, 10, '#95d5b2') + c(-2, -4, 9, '#95d5b2');
  s += grp(
    e(-46, 16, 20, 10, '#74c69d', 'transform="rotate(28 -46 16)"') +
    e(44, 18, 20, 10, '#74c69d', 'transform="rotate(-24 44 18)"') +
    shell + e(0, 8, 54, 12, '#d8f3dc') +
    c(66, -4, 17, '#74c69d') + c(72, -9, 3.6, '#17323f') +
    path('M 76 3 Q 70 8 63 5', 'none', 'stroke="#17323f" stroke-width="2.4" fill="none" stroke-linecap="round"') +
    c(58, 2, 5, '#ffb3c9', 'opacity="0.8"'),
    'transform="translate(452 146)"');
  // octopus — party hat appears
  s += grp(
    path('M -30 26 Q -44 44 -30 50 M -12 30 Q -16 50 -4 52 M 10 30 Q 12 50 24 50 M 28 24 Q 42 40 32 50', 'none',
      'stroke="#c77dff" stroke-width="11" fill="none" stroke-linecap="round"') +
    path('M -36 28 A 36 40 0 0 1 36 28 Q 18 38 0 30 Q -18 38 -36 28 Z', '#c77dff') +
    c(-14, -14, 7, '#e0aaff') + c(14, -22, 5.5, '#e0aaff') +
    c(-13, 6, 4.4, '#2b1035') + c(13, 6, 4.4, '#2b1035') +
    path('M -8 16 Q 0 22 8 16', 'none', 'stroke="#2b1035" stroke-width="3" fill="none" stroke-linecap="round"') +
    c(-24, 14, 6, '#ff8fab', 'opacity="0.85"') + c(24, 14, 6, '#ff8fab', 'opacity="0.85"') +
    (d('octohat')
      ? poly('-16,-30 16,-30 2,-66', '#ffd93d') + c(2, -68, 8, '#ff477e') +
        ln(-9, -44, 10, -44, '#ff477e', 5)
      : ''),
    'transform="translate(382 336)"');
  // treasure chest — gems vanish
  s += grp(
    rr(-46, -6, 92, 48, 8, '#8a5a33') + rr(-46, -6, 92, 12, 6, '#a9713f') +
    path('M -46 -6 A 46 30 0 0 1 46 -6 Z', '#a9713f') +
    rr(-8, -34, 16, 76, 4, '#ffd93d') + c(0, 2, 9, '#e8b93c') + c(0, 2, 4, '#8a5a33') +
    ln(-46, 18, 46, 18, '#6b4423', 4) +
    (d('gems') ? '' :
      c(-30, -34, 9, '#ff477e') + c(-8, -44, 10, '#4cc9f0') + c(16, -42, 9, '#7bf1a8') +
      c(34, -30, 8, '#ffd93d') + star(-20, -56, 0.8, '#fff3b0') + star(26, -58, 0.65, '#fff3b0')),
    'transform="translate(528 398)"');
  // starfish — grows
  const starScale = d('starfish') ? 2.1 : 1.25;
  s += grp(star(0, 0, starScale, '#ff9770', 18) + c(0, 0, 4.5 * starScale, '#ffb703') +
    c(-9 * starScale, -4 * starScale, 2.2 * starScale, '#fff3b0') + c(9 * starScale, 3 * starScale, 2.2 * starScale, '#fff3b0'),
    'transform="translate(150 412)"');
  // crab — sidesteps
  const crabX = d('crab') ? 308 : 252;
  s += grp(
    ln(-18, 8, -34, 20, '#e63946', 6) + ln(18, 8, 34, 20, '#e63946', 6) +
    ln(-20, 0, -38, 6, '#e63946', 6) + ln(20, 0, 38, 6, '#e63946', 6) +
    c(-34, -14, 14, '#ff5964') + c(34, -14, 14, '#ff5964') +
    poly('-44,-24 -26,-16 -42,-6', '#ffd6da') + poly('44,-24 26,-16 42,-6', '#ffd6da') +
    e(0, 0, 30, 21, '#ff5964') + e(0, 6, 20, 12, '#ff8fa3') +
    ln(-9, -16, -11, -30, '#e63946', 4) + ln(9, -16, 11, -30, '#e63946', 4) +
    c(-11, -33, 6.5, '#ffffff') + c(11, -33, 6.5, '#ffffff') +
    c(-11, -33, 3.2, '#17323f') + c(11, -33, 3.2, '#17323f') +
    path('M -7 4 Q 0 10 7 4', 'none', 'stroke="#7f1d2d" stroke-width="3" fill="none" stroke-linecap="round"'),
    `transform="translate(${crabX} 424)"`);
  // bubbles everywhere + one giant bubble appears
  s += scatter(53, 30, (r) => c(r() * 640, 40 + r() * 360, 3 + r() * 8, '#ffffff', 'opacity="0.28"'));
  // shells
  s += scatter(61, 6, (r, i) => grp(path('M -14 8 A 15 13 0 0 1 14 8 Z', pick(r, ['#ffc8dd', '#ffafcc', '#bde0fe'])) +
    ln(0, -6, 0, 8, '#ffffff', 2.4, 'opacity="0.7"'), `transform="translate(${70 + i * 96 + r() * 30} ${452 + r() * 12})"`));
  return s;
}

/* ---------------- Level 2 · Balloon Festival ---------------- */
function drawFestival(d) {
  let s = '';
  s += `<defs><linearGradient id="fest-bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6fd3ff"/><stop offset="0.6" stop-color="#bdeaff"/>
    <stop offset="1" stop-color="#e8fbff"/></linearGradient></defs>`;
  s += rr(0, 0, 640, 480, 0, 'url(#fest-bg)');
  // sun with sunglasses that vanish
  s += grp(scatter(7, 12, (r, i) => {
      const a = (i / 12) * Math.PI * 2;
      return ln(Math.cos(a) * 46, Math.sin(a) * 46, Math.cos(a) * 62, Math.sin(a) * 62, '#ffb703', 7);
    }) + c(0, 0, 42, '#ffd93d') + c(-13, -6, 4.5, '#8a5a00') + c(13, -6, 4.5, '#8a5a00') +
    path('M -14 12 Q 0 24 14 12', 'none', 'stroke="#8a5a00" stroke-width="4" fill="none" stroke-linecap="round"') +
    c(-24, 8, 7, '#ffb703', 'opacity="0.8"') + c(24, 8, 7, '#ffb703', 'opacity="0.8"') +
    (d('sunshades') ? '' :
      rr(-34, -20, 28, 20, 9, '#22223b') + rr(6, -20, 28, 20, 9, '#22223b') +
      ln(-6, -14, 6, -14, '#22223b', 5) + ln(-26, -16, -16, -4, '#ffffff', 4, 'opacity="0.55"') +
      ln(14, -16, 24, -4, '#ffffff', 4, 'opacity="0.55"')),
    'transform="translate(562 84)"');
  s += cloud(96, 62, 0.9) + cloud(330, 48, 0.7, '#ffffff', 0.85) + cloud(470, 120, 0.62, '#ffffff', 0.8);
  // birds
  s += scatter(13, 6, (r, i) => path(`M ${-13} 0 Q ${-5} ${-8} 0 0 Q 5 -8 13 0`, 'none',
    `stroke="#3a506b" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(${120 + i * 72 + r() * 24} ${96 + r() * 46})"`));
  // distant balloons
  s += balloon(84, 196, 0.42, '#ff8fab', '#ffffff') + balloon(596, 226, 0.38, '#7bf1a8', '#ffffff', 'dots') +
    balloon(262, 84, 0.34, '#c77dff', '#ffe5ec');
  // hills + meadow
  s += path('M0 480 L0 336 Q160 282 330 330 Q500 376 640 322 L640 480 Z', '#7ed957');
  s += path('M0 480 L0 398 Q220 356 430 394 Q560 416 640 398 L640 480 Z', '#57cc4f');
  s += scatter(17, 46, (r) => flower(r() * 640, 392 + r() * 78, 0.55 + r() * 0.4,
    pick(r, ['#ff477e', '#ffd93d', '#ffffff', '#c77dff', '#ff9770'])));
  s += scatter(19, 30, (r) => { const x = r() * 640, y = 396 + r() * 72;
    return ln(x, y, x - 4, y - 13, '#2f9e44', 3) + ln(x + 5, y, x + 9, y - 12, '#2f9e44', 3); });
  // hero balloon — stripe colour diff
  s += balloon(168, 150, 1.18, d('hero') ? '#4361ee' : '#ef476f', '#ffffff');
  // wandering small balloon — moves
  const wander = d('wander') ? [372, 138] : [318, 186];
  s += balloon(wander[0], wander[1], 0.62, '#ffb703', '#ff477e', 'dots');
  // kite appears
  if (d('kite')) {
    s += grp(poly('0,-44 32,0 0,52 -32,0', '#ff477e') + poly('0,-44 32,0 0,0', '#ffd93d') +
      poly('0,52 -32,0 0,0', '#4cc9f0') +
      path('M 0 52 Q -18 86 4 112 Q 24 134 8 158', 'none', 'stroke="#5b4636" stroke-width="2.6" fill="none"') +
      poly('-8,78 10,72 0,90', '#7bf1a8') + poly('-4,116 14,110 4,128', '#c77dff'),
      'transform="translate(452 108) rotate(12)"');
  }
  // ferris wheel — one cabin recolours
  const cabins = ['#ff477e', '#ffd93d', '#4cc9f0', '#7bf1a8', '#ff9770', '#c77dff', '#ff8fab', '#90e0ef'];
  let wheel = ln(0, 0, -52, 104, '#5b6b8c', 9) + ln(0, 0, 52, 104, '#5b6b8c', 9);
  wheel += c(0, 0, 84, 'none', 'stroke="#5b6b8c" stroke-width="6" fill="none"');
  wheel += c(0, 0, 58, 'none', 'stroke="#93a5c4" stroke-width="3.5" fill="none"');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const x = Math.cos(a) * 84, y = Math.sin(a) * 84;
    wheel += ln(0, 0, x, y, '#93a5c4', 3.5);
    const col = i === 5 && d('cabin') ? '#22223b' : cabins[i];
    wheel += grp(rr(-15, -4, 30, 24, 7, col) + rr(-10, 1, 20, 10, 4, '#eaf6ff') +
      poly('-17,-4 17,-4 0,-17', '#ffffff'), `transform="translate(${f(x)} ${f(y)})"`);
  }
  wheel += c(0, 0, 13, '#ffd93d') + star(0, 0, 0.55, '#ff9770');
  s += grp(wheel, 'transform="translate(508 322)"');
  // striped tent — flag colour diff
  s += grp(
    poly('-78,64 0,-58 78,64', '#ffffff') +
    poly('-52,64 -18,-24 0,-58 6,64', '#ef476f', 'opacity="0.92"') +
    poly('30,64 52,64 22,-28', '#ef476f', 'opacity="0.92"') +
    poly('-78,64 -58,64 -34,-2', '#ef476f', 'opacity="0.92"') +
    poly('-24,64 0,6 24,64', '#5b2a3a') + poly('-24,64 0,6 -2,64', '#ffd6da') +
    ln(0, -58, 0, -92, '#5b4636', 4) +
    poly(`0,-92 40,-82 0,-70`, d('flag') ? '#06d6a0' : '#ffd93d') +
    scatter(29, 8, (r, i) => c(-70 + i * 20, 66, 5, pick(r, ['#ffd93d', '#ff477e', '#4cc9f0']))),
    'transform="translate(118 376)"');
  // apple tree — fruit recolours
  const fruit = d('apples') ? '#ff9770' : '#e63946';
  s += tree(262, 372, 0.92, '#2f9e44');
  const fruitPos = [[-40,-18],[-16,-38],[14,-34],[38,-14],[-30,8],[2,-12],[30,12],[-8,20],[18,-52],[-48,16],[48,20]];
  for (const [fx, fy] of fruitPos) {
    s += c(262 + fx, 338 + fy, 8, fruit) +
      e(262 + fx + 7, 338 + fy - 8, 6.5, 3.6, '#57cc4f', `transform="rotate(-30 ${269 + fx} ${330 + fy})"`);
  }
  // picnic blanket + cake that vanishes
  s += grp(rr(-72, -16, 144, 44, 8, '#ff8fab') +
    scatter(43, 4, (r, i) => rr(-72 + i * 36, -16, 18, 44, 0, '#ffffff', 'opacity="0.55"')) +
    rr(-58, -34, 34, 22, 5, '#b07a45') + path('M -58 -34 Q -41 -52 -24 -34', 'none',
      'stroke="#8a5a33" stroke-width="5" fill="none"') +
    (d('cake') ? '' :
      e(34, -14, 30, 8, '#ffffff') + rr(12, -40, 44, 26, 6, '#fff0f3') +
      path('M 12 -34 Q 22 -22 30 -34 Q 38 -20 46 -34 Q 52 -24 56 -34 L 56 -40 L 12 -40 Z', '#ff8fab') +
      c(22, -44, 6.5, '#e63946') + c(34, -47, 6.5, '#e63946') + c(46, -44, 6.5, '#e63946') +
      ln(34, -47, 38, -56, '#2f9e44', 3)) +
    c(-2, -6, 9, '#ffd93d') + c(58, 4, 8, '#4cc9f0'),
    'transform="translate(372 438)"');
  // bunting between poles
  s += ln(196, 330, 196, 432, '#7a4a2b', 6) + ln(452, 330, 452, 432, '#7a4a2b', 6);
  s += bunting(196, 334, 452, 334, 44, ['#ff477e', '#ffd93d', '#4cc9f0', '#7bf1a8', '#ff9770'], 11);
  return s;
}

/* ---------------- Level 3 · Garden Tea Party ---------------- */
function drawTea(d) {
  let s = '';
  s += `<defs><linearGradient id="tea-bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#aee7ff"/><stop offset="0.55" stop-color="#d9f7c4"/>
    <stop offset="1" stop-color="#b5e48c"/></linearGradient></defs>`;
  s += rr(0, 0, 640, 480, 0, 'url(#tea-bg)');
  s += cloud(84, 54, 0.75) + cloud(556, 46, 0.66, '#ffffff', 0.9);
  // hedge wall + roses
  s += rr(-10, 150, 660, 150, 40, '#40916c');
  s += scatter(71, 60, (r) => c(r() * 640, 162 + r() * 128, 12 + r() * 18,
    pick(r, ['#2d6a4f', '#40916c', '#52b788']), 'opacity="0.75"'));
  s += scatter(73, 34, (r) => flower(r() * 640, 170 + r() * 116, 0.6 + r() * 0.45,
    pick(r, ['#ff477e', '#ffd93d', '#ff8fab', '#ffffff', '#c77dff'])));
  // lawn
  s += path('M0 480 L0 392 Q320 362 640 392 L640 480 Z', '#76c94e');
  s += scatter(79, 42, (r) => flower(r() * 640, 404 + r() * 66, 0.5 + r() * 0.4,
    pick(r, ['#ffffff', '#ffd93d', '#ff8fab', '#c77dff'])));
  // trees at the edges
  s += tree(44, 330, 1.05, '#2f9e44') + tree(602, 322, 0.95, '#35a852');
  s += scatter(83, 9, (r) => c(44 + (r() - 0.5) * 96, 268 + (r() - 0.5) * 80, 6.5, '#ff477e'));
  s += scatter(89, 9, (r) => c(602 + (r() - 0.5) * 88, 262 + (r() - 0.5) * 74, 6.5, '#ffd93d'));
  // bunting over the hedge
  s += bunting(20, 128, 320, 108, 40, ['#ff477e', '#ffd93d', '#4cc9f0', '#ffffff'], 10);
  s += bunting(320, 108, 622, 128, 40, ['#4cc9f0', '#7bf1a8', '#ff9770', '#ff8fab'], 10);
  // butterfly that vanishes
  if (!d('butterfly')) {
    s += grp(e(-17, -11, 19, 12, '#c77dff', 'transform="rotate(-32 -17 -11)"') +
      e(17, -11, 19, 12, '#c77dff', 'transform="rotate(32 17 -11)"') +
      e(-14, 11, 15, 10, '#e0aaff', 'transform="rotate(28 -14 11)"') +
      e(14, 11, 15, 10, '#e0aaff', 'transform="rotate(-28 14 11)"') +
      c(-18, -12, 4.5, '#ffd93d') + c(18, -12, 4.5, '#ffd93d') +
      e(0, 0, 5, 17, '#3a2a4a') + c(0, -19, 6, '#3a2a4a') +
      path('M -2 -24 Q -12 -36 -18 -34 M 2 -24 Q 12 -36 18 -34', 'none',
        'stroke="#3a2a4a" stroke-width="2.6" fill="none" stroke-linecap="round"'),
      'transform="translate(132 108) rotate(-10)"');
  }
  // second butterfly (never changes) + bees
  s += grp(e(-13, -8, 15, 10, '#4cc9f0', 'transform="rotate(-30 -13 -8)"') +
    e(13, -8, 15, 10, '#4cc9f0', 'transform="rotate(30 13 -8)"') +
    e(0, 2, 4.4, 14, '#274156'), 'transform="translate(520 96) rotate(12)"');
  const bee = (x, y) => grp(e(0, 0, 15, 11, '#ffd93d') +
    path('M -5 -10 Q -2 0 -5 10 M 4 -10 Q 7 0 4 10', 'none', 'stroke="#3a2a1a" stroke-width="5" fill="none"') +
    e(-3, -14, 10, 6, '#ffffff', 'opacity="0.85" transform="rotate(-24 -3 -14)"') +
    c(11, -2, 2.6, '#3a2a1a'), `transform="translate(${x} ${y})"`);
  const beePos = d('bee') ? [446, 196] : [502, 152];
  s += bee(beePos[0], beePos[1]) + bee(212, 196);
  s += path('M 470 210 Q 500 190 528 206 Q 552 220 580 202', 'none',
    'stroke="#ffffff" stroke-width="3" fill="none" stroke-dasharray="2 9" stroke-linecap="round" opacity="0.8"');
  // parasol — stripes become polka dots
  let parasol = '';
  if (d('parasol')) {
    parasol = path('M -150 0 A 150 92 0 0 1 150 0 Q 112 20 75 2 Q 38 22 0 2 Q -38 22 -75 2 Q -112 20 -150 0 Z', '#ff8fab') +
      scatter(97, 16, (r) => c((r() - 0.5) * 252, -18 - r() * 58, 8 + r() * 7, '#ffffff', 'opacity="0.9"'));
  } else {
    parasol = path('M -150 0 A 150 92 0 0 1 150 0 Q 112 20 75 2 Q 38 22 0 2 Q -38 22 -75 2 Q -112 20 -150 0 Z', '#ffffff');
    for (let i = -3; i <= 3; i += 2) {
      parasol += path(`M ${i * 37} 4 Q ${i * 30} -52 ${i * 12} -84 L ${(i + 1) * 12} -84 Q ${(i + 1) * 30} -52 ${(i + 1) * 37} 4 Q ${i * 37 + 18} 16 ${i * 37} 4 Z`, '#ff477e', 'opacity="0.92"');
    }
  }
  s += grp(ln(0, -88, 0, 168, '#8a5a33', 7) + parasol + c(0, -92, 9, '#ffd93d') +
    ln(-150, 0, 0, -86, '#e56b8c', 2.4, 'opacity="0.6"') + ln(150, 0, 0, -86, '#e56b8c', 2.4, 'opacity="0.6"'),
    'transform="translate(320 196)"');
  // table + cloth
  s += grp(rr(-150, 0, 300, 20, 9, '#ffffff') +
    scatter(101, 6, (r, i) => rr(-150 + i * 50, 0, 25, 20, 0, '#ffd6e0', 'opacity="0.8"')) +
    path('M -138 20 L -118 92 L -96 92 L -104 20 Z M 138 20 L 118 92 L 96 92 L 104 20 Z', '#e8dcc8') +
    rr(-150, 84, 300, 10, 5, '#d9c9a8'),
    'transform="translate(320 352)"');
  // teapot — colour diff
  const pot = d('teapot') ? '#06d6a0' : '#ff70a6';
  s += grp(
    path('M -34 -6 Q -58 -18 -62 -40 Q -44 -38 -32 -24 Z', pot) +
    e(0, 0, 40, 30, pot) + e(0, 16, 34, 13, pot) +
    path('M 34 -14 Q 58 -22 54 2 Q 50 20 34 16', 'none', `stroke="${pot}" stroke-width="9" fill="none"`) +
    e(0, -28, 20, 9, pot) + c(0, -38, 8, '#ffd93d') +
    flower(-13, -2, 0.85, '#ffffff', '#ffd93d') + flower(15, 8, 0.65, '#ffffff', '#ffd93d') +
    e(-16, -14, 13, 7, '#ffffff', 'opacity="0.4" transform="rotate(-24 -16 -14)"'),
    'transform="translate(288 316)"');
  // cups + steam
  const cup = (x, y, col) => grp(e(0, 12, 22, 6, '#ffffff') +
    path('M -17 -8 L 17 -8 L 13 10 Q 0 16 -13 10 Z', col) +
    path('M 17 -4 Q 28 -2 24 6 Q 21 11 14 9', 'none', `stroke="${col}" stroke-width="4.5" fill="none"`) +
    path('M -6 -16 Q -11 -26 -5 -34 M 6 -16 Q 1 -26 7 -34', 'none',
      'stroke="#ffffff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.9"'),
    `transform="translate(${x} ${y})"`);
  s += cup(372, 336, '#4cc9f0') + cup(212, 338, '#ffd93d');
  // cake stand — top cake vanishes
  s += grp(ln(0, 26, 0, -6, '#b8c4ce', 6) + e(0, 30, 30, 7, '#dbe7ee') +
    e(0, -8, 46, 10, '#ffffff') +
    rr(-36, -38, 72, 30, 8, '#fff0f3') +
    path('M -36 -30 Q -24 -16 -14 -30 Q -4 -14 6 -30 Q 16 -16 26 -30 Q 32 -20 36 -30 L 36 -38 L -36 -38 Z', '#ff8fab') +
    c(-20, -42, 7, '#e63946') + c(0, -45, 7, '#e63946') + c(20, -42, 7, '#e63946') +
    (d('topcake') ? '' :
      rr(-24, -68, 48, 24, 7, '#fff8e6') +
      path('M -24 -62 Q -14 -50 -6 -62 Q 2 -48 10 -62 Q 18 -50 24 -62 L 24 -68 L -24 -68 Z', '#ffd93d') +
      c(-11, -72, 6, '#4361ee') + c(3, -75, 6, '#4361ee') + c(15, -72, 6, '#4361ee')),
    'transform="translate(448 322)"');
  // cat on a chair — bow recolours
  s += grp(rr(-34, 6, 68, 14, 6, '#b07a45') + rr(-34, -52, 12, 62, 5, '#b07a45') +
    rr(22, -52, 12, 62, 5, '#b07a45') + rr(-34, -52, 68, 12, 5, '#c98f57') +
    ln(-28, 20, -32, 58, '#8a5a33', 7) + ln(28, 20, 32, 58, '#8a5a33', 7) +
    e(0, -6, 27, 24, '#f4a259') + c(0, -38, 22, '#f4a259') +
    poly('-20,-52 -14,-72 -2,-56', '#f4a259') + poly('20,-52 14,-72 2,-56', '#f4a259') +
    poly('-16,-55 -13,-66 -6,-56', '#ffc8dd') + poly('16,-55 13,-66 6,-56', '#ffc8dd') +
    path('M -14 -38 Q -8 -34 -2 -38 M 4 -38 Q 10 -34 16 -38', 'none',
      'stroke="#5b3a1a" stroke-width="3" fill="none" stroke-linecap="round"') +
    poly('-3,-30 3,-30 0,-26', '#e56b8c') +
    ln(-26, -28, -38, -31, '#ffffff', 2.4) + ln(26, -28, 38, -31, '#ffffff', 2.4) +
    e(0, 2, 15, 17, '#fff3e2') +
    path('M 24 8 Q 46 2 42 -22', 'none', 'stroke="#f4a259" stroke-width="10" fill="none" stroke-linecap="round"') +
    poly(`0,-16 -20,-26 -20,-6`, d('bow') ? '#4361ee' : '#e63946') +
    poly(`0,-16 20,-26 20,-6`, d('bow') ? '#4361ee' : '#e63946') +
    c(0, -16, 6, d('bow') ? '#90e0ef' : '#ffd93d'),
    'transform="translate(138 392)"');
  // sunflower pot — flower grows
  const sunS = d('sunflower') ? 1.55 : 0.95;
  s += grp(ln(0, 18, 0, -34, '#2f9e44', 7) +
    e(-16, -2, 17, 8, '#57cc4f', 'transform="rotate(-28 -16 -2)"') +
    e(16, -16, 17, 8, '#57cc4f', 'transform="rotate(24 16 -16)"') +
    grp(flower(0, 0, sunS * 1.5, '#ffb703', '#7a4a2b'), 'transform="translate(0 -52)"') +
    poly('-26,16 26,16 19,58 -19,58', '#e07a5f') + rr(-29, 8, 58, 14, 5, '#c65f43'),
    'transform="translate(556 396)"');
  // watering can — colour diff
  const can = d('watercan') ? '#9d4edd' : '#4cc9f0';
  s += grp(path('M -24 -4 L -52 -26 L -44 -34 L -16 -16 Z', can) + c(-50, -32, 9, can) +
    rr(-26, -22, 54, 44, 10, can) + e(1, -22, 27, 8, can) +
    path('M 28 -14 Q 50 -8 44 12 Q 40 24 28 20', 'none', `stroke="${can}" stroke-width="8" fill="none"`) +
    flower(0, 2, 0.8, '#ffffff', '#ffd93d') +
    c(-58, -8, 4, '#90e0ef') + c(-66, 6, 4.5, '#90e0ef') + c(-54, 16, 3.6, '#90e0ef'),
    'transform="translate(76 446)"');
  // cupcakes on the lawn edge
  s += scatter(103, 4, (r, i) => grp(poly('-13,0 13,0 9,20 -9,20', pick(r, ['#ff8fab', '#4cc9f0', '#ffd93d'])) +
    c(0, -6, 13, '#fff0f3') + c(0, -16, 6, '#e63946'),
    `transform="translate(${212 + i * 66} 452)"`));
  return s;
}

/* ---------------- Level 4 · Rainbow Zoo Parade ---------------- */
function drawZoo(d) {
  let s = '';
  s += `<defs><linearGradient id="zoo-bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7dd8ff"/><stop offset="0.6" stop-color="#c9f2ff"/>
    <stop offset="1" stop-color="#eaffea"/></linearGradient></defs>`;
  s += rr(0, 0, 640, 480, 0, 'url(#zoo-bg)');
  // rainbow arch
  const rainbow = ['#ff595e', '#ff9770', '#ffd93d', '#7ed957', '#4cc9f0', '#c77dff'];
  rainbow.forEach((col, i) => {
    s += path(`M ${70 + i * 17} 300 A ${250 - i * 17} ${250 - i * 17} 0 0 1 ${570 - i * 17} 300`,
      'none', `stroke="${col}" stroke-width="16" fill="none" opacity="0.85"`);
  });
  s += cloud(72, 292, 0.95) + cloud(572, 292, 0.95) + cloud(140, 56, 0.7, '#ffffff', 0.9) + cloud(520, 44, 0.62, '#ffffff', 0.9);
  // balloon bunch — one balloon recolours
  s += grp(ln(0, 58, -34, -6, '#5b4636', 2.4) + ln(0, 58, 0, -22, '#5b4636', 2.4) +
    ln(0, 58, 34, -6, '#5b4636', 2.4) + ln(0, 58, -18, 8, '#5b4636', 2.4) + ln(0, 58, 18, 8, '#5b4636', 2.4) +
    e(-38, -28, 24, 30, '#ff477e') + e(38, -28, 24, 30, d('balloon') ? '#22223b' : '#4cc9f0') +
    e(0, -48, 26, 32, '#ffd93d') + e(-20, -2, 21, 26, '#7bf1a8') + e(20, -2, 21, 26, '#c77dff') +
    e(-8, -60, 8, 12, '#ffffff', 'opacity="0.45"') + e(30, -40, 7, 11, '#ffffff', 'opacity="0.45"'),
    'transform="translate(320 118)"');
  // ground + path
  s += path('M0 480 L0 348 Q320 318 640 348 L640 480 Z', '#69c24a');
  s += path('M 210 480 Q 300 400 320 356 Q 345 402 440 480 Z', '#f2d492');
  s += scatter(107, 38, (r) => flower(r() * 640, 392 + r() * 76, 0.5 + r() * 0.38,
    pick(r, ['#ff477e', '#ffd93d', '#ffffff', '#ff9770'])));
  s += tree(36, 352, 0.9, '#2f9e44') + tree(612, 346, 0.85, '#35a852');
  // lion — mane recolours
  const mane = d('lion') ? '#ff70a6' : '#e07a2f';
  s += grp(scatter(109, 14, (r, i) => {
      const a = (i / 14) * Math.PI * 2;
      return c(Math.cos(a) * 40, Math.sin(a) * 40 - 6, 17, mane);
    }) + c(0, -6, 38, mane) + c(0, -6, 29, '#f7c873') +
    c(-11, -12, 3.8, '#4a2c14') + c(11, -12, 3.8, '#4a2c14') +
    e(0, 4, 13, 9, '#ffe8c2') + poly('-5,-2 5,-2 0,4', '#c65f43') +
    path('M 0 4 Q 0 10 -7 11 M 0 4 Q 0 10 7 11', 'none', 'stroke="#4a2c14" stroke-width="2.6" fill="none"') +
    c(-20, 2, 6, '#ffab91', 'opacity="0.85"') + c(20, 2, 6, '#ffab91', 'opacity="0.85"') +
    e(0, 52, 30, 20, '#f7c873') + e(-24, 68, 13, 9, '#f7c873') + e(24, 68, 13, 9, '#f7c873') +
    path('M 28 46 Q 54 40 50 14', 'none', 'stroke="#e8a94e" stroke-width="9" fill="none" stroke-linecap="round"') +
    c(50, 10, 10, mane),
    'transform="translate(104 330)"');
  // elephant — blanket pattern diff
  let blanket = rr(-42, -66, 84, 52, 14, '#ef476f');
  if (d('elephant')) {
    blanket += star(-22, -46, 0.85, '#ffd93d') + star(8, -34, 0.7, '#ffffff') + star(26, -52, 0.6, '#ffd93d');
  } else {
    blanket += ln(-42, -50, 42, -50, '#ffd93d', 7) + ln(-42, -32, 42, -32, '#4cc9f0', 7);
  }
  s += grp(
    rr(-46, 18, 24, 52, 10, '#9db4d0') + rr(24, 18, 24, 52, 10, '#9db4d0') +
    e(0, 0, 66, 48, '#b8cbe4') + blanket +
    c(62, -26, 36, '#b8cbe4') + e(44, -24, 24, 30, '#93aed2') + e(44, -24, 15, 20, '#ffc8dd') +
    path('M 88 -12 Q 104 26 88 56 Q 80 68 70 60', 'none', 'stroke="#b8cbe4" stroke-width="19" fill="none" stroke-linecap="round"') +
    c(72, -36, 4.6, '#22304a') + c(84, -18, 7, '#ffc8dd', 'opacity="0.8"') +
    path('M -64 -8 Q -80 22 -70 44', 'none', 'stroke="#93aed2" stroke-width="8" fill="none" stroke-linecap="round"') +
    c(-70, 48, 8, '#5b6b8c'),
    'transform="translate(238 366)"');
  // giraffe — scarf appears
  s += grp(
    rr(-34, 30, 17, 62, 8, '#f2b84b') + rr(20, 30, 17, 62, 8, '#f2b84b') +
    e(0, 8, 56, 36, '#f7c873') +
    scatter(113, 9, (r) => e((r() - 0.5) * 84, 8 + (r() - 0.5) * 44, 9 + r() * 7, 7 + r() * 5, '#d98a3d')) +
    path('M 34 -6 L 66 -96 L 92 -84 L 58 16 Z', '#f7c873') +
    scatter(127, 6, (r, i) => e(48 + i * 6 + r() * 8, -18 - i * 13, 8, 6, '#d98a3d')) +
    e(88, -92, 27, 19, '#f7c873', 'transform="rotate(18 88 -92)"') +
    ln(72, -106, 66, -128, '#d98a3d', 7) + ln(92, -108, 92, -132, '#d98a3d', 7) +
    c(66, -131, 8, '#b96a28') + c(92, -135, 8, '#b96a28') +
    poly('58,-100 40,-116 62,-84', '#f2b84b') +
    c(92, -96, 4.2, '#4a2c14') + e(108, -82, 11, 8, '#ffe0ae') +
    c(105, -84, 2.6, '#b96a28') + c(113, -80, 2.6, '#b96a28') +
    (d('giraffe')
      ? path('M 52 -66 L 84 -52 L 78 -34 L 46 -48 Z', '#06d6a0') +
        path('M 70 -40 L 88 -12 L 72 -4 L 58 -32 Z', '#06d6a0') +
        ln(64, -52, 80, -44, '#ffd93d', 5)
      : '') +
    path('M -54 0 Q -74 30 -64 58', 'none', 'stroke="#d98a3d" stroke-width="7" fill="none" stroke-linecap="round"') +
    c(-63, 62, 9, '#8a5a2b'),
    'transform="translate(428 330)"');
  // panda — bamboo vanishes
  s += grp(
    e(-30, 34, 17, 12, '#2b2d42') + e(30, 34, 17, 12, '#2b2d42') +
    e(0, 6, 38, 34, '#ffffff') + e(0, 14, 24, 22, '#f1faee') +
    c(-30, -34, 15, '#2b2d42') + c(30, -34, 15, '#2b2d42') +
    c(-30, -34, 7, '#4a4e69') + c(30, -34, 7, '#4a4e69') +
    c(0, -22, 31, '#ffffff') +
    e(-13, -26, 9, 12, '#2b2d42', 'transform="rotate(-18 -13 -26)"') +
    e(13, -26, 9, 12, '#2b2d42', 'transform="rotate(18 13 -26)"') +
    c(-12, -27, 3.6, '#ffffff') + c(12, -27, 3.6, '#ffffff') +
    e(0, -12, 7, 5, '#2b2d42') +
    path('M 0 -8 Q 0 -2 -6 0 M 0 -8 Q 0 -2 6 0', 'none', 'stroke="#2b2d42" stroke-width="2.6" fill="none"') +
    c(-22, -12, 6, '#ffc8dd', 'opacity="0.85"') + c(22, -12, 6, '#ffc8dd', 'opacity="0.85"') +
    e(-38, 2, 13, 22, '#2b2d42', 'transform="rotate(24 -38 2)"') +
    e(38, -6, 13, 22, '#2b2d42', 'transform="rotate(-38 38 -6)"') +
    (d('panda') ? '' :
      ln(44, 16, 58, -52, '#2f9e44', 9) + ln(50, -18, 56, -18, '#57cc4f', 4) +
      e(66, -44, 16, 7, '#57cc4f', 'transform="rotate(-32 66 -44)"') +
      e(44, -58, 15, 6.5, '#57cc4f', 'transform="rotate(24 44 -58)"') +
      e(70, -22, 14, 6, '#57cc4f', 'transform="rotate(-14 70 -22)"')),
    'transform="translate(540 402)"');
  // flamingo — turns white
  const flam = d('flamingo') ? '#ffffff' : '#ff8fab';
  const flamDark = d('flamingo') ? '#dbe7ee' : '#ff5d8f';
  s += grp(
    ln(-4, 26, -6, 78, flamDark, 5) + ln(12, 26, 26, 52, flamDark, 5) + ln(26, 52, 14, 66, flamDark, 5) +
    e(0, 0, 42, 27, flam) + e(-8, -2, 30, 19, flamDark) +
    path('M 34 -10 Q 58 -34 46 -58 Q 40 -70 28 -64', 'none', `stroke="${flam}" stroke-width="14" fill="none" stroke-linecap="round"`) +
    c(30, -64, 13, flam) + poly('40,-68 66,-58 40,-52', '#ffb703') + poly('58,-60 66,-58 58,-54', '#2b2d42') +
    c(32, -67, 3.4, '#2b2d42') + poly('-40,-6 -62,4 -40,12', flamDark),
    'transform="translate(560 252)"');
  // pond + penguins — a chick appears
  s += e(120, 452, 104, 24, '#90e0ef') + e(120, 446, 88, 17, '#bdeaff');
  const penguin = (x, y, sc) => grp(
    e(0, 0, 24, 32, '#2b2d42') + e(0, 8, 16, 22, '#ffffff') +
    e(-25, 2, 8, 18, '#2b2d42', 'transform="rotate(18 -25 2)"') +
    e(25, 2, 8, 18, '#2b2d42', 'transform="rotate(-18 25 2)"') +
    c(-8, -18, 3.6, '#ffffff') + c(8, -18, 3.6, '#ffffff') +
    poly('-6,-11 6,-11 0,-4', '#ffb703') +
    e(-11, 33, 10, 5, '#ffb703') + e(11, 33, 10, 5, '#ffb703') +
    c(-15, -8, 5, '#ffc8dd', 'opacity="0.8"') + c(15, -8, 5, '#ffc8dd', 'opacity="0.8"'),
    `transform="translate(${x} ${y}) scale(${sc})"`);
  s += penguin(84, 408, 1) + penguin(150, 416, 0.82);
  if (d('chick')) {
    s += grp(e(0, 0, 17, 21, '#adb5bd') + e(0, 6, 11, 14, '#ffffff') +
      c(-6, -11, 3, '#2b2d42') + c(6, -11, 3, '#2b2d42') +
      poly('-5,-6 5,-6 0,0', '#ffb703') + e(-8, 22, 8, 4, '#ffb703') + e(8, 22, 8, 4, '#ffb703') +
      path('M -3 -20 Q 0 -28 4 -21', 'none', 'stroke="#868e96" stroke-width="3.4" fill="none" stroke-linecap="round"'),
      'transform="translate(196 428)"');
  }
  // monkey on a branch — hat appears
  s += grp(ln(-70, 34, 70, 22, '#7a4a2b', 13) +
    scatter(131, 7, (r, i) => e(-62 + i * 20 + r() * 8, 16 + r() * 10, 15, 8, '#57cc4f',
      `transform="rotate(${-24 + r() * 48} ${-62 + i * 20} 20)"`)) +
    path('M 22 8 Q 52 -6 46 -34', 'none', 'stroke="#a9713f" stroke-width="9" fill="none" stroke-linecap="round"') +
    e(0, 2, 26, 28, '#a9713f') + e(0, 10, 17, 19, '#f2d5b8') +
    c(-27, -30, 11, '#a9713f') + c(27, -30, 11, '#a9713f') +
    c(-27, -30, 5.5, '#f2d5b8') + c(27, -30, 5.5, '#f2d5b8') +
    c(0, -30, 24, '#a9713f') + e(0, -24, 18, 15, '#f2d5b8') +
    c(-8, -32, 3.6, '#3a2410') + c(8, -32, 3.6, '#3a2410') +
    e(0, -16, 10, 7, '#ffe8d2') + c(-3.4, -18, 1.9, '#8a5a33') + c(3.4, -18, 1.9, '#8a5a33') +
    path('M -6 -11 Q 0 -6 6 -11', 'none', 'stroke="#8a5a33" stroke-width="2.6" fill="none"') +
    e(-28, 14, 9, 20, '#a9713f', 'transform="rotate(20 -28 14)"') +
    e(28, -2, 9, 20, '#a9713f', 'transform="rotate(-52 28 -2)"') +
    banana(48, -26) +
    (d('monkey')
      ? e(0, -50, 30, 8, '#ffd93d') + path('M -19 -50 A 19 17 0 0 1 19 -50 Z', '#ffb703') +
        ln(-19, -52, 19, -52, '#ff477e', 6)
      : ''),
    'transform="translate(118 196)"');
  function banana(x, y) {
    return path(`M ${x} ${y} Q ${x + 16} ${y + 22} ${x + 34} ${y + 16} Q ${x + 18} ${y + 30} ${x - 2} ${y + 8} Z`, '#ffd93d');
  }
  // bunting + confetti
  s += bunting(16, 150, 250, 128, 34, ['#ff477e', '#ffd93d', '#4cc9f0', '#7bf1a8'], 9);
  s += bunting(390, 128, 626, 150, 34, ['#c77dff', '#ff9770', '#7bf1a8', '#ffd93d'], 9);
  s += scatter(137, 30, (r) => rr(r() * 640, 30 + r() * 220, 9, 5, 2,
    pick(r, ['#ff477e', '#ffd93d', '#4cc9f0', '#7bf1a8', '#c77dff']),
    `transform="rotate(${Math.floor(r() * 160)} ${r() * 640} 100)" opacity="0.8"`));
  return s;
}

export const SCENES = [
  {
    id: 'reef', name: 'Coral Reef', sub: 'A turtle, a crab and one very shy jellyfish',
    time: 150, draw: drawReef,
    diffs: [
      { id: 'bigfish', x: 150, y: 158, label: 'The big fish turned purple' },
      { id: 'jelly', x: 322, y: 110, label: 'The jellyfish drifted away' },
      { id: 'turtle', x: 452, y: 138, label: 'The turtle shell swapped spots for stripes' },
      { id: 'coral', x: 96, y: 392, label: 'The pink coral turned yellow' },
      { id: 'octohat', x: 384, y: 282, label: 'The octopus found a party hat' },
      { id: 'gems', x: 528, y: 362, label: 'The treasure gems vanished' },
      { id: 'starfish', x: 150, y: 412, label: 'The starfish grew' },
      { id: 'crab', x: 280, y: 420, label: 'The crab sidestepped' },
    ],
  },
  {
    id: 'festival', name: 'Balloon Festival', sub: 'Stripes, kites and a runaway balloon',
    time: 150, draw: drawFestival,
    diffs: [
      { id: 'hero', x: 168, y: 150, label: 'The big balloon changed its stripes' },
      { id: 'sunshades', x: 562, y: 80, label: 'The sun lost its sunglasses' },
      { id: 'wander', x: 345, y: 162, label: 'The little balloon floated off' },
      { id: 'kite', x: 452, y: 108, label: 'A kite joined the festival' },
      { id: 'flag', x: 138, y: 292, label: 'The tent flag changed colour' },
      { id: 'apples', x: 262, y: 330, label: 'The apples ripened into oranges' },
      { id: 'cabin', x: 476, y: 245, label: 'One ferris cabin went dark' },
      { id: 'cake', x: 406, y: 404, label: 'Somebody ate the picnic cake' },
    ],
  },
  {
    id: 'tea', name: 'Garden Tea Party', sub: 'Parasols, bees and a cat in a bow',
    time: 165, draw: drawTea,
    diffs: [
      { id: 'parasol', x: 320, y: 150, label: 'The parasol swapped stripes for polka dots' },
      { id: 'butterfly', x: 132, y: 108, label: 'The violet butterfly fluttered away' },
      { id: 'bee', x: 474, y: 174, label: 'A bee changed its route' },
      { id: 'teapot', x: 288, y: 316, label: 'The teapot turned mint' },
      { id: 'topcake', x: 448, y: 262, label: 'The top cake tier disappeared' },
      { id: 'bow', x: 138, y: 376, label: "The cat's bow changed colour" },
      { id: 'sunflower', x: 556, y: 344, label: 'The sunflower bloomed bigger' },
      { id: 'watercan', x: 76, y: 440, label: 'The watering can turned purple' },
    ],
  },
  {
    id: 'zoo', name: 'Rainbow Zoo Parade', sub: 'Scarves, hats and a brand-new chick',
    time: 165, draw: drawZoo,
    diffs: [
      { id: 'balloon', x: 358, y: 90, label: 'One parade balloon went dark' },
      { id: 'monkey', x: 118, y: 140, label: 'The monkey found a sun hat' },
      { id: 'flamingo', x: 560, y: 240, label: 'The flamingo turned white' },
      { id: 'lion', x: 104, y: 322, label: "The lion's mane turned pink" },
      { id: 'elephant', x: 238, y: 326, label: "The elephant's blanket grew stars" },
      { id: 'giraffe', x: 492, y: 282, label: 'The giraffe put on a scarf' },
      { id: 'chick', x: 196, y: 428, label: 'A penguin chick hatched' },
      { id: 'panda', x: 592, y: 362, label: "The panda's bamboo vanished" },
    ],
  },
];
