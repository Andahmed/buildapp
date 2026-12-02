/**
 * The single-file HTML shell: RTL Arabic, embedded Cairo woff2 (arabic
 * subset, variable weight), strict CSP with no network, HUD + canvas +
 * touch controls + overlay. Everything the game needs is inline.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { escapeHtml } from "../util/escape.js";

const here = dirname(fileURLToPath(import.meta.url));
const FONT_B64 = readFileSync(join(here, "font-cairo-arabic.b64.txt"), "utf8").trim();

const CSS = `
@font-face{font-family:'Cairo';font-style:normal;font-weight:200 1000;font-display:swap;
src:url(data:font/woff2;base64,__FONT__) format('woff2');
unicode-range:U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC;}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#101820}
body{display:flex;flex-direction:column;min-height:100svh;font-family:'Cairo',system-ui,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
#hud{display:flex;justify-content:space-around;gap:8px;padding:10px 12px 6px;font-weight:700}
.hud-box{min-width:64px;padding:6px 10px;border:1px solid #ffffff2e;border-radius:12px;background:#ffffff14;text-align:center;font-size:15px}
.hud-box small{display:block;font-size:10px;color:#ffffff9e;font-weight:400}
main{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:4px 10px}
canvas{display:block;max-width:100%;max-height:100%;border-radius:16px;background:#222;touch-action:none}
#controls,#controls-p2{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px calc(14px + env(safe-area-inset-bottom))}
.cluster{display:flex;gap:10px}
button{font-family:inherit;cursor:pointer;touch-action:manipulation;color:#fff}
.ctrl{min-width:64px;height:56px;border:2px solid var(--accent,#C8102E);border-radius:16px;background:#ffffff14;font-size:24px;font-weight:900}
.ctrl:active{background:var(--accent,#C8102E)}
#overlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0a0f1acc;backdrop-filter:blur(6px);z-index:5;text-align:center;padding:20px}
.panel{width:min(100%,320px);padding:24px 18px;border:1px solid #ffffff33;border-radius:22px;background:#16202bee;box-shadow:0 18px 50px #0007}
#message{white-space:pre-line;font-size:20px;font-weight:700;line-height:2;margin:0 0 18px}
#start{width:100%;min-height:52px;border:0;border-radius:14px;background:var(--accent,#C8102E);color:#fff;font-size:19px;font-weight:900}
#titlebar{padding:10px 14px 0;text-align:center;font-size:13px;color:#ffffff80;font-weight:400}
#teambar{display:flex;align-items:center;justify-content:center;gap:8px;padding:4px 12px 0;font-size:15px;direction:ltr}
#teambar .team{display:flex;align-items:center;gap:6px;font-weight:900}
#teambar .chip{width:14px;height:14px;border-radius:4px;border:1px solid #ffffff55;display:inline-block}
#teambar .vs{color:#ffffff80;font-weight:400}
#teambar .sim{margin-inline-start:8px;padding:2px 8px;border-radius:8px;background:var(--accent,#C8102E);font-size:11px;font-weight:900}
`;

export function shell({ title, accent, canvasW, canvasH, teambar = "", bodyScripts }) {
  const css = CSS.replace("__FONT__", FONT_B64);
  return [
    "<!doctype html>",
    '<html lang="ar" dir="rtl">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; font-src data:; img-src data:; connect-src \'none\'; media-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">',
    `<title>${escapeHtml(title)}</title>`,
    `<style>:root{--accent:${escapeHtml(accent)}}${css}</style>`,
    "</head>",
    "<body>",
    `<div id="titlebar">${escapeHtml(title)}</div>`,
    teambar,
    '<div id="hud">',
    '<div class="hud-box" id="hud-score-box"><span id="hud-score">0</span><small>النقاط</small></div>',
    '<div class="hud-box" id="hud-lives-box"><span id="hud-lives"></span><small>المحاولات</small></div>',
    '<div class="hud-box" id="hud-timer-box"><span id="hud-timer"></span><small>الوقت</small></div>',
    '<div class="hud-box" id="hud-level-box"><span id="hud-level"></span><small>المرحلة</small></div>',
    "</div>",
    "<main>",
    `<canvas id="game" width="${canvasW}" height="${canvasH}"></canvas>`,
    '<div id="overlay"><div class="panel"><p id="message"></p><button id="start">ابدأ</button></div></div>',
    "</main>",
    '<div id="controls">',
    '<div class="cluster"><button class="ctrl" data-key="right">▶</button><button class="ctrl" data-key="left">◀</button></div>',
    '<div class="cluster"><button class="ctrl" data-key="action">●</button></div>',
    "</div>",
    '<div id="controls-p2" style="display:none">',
    '<div class="cluster"><button class="ctrl" data-key2="right">▶</button><button class="ctrl" data-key2="left">◀</button></div>',
    '<div class="cluster"><button class="ctrl" data-key2="action">●</button></div>',
    "</div>",
    bodyScripts,
    "</body></html>",
  ].join("\n");
}
