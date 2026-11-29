import vm from "node:vm";
import { callLLM, type LLMResult } from "@/lib/providers";

export const GAME_SYSTEM_PROMPT = `أنت مطور ألعاب HTML5. أخرج HTML واحداً كاملاً فقط، يبدأ <!doctype html> وينتهي </html>، بلا Markdown أو شرح. كل CSS وJS inline، بلا مكتبات أو CDN أو صور أو شبكة أو تخزين محلي. اصنع لعبة قابلة للعب فعلاً داخل iframe: Canvas مع requestAnimationFrame وتصادمات، 3 مراحل فعلية مختلفة في الخلفية والعقبات والصعوبة، أعداء وزعيم نهائي، انتقال مراحل وفوز وخسارة وإعادة تشغيل. واجهة عربية RTL وHUD للصحة والنقاط والمرحلة. تحكم keyboard (keydown/keyup) ولمس (pointerdown) مع أزرار لمس كبيرة. لا تستخدم alert/prompt/confirm أو parent/top. هيّئ حالة اللاعب وكل متغيرات HUD قبل أول frame؛ لا ترسم لاعباً قبل تهيئته، وعرّف كل المتغيرات التي تعرضها. اجعل الكود صغيراً ومتيناً؛ CSS مختصر وJavaScript مختصر، وضع <body> مبكراً بعد <head> ولا تبالغ في الزخرفة. `;

export const GAME_EXAMPLE_PROMPT = "";

export const GAME_PLAN_TASK_PROMPT = `اكتب خطة عربية قصيرة جداً (حد أقصى 8 نقاط، بلا كود): فكرة اللعب، تحكم اللاعب، آلية المراحل الثلاث واختلافها، الأعداء/الزعيم، الفوز والخسارة، الواجهات وHUD. لا تكرر نص الطلب.
الطلب:
`;

export const GAME_BUILD_TASK_PROMPT = `اكتب لعبة منصات HTML5 عربية صغيرة جداً في ملف واحد (يفضل أقل من 2800 حرف). استخدم Canvas واحداً، لاعباً مستطيلاً مع جاذبية وقفز وتصادم بسيط، وثلاث مراحل عبر مصفوفة ألوان/سرعات/عوائق مختلفة: قرية النيل ثم المعبد ثم قلعة الظلال. اجمع 3 مفاتيح في كل مرحلة، وتجنب عدوين؛ المرحلة الثالثة فيها زعيم له 3 نقاط صحة ويُهزم بزر الهجوم X. أظهر الصحة والمفاتيح والنقاط والمرحلة. أزرار لمس واضحة يسار/يمين/قفز/هجوم مع pointerdown وpointerup، وتحكم أسهم/WASD/Space/X. شاشة بداية وزر بدء، انتقال تلقائي بين المراحل، فوز وخسارة وزر إعادة لعب. عرّف كل المتغيرات قبل استخدامها (بما فيها keysCount إن استعملته)، وابدأ بحالة لاعب صالحة قبل أول requestAnimationFrame. لا تستخدم تعليقات أو زخرفة أو مكتبات أو setTimeout. ابدأ بـ <!doctype html> وأنهِ بـ </html>. لا تضع فاصلة عربية أو أي ترقيم عربي خارج النصوص المقتبسة في JavaScript. أخرج HTML فقط بلا fences.
`;

export const GAME_CONTINUE_SYSTEM_PROMPT = `أكمل الجزء التالي من ملف HTML/JavaScript مبتور. أخرج النص الذي يأتي مباشرة بعد آخر حرف فقط؛ لا تكرر أي حرف أو سطر سابق، ولا تبدأ من جديد بـ doctype أو html أو head. لا تستخدم Markdown أو fences. أكمل التعليمة/السطر المفتوح أولاً، ثم أكمل اللعبة وأغلق script ثم body ثم html. إذا كان كل شيء مكتملاً، أخرج فقط </body></html> عند الحاجة.`;

function appendGameContinuation(previous: string, rawPart: string): string {
  let part = rawPart.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```\s*$/, "");
  const maxOverlap = Math.min(800, previous.length, part.length);
  for (let n = maxOverlap; n >= 60; n--) {
    if (previous.endsWith(part.slice(0, n))) {
      part = part.slice(n);
      break;
    }
  }
  return previous + part;
}

export const GAME_REPAIR_TASK_PROMPT = `أعد كتابة اللعبة كملف HTML واحد كامل وصغير من <!doctype html> حتى </html>. لا تشرح ولا تستخدم fences. أصلح أخطاء الفحص وأخطاء وقت التشغيل حرفياً، ولا تكرر CSS مطولاً: استخدم Canvas بسيطاً وJavaScript مضغوطاً. تأكد أن أول frame يعمل، وكل متغير معرف، وأحداث اللمس موجودة فعلاً. لا تستخدم الفاصلة العربية خارج النصوص. احتفظ بثلاث مراحل فعلية وتحكم اللمس والكيبورد وشاشات البداية والفوز والخسارة. أصلح أخطاء وقت التشغيل أيضاً: هيّئ اللاعب قبل أول إطار، وعرّف جميع متغيرات HUD مثل keysCount، واختبر أول إطار بعد بدء اللعبة.
طلب اللعبة:
`;

export type GameCodeCheck = { ok: boolean; errors: string[]; html: string };

export function extractGameHtml(raw: string): string {
  const value = raw.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
  const lower = value.toLowerCase();
  const start = lower.indexOf("<!doctype html");
  const alt = lower.indexOf("<html");
  let html = (start >= 0 ? value.slice(start) : alt >= 0 ? value.slice(alt) : value).trim();
  // Normalize a missing head wrapper when the model already supplied a valid body boundary.
  if (!/<head[\s>]/i.test(html) && /<body[\s>]/i.test(html)) {
    const htmlOpen = html.match(/<html[\s>][^>]*>/i);
    const bodyAt = html.search(/<body[\s>]/i);
    if (htmlOpen && bodyAt > htmlOpen.index! + htmlOpen[0].length) {
      const at = htmlOpen.index! + htmlOpen[0].length;
      html = html.slice(0, at) + "\n<head>\n" + html.slice(at, bodyAt) + "\n</head>\n" + html.slice(bodyAt);
    }
  }
  const required: Array<[RegExp, string]> = [
    [/^<!doctype html/i, "doctype"],
    [/<html[\s>]/i, "html"],
    [/<head[\s>]/i, "head"],
    [/<body[\s>]/i, "body"],
    [/<\/body\s*>/i, "closing body"],
    [/<\/html\s*>/i, "closing html"],
  ];
  const missing = required.filter(([pattern]) => !pattern.test(html)).map(([, name]) => name);
  if (missing.length) throw new Error(`HTML غير مكتمل؛ العناصر المفقودة: ${missing.join(", ")}`);
  if (html.length > 500_000) throw new Error("حجم HTML تجاوز 500KB.");
  return html;
}

function testGeneratedGameRuntime(scriptSource: string): string[] {
  const errors: string[] = [];
  let nextFrame: unknown = null;
  const context = new Proxy({
    measureText: () => ({ width: 0 }),
    createLinearGradient: () => ({ addColorStop: () => undefined }),
    createRadialGradient: () => ({ addColorStop: () => undefined }),
    createPattern: () => null,
    getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }),
  } as Record<string, unknown>, {
    get(target, key) {
      if (key in target) return target[key as string];
      return () => undefined;
    },
    set(target, key, value) {
      target[key as string] = value;
      return true;
    },
  });
  const element = () => ({
    style: {} as Record<string, unknown>,
    dataset: {} as Record<string, string>,
    classList: { add: () => undefined, remove: () => undefined, toggle: () => undefined, contains: () => false },
    children: [] as unknown[],
    innerHTML: "",
    textContent: "",
    value: "",
    width: 800,
    height: 600,
    getContext: () => context,
    getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 }),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    appendChild: () => undefined,
    remove: () => undefined,
    setAttribute: () => undefined,
    getAttribute: () => null,
    setPointerCapture: () => undefined,
    focus: () => undefined,
    click: () => undefined,
  });
  const canvas = element();
  const hud = element();
  const message = element();
  const buttons = ["ArrowLeft", "ArrowRight", "Space"].map((key) => {
    const button = element();
    button.dataset.k = key;
    return button;
  });
  const documentStub = {
    querySelector: (selector: string) => selector === "#c" || selector === "canvas" ? canvas :
      selector === "#hud" ? hud : selector === "#msg" ? message : element(),
    querySelectorAll: () => buttons,
    getElementById: () => element(),
    createElement: () => element(),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    body: element(),
    documentElement: element(),
    visibilityState: "visible",
  };
  const sandbox: Record<string, unknown> = {
    document: documentStub,
    innerWidth: 800,
    innerHeight: 600,
    onresize: null,
    onkeydown: null,
    onkeyup: null,
    navigator: { userAgent: "ChatGPT Game Smoke", maxTouchPoints: 1 },
    performance: { now: () => 0 },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    requestAnimationFrame: (callback: unknown) => {
      if (typeof callback === "function") nextFrame = callback;
      return 1;
    },
    cancelAnimationFrame: () => undefined,
    setTimeout: () => 1,
    clearTimeout: () => undefined,
    setInterval: () => 1,
    clearInterval: () => undefined,
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    matchMedia: () => ({ matches: false, addListener: () => undefined, addEventListener: () => undefined }),
    console: { log: () => undefined, warn: () => undefined, error: () => undefined },
    Math,
    Date,
    JSON,
  };
  sandbox.window = sandbox;
  try {
    vm.runInNewContext(scriptSource, sandbox, { timeout: 700 });
  } catch (error) {
    errors.push("فشل تهيئة اللعبة: " + (error instanceof Error ? error.message : String(error)).slice(0, 180));
  }
  try {
    const start = sandbox.start;
    if (typeof start === "function") (start as () => void)();
    else if (typeof sandbox.onkeydown === "function") {
      (sandbox.onkeydown as (event: unknown) => void)({ code: "Enter", key: "Enter", preventDefault: () => undefined });
    }
    if (typeof nextFrame === "function") (nextFrame as () => void)();
  } catch (error) {
    errors.push("فشل أول إطار بعد البدء: " + (error instanceof Error ? error.message : String(error)).slice(0, 180));
  }
  return errors;
}

export function inspectGeneratedGame(raw: string): GameCodeCheck {
  let html: string;
  try {
    html = extractGameHtml(raw);
  } catch (error) {
    return { ok: false, errors: [error instanceof Error ? error.message : "HTML غير مكتمل"], html: "" };
  }

  const errors: string[] = [];
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (scripts.length === 0) errors.push("لا يوجد JavaScript inline لتشغيل اللعبة.");
  for (let i = 0; i < scripts.length; i++) {
    try {
      new vm.Script(scripts[i], { filename: `generated-game-${i + 1}.js` });
    } catch (error) {
      errors.push(`SyntaxError في script ${i + 1}: ${error instanceof Error ? error.message.slice(0, 180) : "خطأ parsing"}`);
    }
  }
  if (scripts.length && errors.length === 0) {
    errors.push(...testGeneratedGameRuntime(scripts.join("\\n")));
  }

  if (!/requestAnimationFrame|setInterval|setTimeout\s*\(/i.test(html)) errors.push("لا توجد حلقة لعب/تحديث مستمرة.");
  if (!/addEventListener\s*\(\s*["']key(?:down|up)["']|onkey(?:down|up)/i.test(html)) errors.push("تحكم لوحة المفاتيح keydown/keyup غير موجود.");
  if (!/addEventListener\s*\(\s*["'](?:pointerdown|touchstart)["']|ontouchstart|pointerdown/i.test(html)) errors.push("تحكم اللمس pointer/touch غير موجود.");
  if (!/start|begin|ابدأ|العب/i.test(html)) errors.push("لا توجد شاشة/حالة بداية واضحة.");
  if (!/game.?over|victory|win|lose|فوز|فزت|خسارة|خسرت|انتهت/i.test(html)) errors.push("لا توجد حالة نهاية/فوز/خسارة.");
  if (!/level|stage|مرحلة|مستوى/i.test(html)) errors.push("لا يوجد نظام مراحل ظاهر.");
  if (!/(?:level|stage|مرحلة|مستوى)[\w\s]{0,30}(?:\+\+|\+=|=|next|التالي)|(?:level|stage|مرحلة|مستوى)(?:Index|Number|Count)/i.test(html)) {
    errors.push("لا يظهر انتقال أو تحديث برمجي للمرحلة.");
  }

  const forbidden: Array<[RegExp, string]> = [
    [/\bfetch\s*\(/i, "fetch ممنوع: اللعبة يجب أن تعمل دون شبكة."],
    [/\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|sendBeacon/i, "تم العثور على API اتصال شبكي ممنوع."],
    [/(?:src|href)\s*=\s*["']https?:\/\//i, "يوجد مورد خارجي عبر HTTP(S)."],
    [/<(?:script|iframe|img|audio|video|link)[^>]+(?:src|href)\s*=\s*["']\/\//i, "يوجد مورد خارجي protocol-relative."],
    [/\b(?:localStorage|sessionStorage|document\.cookie)\b/i, "التخزين المحلي/cookies غير مسموح داخل المعاينة."],
    [/\b(?:window\.)?(?:parent|top)\s*(?:\.|\[)/i, "محاولة للوصول إلى الإطار الأب غير مسموحة."],
  ];
  for (const [pattern, message] of forbidden) if (pattern.test(html)) errors.push(message);

  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) errors.push("أضف viewport لضمان العرض المتجاوب على الهاتف.");
  if (!/dir=["']rtl["']|direction\s*:\s*rtl/i.test(html)) errors.push("الواجهة يجب أن تدعم RTL.");
  return { ok: errors.length === 0, errors, html };
}

export function secureGameHtml(html: string): string {
  const csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'; frame-src \'none\'">';
  const secured = /http-equiv=["']Content-Security-Policy["']/i.test(html)
    ? html
    : html.replace(/<head(?:\s[^>]*)?>/i, (head) => head + "\n" + csp);
  return secured;
}

function gameHtmlDiagnostics(raw: string) {
  return {
    chars: raw.length,
    doctype: /^\s*<!doctype html/i.test(raw),
    html: /<html[\s>]/i.test(raw),
    head: /<head[\s>]/i.test(raw),
    body: /<body[\s>]/i.test(raw),
    bodyEnd: /<\/body\s*>/i.test(raw),
    htmlEnd: /<\/html\s*>/i.test(raw),
    hasFence: raw.includes("```"),
  };
}

export async function generatePromptGame(prompt: string, title: string): Promise<{
  html: string;
  provider: string;
  model: string;
  attempts: number;
  plan: string;
}> {
  const planResult = await callLLM([
    { role: "system", content: GAME_SYSTEM_PROMPT },
    { role: "user", content: GAME_PLAN_TASK_PROMPT + prompt },
  ], { maxTokens: 900, temperature: 0.2, preferFree: false });

  const generationUser = `اسم اللعبة: ${title}
طلب المستخدم:
${prompt}

خطة مختصرة:
${planResult.text.slice(0, 1200)}`;
  let lastProvider: LLMResult = planResult;
  let lastHtml = "";
  let errors: string[] = [];
  let attempts = 0;

  for (let generationAttempt = 0; generationAttempt < 1; generationAttempt++) {
    attempts++;
    const generated = await callLLM([
      { role: "system", content: GAME_SYSTEM_PROMPT },
      { role: "user", content: GAME_BUILD_TASK_PROMPT + generationUser },
    ], { maxTokens: 1500, temperature: 0.25 });
    lastProvider = generated;
    lastHtml = generated.text;

    // openai-fast caps completions at 1500 tokens; continue the exact HTML tail rather than rewriting a truncated game.
    for (let continuationAttempt = 0; continuationAttempt < 2 && !/<\/html\s*>/i.test(lastHtml); continuationAttempt++) {
      const continuation = await callLLM([
        { role: "system", content: GAME_CONTINUE_SYSTEM_PROMPT },
        { role: "user", content: "أكمل الملف التالي من آخر حرف تماماً. آخر جزء من النص للسياق، لا تعِد كتابته:\n" + lastHtml.slice(-2200) },
      ], { maxTokens: 1500, temperature: 0.15 });
      lastProvider = continuation;
      lastHtml = appendGameContinuation(lastHtml, continuation.text);
      console.log("[game-continuation] part=" + (continuationAttempt + 1) + " totalChars=" + lastHtml.length + " hasHtmlEnd=" + /<\/html\s*>/i.test(lastHtml));
    }

    let checked = inspectGeneratedGame(lastHtml);
    if (checked.ok) return { html: secureGameHtml(checked.html), provider: generated.provider, model: generated.model, attempts, plan: planResult.text };

    errors = checked.errors;
    console.warn(
      "[game-validation] provider=" + generated.provider + "/" + generated.model +
      " attempt=" + attempts + " diagnostics=" + JSON.stringify(gameHtmlDiagnostics(lastHtml)) +
      " errors=" + errors.join(" | ") + " raw[0:500]=" + lastHtml.slice(0, 500) +
      " raw[-300:]=" + lastHtml.slice(-300)
    );
    for (let repairAttempt = 0; repairAttempt < 2; repairAttempt++) {
      attempts++;
      const repaired = await callLLM([
        { role: "system", content: GAME_SYSTEM_PROMPT },
        { role: "user", content: GAME_REPAIR_TASK_PROMPT + `\n${prompt}\n\nأخطاء الفحص الآلي:\n- ${errors.join("\n- ")}\n\nالكود الحالي:\n${checked.html || lastHtml}` },
      ], { maxTokens: 1500, temperature: 0.15 });
      lastProvider = repaired;
      lastHtml = repaired.text;
      for (let continuationAttempt = 0; continuationAttempt < 2 && !/<\/html\s*>/i.test(lastHtml); continuationAttempt++) {
        const continuation = await callLLM([
          { role: "system", content: GAME_CONTINUE_SYSTEM_PROMPT },
          { role: "user", content: "أكمل الملف التالي من آخر حرف تماماً. آخر جزء من النص للسياق، لا تعِد كتابته:\n" + lastHtml.slice(-2200) },
        ], { maxTokens: 1500, temperature: 0.15 });
        lastProvider = continuation;
        lastHtml = appendGameContinuation(lastHtml, continuation.text);
        console.log("[game-continuation] repairPart=" + (continuationAttempt + 1) + " totalChars=" + lastHtml.length + " hasHtmlEnd=" + /<\/html\s*>/i.test(lastHtml));
      }
      checked = inspectGeneratedGame(lastHtml);
      if (checked.ok) return { html: secureGameHtml(checked.html), provider: repaired.provider, model: repaired.model, attempts, plan: planResult.text };
      errors = checked.errors;
      if (!checked.ok) {
        console.warn(
          "[game-validation] provider=" + repaired.provider + "/" + repaired.model +
          " attempt=" + attempts + " diagnostics=" + JSON.stringify(gameHtmlDiagnostics(lastHtml)) +
          " errors=" + errors.join(" | ") + " raw[0:500]=" + lastHtml.slice(0, 500) +
          " raw[-300:]=" + lastHtml.slice(-300)
        );
      }
    }
  }

  throw new Error(`تعذر إنتاج لعبة اجتازت الفحص بعد ${attempts} محاولات إصلاح/توليد. آخر فحوصات: ${errors.join(" | ").slice(0, 900)}. آخر مزود: ${lastProvider.provider}/${lastProvider.model}`);
}
