registerKitModule("core.storage", function create(ctx) {
  "use strict";
  var key = "kit-best-" + (ctx.spec.genre + ":" + ctx.spec.mode + ":" + ctx.spec.theme);
  function getBest() {
    if (!ctx.params.enabled) return 0;
    try { return Number(window.localStorage.getItem(key)) || 0; } catch (e) { return 0; }
  }
  function setBest(v) {
    if (!ctx.params.enabled) return;
    try { window.localStorage.setItem(key, String(v)); } catch (e) { /* private mode */ }
  }
  ctx.bus.on("gameover", function () {
    var best = getBest();
    if (ctx.state.score > best) {
      setBest(ctx.state.score);
      var nb = ctx.t("new_best");
      ctx.state.message = ctx.state.message ? ctx.state.message + "\n" + nb : nb;
    } else if (best > 0) {
      var line = ctx.t("best_score") + ": " + best;
      ctx.state.message = ctx.state.message ? ctx.state.message + "\n" + line : line;
    }
  });
  return { service: { getBest: getBest, setBest: setBest } };
});
