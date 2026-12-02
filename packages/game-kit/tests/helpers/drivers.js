/**
 * Scripted players for the headless playtests. They only use real inputs
 * (keys, taps, buttons) plus read access to window.__KIT for decisions.
 */

/**
 * Generic football player: locks any aim, locks power at 0.6+, keeper picks
 * zone 0. Uses each player's own controls in local_2p (P2 = a/d/s).
 */
// Mirror of the module's control mapping: local_2p gives each player their
// own cluster (P2 = a/d/s); every other case uses P1 (arrows + space).
function footballKeys(h) {
  const fb = h.kit().state.data.football;
  const P1 = { l: "ArrowLeft", r: "ArrowRight", a: " " };
  const P2 = { l: "a", r: "d", a: "s" };
  const is2p = h.kit().config.spec.mode === "local_2p";
  const shooter = is2p && fb.shooter === 1 ? P2 : P1;
  const keeper = is2p ? (fb.shooter === 0 ? P2 : P1) : P1;
  return { shooter, keeper };
}

export function footballDriver(h) {
  const fb = h.kit().state.data.football;
  const { shooter, keeper } = footballKeys(h);
  if (fb.phase === "keeper_pick") {
    for (let i = 0; i < 10 && fb.keeperDive < 0; i++) h.keyTap(keeper.r);
    for (let i = 0; i < 10 && fb.keeperDive > 0; i++) h.keyTap(keeper.l);
    h.keyTap(keeper.a);
  } else if (fb.phase === "aim") {
    h.keyTap(shooter.a);
  } else if (fb.phase === "power" && fb.power > 0.6) {
    h.keyTap(shooter.a);
  } else {
    h.pump(1);
  }
}

/** Football player that always scores (needs __KIT_TEST_RNG = () => 0.99, keeper dives zone 1). */
export function footballWinDriver(h) {
  const fb = h.kit().state.data.football;
  const { shooter, keeper } = footballKeys(h);
  if (fb.phase === "keeper_pick") {
    for (let i = 0; i < 10 && fb.keeperDive < 1; i++) h.keyTap(keeper.r);
    for (let i = 0; i < 10 && fb.keeperDive > 1; i++) h.keyTap(keeper.l);
    h.keyTap(keeper.a);
  } else if (fb.phase === "aim" && fb.aim !== 1) {
    h.keyTap(shooter.a);
  } else if (fb.phase === "power" && fb.power > 0.6) {
    h.keyTap(shooter.a);
  } else {
    h.pump(1);
  }
}

/** Greedy racing driver: dodges toward a free lane, drifts back to center. */
export function racingDriver(h) {
  const rc = h.kit().state.data.racing;
  const car = rc.cars[0];
  const danger = (lane, range) =>
    rc.obstacles.some((o) => o.lane === lane && o.y < car.y + 40 && o.y > car.y - range);
  if (danger(car.targetLane, 420)) {
    let best = car.targetLane, bestScore = -1;
    for (let l = 0; l <= 2; l++) {
      if (Math.abs(l - car.targetLane) > 1) continue;
      if (danger(l, 480)) continue;
      let score = l === 1 ? 2 : 1;
      if (l === car.targetLane) score += 0.5;
      if (score > bestScore) { bestScore = score; best = l; }
    }
    for (let i = 0; i < 5 && car.targetLane > best; i++) h.keyTap("ArrowLeft");
    for (let i = 0; i < 5 && car.targetLane < best; i++) h.keyTap("ArrowRight");
  } else if (car.targetLane !== 1 && !danger(1, 300)) {
    if (car.targetLane === 0) h.keyTap("ArrowRight"); else h.keyTap("ArrowLeft");
  }
  h.pump(1);
}

/** Racing player that never steers (for the scripted-loss path). */
export function racingIdleDriver(h) {
  h.pump(1);
}
