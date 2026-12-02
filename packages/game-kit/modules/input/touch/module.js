registerKitModule("input.touch", function create(ctx) {
  "use strict";
  var down = { left: false, right: false, up: false, down: false, action: false };
  var p2 = { left: false, right: false, action: false };
  var taps = [];

  var KEYMAP = {
    ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
    " ": "action", Enter: "action",
  };
  var P2KEYMAP = { a: "left", d: "right", s: "action", A: "left", D: "right", S: "action" };

  function setKey(map, state, key, val) {
    var name = map[key];
    if (name !== undefined && state[name] !== undefined) { state[name] = val; return true; }
    return false;
  }
  function onKey(e) {
    if (!ctx.params.keyboard) return;
    var isDown = e.type === "keydown";
    if (setKey(KEYMAP, down, e.key, isDown)) { e.preventDefault && e.preventDefault(); return; }
    setKey(P2KEYMAP, p2, e.key, isDown);
  }
  function bindButtons(attr, map) {
    var btns = document.querySelectorAll("[" + attr + "]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        var k = btn.getAttribute(attr);
        var on = function (e) { map[k] = true; e.preventDefault && e.preventDefault(); };
        var off = function () { map[k] = false; };
        btn.addEventListener("pointerdown", on);
        btn.addEventListener("pointerup", off);
        btn.addEventListener("pointercancel", off);
        btn.addEventListener("pointerleave", off);
      })(btns[i]);
    }
  }
  function onTap(e) {
    if (!ctx.params.tap_zones) return;
    var rect = ctx.dom.canvas.getBoundingClientRect();
    var cx = (e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0));
    var cy = (e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0));
    taps.push({
      x: (cx - rect.left) * (ctx.dom.w / Math.max(1, rect.width)),
      y: (cy - rect.top) * (ctx.dom.h / Math.max(1, rect.height)),
    });
  }

  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("keydown", onKey);
    document.addEventListener("keyup", onKey);
    bindButtons("data-key", down);
    bindButtons("data-key2", p2);
    ctx.dom.canvas.addEventListener("pointerdown", onTap);
  }

  var service = {
    down: down, p2: p2,
    takeTap: function () { return taps.length ? taps.shift() : null; },
    peekTap: function () { return taps.length ? taps[0] : null; },
  };
  return { service: service };
});
