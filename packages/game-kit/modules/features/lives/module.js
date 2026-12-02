registerKitModule("features.lives", function create(ctx) {
  "use strict";
  ctx.state.lives = ctx.params.count;
  var service = {
    loseLife: function () {
      if (ctx.state.lives === null || ctx.state.phase !== "playing") return ctx.state.lives;
      ctx.state.lives -= 1;
      ctx.bus.emit("life", { lives: ctx.state.lives });
      if (ctx.state.lives <= 0) ctx.services["core.loop"].end("lose");
      return ctx.state.lives;
    },
  };
  return {
    service: service,
    update: function () {
      if (ctx.dom.hudLives && ctx.state.lives !== null) {
        ctx.dom.hudLives.textContent = new Array(Math.max(0, ctx.state.lives) + 1).join("❤");
      }
    },
  };
});
