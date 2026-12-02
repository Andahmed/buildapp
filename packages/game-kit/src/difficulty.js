/**
 * Difficulty presets: per (genre, difficulty) overrides of module params.
 * Applied after manifest defaults and before spec.params (spec.params wins).
 */
export const DIFFICULTY_PRESETS = {
  football: {
    easy:   { "football.penalty": { keeperSkill: 0.35, ballSpeed: 1.0 } },
    normal: { "football.penalty": { keeperSkill: 0.55, ballSpeed: 1.2 } },
    hard:   { "football.penalty": { keeperSkill: 0.75, ballSpeed: 1.45 } },
  },
  racing: {
    easy:   { "racing.lane-runner": { baseSpeed: 170, trafficRate: 0.7, cpuPace: 0.78 } },
    normal: { "racing.lane-runner": { baseSpeed: 230, trafficRate: 1.0, cpuPace: 0.9 } },
    hard:   { "racing.lane-runner": { baseSpeed: 300, trafficRate: 1.35, cpuPace: 0.98 } },
  },
};

export function presetFor(genre, difficulty) {
  const g = DIFFICULTY_PRESETS[genre] || {};
  return g[difficulty] || {};
}
