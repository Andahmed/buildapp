/**
 * Seeded stories, 3 per genre. Tier 0 honest scope: a story is a narrative
 * frame (title + summary + intro screen) shown before the game starts.
 * Deeper branching stories are a content task for a later tier.
 */
export const STORIES = {
  football: {
    default: "street_cup",
    list: {
      street_cup: {
        title: "كأس الحارة",
        summary: "من تراب الحارة للنهائي الكبير.",
        intro: "الحارة كلها اتجمعت حوالين الملعب. فريقك وصل النهائي، وضربات الجزاء هي اللي هتحسم الكوباية. خليك هادي… الحارة كده كده فخورة بيك.",
      },
      rising_club: {
        title: "صعود الفريق الصغير",
        summary: "فريق مغمور بيلاقي الكبار.",
        intro: "محدش كان يعرف اسم فريقك السنة اللي فاتت. النهارده بتواجه أقوى فرق البلد، وكل ضربة بتكتب سطر جديد في الحكاية.",
      },
      derby_night: {
        title: "ليلة الديربي",
        summary: "المدينة منقسمة نصين.",
        intro: "أنوار الاستاد ولّعت والمدينة كلها سهرانة. الديربي مش ماتش عادي… دي كرامة وجيران وتاريخ، واللي هيكسب هيفضل فاكرها سنين.",
      },
    },
  },
  racing: {
    default: "midnight_streets",
    list: {
      midnight_streets: {
        title: "شوارع نص الليل",
        summary: "المدينة نامت، الشوارع صاحية.",
        intro: "أنوار النيون على الأسفلت والزحمة مش بتخلص. كل عربية بتعدّيها بتقربك من لقب ملك الشارع.",
      },
      desert_rally: {
        title: "رالي الصحراء الكبرى",
        summary: "الطريق الطويل مش بيرحم.",
        intro: "الشمس ولّعت الرمل والطريق قدامك مفتوح لحد الأفق. حفر وزحمة وسرعة… ثبت إيدك على عجلة القيادة.",
      },
      coastal_chase: {
        title: "مطاردة الساحل",
        summary: "البحر على شمالك والنهاية قدامك.",
        intro: "طريق الساحل السريع، هوا البحر، وسباق وصل لحظة الحسم. مفيش مساحة لغلطة واحدة.",
      },
    },
  },
};

export function storyFor(genre, storyId) {
  const g = STORIES[genre];
  if (!g) return null;
  const s = g.list[storyId];
  return s ? { id: storyId, ...s } : null;
}
