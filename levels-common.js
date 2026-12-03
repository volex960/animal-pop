/* ===========================================================
   Levels: every level = its own idea, its own shapes, its own look
   =========================================================== */
(function () {
'use strict';
const AP = window.AP, A = window.ANIMALS, FIELD = document.getElementById('field');
const { rnd, pick, clamp, sfx, item, place, kill, vmin, burst, floatPts, award, hitTarget,
        penalty, breakCombo, addProgress, buildHoles, freeHoles, HOLES, STAGE, DECOR, mult, rect } = AP;

window.LEVELS = [
  { mech:'pop',      theme:'meadow',  target:10, interval:900,  vis:1900, max:4, hazard:0,    cols:3 }, // 1  holes in the meadow
  { mech:'flutter',  theme:'garden',  target:12, interval:800,  max:5, hazard:0.10 },               // 2  butterflies in the air
  { mech:'chase',    theme:'street',  target:8,  interval:1250, max:3, hazard:0.08 },               // 3  dog chases cat
  { mech:'rise',     theme:'sky',     target:12, interval:850,  max:5, hazard:0.08 },               // 4  balloons rising
  { mech:'leap',     theme:'pond',    target:10, interval:850,  max:5, hazard:0.12 },               // 5  fish jumping
  { mech:'pop',      theme:'night',   target:11, interval:900,  vis:1750, max:4, hazard:0.10, cols:3, sil:true }, // 6  night shadows
  { mech:'fall',     theme:'orchard', target:12, interval:760,  max:5, hazard:0.10 },               // 7  apples falling
  { mech:'match',    theme:'forest',  target:10, interval:780,  vis:1800, max:5, hazard:0 },        // 8  same as the big one
  { mech:'bubble',   theme:'bubble',  target:14, interval:620,  max:9, hazard:0 },                  // 9  swipe the bubbles
  { mech:'catch',    theme:'space',   target:10, interval:800,  max:5, hazard:0 },                  // 10 catch stars in the basket
  { mech:'pinata',   theme:'candy',   target:14, interval:900,  max:1, hazard:0 },                  // 11 tap the gift
  { mech:'tower',    theme:'toys',    target:8,  interval:900,  max:1, hazard:0 }                   // 12 stack the blocks
];

/* ---------- shared helpers ---------- */
function roll(g, gold, star) {
  const r = Math.random(), hz = g.cfg.hazard || 0;
  if (r < hz) return 'hazard';
  if (r < hz + (gold ? 0.06 : 0)) return 'gold';
  if (r < hz + (gold ? 0.06 : 0) + (star ? 0.05 : 0)) return 'star';
  return 'normal';
}
function scoreHit(g, type, cx, cy) {
  if (type === 'gold') { hitTarget(50, cx, cy, 'gold'); return; }
  if (type === 'star') { hitTarget(20 * mult(), cx, cy, 'star'); return; }
  g.combo++;
  if (g.combo % 3 === 0) sfx.milestone();
  hitTarget(10 * mult(), cx, cy);
}
function centerOf(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
function add(g, obj) { g.items.add(obj); return obj; }
function drop(g, obj, el, delay) { g.items.delete(obj); kill(el, delay === undefined ? 300 : delay); }

AP.roll = roll; AP.scoreHit = scoreHit; AP.centerOf = centerOf; AP.add = add; AP.drop = drop;
})();
