registerKitModule("racing.lane-runner", function create(ctx) {
  "use strict";
  var W = ctx.dom.w, H = ctx.dom.h;
  var LANES = 3;
  var ROAD = { x: W * 0.19, w: W * 0.62 };
  var laneX = function (l) { return ROAD.x + (ROAD.w / LANES) * (l + 0.5); };

  var mode = ctx.spec.mode; // solo | vs_cpu | local_2p
  var auto = ctx.control === "auto"; // simulation: AI drives every car
  var P = ctx.params;
  var homeColor = ctx.teams ? ctx.teams.home.colors[0] : ctx.accent;
  var awayColor = ctx.teams ? ctx.teams.away.colors[0] : "#1E90FF";
  var levelsSvc = ctx.services["features.levels"] || null;
  var livesSvc = ctx.services["features.lives"] || null;

  function mkCar(lane, color) {
    return { lane: lane, x: laneX(lane), targetLane: lane, y: H * 0.78, w: 34, h: 56,
             color: color, dist: 0, stopT: 0, invuln: 0, finished: false };
  }

  var rc = {
    cars: [mkCar(1, homeColor)],
    obstacles: [],
    spawnT: 0.6,
    overtakes: 0,
    cpuDist: 0,
    msg: "", msgT: 0,
  };
  if (mode === "local_2p") rc.cars.push(mkCar(1, awayColor));
  ctx.state.data.racing = rc;
  if (mode === "solo" && P.levelTime) ctx.state.timeLeft = P.levelTime;

  function input() { return ctx.services["input.touch"]; }
  function loop() { return ctx.services["core.loop"]; }

  function speedFor(car) {
    var levelMul = mode === "solo" ? 1 + (ctx.state.level - 1) * 0.25 : 1;
    return P.baseSpeed * levelMul;
  }
  function metersPerPx() { return 0.14; } // px -> meters for the score/distance display

  function spawnObstacle() {
    var lane = Math.floor(ctx.rng() * LANES);
    // Fairness: never create a wall (even a staggered one) that leaves the
    // player no reachable escape lane. A lane counts as blocked near the new
    // obstacle if it already has an obstacle within BAND px of it.
    var BAND = 340, NEW_Y = -60;
    for (var l = 0; l < LANES; l++) {
      if (l === lane) continue;
      var clear = true;
      for (var i = 0; i < rc.obstacles.length; i++) {
        var ob = rc.obstacles[i];
        if (ob.lane === l && Math.abs(ob.y - NEW_Y) < BAND) { clear = false; break; }
      }
      if (clear) {
        rc.obstacles.push({ lane: lane, x: laneX(lane), y: NEW_Y, w: 34, h: 56,
          color: ["#e63946", "#f4a261", "#8d99ae"][Math.floor(ctx.rng() * 3)], counted: false });
        return;
      }
    }
    // no fair spawn this tick; skip
  }

  function crash(car) {
    car.invuln = P.invulnSec;
    ctx.slots.on_crash(ctx.state);
    ctx.bus.emit("crash");
    rc.msg = ctx.t("crash"); rc.msgT = 0.9;
    if (mode === "solo") {
      if (livesSvc) livesSvc.loseLife();
    } else {
      car.stopT = 1.2; // spin-out delay in race modes
    }
  }

  function controlsFor(idx) {
    if (mode === "local_2p" && idx === 1) return input().p2;
    return input().down;
  }
  var prevL = [false, false], prevR = [false, false];

  // Simple auto-driver: if an obstacle is closing in our lane, move to the
  // adjacent lane with the most clearance; otherwise hold.
  function autoDrive(car) {
    var danger = false;
    for (var i = 0; i < rc.obstacles.length; i++) {
      var ob = rc.obstacles[i];
      if (ob.lane === car.targetLane && ob.y < car.y + 46 && ob.y > car.y - 210) { danger = true; break; }
    }
    if (!danger) return;
    var bestLane = car.targetLane, bestClear = -1;
    for (var l = car.targetLane - 1; l <= car.targetLane + 1; l++) {
      if (l < 0 || l >= LANES) continue;
      var clear = 1e9;
      for (var j = 0; j < rc.obstacles.length; j++) {
        var o2 = rc.obstacles[j];
        if (o2.lane === l && o2.y < car.y + 60 && o2.y > car.y - 260) {
          clear = Math.min(clear, Math.abs(o2.y - car.y));
        }
      }
      if (clear > bestClear) { bestClear = clear; bestLane = l; }
    }
    car.targetLane = bestLane;
  }

  function approachLane(car) {
    var tx = laneX(car.targetLane);
    var dx = tx - car.x;
    car.x += Math.abs(dx) < 4 ? dx : dx * Math.min(1, 12 * 0.016);
    car.lane = car.targetLane;
  }
  function moveCar(car, ctrl, idx) {
    if (pressed(ctrl.left, prevL[idx])) car.targetLane = Math.max(0, car.targetLane - 1);
    if (pressed(ctrl.right, prevR[idx])) car.targetLane = Math.min(LANES - 1, car.targetLane + 1);
    prevL[idx] = ctrl.left; prevR[idx] = ctrl.right;
    approachLane(car);
  }
  function pressed(now, prev) { return now && !prev; }

  function tapToLane(car) {
    var tap = input().takeTap();
    if (!tap) return;
    car.targetLane = Math.max(0, Math.min(LANES - 1, Math.floor((tap.x - ROAD.x) / (ROAD.w / LANES))));
  }

  function update(dt) {
    if (ctx.state.phase !== "playing" || ctx.state.data.__paused) return;
    ctx.state.elapsed += dt;
    if (rc.msgT > 0) rc.msgT -= dt;

    for (var i = 0; i < rc.cars.length; i++) {
      var car = rc.cars[i];
      if (car.finished) continue;
      if (car.invuln > 0) car.invuln -= dt;
      var speed = car.stopT > 0 ? 0 : speedFor(car);
      if (car.stopT > 0) car.stopT -= dt;
      car.dist += speed * metersPerPx() * dt;
      if (auto) { autoDrive(car); approachLane(car); }
      else moveCar(car, controlsFor(i), i);
    }
    if (!auto) tapToLane(rc.cars[0]);
    ctx.state.data.__scrollSpeed = speedFor(rc.cars[0]);

    // spawn + move obstacles
    rc.spawnT -= dt * P.trafficRate * (mode === "solo" ? 1 + (ctx.state.level - 1) * 0.3 : 1);
    if (rc.spawnT <= 0) { spawnObstacle(); rc.spawnT = 0.95 + ctx.rng() * 0.6; }
    var baseSpeed = speedFor(rc.cars[0]);
    for (var o = rc.obstacles.length - 1; o >= 0; o--) {
      var ob = rc.obstacles[o];
      ob.y += baseSpeed * 0.55 * dt;
      for (var c = 0; c < rc.cars.length; c++) {
        var pc = rc.cars[c];
        if (pc.invuln > 0 || pc.finished) continue;
        if (Math.abs(ob.x - pc.x) < 30 && Math.abs(ob.y - pc.y) < 48) {
          rc.obstacles.splice(o, 1);
          crash(pc);
          break;
        }
      }
      if (rc.obstacles[o] && ob.y > H + 70) {
        if (!ob.counted) {
          rc.overtakes += 1;
          ctx.slots.on_overtake(ctx.state, rc.overtakes);
          if (rc.overtakes % 5 === 0) ctx.bus.emit("overtake", { count: rc.overtakes });
        }
        rc.obstacles.splice(o, 1);
      }
    }

    // score = best car distance in meters
    var lead = Math.max(rc.cars[0].dist, rc.cars[1] ? rc.cars[1].dist : 0);
    ctx.state.score = Math.floor(lead);

    if (mode === "solo") {
      var target = P.raceDistance / (levelsSvc ? levelsSvc.count : 1);
      var levelBase = (ctx.state.level - 1) * target;
      if (rc.cars[0].dist >= levelBase + target) {
        if (levelsSvc && !levelsSvc.isLast()) {
          levelsSvc.advance();
          ctx.slots.on_level_up(ctx.state, ctx.state.level);
          ctx.state.timeLeft = P.levelTime;
          rc.msg = ctx.t("features.levels:level_up"); rc.msgT = 1.2;
        } else {
          ctx.bus.emit("finish");
          loop().end("win", ctx.t("finish"));
        }
      }
    } else if (mode === "vs_cpu") {
      // CPU pace wobbles and occasionally spins out, so clean driving always
      // has a chance and crashes are what cost the race.
      if (rc.cpuStopT > 0) rc.cpuStopT -= dt;
      else {
        if (ctx.rng() < 0.012) rc.cpuStopT = 0.6 + ctx.rng() * 0.7;
        rc.cpuDist += P.baseSpeed * P.cpuPace * metersPerPx() * dt * (0.94 + ctx.rng() * 0.12);
      }
      if (rc.cars[0].dist >= P.raceDistance && rc.cpuDist < P.raceDistance) {
        ctx.bus.emit("finish"); loop().end("win", ctx.t("finish"));
      } else if (rc.cpuDist >= P.raceDistance) {
        loop().end("lose", ctx.t("cpu_ahead"));
      }
    } else {
      // local_2p: first car to raceDistance
      var d0 = rc.cars[0].dist, d1 = rc.cars[1].dist;
      if (d0 >= P.raceDistance || d1 >= P.raceDistance) {
        var p1wins = d0 >= d1;
        loop().end(p1wins ? "win" : "lose", ctx.t(p1wins ? "player1_wins" : "player2_wins"));
      }
    }
  }

  function drawCar(g, car) {
    if (car.invuln > 0 && Math.floor(car.invuln * 10) % 2 === 0) return; // blink
    g.fillStyle = car.color;
    g.fillRect(car.x - car.w / 2, car.y - car.h / 2, car.w, car.h);
    g.fillStyle = "rgba(255,255,255,0.75)";
    g.fillRect(car.x - car.w / 2 + 5, car.y - car.h / 2 + 8, car.w - 10, 12);
    g.fillStyle = "#111";
    g.fillRect(car.x - car.w / 2 - 3, car.y - car.h / 2 + 6, 5, 12);
    g.fillRect(car.x + car.w / 2 - 2, car.y - car.h / 2 + 6, 5, 12);
    g.fillRect(car.x - car.w / 2 - 3, car.y + car.h / 2 - 18, 5, 12);
    g.fillRect(car.x + car.w / 2 - 2, car.y + car.h / 2 - 18, 5, 12);
  }

  function draw(g) {
    for (var i = 0; i < rc.obstacles.length; i++) drawCar(g, rc.obstacles[i]);
    for (var c = 0; c < rc.cars.length; c++) drawCar(g, rc.cars[c]);
    // race progress bar
    if (mode !== "solo") {
      var bx = W - 26, bh = H * 0.5, by = H * 0.18;
      g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(bx, by, 12, bh);
      var frac = Math.min(1, rc.cars[0].dist / P.raceDistance);
      g.fillStyle = homeColor; g.fillRect(bx, by + bh * (1 - frac), 12, bh * frac);
      if (mode === "vs_cpu") {
        var cf = Math.min(1, rc.cpuDist / P.raceDistance);
        g.fillStyle = awayColor; g.fillRect(bx - 16, by + bh * (1 - cf), 12, bh * cf);
        g.fillStyle = "rgba(0,0,0,0.4)"; g.strokeRect(bx - 16, by, 12, bh);
      } else if (rc.cars[1]) {
        var f2 = Math.min(1, rc.cars[1].dist / P.raceDistance);
        g.fillStyle = awayColor; g.fillRect(bx - 16, by + bh * (1 - f2), 12, bh * f2);
      }
      g.strokeStyle = "#fff"; g.strokeRect(bx, by, 12, bh);
    }
    if (rc.msgT > 0 && rc.msg) {
      g.font = "bold 30px Cairo, sans-serif"; g.textAlign = "center";
      g.fillStyle = "#ffffff"; g.fillText(rc.msg, W / 2, H * 0.35);
    }
  }

  return { update: update, draw: draw };
});
