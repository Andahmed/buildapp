registerKitModule("features.levels", function create(ctx) {
  "use strict";
  ctx.state.level = 1;
  var service = {
    count: ctx.params.count,
    advance: function () {
      if (ctx.state.level < ctx.params.count) {
        ctx.state.level += 1;
        ctx.bus.emit("level", { level: ctx.state.level });
      }
      return ctx.state.level;
    },
    isLast: function () { return ctx.state.level >= ctx.params.count; },
  };
  return {
    service: service,
    update: function () {
      if (ctx.dom.hudLevel) ctx.dom.hudLevel.textContent = ctx.state.level + "/" + ctx.params.count;
    },
  };
});
