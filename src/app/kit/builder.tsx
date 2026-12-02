"use client";

/**
 * شاشات بناء اللعبة — عربي RTL، قرار واحد في كل شاشة، وكل شاشة فيها
 * افتراضي جاهز. الشجرة: نوع ← قالب ← قصة ← تحكم ← طريقة ← فرق ← صعوبة ←
 * شكل ← ملخص ← بناء ← لعب. كل الاختيارات داتا من /api/kit/options (المكتبة
 * نفسها)، والتركيب حتمي من game-kit. Tier 0: مفيش موديل.
 */
import { useEffect, useMemo, useRef, useState } from "react";

type Genre = "football" | "racing";
type Mode = "solo" | "vs_cpu" | "local_2p";
type Control = "player" | "auto";
type Difficulty = "easy" | "normal" | "hard";

type Team = { id: string; name: string; country: string; colors: string[] };
type TemplateOpt = { id: string; title: string; style: string; description: string; modes: Mode[]; allowAuto: boolean; isDefault: boolean };
type StoryOpt = { id: string; title: string; summary: string; isDefault: boolean };
type Options = {
  kit: string;
  accents: string[];
  themes: Record<Genre, { id: string; label: string }[]>;
  templates: Record<Genre, TemplateOpt[]>;
  stories: Record<Genre, StoryOpt[]>;
  teams: Team[];
};

type Spec = {
  kit: string;
  genre: Genre;
  template: string;
  mode: Mode;
  control: Control;
  difficulty: Difficulty;
  story: string; // id أو "none"
  homeTeamId: string;
  awayTeamId: string;
  homeName: string; // نص حر (اختياري)
  theme: string;
  accent: string;
  title: string;
  extras: { slot: string; request: string }[];
};

const GENRES: { id: Genre; label: string; hint: string; emoji: string }[] = [
  { id: "football", label: "كورة", hint: "ضربات جزاء وماتشات", emoji: "⚽" },
  { id: "racing", label: "سباق", hint: "عربيات وطرق سريعة", emoji: "🏎️" },
];
const COMING_SOON = ["ألغاز", "جري وقفز", "فضاء", "كلمات"];

const MODES: { id: Mode; label: string }[] = [
  { id: "solo", label: "لوحدك" },
  { id: "vs_cpu", label: "ضد الكمبيوتر" },
  { id: "local_2p", label: "مع صاحبك على نفس الموبايل" },
];
const CONTROLS: { id: Control; label: string; hint: string }[] = [
  { id: "player", label: "ألعب بنفسي", hint: "إيدك على التحكم" },
  { id: "auto", label: "أشوف محاكاة", hint: "اللعبة تلعب نفسها قدامك" },
];
const DIFFS: { id: Difficulty; label: string }[] = [
  { id: "easy", label: "سهلة" },
  { id: "normal", label: "عادية" },
  { id: "hard", label: "صعبة" },
];
const NAME_SUGGESTIONS: Record<Genre, string[]> = {
  football: ["كورة الحارة", "بطولة الروعة", "ضربة الحظ"],
  racing: ["سباق المدينة", "أسطورة الطريق", "سرعة الليل"],
};
const EXTRA_SUGGESTIONS = [
  { slot: "on_goal", request: "السرعة تزيد بعد كل هدف" },
  { slot: "on_crash", request: "صوت تصفيق عند الاصطدام" },
  { slot: "on_level_up", request: "تهنئة خاصة كل مرحلة" },
];

const STEPS = ["إيه؟", "النوع", "القالب", "القصة", "التحكم", "الطريقة", "الفرق", "الصعوبة", "الشكل", "تمام؟", "بنبني", "العب"];

export default function KitBuilder() {
  const [options, setOptions] = useState<Options | null>(null);
  const [loadError, setLoadError] = useState("");
  const [screen, setScreen] = useState(0);
  const [spec, setSpec] = useState<Spec | null>(null);
  const [buildId, setBuildId] = useState<string | null>(null);
  const [phrases, setPhrases] = useState<string[]>([]);
  const [buildStatus, setBuildStatus] = useState<string>("running");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string>("");
  const [history, setHistory] = useState<Spec[]>([]);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    fetch("/api/kit/options")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "مشكلة في تحميل الاختيارات");
        const o = data as Options;
        setOptions(o);
        const genre: Genre = "football";
        const tpl = o.templates[genre].find((t) => t.isDefault) ?? o.templates[genre][0];
        setSpec({
          kit: o.kit,
          genre,
          template: tpl.id,
          mode: tpl.modes[0],
          control: "player",
          difficulty: "normal",
          story: (o.stories[genre].find((s) => s.isDefault) ?? o.stories[genre][0]).id,
          homeTeamId: o.teams[0].id,
          awayTeamId: o.teams[1].id,
          homeName: "",
          theme: o.themes[genre][0].id,
          accent: o.accents[0],
          title: NAME_SUGGESTIONS[genre][0],
          extras: [],
        });
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : "مشكلة في التحميل"));
  }, []);

  const set = <K extends keyof Spec>(k: K, v: Spec[K]) => setSpec((s) => (s ? { ...s, [k]: v } : s));
  const tpl = options && spec ? options.templates[spec.genre].find((t) => t.id === spec.template) ?? options.templates[spec.genre][0] : null;

  function pickGenre(g: Genre) {
    if (!options) return;
    const t0 = options.templates[g].find((t) => t.isDefault) ?? options.templates[g][0];
    setSpec((s) => s && ({
      ...s,
      genre: g,
      template: t0.id,
      mode: t0.modes[0],
      story: (options.stories[g].find((x) => x.isDefault) ?? options.stories[g][0]).id,
      theme: options.themes[g][0].id,
      title: NAME_SUGGESTIONS[g][0],
      extras: [],
    }));
    setScreen(2);
  }

  function pickTemplate(id: string) {
    if (!options || !spec) return;
    const t = options.templates[spec.genre].find((x) => x.id === id)!;
    setSpec((s) => s && ({
      ...s,
      template: id,
      mode: t.modes.includes(s.mode) ? s.mode : t.modes[0],
      control: t.allowAuto ? s.control : "player",
    }));
    setScreen(3);
  }

  /** بعد شاشة التحكم: لو اللعب اليدوي والقالب فيه أكتر من طريقة، ورّيني شاشة الطريقة، غير كده روح للفرق */
  function afterControl(c: Control) {
    if (!tpl || !spec) return;
    set("control", c);
    if (c === "auto") {
      setSpec((s) => s && ({ ...s, control: c, mode: tpl.modes.includes("vs_cpu") ? "vs_cpu" : tpl.modes[0] }));
      setScreen(6);
    } else if (tpl.modes.length > 1) {
      setScreen(5);
    } else {
      setSpec((s) => s && ({ ...s, control: c, mode: tpl.modes[0] }));
      setScreen(6);
    }
  }

  function pickTeam(side: "home" | "away", id: string) {
    setSpec((s) => {
      if (!s) return s;
      if (side === "home") {
        return { ...s, homeTeamId: id, awayTeamId: s.awayTeamId === id ? s.homeTeamId : s.awayTeamId };
      }
      return { ...s, awayTeamId: id, homeTeamId: s.homeTeamId === id ? s.awayTeamId : s.homeTeamId };
    });
  }

  function specForBuild(s: Spec) {
    const homeName = s.homeName.trim();
    return { ...s, homeName: homeName || undefined };
  }

  async function startBuild(withSpec: Spec) {
    setError("");
    setWarnings([]);
    setPhrases([]);
    setBuildStatus("running");
    setScreen(10);
    try {
      const res = await fetch("/api/kit/builds", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ spec: specForBuild(withSpec) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "حصلت مشكلة في البناء");
      setBuildId(data.id);
      const es = new EventSource(`/api/kit/builds/${data.id}/events`);
      esRef.current = es;
      es.onmessage = (msg) => {
        const ev = JSON.parse(msg.data);
        if (ev.stage === "__end") {
          es.close();
          return;
        }
        setTimeout(() => setPhrases((p) => [...p, ev.phrase]), phrases.length * 500);
        if (ev.stage === "done" || ev.stage === "failed") {
          setTimeout(async () => {
            const r = await fetch(`/api/kit/builds/${data.id}`);
            const full = await r.json();
            setBuildStatus(full.status);
            setWarnings(full.report?.warnings ?? []);
            if (full.status === "done") setScreen(11);
            else setError(full.error || "البناء فشل");
          }, 900);
        }
      };
      es.onerror = () => {
        es.close();
        setBuildStatus("failed");
        setError("انقطع الاتصال بالسيرفر");
      };
    } catch (e) {
      setBuildStatus("failed");
      setError(e instanceof Error ? e.message : "حصلت مشكلة");
    }
  }

  /** تغيير = تعديل param في الـ spec وإعادة بناء حتمية (مش توليد جديد) */
  function tweak(mut: (s: Spec) => Spec) {
    if (!spec) return;
    setHistory((h) => [...h, spec]);
    const next = mut(spec);
    setSpec(next);
    startBuild(next);
  }
  function rollback() {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setSpec(prev);
    startBuild(prev);
  }

  const htmlUrl = useMemo(() => (buildId ? `/api/kit/builds/${buildId}/html` : null), [buildId]);

  if (loadError) {
    return <main className="min-h-svh bg-[#101820] text-white flex items-center justify-center p-6 text-center font-bold">{loadError}</main>;
  }
  if (!options || !spec || !tpl) {
    return <main className="min-h-svh bg-[#101820] text-white flex items-center justify-center p-6 text-center font-bold animate-pulse">بنجهّز الاختيارات…</main>;
  }

  const homeTeam = options.teams.find((t) => t.id === spec.homeTeamId)!;
  const awayTeam = options.teams.find((t) => t.id === spec.awayTeamId)!;
  const story = options.stories[spec.genre].find((s) => s.id === spec.story);
  const modeLabel = MODES.find((m) => m.id === spec.mode)?.label ?? "";
  const themeLabel = options.themes[spec.genre].find((t) => t.id === spec.theme)?.label ?? "";
  const summary = spec.control === "auto"
    ? `محاكاة ${tpl.title}: ${homeTeam.name} ضد ${awayTeam.name}`
    : `${tpl.title} — ${modeLabel}: ${homeTeam.name} ضد ${awayTeam.name}`;

  return (
    <main className="min-h-svh bg-[#101820] text-white flex flex-col">
      {/* شريط التقدم */}
      <div className="flex gap-1 px-4 pt-3">
        {STEPS.map((label, i) => (
          <div key={label} className={`h-1 flex-1 rounded-full ${i <= screen ? "bg-[var(--acc,#C8102E)]" : "bg-white/15"}`} style={{ ["--acc" as string]: spec.accent }} />
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-md mx-auto">
        {/* S1 — عايز تعمل إيه؟ */}
        {screen === 0 && (
          <section className="w-full space-y-4 text-center">
            <h1 className="text-3xl font-extrabold">عايز تعمل إيه؟</h1>
            <button onClick={() => setScreen(1)} className="w-full min-h-24 rounded-2xl text-2xl font-black text-white" style={{ background: spec.accent }}>
              🎮 لعبة
            </button>
            <div className="w-full min-h-24 rounded-2xl bg-white/10 flex items-center justify-center text-white/40 text-xl font-bold">قريبًا</div>
          </section>
        )}

        {/* S2 — نوع اللعبة */}
        {screen === 1 && (
          <section className="w-full space-y-4">
            <h1 className="text-2xl font-extrabold text-center">إيه نوع اللعبة؟</h1>
            <div className="grid grid-cols-2 gap-3">
              {GENRES.map((g) => (
                <button key={g.id} onClick={() => pickGenre(g.id)} className="min-h-28 rounded-2xl bg-white/10 border-2 border-transparent active:border-white/40 flex flex-col items-center justify-center gap-1">
                  <span className="text-4xl">{g.emoji}</span>
                  <span className="text-xl font-bold">{g.label}</span>
                  <span className="text-xs text-white/60">{g.hint}</span>
                </button>
              ))}
              {COMING_SOON.map((c) => (
                <div key={c} className="min-h-28 rounded-2xl bg-white/5 flex flex-col items-center justify-center gap-1 text-white/30">
                  <span className="text-lg font-bold">{c}</span>
                  <span className="text-xs">قريبًا</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* S3 — القالب */}
        {screen === 2 && (
          <section className="w-full space-y-3">
            <h1 className="text-2xl font-extrabold text-center">اختار القالب</h1>
            {options.templates[spec.genre].map((t) => (
              <button key={t.id} onClick={() => pickTemplate(t.id)} className={`w-full rounded-2xl p-4 text-start border-2 ${spec.template === t.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                <span className="block text-xl font-black">{t.title}</span>
                <span className="block text-xs text-white/50 font-bold">{t.style}</span>
                <span className="block text-sm text-white/75 mt-1">{t.description}</span>
              </button>
            ))}
          </section>
        )}

        {/* S4 — القصة (إجباري: كل لعبة ليها قصة، و"اختارلي" بيختار لمن ميعرفش) */}
        {screen === 3 && (
          <section className="w-full space-y-3">
            <h1 className="text-2xl font-extrabold text-center">اختار القصة</h1>
            <button
              onClick={() => {
                const list = options.stories[spec.genre];
                set("story", list[Math.floor(Math.random() * list.length)].id);
                setScreen(4);
              }}
              className="w-full rounded-2xl p-4 text-start font-black text-xl text-white"
              style={{ background: spec.accent }}
            >
              ✨ اختارلي
            </button>
            {options.stories[spec.genre].map((s) => (
              <button key={s.id} onClick={() => { set("story", s.id); setScreen(4); }} className={`w-full rounded-2xl p-4 text-start border-2 ${spec.story === s.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                <span className="block text-xl font-black">{s.title}</span>
                <span className="block text-sm text-white/75 mt-1">{s.summary}</span>
              </button>
            ))}
          </section>
        )}

        {/* S5 — التحكم */}
        {screen === 4 && (
          <section className="w-full space-y-3">
            <h1 className="text-2xl font-extrabold text-center">تلعب ولا تتفرج؟</h1>
            {CONTROLS.filter((c) => c.id === "player" || tpl.allowAuto).map((c) => (
              <button key={c.id} onClick={() => afterControl(c.id)} className={`w-full rounded-2xl p-4 text-start border-2 ${spec.control === c.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                <span className="block text-xl font-black">{c.label}</span>
                <span className="block text-sm text-white/60 mt-1">{c.hint}</span>
              </button>
            ))}
          </section>
        )}

        {/* S6 — طريقة اللعب (لو اللعب اليدوي والقالب فيه أكتر من طريقة) */}
        {screen === 5 && (
          <section className="w-full space-y-3">
            <h1 className="text-2xl font-extrabold text-center">هتلعبها إزاي؟</h1>
            {MODES.filter((m) => tpl.modes.includes(m.id)).map((m) => (
              <button key={m.id} onClick={() => { set("mode", m.id); setScreen(6); }} className={`w-full min-h-14 rounded-xl font-bold text-lg border-2 ${spec.mode === m.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                {m.label}
              </button>
            ))}
          </section>
        )}

        {/* S7 — الفرق */}
        {screen === 6 && (
          <section className="w-full space-y-4">
            <h1 className="text-2xl font-extrabold text-center">مين بيلعب مين؟</h1>
            <div>
              <p className="text-sm font-bold text-white/60 mb-2">فريقك</p>
              <div className="grid grid-cols-3 gap-2">
                {options.teams.map((t) => (
                  <button key={t.id} onClick={() => pickTeam("home", t.id)} className={`rounded-xl p-2 border-2 flex flex-col items-center gap-1 ${spec.homeTeamId === t.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                    <span className="flex gap-1">
                      <i className="size-4 rounded" style={{ background: t.colors[0] }} />
                      <i className="size-4 rounded" style={{ background: t.colors[1] }} />
                    </span>
                    <span className="text-xs font-bold">{t.name}</span>
                    <span className="text-[10px] text-white/50">{t.country}</span>
                  </button>
                ))}
              </div>
              <input
                value={spec.homeName}
                onChange={(e) => set("homeName", e.target.value.slice(0, 24))}
                className="w-full min-h-12 rounded-xl bg-white/10 px-4 font-bold text-center outline-none mt-2"
                placeholder={`اسم فريقك (اختياري) — الافتراضي ${homeTeam.name}`}
              />
            </div>
            <div>
              <p className="text-sm font-bold text-white/60 mb-2">المنافس</p>
              <div className="grid grid-cols-3 gap-2">
                {options.teams.map((t) => (
                  <button key={t.id} onClick={() => pickTeam("away", t.id)} className={`rounded-xl p-2 border-2 flex flex-col items-center gap-1 ${spec.awayTeamId === t.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                    <span className="flex gap-1">
                      <i className="size-4 rounded" style={{ background: t.colors[0] }} />
                      <i className="size-4 rounded" style={{ background: t.colors[1] }} />
                    </span>
                    <span className="text-xs font-bold">{t.name}</span>
                    <span className="text-[10px] text-white/50">{t.country}</span>
                  </button>
                ))}
              </div>
            </div>
            <Primary accent={spec.accent} onClick={() => setScreen(7)}>كمّل</Primary>
          </section>
        )}

        {/* S8 — الصعوبة */}
        {screen === 7 && (
          <section className="w-full space-y-4">
            <h1 className="text-2xl font-extrabold text-center">الصعوبة؟</h1>
            <div className="space-y-2">
              {DIFFS.map((d) => (
                <button key={d.id} onClick={() => set("difficulty", d.id)} className={`w-full min-h-14 rounded-xl font-bold text-lg border-2 ${spec.difficulty === d.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                  {d.label}
                </button>
              ))}
            </div>
            <Primary accent={spec.accent} onClick={() => setScreen(8)}>كمّل</Primary>
          </section>
        )}

        {/* S9 — الشكل والاسم */}
        {screen === 8 && (
          <section className="w-full space-y-5">
            <h1 className="text-2xl font-extrabold text-center">الشكل والاسم</h1>
            <div className="grid grid-cols-2 gap-2">
              {options.themes[spec.genre].map((t) => (
                <button key={t.id} onClick={() => set("theme", t.id)} className={`min-h-12 rounded-xl font-bold border-2 ${spec.theme === t.id ? "border-white/70 bg-white/20" : "border-transparent bg-white/10"}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex justify-center gap-3">
              {options.accents.map((c) => (
                <button key={c} aria-label={c} onClick={() => set("accent", c)} className={`size-12 rounded-full border-4 ${spec.accent === c ? "border-white" : "border-transparent"}`} style={{ background: c }} />
              ))}
            </div>
            <input
              value={spec.title}
              onChange={(e) => set("title", e.target.value.slice(0, 40))}
              className="w-full min-h-14 rounded-xl bg-white/10 px-4 text-xl font-bold text-center outline-none"
              placeholder="اسم اللعبة"
            />
            <div className="flex gap-2 justify-center flex-wrap">
              {NAME_SUGGESTIONS[spec.genre].map((n) => (
                <button key={n} onClick={() => set("title", n)} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold">{n}</button>
              ))}
            </div>
            <Primary accent={spec.accent} onClick={() => setScreen(9)}>كمّل</Primary>
          </section>
        )}

        {/* S10 — تمام كده؟ */}
        {screen === 9 && (
          <section className="w-full space-y-5 text-center">
            <h1 className="text-2xl font-extrabold">تمام كده؟</h1>
            <div className="text-lg font-bold leading-relaxed bg-white/10 rounded-2xl p-5 space-y-1">
              <p>{summary}</p>
              <p className="text-sm text-white/70">{story ? `القصة: ${story.title}` : "من غير قصة"} — {themeLabel} — {DIFFS.find((d) => d.id === spec.difficulty)?.label}</p>
            </div>
            <p className="text-2xl font-black" style={{ color: spec.accent }}>{spec.title}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Chip onClick={() => setScreen(2)}>القالب</Chip>
              <Chip onClick={() => setScreen(3)}>القصة</Chip>
              <Chip onClick={() => setScreen(4)}>التحكم</Chip>
              <Chip onClick={() => setScreen(6)}>الفرق</Chip>
              <Chip onClick={() => setScreen(7)}>الصعوبة</Chip>
              <Chip onClick={() => setScreen(8)}>الشكل</Chip>
            </div>
            <button onClick={() => setExtrasOpen(!extrasOpen)} className="text-white/60 text-sm underline">إضافة خاصة (قريبًا في النسخة المحسّنة)</button>
            {extrasOpen && (
              <div className="flex flex-wrap justify-center gap-2">
                {EXTRA_SUGGESTIONS.map((x) => (
                  <button key={x.slot} onClick={() => set("extras", [...spec.extras, x])} className="rounded-full bg-white/10 px-3 py-2 text-xs">{x.request}</button>
                ))}
                {spec.extras.length > 0 && <p className="w-full text-xs text-white/50">الإضافات الخاصة بتوثق في تقرير البناء — لو مش متاحة هنقولك بصراحة.</p>}
              </div>
            )}
            <Primary accent={spec.accent} onClick={() => startBuild(spec)}>ابني اللعبة</Primary>
          </section>
        )}

        {/* S11 — بنبني */}
        {screen === 10 && (
          <section className="w-full space-y-4 text-center">
            <h1 className="text-2xl font-extrabold">بنبني لعبتك…</h1>
            <div className="space-y-2 min-h-32">
              {phrases.map((p, i) => (
                <p key={i} className="text-lg font-bold animate-pulse">{p}</p>
              ))}
            </div>
            {error && (
              <div className="space-y-3">
                <p className="text-red-300 font-bold">{error}</p>
                <Primary accent={spec.accent} onClick={() => setScreen(9)}>ارجع وعدّل</Primary>
              </div>
            )}
          </section>
        )}

        {/* S12 — العب */}
        {screen === 11 && htmlUrl && (
          <section className="w-full h-full flex flex-col gap-3">
            <iframe src={htmlUrl} title={spec.title} className="w-full flex-1 min-h-[60svh] rounded-2xl border border-white/20 bg-black" sandbox="allow-scripts" />
            {warnings.map((w, i) => (
              <p key={i} className="text-xs text-amber-200/80 text-center">{w}</p>
            ))}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => tweak((s) => ({ ...s, difficulty: s.difficulty === "hard" ? "normal" : "hard" }))} className="min-h-12 rounded-xl bg-white/10 font-bold">أصعب/أسهل</button>
              <button onClick={() => tweak((s) => ({ ...s, accent: options.accents[(options.accents.indexOf(s.accent) + 1) % options.accents.length] }))} className="min-h-12 rounded-xl bg-white/10 font-bold">ألوان تانية</button>
              <button onClick={() => { const url = location.origin + htmlUrl; navigator.clipboard?.writeText(url).catch(() => {}); }} className="min-h-12 rounded-xl bg-white/10 font-bold">شارك</button>
              <button onClick={rollback} disabled={!history.length} className="min-h-12 rounded-xl bg-white/10 font-bold disabled:opacity-40">رجوع للنسخة اللي فاتت</button>
            </div>
            <button onClick={() => { esRef.current?.close(); setScreen(0); setHistory([]); }} className="text-white/60 text-sm underline">من الأول</button>
          </section>
        )}
      </div>
    </main>
  );
}

function Primary({ accent, onClick, children }: { accent: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="w-full min-h-14 rounded-xl text-white text-xl font-black" style={{ background: accent }}>
      {children}
    </button>
  );
}
function Chip({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold">{children} ✏️</button>
  );
}
