/* level mechanics - pond + night + orchard + forest */
(function () {
'use strict';
const AP = window.AP, A = window.ANIMALS, FIELD = document.getElementById('field');
const { rnd, pick, clamp, sfx, item, place, kill, vmin, burst, floatPts, award, hitTarget,
        penalty, breakCombo, addProgress, buildHoles, freeHoles, HOLES, STAGE, DECOR, mult, rect,
        roll, scoreHit, centerOf, add, drop } = AP;
/* =========================================================
   5  LEAP - fish jump out of the pond; tap them in the air
   ========================================================= */
const leap = {
  build(g) {
    document.getElementById('waterline').classList.remove('hidden');
    AP.tufts(6, '#7ccf4e', '#4e9e2e');
  },
  preview() {
    return '<div class="pv">' + A.fish + '</div><span class="pv-arrow">👆</span><div class="pv" style="filter:drop-shadow(0 0 8px #f55)">' + A.crab + '</div><span class="pv-arrow">✖</span>';
  },
  spawn(g) {
    const R = g.r, surf = R.h * 0.78, size = vmin(rnd(12, 16));
    if (Math.random() < (g.cfg.hazard || 0)) {
      const x = rnd(R.w * 0.15, R.w * 0.85);
      const el = item(g, 'fishjump danger', A.crab, size);
      const c = add(g, { el, hazard: true, x, y: surf, size, t: 0 });
      el.addEventListener('pointerdown', ev => {
        ev.preventDefault(); ev.stopPropagation();
        if (g.over || !g.items.has(c)) return;
        const p = centerOf(el);
        drop(g, c, el, 300);
        penalty(25, p.x, p.y); burst(p.x, p.y, ['#c23b33', '#ff5b5b'], 10, 5);
      }, { passive: false });
      setTimeout(() => { if (g.items.has(c)) drop(g, c, el, 200); }, 2400);
      return;
    }
    const tUp = 0.62 / (1 + g.loop * 0.16), apex = R.h * rnd(0.42, 0.62);
    const x = rnd(R.w * 0.12, R.w * 0.88);
    const el = item(g, 'fishjump', A.fish, size);
    const f = add(g, { el, size, x, y: surf, vy: -2 * apex / tUp, grav: 2 * apex / (tUp * tUp), vx: rnd(-0.06, 0.06) * R.w, hazard: false });
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (g.over || !g.items.has(f)) return;
      const p = centerOf(el);
      drop(g, f, el, 260);
      el.classList.add('bpop');
      scoreHit(g, 'normal', p.x, p.y);
      burst(p.x, p.y, ['#4fc3f7', '#fff', '#ffd93b'], 14, 8);
    }, { passive: false });
  },
  frame(g, dt) {
    const surf = g.r.h * 0.78;
    for (const f of [...g.items]) {
      f.t += dt;
      if (f.hazard) {
        f.y = surf - Math.abs(Math.sin(f.t * 2.4)) * vmin(4);
        place(f.el, f.x - f.size / 2, f.y - f.size / 2);
        continue;
      }
      f.vy += f.grav * dt;
      f.y += f.vy * dt; f.x += f.vx * dt;
      const rot = Math.atan2(f.vy, f.vx) * 180 / Math.PI;
      place(f.el, f.x - f.size / 2, f.y - f.size / 2, ' rotate(' + clamp(rot, -80, 80) + 'deg)');
      if (f.y >= surf && f.vy > 0) {
        drop(g, f, f.el, 0);
        const sp = document.createElement('div');
        sp.className = 'splash';
        sp.style.left = (f.x - vmin(9)) + 'px'; sp.style.top = (surf - vmin(3)) + 'px';
        STAGE.appendChild(sp);
        kill(sp, 500);
        sfx.splash();
        breakCombo();
      }
    }
  }
};

/* =========================================================
   7  FALL - apples drop from the tree; tap before they land
   ========================================================= */
const fall = {
  build(g) { AP.trees(3); AP.tufts(10, '#8ed45a', '#5aa832'); },
  preview() {
    return '<div class="pv">' + A.apple + '</div><span class="pv-arrow">👆</span><div class="pv" style="filter:drop-shadow(0 0 8px #f55)">' + A.badApple + '</div><span class="pv-arrow">✖</span>';
  },
  spawn(g) {
    const R = g.r, size = vmin(rnd(12, 16));
    const hazard = Math.random() < (g.cfg.hazard || 0);
    const x = rnd(R.w * 0.08, R.w * 0.92);
    const el = item(g, 'falling' + (hazard ? ' danger' : ''), hazard ? A.badApple : A.apple, size);
    const dur = rnd(1.7, 2.4) / (1 + g.loop * 0.16);
    const f = add(g, { el, size, x, y: -size, vy: 0, grav: 2 * (R.h * 0.96) / (dur * dur), hazard });
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (g.over || !g.items.has(f)) return;
      const p = centerOf(el);
      drop(g, f, el, 260);
      el.classList.add('bpop');
      if (hazard) { penalty(25, p.x, p.y); burst(p.x, p.y, ['#6b7a3a', '#ff5b5b'], 10, 5); }
      else { scoreHit(g, 'normal', p.x, p.y); burst(p.x, p.y, ['#e8453c', '#fff', '#ffd93b'], 14, 8); }
    }, { passive: false });
  },
  frame(g, dt) {
    const ground = g.r.h * 0.93;
    for (const f of [...g.items]) {
      f.vy += f.grav * dt; f.y += f.vy * dt;
      place(f.el, f.x - f.size / 2, f.y - f.size / 2, ' rotate(' + (f.y * 0.25) + 'deg)');
      if (f.y > ground) {
        drop(g, f, f.el, 0);
        if (!f.hazard) { sfx.thud(); breakCombo(); }
      }
    }
  }
};

/* =========================================================
   8  MATCH - tap the animals that look like the big one
   ========================================================= */
const match = {
  build(g) {
    const target = pick(window.NORMAL_ANIMALS);
    g.matchTarget = target;
    buildHoles(3);
    HOLES.classList.remove('hidden');
    HOLES.style.top = '17%';
    const card = document.createElement('div');
    card.id = 'matchCard';
    card.innerHTML = '<div class="mc-ico">' + A[target] + '</div><div class="mc-tick">✔</div>';
    FIELD.appendChild(card);
    g.card = card;
    AP.tufts(8, '#7ccf4e', '#3f8f2e');
    AP.bushes(3, 80);
  },
  preview() {
    return '<div class="pv round">' + A.frog + '</div><span class="pv-arrow">👆</span><div class="pv">' + A.frog + '</div>' +
           '<div class="pv">' + A.panda + '</div><span class="pv-arrow">✖</span>';
  },
  spawn(g) {
    const free = freeHoles(); if (!free.length) return;
    const hole = pick(free); hole.dataset.busy = '1';
    let type = 'normal';
    const r = Math.random();
    let svg, kind;
    if (r < 0.5) { kind = g.matchTarget; svg = A[kind]; type = 'match'; }
    else if (r < 0.54) { kind = 'gold'; svg = A.golden; type = 'gold'; }
    else { kind = pick(window.NORMAL_ANIMALS.filter(k => k !== g.matchTarget)); svg = A[kind]; }
    const el = document.createElement('div');
    el.className = 'animal' + (type === 'gold' ? ' golden' : '');
    el.dataset.kind = kind;
    el.innerHTML = svg;
    hole.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('up')));
    const info = add(g, { type, hole, el, dead: false });
    info.timer = setTimeout(() => {
      if (info.dead) return;
      info.dead = true; g.items.delete(info); delete hole.dataset.busy;
      el.classList.remove('up'); el.classList.add('escape'); kill(el, 400);
      if (type === 'match') breakCombo();
    }, g.cfg.vis);
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (info.dead || g.over) return;
      const p = centerOf(el);
      info.dead = true; clearTimeout(info.timer); g.items.delete(info); delete hole.dataset.busy;
      if (type === 'match' || type === 'gold') {
        el.classList.remove('up'); el.classList.add('pop'); kill(el, 300);
        scoreHit(g, type === 'gold' ? 'gold' : 'normal', p.x, p.y);
      } else {
        el.classList.remove('up'); el.classList.add('escape'); kill(el, 400);
        penalty(5, p.x, p.y, true);
        sfx.bonk(0);
      }
    }, { passive: false });
  },
  cleanup(g) { if (g.card) kill(g.card, 0); }
};

window.MECH = Object.assign(window.MECH || {}, { leap, fall, match });
})();
