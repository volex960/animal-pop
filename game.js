/* ===========================================================
   حفلة الحيوانات - engine
   Every level has its own mechanic and its own look.
   =========================================================== */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const A = window.ANIMALS;
const AP = window.AP = { $, rnd, pick, clamp, A };

/* ---------- save ---------- */
const SAVE_KEY = 'animalpop.v1';
let save = { best: 0, maxLevel: 1, muted: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }

/* ---------- audio: all synthesized, unlocks on first tap ---------- */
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
  swoosh: () => tone(900, 0.1, 'sine', 0.14, 0, 1600),
  golden: () => { [880, 1108, 1318, 1760].forEach((f, i) => tone(f, 0.12, 'triangle', 0.15, i * 0.06)); },
  star: () => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.14, 'square', 0.08, i * 0.05)); },
  bad: () => { tone(220, 0.25, 'sawtooth', 0.14, 0, 110); tone(160, 0.3, 'square', 0.08, 0.05, 90); },
  bonk: combo => { const f = Math.min(300 + combo * 40, 1200); tone(f, 0.1, 'square', 0.12, 0, f * 0.45); tone(f * 1.5, 0.12, 'sine', 0.16, 0.03, f * 2.2); },
  escape: () => tone(500, 0.12, 'sine', 0.05, 0, 300),
  milestone: () => { [784, 1046].forEach((f, i) => tone(f, 0.1, 'triangle', 0.14, i * 0.07)); },
  fanfare: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, i * 0.13)); },
  frenzyTick: () => tone(rnd(1000, 1800), 0.06, 'square', 0.04),
  thud: () => tone(120, 0.16, 'square', 0.12, 0, 70),
  splash: () => tone(420, 0.14, 'sine', 0.1, 0, 180)
};

/* ---------- particles ---------- */
const fx = $('fx'), ctx = fx.getContext('2d');
let parts = [];
function sizeFx() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
addEventListener('resize', () => { sizeFx(); });
sizeFx();
function burst(x, y, colors, n, speed) {
  for (let i = 0; i < (n || 14); i++) {
    const a = rnd(0, Math.PI * 2), s = rnd(2, speed || 7);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, g: 0.25, r: rnd(3, 7), c: pick(colors), life: rnd(28, 46), shape: Math.random() < 0.4 ? 'star' : 'dot' });
  }
}
function confettiRain() {
  for (let i = 0; i < 120; i++) {
    parts.push({ x: rnd(0, innerWidth), y: rnd(-innerHeight * 0.4, -10), vx: rnd(-1.2, 1.2), vy: rnd(2, 5.5), g: 0.02,
      r: rnd(4, 9), c: pick(['#ffd93b', '#ff6b9d', '#7ee06a', '#5db9f0', '#c77dff', '#ff9f1a']), life: rnd(140, 240), shape: 'rect', spin: rnd(0, 6), vs: rnd(-0.15, 0.15) });
  }
}
function drawStar(x, y, r, c) {
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
(function fxLoop() {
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
  requestAnimationFrame(fxLoop);
})();

function floatPts(cx, cy, txt, cls) {
  const d = document.createElement('div');
  d.className = 'float-pts' + (cls ? ' ' + cls : '');
  d.textContent = txt;
  d.style.left = (cx - 30) + 'px'; d.style.top = (cy - 20) + 'px';
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 850);
}

/* ---------- geometry ---------- */
const FIELD = $('field'), STAGE = $('stage'), HOLES = $('holes'), DECOR = $('decor');
function rect() { const r = FIELD.getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, t: r.top }; }
function vmin(n) { return n * Math.min(innerWidth, innerHeight) / 100; }
function toClient(g, x, y) { return { x: g.r.l + x, y: g.r.t + y }; }

/* ---------- game state ---------- */
let G = null;
const TEST = new URLSearchParams(location.search).has('test');
const STARTLV = parseInt(new URLSearchParams(location.search).get('level') || '0', 10);
const levelStars = {};

function frenzyOn() { return G && performance.now() < G.frenzyUntil; }
function mult() { let m = Math.min(8, 1 + Math.floor(G.combo / 3)); if (frenzyOn()) m *= 2; return m; }
function updateScore() {
  $('score').textContent = G.score;
  const s = $('score'); s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump');
}
function updateCombo() {
  const w = $('comboWrap');
  if (G.combo >= 3) {
    w.classList.remove('hidden');
    $('comboTxt').textContent = '×' + mult();
    $('comboFill').style.width = ((G.combo % 3) / 3 * 100) + '%';
  } else w.classList.add('hidden');
}
function updateProgress() { $('progressFill').style.width = Math.min(100, G.popped / G.target * 100) + '%'; }
function breakCombo() { if (G.combo > 0) { G.combo = 0; updateCombo(); sfx.escape(); } }
function shake() { document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); }

function award(pts, x, y, kind) {
  G.score += pts; G.levelScore += pts;
  if (kind === 'gold') { sfx.golden(); burst(x, y, ['#ffd93b', '#fff176', '#ffb347'], 22, 9); floatPts(x, y, '+' + pts, 'gold'); }
  else if (kind === 'star') { sfx.star(); startFrenzy(); burst(x, y, ['#ff9ff3', '#f368e0', '#ffd93b', '#fff'], 26, 10); floatPts(x, y, '+' + pts, 'gold'); }
  else { sfx.pop(G.combo); burst(x, y, ['#fff', '#ffd93b', '#ff9f1a'], 14, 7); floatPts(x, y, '+' + pts); }
  updateScore(); updateCombo();
}
function hitTarget(pts, x, y, kind) { award(pts, x, y, kind); addProgress(1); }
function addProgress(n) {
  G.popped += (n || 1);
  updateProgress();
  if (G.popped >= G.target) levelComplete();
}
function penalty(n, x, y, silent) {
  breakCombo();
  const lost = Math.min(n, G.score);
  G.score -= lost;
  if (!silent) sfx.bad();
  if (lost) floatPts(x, y, '-' + lost, 'bad');
  shake();
  updateScore(); updateCombo();
}

function startFrenzy() {
  G.frenzyUntil = performance.now() + 8000;
  $('vignette').classList.add('frenzy');
  $('frenzyBanner').classList.remove('hidden');
  shake();
  clearTimeout(G.frenzyTimer);
  G.frenzyTimer = setTimeout(() => {
    $('vignette').classList.remove('frenzy');
    $('frenzyBanner').classList.add('hidden');
  }, 8000);
}

/* ---------- decor ---------- */
function clearDecor() { DECOR.innerHTML = ''; }
function addStars() {
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i');
    const z = rnd(1.2, 3.2);
    s.style.cssText = `left:${rnd(1, 98)}%; top:${rnd(1, 80)}%; width:${z}px; height:${z}px; animation-delay:${rnd(0, 2.4)}s`;
    $('stars').appendChild(s);
  }
}
function tufts(n, colorA, colorB) {
  for (let i = 0; i < n; i++) {
    const t = document.createElement('div');
    t.className = 'tuft';
    const flower = Math.random() < 0.4, s = rnd(10, 22);
    t.style.cssText = `left:${rnd(2, 94)}%; top:${rnd(6, 92)}%; width:${s}px; height:${s}px;` +
      (flower ? `border-radius:50%; background:radial-gradient(circle at 50% 50%, #fff 22%, ${pick(['#ff9ff3', '#ffd93b', '#ff8fab', '#c77dff'])} 26%, ${pick(['#f368e0', '#ff9f1a', '#e2607f', '#a55eea'])} 60%); box-shadow:0 0 0 3px rgba(255,255,255,.25);`
              : `border-radius:50% 50% 0 0; background:linear-gradient(${colorA}, ${colorB}); clip-path:polygon(0 100%, 15% 20%, 35% 100%, 50% 5%, 65% 100%, 85% 20%, 100% 100%);`);
    DECOR.appendChild(t);
  }
}
function trees(n) {
  for (let i = 0; i < n; i++) {
    const s = rnd(16, 30);
    const d = document.createElement('div');
    d.className = 'tree trunk';
    d.style.cssText = `left:${rnd(0, 88)}%; top:${rnd(-8, 6)}%; width:${s}vmin; height:${s * 0.8}vmin;`;
    DECOR.appendChild(d);
  }
}
function bushes(n, top) {
  for (let i = 0; i < n; i++) {
    const s = rnd(14, 26);
    const d = document.createElement('div');
    d.className = 'bush';
    d.style.cssText = `left:${rnd(-4, 92)}%; top:${top === undefined ? rnd(40, 82) : top}%; width:${s}vmin; height:${s * 0.7}vmin;`;
    DECOR.appendChild(d);
  }
}

/* ---------- holes ---------- */
function holeCount() { return (innerWidth >= innerHeight || innerWidth > 760) ? 12 : 9; }
function buildHoles(cols) {
  const n = cols === 4 ? 12 : holeCount();
  HOLES.className = n === 12 ? 'cols4' : 'cols3';
  HOLES.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div');
    h.className = 'hole';
    h.innerHTML = '<div class="grass"></div><div class="pit"></div>';
    HOLES.appendChild(h);
  }
}
function freeHoles() { return [...HOLES.children].filter(h => !h.dataset.busy); }

/* ---------- generic item helpers ---------- */
function item(g, cls, html, w, h) {
  const el = document.createElement('div');
  el.className = cls;
  if (html) el.innerHTML = html;
  if (w) { el.style.width = w + 'px'; el.style.height = (h || w) + 'px'; }
  STAGE.appendChild(el);
  return el;
}
function place(el, x, y, extra) {
  el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)' + (extra || '');
}
function kill(el, delay) { setTimeout(() => el.remove(), delay || 0); }

/* ---------- level config ---------- */
function levelInfo(n) {
  const list = window.LEVELS;
  const idx = (n - 1) % list.length;
  return { def: list[idx], loop: Math.floor((n - 1) / list.length), mech: list[idx].mech };
}
function tune(g, base) {
  const k = 1 + g.loop * 0.16;               // later loops: faster, more hazards, more targets
  const c = { target: TEST ? 5 : Math.round(base.target * (1 + g.loop * 0.12)), interval: Math.max(380, base.interval / k),
    max: base.max || 3, hazard: Math.min(0.28, (base.hazard || 0) + g.loop * 0.02) };
  if (base.vis) c.vis = Math.max(760, base.vis / k);
  if (base.speed) c.speed = base.speed * k;
  return c;
}

/* ---------- flow ---------- */
function startLevel(level) {
  const info = levelInfo(level);
  const def = info.def;
  showScreen(null);
  $('field').classList.remove('hidden');
  const r = rect();
  G = { level, mech: def.mech, theme: def.theme, def, loop: info.loop, r,
        score: G ? G.score : 0, levelScore: 0, popped: 0, combo: 0, over: false,
        items: new Set(), frenzyUntil: 0, pointers: new Map(), basketX: r.w / 2 };
  G.cfg = tune(G, def);
  G.target = G.cfg.target;
  window.__G = G;

  document.body.className = 't-' + def.theme;
  $('stars').innerHTML = '';
  if (def.theme === 'night' || def.theme === 'space') addStars();
  clearDecor();
  STAGE.innerHTML = '';
  HOLES.innerHTML = '';
  HOLES.style.cssText = '';
  HOLES.classList.add('hidden');
  const oldCard = document.getElementById('matchCard');
  if (oldCard) oldCard.remove();
  $('waterline').classList.add('hidden');
  $('levelBadge').textContent = level;
  $('field').classList.remove('hidden');
  $('vignette').classList.remove('frenzy');
  $('frenzyBanner').classList.add('hidden');
  showScreen(null);
  $('hud').classList.remove('hidden');

  const M = window.MECH[def.mech];
  if (M.build) M.build(G, def);
  updateScore(); updateCombo(); updateProgress();
  runFrames(G);
  scheduleSpawn(G);
}

function scheduleSpawn(g) {
  if (!g || g.over) return;
  const M = window.MECH[g.mech];
  if (M.spawn && g.items.size < g.cfg.max) M.spawn(g);
  let iv = g.cfg.interval * rnd(0.82, 1.18);
  if (frenzyOn()) iv *= 0.55;
  g.tickTimer = setTimeout(() => scheduleSpawn(g), iv);
}
function runFrames(g) {
  let last = performance.now();
  (function frame(ts) {
    if (G !== g || g.over) return;
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    const M = window.MECH[g.mech];
    if (M.frame) M.frame(g, dt);
    requestAnimationFrame(frame);
  })(last);
}

function levelComplete() {
  if (!G || G.over) return;
  G.over = true;
  clearTimeout(G.tickTimer);
  const M = window.MECH[G.mech];
  if (M.cleanup) M.cleanup(G);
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
  }, 700);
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
  const info = levelInfo(level);
  $('introLevelNum').textContent = level;
  $('levelIntro').className = 'overlay t-' + info.def.theme;
  document.body.className = 't-' + info.def.theme;
  const M = window.MECH[info.def.mech];
  $('introPrev').innerHTML = M.preview ? M.preview(info.def) : '';
  $('introTarget').innerHTML = '<span class="tstar">⭐</span><span style="font-size:7vmin;font-weight:900;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.4)">×' + (TEST ? 5 : Math.round(info.def.target * (1 + info.loop * 0.12))) + '</span>';
  showScreen('levelIntro');
  sfx.click();
}

/* ---------- input plumbing ---------- */
function fieldPoint(ev) { const r = FIELD.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
function onDown(ev) {
  if (!G || G.over) return;
  const p = fieldPoint(ev);
  G.pointers.set(ev.pointerId, p);
  const M = window.MECH[G.mech];
  if (M.down) M.down(G, p, ev);
}
function onMove(ev) {
  if (!G || G.over) return;
  if (!G.pointers.has(ev.pointerId)) return;
  const p = fieldPoint(ev);
  G.pointers.set(ev.pointerId, p);
  const M = window.MECH[G.mech];
  if (M.move) M.move(G, p, ev);
}
function onUp(ev) {
  if (!G) return;
  G.pointers.delete(ev.pointerId);
  const M = window.MECH[G.mech];
  if (M.up) M.up(G, ev);
}
FIELD.addEventListener('pointerdown', onDown, { passive: false });
FIELD.addEventListener('pointermove', onMove, { passive: false });
FIELD.addEventListener('pointerup', onUp);
FIELD.addEventListener('pointercancel', onUp);
FIELD.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- mute ---------- */
function syncMute() { $('muteBtn').textContent = muted ? '🔇' : '🔊'; $('muteBtn2').textContent = muted ? '🔇' : '🔊'; }
function toggleMute() { muted = !muted; save.muted = muted; persist(); syncMute(); if (!muted) sfx.click(); }
$('muteBtn').addEventListener('click', toggleMute);
$('muteBtn2').addEventListener('click', toggleMute);
syncMute();

/* ---------- buttons ---------- */
$('playBtn').addEventListener('click', () => { ac(); sfx.click(); G = null; showIntro(STARTLV ? STARTLV : save.maxLevel); });
$('introGo').addEventListener('click', () => { sfx.click(); startLevel(parseInt($('introLevelNum').textContent, 10)); });
$('nextBtn').addEventListener('click', () => { sfx.click(); showIntro(G.level + 1); });
$('replayBtn').addEventListener('click', () => { sfx.click(); G.score -= G.levelScore; showIntro(G.level); });
document.addEventListener('pointerdown', () => { try { ac(); } catch (e) {} }, { once: true });

/* ---------- start screen art ---------- */
(function buildStart() {
  const row = $('peekRow');
  ['bunny', 'cat', 'dog', 'fox', 'panda'].forEach(k => {
    const d = document.createElement('div'); d.className = 'pk'; d.innerHTML = A[k]; row.appendChild(d);
  });
  $('hintOk').innerHTML = A.bunny;
  $('hintNo').innerHTML = A.porcupine;
  ['cat', 'bunny', 'fox'].forEach(k => {
    const d = document.createElement('div'); d.className = 'pk'; d.innerHTML = A[k];
    $('doneTitle').appendChild(d);
  });
  if (save.best > 0) { $('bestRow').classList.remove('hidden'); $('bestScore').textContent = save.best; }
})();

AP.boot = function () {
  showScreen('startScreen');
  document.body.className = 't-meadow';
};
AP.startLevel = startLevel;
AP.sfx = sfx;
AP.vmin = vmin;
AP.item = item;
AP.place = place;
AP.kill = kill;
AP.rect = rect;
AP.toClient = toClient;
AP.updateScore = updateScore;
AP.updateCombo = updateCombo;
AP.updateProgress = updateProgress;
AP.addProgress = addProgress;
AP.award = award;
AP.hitTarget = hitTarget;
AP.penalty = penalty;
AP.breakCombo = breakCombo;
AP.frenzyOn = frenzyOn;
AP.mult = mult;
AP.shake = shake;
AP.floatPts = floatPts;
AP.burst = burst;
AP.buildHoles = buildHoles;
AP.freeHoles = freeHoles;
AP.HOLES = HOLES;
AP.STAGE = STAGE;
AP.DECOR = DECOR;
AP.tufts = tufts;
AP.trees = trees;
AP.bushes = bushes;
AP.clearDecor = clearDecor;
AP.save = save;
AP.persist = persist;
AP.TEST = TEST;
})();
