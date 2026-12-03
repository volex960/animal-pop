/* level mechanics - street + sky */
(function () {
'use strict';
const AP = window.AP, A = window.ANIMALS, FIELD = document.getElementById('field');
const { rnd, pick, clamp, sfx, item, place, kill, vmin, burst, floatPts, award, hitTarget,
        penalty, breakCombo, addProgress, buildHoles, freeHoles, HOLES, STAGE, DECOR, mult, rect,
        roll, scoreHit, centerOf, add, drop } = AP;
/* =========================================================
   3  CHASE - dog runs after the cat; tap the dog, not the cat
   ========================================================= */
const chase = {
  build(g) {
    const R = g.r;
    g.lanes = (innerWidth >= innerHeight || innerWidth > 760) ? 3 : 4;
    g.laneH = R.h / g.lanes;
    g.S = Math.min(g.laneH * 0.8, R.w * 0.22, 108);
    for (let i = 0; i < g.lanes; i++) {
      const l = document.createElement('div');
      l.className = 'lane';
      l.style.cssText = 'top:' + (i * g.laneH) + 'px;height:' + g.laneH + 'px';
      STAGE.appendChild(l);
    }
  },
  preview() {
    return '<div class="pv">' + A.dogChase + '</div><span class="pv-arrow">👆</span><div class="pv">' + A.catScared + '</div><span class="pv-arrow">✖</span>';
  },
  spawn(g) {
    const used = new Set([...g.items].map(o => o.lane));
    const free = []; for (let i = 0; i < g.lanes; i++) if (!used.has(i)) free.push(i);
    if (!free.length) return;
    const lane = pick(free), dir = Math.random() < 0.5 ? 1 : -1, S = g.S, W = g.r.w;
    const type = roll(g, true, true);
    const y = (lane + 0.5) * g.laneH;
    const ch = add(g, { lane, dir, type, y, dogs: [], cat: null, dead: false, p: W * 0.42, saved: false });
    const dur = (3.6 + g.loop * 0.2) / (1 + g.loop * 0.16);
    ch.vc = (W + S - ch.p) / Math.max(1.5, dur);
    const mk = (kind, cls, extra) => {
      const w = document.createElement('div');
      w.className = 'runner ' + cls;
      w.style.width = w.style.height = S + 'px';
      w.innerHTML = '<div class="spr">' + kind + '</div>' + (extra || '');
      STAGE.appendChild(w);
      return w;
    };
    if (type === 'hazard') {
      ch.cat = mk(A.porcupine, 'porc danger');
      ch.cat.addEventListener('pointerdown', ev => {
        ev.preventDefault(); ev.stopPropagation();
        if (ch.dead || g.over) return;
        ch.dead = true; g.items.delete(ch);
        const p = centerOf(ch.cat);
        ch.cat.classList.add('bonk');
        kill(ch.cat, 500);
        penalty(25, p.x, p.y);
      }, { passive: false });
    } else {
      ch.cat = mk(type === 'gold' ? A.catGold : A.catScared, 'cat' + (type === 'gold' ? ' golden' : ''));
      ch.cat.addEventListener('pointerdown', ev => {
        ev.preventDefault(); ev.stopPropagation();
        if (ch.dead || ch.scared || g.over) return;
        ch.scared = true;
        const p = centerOf(ch.cat);
        ch.cat.classList.add('scared');
        penalty(15, p.x, p.y);
      }, { passive: false });
      const gap0 = S * 1.8, catchD = S * 0.6, tCatch = dur * 0.74;
      const vd = ch.vc + (gap0 - catchD) / tCatch;
      const n = (type === 'star' || g.loop > 0) ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const d = { p: ch.p - gap0 - i * S * 1.05, v: vd * (i ? 0.97 : 1), dead: false };
        d.el = mk(A.dogChase, 'dog ' + (type === 'star' && i === 0 ? 'star ' : '') + (i ? 'second' : ''), (type === 'star' && i === 0) ? '<b class="starTag">⭐</b>' : '');
        d.el.addEventListener('pointerdown', ev => {
          ev.preventDefault(); ev.stopPropagation();
          if (ch.dead || d.dead || g.over) return;
          d.dead = true;
          d.el.classList.add('bonk');
          const p = centerOf(d.el);
          const lead = ch.dogs.filter(o => !o.dead).length === 0;
          const close = (ch.p - d.p) < S * 1.15;
          if (type === 'gold' && lead) { ch.saved = true; addProgress(1); hitTarget(50, p.x, p.y, 'gold'); }
          else if (type === 'star' && i === 0) { ch.saved = true; addProgress(1); hitTarget(20 * mult(), p.x, p.y, 'star'); }
          else {
            g.combo++;
            if (g.combo % 3 === 0) sfx.milestone();
            award((10 + (close ? 10 : 0)) * mult(), p.x, p.y);
            if (lead) { ch.saved = true; addProgress(1); }
          }
          if (ch.saved) ch.cat.classList.add('safe');
          kill(d.el, 600);
        }, { passive: false });
        ch.dogs.push(d);
      }
    }
    const p0 = ch.p;
    if (ch.cat) { place(ch.cat, (ch.dir > 0 ? p0 : W - p0) - S / 2, y - S / 2); ch.cat.dataset.p = p0; }
    ch.dogs.forEach(d => place(d.el, (ch.dir > 0 ? d.p : W - d.p) - S / 2, y - S / 2));
  },
  frame(g, dt) {
    const W = g.r.w, S = g.S;
    for (const ch of [...g.items]) {
      if (ch.dead) continue;
      ch.p += ch.vc * dt;
      if (ch.cat) place(ch.cat, (ch.dir > 0 ? ch.p : W - ch.p) - S / 2, ch.y - S / 2, ' rotate(' + ch.dir * 6 + 'deg)');
      let leadGap = Infinity;
      for (const d of ch.dogs) {
        if (d.dead) continue;
        d.p += d.v * dt;
        const gap = ch.p - d.p;
        if (gap < leadGap) leadGap = gap;
        place(d.el, (ch.dir > 0 ? d.p : W - d.p) - S / 2, ch.y - S / 2, ' rotate(' + ch.dir * 8 + 'deg)');
      }
      if (ch.dogs.length && !ch.saved) {
        const danger = leadGap < S * 1.05;
        ch.dogs.forEach(d => d.el.classList.toggle('hot', danger && !d.dead));
        if (leadGap <= S * 0.55) {
          ch.dead = true; g.items.delete(ch);
          if (ch.cat) { ch.cat.classList.add('caught'); kill(ch.cat, 700); }
          ch.dogs.forEach(d => { if (!d.dead) { d.el.classList.add('gotit'); kill(d.el, 700); } });
          breakCombo();
          continue;
        }
      }
      if (ch.p > W + S) {
        ch.dead = true; g.items.delete(ch);
        if (ch.cat) kill(ch.cat, 0);
        ch.dogs.forEach(d => kill(d.el, 0));
      }
    }
  },
  cleanup(g) {
    for (const ch of [...g.items]) { if (ch.cat) kill(ch.cat, 0); ch.dogs.forEach(d => kill(d.el, 0)); }
    g.items.clear();
  }
};

/* =========================================================
   4  RISE - balloons float up; tap before they escape
   ========================================================= */
function balloonSVG(kind) {
  const col = { normal: pick(['#ff6b9d', '#5db9f0', '#7ee06a', '#c77dff', '#ff9f1a']), gold: '#ffd93b', star: '#ff9ff3', hazard: '#5b3f80' }[kind];
  const animal = kind === 'hazard' ? A.porcupine : kind === 'gold' ? A.golden : A[pick(window.NORMAL_ANIMALS)];
  const inner = animal.replace('<svg viewBox="0 0 100 100">', '<svg x="19" y="15" width="62" height="62" viewBox="0 0 100 100">');
  return '<svg viewBox="0 0 100 140"><path d="M50 96 q-4 12 4 20 q6 8 -2 22" stroke="#fff" stroke-width="2" fill="none" opacity=".85"/>' +
    '<ellipse cx="50" cy="48" rx="42" ry="48" fill="' + col + '"/><path d="M44 94 L56 94 L50 102 Z" fill="' + col + '"/>' +
    '<ellipse cx="50" cy="48" rx="42" ry="48" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3"/>' +
    '<ellipse cx="30" cy="26" rx="8" ry="14" fill="#fff" opacity=".35" transform="rotate(25 30 26)"/>' + inner + '</svg>';
}
const rise = {
  build() {},
  preview() {
    return '<div class="pv" style="width:15vmin;height:19vmin">' + balloonSVG('normal') + '</div><span class="pv-arrow">👆</span>' +
           '<div class="pv" style="width:15vmin;height:19vmin">' + balloonSVG('gold') + '</div>';
  },
  spawn(g) {
    const R = g.r, B = Math.min(R.w * 0.22, R.h * 0.15, 96);
    const type = roll(g, true, true);
    const x = rnd(B * 0.6, R.w - B * 0.6);
    const el = item(g, 'balloon' + (type === 'hazard' ? ' danger' : type === 'gold' ? ' golden' : type === 'star' ? ' star' : ''),
      balloonSVG(type === 'normal' ? 'normal' : type) + (type === 'star' ? '<b class="starTag">⭐</b>' : ''), B, B * 1.4);
    const dur = rnd(4.2, 6.0) / (1 + g.loop * 0.16);
    const b = add(g, { el, type, size: B, x, y: R.h + B * 0.7, vy: (R.h + B * 1.7) / dur, t: rnd(0, 6), amp: B * rnd(0.1, 0.3), freq: rnd(1.4, 2.8) });
    place(el, x - B / 2, b.y - B * 0.7);
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (g.over || !g.items.has(b)) return;
      const p = centerOf(el);
      drop(g, b, el, 300);
      el.classList.add('bpop');
      if (b.type === 'hazard') { penalty(25, p.x, p.y); burst(p.x, p.y, ['#6b4f8e', '#ff5b5b'], 10, 5); }
      else scoreHit(g, b.type, p.x, p.y);
    }, { passive: false });
  },
  frame(g, dt) {
    for (const b of [...g.items]) {
      b.t += dt;
      b.y -= b.vy * dt;
      const x = b.x + Math.sin(b.t * b.freq) * b.amp;
      place(b.el, x - b.size / 2, b.y - b.size * 0.7, ' rotate(' + Math.cos(b.t * b.freq) * 6 + 'deg)');
      if (b.y < -b.size * 1.2) { drop(g, b, b.el, 0); if (b.type !== 'hazard') breakCombo(); }
    }
  }
};

window.MECH = Object.assign(window.MECH || {}, { chase, rise });
})();
