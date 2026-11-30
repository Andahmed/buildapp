// Paired smoke test: same commit, model, prompt, settings; retrieval OFF vs ON. Held-out task (Mastermind) is not in data/training.
// tsx scripts/paired-smoke.ts arm=off|on   (one arm per call; result JSON saved in /downloads/paired-<arm>.json)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const arm = (process.argv[2] || "off").replace("arm=", "");
if (arm === "on") process.env.CODE_RETRIEVAL = "1"; else delete process.env.CODE_RETRIEVAL;
import { codeRetrievalContext, buildIndex } from "../src/lib/code-retrieval";
const MODEL = { url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions", model: "gpt-oss-120b" };
const TASK = `Build a playable Mastermind (code breaker) game as ONE self-contained HTML file (inline CSS and JS, no libraries, no images). The computer picks a secret code of 4 pegs from 6 colors (repeats allowed). The human has 10 guesses. Required DOM hooks for automated testing: six color buttons with class "color" (clicking one appends that color to the current guess, up to 4); a button id "submit" that submits the current 4-peg guess; each submitted guess stays visible as an element with class "guess-row" that also shows its feedback (black = right color and place, white = right color wrong place); an element id "status" that shows the game state and contains the word WIN or LOSE when the game ends; a button id "restart". Show the current guess being built. Reply with the HTML only.`;
const SYSTEM = "You are a careful game developer. Reply with ONE complete HTML file only.";
const HARNESS = `<script>(function(){var errs=[];window.addEventListener('error',function(e){errs.push(String(e.message))});
var log={clicks:0,submits:0,maxRows:0};function q(s){return document.querySelector(s)}function qa(s){return document.querySelectorAll(s)}
var cols=qa('.color');log.colorButtons=cols.length;log.hasSubmit=!!q('#submit');log.hasRestart=!!q('#restart');log.hasStatus=!!q('#status');
var n=0;var iv=setInterval(function(){try{n++;var st=(q('#status')||{}).textContent||'';if(/WIN|LOSE/.test(st)){log.over=true;clearInterval(iv);fin();return}
for(var k=0;k<4&&cols.length;k++){cols[(n+k)%cols.length].click();log.clicks++}var s=q('#submit');if(s){s.click();log.submits++}
log.maxRows=Math.max(log.maxRows,qa('.guess-row').length);if(n>40){clearInterval(iv);fin()}}catch(e){errs.push('H:'+e.message)}},120);
function fin(){log.finalStatus=((q('#status')||{}).textContent||'').slice(0,80);log.badText=/undefined|NaN|null/.test(document.body.innerText.replace(/\\{.*\\}/s,''));log.errors=errs.slice(0,5);var p=document.createElement('pre');p.id='__report';p.textContent=JSON.stringify(log);document.body.appendChild(p)}})();</script>`;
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
  const idx = buildIndex(); const ctx = codeRetrievalContext("Mastermind code breaker game html javascript");
  const prompt = TASK + (arm === "on" ? ctx : "");
  const g = await gen(prompt); const res: any = { arm, commit: process.env.COMMIT || "", model: g.model, configured_model: MODEL.model, temperature: 0, seed: 7, indexDocs: idx.docs, retrievedBlockChars: ctx.length, retrievedSources: [...ctx.matchAll(/المصدر: (\S+)/g)].map((m) => m[1]), genSeconds: g.genSeconds, non200: g.retriesNon200 };
  if (g.failed || !/<\/html>/i.test(g.html)) { res.outcome = "NO OUTPUT (provider failed or incomplete html)"; fs.writeFileSync(`/downloads/paired-${arm}.json`, JSON.stringify(res, null, 1)); console.log(res); return; }
  fs.writeFileSync(`/downloads/paired-${arm}.html`, g.html);
  const tp = `/downloads/paired-${arm}.test.html`; fs.writeFileSync(tp, g.html.replace(/<\/body>/i, HARNESS + "</body>"));
  const base = ["--headless=new", "--no-sandbox", "--disable-gpu", "--window-size=1000,800", "--virtual-time-budget=30000"];
  const t0 = Date.now(); let dom = ""; try { dom = execFileSync("google-chrome", [...base, "--dump-dom", "file://" + tp], { timeout: 80000, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }).toString(); } catch {}
  try { execFileSync("google-chrome", [...base, "--screenshot=/downloads/paired-" + arm + ".png", "file://" + tp], { timeout: 80000, stdio: "ignore" }); } catch {}
  res.testSeconds = (Date.now() - t0) / 1000; res.htmlBytes = g.html.length;
  const m = dom.match(/<pre id="__report">([\s\S]*?)<\/pre>/);
  try { res.report = JSON.parse(m![1].replace(/&quot;/g, '"').replace(/&amp;/g, "&")); } catch { res.report = null; }
  const r = res.report;
  res.score = r ? { completed_to_end: !!r.over, controls_ok: r.colorButtons >= 6 && r.hasSubmit && r.hasRestart && r.hasStatus, visible_board_rows: r.maxRows, render_errors: r.errors.length + (r.badText ? 1 : 0) } : { completed_to_end: false, controls_ok: false, visible_board_rows: 0, render_errors: -1 };
  fs.writeFileSync(`/downloads/paired-${arm}.json`, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1));
})();
