registerKitModule("football.penalty", function create(ctx) {
  "use strict";
  var W = ctx.dom.w, H = ctx.dom.h;
  var GOAL = { x: W * 0.2, y: H * 0.16, w: W * 0.6, h: H * 0.2 };
  var ZONES = [-1, 0, 1]; // right / center / left (player faces the goal)
  var ZONE_X = function (z) { return GOAL.x + GOAL.w * (z === -1 ? 0.18 : z === 0 ? 0.5 : 0.82); };
  var BALL_HOME = { x: W / 2, y: H * 0.82 };

  var mode = ctx.spec.mode; // solo | vs_cpu | local_2p
  var auto = ctx.control === "auto"; // simulation: both sides AI
  var rounds = ctx.params.rounds;
  var skill = ctx.params.keeperSkill;
  var winTarget = ctx.params.winTarget > 0 ? ctx.params.winTarget : Math.floor(rounds / 2) + 1;

  function shooterIdxNow() { return mode === "local_2p" ? fb.shooter : fb.half === 1 ? 0 : 1; }
  function sideName(idx) {
    if (!ctx.teams) return ctx.t(idx === 0 ? "player1" : "player2");
    return idx === 0 ? ctx.teams.home.name : ctx.teams.away.name;
  }

  var fb = {
    phase: "aim",        // aim | power | keeper_pick | flight | result | done
    attempt: 1,
    half: 1,             // vs_cpu: 1 = player shoots, 2 = player keeps
    shooter: 0,          // local_2p: 0 = P1, 1 = P2
    goals: [0, 0],       // [player|P1, cpu|P2]
    aim: 0, aimT: 0, aimDir: 1,
    power: 0, powerDir: 1,
    keeperDive: 0, cpuAim: 0, cpuMiss: false,
    ball: null, flightT: 0, resultMsg: "", resultT: 0,
    autoT: 0, autoRelease: 0.6,
  };
  ctx.state.data.football = fb;

  function input() { return ctx.services["input.touch"]; }
  function loop() { return ctx.services["core.loop"]; }

  function zoneFromTap(tap) {
    if (!tap) return null;
    if (tap.y > GOAL.y + GOAL.h + 40) return null;
    var third = GOAL.w / 3;
    if (tap.x < GOAL.x + third) return -1;
    if (tap.x > GOAL.x + 2 * third) return 1;
    return 0;
  }

  function aiDive(aim) {
    var r = ctx.rng();
    if (r < skill) return ctx.rng() < 0.75 ? aim : ZONES[Math.floor(ctx.rng() * 3)];
    return ZONES[Math.floor(ctx.rng() * 3)];
  }

  function humanKeeperNow() {
    return (mode === "vs_cpu" && fb.half === 2) ||
           (mode === "local_2p"); // the non-shooter always keeps
  }
  function keeperControls() {
    // local_2p: the non-shooter uses their own cluster; vs_cpu defense: P1 cluster
    if (mode === "local_2p") return fb.shooter === 0 ? input().p2 : input().down;
    return input().down;
  }
  function shooterControls() {
    if (mode === "local_2p" && fb.shooter === 1) return input().p2;
    return input().down;
  }

  function resolveShot() {
    var shooterIdx = mode === "local_2p" ? fb.shooter : fb.half === 1 ? 0 : 1;
    var side = fb.aim === -1 ? "right" : fb.aim === 0 ? "center" : "left";
    var outcome;
    if (fb.power > 0.95 || fb.cpuMiss) outcome = "miss";
    else if (fb.aim === fb.keeperDive) outcome = "save";
    else outcome = "goal";
    if (outcome === "goal") {
      fb.goals[shooterIdx] += 1;
      if (shooterIdx === 0 || mode !== "solo") ctx.state.score = fb.goals[0];
      ctx.slots.on_goal(ctx.state, side);
      ctx.bus.emit("goal", { side: side });
      fb.resultMsg = ctx.t("goal");
    } else if (outcome === "save") {
      ctx.slots.on_save(ctx.state, side);
      ctx.bus.emit("save", { side: side });
      fb.resultMsg = ctx.t("saved");
    } else {
      ctx.slots.on_miss(ctx.state, side);
      ctx.bus.emit("miss", { side: side });
      fb.resultMsg = ctx.t("miss");
    }
    fb.phase = "result";
    fb.resultT = 1.1;
  }

  function finish() {
    fb.phase = "done";
    var line = ctx.t("result_line", { goals: fb.goals[0], rounds: rounds });
    if (mode === "solo") {
      loop().end(fb.goals[0] >= winTarget ? "win" : "lose", line);
    } else if (mode === "vs_cpu") {
      var out = fb.goals[0] > fb.goals[1] ? "win" : fb.goals[0] < fb.goals[1] ? "lose" : "draw";
      loop().end(out, line + "\n" + ctx.t("result_line", { goals: fb.goals[1], rounds: rounds }));
    } else {
      var o2 = fb.goals[0] > fb.goals[1] ? "win" : fb.goals[0] < fb.goals[1] ? "lose" : "draw";
      var msg = fb.goals[0] === fb.goals[1] ? "" :
        (fb.goals[0] > fb.goals[1] ? ctx.t("player1_wins") : ctx.t("player2_wins"));
      loop().end(o2, msg + "\n" + ctx.t("player1") + ": " + fb.goals[0] + " - " + ctx.t("player2") + ": " + fb.goals[1]);
    }
  }

  function nextAttempt() {
    fb.resultMsg = "";
    if (mode === "solo") {
      if (fb.attempt >= rounds) return finish();
      fb.attempt += 1;
    } else if (mode === "vs_cpu") {
      if (fb.half === 1 && fb.attempt >= rounds) { fb.half = 2; fb.attempt = 1; }
      else if (fb.half === 2 && fb.attempt >= rounds) return finish();
      else fb.attempt += 1;
    } else {
      // local_2p: alternate shooters, each gets `rounds` shots
      if (fb.shooter === 1) {
        if (fb.attempt >= rounds) return finish();
        fb.attempt += 1;
      }
      fb.shooter = 1 - fb.shooter;
    }
    fb.aimT = 0; fb.aimDir = 1; fb.aim = 0;
    fb.power = 0; fb.powerDir = 1;
    fb.cpuMiss = false;
    fb.phase = humanKeeperNow() ? "keeper_pick" : "aim";
    if (fb.phase === "aim") fb.keeperDive = 0;
  }

  function startFlight() {
    if (!humanKeeperNow()) fb.keeperDive = aiDive(fb.aim);
    var tx = ZONE_X(fb.aim), ty = GOAL.y + GOAL.h * 0.35;
    fb.ball = { x: BALL_HOME.x, y: BALL_HOME.y, tx: tx, ty: fb.power > 0.95 ? GOAL.y - 30 : ty };
    fb.flightT = 0;
    fb.phase = "flight";
  }

  var prevAction = false, prevP2Action = false, prevKL = false, prevKR = false, prevKL2 = false, prevKR2 = false;
  function pressed(now, prev) { return now && !prev; }

  return {
    update: function (dt) {
      if (ctx.state.phase !== "playing" || ctx.state.data.__paused || fb.phase === "done") return;
      var inp = input();
      var sc = shooterControls();
      var tap = inp.takeTap();

      if (fb.phase === "keeper_pick") {
        if (auto) {
          fb.autoT += dt;
          if (fb.autoT >= 0.55) {
            fb.autoT = 0;
            fb.keeperDive = ZONES[Math.floor(ctx.rng() * 3)];
            fb.phase = "aim";
            if (mode === "vs_cpu" && fb.half === 2) {
              fb.cpuAim = ZONES[Math.floor(ctx.rng() * 3)];
              fb.aim = fb.cpuAim;
              fb.cpuMiss = ctx.rng() < (1 - skill) * 0.35;
              fb.power = 0.4 + ctx.rng() * 0.55;
              startFlight();
            }
          }
          return;
        }
        var kc = keeperControls();
        if (pressed(kc.left, mode === "local_2p" && fb.shooter === 1 ? prevKL : prevKL2)) fb.keeperDive = Math.max(-1, fb.keeperDive - 1);
        if (pressed(kc.right, mode === "local_2p" && fb.shooter === 1 ? prevKR : prevKR2)) fb.keeperDive = Math.min(1, fb.keeperDive + 1);
        prevKL = kc.left; prevKR = kc.right; prevKL2 = kc.left; prevKR2 = kc.right;
        var z = zoneFromTap(tap);
        if (z !== null) fb.keeperDive = z;
        if (pressed(kc.action, prevP2Action) || z !== null) {
          prevP2Action = kc.action;
          fb.phase = "aim";
          if (mode === "vs_cpu" && fb.half === 2) {
            fb.cpuAim = ZONES[Math.floor(ctx.rng() * 3)];
            fb.aim = fb.cpuAim;
            fb.cpuMiss = ctx.rng() < (1 - skill) * 0.35;
            fb.power = 0.4 + ctx.rng() * 0.55;
            startFlight();
            return;
          }
        }
        prevP2Action = kc.action;
        return;
      }

      if (fb.phase === "aim") {
        fb.aimT += dt * 1.6;
        var pos = Math.sin(fb.aimT * Math.PI); // -1..1 oscillation
        fb.aim = pos < -0.33 ? -1 : pos > 0.33 ? 1 : 0;
        if (auto) {
          fb.autoT += dt;
          if (fb.autoT >= 0.9) {
            fb.autoT = 0;
            fb.autoRelease = 0.45 + ctx.rng() * 0.5;
            fb.power = 0; fb.powerDir = 1;
            fb.phase = "power";
          }
          return;
        }
        var zt = zoneFromTap(tap);
        if (zt !== null) { fb.aim = zt; fb.phase = "power"; return; }
        if (pressed(sc.action, prevAction)) { fb.phase = "power"; }
        prevAction = sc.action;
        return;
      }

      if (fb.phase === "power") {
        fb.power += fb.powerDir * dt * 1.8;
        if (fb.power >= 1) { fb.power = 1; fb.powerDir = -1; }
        if (fb.power <= 0) { fb.power = 0; fb.powerDir = 1; }
        if (auto) {
          fb.autoT += dt;
          if (fb.autoT >= fb.autoRelease) { fb.autoT = 0; startFlight(); }
          return;
        }
        if (pressed(sc.action, prevAction) || tap) { startFlight(); }
        prevAction = sc.action;
        return;
      }

      if (fb.phase === "flight") {
        fb.flightT += dt * 1.7 * ctx.params.ballSpeed;
        var t = Math.min(1, fb.flightT);
        fb.ball.x = BALL_HOME.x + (fb.ball.tx - BALL_HOME.x) * t;
        fb.ball.y = BALL_HOME.y + (fb.ball.ty - BALL_HOME.y) * t - Math.sin(t * Math.PI) * 60;
        if (t >= 1) resolveShot();
        return;
      }

      if (fb.phase === "result") {
        fb.resultT -= dt;
        if (fb.resultT <= 0) nextAttempt();
      }
    },

    draw: function (g) {
      // goal
      g.strokeStyle = "#ffffff"; g.lineWidth = 5;
      g.strokeRect(GOAL.x, GOAL.y, GOAL.w, GOAL.h);
      g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 1;
      for (var i = 1; i < 8; i++) {
        g.beginPath(); g.moveTo(GOAL.x + (GOAL.w * i) / 8, GOAL.y); g.lineTo(GOAL.x + (GOAL.w * i) / 8, GOAL.y + GOAL.h); g.stroke();
      }
      // keeper (wears the defending side's color when teams are picked)
      var keeperIdx = 1 - shooterIdxNow();
      var keeperColor = ctx.teams
        ? (keeperIdx === 0 ? ctx.teams.home.colors[0] : ctx.teams.away.colors[0])
        : "#f4d35e";
      var kx = fb.phase === "flight" || fb.phase === "result"
        ? ZONE_X(fb.keeperDive) : GOAL.x + GOAL.w / 2;
      g.fillStyle = keeperColor;
      g.fillRect(kx - 16, GOAL.y + GOAL.h - 44, 32, 44);
      g.beginPath(); g.arc(kx, GOAL.y + GOAL.h - 52, 11, 0, Math.PI * 2); g.fill();
      // aim arrow
      if (fb.phase === "aim") {
        g.fillStyle = ctx.accent;
        var ax = ZONE_X(fb.aim);
        g.beginPath(); g.moveTo(ax, GOAL.y + GOAL.h + 14); g.lineTo(ax - 12, GOAL.y + GOAL.h + 36); g.lineTo(ax + 12, GOAL.y + GOAL.h + 36); g.closePath(); g.fill();
      }
      // keeper pick hint
      if (fb.phase === "keeper_pick") {
        g.fillStyle = "rgba(255,255,255,0.9)";
        g.font = "bold 26px Cairo, sans-serif"; g.textAlign = "center";
        g.fillText(ctx.t("pick_dive"), W / 2, GOAL.y + GOAL.h + 60);
        g.strokeStyle = ctx.accent; g.lineWidth = 4;
        var zx = ZONE_X(fb.keeperDive);
        g.strokeRect(zx - GOAL.w / 6 + 6, GOAL.y + 4, GOAL.w / 3 - 12, GOAL.h - 8);
      }
      // ball
      var b = fb.ball || BALL_HOME;
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(b.x, b.y, fb.phase === "flight" ? 9 : 13, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#222";
      g.beginPath(); g.arc(b.x - 3, b.y - 3, 3, 0, Math.PI * 2); g.fill();
      // power bar
      if (fb.phase === "power") {
        var bw = W * 0.4, bx = (W - bw) / 2, by = H - 46;
        g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(bx, by, bw, 22);
        g.fillStyle = fb.power > 0.95 ? "#e63946" : fb.power > 0.6 ? "#2ecc71" : "#f5a623";
        g.fillRect(bx, by, bw * fb.power, 22);
        g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(bx, by, bw, 22);
      }
      // status text
      g.font = "bold 24px Cairo, sans-serif"; g.textAlign = "center";
      g.fillStyle = "#ffffff";
      var status = "";
      if (fb.phase === "result") status = fb.resultMsg;
      else if (auto) {
        if (fb.phase === "keeper_pick") status = sideName(1 - shooterIdxNow());
        else status = sideName(shooterIdxNow());
      }
      else if (fb.phase === "aim") status = ctx.t("aim");
      else if (fb.phase === "keeper_pick" && mode !== "local_2p") status = ctx.t("your_turn_keep");
      else if (mode !== "solo" && (fb.phase === "aim" || fb.phase === "power")) {
        status = mode === "vs_cpu"
          ? (fb.half === 1 ? ctx.t("your_turn_shoot") : ctx.t("your_turn_keep"))
          : sideName(fb.shooter);
      }
      if (status) g.fillText(status, W / 2, H - 64);
      // attempt counter
      g.font = "bold 18px Cairo, sans-serif"; g.textAlign = "left";
      g.fillText(fb.attempt + "/" + rounds, 14, 28);
      if (mode !== "solo") {
        g.textAlign = "right";
        g.fillText(fb.goals[0] + " - " + fb.goals[1], W - 14, 28);
      }
    },
  };
});
