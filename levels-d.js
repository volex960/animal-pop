/* level mechanics - bubble + space + candy + toys */
(function () {
'use strict';
const AP = window.AP, A = window.ANIMALS, FIELD = document.getElementById('field');
const { rnd, pick, clamp, sfx, item, place, kill, vmin, burst, floatPts, award, hitTarget,
        penalty, breakCombo, addProgress, buildHoles, freeHoles, HOLES, STAGE, DECOR, mult, rect,
        roll, scoreHit, centerOf, add, drop } = AP;
/* level 12 look: kept with the mechanic so it ships in this one file */
(function () {
  const s = document.createElement('style');
  s.textContent = [
    '#towerBase{background:linear-gradient(#ffd166,#f0a63a);border-radius:10px;border:3px solid rgba(255,255,255,.7);overflow:hidden;box-shadow:inset 0 -6px 0 rgba(0,0,0,.15),0 4px 8px rgba(0,0,0,.25);}',
    '#towerBase .face{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;}',
    '#towerBase .face svg{height:88%;width:auto;}',
    '#towerGuide{position:absolute;left:0;top:0;width:0;border-left:3px dashed rgba(255,255,255,.65);z-index:3;pointer-events:none;}',
    '#introPrev .pv.pvblock{background:linear-gradient(#ff9acb,#ff6fb0);border-radius:10px;width:17vmin;height:11vmin;border:3px solid #fff;box-shadow:inset 0 -6px 0 rgba(0,0,0,.15),0 4px 8px rgba(0,0,0,.25);overflow:hidden;}',
    '#introPrev .pv.pvblock svg{width:auto;height:92%;}',
    '#introPrev .pv.pvstack{flex-direction:column;justify-content:flex-end;gap:1vmin;}',
    '#introPrev .pv.pvstack i{display:block;width:17vmin;height:5vmin;border-radius:8px;border:3px solid #fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.15),0 3px 6px rgba(0,0,0,.25);}',
    '#introPrev .pv.pvstack i:first-child{background:#4fa8f0;width:15vmin;}',
    '#introPrev .pv.pvstack i:last-child{background:#ff6fb0;}'
  ].join('');
  document.head.appendChild(s);
})();
/* =========================================================
   9  BUBBLE - swipe through the bubbles
   ========================================================= */
const bubble = {
  build(g) { AP.tufts(8, '#a8e063', '#6fbf3a'); },
  preview() {
    return '<div class="pv"><div class="bubble" style="position:relative;width:100%;height:100%"></div></div><span class="pv-arrow">👆</span>' +
           '<div class="pv"><div class="bubble" style="position:relative;width:100%;height:100%"></div></div>';
  },
  spawn(g) {
    const R = g.r, r = vmin(rnd(4.6, 7.8));
    const el = item(g, 'bubble', '', r * 2);
    const x = rnd(r, R.w - r), dur = rnd(3.6, 5.6) / (1 + g.loop * 0.16);
    const b = add(g, { el, r, x0: x, y: R.h + r, vy: (R.h + r * 2) / dur, t: rnd(0, 6), amp: rnd(r * 0.2, r * 0.9) });
    place(el, x - r, b.y - r);
  },
  popAt(g, p) {
    for (const b of [...g.items]) {
      const dx = p.x - (b.x0 + Math.sin(b.t * 1.3) * b.amp), dy = p.y - b.y;
      if (dx * dx + dy * dy < (b.r * 1.12) * (b.r * 1.12)) {
        drop(g, b, b.el, 220);
        b.el.classList.add('pop');
        const c = AP.toClient(g, p.x, p.y);
        g.combo++;
        hitTarget(10 * mult(), c.x, c.y);
        burst(c.x, c.y, ['#fff', '#bfe8ff', '#7fd0f5'], 12, 6);
        sfx.swoosh();
      }
    }
  },
  down(g, p) { this.popAt(g, p); },
  move(g, p) { this.popAt(g, p); },
  frame(g, dt) {
    for (const b of [...g.items]) {
      b.t += dt;
      b.y -= b.vy * dt;
      const x = b.x0 + Math.sin(b.t * 1.3) * b.amp;
      place(b.el, x - b.r, b.y - b.r);
      if (b.y < -b.r * 2) { drop(g, b, b.el, 0); breakCombo(); }
    }
  }
};

/* =========================================================
   10  CATCH - drag the basket, catch the falling stars
   ========================================================= */
const catchM = {
  build(g) {
    const R = g.r;
    g.bw = Math.min(vmin(22), R.w * 0.3);
    g.bh = g.bw * 0.72;
    g.basketY = R.h - g.bh * 0.92;
    g.basketX = R.w / 2;
    const el = item(g, '', A.basket, g.bw, g.bh);
    el.id = 'basket';
    g.basket = el;
    place(el, g.basketX - g.bw / 2, g.basketY);
  },
  preview() {
    return '<div class="pv" style="width:15vmin">' + A.basket + '</div><span class="pv-arrow">👆</span><div class="pv">' + A.star + '</div>';
  },
  spawn(g) {
    const R = g.r, size = vmin(rnd(11, 15));
    const x = rnd(size, R.w - size);
    const el = item(g, 'falling starfall', A.star, size);
    const dur = rnd(1.9, 2.7) / (1 + g.loop * 0.16);
    const s = add(g, { el, size, x, y: -size, vy: 0, grav: 2 * (R.h * 0.98) / (dur * dur) });
    place(el, x - size / 2, -size);
  },
  down(g, p) { this.track(g, p); },
  move(g, p) { this.track(g, p); },
  track(g, p) {
    g.basketX = clamp(p.x, g.bw / 2, g.r.w - g.bw / 2);
    place(g.basket, g.basketX - g.bw / 2, g.basketY);
  },
  frame(g, dt) {
    for (const s of [...g.items]) {
      s.vy += s.grav * dt; s.y += s.vy * dt;
      place(s.el, s.x - s.size / 2, s.y - s.size / 2, ' rotate(' + (s.y * 0.3) + 'deg)');
      const bottom = s.y + s.size * 0.45;
      if (bottom >= g.basketY && s.y < g.basketY + g.bh && Math.abs(s.x - g.basketX) < g.bw * 0.55) {
        drop(g, s, s.el, 0);
        const c = AP.toClient(g, s.x, g.basketY);
        g.combo++;
        hitTarget(10 * mult(), c.x, c.y);
        burst(c.x, c.y, ['#ffd93b', '#fff176', '#fff'], 16, 8);
        sfx.pop(g.combo);
        g.basket.classList.remove('grab'); void g.basket.offsetWidth; g.basket.classList.add('grab');
      } else if (s.y > g.r.h + s.size) {
        drop(g, s, s.el, 0);
        breakCombo();
      }
    }
  }
};

/* =========================================================
   11  PINATA - tap the gift, goodies fly out
   ========================================================= */
const pinata = {
  build(g) {
    AP.tufts(10, '#ffb3d9', '#f78fc0');
    const rope = document.createElement('div');
    rope.id = 'giftRope';
    STAGE.appendChild(rope);
    const el = document.createElement('div');
    el.id = 'gift';
    el.innerHTML = A.gift;
    STAGE.appendChild(el);
    g.gift = el;
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (g.over) return;
      this.tap(g, ev);
    }, { passive: false });
  },
  preview() {
    return '<div class="pv" style="width:16vmin">' + A.gift + '</div><span class="pv-arrow">👆</span><div class="pv">' + A.candy + '</div>';
  },
  tap(g, ev) {
    const p = centerOf(g.gift);
    g.gift.classList.remove('hit'); void g.gift.offsetWidth; g.gift.classList.add('hit');
    sfx.thud();
    burst(p.x, p.y, ['#ff9ff3', '#ffd93b', '#7ee06a', '#5db9f0'], 10, 7);
    const size = vmin(7);
    const el = item(g, 'candyfly', A.candy, size);
    const cx = g.r.w / 2, cy = g.r.h * 0.44;
    const c = add(g, { el, x: cx, y: cy, vx: rnd(-1, 1) * g.r.w * 0.6, vy: -rnd(0.5, 0.9) * g.r.h, size, t: 0 });
    place(el, cx, cy);
    g.combo++;
    award(10 * mult(), p.x, p.y);
    addProgress(1);
  },
  frame(g, dt) {
    for (const c of [...g.items]) {
      c.t += dt;
      c.vy += g.r.h * 1.1 * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      place(c.el, c.x - c.size / 2, c.y - c.size / 2, ' rotate(' + (c.t * 220) + 'deg)');
      if (c.y > g.r.h + c.size) drop(g, c, c.el, 0);
    }
    if (g.gift) g.gift.style.transform = 'translate(-50%,-50%) rotate(' + Math.sin(performance.now() / 620) * 5 + 'deg)';
  },
  cleanup(g) { if (g.gift) { g.gift.classList.add('burst'); kill(g.gift, 500); } }
};

/* =========================================================
   12  TOWER - tap to drop the block on the tower
   ========================================================= */
const tower = {
  build(g) {
    const R = g.r;
    AP.tufts(10, '#f5c98a', '#d9a15b');
    g.tw = Math.min(R.w * 0.52, vmin(40));
    g.th = Math.min(vmin(12), (R.h * 0.62) / g.cfg.target);
    g.baseY = R.h * 0.9;
    const base = document.createElement('div');
    base.id = 'towerBase';
    base.style.width = g.tw * 1.3 + 'px';
    base.style.height = g.th * 0.8 + 'px';
    base.innerHTML = '<div class="face" style="opacity:.85">' + A[pick(window.NORMAL_ANIMALS)] + '</div>';
    STAGE.appendChild(base);
    const guide = document.createElement('div');
    guide.id = 'towerGuide';
    STAGE.appendChild(guide);
    g.tower = { count: 0, x: R.w * 0.2, dir: 1, speed: R.w * 0.55, cur: null, guide };
    this.next(g);
  },
  preview() {
    return '<div class="pv pvstack"><i></i><i></i></div><span class="pv-arrow">👆</span>' +
           '<div class="pv pvblock">' + A.bunny + '</div>';
  },
  next(g) {
    if (g.over) return;
    const t = g.tower;
    const el = document.createElement('div');
    el.className = 'block';
    el.style.width = g.tw + 'px';
    el.style.height = g.th + 'px';
    el.style.background = pick(['#ff6fb0', '#4fa8f0', '#5ed07a', '#ffc31f', '#b07cf0', '#ff8a4f']);
    el.innerHTML = '<div class="face" style="opacity:.9">' + A[pick(window.NORMAL_ANIMALS)] + '</div>';
    STAGE.appendChild(el);
    t.cur = { el, x: t.x };
    t.x = rnd(g.tw * 0.6, g.r.w - g.tw * 0.6);
    t.dir = Math.random() < 0.5 ? 1 : -1;
    place(el, t.x - g.tw / 2, g.r.h * 0.06);
  },
  down(g) {
    const t = g.tower;
    if (!t || !t.cur || g.over) return;
    const R = g.r, el = t.cur.el;
    const offset = t.cur.x - R.w / 2;
    const clamped = clamp(offset, -g.tw * 0.5, g.tw * 0.5);
    const perfect = Math.abs(offset) < g.tw * 0.14;
    const y = g.baseY - (t.count + 1) * g.th;
    place(el, R.w / 2 + clamped - g.tw / 2, y);
    el.style.transition = 'transform .16s ease-out';
    t.count++;
    sfx.thud();
    const c = centerOf(el);
    if (perfect) { sfx.golden(); burst(c.x, c.y, ['#ffd93b', '#fff'], 14, 8); }
    award(perfect ? 30 : 10, c.x, c.y);
    addProgress(1);
    t.cur = null;
    setTimeout(() => { if (!g.over) this.next(g); }, 260);
  },
  frame(g, dt) {
    const t = g.tower;
    if (!t || !t.cur) return;
    t.cur.x += t.dir * t.speed * dt;
    const lo = g.tw * 0.55, hi = g.r.w - g.tw * 0.55;
    if (t.cur.x < lo) { t.cur.x = lo; t.dir = 1; }
    if (t.cur.x > hi) { t.cur.x = hi; t.dir = -1; }
    place(t.cur.el, t.cur.x - g.tw / 2, g.r.h * 0.06);
    if (t.guide) {
      const top = g.r.h * 0.06 + g.th;
      t.guide.style.left = t.cur.x + 'px';
      t.guide.style.top = top + 'px';
      t.guide.style.height = Math.max(0, g.baseY - t.count * g.th - top) + 'px';
    }
  }
};

window.MECH = Object.assign(window.MECH || {}, { bubble, catch: catchM, pinata, tower });
AP.boot();


window.MECH = Object.assign(window.MECH || {}, { bubble, catch: catchM, pinata, tower });
})();
