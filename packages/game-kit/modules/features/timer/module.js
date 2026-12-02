registerKitModule("features.timer", function create(ctx) {
  "use strict";
  if (ctx.params.direction === "down") ctx.state.timeLeft = ctx.params.seconds;
  var fired = false;
  function fmt(s) {
    s = Math.max(0, Math.ceil(s));
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }
  return {
    update: function (dt) {
      if (ctx.state.phase !== "playing" || ctx.state.data.__paused) return;
      if (ctx.params.direction === "down") {
        ctx.state.timeLeft = Math.max(0, (ctx.state.timeLeft || 0) - dt);
        if (ctx.dom.hudTimer) ctx.dom.hudTimer.textContent = fmt(ctx.state.timeLeft);
        if (ctx.state.timeLeft <= 0 && !fired) {
          fired = true;
          if (ctx.params.on_timeout === "lose") ctx.services["core.loop"].end("lose");
          else ctx.bus.emit("timeout");
        }
      } else {
        if (ctx.dom.hudTimer) ctx.dom.hudTimer.textContent = fmt(ctx.state.elapsed);
      }
    },
  };
});
