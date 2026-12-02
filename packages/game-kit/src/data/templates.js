/**
 * Genre templates: ready, named play styles the user assembles through the
 * guided choices. A template is data only: a preset over the same modules,
 * the modes it supports, and an Arabic description of the play style.
 * No real game names anywhere - the style is described, never branded.
 */
export const TEMPLATES = {
  football: {
    default: "classic_duel",
    list: {
      classic_duel: {
        title: "ماتش ضربات الجزاء",
        style: "بأسلوب ضربات الترجيح الكلاسيكية",
        description: "٥ ضربات لكل فريق، واللي يسجل أكتر ياخد الماتش.",
        modes: ["vs_cpu", "local_2p"],
        allowAuto: true,
        params: { "football.penalty": { rounds: 5 } },
      },
      keeper_marathon: {
        title: "ماراثون التسديد",
        style: "بأسلوب تحدي الإتقان",
        description: "شوت ورا شوت والحارس بيصعّبها عليك. سجّل أهداف أكتر قبل ما الضربات تخلص.",
        modes: ["solo"],
        allowAuto: true,
        params: { "football.penalty": { rounds: 10 } },
      },
      sudden_death: {
        title: "الموت المفاجئ",
        style: "بأسلوب الماتشات القصيرة الحاسمة",
        description: "٣ ضربات بس لكل فريق. مفيش وقت للغلط.",
        modes: ["vs_cpu", "local_2p"],
        allowAuto: true,
        params: { "football.penalty": { rounds: 3 } },
      },
    },
  },
  racing: {
    default: "street_runner",
    list: {
      street_runner: {
        title: "عدّاء الحارات",
        style: "بأسلوب سباقات التفادي السريع",
        description: "عدّي العربيات وكمّل لخط النهاية من غير ما تخبط.",
        modes: ["solo", "vs_cpu", "local_2p"],
        allowAuto: true,
        params: {},
      },
      endurance_rally: {
        title: "رالي التحمّل",
        style: "بأسلوب سباقات المسافات الطويلة",
        description: "مسافة أطول وزحمة أكتر. سباق للأعصاب الهادية.",
        modes: ["solo", "vs_cpu"],
        allowAuto: true,
        params: { "racing.lane-runner": { raceDistance: 2400, trafficRate: 1.2 } },
      },
      time_attack: {
        title: "ضد الساعة",
        style: "بأسلوب تحديات الوقت",
        description: "وقتك محدود. حقّق أبعد مسافة قبل ما الثواني تخلص.",
        modes: ["solo"],
        allowAuto: true,
        params: { "racing.lane-runner": { levelTime: 30, raceDistance: 1500 } },
      },
    },
  },
};

export function templateFor(genre, templateId) {
  const g = TEMPLATES[genre];
  if (!g) return null;
  const t = g.list[templateId];
  return t ? { id: templateId, ...t } : null;
}
