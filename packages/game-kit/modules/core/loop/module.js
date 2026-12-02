registerKitModule("core.loop", function create(ctx) {
  "use strict";
  var paused = false;
  function onVis() {
    if (ctx.params.pause_on_hidden && typeof document !== "undefined" && document.hidden && ctx.state.phase === "playing") {
      paused = true;
      ctx.bus.emit("paused");
    }
  }
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("visibilitychange", onVis);
  }
  ctx.state.data.__paused = false;
  var service = {
    isPaused: function () { return paused; },
    resume: function () { paused = false; ctx.state.data.__paused = false; },
    /** End the game: outcome "win" | "lose" | "draw", optional Arabic message. */
    end: function (outcome, message) {
      if (ctx.state.phase !== "playing") return;
      ctx.state.phase = "over";
      ctx.state.outcome = outcome;
      if (message) ctx.state.message = message;
    },
  };
  return {
    service: service,
    update: function () {
      if (paused && (typeof document === "undefined" || !document.hidden)) {
        // stay paused until the player taps the canvas / a button
      }
      ctx.state.data.__paused = paused;
      if (paused && ctx.services["input.touch"] && ctx.services["input.touch"].takeTap()) {
        service.resume();
      }
    },
  };
});
