/* screens, sound and buttons */
(function () {
'use strict';
const AP = window.AP, A = window.ANIMALS;
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const save = AP.save;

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

/* ---------- mute ---------- */
function syncMute() { $('muteBtn').textContent = muted ? '🔇' : '🔊'; $('muteBtn2').textContent = muted ? '🔇' : '🔊'; }
function toggleMute() { muted = !muted; save.muted = muted; persist(); syncMute(); if (!muted) sfx.click(); }
$('muteBtn').addEventListener('click', toggleMute);
$('muteBtn2').addEventListener('click', toggleMute);
syncMute();

/* ---------- buttons ---------- */
$('playBtn').addEventListener('click', () => { ac(); sfx.click(); AP.goIntro(AP.STARTLV ? AP.STARTLV : save.maxLevel); });
$('introGo').addEventListener('click', () => { sfx.click(); AP.startFromIntro(); });
$('nextBtn').addEventListener('click', () => { sfx.click(); AP.nextLevel(); });
$('replayBtn').addEventListener('click', () => { sfx.click(); AP.replayLevel(); });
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

AP.sfx = sfx;
AP.burst = burst;
AP.floatPts = floatPts;
AP.confettiRain = confettiRain;
})();
