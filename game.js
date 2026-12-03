(function () {
'use strict';
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

/* ---------- save ---------- */
const SAVE_KEY = 'animalpop.v1';
let save = { best: 0, maxLevel: 1, muted: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

/* ---------- audio (all synthesized, starts on first tap) ---------- */
let AC = null, muted = !!save.muted;
function ac() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, dur, type, vol, when, slide) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + (when || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || 0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.03);
  } catch (e) {}
}
const sfx = {
  click: () => tone(700, 0.08, 'triangle', 0.14),
  pop: combo => { const f = Math.min(500 + combo * 45, 1500); tone(f, 0.12, 'sine', 0.22, 0, f * 1.6); tone(f * 2, 0.07, 'triangle', 0.08); },
  golden: () => { [880, 1108, 1318, 1760].forEach((f, i) => tone(f, 0.12, 'triangle', 0.15, i * 0.06)); },
  star: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.14, 'square', 0.08, i * 0.05)); },
  bad: () => { tone(220, 0.25, 'sawtooth', 0.14, 0, 110); tone(160, 0.3, 'square', 0.08, 0.05, 90); },
  escape: () => tone(500, 0.12, 'sine', 0.05, 0, 300),
  milestone: () => { [784, 1046].forEach((f, i) => tone(f, 0.1, 'triangle', 0.14, i * 0.07)); },
  fanfare: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, i * 0.13)); },
  frenzyTick: () => tone(rnd(1000, 1800), 0.06, 'square', 0.04)
};

/* ---------- particles ---------- */
const fx = $('fx'), ctx = fx.getContext('2d');
let parts = [];
function sizeFx() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
addEventListener('resize', sizeFx); sizeFx();
function burst(x, y, colors, n, speed) {
  for (let i = 0; i < (n || 14); i++) {
    const a = rnd(0, Math.PI * 2), s = rnd(2, speed || 7);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, g: 0.25, r: rnd(3, 7), c: pick(colors), life: rnd(28, 46), shape: Math.random() < 0.4 ? 'star' : 'dot' });
  }
}
function confettiRain() {
  for (let i = 0; i < 130; i++) {
    parts.push({ x: rnd(0, innerWidth), y: rnd(-innerHeight * 0.4, -10), vx: rnd(-1.2, 1.2), vy: rnd(2, 5.5), g: 0.02,
      r: rnd(4, 9), c: pick(['#ffd93b', '#ff6b9d', '#7ee06a', '#5db9f0', '#c77dff', '#ff9f1a']), life: rnd(140, 240), shape: 'rect', spin: rnd(0, 6), vs: rnd(-0.15, 0.15) });
  }
}
function drawStar(x, y, r, c) {
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
(function loop() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 30);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--;
    if (p.spin !== undefined) p.spin += p.vs;
    ctx.globalAlpha = Math.min(1, p.life / 30);
    if (p.shape === 'star') drawStar(p.x, p.y, p.r, p.c);
    else if (p.shape === 'rect') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); }
    else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(loop);
})();

/* ---------- float text ---------- */
function floatPts(x, y, txt, cls) {
  const d = document.createElement('div');
  d.className = 'float-pts' + (cls ? ' ' + cls : '');
  d.textContent = txt;
  d.style.left = (x - 30) + 'px'; d.style.top = (y - 20) + 'px';
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 850);
}

/* ---------- field / holes ---------- */
const holesEl = $('holes');
function holeCount() { return (innerWidth >= innerHeight || innerWidth > 760) ? 12 : 9; }
function buildHoles() {
  const n = holeCount();
  holesEl.className = n === 12 ? 'cols4' : 'cols3';
  holesEl.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div');
    h.className = 'hole';
    h.innerHTML = '<div class="grass"></div><div class="pit"></div>';
    holesEl.appendChild(h);
  }
}

/* ---------- difficulty ---------- */
const TEST = new URLSearchParams(location.search).has('test');
function cfg(level) {
  return {
    target: TEST ? 5 : 8 + level * 4,
    spawnInterval: Math.max(420, 1000 - level * 60),
    visibleTime: Math.max(820, 1950 - level * 85),
    maxConcurrent: Math.min(4, 2 + Math.floor((level - 1) / 2)),
    pPorc: level < 2 ? 0 : Math.min(0.24, 0.06 + level * 0.02),
    pGold: level < 3 ? 0 : 0.06,
    pStar: level < 4 ? 0 : 0.05
  };
}

/* ---------- game state ---------- */
let G = null;
const levelStars = {};

function updateScore(n) {
  $('score').textContent = n;
  const s = $('score'); s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump');
}
function updateCombo() {
  const w = $('comboWrap');
  if (G.combo >= 3) {
    w.classList.remove('hidden');
    const mult = Math.min(8, 1 + Math.floor(G.combo / 3));
    $('comboTxt').textContent = '×' + mult;
    $('comboFill').style.width = ((G.combo % 3) / 3 * 100) + '%';
  } else w.classList.add('hidden');
}
function updateProgress() { $('progressFill').style.width = Math.min(100, G.popped / G.target * 100) + '%'; }

function currentMult() {
  let m = Math.min(8, 1 + Math.floor(G.combo / 3));
  if (frenzyOn()) m *= 2;
  return m;
}
function frenzyOn() { return G && performance.now() < G.frenzyUntil; }

/* ---------- spawning ---------- */
function freeHoles() { return [...holesEl.children].filter(h => !h.dataset.busy); }

function spawn() {
  if (!G || G.over || document.hidden) return;
  const free = freeHoles();
  if (!free.length) return;
  const c = G.cfg;
  const hole = pick(free);
  hole.dataset.busy = '1';
  const roll = Math.random();
  let type, svg, cls = '';
  if (roll < c.pPorc) { type = 'porcupine'; svg = ANIMALS.porcupine; cls = 'danger'; }
  else if (roll < c.pPorc + c.pGold) { type = 'golden'; svg = ANIMALS.golden; cls = 'golden'; }
  else if (roll < c.pPorc + c.pGold + c.pStar) { type = 'star'; svg = ANIMALS[pick(NORMAL_ANIMALS)]; cls = 'star'; }
  else { type = 'normal'; svg = ANIMALS[pick(NORMAL_ANIMALS)]; }

  const el = document.createElement('div');
  el.className = 'animal ' + cls;
  el.innerHTML = svg + (type === 'star' ? '<span style="position:absolute;top:-18%;left:0;right:0;text-align:center;font-size:7vmin;line-height:1">⭐</span>' : '');
  hole.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('up')));

  const info = { type, hole, el, dead: false };
  const visT = c.visibleTime * (type === 'golden' || type === 'star' ? 0.75 : 1);
  info.timer = setTimeout(() => escapeAnimal(info), visT);

  el.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    if (info.dead || G.over) return;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (type === 'porcupine') hitPorcupine(info, x, y);
    else popAnimal(info, x, y);
  }, { passive: false });
  G.active.add(info);
}

function removeInfo(info) {
  info.dead = true;
  clearTimeout(info.timer);
  G.active.delete(info);
  delete info.hole.dataset.busy;
  setTimeout(() => info.el.remove(), 400);
}

function popAnimal(info, x, y) {
  removeInfo(info);
  info.el.classList.remove('up'); info.el.classList.add('pop');
  let pts = 0;
  if (info.type === 'golden') {
    pts = 50; sfx.golden();
    burst(x, y, ['#ffd93b', '#fff176', '#ffb347'], 22, 9);
    floatPts(x, y, '+50', 'gold');
  } else if (info.type === 'star') {
    pts = 20 * currentMult(); sfx.star();
    startFrenzy();
    burst(x, y, ['#ff9ff3', '#f368e0', '#ffd93b', '#fff'], 26, 10);
    floatPts(x, y, '+' + pts, 'gold');
  } else {
    G.combo++;
    if (G.combo > 0 && G.combo % 3 === 0) sfx.milestone();
    pts = 10 * currentMult();
    sfx.pop(G.combo);
    burst(x, y, ['#fff', '#ffd93b', '#ff9f1a'], 14, 7);
    floatPts(x, y, '+' + pts);
  }
  G.score += pts; G.levelScore += pts;
  G.popped++;
  updateScore(G.score); updateCombo(); updateProgress();
  if (frenzyOn()) sfx.frenzyTick();
  if (G.popped >= G.target) levelComplete();
}

function escapeAnimal(info) {
  if (info.dead) return;
  removeInfo(info);
  info.el.classList.remove('up'); info.el.classList.add('escape');
  if (info.type !== 'porcupine' && G.combo > 0) {
    G.combo = 0; updateCombo(); sfx.escape();
  }
}

function hitPorcupine(info, x, y) {
  removeInfo(info);
  info.el.classList.remove('up'); info.el.classList.add('escape');
  G.combo = 0;
  const lost = Math.min(25, G.score);
  G.score -= lost;
  sfx.bad();
  document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake');
  burst(x, y, ['#6b4f8e', '#ff5b5b'], 10, 5);
  if (lost) floatPts(x, y, '-' + lost, 'bad');
  updateScore(G.score); updateCombo();
}

/* ---------- frenzy ---------- */
function startFrenzy() {
  G.frenzyUntil = performance.now() + 8000;
  $('vignette').classList.add('frenzy');
  $('frenzyBanner').classList.remove('hidden');
  document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake');
  clearTimeout(G.frenzyTimer);
  G.frenzyTimer = setTimeout(() => {
    $('vignette').classList.remove('frenzy');
    $('frenzyBanner').classList.add('hidden');
  }, 8000);
}

/* ---------- spawn loop ---------- */
function tick() {
  if (!G || G.over) return;
  if (G.active.size < G.cfg.maxConcurrent) spawn();
  let iv = G.cfg.spawnInterval * rnd(0.8, 1.2);
  if (frenzyOn()) iv *= 0.55;
  G.tickTimer = setTimeout(tick, iv);
}

/* ---------- level flow ---------- */
function startLevel(level) {
  buildHoles();
  const c = cfg(level);
  G = { level, cfg: c, target: c.target, score: G ? G.score : 0, levelScore: 0,
        popped: 0, combo: 0, over: false, active: new Set(), frenzyUntil: 0 };
  window.__G = G;
  $('levelBadge').textContent = level;
  updateScore(G.score); updateCombo(); updateProgress();
  $('vignette').classList.remove('frenzy');
  $('frenzyBanner').classList.add('hidden');
  showScreen(null);
  $('hud').classList.remove('hidden');
  $('field').classList.remove('hidden');
  tick();
}

function levelComplete() {
  G.over = true;
  clearTimeout(G.tickTimer);
  for (const info of [...G.active]) { removeInfo(info); info.el.classList.remove('up'); info.el.classList.add('escape'); }
  sfx.fanfare();
  confettiRain();

  const t = G.target;
  const stars = G.levelScore >= t * 24 ? 3 : G.levelScore >= t * 14 ? 2 : 1;
  levelStars[G.level] = Math.max(levelStars[G.level] || 0, stars);
  save.maxLevel = Math.max(save.maxLevel, G.level + 1);
  let isBest = false;
  if (G.score > save.best) { save.best = G.score; isBest = true; }
  persist();

  setTimeout(() => {
    $('doneScore').textContent = G.score;
    $('newBest').classList.toggle('hidden', !isBest);
    const starsEl = $('doneStars').children;
    [...starsEl].forEach(s => s.classList.remove('lit'));
    showScreen('levelDone');
    for (let i = 0; i < stars; i++) {
      setTimeout(() => { starsEl[i].classList.add('lit'); tone(700 + i * 220, 0.25, 'triangle', 0.2); }, 400 + i * 350);
    }
  }, 650);
}

/* ---------- screens ---------- */
const screens = ['startScreen', 'levelIntro', 'levelDone'];
function showScreen(id) {
  screens.forEach(s => $(s).classList.toggle('hidden', s !== id));
  $('hud').classList.toggle('hidden', !!id);
  if (id === 'startScreen') $('field').classList.add('hidden');
  if (id === 'levelDone') $('comboWrap').classList.add('hidden');
}

function showIntro(level) {
  $('introLevelNum').textContent = level;
  $('introTarget').innerHTML = '<span class="tstar">⭐</span><span style="font-size:7vmin;font-weight:900;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.4)">×' + cfg(level).target + '</span>';
  showScreen('levelIntro');
  sfx.click();
}

/* ---------- mute ---------- */
function syncMute() { $('muteBtn').textContent = muted ? '🔇' : '🔊'; $('muteBtn2').textContent = muted ? '🔇' : '🔊'; }
function toggleMute() { muted = !muted; save.muted = muted; persist(); syncMute(); if (!muted) sfx.click(); }
$('muteBtn').addEventListener('click', toggleMute);
$('muteBtn2').addEventListener('click', toggleMute);
syncMute();

/* ---------- start screen ---------- */
(function buildStart() {
  const row = $('peekRow');
  ['bunny', 'cat', 'dog', 'fox', 'panda'].forEach(k => {
    const d = document.createElement('div');
    d.className = 'pk'; d.innerHTML = ANIMALS[k];
    row.appendChild(d);
  });
  $('hintOk').innerHTML = ANIMALS.bunny;
  $('hintNo').innerHTML = ANIMALS.porcupine;
  ['cat', 'bunny', 'fox'].forEach(k => {
    const d = document.createElement('div');
    d.className = 'pk'; d.innerHTML = ANIMALS[k];
    $('doneTitle').appendChild(d);
  });
  /* decorative grass tufts + flowers scattered behind the holes */
  const field = $('field');
  for (let i = 0; i < 14; i++) {
    const t = document.createElement('div');
    t.className = 'tuft';
    const flower = Math.random() < 0.45;
    const s = rnd(10, 22);
    t.style.cssText = `left:${rnd(2, 94)}%; top:${rnd(5, 92)}%; width:${s}px; height:${s}px;` +
      (flower
        ? `border-radius:50%; background:radial-gradient(circle at 50% 50%, #fff 22%, ${pick(['#ff9ff3', '#ffd93b', '#ff8fab', '#c77dff'])} 26%, ${pick(['#f368e0', '#ff9f1a', '#e2607f', '#a55eea'])} 60%); box-shadow:0 0 0 3px rgba(255,255,255,.25);`
        : `border-radius:50% 50% 0 0; background:linear-gradient(#7ccf4e, #4e9e2e); clip-path:polygon(0 100%, 15% 20%, 35% 100%, 50% 5%, 65% 100%, 85% 20%, 100% 100%);`);
    field.appendChild(t);
  }
  if (save.best > 0) { $('bestRow').classList.remove('hidden'); $('bestScore').textContent = save.best; }
})();

$('playBtn').addEventListener('click', () => { ac(); sfx.click(); G = null; showIntro(save.maxLevel); });
$('introGo').addEventListener('click', () => { sfx.click(); startLevel(parseInt($('introLevelNum').textContent, 10)); });
$('nextBtn').addEventListener('click', () => { sfx.click(); showIntro(G.level + 1); });
$('replayBtn').addEventListener('click', () => { sfx.click(); G.score -= G.levelScore; updateScore(G.score); showIntro(G.level); });

/* first interaction unlocks audio */
document.addEventListener('pointerdown', () => { try { ac(); } catch (e) {} }, { once: true });
showScreen('startScreen');
})();
