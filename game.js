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
function breakCombo() { if (G.combo > 0) { G.combo = 0; updateCombo(); AP.sfx.escape(); } }
function shake() { document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); }

function award(pts, x, y, kind) {
  G.score += pts; G.levelScore += pts;
  if (kind === 'gold') { AP.sfx.golden(); AP.burst(x, y, ['#ffd93b', '#fff176', '#ffb347'], 22, 9); AP.floatPts(x, y, '+' + pts, 'gold'); }
  else if (kind === 'star') { AP.sfx.star(); startFrenzy(); AP.burst(x, y, ['#ff9ff3', '#f368e0', '#ffd93b', '#fff'], 26, 10); AP.floatPts(x, y, '+' + pts, 'gold'); }
  else { AP.sfx.pop(G.combo); AP.burst(x, y, ['#fff', '#ffd93b', '#ff9f1a'], 14, 7); AP.floatPts(x, y, '+' + pts); }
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
  if (!silent) AP.sfx.bad();
  if (lost) AP.floatPts(x, y, '-' + lost, 'bad');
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
  AP.sfx.fanfare();
  AP.confettiRain();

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
  AP.sfx.click();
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

AP.boot = function () {
  showScreen('startScreen');
  document.body.className = 't-meadow';
};
AP.STARTLV = STARTLV;
AP.startLevel = startLevel;
AP.showIntro = showIntro;
AP.showScreen = showScreen;
AP.goIntro = function (lv) { G = null; showIntro(lv); };
AP.nextLevel = function () { showIntro(G.level + 1); };
AP.replayLevel = function () { G.score -= G.levelScore; showIntro(G.level); };
AP.startFromIntro = function () { startLevel(parseInt($('introLevelNum').textContent, 10)); };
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
