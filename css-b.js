(function(){var s=document.createElement('style');s.textContent=`/* items, props and theme details */
/* ================= items: runners (street) ================= */
.lane { position:absolute; left:0; right:0; background:linear-gradient(90deg, rgba(255,255,255,.18), rgba(255,255,255,.05)); border-top:2px dashed rgba(255,255,255,.35); }
.runner { position:absolute; left:0; top:0; will-change:transform; z-index:3; }
.runner .spr { width:100%; height:100%; }
.runner .spr svg { width:100%; height:100%; filter:drop-shadow(0 4px 4px rgba(0,0,0,.25)); }
.runner .leg { position:absolute; bottom:2%; width:16%; height:26%; background:#8a5426; border-radius:40%; opacity:0; }
.runner.hot { filter:drop-shadow(0 0 12px rgba(255,40,40,.95)); }
.runner.hot .spr { animation:hotPulse .25s infinite alternate; }
@keyframes hotPulse { to { transform:scale(1.08); } }
.runner.bonk { animation:bonkIt .3s forwards; }
@keyframes bonkIt { to { transform:scale(.3) rotate(35deg); opacity:0; } }
.runner.caught { animation:caughtIt .6s forwards; }
@keyframes caughtIt { to { opacity:.2; transform:scale(.85); } }
.runner.gotit .spr { animation:gotIt .4s infinite alternate; }
@keyframes gotIt { to { transform:scale(1.12); } }
.runner.leave { animation:leaveIt .4s forwards; }
@keyframes leaveIt { to { opacity:0; } }
.starTag { position:absolute; top:-14%; left:0; right:0; text-align:center; font-size:5vmin; line-height:1; }

/* ================= items: balloons / risers ================= */
.balloon { position:absolute; left:0; top:0; will-change:transform; z-index:3; }
.balloon svg { width:100%; height:100%; display:block; filter:drop-shadow(0 4px 6px rgba(0,0,0,.2)); }
.balloon.danger { filter:drop-shadow(0 0 12px rgba(255,50,50,.9)); }
.balloon.golden { filter:drop-shadow(0 0 14px #ffd93b); }
.balloon.star { filter:drop-shadow(0 0 16px #ff9ff3); }
.balloon.bpop { animation:bpopIt .28s forwards; }
@keyframes bpopIt { to { transform:scale(1.5); opacity:0; } }

/* ================= items: butterflies ================= */
.fly { position:absolute; left:0; top:0; will-change:transform; z-index:3; }
.fly svg { width:100%; height:100%; display:block; filter:drop-shadow(0 3px 4px rgba(0,0,0,.2)); animation:flap .16s infinite alternate; }
@keyframes flap { from { transform:scaleX(1);} to { transform:scaleX(.72);} }
.fly.gone { animation:flyGone .3s forwards; }
@keyframes flyGone { to { transform:scale(1.4) rotate(20deg); opacity:0; } }
.fly.danger svg { filter:drop-shadow(0 0 10px rgba(255,50,50,.9)); }

/* ================= items: fish / apples / stars ================= */
.fishjump { position:absolute; left:0; top:0; will-change:transform; z-index:4; }
.fishjump svg { width:100%; height:100%; display:block; filter:drop-shadow(0 4px 6px rgba(0,0,0,.25)); }
.fishjump.danger svg { filter:drop-shadow(0 0 10px rgba(255,50,50,.9)); }
.splash { position:absolute; width:18vmin; height:6vmin; border-radius:50%; background:radial-gradient(ellipse, rgba(255,255,255,.85), rgba(255,255,255,0) 70%); animation:splashIt .5s forwards; }
@keyframes splashIt { to { transform:scale(1.6); opacity:0; } }

.falling { position:absolute; left:0; top:0; will-change:transform; z-index:4; }
.falling svg { width:100%; height:100%; display:block; filter:drop-shadow(0 4px 6px rgba(0,0,0,.22)); }
.falling.danger svg { filter:drop-shadow(0 0 10px rgba(120,180,40,.9)); }
.starfall svg { filter:drop-shadow(0 0 12px rgba(255,230,90,.95)); }

/* ================= items: match card ================= */
#matchCard { position:absolute; top:1.5vmin; left:50%; transform:translateX(-50%); z-index:8;
  display:flex; align-items:center; gap:1.6vmin; padding:1.2vmin 2.4vmin; border-radius:999px;
  background:rgba(255,255,255,.92); box-shadow:0 4px 14px rgba(0,0,0,.25); border:4px solid #ffd93b; }
#matchCard .mc-ico { width:13vmin; height:13vmin; max-width:82px; max-height:82px; }
#matchCard .mc-ico svg { width:100%; height:100%; }
#matchCard .mc-tick { font-size:6vmin; color:#3fae2a; font-weight:900; }

/* ================= items: bubbles ================= */
.bubble { position:absolute; left:0; top:0; border-radius:50%; will-change:transform; z-index:3;
  background:radial-gradient(circle at 32% 28%, rgba(255,255,255,.98), rgba(150,215,255,.8) 42%, rgba(90,180,240,.55) 72%);
  border:3px solid rgba(255,255,255,.95); box-shadow:inset 0 0 16px rgba(255,255,255,.85), 0 0 14px rgba(90,170,240,.7); }
.bubble.pop { animation:bpopIt .22s forwards; }
.bubble.gold { background:radial-gradient(circle at 32% 28%, #fffbe0, rgba(255,220,80,.75) 50%, rgba(255,180,40,.4)); border-color:#ffe066; }

/* ================= items: basket ================= */
#basket { position:absolute; left:0; top:0; z-index:6; will-change:transform; }
#basket svg { width:100%; height:100%; display:block; filter:drop-shadow(0 6px 8px rgba(0,0,0,.35)); }
#basket.grab { animation:grabIt .18s; }
@keyframes grabIt { 50% { transform:scale(1.12) rotate(-4deg); } }

/* ================= items: gift / candy ================= */
#gift { position:absolute; left:50%; top:44%; width:38vmin; max-width:230px; transform:translate(-50%,-50%); z-index:6;
  will-change:transform; cursor:pointer; }
#gift svg { width:100%; height:100%; display:block; filter:drop-shadow(0 8px 14px rgba(0,0,0,.3)); }
#gift.hit { animation:giftHit .18s; }
@keyframes giftHit { 50% { transform:translate(-50%,-50%) scale(.92) rotate(3deg); } }
#gift.burst { animation:giftBurst .5s forwards; }
@keyframes giftBurst { to { transform:translate(-50%,-50%) scale(1.6); opacity:0; } }
.candyfly { position:absolute; left:0; top:0; z-index:7; will-change:transform; }
.candyfly svg { width:100%; height:100%; display:block; filter:drop-shadow(0 3px 4px rgba(0,0,0,.25)); }
#giftRope { position:absolute; left:50%; top:0; width:4px; height:44%; background:linear-gradient(rgba(120,90,50,.9), rgba(120,90,50,.5)); transform:translateX(-50%); z-index:5; }

/* ================= items: tower blocks ================= */
.block { position:absolute; left:0; top:0; z-index:5; border-radius:10px; will-change:transform;
  box-shadow:inset 0 -8px 0 rgba(0,0,0,.15), 0 4px 8px rgba(0,0,0,.2); border:3px solid rgba(255,255,255,.7); }
.block { overflow:hidden; }
.block .face { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }
.block .face svg { width:88%; height:88%; }
.block.fallingblock { animation:blockDrop .28s ease-in; }
@keyframes blockDrop { from { transform:translateY(-10vmin); } }
#towerBase { position:absolute; left:50%; bottom:6%; transform:translateX(-50%); width:40vmin; max-width:240px; height:2.2vmin;
  background:linear-gradient(#c98d4b, #8a5426); border-radius:6px; z-index:4; box-shadow:0 3px 6px rgba(0,0,0,.3); }

/* ================= decor ================= */
.dec { position:absolute; pointer-events:none; }
.tuft { position:absolute; pointer-events:none; z-index:1; }
.tree { position:absolute; pointer-events:none; z-index:1; border-radius:50%; background:radial-gradient(circle at 40% 35%, #7ed957, #3f8f2e); }
.tree.trunk::after { content:''; position:absolute; left:44%; top:70%; width:12%; height:60%; background:#8a5426; border-radius:3px; z-index:-1; }
.bush { position:absolute; pointer-events:none; z-index:1; border-radius:50% 50% 40% 40%; background:radial-gradient(circle at 40% 30%, #6fd86f, #2f7a45); box-shadow:inset -6px -8px 0 rgba(0,0,0,.12); }

/* overlays, screens and effects */
/* ================= overlays ================= */
.overlay { position:absolute; inset:0; z-index:60; display:flex; flex-direction:column; align-items:center; justify-content:center;
  gap:2.2vmin; background:radial-gradient(ellipse at 50% 30%, rgba(126,200,247,.3), rgba(20,50,90,.55)); backdrop-filter:blur(2px); }
#startScreen { background:radial-gradient(ellipse at 50% 25%, rgba(255,240,170,.35), rgba(30,80,140,.6)); }
#title { font-size:clamp(30px,8.5vmin,60px); font-weight:900; color:#fff; text-shadow:0 4px 0 #e8860c, 0 8px 18px rgba(0,0,0,.35);
  animation:titleBounce 2.2s ease-in-out infinite; letter-spacing:1px; }
@keyframes titleBounce { 0%,100% { transform:scale(1) rotate(-1deg);} 50% { transform:scale(1.05) rotate(1deg);} }
.peek-row { display:flex; gap:3vmin; height:14vmin; align-items:flex-end; }
.peek-row .pk { width:12vmin; height:12vmin; animation:peek 2.4s ease-in-out infinite; }
.peek-row .pk svg { width:100%; height:100%; filter:drop-shadow(0 3px 3px rgba(0,0,0,.25)); }
.peek-row .pk:nth-child(2) { animation-delay:.4s; } .peek-row .pk:nth-child(3) { animation-delay:.8s; }
.peek-row .pk:nth-child(4) { animation-delay:1.2s; } .peek-row .pk:nth-child(5) { animation-delay:1.6s; }
@keyframes peek { 0%,100% { transform:translateY(22%);} 50% { transform:translateY(-6%);} }
#playBtn { width:24vmin; height:24vmin; min-width:96px; min-height:96px; border-radius:50%; border:6px solid #fff;
  background:linear-gradient(#7ee06a,#3fae2a); box-shadow:0 8px 0 #2d8a1e, 0 14px 24px rgba(0,0,0,.35); cursor:pointer;
  display:flex; align-items:center; justify-content:center; animation:playPulse 1.4s ease-in-out infinite; }
#playBtn span { color:#fff; font-size:11vmin; text-shadow:0 2px 4px rgba(0,0,0,.3); margin-right:-6%; }
#playBtn:active { transform:translateY(6px); box-shadow:0 2px 0 #2d8a1e, 0 6px 12px rgba(0,0,0,.3); }
@keyframes playPulse { 50% { transform:scale(1.06); } }
#bestRow { display:flex; align-items:center; gap:10px; background:rgba(255,255,255,.9); padding:8px 22px; border-radius:999px;
  font-size:clamp(20px,5.5vmin,30px); font-weight:900; color:#e8860c; box-shadow:0 4px 10px rgba(0,0,0,.2); }
#startHint { display:flex; align-items:center; gap:2vmin; background:rgba(0,0,0,.28); padding:2vmin 4vmin; border-radius:999px; }
.hint-ico { width:9vmin; height:9vmin; display:inline-flex; }
.hint-ico svg { width:100%; height:100%; }
.hint-x { font-size:6vmin; font-weight:900; color:#5dff8a; } .hint-x.bad { color:#ff6b6b; } .hint-gap { width:6vmin; }
#doneTitle { display:flex; gap:2vmin; height:13vmin; align-items:center; }
#doneTitle .pk { width:12vmin; height:12vmin; animation:peek 1.6s ease-in-out infinite; }
#doneTitle .pk svg { width:100%; height:100%; filter:drop-shadow(0 3px 3px rgba(0,0,0,.25)); }
#doneTitle .pk:nth-child(2) { animation-delay:.3s; } #doneTitle .pk:nth-child(3) { animation-delay:.6s; }

#introLevelNum { font-size:24vmin; font-weight:900; color:#fff; text-shadow:0 6px 0 #e8860c, 0 10px 24px rgba(0,0,0,.4);
  animation:introZoom .5s cubic-bezier(.34,1.56,.64,1); line-height:1; }
@keyframes introZoom { from { transform:scale(.2); opacity:0;} }
#introPrev { display:flex; align-items:center; justify-content:center; gap:2vmin; min-height:22vmin; }
#introPrev .pv { width:17vmin; height:17vmin; display:flex; align-items:center; justify-content:center; }
#introPrev .pv svg { width:100%; height:100%; filter:drop-shadow(0 4px 6px rgba(0,0,0,.3)); }
#introPrev .pv-arrow { font-size:9vmin; filter:drop-shadow(0 3px 4px rgba(0,0,0,.3)); animation:playPulse 1s infinite; }
#introPrev .pv.silh { filter:brightness(0); }
#introPrev .pv.round { background:radial-gradient(circle at 40% 35%, rgba(255,255,255,.9), rgba(200,235,255,.45)); border-radius:50%; border:3px solid rgba(255,255,255,.8); }
#introTarget { display:flex; gap:1.2vmin; flex-wrap:wrap; justify-content:center; align-items:center; }
#introTarget .tstar { font-size:6vmin; filter:drop-shadow(0 2px 2px rgba(0,0,0,.3)); }
.go-btn { width:20vmin; height:20vmin; min-width:84px; min-height:84px; border-radius:50%; border:6px solid #fff;
  background:linear-gradient(#7ee06a,#3fae2a); box-shadow:0 7px 0 #2d8a1e, 0 12px 20px rgba(0,0,0,.35);
  color:#fff; font-size:9vmin; cursor:pointer; display:flex; align-items:center; justify-content:center; }
.go-btn:active { transform:translateY(5px); box-shadow:0 2px 0 #2d8a1e; }
.go-btn.small { width:14vmin; height:14vmin; min-width:64px; min-height:64px; font-size:6.5vmin;
  background:linear-gradient(#ffb84d,#f38b0c); box-shadow:0 6px 0 #c96f00, 0 10px 16px rgba(0,0,0,.3); }
.go-btn.small:active { box-shadow:0 2px 0 #c96f00; }
#doneStars { display:flex; gap:2vmin; }
.dstar { font-size:16vmin; color:#5a6b7a; opacity:.35; transform:scale(.6); transition:all .3s cubic-bezier(.34,1.56,.64,1); text-shadow:0 4px 8px rgba(0,0,0,.3); }
.dstar.lit { color:#ffd93b; opacity:1; transform:scale(1) rotate(-8deg); text-shadow:0 0 30px #ffec8a, 0 4px 8px rgba(0,0,0,.3); }
.dstar.lit:nth-child(2) { transform:scale(1.15); }
#doneScore { font-size:clamp(28px,8vmin,52px); font-weight:900; color:#fff; direction:ltr; unicode-bidi:isolate; text-shadow:0 3px 0 #e8860c, 0 6px 14px rgba(0,0,0,.35); font-variant-numeric:tabular-nums; }
#newBest { font-size:10vmin; animation:playPulse 1s infinite; }
.done-btns { display:flex; gap:5vmin; align-items:center; }

/* ================= fx ================= */
#fx { position:absolute; inset:0; z-index:50; pointer-events:none; }
#vignette { position:absolute; inset:0; z-index:45; pointer-events:none; opacity:0; transition:opacity .4s;
  background:radial-gradient(ellipse at center, transparent 55%, rgba(255,80,200,.45) 100%); }
#vignette.frenzy { opacity:1; }
#frenzyBanner { position:absolute; top:22%; left:50%; transform:translateX(-50%); z-index:46; font-size:14vmin; pointer-events:none;
  animation:playPulse .6s infinite; filter:drop-shadow(0 0 20px #ffec8a); }
.float-pts { position:fixed; z-index:55; font-size:clamp(20px,6vmin,34px); font-weight:900; color:#fff; pointer-events:none;
  text-shadow:0 2px 0 rgba(0,0,0,.35), 0 0 10px rgba(255,255,255,.6); animation:floatUp .85s ease-out forwards; }
.float-pts.gold { color:#ffe066; } .float-pts.bad { color:#ff6b6b; }
@keyframes floatUp { 0% { transform:translateY(0) scale(.6); opacity:0; } 25% { transform:translateY(-10px) scale(1.15); opacity:1; } 100% { transform:translateY(-70px) scale(1); opacity:0; } }
body.shake #field { animation:shakeIt .3s; }
@keyframes shakeIt { 0%,100% { transform:translateX(0);} 25% { transform:translateX(-8px);} 75% { transform:translateX(8px);} }
`;document.head.appendChild(s);})();
