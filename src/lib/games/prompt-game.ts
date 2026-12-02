export type PromptGameTheme = {
  background: string;
  glow: string;
  accent: string;
  accentSoft: string;
  obstacle: string;
};

function themeForPrompt(prompt: string): PromptGameTheme {
  const value = prompt.toLowerCase();
  if (/بحر|محيط|ماء|سمك|ocean|sea|water/.test(value)) {
    return { background: "#082f49", glow: "#0e7490", accent: "#67e8f9", accentSoft: "#cffafe", obstacle: "#fb7185" };
  }
  if (/غابة|غابات|شجر|طبيعة|forest|jungle|nature/.test(value)) {
    return { background: "#052e16", glow: "#15803d", accent: "#86efac", accentSoft: "#dcfce7", obstacle: "#fb923c" };
  }
  if (/نار|بركان|صحراء|شمس|fire|volcano|desert|sun/.test(value)) {
    return { background: "#431407", glow: "#c2410c", accent: "#fdba74", accentSoft: "#ffedd5", obstacle: "#f43f5e" };
  }
  return { background: "#171044", glow: "#4338ca", accent: "#c4b5fd", accentSoft: "#ede9fe", obstacle: "#fb7185" };
}

function jsonForHtml(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

/**
 * Offline-safe, fully playable starter used when every configured AI provider is unavailable.
 * The prompt still controls the title, mission copy and visual theme; the UI clearly labels
 * this as the built-in fallback rather than claiming an AI model generated it.
 */
export function buildPromptGameHtml(prompt: string, title: string): string {
  const theme = themeForPrompt(prompt);
  const safeTitle = jsonForHtml(title.slice(0, 80) || "مهمة النجوم");
  const safePrompt = jsonForHtml(prompt.slice(0, 180));
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="${theme.background}">
<title>${title.replace(/[&<>"]/g, "")}</title>
<style>
:root{color-scheme:dark;--bg:${theme.background};--glow:${theme.glow};--accent:${theme.accent};--soft:${theme.accentSoft};--danger:${theme.obstacle}}
*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:var(--bg);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;touch-action:pan-y}
body{display:flex;flex-direction:column;min-height:100svh;background:radial-gradient(circle at 50% 5%,var(--glow),var(--bg) 65%)}
header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px 8px}
.brand{min-width:0}.brand strong{display:block;font-size:clamp(14px,4vw,19px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.brand small{display:block;color:#ffffffa8;font-size:10px;margin-top:3px}
.stats{display:flex;gap:7px}.stat{min-width:58px;padding:7px 9px;border:1px solid #ffffff24;border-radius:12px;background:#ffffff12;text-align:center}.stat b{display:block;font-size:18px;line-height:1.1}.stat span{font-size:9px;color:#ffffffa8}
main{position:relative;flex:1;min-height:0;padding:4px 10px 10px;display:flex;flex-direction:column}
#stage{position:relative;flex:1;min-height:180px;border:1px solid #ffffff25;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,#ffffff0b,#00000020);box-shadow:inset 0 0 45px #0003}
canvas{display:block;width:100%;height:100%;touch-action:none}
.overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:#08051dcc;backdrop-filter:blur(8px);text-align:center}
.panel{width:min(100%,310px);padding:22px 18px;border:1px solid #ffffff30;border-radius:22px;background:#ffffff12;box-shadow:0 18px 50px #0005}
.panel .emoji{font-size:42px}.panel h1{font-size:23px;margin:8px 0}.panel p{font-size:12px;line-height:1.9;color:#ffffffc4;margin:8px 0 16px}
button{font:inherit;cursor:pointer;touch-action:manipulation}
.primary{width:100%;border:0;border-radius:14px;padding:13px 16px;background:var(--accent);color:#17112c;font-weight:900;font-size:15px}
.controls{display:flex;justify-content:center;gap:12px;padding:10px 0 0}
.ctrl{width:74px;height:54px;border:1px solid #ffffff35;border-radius:16px;background:#ffffff14;color:#fff;font-size:24px;font-weight:900;user-select:none;-webkit-user-select:none}
.ctrl:active{background:var(--accent);color:var(--bg);transform:scale(.97)}
.help{text-align:center;color:#ffffff9c;font-size:10px;padding:7px 4px 0}
@media(min-height:760px){.controls{padding-top:14px}.ctrl{height:60px}}
</style>
</head>
<body>
<header>
 <div class="brand"><strong id="gameTitle"></strong><small>لعبة أركيد مصغّرة · تعمل بدون اتصال خارجي</small></div>
 <div class="stats"><div class="stat"><b id="score">0</b><span>النقاط</span></div><div class="stat"><b id="lives">3</b><span>المحاولات</span></div><div class="stat"><b id="time">45</b><span>ثانية</span></div></div>
</header>
<main>
 <div id="stage">
  <canvas id="game" aria-label="ساحة اللعب"></canvas>
  <div class="overlay" id="overlay">
   <div class="panel"><div class="emoji">🌟</div><h1 id="overlayTitle">مهمة النجوم</h1><p id="overlayText">حرّك المركبة واجمع النجوم المتوهجة، وتجنّب الشهب. اجمع 12 نجمة قبل انتهاء الوقت!</p><button class="primary" id="start">ابدأ اللعب</button></div>
  </div>
 </div>
 <div class="controls"><button class="ctrl" id="left" aria-label="تحرك يساراً">◀</button><button class="ctrl" id="right" aria-label="تحرك يميناً">▶</button></div>
 <div class="help">استخدم الأسهم أو A / D، أو أزرار اللمس أسفل الشاشة · اجمع 12 نجمة للفوز</div>
</main>
<script>
(()=>{
"use strict";
const TITLE=${safeTitle}, PROMPT=${safePrompt};
const title=document.getElementById("gameTitle"), overlayTitle=document.getElementById("overlayTitle");
title.textContent=TITLE;overlayTitle.textContent=TITLE;
const overlayText=document.getElementById("overlayText");
overlayText.textContent="فكرتك: "+PROMPT+" — اجمع 12 نجمة وتجنّب الشهب خلال 45 ثانية.";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const stage=document.getElementById("stage");
const scoreEl=document.getElementById("score"),livesEl=document.getElementById("lives"),timeEl=document.getElementById("time");
const overlay=document.getElementById("overlay"),startBtn=document.getElementById("start");
let w=0,h=0,dpr=1,player,stars,rocks,score,lives,timeLeft,last=0,spawn=0,raf=0,running=false,keys={left:false,right:false};
const target=12,duration=45;
function resize(){const r=stage.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);w=Math.max(1,r.width);h=Math.max(1,r.height);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(player)player.y=h-42}
new ResizeObserver(resize).observe(stage);resize();
function reset(){score=0;lives=3;timeLeft=duration;spawn=0;stars=[];rocks=[];player={x:w/2,y:h-42,r:15,speed:Math.max(220,w*.62)};last=performance.now();updateHud()}
function updateHud(){scoreEl.textContent=score;livesEl.textContent=lives;timeEl.textContent=Math.ceil(timeLeft)}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function draw(){
 ctx.clearRect(0,0,w,h);
 const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"${theme.glow}55");g.addColorStop(1,"${theme.background}");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(let i=0;i<32;i++){const x=(i*97)%w,y=(i*139+performance.now()*.012)%h;circle(x,y,1,"#ffffff55")}
 for(const s of stars){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(performance.now()*.002);ctx.fillStyle="${theme.accent}";ctx.shadowColor="${theme.accent}";ctx.shadowBlur=14;ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5:11;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore()}
 for(const r of rocks){circle(r.x,r.y,r.r,"${theme.obstacle}");circle(r.x-r.r*.25,r.y-r.r*.25,r.r*.28,"#ffffff66")}
 ctx.save();ctx.translate(player.x,player.y);ctx.shadowColor="${theme.accent}";ctx.shadowBlur=18;ctx.fillStyle="${theme.accent}";ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(15,15);ctx.lineTo(0,9);ctx.lineTo(-15,15);ctx.closePath();ctx.fill();ctx.restore();
}
function end(won){running=false;cancelAnimationFrame(raf);overlay.style.display="flex";document.querySelector(".emoji").textContent=won?"🏆":"💫";overlayTitle.textContent=won?"أحسنت! فزت 🎉":"انتهت المحاولة";overlayText.textContent=won?"جمعت "+score+" نجمة. تقدر تلعب مرة تانية!":"جمعت "+score+" نجمة. جرّب تاني وحاول توصل إلى "+target+" نجمة.";startBtn.textContent="العب مرة أخرى"}
function update(now){
 if(!running)return;const dt=Math.min((now-last)/1000,.04);last=now;timeLeft-=dt;spawn-=dt;
 if(keys.left)player.x-=player.speed*dt;if(keys.right)player.x+=player.speed*dt;player.x=Math.max(18,Math.min(w-18,player.x));
 if(spawn<=0){stars.push({x:20+Math.random()*Math.max(1,w-40),y:-15,r:10,v:115+Math.random()*75});if(Math.random()<.48)rocks.push({x:20+Math.random()*Math.max(1,w-40),y:-18,r:11+Math.random()*5,v:135+Math.random()*90});spawn=.48}
 for(let i=stars.length-1;i>=0;i--){const s=stars[i];s.y+=s.v*dt;if(Math.hypot(s.x-player.x,s.y-player.y)<s.r+13){stars.splice(i,1);score++;updateHud();if(score>=target){end(true);return}}else if(s.y>h+20)stars.splice(i,1)}
 for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];r.y+=r.v*dt;if(Math.hypot(r.x-player.x,r.y-player.y)<r.r+11){rocks.splice(i,1);lives--;updateHud();if(lives<=0){end(false);return}}else if(r.y>h+25)rocks.splice(i,1)}
 if(timeLeft<=0){end(score>=target);return}updateHud();draw();raf=requestAnimationFrame(update)
}
function start(){cancelAnimationFrame(raf);reset();overlay.style.display="none";running=true;draw();raf=requestAnimationFrame(update)}
startBtn.addEventListener("click",start);
function bindHold(id,key){const el=document.getElementById(id);const on=ev=>{ev.preventDefault();keys[key]=true};const off=ev=>{ev.preventDefault();keys[key]=false};el.addEventListener("pointerdown",on);["pointerup","pointercancel","pointerleave"].forEach(e=>el.addEventListener(e,off))}
bindHold("left","left");bindHold("right","right");
window.addEventListener("keydown",e=>{if(["ArrowLeft","a","A"].includes(e.key)){keys.left=true;e.preventDefault()}if(["ArrowRight","d","D"].includes(e.key)){keys.right=true;e.preventDefault()}});
window.addEventListener("keyup",e=>{if(["ArrowLeft","a","A"].includes(e.key))keys.left=false;if(["ArrowRight","d","D"].includes(e.key))keys.right=false});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&running){running=false;cancelAnimationFrame(raf);overlay.style.display="flex";overlayTitle.textContent="اللعبة متوقفة";overlayText.textContent="ارجع للعب واضغط متابعة لبدء جولة جديدة.";startBtn.textContent="متابعة"}});
reset();draw();
})();
</script>
</body>
</html>`;
}
