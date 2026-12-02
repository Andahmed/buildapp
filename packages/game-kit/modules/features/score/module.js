registerKitModule("features.score", function create(ctx) {
  "use strict";
  var service = {
    add: function (n) {
      ctx.state.score += n;
      ctx.bus.emit("score", { score: ctx.state.score, delta: n });
    },
  };
  return {
    service: service,
    update: function () {
      if (ctx.dom.hudScore) ctx.dom.hudScore.textContent = String(ctx.state.score);
    },
  };
});
