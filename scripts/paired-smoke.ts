// Paired smoke test: same commit, model, prompt, settings; retrieval OFF vs ON. Held-out task (Mastermind) is not in data/training.
// tsx scripts/paired-smoke.ts arm=off|on   (one arm per call; result JSON saved in /downloads/paired-<arm>.json)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const arm = (process.argv[2] || "off").replace("arm=", ""); const taskName = process.argv[3] || "mastermind";
if (arm === "on") process.env.CODE_RETRIEVAL = "1"; else delete process.env.CODE_RETRIEVAL;
import { codeRetrievalContext, buildIndex } from "../src/lib/code-retrieval";
const MODEL = { url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions", model: "gpt-oss-120b" };
const TASKS: Record<string, { prompt: string; query: string; exclude?: string; harness: string; }> = {
  mastermind: { query: "Mastermind code breaker game html javascript", harness: "", prompt: `Build a playable Mastermind (code breaker) game as ONE self-contained HTML file (inline CSS and JS, no libraries, no images). The computer picks a secret code of 4 pegs from 6 colors (repeats allowed). The human has 10 guesses. Required DOM hooks for automated testing: six color buttons with class "color" (clicking one appends that color to the current guess, up to 4); a button id "submit" that submits the current 4-peg guess; each submitted guess stays visible as an element with class "guess-row" that also shows its feedback (black = right color and place, white = right color wrong place); an element id "status" that shows the game state and contains the word WIN or LOSE when the game ends; a button id "restart". Show the current guess being built. Reply with the HTML only.` },
  connect4: { query: "Connect Four 4 in a row game board grid minimax html javascript", exclude: "connect|four.?in.?a.?row|4.?in.?a.?row|fourinarow", harness: "c4", prompt: `Build a playable Connect Four game, human (red) vs computer (yellow), as ONE self-contained HTML file (inline CSS and JS, no libraries, no images). 7 columns by 6 rows, pieces drop to the lowest free cell, 4 in a row horizontally, vertically or diagonally wins, full board is a draw. Required DOM hooks for automated testing: seven column buttons with class "col" (clicking drops the human's piece); the 42 board cells are elements with class "cell" and a piece in a cell adds class "red" or "yellow" to it; the computer replies automatically within 400 ms after the human move; an element id "status" shows whose turn it is and contains the word WIN, LOSE or DRAW when the game ends (WIN means the human won); a button id "restart". Reply with the HTML only.` },
};
const T = TASKS[taskName]; const TASK = T.prompt;
if (T.exclude) process.env.CODE_RETRIEVAL_EXCLUDE = T.exclude;
const SYSTEM = "You are a careful game developer. Reply with ONE complete HTML file only.";
const HARNESS_MM = `<script>(function(){var errs=[];window.addEventListener('error',function(e){errs.push(String(e.message))});
var log={clicks:0,submits:0,maxRows:0};function q(s){return document.querySelector(s)}function qa(s){return document.querySelectorAll(s)}
var cols=qa('.color');log.colorButtons=cols.length;log.hasSubmit=!!q('#submit');log.hasRestart=!!q('#restart');log.hasStatus=!!q('#status');
var n=0;var iv=setInterval(function(){try{n++;var st=(q('#status')||{}).textContent||'';if(/WIN|LOSE/.test(st)){log.over=true;clearInterval(iv);fin();return}
for(var k=0;k<4&&cols.length;k++){cols[(n+k)%cols.length].click();log.clicks++}var s=q('#submit');if(s){s.click();log.submits++}
log.maxRows=Math.max(log.maxRows,qa('.guess-row').length);if(n>40){clearInterval(iv);fin()}}catch(e){errs.push('H:'+e.message)}},120);
function fin(){log.finalStatus=((q('#status')||{}).textContent||'').slice(0,80);log.badText=/undefined|NaN|null/.test(document.body.innerText.replace(/\\{.*\\}/s,''));log.errors=errs.slice(0,5);var p=document.createElement('pre');p.id='__report';p.textContent=JSON.stringify(log);document.body.appendChild(p)}})();</script>`;
const HARNESS_C4 = `<script>(function(){var errs=[];window.addEventListener('error',function(e){errs.push(String(e.message))});
var log={clicks:0,maxPieces:0};function q(s){return document.querySelector(s)}function qa(s){return document.querySelectorAll(s)}
var cols=qa('.col');log.colButtons=cols.length;log.cells=qa('.cell').length;log.hasRestart=!!q('#restart');log.hasStatus=!!q('#status');
var n=0;var iv=setInterval(function(){try{n++;var st=(q('#status')||{}).textContent||'';if(/WIN|LOSE|DRAW/.test(st)){log.over=true;clearInterval(iv);fin();return}
if(cols.length){cols[(n*3)%cols.length].click();log.clicks++}log.maxPieces=Math.max(log.maxPieces,qa('.cell.red,.cell.yellow').length);if(n>120){clearInterval(iv);fin()}}catch(e){errs.push('H:'+e.message)}},500);
function fin(){log.finalStatus=((q('#status')||{}).textContent||'').slice(0,80);log.badText=/undefined|NaN|null/.test(document.body.innerText.replace(/\\{.*\\}/s,''));log.errors=errs.slice(0,5);var p=document.createElement('pre');p.id='__report';p.textContent=JSON.stringify(log);document.body.appendChild(p)}})();</script>`;
const HARNESS = T.harness === "c4" ? HARNESS_C4 : HARNESS_MM;
async function gen(prompt: string) {
  const rl: number[] = []; const t0 = Date.now();
  for (let i = 0; i < 6; i++) {
    if (i) await new Promise((z) => setTimeout(z, 12000));
    const r = await fetch(MODEL.url, { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(100000), body: JSON.stringify({ model: MODEL.model, messages: [{ role: "system", content: SYSTEM }, { role: "user", content: prompt }], max_tokens: 12000, temperature: 0, seed: 7 }) }).catch(() => null);
    if (!r) { rl.push(-1); continue; }
    if (r.status === 429) { rl.push(429); continue; }
    if (!r.ok) { rl.push(r.status); continue; }
    const j: any = await r.json(); let t: string = j.choices?.[0]?.message?.content || "";
    const m = t.match(/```(?:html)?\n([\s\S]*?)```/); if (m) t = m[1];
    return { html: t, model: j.model || MODEL.model, genSeconds: (Date.now() - t0) / 1000, retriesNon200: rl };
  }
  return { html: "", model: MODEL.model, genSeconds: (Date.now() - t0) / 1000, retriesNon200: rl, failed: true };
}
(async () => {
  const idx = buildIndex(); const ctx = codeRetrievalContext(process.env.QUERY_FROM_PROMPT === "0" ? T.query : TASK);
  const prompt = TASK + (arm === "on" ? ctx : "");
  const g = await gen(prompt); const res: any = { arm, task: taskName, exclude: T.exclude || null, commit: process.env.COMMIT || "", model: g.model, configured_model: MODEL.model, temperature: 0, seed: 7, indexDocs: idx.docs, retrievedBlockChars: ctx.length, retrievedSources: [...ctx.matchAll(/المصدر: (\S+)/g)].map((m) => m[1]), genSeconds: g.genSeconds, non200: g.retriesNon200 };
  if (g.failed || !/<\/html>/i.test(g.html)) { res.outcome = "NO OUTPUT (provider failed or incomplete html)"; fs.writeFileSync(`/downloads/paired-${taskName}-${arm}.json`, JSON.stringify(res, null, 1)); console.log(res); return; }
  fs.writeFileSync(`/downloads/paired-${taskName}-${arm}.html`, g.html);
  const tp = `/downloads/paired-${taskName}-${arm}.test.html`; fs.writeFileSync(tp, g.html.replace(/<\/body>/i, HARNESS + "</body>"));
  const base = ["--headless=new", "--no-sandbox", "--disable-gpu", "--window-size=1000,800", "--virtual-time-budget=90000"];
  const t0 = Date.now(); let dom = ""; try { dom = execFileSync("google-chrome", [...base, "--dump-dom", "file://" + tp], { timeout: 80000, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }).toString(); } catch {}
  try { execFileSync("google-chrome", [...base, `--screenshot=/downloads/paired-${taskName}-${arm}.png`, "file://" + tp], { timeout: 80000, stdio: "ignore" }); } catch {}
  res.testSeconds = (Date.now() - t0) / 1000; res.htmlBytes = g.html.length;
  const m = dom.match(/<pre id="__report">([\s\S]*?)<\/pre>/);
  try { res.report = JSON.parse(m![1].replace(/&quot;/g, '"').replace(/&amp;/g, "&")); } catch { res.report = null; }
  const r = res.report;
  res.score = taskName === "connect4" ? (r ? { completed_to_end: !!r.over, controls_ok: r.colButtons >= 7 && r.cells === 42 && r.hasRestart && r.hasStatus, visible_board_pieces: r.maxPieces, render_errors: r.errors.length + (r.badText ? 1 : 0) } : { completed_to_end: false, controls_ok: false, visible_board_pieces: 0, render_errors: -1 }) : r ? { completed_to_end: !!r.over, controls_ok: r.colorButtons >= 6 && r.hasSubmit && r.hasRestart && r.hasStatus, visible_board_rows: r.maxRows, render_errors: r.errors.length + (r.badText ? 1 : 0) } : { completed_to_end: false, controls_ok: false, visible_board_rows: 0, render_errors: -1 };
  fs.writeFileSync(`/downloads/paired-${taskName}-${arm}.json`, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1));
})();
