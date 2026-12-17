// Coral Cove Twins — game logic.
// Click either twin to ring a difference; found spots light up on BOTH
// pictures with a big ring, and the giant counter ticks down.
import { SCENES } from './scenes.js';
import { sfx, setMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panel-left'), $('panel-right')];
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');           // deterministic screenshot states
const SHOT_LEVEL = Math.min(SCENES.length - 1, Math.max(0, parseInt(params.get('level') || '0', 10) || 0));

const DIFFS = {
  cozy:     { label: 'Cozy',     timeMul: 1.45, hints: 3, radius: 56, scoreMul: 1 },
  standard: { label: 'Standard', timeMul: 1.0,  hints: 2, radius: 46, scoreMul: 1.2 },
  sharp:    { label: 'Sharp',    timeMul: 0.72, hints: 1, radius: 37, scoreMul: 1.5 },
};

// ---------- persistent progress ----------
const SAVE_KEY = 'coral-cove-twins-v1';
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return Object.assign({ unlocked: 1, stars: {}, best: {}, difficulty: 'standard', muted: false }, JSON.parse(raw));
  } catch { /* private mode etc. — play without saving */ }
  return { unlocked: 1, stars: {}, best: {}, difficulty: 'standard', muted: false };
}
const save = loadSave();
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

// ---------- state ----------
const state = {
  screen: 'title',          // title | playing | paused | ended
  level: 0,
  selected: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  timeLeft: 0,
  timeTotal: 0,
  lastTick: 0,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],           // {x, y, until}
  crosshair: { panel: 0, x: 320, y: 240, visible: false },
  won: false,
};
const scene = () => SCENES[state.level];
const diffCfg = () => DIFFS[save.difficulty] || DIFFS.standard;
const remaining = () => scene().diffs.length - state.found.size;

// ---------- rendering ----------
function renderScenes() {
  const sc = scene();
  panels[0].querySelector('.scene').innerHTML =
    `<svg viewBox="0 0 640 480" preserveAspectRatio="none" role="img" aria-label="${sc.name}, left picture">${sc.draw(() => false)}</svg>`;
  panels[1].querySelector('.scene').innerHTML =
    `<svg viewBox="0 0 640 480" preserveAspectRatio="none" role="img" aria-label="${sc.name}, right picture">${sc.draw((id) => sc.diffs.some((d) => d.id === id))}</svg>`;
}

function ringSvg(d, kind) {
  if (kind === 'found') {
    return `<g class="found-ring">
      <circle cx="${d.x}" cy="${d.y}" r="47" fill="none" stroke="#0b3242" stroke-width="13" opacity="0.35"/>
      <circle cx="${d.x}" cy="${d.y}" r="47" fill="rgba(123,241,168,0.14)" stroke="#37e08b" stroke-width="9"/>
      <circle cx="${d.x}" cy="${d.y}" r="57" fill="none" stroke="#d3ffd9" stroke-width="3.5" stroke-dasharray="10 8"/>
      <circle cx="${d.x + 40}" cy="${d.y - 40}" r="17" fill="#37e08b" stroke="#ffffff" stroke-width="4"/>
      <path d="M ${d.x + 31} ${d.y - 40} l 7 8 l 12 -15" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
  }
  return `<g class="hint-ring">
    <circle cx="${d.x}" cy="${d.y}" r="52" fill="rgba(255,217,61,0.16)" stroke="#ffd93d" stroke-width="8" stroke-dasharray="16 11"/>
    <circle cx="${d.x}" cy="${d.y}" r="66" fill="none" stroke="#fff3b0" stroke-width="3.5" opacity="0.85"/>
  </g>`;
}

function renderOverlays() {
  const now = performance.now();
  const found = scene().diffs.filter((d) => state.found.has(d.id));
  const hint = state.hintId && now < state.hintUntil
    ? scene().diffs.find((d) => d.id === state.hintId) : null;
  panels.forEach((panel, i) => {
    let html = found.map((d) => ringSvg(d, 'found')).join('');
    if (hint) html += ringSvg(hint, 'hint');
    for (const w of state.wrongMarks) {
      if (w.panel !== i || now > w.until) continue;
      html += `<g stroke="#ff2e4d" stroke-width="11" stroke-linecap="round">
        <line x1="${w.x - 24}" y1="${w.y - 24}" x2="${w.x + 24}" y2="${w.y + 24}"/>
        <line x1="${w.x + 24}" y1="${w.y - 24}" x2="${w.x - 24}" y2="${w.y + 24}"/></g>
        <circle cx="${w.x}" cy="${w.y}" r="38" fill="none" stroke="#ff2e4d" stroke-width="5" opacity="0.7"/>`;
    }
    const ch = state.crosshair;
    if (ch.visible && ch.panel === i && state.screen === 'playing') {
      html += `<g stroke="#ffffff" stroke-width="4" fill="none">
        <circle cx="${ch.x}" cy="${ch.y}" r="34" stroke="#ffd93d" stroke-width="6"/>
        <line x1="${ch.x - 48}" y1="${ch.y}" x2="${ch.x - 18}" y2="${ch.y}"/>
        <line x1="${ch.x + 18}" y1="${ch.y}" x2="${ch.x + 48}" y2="${ch.y}"/>
        <line x1="${ch.x}" y1="${ch.y - 48}" x2="${ch.x}" y2="${ch.y - 18}"/>
        <line x1="${ch.x}" y1="${ch.y + 18}" x2="${ch.x}" y2="${ch.y + 48}"/>
        <circle cx="${ch.x}" cy="${ch.y}" r="4" fill="#ffd93d" stroke="none"/></g>`;
    }
    panel.querySelector('.overlay').innerHTML = html;
  });
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function renderHud(popCounter = false) {
  $('level-name').textContent = state.screen === 'title'
    ? 'Coral Cove Twins'
    : `${state.level + 1}. ${scene().name}`;
  $('score').textContent = state.score.toLocaleString('en-US');
  $('combo').textContent = state.combo >= 2 ? `🔥 ×${state.combo} combo` : '';
  $('counter-num').textContent = remaining();
  $('counter-word').textContent = remaining() === 0 ? 'DONE!' : 'LEFT';
  if (popCounter) {
    const el = $('counter');
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  const timer = $('timer');
  timer.textContent = fmtTime(state.timeLeft);
  timer.classList.toggle('low', state.screen === 'playing' && state.timeLeft <= 20);
  $('hints-left').textContent = state.hintsLeft;
  $('btn-hint').disabled = state.screen !== 'playing' || state.hintsLeft <= 0;
  $('dots').innerHTML = scene().diffs
    .map((d) => `<span class="dot${state.found.has(d.id) ? ' found' : ''}"></span>`).join('');
}

let toastTimer = 0;
function toast(text, ms = 1900) {
  const el = $('toast');
  el.textContent = text;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}
function message(text) { $('message').textContent = text; }

function floatPoints(panelIdx, x, y, text) {
  const panel = panels[panelIdx];
  const rect = panel.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-points';
  el.textContent = text;
  el.style.left = `${(x / 640) * rect.width}px`;
  el.style.top = `${(y / 480) * rect.height}px`;
  panel.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

// ---------- flow ----------
function showSheet(id) {
  for (const sheet of ['title-screen', 'pause-screen', 'end-screen']) {
    $(sheet).classList.toggle('hidden', sheet !== id);
  }
}

function buildLevelCards() {
  $('level-cards').innerHTML = SCENES.map((sc, i) => {
    const locked = i >= save.unlocked;
    const stars = save.stars[sc.id] || 0;
    const starHtml = [1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'off'}">★</span>`).join('');
    return `<button type="button" class="level-card${i === state.selected ? ' selected' : ''}${locked ? ' locked' : ''}"
      data-level="${i}" ${locked ? 'disabled' : ''}>
      <b>${locked ? '🔒 ' : ''}${i + 1}. ${sc.name}</b>
      <small>${sc.sub}</small>
      <div class="stars">${starHtml}</div>
      <small>${sc.diffs.length} differences${save.best[sc.id] ? ` · best ${save.best[sc.id].toLocaleString('en-US')}` : ''}</small>
    </button>`;
  }).join('');
  document.querySelectorAll('.level-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.selected = parseInt(card.dataset.level, 10);
      state.level = state.selected;
      sfx.click();
      renderScenes(); renderOverlays(); renderHud(); buildLevelCards();
    });
  });
  document.querySelectorAll('.difficulty-row button').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.diff === save.difficulty);
  });
}

function startLevel(index) {
  state.level = index;
  state.selected = index;
  state.screen = 'playing';
  state.found = new Set();
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintsLeft = diffCfg().hints;
  state.hintsUsed = 0;
  state.timeTotal = Math.round(scene().time * diffCfg().timeMul);
  state.timeLeft = state.timeTotal;
  state.hintId = null;
  state.wrongMarks = [];
  state.won = false;
  state.crosshair = { panel: 0, x: 320, y: 240, visible: false };
  showSheet(null);
  renderScenes(); renderOverlays(); renderHud();
  message(`${scene().name}: ${scene().diffs.length} differences are hiding. Click either twin!`);
}

function toTitle() {
  state.screen = 'title';
  state.level = state.selected;
  state.found = new Set();
  state.hintId = null;
  state.wrongMarks = [];
  state.timeLeft = Math.round(scene().time * diffCfg().timeMul);
  showSheet('title-screen');
  renderScenes(); renderOverlays(); renderHud(); buildLevelCards();
  message('Pick a scene and press Play!');
}

function endLevel(won) {
  state.screen = 'ended';
  state.won = won;
  const sc = scene();
  let stars = 0;
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 5;
    state.score += timeBonus;
    stars = 1 + (state.mistakes <= 2 && state.hintsUsed <= 1 ? 1 : 0)
              + (state.mistakes === 0 && state.hintsUsed === 0 ? 1 : 0);
    save.stars[sc.id] = Math.max(save.stars[sc.id] || 0, stars);
    save.best[sc.id] = Math.max(save.best[sc.id] || 0, state.score);
    save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, state.level + 2));
    persist();
    sfx.win();
    $('end-title').textContent = state.level === SCENES.length - 1
      ? '🏆 Parade complete — you found them all!'
      : `🎉 ${sc.name} complete!`;
    $('end-summary').innerHTML =
      `Score <b>${state.score.toLocaleString('en-US')}</b> (incl. ${timeBonus} time bonus) · ` +
      `${fmtTime(state.timeLeft)} to spare · best combo ×${state.bestCombo} · ` +
      `${state.mistakes} wrong click${state.mistakes === 1 ? '' : 's'}`;
  } else {
    sfx.lose();
    $('end-title').textContent = "⏰ Time's up!";
    $('end-summary').innerHTML =
      `You found <b>${state.found.size} of ${sc.diffs.length}</b> — ` +
      `${remaining()} still hiding. Score ${state.score.toLocaleString('en-US')}. The twins win this round!`;
  }
  $('end-stars').innerHTML = [1, 2, 3]
    .map((n) => `<span class="${n <= stars ? '' : 'off'}">★</span>`).join('');
  $('end-list').innerHTML = sc.diffs
    .filter((d) => state.found.has(d.id))
    .map((d) => `<li>${d.label}</li>`).join('');
  $('btn-next').style.display = won && state.level < SCENES.length - 1 ? '' : 'none';
  renderHud(true);
  showSheet('end-screen');
  message(won ? 'Every difference ringed. Brilliant eyes!' : 'Out of time — try again, sharp eyes!');
}

// ---------- marking ----------
function mark(panelIdx, x, y) {
  if (state.screen !== 'playing') return;
  const radius = diffCfg().radius;
  let best = null;
  let bestDist = Infinity;
  for (const d of scene().diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bestDist) { bestDist = dist; best = d; }
  }
  if (best && bestDist <= radius) {
    state.found.add(best.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = Math.round((100 + (state.combo - 1) * 25) * diffCfg().scoreMul);
    state.score += points;
    if (state.hintId === best.id) state.hintId = null;
    sfx.found(state.combo - 1);
    floatPoints(panelIdx, best.x, best.y, `+${points}`);
    renderOverlays(); renderHud(true);
    if (remaining() === 0) {
      endLevel(true);
    } else {
      message(`✓ ${best.label} — ${remaining()} still hiding!`);
      if (state.combo >= 3) toast(`🔥 ${state.combo} in a row!`);
    }
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score - 40);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ panel: panelIdx, x, y, until: performance.now() + 750 });
    sfx.wrong();
    const panel = panels[panelIdx];
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
    renderOverlays(); renderHud();
    message('✗ Nothing different there — minus 5 seconds!');
    if (state.timeLeft <= 0) endLevel(false);
  }
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const hiding = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!hiding.length) return;
  const pickDiff = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 75);
  state.hintId = pickDiff.id;
  state.hintUntil = performance.now() + 2400;
  sfx.hint();
  renderOverlays(); renderHud();
  message('💡 A golden ring pulses over one hiding spot…');
}

function togglePause(force) {
  if (state.screen === 'playing' && force !== false) {
    state.screen = 'paused';
    showSheet('pause-screen');
    message('Paused.');
  } else if (state.screen === 'paused' && force !== true) {
    state.screen = 'playing';
    showSheet(null);
    message('Back to the hunt!');
  }
}

// ---------- input ----------
panels.forEach((panel, i) => {
  panel.addEventListener('pointerdown', (ev) => {
    if (state.screen !== 'playing') return;
    const rect = panel.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * 640;
    const y = ((ev.clientY - rect.top) / rect.height) * 480;
    state.crosshair = { panel: i, x, y, visible: state.crosshair.visible };
    mark(i, x, y);
  });
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key;
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') { ev.preventDefault(); startLevel(state.selected); }
    return;
  }
  if (key === 'Escape') {
    if (state.screen === 'playing' || state.screen === 'paused') togglePause(state.screen === 'playing');
    return;
  }
  if (key === 'p' || key === 'P') { togglePause(); return; }
  if (state.screen !== 'playing') return;
  const step = ev.shiftKey ? 42 : 17;
  const ch = state.crosshair;
  switch (key) {
    case 'ArrowLeft': ch.x = Math.max(8, ch.x - step); ch.visible = true; ev.preventDefault(); break;
    case 'ArrowRight': ch.x = Math.min(632, ch.x + step); ch.visible = true; ev.preventDefault(); break;
    case 'ArrowUp': ch.y = Math.max(8, ch.y - step); ch.visible = true; ev.preventDefault(); break;
    case 'ArrowDown': ch.y = Math.min(472, ch.y + step); ch.visible = true; ev.preventDefault(); break;
    case 'Tab': ch.panel = 1 - ch.panel; ch.visible = true; ev.preventDefault(); break;
    case ' ':
    case 'Enter':
      ev.preventDefault();
      ch.visible = true;
      mark(ch.panel, ch.x, ch.y);
      break;
    case 'h': case 'H': useHint(); break;
    case 'r': case 'R': startLevel(state.level); break;
    default: return;
  }
  renderOverlays();
});

function toggleMute() {
  save.muted = !save.muted;
  setMuted(save.muted);
  persist();
  $('btn-mute').textContent = save.muted ? '🔇' : '🔊';
  if (!save.muted) sfx.click();
}

$('btn-play').addEventListener('click', () => { sfx.click(); startLevel(state.selected); });
$('btn-hint').addEventListener('click', useHint);
$('btn-pause').addEventListener('click', () => togglePause());
$('btn-mute').addEventListener('click', toggleMute);
$('btn-menu').addEventListener('click', () => { sfx.click(); toTitle(); });
$('btn-resume').addEventListener('click', () => togglePause(false));
$('btn-restart-pause').addEventListener('click', () => startLevel(state.level));
$('btn-menu-pause').addEventListener('click', toTitle);
$('btn-next').addEventListener('click', () => startLevel(Math.min(SCENES.length - 1, state.level + 1)));
$('btn-replay').addEventListener('click', () => startLevel(state.level));
$('btn-menu-end').addEventListener('click', toTitle);
document.querySelectorAll('.difficulty-row button').forEach((btn) => {
  btn.addEventListener('click', () => {
    save.difficulty = btn.dataset.diff;
    persist();
    sfx.click();
    buildLevelCards();
    state.timeLeft = Math.round(scene().time * diffCfg().timeMul);
    renderHud();
  });
});

// ---------- clock ----------
let lastSecond = -1;
function loop(now) {
  if (!state.lastTick) state.lastTick = now;
  const dt = Math.min(0.25, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.screen === 'playing' && !SHOT) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== lastSecond) {
      lastSecond = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
      renderHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endLevel(false);
    }
  }
  // expire transient overlays (hint pulse, wrong marks)
  if ((state.hintId && now > state.hintUntil) ||
      state.wrongMarks.some((w) => now > w.until)) {
    if (now > state.hintUntil) state.hintId = null;
    state.wrongMarks = state.wrongMarks.filter((w) => now <= w.until);
    renderOverlays();
  }
  requestAnimationFrame(loop);
}

// ---------- boot + deterministic screenshot states ----------
setMuted(save.muted);
$('btn-mute').textContent = save.muted ? '🔇' : '🔊';
state.selected = Math.min(save.unlocked - 1, SCENES.length - 1);
state.level = state.selected;
state.timeLeft = Math.round(scene().time * diffCfg().timeMul);

if (SHOT === 'title') {
  save.unlocked = SCENES.length;                 // show every card unlocked
  save.stars = {}; save.best = {};               // fresh-player title card
  state.selected = 0;
  state.level = 0;
  state.timeLeft = Math.round(scene().time * diffCfg().timeMul);
  toTitle();
} else if (SHOT === 'start' || SHOT === 'play' || SHOT === 'victory') {
  startLevel(SHOT_LEVEL);
  if (SHOT === 'play') {
    const pre = scene().diffs.slice(0, 5);
    pre.forEach((d) => state.found.add(d.id));
    state.score = 640;
    state.combo = 3;
    state.bestCombo = 3;
    state.timeLeft = 96;
    state.hintsLeft = Math.max(0, diffCfg().hints - 1);
    state.hintsUsed = 1;
    message(`✓ ${pre[pre.length - 1].label} — ${remaining()} still hiding!`);
    renderOverlays(); renderHud(true);
  }
  if (SHOT === 'victory') {
    scene().diffs.forEach((d) => state.found.add(d.id));
    state.score = 1180;
    state.combo = 8;
    state.bestCombo = 8;
    state.timeLeft = 74;
    endLevel(true);
    renderOverlays();
  }
} else {
  toTitle();
}
requestAnimationFrame(loop);

// Test hook: lets the play-test script read state and difference positions.
window.__game = { state, SCENES, startLevel, mark, useHint, remaining };
