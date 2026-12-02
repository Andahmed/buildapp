registerKitModule("core.sound", function create(ctx) {
  "use strict";
  var ac = null;
  var TONES = {
    click: [660, 0.06], start: [520, 0.09], goal: [880, 0.22], miss: [220, 0.18],
    save: [330, 0.15], crash: [140, 0.25], whistle: [990, 0.3], level: [740, 0.12],
    win: [880, 0.35], lose: [180, 0.4], overtake: [700, 0.08],
  };
  function beep(name) {
    if (!ctx.params.enabled) return;
    try {
      if (typeof window === "undefined") return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ac) ac = new AC();
      if (ac.state === "suspended") ac.resume();
      var tone = TONES[name] || TONES.click;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.frequency.value = tone[0];
      osc.type = "square";
      gain.gain.setValueAtTime(0.05, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + tone[1]);
      osc.connect(gain); gain.connect(ac.destination);
      osc.start(); osc.stop(ac.currentTime + tone[1]);
    } catch (e) { /* sound is best-effort */ }
  }
  var events = { start: "whistle", goal: "goal", miss: "miss", save: "save", crash: "crash",
    level: "level", overtake: "overtake", gameover: null };
  Object.keys(events).forEach(function (evt) {
    if (!events[evt]) return;
    ctx.bus.on(evt, function () { beep(events[evt]); });
  });
  ctx.bus.on("gameover", function (p) { beep(p && p.outcome === "win" ? "win" : "lose"); });
  return { service: { beep: beep } };
});
