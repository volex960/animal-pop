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
  bonk: combo => { const f = Math.min(300 + combo * 40, 1200); tone(f, 0.1, 'square', 0.12, 0, f * 0.45); tone(f * 1.5, 0.12, 'sine', 0.16, 0.03, f * 2.2); },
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
    target: TEST ? 5 : Math.min(30, 8 + level * 4),
    spawnInterval: Math.max(420, 1000 - level * 60),
    visibleTime: Math.max(820, 1950 - level * 85),
    maxConcurrent: Math.min(4, 2 + Math.floor((level - 1) / 2)),
    pPorc: level < 2 ? 0 : Math.min(0.24, 0.06 + level * 0.02),
    pGold: level < 3 ? 0 : 0.06,
    pStar: level < 4 ? 0 : 0.05
  };
}

/* ---------- worlds ---------- */
const WORLDS = ['meadow', 'street', 'sky', 'night'];
const worldOf = l => WORLDS[Math.floor((l - 1) / 5) % WORLDS.length];
/* difficulty keeps climbing across worlds, with a small dip when a new world starts */
const rampOf = l => ((l - 1) % 5 + 1) + 2 * Math.floor((l - 1) / 5);
function skyCfg(level) {
  const sl = Math.max(1, rampOf(level) - 4);
  return {
    world: 'sky',
    target: TEST ? 5 : Math.min(32, 14 + sl * 3),
    spawnInterval: Math.max(450, 1050 - sl * 55),
    riseTime: Math.max(2.1, 5.0 - sl * 0.22),
    maxConcurrent: Math.min(7, 3 + sl),
    pPorc: Math.min(0.2, 0.07 + sl * 0.015),
    pGold: sl < 2 ? 0 : 0.06,
    pStar: sl < 3 ? 0 : 0.05,
    pWave: sl < 2 ? 0 : Math.min(0.35, 0.12 + sl * 0.03)
  };
}
function streetCfg(level) {
  const sl = Math.max(1, rampOf(level) - 2);
  return {
    world: 'street',
    target: TEST ? 5 : Math.min(32, 16 + sl * 3),
    spawnInterval: Math.max(520, 1250 - sl * 70),
    crossTime: Math.max(1.7, 3.5 - sl * 0.18),
    maxConcurrent: Math.min(4, 2 + Math.floor((sl - 1) / 2)),
    pPorc: Math.min(0.2, 0.08 + sl * 0.015),
    pGold: sl < 2 ? 0 : 0.06,
    pStar: sl < 3 ? 0 : 0.05,
    pPack: sl < 3 ? 0 : Math.min(0.32, 0.1 + sl * 0.04)
  };
}

/* ---------- game state ---------- */
let G = null;
const LV = new URLSearchParams(location.search).get('level');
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
  if (G.world === 'street') return spawnChase();
  if (G.world === 'sky') return spawnBalloon();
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
  if (G.world === 'night') {
    el.classList.add('sil');
    setTimeout(() => el.classList.remove('sil'), c.visibleTime * 0.38);
  }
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


/* ---------- street world: dog chases cat ---------- */
const streetEl = $('street');
const ST = { W: 0, H: 0, S: 80, laneH: 100, lanes: 4 };
function buildStreet() {
  streetEl.innerHTML = '';
  const r = $('field').getBoundingClientRect();
  ST.W = r.width; ST.H = r.height;
  ST.lanes = (innerWidth >= innerHeight || innerWidth > 760) ? 3 : 4;
  ST.laneH = ST.H / ST.lanes;
  ST.S = Math.min(ST.laneH * 0.82, ST.W * 0.24, 112);
  for (let i = 0; i < ST.lanes; i++) {
    const l = document.createElement('div');
    l.className = 'lane';
    l.style.cssText = 'top:' + (i * ST.laneH) + 'px;height:' + ST.laneH + 'px';
    streetEl.appendChild(l);
  }
}
function runnerEl(kind, extra) {
  const w = document.createElement('div');
  w.className = 'runner ' + kind + (extra ? ' ' + extra : '');
  w.style.width = w.style.height = ST.S + 'px';
  const svg = kind === 'dog' ? ANIMALS.dogChase : kind === 'porc' ? ANIMALS.porcupine : (kind === 'gcat' ? ANIMALS.catGold : ANIMALS.catScared);
  w.innerHTML = '<div class="spr">' + svg + '</div><i class="leg l1"></i><i class="leg l2"></i>';
  streetEl.appendChild(w);
  return w;
}
function place(ch, el, p, rot) {
  const x = ch.dir > 0 ? p : ST.W - p;
  el._x = x;
  el.style.transform = 'translate3d(' + (x - ST.S / 2) + 'px,' + (ch.y - ST.S / 2) + 'px,0) rotate(' + (rot || 0) + 'deg)';
}
function spawnChase() {
  const c = G.cfg;
  const used = new Set([...G.active].map(h => h.lane));
  const free = []; for (let i = 0; i < ST.lanes; i++) if (!used.has(i)) free.push(i);
  if (!free.length) return;
  const lane = pick(free), dir = Math.random() < 0.5 ? 1 : -1;
  const roll = Math.random();
  let type;
  if (roll < c.pPorc) type = 'porc';
  else if (roll < c.pPorc + c.pGold) type = 'golden';
  else if (roll < c.pPorc + c.pGold + c.pStar) type = 'star';
  else if (roll < c.pPorc + c.pGold + c.pStar + c.pPack) type = 'pack';
  else type = 'normal';
  const S = ST.S, W = ST.W;
  const ch = { lane, dir, type, y: (lane + 0.5) * ST.laneH, dogs: [], dead: false };
  const startP = W * 0.4;
  const tCross = c.crossTime * (type === 'golden' ? 0.75 : 1);
  const remain = W + S - startP;
  ch.vc = remain / tCross;
  ch.p = startP;
  if (type === 'porc') {
    ch.vc *= 0.7; ch.p = -S * 0.5;
    ch.cat = runnerEl('porc', 'danger');
    ch.cat.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!ch.dead && !G.over) hitHazard(ch); }, { passive: false });
    place(ch, ch.cat, ch.p, 0);
  } else {
    ch.cat = runnerEl(type === 'golden' ? 'gcat' : 'cat', type === 'golden' ? 'golden' : '');
    ch.cat.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!ch.dead && !G.over) scareCat(ch); }, { passive: false });
    const gap0 = S * 1.8, catchD = S * 0.6, tCatch = tCross * 0.72;
    const vd = ch.vc + (gap0 - catchD) / tCatch;
    const n = type === 'pack' ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const d = { p: startP - gap0 - i * S * 1.05, v: vd * (i ? 0.97 : 1), dead: false };
      d.el = runnerEl('dog', (type === 'star' && i === 0 ? 'star' : '') + (i ? ' second' : ''));
      if (type === 'star' && i === 0) d.el.insertAdjacentHTML('beforeend', '<b class="starTag">⭐</b>');
      d.el.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!ch.dead && !d.dead && !G.over) bonkDog(ch, d); }, { passive: false });
      ch.dogs.push(d);
      place(ch, d.el, d.p, 0);
    }
    place(ch, ch.cat, ch.p, 0);
  }
  ch.cat.style.opacity = 1;
  G.active.add(ch);
}
function endChase(ch, delay) {
  if (ch.dead) return;
  ch.dead = true; G.active.delete(ch);
  setTimeout(() => { ch.cat.remove(); ch.dogs.forEach(d => d.el.remove()); }, delay || 0);
}
function bonkDog(ch, d) {
  d.dead = true;
  d.el.classList.add('bonk');
  const x = d.el._x, y = ch.y;
  let pts;
  const lead = ch.dogs.filter(o => !o.dead).length === 0;
  const close = (ch.p - d.p) < ST.S * 1.15;
  if (ch.type === 'golden' && lead) { pts = 50; sfx.golden(); burst(x, y, ['#ffd93b', '#fff176', '#ffb347'], 22, 9); floatPts(x, y, '+50', 'gold'); }
  else if (ch.type === 'star' && d.el.classList.contains('star')) {
    pts = 20 * currentMult(); sfx.star(); startFrenzy();
    burst(x, y, ['#ff9ff3', '#f368e0', '#ffd93b', '#fff'], 26, 10); floatPts(x, y, '+' + pts, 'gold');
  } else {
    G.combo++;
    if (G.combo % 3 === 0) sfx.milestone();
    pts = (10 + (close ? 10 : 0)) * currentMult();
    sfx.bonk(G.combo);
    burst(x, y, ['#fff', '#ffd93b', '#ff9f1a'], 14, 7);
    floatPts(x, y, (close ? '⚡' : '') + '+' + pts);
  }
  if (pts) { G.score += pts; G.levelScore += pts; }
  if (lead) {
    ch.saved = true;
    ch.cat.classList.add('safe');
    G.popped++;
    updateProgress();
    G.combo = ch.type === 'golden' || ch.type === 'star' ? G.combo : G.combo;
  }
  updateScore(G.score); updateCombo();
  setTimeout(() => d.el.remove(), 600);
  if (G.popped >= G.target) levelComplete();
}
function scareCat(ch) {
  if (ch.scared) return;
  ch.scared = true;
  G.combo = 0;
  const lost = Math.min(15, G.score);
  G.score -= lost;
  sfx.bad();
  ch.cat.classList.add('scared');
  const x = ch.cat._x;
  if (lost) floatPts(x, ch.y, '-' + lost, 'bad');
  burst(x, ch.y, ['#ff5b5b', '#ffd93b'], 8, 5);
  updateScore(G.score); updateCombo();
}
function hitHazard(ch) {
  ch.dead = true; G.active.delete(ch);
  const x = ch.cat._x;
  ch.cat.classList.add('bonk');
  G.combo = 0;
  const lost = Math.min(25, G.score);
  G.score -= lost;
  sfx.bad();
  document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake');
  burst(x, ch.y, ['#6b4f8e', '#ff5b5b'], 10, 5);
  if (lost) floatPts(x, ch.y, '-' + lost, 'bad');
  updateScore(G.score); updateCombo();
  setTimeout(() => ch.cat.remove(), 500);
}
function catchCat(ch) {
  ch.caught = true;
  G.combo = 0; updateCombo();
  sfx.escape();
  ch.cat.classList.add('caught');
  ch.dogs.forEach(d => { if (!d.dead) d.el.classList.add('gotit'); });
  floatPts(ch.cat._x, ch.y, '💦', 'bad');
  endChase(ch, 700);
}
function runStreet(g) {
  let last = performance.now();
  (function frame(ts) {
    if (G !== g || g.over) return;
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    const W = ST.W, S = ST.S;
    for (const ch of [...g.active]) {
      if (ch.dead) continue;
      const mul = 1;
      ch.p += ch.vc * dt * mul;
      if (!ch.caught) place(ch, ch.cat, ch.p, ch.dir * (ch.type === 'porc' ? 0 : 6));
      let leadGap = Infinity;
      for (const d of ch.dogs) {
        if (d.dead) continue;
        d.p += d.v * dt;
        const gap = ch.p - d.p;
        if (gap < leadGap) leadGap = gap;
        place(ch, d.el, d.p, ch.dir * 8);
      }
      if (ch.dogs.length && !ch.saved) {
        const danger = leadGap < S * 1.05;
        ch.dogs.forEach(d => d.el.classList.toggle('hot', danger && !d.dead));
        if (leadGap <= S * 0.6) { catchCat(ch); continue; }
      }
      if (ch.p > W + S) endChase(ch, 0);
    }
    requestAnimationFrame(frame);
  })(last);
}
function clearStreet() { for (const ch of [...G.active]) { ch.dead = true; if (ch.el) ch.el.remove(); } G.active.clear(); streetEl.querySelectorAll('.runner').forEach(e => e.classList.add('leave')); }


/* ---------- sky world: balloons rise, pop them before they float away ---------- */
function balloonSVG(kind) {
  const col = { normal: pick(['#ff6b9d', '#5db9f0', '#7ee06a', '#c77dff', '#ff9f1a']), golden: '#ffd93b', star: '#ff9ff3', porc: '#5b3f80' }[kind];
  const animal = kind === 'porc' ? ANIMALS.porcupine : kind === 'golden' ? ANIMALS.golden : ANIMALS[pick(NORMAL_ANIMALS)];
  const inner = animal.replace('<svg viewBox="0 0 100 100">', '<svg x="19" y="15" width="62" height="62" viewBox="0 0 100 100">');
  return '<svg viewBox="0 0 100 140"><path d="M50 96 q-4 12 4 20 q6 8 -2 22" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/>' +
    '<ellipse cx="50" cy="48" rx="42" ry="48" fill="' + col + '"/><path d="M44 94 L56 94 L50 102 Z" fill="' + col + '"/>' +
    '<ellipse cx="50" cy="48" rx="42" ry="48" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3"/>' +
    '<ellipse cx="30" cy="26" rx="8" ry="14" fill="#fff" opacity=".35" transform="rotate(25 30 26)"/>' + inner + '</svg>';
}
function buildSky() {
  streetEl.innerHTML = '';
  const r = $('field').getBoundingClientRect();
  ST.W = r.width; ST.H = r.height;
  ST.B = Math.min(ST.W * 0.24, ST.H * 0.16, 104);
  ST.cols = ST.W > 700 ? 8 : 4;
}
function spawnBalloon(forceCol) {
  const c = G.cfg, B = ST.B, W = ST.W, H = ST.H;
  const roll = Math.random();
  let type;
  if (roll < c.pPorc) type = 'porc';
  else if (roll < c.pPorc + c.pGold) type = 'golden';
  else if (roll < c.pPorc + c.pGold + c.pStar) type = 'star';
  else type = 'normal';
  const colW = (W - B) / (ST.cols - 1);
  const col = forceCol !== undefined ? forceCol : Math.floor(Math.random() * ST.cols);
  const el = document.createElement('div');
  el.className = 'balloon ' + (type === 'porc' ? 'danger' : type === 'golden' ? 'golden' : type === 'star' ? 'star' : '');
  el.style.width = B + 'px'; el.style.height = B * 1.4 + 'px';
  el.innerHTML = balloonSVG(type) + (type === 'star' ? '<b class="starTag">⭐</b>' : '');
  streetEl.appendChild(el);
  const rise = c.riseTime * (type === 'golden' || type === 'star' ? 0.8 : 1) * rnd(0.85, 1.15);
  const b = { type, el, dead: false, t: 0, x: B / 2 + col * colW, vy: (H + B * 1.6) / rise, amp: rnd(0.1, 0.32) * B, freq: rnd(1.5, 3.2), ph: rnd(0, 6.28), lane: -1 };
  el.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    if (b.dead || G.over) return;
    popBalloon(b);
  }, { passive: false });
  G.active.add(b);
  placeBalloon(b);
}
function placeBalloon(b) {
  const B = ST.B;
  b.cx = b.x + Math.sin(b.t * b.freq + b.ph) * b.amp;
  b.cy = ST.H + B * 0.8 - b.vy * b.t;
  b.el.style.transform = 'translate3d(' + (b.cx - B / 2) + 'px,' + (b.cy - B * 0.7) + 'px,0) rotate(' + Math.cos(b.t * b.freq + b.ph) * 6 + 'deg)';
}
function popBalloon(b) {
  b.dead = true; G.active.delete(b);
  b.el.classList.add('bpop');
  const r = b.el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.4;
  setTimeout(() => b.el.remove(), 300);
  if (b.type === 'porc') {
    G.combo = 0;
    const lost = Math.min(25, G.score); G.score -= lost; sfx.bad();
    document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake');
    burst(x, y, ['#6b4f8e', '#ff5b5b'], 10, 5);
    if (lost) floatPts(x, y, '-' + lost, 'bad');
    updateScore(G.score); updateCombo();
    return;
  }
  let pts;
  if (b.type === 'golden') { pts = 50; sfx.golden(); burst(x, y, ['#ffd93b', '#fff176', '#ffb347'], 22, 9); floatPts(x, y, '+50', 'gold'); }
  else if (b.type === 'star') { pts = 20 * currentMult(); sfx.star(); startFrenzy(); burst(x, y, ['#ff9ff3', '#f368e0', '#ffd93b', '#fff'], 26, 10); floatPts(x, y, '+' + pts, 'gold'); }
  else {
    G.combo++;
    if (G.combo % 3 === 0) sfx.milestone();
    pts = 10 * currentMult(); sfx.pop(G.combo);
    burst(x, y, ['#fff', '#ffd93b', '#ff9f1a'], 14, 7); floatPts(x, y, '+' + pts);
  }
  G.score += pts; G.levelScore += pts; G.popped++;
  updateScore(G.score); updateCombo(); updateProgress();
  if (G.popped >= G.target) levelComplete();
}
function runSky(g) {
  let last = performance.now();
  (function frame(ts) {
    if (G !== g || g.over) return;
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    for (const b of [...g.active]) {
      if (b.dead) continue;
      b.t += dt;
      placeBalloon(b);
      if (b.cy < -ST.B * 0.8) {
        b.dead = true; g.active.delete(b); b.el.remove();
        if (b.type !== 'porc' && g.combo > 0) { g.combo = 0; updateCombo(); sfx.escape(); }
      }
    }
    requestAnimationFrame(frame);
  })(last);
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
  if (G.active.size < G.cfg.maxConcurrent) {
    if (G.world === 'sky' && Math.random() < G.cfg.pWave && G.active.size + 3 <= G.cfg.maxConcurrent + 1) {
      const c0 = Math.floor(Math.random() * (ST.cols - 2));
      [0, 1, 2].forEach(i => setTimeout(() => { if (G && !G.over && G.world === 'sky') spawnBalloon(c0 + i); }, i * 130));
    } else spawn();
  }
  let iv = G.cfg.spawnInterval * rnd(0.8, 1.2);
  if (frenzyOn()) iv *= 0.55;
  G.tickTimer = setTimeout(tick, iv);
}

/* ---------- level flow ---------- */
function startLevel(level) {
  const world = worldOf(level);
  const street = world === 'street', sky = world === 'sky';
  $('field').classList.remove('hidden');
  if (street) buildStreet(); else if (sky) buildSky(); else buildHoles();
  WORLDS.forEach(w => document.body.classList.toggle(w, w === world));
  const free = street || sky;
  holesEl.classList.toggle('hidden', free);
  streetEl.classList.toggle('hidden', !free);
  streetEl.className = free ? 'w-' + world : 'hidden';
  const c = street ? streetCfg(level) : sky ? skyCfg(level) : cfg(rampOf(level));
  G = { level, world, cfg: c, target: c.target, score: G ? G.score : 0, levelScore: 0,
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
  if (street) runStreet(G);
  if (sky) runSky(G);
}

function levelComplete() {
  G.over = true;
  clearTimeout(G.tickTimer);
  if (G.world === 'street' || G.world === 'sky') clearStreet();
  else for (const info of [...G.active]) { removeInfo(info); info.el.classList.remove('up'); info.el.classList.add('escape'); }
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
  const w = worldOf(level);
  $('levelIntro').className = 'overlay w-' + w;
  const pv = { meadow: '<div class="pv">' + ANIMALS.bunny + '</div><span class="pv-arrow">👆</span><div class="pv">' + ANIMALS.golden + '</div>',
    street: '<div class="pv">' + ANIMALS.dogChase + '</div><span class="pv-arrow">👆</span><div class="pv">' + ANIMALS.catScared + '</div>',
    sky: '<div class="pv" style="width:14vmin">' + balloonSVG('normal') + '</div><span class="pv-arrow">👆</span><div class="pv" style="width:14vmin">' + balloonSVG('golden') + '</div>',
    night: '<span class="pv-arrow">🌙</span><div class="pv silh">' + ANIMALS.fox + '</div><span class="pv-arrow">👆</span><div class="pv silh">' + ANIMALS.panda + '</div>' }[w];
  $('introPrev').innerHTML = pv;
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

$('playBtn').addEventListener('click', () => { ac(); sfx.click(); G = null; showIntro(TEST && LV ? parseInt(LV, 10) : save.maxLevel); });
$('introGo').addEventListener('click', () => { sfx.click(); startLevel(parseInt($('introLevelNum').textContent, 10)); });
$('nextBtn').addEventListener('click', () => { sfx.click(); showIntro(G.level + 1); });
$('replayBtn').addEventListener('click', () => { sfx.click(); G.score -= G.levelScore; updateScore(G.score); showIntro(G.level); });

/* first interaction unlocks audio */
document.addEventListener('pointerdown', () => { try { ac(); } catch (e) {} }, { once: true });
showScreen('startScreen');
})();
