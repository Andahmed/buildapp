// @ts-expect-error Bun exposes this built-in module at test runtime; it is not part of the app type environment.
import { describe, expect, test } from "bun:test";
import { inspectGeneratedGame } from "../src/lib/games/pipeline";

const validGame = `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><div id="hud"></div><canvas id="game" width="800" height="450"></canvas>
<div id="overlay"><p id="message">ابدأ</p><button id="start">ابدأ</button></div>
<button data-key="left">يسار</button><button data-key="right">يمين</button><button data-key="jump">قفز</button><button data-key="attack">هجوم</button>
<script>
const c=document.querySelector("#game"),x=c.getContext("2d"),overlay=document.querySelector("#overlay"),msg=document.querySelector("#message"),start=document.querySelector("#start"),keys={left:false,right:false};
let level=1, running=false,p={x:10,y:10,w:10,h:10};
function loop(){if(!running)return;const left=!!keys.left,right=!!keys.right;p.x+=(Number(right)-Number(left));x.fillRect(p.x,p.y,p.w,p.h);requestAnimationFrame(loop)}
function begin(){overlay.style.display="none";running=true;requestAnimationFrame(loop)}
function end(){running=false;overlay.style.display="block";msg.textContent="Game Over"}
start.addEventListener("click",begin);
document.addEventListener("keydown",()=>{});document.addEventListener("keyup",()=>{});
document.querySelectorAll("[data-key]").forEach(button=>button.addEventListener("pointerdown",()=>{keys[button.dataset.key]=true}));
function nextLevel(){level+=1}
end;
</script></body></html>`;

describe("Prompt-to-Game automatic inspection", () => {
  test("accepts a complete offline HTML game with stages and both input modes", () => {
    const result = inspectGeneratedGame(validGame);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.html).toContain("<!doctype html>");
  });

  test("rejects invalid JavaScript and missing gameplay controls", () => {
    const broken = validGame.replace("let level=1, running=false", "let level=, running=false").replace('button.addEventListener("pointerdown",()=>{keys[button.dataset.key]=true})', 'button.addEventListener("touchmove",()=>{})');
    const result = inspectGeneratedGame(broken);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes("SyntaxError"))).toBe(true);
    expect(result.errors.some((error) => error.includes("اللمس"))).toBe(true);
  });

  test("rejects network-dependent generated games", () => {
    const networkGame = validGame.replace("let level=1, running=false", 'let level=1; fetch("https://example.com"); let running=false');
    const result = inspectGeneratedGame(networkGame);
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes("fetch"))).toBe(true);
  });
});
