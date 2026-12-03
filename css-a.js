(function(){var s=document.createElement('style');s.textContent=`* { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
html,body { height:100%; overflow:hidden; position:fixed; width:100%; touch-action:manipulation; user-select:none; -webkit-user-select:none; font-family:'Segoe UI', system-ui, sans-serif; }
body { background:#7ec8f7; }
.hidden { display:none !important; }

/* ================= themes ================= */
body {
  --s1:#5db9f0; --s2:#8fd4f7; --s3:#bfe8c8; --g1:#8fd46a; --g2:#5fb23a;
  --accent:#ff9f1a; --hudbg:rgba(255,255,255,.92); --ink:#444;
  --sunop:1; --moonop:0; --starop:0; --cloudop:1;
}
body.t-meadow { --s1:#5db9f0; --s2:#8fd4f7; --s3:#bfe8c8; --g1:#8fd46a; --g2:#5fb23a; }
body.t-garden { --s1:#ffd6a5; --s2:#ffe3c9; --s3:#f7c6dd; --g1:#a8e06a; --g2:#6fbf3a; --sunop:.9; }
body.t-street { --s1:#5a6fc0; --s2:#8e8fd6; --s3:#f7b267; --g1:#8a8f99; --g2:#5f656e; --sunop:0; --moonop:.55; }
body.t-sky { --s1:#3fa9e8; --s2:#7fd0f5; --s3:#d6f2ff; --g1:#c9f0ff; --g2:#a8e2f7; }
body.t-pond { --s1:#7fd6f7; --s2:#b6ecf7; --s3:#d8f5c8; --g1:#3fa9d6; --g2:#2378a8; }
body.t-night { --s1:#0d1733; --s2:#1b2450; --s3:#2a2f6b; --g1:#1d2a4a; --g2:#131c33; --sunop:0; --moonop:1; --starop:1; --cloudop:.12; --hudbg:rgba(255,255,255,.86); }
body.t-orchard { --s1:#ffd89b; --s2:#ffe9c9; --s3:#e8f7b0; --g1:#8ed45a; --g2:#5aa832; --sunop:.85; }
body.t-forest { --s1:#b9e8c9; --s2:#8fd8a8; --s3:#4f9e63; --g1:#4f9e63; --g2:#2f7a45; }
body.t-bubble { --s1:#9fd8ff; --s2:#cdeeff; --s3:#e8f0ff; --g1:#a8e063; --g2:#6fbf3a; }
body.t-space { --s1:#080c26; --s2:#161a45; --s3:#2a1f63; --g1:#14183c; --g2:#0b0e28; --sunop:0; --moonop:0; --starop:1; --cloudop:0; }
body.t-candy { --s1:#ffd6f2; --s2:#e6f0ff; --s3:#fff0d6; --g1:#ffb3d9; --g2:#f78fc0; }
body.t-toys { --s1:#ffe6b3; --s2:#e8f0ff; --s3:#f7e0ff; --g1:#f5c98a; --g2:#d9a15b; }

#sky { position:absolute; inset:0; background:linear-gradient(var(--s1) 0%, var(--s2) 42%, var(--s3) 72%, var(--g1) 88%, var(--g2) 100%); transition:background .5s; }
#sun { position:absolute; top:5%; right:6%; width:15vmin; height:15vmin; border-radius:50%; opacity:var(--sunop);
  background:radial-gradient(circle at 35% 35%, #fff7c0, #ffd93b 70%); box-shadow:0 0 60px 20px rgba(255,220,60,.5);
  animation:sunPulse 4s ease-in-out infinite; transition:opacity .5s; }
@keyframes sunPulse { 50% { box-shadow:0 0 80px 30px rgba(255,220,60,.68);} }
#moon { position:absolute; top:6%; right:10%; width:13vmin; height:13vmin; border-radius:50%; opacity:var(--moonop);
  background:radial-gradient(circle at 38% 34%, #fffdf0, #ffe9a8 72%); box-shadow:0 0 50px 16px rgba(255,240,180,.35); transition:opacity .5s; }
#stars { position:absolute; inset:0; opacity:var(--starop); transition:opacity .5s; }
#stars i { position:absolute; background:#fff; border-radius:50%; animation:twinkle 2.4s ease-in-out infinite; }
@keyframes twinkle { 0%,100% { opacity:.35; transform:scale(.8);} 50% { opacity:1; transform:scale(1.2);} }
.cloud { position:absolute; background:#fff; border-radius:50px; opacity:calc(.92 * var(--cloudop)); width:22vmin; height:7vmin; animation:drift linear infinite; }
.cloud::before,.cloud::after { content:''; position:absolute; background:#fff; border-radius:50%; }
.cloud::before { width:9vmin; height:9vmin; top:-4.5vmin; left:3vmin; }
.cloud::after { width:7vmin; height:7vmin; top:-3vmin; right:3vmin; }
.c1 { top:8%; animation-duration:38s; } .c2 { top:16%; animation-duration:52s; animation-delay:-20s; transform:scale(.7);}
.c3 { top:4%; animation-duration:64s; animation-delay:-40s; transform:scale(1.15);}
@keyframes drift { from { left:-30%; } to { left:110%; } }

/* ================= field ================= */
#field { position:absolute; left:0; right:0; bottom:0; top:19%; }
#decor { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
#holes { position:absolute; inset:0; display:grid; gap:2.2vmin; align-content:center; justify-content:center; }
#holes.cols3 { grid-template-columns:repeat(3, 1fr); width:min(98vw, 64dvh); margin:0 auto; }
#holes.cols4 { grid-template-columns:repeat(4, 1fr); width:min(96vw, 92dvh); margin:0 auto; }
#stage { position:absolute; inset:0; }
body.t-street #field { background:linear-gradient(#565d6b 0%, #3d434e 40%, #2b3038 100%); }
body.t-street .lane { border-top:4px dashed rgba(255,255,255,.55); background:transparent; }
body.t-street .lane:first-child { border-top:none; }
body.t-street #decor { background:linear-gradient(#7b8494 0, #7b8494 6%, transparent 6%); }
#waterline { position:absolute; left:0; right:0; bottom:0; height:22%; background:linear-gradient(#5fd0f5 0%, #2aa3d8 35%, #146e9c 100%);
  border-radius:50% 50% 0 0 / 10% 10% 0 0; box-shadow:inset 0 8px 14px rgba(255,255,255,.45), 0 -4px 0 rgba(255,255,255,.35); z-index:1; }
#waterline::after { content:''; position:absolute; left:0; right:0; top:12%; height:4px; background:rgba(255,255,255,.45); border-radius:50%; }

.hole { position:relative; aspect-ratio:1/1; z-index:2; }
.hole .pit { position:absolute; bottom:2%; left:4%; right:4%; height:32%; background:radial-gradient(ellipse at 50% 40%, #5a3a1e 0%, #7a5126 65%, #8f6a33 100%);
  border-radius:50%; box-shadow:inset 0 6px 10px rgba(0,0,0,.55), 0 3px 0 rgba(255,255,255,.18); }
.hole .grass { position:absolute; bottom:0; left:0; right:0; height:12%; border-radius:50%; background:linear-gradient(var(--g1), var(--g2)); box-shadow:0 2px 4px rgba(0,0,0,.15); }
.animal { position:absolute; left:8%; right:8%; bottom:10%; height:88%; transform:translateY(115%) scale(1);
  transition:transform .17s cubic-bezier(.34,1.56,.64,1); cursor:pointer; will-change:transform; z-index:2; filter:drop-shadow(0 4px 4px rgba(0,0,0,.18)); }
.animal.up { transform:translateY(0) scale(1); }
.animal.pop { transform:translateY(-10%) scale(1.28); opacity:0; transition:transform .16s ease-out, opacity .16s ease-out; }
.animal.escape { transform:translateY(115%); transition:transform .3s ease-in; }
.animal svg { width:100%; height:100%; display:block; }
.animal.golden { filter:drop-shadow(0 0 12px #ffd93b) drop-shadow(0 4px 4px rgba(0,0,0,.2)); animation:goldGlow .5s ease-in-out infinite alternate; }
@keyframes goldGlow { to { filter:drop-shadow(0 0 22px #fff176) drop-shadow(0 4px 4px rgba(0,0,0,.2)); } }
.animal.star { filter:drop-shadow(0 0 14px #ff9ff3) drop-shadow(0 4px 4px rgba(0,0,0,.2)); animation:starGlow .4s ease-in-out infinite alternate; }
@keyframes starGlow { to { filter:drop-shadow(0 0 24px #f368e0) drop-shadow(0 4px 4px rgba(0,0,0,.2)); } }
.animal.danger { filter:drop-shadow(0 0 10px rgba(255,60,60,.85)); }
.animal.sil { filter:brightness(0) drop-shadow(0 0 6px rgba(120,150,255,.7)); }
.animal.sil svg { opacity:1; }

/* ================= HUD ================= */
#hud { direction:ltr; position:absolute; top:0; left:0; right:0; display:grid;
  grid-template-columns:auto 1fr auto; align-items:start;
  padding:calc(8px + env(safe-area-inset-top)) 10px 0; z-index:40; gap:8px; }
.hud-pill { background:var(--hudbg); border-radius:999px; padding:8px 16px; display:flex; align-items:center; gap:8px;
  box-shadow:0 3px 8px rgba(0,0,0,.18); font-size:clamp(20px,5.5vmin,30px); font-weight:800; color:var(--ink); min-width:96px; }
.hud-pill .hud-ico { font-size:1em; }
#score { font-variant-numeric:tabular-nums; transition:transform .12s; display:inline-block; }
#score.bump { transform:scale(1.3); color:#f39c12; }
.hud-mid { display:flex; flex-direction:column; align-items:center; gap:6px; min-width:0; padding:0 6px; }
#progressWrap { position:relative; width:100%; height:22px; background:rgba(255,255,255,.55); border-radius:999px; box-shadow:inset 0 2px 4px rgba(0,0,0,.15); }
#progressFill { height:100%; width:0%; border-radius:999px; background:linear-gradient(90deg,#ffd93b,#ff9f1a); transition:width .25s ease; box-shadow:0 0 8px rgba(255,190,40,.8); }
#levelBadge { position:absolute; right:-8px; top:50%; transform:translateY(-50%); min-width:34px; height:34px; padding:0 6px; border-radius:999px;
  background:#ff9f1a; color:#fff; font-weight:900; font-size:18px; display:flex; align-items:center; justify-content:center;
  box-shadow:0 3px 6px rgba(0,0,0,.25); border:3px solid #fff; }
#comboWrap { position:relative; width:70%; height:16px; background:rgba(255,255,255,.45); border-radius:999px; }
#comboFill { height:100%; width:0%; border-radius:999px; background:linear-gradient(90deg,#ff6b9d,#ee5253); transition:width .15s; }
#comboTxt { position:absolute; left:50%; top:-26px; transform:translateX(-50%); font-size:clamp(18px,5vmin,26px); font-weight:900; color:#ee5253;
  text-shadow:0 2px 0 #fff, 0 0 12px rgba(255,255,255,.9); animation:comboPulse .3s ease; }
@keyframes comboPulse { 0% { transform:translateX(-50%) scale(1.6);} 100% { transform:translateX(-50%) scale(1);} }
.hud-btn { width:52px; height:52px; border-radius:50%; border:none; background:rgba(255,255,255,.92); font-size:24px;
  box-shadow:0 3px 8px rgba(0,0,0,.2); cursor:pointer; display:flex; align-items:center; justify-content:center; flex:none; }
.hud-btn:active { transform:scale(.9); }
.hud-btn.corner { position:absolute; top:calc(10px + env(safe-area-inset-top)); left:12px; }
`;document.head.appendChild(s);})();
