/* BuildApp game kit runtime (Tier 0). Embedded verbatim in every composed
 * bundle. No network, no eval, no external assets. Modules register via
 * registerKitModule(id, factory); __KIT_CONFIG is injected before this runs.
 */
(function () {
  "use strict";
  var MODULES = {};
  window.registerKitModule = function (id, factory) { MODULES[id] = factory; };

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeBus() {
    var map = {};
    return {
      on: function (evt, fn) { (map[evt] = map[evt] || []).push(fn); },
      emit: function (evt, payload) {
        var fns = map[evt] || [];
        for (var i = 0; i < fns.length; i++) fns[i](payload);
      },
    };
  }

  function interp(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (_, k) {
      return vars && vars[k] !== undefined ? String(vars[k]) : "{" + k + "}";
    });
  }

  function t(config, moduleId, key, vars) {
    var table = (config.strings && config.strings[moduleId]) || {};
    var s = table[key];
    if (s === undefined) s = key;
    return interp(s, vars);
  }

  function el(id) { return document.getElementById(id); }

  /* ---------- background painters (theme is data) ---------- */
  function drawBackground(g, theme, w, h, scroll) {
    var i, y, x;
    g.fillStyle = theme.sky; g.fillRect(0, 0, w, h);
    if (theme.kind === "pitch") {
      var horizon = Math.floor(h * 0.22);
      g.fillStyle = theme.stands; g.fillRect(0, 0, w, horizon);
      var crowd = theme.crowd || ["#fff"];
      for (i = 0; i < 90; i++) {
        x = (i * 53) % w; y = 6 + ((i * 29) % Math.max(1, horizon - 12));
        g.fillStyle = crowd[i % crowd.length]; g.fillRect(x, y, 4, 4);
      }
      if (theme.floodlights) {
        g.fillStyle = "rgba(255,255,230,0.16)";
        g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.32, h); g.lineTo(w * 0.02, h); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(w * 0.9, 0); g.lineTo(w * 0.68, h); g.lineTo(w * 0.98, h); g.closePath(); g.fill();
      }
      if (theme.dunes) {
        g.fillStyle = "rgba(255,255,255,0.10)";
        for (i = 0; i < 4; i++) { g.beginPath(); g.ellipse((i * 260 + 90) % w, horizon - 6, 130, 14, 0, 0, Math.PI * 2); g.fill(); }
      }
      g.fillStyle = theme.ground; g.fillRect(0, horizon, w, h - horizon);
      g.fillStyle = theme.groundAlt;
      var stripes = 6, sh = (h - horizon) / stripes;
      for (i = 0; i < stripes; i += 2) g.fillRect(0, horizon + i * sh, w, sh);
    } else if (theme.kind === "road") {
      var horizonR = Math.floor(h * 0.16);
      var bld = theme.buildings || ["#456"];
      for (i = 0; i < 10; i++) {
        var bw = 50 + (i * 37) % 60, bh = 30 + (i * 53) % 80;
        g.fillStyle = bld[i % bld.length];
        g.fillRect((i * 97) % w, horizonR - bh, bw, bh);
      }
      if (theme.sea) {
        g.fillStyle = theme.side; g.fillRect(0, horizonR, w, Math.floor(h * 0.05));
      }
      var roadTop = theme.sea ? horizonR + Math.floor(h * 0.05) : horizonR;
      g.fillStyle = theme.side; g.fillRect(0, roadTop, w, h - roadTop);
      var roadW = Math.floor(w * 0.62), roadX = Math.floor((w - roadW) / 2);
      g.fillStyle = theme.road; g.fillRect(roadX, roadTop, roadW, h - roadTop);
      g.fillStyle = theme.roadEdge;
      g.fillRect(roadX, roadTop, 6, h - roadTop); g.fillRect(roadX + roadW - 6, roadTop, 6, h - roadTop);
      var lanes = 3, laneW = roadW / lanes;
      g.fillStyle = theme.lane;
      var dashH = 34, gap = 26, off = scroll % (dashH + gap);
      for (var l = 1; l < lanes; l++) {
        var lx = roadX + Math.floor(l * laneW) - 2;
        for (y = roadTop - dashH + off; y < h; y += dashH + gap) g.fillRect(lx, y, 4, dashH);
      }
      if (theme.lights) {
        g.fillStyle = "rgba(255,220,120,0.85)";
        for (i = 0; i < 6; i++) { g.fillRect(roadX - 14, roadTop + ((i * 140 + scroll * 0.6) % (h - roadTop)), 6, 10); g.fillRect(roadX + roadW + 8, roadTop + ((i * 140 + 70 + scroll * 0.6) % (h - roadTop)), 6, 10); }
      }
    }
  }

  /* ---------- boot ---------- */
  var current = null; // the live kit handle; the start button is bound once.
  function onStartClick() {
    if (!current) return;
    if (current.state.phase === "over") boot(); // fresh kit becomes current
    // A picked story is shown once, before the start prompt.
    if (current.config.story && !current.__storyAcked && current.state.phase === "ready") {
      current.__storyAcked = true;
      window.__KIT_STORY_ACKED = true; // the story shows once per page load, never on restart
      current.showOverlay(
        current.config.title + "\n" + t(current.config, "core.loop", "tap_to_start"),
        t(current.config, "core.loop", "start"));
      return;
    }
    current.hideOverlay();
    current.state.phase = "playing";
    current.bus.emit("start");
  }
  function boot() {
    var config = window.__KIT_CONFIG;
    var bus = makeBus();
    // Test seam: headless playtests may pin the RNG before boot. Production
    // bundles never set this, so games stay seeded by the spec.
    var rng = typeof window.__KIT_TEST_RNG === "function" ? window.__KIT_TEST_RNG : mulberry32(config.seed >>> 0);
    var canvas = el("game");
    var g = canvas.getContext("2d");
    var W = config.canvas.w, H = config.canvas.h;
    canvas.width = W; canvas.height = H;

    var state = {
      phase: "ready", outcome: null, message: "",
      score: 0, lives: null, timeLeft: null, elapsed: 0, level: 1, data: {},
    };
    var services = {};
    var dom = {
      canvas: canvas, g: g, w: W, h: H,
      hudScore: el("hud-score"), hudLives: el("hud-lives"), hudTimer: el("hud-timer"), hudLevel: el("hud-level"),
      hudScoreBox: el("hud-score-box"), hudLivesBox: el("hud-lives-box"), hudTimerBox: el("hud-timer-box"), hudLevelBox: el("hud-level-box"),
      overlay: el("overlay"), message: el("message"), startBtn: el("start"),
      p2Controls: el("controls-p2"),
    };

    function makeCtx(id) {
      var slotDefs = (config.slots && config.slots[id]) || {};
      var slots = {};
      for (var sName in slotDefs) slots[sName] = function () {};
      return {
        id: id, spec: config.spec, params: (config.params && config.params[id]) || {},
        state: state, bus: bus, rng: rng, theme: config.theme, accent: config.accent,
        teams: config.teams || null, story: config.story || null,
        control: config.control || "player",
        dom: dom, slots: slots, services: services,
        // t("key") looks up own module; t("other.module:key") crosses modules.
        t: function (key, vars) {
          var colon = key.indexOf(":");
          if (colon >= 0) return t(config, key.slice(0, colon), key.slice(colon + 1), vars);
          return t(config, id, key, vars);
        },
      };
    }
    var instances = [];
    for (var i = 0; i < config.order.length; i++) {
      var mid2 = config.order[i];
      var inst = MODULES[mid2](makeCtx(mid2));
      if (inst && inst.service) services[mid2] = inst.service;
      instances.push(inst || {});
    }

    var kit = {
      state: state, bus: bus, rng: rng, services: services, instances: instances,
      config: config, dom: dom, hideOverlay: hideOverlay, showOverlay: showOverlay,
    };
    if (window.__KIT_STORY_ACKED) kit.__storyAcked = true;
    window.__KIT = kit;
    current = kit;

    function showOverlay(text, btnText) {
      dom.message.textContent = text;
      dom.startBtn.textContent = btnText;
      dom.overlay.style.display = "flex";
    }
    function hideOverlay() { dom.overlay.style.display = "none"; }

    if (!dom.startBtn.__kitBound) {
      dom.startBtn.__kitBound = true;
      dom.startBtn.addEventListener("click", onStartClick);
    }

    // Show only the HUD boxes that features actually use.
    var used = { score: false, lives: false, timer: false, level: false };
    for (var j = 0; j < config.order.length; j++) {
      var mid = config.order[j];
      if (mid === "features.score") used.score = true;
      if (mid === "features.lives") used.lives = true;
      if (mid === "features.timer") used.timer = true;
      if (mid === "features.levels") used.level = true;
    }
    if (dom.hudScoreBox) dom.hudScoreBox.style.display = used.score ? "" : "none";
    if (dom.hudLivesBox) dom.hudLivesBox.style.display = used.lives ? "" : "none";
    if (dom.hudTimerBox) dom.hudTimerBox.style.display = used.timer ? "" : "none";
    if (dom.hudLevelBox) dom.hudLevelBox.style.display = used.level ? "" : "none";
    if (dom.p2Controls) dom.p2Controls.style.display = config.spec.mode === "local_2p" ? "flex" : "none";

    if (config.story) {
      showOverlay(config.story.title + "\n" + config.story.intro, t(config, "kit.ui", "begin_story"));
    } else {
      showOverlay(config.title + "\n" + t(config, "core.loop", "tap_to_start"), t(config, "core.loop", "start"));
    }
    // Render initial HUD values (lives/timer/level) before the first play frame.
    for (var k0 = 0; k0 < instances.length; k0++) {
      if (instances[k0].update) instances[k0].update(0);
    }

    var last = null, scroll = 0, slowFrames = 0, frame = 0, rafId = 0, stopped = false;
    function step(now) {
      if (stopped) return;
      rafId = window.requestAnimationFrame(step);
      if (last === null) last = now;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (dt >= 0.024) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
      var halfFps = slowFrames > 40; // weak device guard: render every other frame
      frame++;
      var k;
      if (state.phase === "playing") {
        for (k = 0; k < instances.length; k++) {
          if (instances[k].update) instances[k].update(dt);
        }
      }
      if (!halfFps || frame % 2 === 0) {
        scroll += state.phase === "playing" ? (state.data.__scrollSpeed || 220) * dt : 0;
        drawBackground(g, config.theme, W, H, scroll);
        for (k = 0; k < instances.length; k++) {
          if (instances[k].draw) instances[k].draw(g);
        }
      }
      if (state.phase === "over" && !kit.__overShown) {
        kit.__overShown = true;
        bus.emit("gameover", { outcome: state.outcome });
        var key = state.outcome === "win" ? "you_win" : state.outcome === "draw" ? "draw" : "you_lose";
        var text = (state.message ? state.message + "\n" : "") + t(config, "core.loop", key);
        showOverlay(text, t(config, "core.loop", "restart"));
      }
    }
    rafId = window.requestAnimationFrame(step);
    kit.__stop = function () { stopped = true; };
    if (window.__KIT_PREV && window.__KIT_PREV.__stop) window.__KIT_PREV.__stop();
    window.__KIT_PREV = kit;
  }

  // The composer emits a final script that calls __kitBoot() after all
  // module scripts have registered, so order is explicit and deterministic.
  window.__kitBoot = boot;
})();
