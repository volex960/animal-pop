/* level mechanics - meadow + garden */
(function () {
'use strict';
const AP = window.AP, A = window.ANIMALS, FIELD = document.getElementById('field');
const { rnd, pick, clamp, sfx, item, place, kill, vmin, burst, floatPts, award, hitTarget,
        penalty, breakCombo, addProgress, buildHoles, freeHoles, HOLES, STAGE, DECOR, mult, rect,
        roll, scoreHit, centerOf, add, drop } = AP;
/* =========================================================
   1 / 6  POP - animals pop out of holes; tap them
   ========================================================= */
const pop = {
  build(g, def) {
    buildHoles(def.cols || 3);
    HOLES.classList.remove('hidden');
    AP.tufts(def.theme === 'night' ? 8 : 14, '#7ccf4e', '#4e9e2e');
    if (def.theme === 'night') AP.bushes(4, 74);
  },
  preview() {
    return '<div class="pv">' + A.bunny + '</div><span class="pv-arrow">👆</span>' +
           '<div class="pv" style="filter:drop-shadow(0 0 8px #f55)">' + A.porcupine + '</div><span class="pv-arrow">✖</span>';
  },
  spawn(g) {
    const free = freeHoles(); if (!free.length) return;
    const c = g.cfg, hole = pick(free);
    hole.dataset.busy = '1';
    const type = roll(g, true, true);
    let svg = A[pick(window.NORMAL_ANIMALS)], cls = '';
    if (type === 'hazard') { svg = A.porcupine; cls = 'danger'; }
    else if (type === 'gold') { svg = A.golden; cls = 'golden'; }
    else if (type === 'star') { cls = 'star'; }
    const el = document.createElement('div');
    el.className = 'animal ' + cls;
    el.innerHTML = svg + (type === 'star' ? '<span style="position:absolute;top:-16%;left:0;right:0;text-align:center;font-size:7vmin;line-height:1">⭐</span>' : '');
    if (g.cfg && g.def && g.def.sil) {
      el.classList.add('sil');
      setTimeout(() => el.classList.remove('sil'), c.vis * 0.38);
    }
    hole.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('up')));
    const info = add(g, { type, hole, el, dead: false });
    info.timer = setTimeout(() => {
      if (info.dead) return;
      info.dead = true; clearTimeout(info.timer); g.items.delete(info);
      delete hole.dataset.busy;
      el.classList.remove('up'); el.classList.add('escape');
      kill(el, 400);
      if (type !== 'hazard') breakCombo();
    }, c.vis * (type === 'gold' || type === 'star' ? 0.78 : 1));
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (info.dead || g.over) return;
      const p = centerOf(el);
      info.dead = true; clearTimeout(info.timer); g.items.delete(info);
      delete hole.dataset.busy;
      if (type === 'hazard') {
        el.classList.remove('up'); el.classList.add('escape');
        kill(el, 400);
        penalty(25, p.x, p.y);
        burst(p.x, p.y, ['#6b4f8e', '#ff5b5b'], 10, 5);
      } else {
        el.classList.remove('up'); el.classList.add('pop');
        kill(el, 300);
        scoreHit(g, type, p.x, p.y);
      }
    }, { passive: false });
  }
};

/* =========================================================
   2  FLUTTER - butterflies fly across; tap them
   ========================================================= */
const flutter = {
  build(g) { AP.tufts(10, '#a8e06a', '#6fbf3a'); AP.bushes(3, 76); },
  preview() {
    const b = A.butterflySVG('#ff8fab', '#ffc2d4');
    return '<div class="pv">' + b + '</div><span class="pv-arrow">👆</span><div class="pv" style="filter:drop-shadow(0 0 8px #f55)">' + A.wasp + '</div><span class="pv-arrow">✖</span>';
  },
  spawn(g) {
    const c = g.cfg, R = g.r;
    const hazard = Math.random() < (c.hazard || 0);
    const size = vmin(rnd(12, 17));
    const dir = Math.random() < 0.5 ? 1 : -1;
    const baseY = rnd(size * 0.4, Math.max(size, R.h - size * 1.6));
    const x = dir > 0 ? -size : R.w + size;
    const dur = rnd(4.6, 7.2) / (1 + g.loop * 0.16);
    const el = item(g, 'fly' + (hazard ? ' danger' : ''), hazard ? A.wasp : A.butterflySVG.apply(null, pick(window.BFLY_COLORS)), size);
    const b = add(g, { el, size, x, y: baseY, baseY, dir, speed: (R.w + size * 2) / dur, t: rnd(0, 6), amp: size * rnd(0.25, 0.5), hazard });
    place(el, x - size / 2, baseY);
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (g.over || !g.items.has(b)) return;
      const p = centerOf(el);
      drop(g, b, el, 320);
      el.classList.add('gone');
      if (hazard) { penalty(25, p.x, p.y); burst(p.x, p.y, ['#3b3b48', '#ff5b5b'], 10, 5); }
      else scoreHit(g, 'normal', p.x, p.y);
    }, { passive: false });
  },
  frame(g, dt) {
    for (const b of [...g.items]) {
      b.t += dt;
      b.x += b.dir * b.speed * dt;
      b.y = b.baseY + Math.sin(b.t * 2.3) * b.amp;
      place(b.el, b.x - b.size / 2, b.y - b.size / 2, ' rotate(' + Math.sin(b.t * 2.3) * 8 + 'deg)');
      if (b.x < -b.size * 1.6 || b.x > g.r.w + b.size * 1.6) {
        drop(g, b, b.el, 0);
        if (!b.hazard) breakCombo();
      }
    }
  }
};

window.MECH = Object.assign(window.MECH || {}, { pop, flutter });
})();
