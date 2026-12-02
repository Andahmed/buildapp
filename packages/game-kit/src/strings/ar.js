/**
 * Arabic strings, Egyptian dialect, short and simple.
 * Keys are module-scoped: "<moduleId>.<key>". Every key a manifest lists in
 * ar_strings must exist here (enforced by tests).
 */
export const AR_STRINGS = {
  "kit.ui": {
    begin_story: "يلا نبدأ",
    simulation: "محاكاة",
    home_side: "فريقك",
    away_side: "المنافس",
    shoots_now: "بيشوط دلوقتي",
    keeps_now: "بيتصدى دلوقتي",
    drives_now: "السواق الآلي بيسوق",
  },
  "core.loop": {
    tap_to_start: "اضغط ابدأ عشان تلعب",
    start: "ابدأ",
    restart: "العب تاني",
    paused: "اللعبة واقفة",
    you_win: "كسبت! 🎉",
    you_lose: "خسرت.. جرب تاني",
    draw: "تعادل! جرب تاني",
    loading: "بنجهّز اللعبة…",
  },
  "core.storage": {
    best_score: "أحسن نتيجة",
    new_best: "رقم جديد! 🏆",
  },
  "features.score": { score: "النقاط", points_suffix: "نقطة" },
  "features.lives": { lives: "المحاولات" },
  "features.timer": { time: "الوقت" },
  "features.levels": { level: "المرحلة", level_up: "المرحلة الجاية!" },
  "football.penalty": {
    goal: "جووول! ⚽",
    miss: "ضاعت!",
    saved: "الحارس صدّها!",
    your_turn_shoot: "دورك تشوط",
    your_turn_keep: "دورك تتصدى",
    pick_dive: "اختار اتجاه التصدي",
    aim: "صوّب ودوس",
    player1: "اللاعب 1",
    player2: "اللاعب 2",
    player1_wins: "اللاعب 1 كسب! 🎉",
    player2_wins: "اللاعب 2 كسب! 🎉",
    result_line: "سجلت {goals} من {rounds}",
  },
  "racing.lane-runner": {
    crash: "خبطت!",
    overtake: "عدّيت!",
    finish: "وصلت لخط النهاية!",
    distance: "المسافة",
    go: "انطلق!",
    player1_wins: "عربية 1 كسبت! 🏁",
    player2_wins: "عربية 2 كسبت! 🏁",
    cpu_ahead: "الكمبيوتر سابك!",
  },
};

/** Look up "module.key"; throws in tests if missing, falls back to key at runtime. */
export function lookup(moduleId, key) {
  const table = AR_STRINGS[moduleId] || {};
  return table[key] ?? key;
}
